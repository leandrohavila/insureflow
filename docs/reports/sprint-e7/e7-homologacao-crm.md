# Sprint E7 — Homologação Ponta a Ponta do CRM Comercial

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-24  
**Lead exclusivo:** `E6 Pipe 75438784` (captação pública E6 · origem `instagram`)  
**IDs:** Lead `cmwtvpvm8000bkww00tqos7n4` · Deal `cmwtvpvq5000dkww0f5il2u4a` · Cliente `cmwty9co1000tkwjsuqs0ejvy` · Apólice `cmwty9zf6001ckwjsmrj7ufgq` (`E7P-79736692`)  
**Evidências:** `.smoke-evidence/crm-e7/` · Resultados API: `e7-api-results.json`

**Veredito:** o fluxo comercial **Lead → Pipeline → Atendimento → Cotação → Proposta → Cliente → Apólice (API) → Renovação** foi comprovado com **persistência e vínculos** no tenant `insureflow`. A UI de **Apólices** permanece placeholder; o CRM **não** está homologado apenas por páginas abrirem — a cadeia de dados foi validada via API + UI operacional.

---

## 1. Inventário dos módulos

| Módulo | Rota UI | API | Estado |
|--------|---------|-----|--------|
| Leads | `/leads` | `/api/v1/leads` | Implementado |
| Pipeline / Negócios | `/crm/negocios` (Kanban) | `/api/v1/crm/deals` | Implementado |
| `/pipeline` | legado | — | Erro / não usar |
| Agenda / atividades | drawer negócio + activities | `/api/v1/activities` | Implementado |
| Cotações | `/cotacoes` | `/api/v1/quotes/comparisons` (+ linhas) | Implementado |
| Propostas | `/propostas` | `/api/v1/quotes/proposals` | Implementado (PDF/assinatura parcial) |
| Clientes | `/clientes` | `/api/v1/customers` (+ activation) | Implementado |
| Customer 360 | `/clientes/...` / 360 | endpoints 360 | Implementado |
| Apólices | `/apolices` | `/api/v1/policies` (+ `issue-from-deal`) | **API OK · UI NÃO IMPLEMENTADA** |
| Renovações | `/crm/renovacoes` | `/api/v1/policy-renewals` | Implementado |
| `/renovacoes` (sem `/crm`) | catch-all | — | **FALHA** (`forbidden()`) |
| Questionários / captação E6 | público + builder | questionnaires complete | Pré-requisito E6 OK |
| Sinistros | placeholder | — | Fora do escopo E7 |

### Pipeline — estados e transições

`CRM_DEAL_STAGES` (sem FSM rígido):  
`novo` → `qualificacao` → `contato` → `cotacao` → `visita` → `proposta` → `negociacao` → `contrato` → `fechamento` → `fechado`  

Status: `open` | `won` | `lost` | `archived`  

Board seguros (aliases): Novo Lead, Contato, Cotação, Proposta, Fechamento.  
Convert Lead default: estágio `novo`. Histórico: `DealStageHistory` em PATCH de estágio.

### Vínculos comprovados

```
Public Capture (E6)
  → Lead (source=instagram, dealId)
    → Deal (convertedLead, stage/status)
      → Activities (dealId/leadId)
      → QuoteComparison (leadId, dealId, customerId)
           → Quote lines (insurer, premiumValue)
           → Proposal (quoteId, comparisonId)
      → CustomerActivation (deal won) → Customer
      → Policy (issue-from-deal: customerId, dealId)  [sem FK Proposal]
           → PolicyRenewal (clientId, policyId, …)
```

### Multi-tenant / ACL

- Isolamento por `tenantId` + header `x-business-unit-id`.
- Perfil `comercial@insureflow.com` **não** enxerga Lead/Deal do admin E6 (`leadsFound=[]`, deal `404`).
- Tenant inválido → `401`.

---

## 2. Fluxo testado (cenário principal)

1. Lead E6 Pipe recebido da captação pública (já existente).
2. Visualização/edição de notes (`E7 homolog…`), origem, atribuição Ana Costa.
3. Deal movido `novo` → `contato` → `fechado`/`won` com persistência.
4. Atividades + tarefa/lembrete no deal.
5. Comparativo + linha Tokio Marine R$ 980 (`insurer` / `premiumValue`).
6. Proposta `E7 Proposta Final` vinculada à cotação; GET por id OK.
7. Cliente ativado no won; listagem `/clientes` PF Ativo.
8. Apólice emitida via API `issue-from-deal` (`E7P-79736692`, Porto Seguro, 1250.5).
9. Renovação criada; fila `/crm/renovacoes` exibe `E6 Pipe · E7P-79736692`.

---

## 3. Resultado por funcionalidade

### A. Leads — OK

| Item | Status |
|------|--------|
| Visualizar | OK |
| Dados cadastrais | OK |
| Origem captação | OK (`instagram`) |
| Histórico / submissão | OK |
| Editar | OK |
| Atribuição corretor | OK |

### B. Pipeline — OK (indicadores UI PENDENTE)

| Item | Status |
|------|--------|
| Localizar no Kanban | OK (`/crm/negocios`) |
| Movimentação | OK |
| Persistência | OK |
| Histórico stages | OK |
| Indicadores | PENDENTE (cards vs meta) |

### C. Atendimento — OK

Atividades, observações, tarefas/lembretes e histórico validados (API; drawer com última interação).

### D. Cotações — OK

