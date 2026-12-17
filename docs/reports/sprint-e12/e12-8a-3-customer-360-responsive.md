# E12.8a.3 — Correções responsivas do Customer 360

**Data:** 2026-12-16  
**Worktree:** `InsureFlow-wt-crm-ux`  
**Evidências:** `.smoke-evidence/crm-e12/e12-8a-3/`  
**Push / merge / deploy:** não realizados

As rotas da E12.8a.2 permanecem: Customer 360 abre `/crm/clientes` e a ficha em `/crm/customer-360/[id]`; Dashboard 360 continua em `/crm/dashboard-360`. E12.8a.1 não foi alterada.

---

## Correções

1. **Drawer mobile.** O clique num item do menu, no viewport abaixo de 768 px, fecha o sheet. Em 1366 e 768 a sidebar permanece aberta. Os destinos dos outros módulos não mudam.

2. **Carteira `/crm/clientes`.** Abaixo de 768 px a lista vira cards com nome, lifecycle, health, produtos, apólices, renovação, última interação, abertura da ficha e o mesmo clique que abre a ficha lateral. De 768 px até 1023 px a tabela fica só com segurado, lifecycle e health. A partir de 1024 px a tabela completa permanece. A pesquisa continua filtrando o mesmo conjunto.

3. **Abas da ficha.** A faixa rola na horizontal dentro do container, com respiro no fim. As 12 abas e o painel de cada uma permanecem. O documento não ganha scroll horizontal.

---

## Arquivos

- `apps/web/components/ui/sidebar.tsx`
- `apps/web/components/shared/data-table.tsx`
- `apps/web/components/crm/customers-portfolio-page.tsx`
- `apps/web/components/crm/customer-360-workspace.tsx`

---

## Testes

`npx tsx --test lib/navigation.spec.ts lib/layout/crm-canvas.spec.ts`: **12 passaram, 0 falharam**, incluindo a regressão “Customer 360 abre a carteira e o Dashboard 360 permanece separado”.

Chrome local, `admin@insureflow.com`:

| Verificação | Resultado |
|---|---|
| Drawer após Customer 360 em 390 px | fechado; URL `/crm/clientes` |
| Sidebar em 1366 e 768 | continua visível depois do clique |
| Cards em 390 px | 18 cards; pesquisa “E6 Pipe” reduz para 1 e a limpeza volta para 18 |
| Tabela em 768 px | Produtos, Apólices, Renovação e Última interação ocultos; demais colunas visíveis |
| Tabela em 1366 px | as sete colunas visíveis |
| Ficha | `/crm/customer-360/cmx29b8of006mkwis8n4mllxb` permanece depois do reload |
| Abas em 390 px | as 12 abas existem; Cross-sell entra inteira na faixa (20 px de folga) e abre o painel |
| Overflow do documento | 0 em 390, 768 e 1366, na carteira e na ficha |
| Dashboard 360 | `/crm/dashboard-360`; drawer fechado no mobile |
| Console | nenhum erro de runtime ligado às alterações |

---

## Evidências

`.smoke-evidence/crm-e12/e12-8a-3/`

- `listing-1366.png`, `listing-768.png`, `listing-390.png`, `listing-390-search.png`
- `detail-1366.png`, `detail-768.png`, `detail-390.png`, `detail-390-last-tab.png`
- `dashboard-1366.png`, `dashboard-768.png`, `dashboard-390.png`
- `validation.json`

---

## Pendências

- A carteira não tem paginação de interface: continua o carregamento único já existente (limite 500) com filtro no cliente. Nada disso foi removido.
- O campo de busca da topbar (“Buscar em todo o workspace”) continua cortando o placeholder em 390 px. É o chrome global, fora desta correção.
- O placeholder da pesquisa da carteira não cabe inteiro no campo de 390 px; o campo fica dentro da tela e o filtro funciona.

Não houve commit, push, merge ou deploy.
