# Sprint E8 — Apólices, Renovações e Indicadores

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-24  
**Evidências:** `.smoke-evidence/crm-e8/`  
**Pré-requisito:** lacunas E7 (UI Apólices, `/renovacoes` crash, cards ≠ `meta.counts`)

**Veredito:** critérios de conclusão atendidos — UI de Apólices funcional, `/renovacoes` redireciona sem `forbidden()`, indicadores de Leads alinhados a `meta.counts` da API.

---

## 1. Diagnóstico

### 1.1 Apólices (P0)
- API homologada em E7 (`GET/POST /policies`, `PATCH/:id`, `issue-from-deal`).
- UI era `SectionPlaceholder` via catch-all `[[...slug]]`.
- Contrato real: `insurer`, `policyNumber`, `productLine`, `premiumValue`, `effectiveFrom`/`effectiveTo`, `status`, `customerId`, `dealId` — **sem** `proposalId` nem documentos no serialize.

### 1.2 Renovações (P0)
- `/crm/renovacoes` OK; `/renovacoes` caía no catch-all.
- `getNavPermission("renovacoes")` retorna `undefined` (item de nav usa `segment: "crm"`).
- `canAccessSegment` → false → `forbidden()` sem `experimental.authInterrupts` → crash.

### 1.3 Indicadores (P1)
- Cards usavam `useLeadCaptureMetrics`, que **somava** `meta.counts` de Corretora + Imobiliária.
- Lista usava um único escopo (header BU / filtros) → ex.: cards `new=22` vs API `new=10`.
- Em loading, risco de exibir `0` falso se não houver placeholder.

---

## 2. Arquivos alterados / criados

| Arquivo | Ação |
|---------|------|
| `apps/web/app/(dashboard)/apolices/page.tsx` | Criado — página dedicada |
| `apps/web/components/policies/policies-page.tsx` | Criado — listagem, filtros, detalhe, create/edit |
| `apps/web/lib/data-access/modules/policies/{types,api,hooks,index}.ts` | Criado/expandido |
| `apps/web/app/api/policies/route.ts` | GET+POST BFF |
| `apps/web/app/api/policies/[id]/route.ts` | GET+PATCH BFF |
| `apps/web/lib/data-access/modules/index.ts` | Export `policiesDataAccess` |
| `apps/web/app/(dashboard)/renovacoes/page.tsx` | Criado — `redirect("/crm/renovacoes")` |
| `apps/web/components/leads/leads-page.tsx` | Cards ← `meta.counts` do mesmo escopo da lista |
| `apps/web/lib/leads/use-lead-capture-metrics.ts` | Funil a partir de query única (sem soma de BUs) |
| `apps/web/lib/leads/lead-capture-metrics.ts` (+ spec) | Prioriza `total`/`counts` da listagem |

---

## 3. Funcionalidades implementadas

### Apólices
- Listagem paginada + detalhe (número, cliente, seguradora, produto, prêmio, vigência, status).
- Filtros: status (chips) + seguradora (contrato API).
- Cadastro e edição com `policies:manage` (via `useCanManage("policies:view")`).
- Vínculos: Cliente e Negócio (`dealId`); proposta documentada como fora do contrato.
- Query `?customerId=` / `?dealId=` preservados.

### Renovações
- Navegação direta `/renovacoes` → `/crm/renovacoes` (compatível com links legados).
- `/crm/renovacoes` inalterado.

### Indicadores
- Cards = `meta.counts` + `meta.total` da mesma agregação da lista (sem status).
- Loading → `—`; erro → mensagem, sem inventar números.
- Validado: `novos 10` / `em atendimento 3` / `fechados 19` / `perdidos 2` / total `34` ≡ API.

---

## 4. Testes executados

| Teste | Resultado |
|-------|-----------|
| `vitest` `lead-capture-metrics.spec.ts` | OK (3) |
| UI `/apolices` lista + detalhe E7P-79736692 | OK |
| BFF `GET /api/policies` total 12 | OK |
| `/renovacoes` → `/crm/renovacoes` | OK |
| Cards Leads vs `meta.counts` | OK |
| Regressão visual: Leads, Renovações, Apólices | OK |

---

## 5. Evidências

| Arquivo | Conteúdo |
|---------|----------|
| `01-apolices.png` | UI Apólices com E7P + filtros |
| `02-renovacoes-redirect.png` | Fila após redirect de `/renovacoes` |
| `03-leads-indicators.png` | Cards 10/3/0/19/2 alinhados à API |

---

## 6. Pendências remanescentes

- Vínculo Apólice↔Proposta e documentos: **não existem no contrato** (não inventados).
- Card “Sem contato” continua espelhando `new` (semântica UX; API não expõe `lost` em `counts` — perdidos = total − soma dos counts).
- Hydration warning do `sidebar.tsx` (pré-existente).
- `issue-from-deal` / cancel / renew na UI: API existe; formulário cobriu create/update manual.
- Isolamento multi-tenant: comportamento E7 preservado; reteste comercial não reexecutado nesta sprint.

---

## 7. Conclusão

E8 fecha as três lacunas P0/P1 da E7 sem alterar regras comerciais nem inventar endpoints. O CRM comercial passa a ter gestão visual de apólices, rota de renovações estável e indicadores consistentes com a API.