Contrato real: `insurer`, `premiumValue` (não `insurerName`/`premium`). UI lista comparativos E7 ligados ao Lead.

### E. Propostas — OK (docs PENDENTE)

Criação/acompanhamento e vínculo com cotação OK. PDF/assinatura: estrutura pronta, integração futura.

### F. Clientes — OK

Conversão via deal won, cadastro, anti-duplicidade (CPF), 360 OK.

### G. Apólices — API OK · UI NÃO IMPLEMENTADA

Emissão e vínculos Cliente/Deal OK. `/apolices` = `SectionPlaceholder`. Sem FK Proposta→Apólice (por design atual).

### H. Pós-venda — OK (alertas PENDENTE · rota curta FALHA)

`/crm/renovacoes` OK com apólice E7. Alertas/automação de renovação não E2E. `/renovacoes` quebra com `forbidden()`.

---

## 4. Relatórios e indicadores

| Indicador | Resultado | Status |
|-----------|-----------|--------|
| Total Leads | 34 | OK (API) |
| Por estágio (API meta) | new 10 · contacted 3 · converted 19 | OK |
| Por origem | source no Lead (`instagram`) | OK pontual |
| Conversões | deal `won` + customer | OK |
| Propostas | metrics `activeProposals=3` · UI 3 criadas | OK |
| Apólices | GET por id OK · list search frágil | PENDENTE listagem |
| Consistência cards UI × API | KPI “Leads novos 22” ≠ meta.new 10 | PENDENTE |

---

## 5. Segurança

| Teste | Status |
|-------|--------|
| Isolamento entre BUs / ownership comercial | OK |
| Tenant inválido | OK (401) |
| Permissões perfil comercial vs admin | OK |
| Integridade vínculos Lead↔Deal↔Customer↔Policy | OK |
| Auditoria completa de operações | PENDENTE |

---

## 6. Bugs identificados

| # | Severidade | Descrição | Classificação |
|---|------------|-----------|---------------|
| B1 | Alta (UX) | `/apolices` apenas placeholder; gestão só via API | NÃO IMPLEMENTADA |
| B2 | Média | `/renovacoes` (sem `/crm`) cai no catch-all e chama `forbidden()` sem `experimental.authInterrupts` → crash | FALHA |
| B3 | Baixa | Cards KPI de Leads divergem de `meta.counts` da API | PENDENTE |
| B4 | Baixa | Hydration error recorrente em `sidebar.tsx` (overlay DevTools) | PENDENTE |
| B5 | Baixa | Jornada comercial no drawer permanece “bloqueada” após deal `won` | PENDENTE |
| B6 | Info | Rota `/pipeline` não é a UI operacional (usar `/crm/negocios`) | PENDENTE |
| B7 | Info | Smoke inicial falhou com DTO inventado (`insurerName`/`premium`); contrato real OK | N/A (script) |
| B8 | Baixa | Renovações duplicadas para a mesma apólice E7 na fila | PENDENTE |

**Correções de produto nesta sprint:** nenhuma (homologação; bugs comprovados de UI/placeholder documentados, fora de alteração comercial sem autorização).

---

## 7. Integrações ausentes / parciais

- UI completa de Apólices (CRUD, documentos, vigência visual).
- FK / emissão Apólice a partir de Proposta aceita.
- Assinatura eletrônica de proposta.
- Alertas automatizados de renovação / pós-venda.
- Trilha de auditoria unificada exportável.
- Alinhamento KPI operacional × métricas API.

---

## 8. Roadmap de correções (sugerido)

1. **P0** — Implementar UI de Apólices consumindo API existente (`issue-from-deal`, list/get).
2. **P0** — Corrigir ACL catch-all: habilitar `experimental.authInterrupts` **ou** mapear `/renovacoes` → `/crm/renovacoes` e evitar `forbidden()` crash.
3. **P1** — Unificar contadores Leads (mesma fonte que `meta.counts`).
4. **P1** — Atualizar jornada comercial pós-`won` (desbloquear Cliente/Cotações quando já existirem).
5. **P2** — PDF + fluxo de status de proposta até aceite → emissão.
6. **P2** — Deduplicar renovações / idempotência no POST.
7. **P3** — Remover/redirect `/pipeline` legado; hydratation sidebar.

---

## 9. Evidências visuais

| Arquivo | Conteúdo |
|---------|----------|
| `01-pipeline-deal-e6.png` | Drawer deal E6 Pipe Fechado + propostas |
| `02-clientes-e6.png` | Cliente E6 Pipe PF Ativo |
| `03-cotacoes-e6.png` | Comparativo + Tokio Marine R$ 980 |
| `04-propostas-e6.png` | Centro de Propostas E7 ↔ E6 Pipe |
| `05-apolices-placeholder.png` | Placeholder Apólices |
| `06-renovacoes-path-error.png` | Crash `/renovacoes` |
| `07-crm-renovacoes-e6.png` | Fila com E6 Pipe · E7P-79736692 |
| `08-leads-e6.png` | Lista Leads 34 · E6 Convertido/Fechado |
| `e7-api-results.json` | Matriz classificada + IDs |

---

## 10. Conclusão

O CRM comercial **suporta ponta a ponta no backend** e nas UIs de Leads, Pipeline, Cotações, Propostas, Clientes e Renovações, com isolamento multi-tenant verificado. **Não homologar Apólices na UI** até existir gestão além do placeholder. Persistência e integridade do Lead E6 foram comprovadas além da abertura de telas.
