# Sprint E10 — Homologação E2E Final do CRM

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch / commit:** `feature/crm-ux-integracao-consolidada` @ `a4ff64f`  
**Data:** 2026-11-29  
**Cenário exclusivo:** `INSUREFLOW E2E 001 · 81997537`  
**Evidências:** `.smoke-evidence/crm-e10/` · API: `e10-api-results.json` · Script: `scripts/e10-crm-homologation.cjs`

**Veredito:** o fluxo **Questionário → Lead → Pipeline → Cotação → Proposta → Cliente → Apólice → Renovação** foi comprovado ponta a ponta no ambiente local, com **persistência, vínculos, indicadores e navegação UI** coerentes. Lacunas E7 de Apólices UI e `/renovacoes` foram superadas (E8/E9). Resta **1 pendência de produto** no template E2E (sem campo telefone) e **1 gap de navegação** (`/questionarios` root ainda é placeholder; builder em `/questionarios/templates`).

---

## 1. Preparação do ambiente

| Check | Resultado |
|-------|-----------|
| Worktree autorizada | `InsureFlow-wt-crm-ux` (E1–E9) |
| Git | branch limpa de merge remoto; working tree com entregas E2–E9 locais |
| Docker Desktop | iniciado |
| Postgres `insureflow-postgres` | healthy `:5432` |
| Redis `insureflow-redis` | healthy `:6379` PONG |
| API `:4000` | `start:dev` · health/db 200 · runtime=local |
| Web `:3000` | `next dev` · BFF login 200 |
| `node scripts/check-local-runtime.cjs` | ENV-001 OK |
| Dados | apenas homologação (`@homolog.insureflow.local`); sem clientes reais |

### Pré-requisitos E1–E9 utilizados

| Sprint | Entrega homologada reaproveitada |
|--------|----------------------------------|
| E2–E4 | Builder estável + versões |
| E5 | Share público + token |
| E6 | Captação → Lead automático + Pipeline `novo` |
| E7 | Cadeia comercial API Lead→…→Renovação |
| E8 | UI Apólices + redirect `/renovacoes` + cards = `meta.counts` |
| E9 | Canvas claro Cotações/Propostas/Apólices/Renovações + melhor prêmio + histórico |

---

## 2. Identificadores do cenário

| Entidade | ID / valor |
|----------|------------|
| Nome | `INSUREFLOW E2E 001 · 81997537` |
| CPF | `59595641308` |
| E-mail | `e10.e2e.81997537@homolog.insureflow.local` |
| Telefone (complemento) | `11998199753` |
| Template | `TESTE E2E INSUREFLOW` (`cmwqp4ow5000zkw8wz88lter6`) |
| Submission | `cmx29b6t6004ukwisobpx9nwc` · origin `INSTAGRAM` |
| Lead | `cmx29b6yf0050kwiszj8hsyna` · source `instagram` |
| Deal | `cmx29b71c0052kwisjsaj6vc6` · `fechado`/`won` |
| Comparison | `cmx29b7vz005skwis6udzm3j3` |
| Melhor linha | Tokio Marine R$ 1620,50 (`cmx29b8090060kwis45unv9wa`) |
| Proposta | `cmx29b8760066kwisge7smh5t` · status aceita · PDF 2530 bytes |
| Cliente | `cmx29b8of006mkwis8n4mllxb` |
| Apólice | `E10P-81997537` (`cmx29b8ww006tkwissikcdp42`) |
| Renovação | `cmx29b8zu006xkwisdqd7ssdv` |

---

## 3. Resultado por etapa

### A. Questionários — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Template ativo | OK | Builder `/questionarios/templates` · TESTE E2E |
| Share público sem Lead | OK | token + URL `/q/...` |
| Validação obrigatórios | OK | complete vazio → 400 |
| Envio + persistência | OK | status `completed` |
| Reenvio | OK | 409 |
| Nav `/questionarios` root | PENDENTE | placeholder; usar `/questionarios/templates` |

### B. Leads — OK (telefone PENDENTE no template)

| Item | Status | Evidência |
|------|--------|-----------|
| Criação automática | OK | Lead exclusivo criado no complete |
| Nome / CPF / e-mail | OK | preservados |
| Telefone via formulário | PENDENTE | template sem campo PHONE |
| Origem | OK | `instagram` ← INSTAGRAM |
| Vínculo submission | OK | `submission.leadId` |
| Sem duplicidade | OK | duplicates=1 |
| Indicadores | OK | total 37 · novos 10 · atendimento 3 · fechados 22 · perdidos 2 ≡ API `meta.counts` |

