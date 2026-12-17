# Sprint E9 — Padronização UX Comercial e Evolução Documental

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-24  
**Evidências:** `.smoke-evidence/crm-e9/`

**Veredito:** Cotações, Propostas, Apólices e Renovações passam a usar a superfície clara do CRM (ivory + cards brancos + tipografia navy), com indicadores, filtros chip e painel de detalhes padronizados. Contratos de API preservados.

---

## 1. Diagnóstico

| Módulo | Antes | Causa |
|--------|-------|-------|
| Cotações / Propostas / Apólices | Miolo escuro (`html.dark`) | Fora de `isCrmCanvasPath` |
| Renovações | Escuro + lista simples | Excluída do canvas; UI sem indicadores/período/detalhe |
| Comparativo | Linhas básicas | Sem destaque de menor prêmio / painel de vínculos |
| Propostas docs | PDF OK; assinatura só placeholder | Campos `signature*` no contrato, sem provedor |

---

## 2. Arquivos alterados

| Arquivo | Mudança |
|---------|---------|
| `apps/web/lib/layout/crm-canvas.ts` (+ spec) | Inclui `/cotacoes`, `/propostas`, `/apolices`, `/renovacoes`, `/crm/renovacoes*` no canvas claro |
| `apps/web/components/crm/commercial-light-shell.tsx` | Shell compartilhado (métricas, painéis, tipografia) |
| `apps/web/components/quotes/quotes-page.tsx` | UX clara + chips + métricas + painel com vínculos |
| `apps/web/components/quotes/quote-comparison-table.tsx` | Destaque “Melhor prêmio” |
| `apps/web/components/quotes/proposals-page.tsx` | UX clara + histórico + bloco documental |
| `apps/web/components/policies/policies-page.tsx` | Alinhamento ao shell + métricas |
| `apps/web/components/crm/renewals-workspace.tsx` | Tabela, filtros período/status, urgência, detalhe, Converter/Perdida |
| `apps/web/app/(dashboard)/crm/renovacoes/page.tsx` | `CrmPageHeader` + canvas |

---

## 3. Comparativo visual (antes → depois)

| Aspecto | Antes | Depois |
|---------|-------|--------|
| Fundo do miolo | Escuro (fora do canvas) | Ivory + `avila-crm-canvas` |
| Cards | Superfície glass/dark | Brancos `#fff` / borda `#D6CFC4` |
| Tipografia | Clara sobre dark | Navy `#10294B` |
| Filtros | Select solto / inconsistente | Chips CRM padronizados |
| Indicadores | Ausentes ou implícitos | Metric strip superior |
| Detalhe | Variável | Painel lateral/inferior padronizado |
| Renovações | Lista border-white/06 | Tabela + urgência de vencimento |

---

## 4. Funcionalidades por módulo

### Cotações
- Chips de workflow, métricas (comparativos, linhas, propostas, menor prêmio).
- Painel: Lead / Negócio / Cliente / Propostas.
- Comparativo com destaque de menor prêmio e coberturas.

### Propostas
- Listagem + chips de status + métricas.
- Histórico derivado de timestamps do contrato (`createdAt`, `sentAt`, `viewedAt`, …).
- PDF: ações `generate-pdf` / download (contrato existente).
- Assinatura eletrônica: **documentada como etapa futura** (campos existem; provedor não).

### Apólices
- Shell E8 preservado + métricas + canvas claro.

### Renovações
- Indicadores: fila / vencidas / 30 dias / em andamento.
- Filtros status + período (`dueInDays` / overdue).
- Painel com Converter / Perdida; rota `/renovacoes` → `/crm/renovacoes` preservada.

---

## 5. Testes executados

| Teste | Resultado |
|-------|-----------|
| `crm-canvas.spec.ts` | OK |
| `lead-capture-metrics` / `crm-controls` | OK |
| UI Cotações (6 comparativos, painel E7) | OK |
| UI Propostas (histórico + PDF actions) | OK |
| UI Apólices (12 registros) | OK |
| UI Renovações (urgência + filtros) | OK |
| Redirect `/renovacoes` | OK |

---

## 6. Evidências

| Arquivo | Conteúdo |
|---------|----------|
| `01-cotacoes.png` | Canvas claro + comparativo |
| `02-propostas.png` | Centro de propostas + histórico/docs |
| `03-apolices.png` | Apólices padronizadas |
| `04-renovacoes.png` | Fila com indicadores de vencimento |

---

## 7. Pendências

- Integração real de assinatura eletrônica (provedor).
- Em viewports estreitos o painel de detalhes empilha abaixo da tabela (split `lg:`).
- Carteira `/crm/renovacoes-carteira` ainda é workspace paralelo (não unificado nesta sprint).

---

## 8. Conclusão

E9 uniformiza a experiência visual comercial no padrão claro do CRM e evolui a camada documental de propostas sem inventar contratos. Assinatura eletrônica permanece roadmap explícito.
