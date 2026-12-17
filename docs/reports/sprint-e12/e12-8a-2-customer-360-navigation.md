# E12.8a.2 — Correção da navegação Customer 360

**Data:** 2026-12-16  
**Worktree:** `InsureFlow-wt-crm-ux`  
**Escopo:** destino do item Customer 360 no menu lateral  
**Evidências:** `.smoke-evidence/crm-e12/e12-8a-2/`  
**Push / merge / deploy:** não realizados

**Veredito:** o item Customer 360 deixa de abrir o dashboard executivo. Sem cliente selecionado, o menu abre a carteira em `/crm/clientes`, que já pesquisa e liga cada linha à ficha `/crm/customer-360/[id]`. O dashboard permanece em `/crm/dashboard-360`, com item próprio **Dashboard 360**.

E12.8a.1 não foi alterada.

---

## Causa

O item **Customer 360** em `apps/web/lib/navigation.ts` apontava para `/crm/dashboard-360`.

Essa rota é o dashboard executivo (`Dashboard360Workspace`, `GET /customers/dashboard-360`, permissão `crm:view`). A ficha individual é outra rota, `/crm/customer-360/[id]` (`Customer360Workspace`, `GET /customers/:id/360`, permissão `clients:view`). Não existe página índice em `/crm/customer-360`.

O breadcrumb tratava os dois segmentos com o mesmo rótulo “Customer 360” e o miolo `customer-360` apontava para `/crm/customer-360`, endereço sem página.

---

## Rotas reais

| Experiência | Rota | Permissão | Identificação do cliente |
|---|---|---|---|
| Dashboard 360 | `/crm/dashboard-360` | `crm:view` | nenhuma; visão da empresa |
| Customer 360 (sem cliente) | `/crm/clientes` | `clients:view` | busca e listagem da carteira |
| Ficha individual | `/crm/customer-360/[id]` | `clients:view` | `id` do path |
| Cadastro de clientes | `/clientes` | `clients:view` | listagem de cadastro; não abre a ficha |

A carteira em `/crm/clientes` já contém a busca e o link **Customer 360** de cada linha (`/crm/customer-360/${id}`). O botão **Carteira** da ficha volta para `/crm/clientes`.

`GET /customers/:id/360` resolve o cliente com `where: { id, tenantId }` e `assertCustomerVisible`. Id ausente ou de outro tenant gera `NotFoundException` (`Cliente não encontrado`). A tela mostra “Não foi possível abrir o Customer 360.”

Nenhum endpoint novo foi criado.

---

## Solução

- **Customer 360** passa a ir para `/crm/clientes`, com permissão `clients:view`. O item fica ativo em `/crm/clientes` e em `/crm/customer-360/[id]`.
- **Dashboard 360** entra no menu ao lado, em `/crm/dashboard-360`, com permissão `crm:view`. O catálogo `crm-nav.ts` já usava esse nome, mas o componente que o renderizava não está na interface; o menu lateral era a única entrada visível.
- O menu não recebe `/crm/customer-360` sem id.
- Breadcrumb: `dashboard-360` = “Dashboard 360”; o miolo `customer-360` aponta para `/crm/clientes`.
- `/crm/clientes` e `/crm/customer-360/[id]` exigem `clients:view` antes de renderizar, a mesma permissão da API.
- Estado ativo do menu centralizado em `isNavItemActive`.

---

## Arquivos modificados

- `apps/web/lib/navigation.ts`
- `apps/web/lib/navigation.spec.ts`
- `apps/web/components/dashboard/app-sidebar.tsx`
- `apps/web/components/dashboard/use-dashboard-breadcrumbs.ts`
- `apps/web/app/(dashboard)/crm/clientes/page.tsx`
- `apps/web/app/(dashboard)/crm/customer-360/[id]/page.tsx`

---

## Testes

`npx tsx --test lib/navigation.spec.ts lib/layout/crm-canvas.spec.ts` em `apps/web`: **12 passaram, 0 falharam** (10 de navegação, incluindo “Customer 360 abre a carteira e o Dashboard 360 permanece separado”, e 2 de canvas).

Navegação no Chrome local, sessão `admin@insureflow.com`:

| Verificação | Resultado |
|---|---|
| Clique em Customer 360 | abre `http://localhost:3000/crm/clientes`; `href` do item é `/crm/clientes` |
| Item ativo na carteira | Customer 360 com `data-active` presente; Dashboard 360 separado |
| Seleção do primeiro cliente da carteira | abre `/crm/customer-360/cmx29b8of006mkwis8n4mllxb` e a ficha do segurado |
| Recarregar a ficha | a URL com o id permanece; a ficha continua aberta |
| Id inexistente | mensagem “Não foi possível abrir o Customer 360.”; `GET /api/customers/000000000000000000000000/360` responde **404** |
| Dashboard 360 | clique abre `/crm/dashboard-360`; só esse item fica ativo; KPIs carregam (18 clientes ativos, receita prevista R$ 343.000) |
| Larguras 1366, 768 e 390 | páginas abrem; `documentElement` sem overflow horizontal (`overflowX` 0 nas três) |

Os 404 no console da sessão de 1366 são as chamadas do id inexistente.

Isolamento: a base local tem um único tenant (`21` clientes). Não havia um segundo tenant para abrir um id real de outra empresa. O id desconhecido segue o mesmo caminho da API (`id` + `tenantId`) e não devolve ficha.

---

## Evidências

`.smoke-evidence/crm-e12/e12-8a-2/`

- `listing-1366.png`, `listing-768.png`, `listing-390.png` (menu aberto no clique), `listing-390-page.png` (carteira após dispensar o menu)
- `detail-1366.png`, `detail-768.png`, `detail-390.png`
- `dashboard-360-1366.png`, `dashboard-360-768.png`, `dashboard-360-390.png`
- `invalid-id-1366.png`
- `validation.json`

---

## Riscos e pendências

- Em 390 px o drawer do menu permanece aberto depois do clique. O botão de fechar do sheet está oculto (`[&>button]:hidden` em `sidebar.tsx`). O destino da rota está correto; a carteira aparece ao dispensar o drawer. Comportamento anterior do sidebar, não desta rota.
- Em 768 e 390 a tabela da carteira comprime colunas dentro do card (em 390 a tabela mede 416 px num viewport de 390, com o documento ainda em 390). O campo de busca corta o placeholder. A ficha em 390 corta a faixa de abas. São ajustes visuais da carteira e da ficha, fora desta correção.
- Aguardando autorização. Sem commit, push, merge ou deploy.