### C. Pipeline — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Entrada Novo Lead | OK | stage `novo` |
| Movimentação | OK | qualificacao→contato→cotacao→proposta→fechado/won |
| Atendimento | OK | activity 201 |
| Persistência reload | OK | Kanban Fechamento · filtro `81997537` |
| UI `/crm/negocios` | OK | card exclusivo em Fechamento |

### D. Cotações — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Comparativo + Lead/Deal | OK | UI + API |
| Linhas Porto / Tokio | OK | 1850,90 / 1620,50 |
| Melhor prêmio | OK | Tokio selecionado · badge UI |
| Indicadores | OK | comparativos 10 · menor prêmio R$ 1.621 |

### E. Propostas — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Criação a partir da cotação | OK | valor 1620,50 · Tokio Marine |
| PDF profissional | OK | generate-pdf 201 · download `%PDF` |
| Envio / visualização / aceite | OK | timestamps + status Aceita |
| Histórico UI | OK | Criada→PDF→Enviada→Visualizada→Respondida |
| Assinatura eletrônica | PENDENTE | documentado E9 (sem provedor) |

### F. Clientes — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Conversão (deal won) | OK | CustomerActivation |
| Dados preservados | OK | nome/CPF/e-mail |
| 360 | OK | GET 200 |
| Anti-duplicidade | OK | POST duplicado → 400 |
| UI `/clientes` | OK | busca CPF |

### G. Apólices — OK (E8)

| Item | Status | Evidência |
|------|--------|-----------|
| Cadastro | OK | `POST /policies` (número, seguradora, produto, prêmio, vigência) |
| Vínculo Cliente + Negócio | OK | UI painel + API |
| Persistência | OK | GET + listagem UI |
| FK Proposta→Apólice | N/A | fora do contrato (nota UI) |
| `issue-from-deal` | OK* | funciona pós-cliente; no script o POST direto foi o caminho principal |

### H. Renovação — OK

| Item | Status | Evidência |
|------|--------|-----------|
| Criar renovação | OK | 201 |
| Fila `/crm/renovacoes` | OK | `E10P-81997537` |
| `/renovacoes` legado | OK | redirect (E8) — sem crash E7 |

---

## 4. Matriz API (resumo)

Script: `node scripts/e10-crm-homologation.cjs`

| Contagem | Valor |
|----------|-------|
| OK | 51 |
| FALHA | 0 |
| PENDENTE | 1 (telefone no template) |

---

## 5. Navegação UI validada

| Rota | Resultado |
|------|-----------|
| `/leads` | OK · Lead E10 + cards ≡ meta |
| `/crm/negocios` | OK · deal em Fechamento |
| `/cotacoes` | OK · comparativo + melhor prêmio |
| `/propostas` | OK · Aceita + histórico + PDF |
| `/clientes` | OK · PF Ativo |
| `/apolices` | OK · E10P-81997537 (não é mais placeholder) |
| `/crm/renovacoes` | OK · fila com E10 |
| `/questionarios/templates` | OK · builder + share |
| `/questionarios` | PENDENTE · SectionPlaceholder |

---

## 6. Bugs / pendências

| # | Severidade | Descrição |
|---|------------|-----------|
| P1 | Baixa | Template `TESTE E2E INSUREFLOW` sem telefone — captura pública não preenche `Lead.phone` |
| P2 | Baixa | `/questionarios` (root) ainda placeholder; nav da sidebar não redireciona para `/templates` |
| P3 | Info | Hydration warning recorrente em `app-sidebar` / `button` (DevTools) — não bloqueia fluxo |
| P4 | Info | Assinatura eletrônica de proposta permanece futura (campos existem; provedor não) |
| P5 | Info | `DealStageHistory` não é serializado no GET deal; comprovado via stage persistido + activities |

---

## 7. Evidências

| Arquivo | Conteúdo |
|---------|----------|
| `e10-api-results.json` | Matriz API + IDs |
| `proposta-INSUREFLOW-E2E-001.pdf` | PDF gerado |
| `01-pipeline-e10.png` | Kanban comercial |
| `02-cotacoes-e10.png` | Comparativo + melhor prêmio |
| `03-propostas-e10.png` | Proposta aceita + histórico |
| `04-clientes-e10.png` | Cliente PF |
| `05-renovacoes-e10.png` | Fila com E10P |
| `06-apolices-e10.png` | Apólice + vínculos |
| `07-questionarios-templates-e10.png` | Builder template E2E |

---

## 8. Conclusão

O CRM comercial InsureFlow **está homologado de ponta a ponta no ambiente local** para o cenário exclusivo **INSUREFLOW E2E 001**, cobrindo captação pública, funil, documentos de proposta, cliente, apólice e renovação, com indicadores alinhados à API e UIs operacionais (incluindo Apólices pós-E8).  

**Critérios de GO local:** atendidos.  
**Push / merge / deploy:** não realizados nesta sprint (homologação apenas).
