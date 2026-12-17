# Sprint E12.1 — Auditoria do Design System e plano de execução

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-29  
**Escopo desta etapa:** somente leitura — **nenhuma alteração de código** até aprovação do plano.  
**Push / merge / deploy:** não realizados

---

## 1. Veredito

O Design System **já existe**, com identidade Ávila (ivory / navy / gold) e primitivas CRM. O problema não é ausência de tokens — é **adoção inconsistente**: hex paralelos, headers/métricas duplicados, badges de status em três estilos, e layouts apertados no share e no formulário público.

Referências HubSpot / Pipedrive / Linear serão usadas como **princípios** (hierarquia, densidade útil, menus contextuais, progresso claro), adaptados à marca InsureFlow — sem copiar UI.

---

## 2. Inventário do Design System

### Camadas de tokens (ordem de override)

| # | Arquivo | Papel |
|---|---------|-------|
| 1 | `packages/ui/src/styles/insureflow.css` | Base SaaS OKLCH + `--if-*` (tipo, espaço, radius, shadow, layout) |
| 2 | `apps/web/app/avila-brand.css` | Brand Ávila: navy/gold/ivory + `--avila-action-*` |
| 3 | `apps/web/lib/design-system/foundation.css` | Layout, z-index, alturas de controle |
| 4 | `apps/web/app/crm-operational.css` | Surfaces CRM `--crm-surface-*`, `--crm-tone-*`, stages |
| 5 | `apps/web/app/globals.css` | Entry que compõe as camadas |

### Brand (valores canônicos)

| Token | Valor |
|-------|-------|
| `--avila-navy-950` | `#000c24` |
| `--avila-navy-900` | `#10294b` (primary light) |
| `--avila-gold-600` / `400` | `#c09048` / `#deae5d` |
| `--avila-ivory` / `--avila-paper` | `#f5f0e7` / `#fffcfa` |
| `--border` | `#d6cfc4` |
| Ações | `--avila-action-primary\|success\|whatsapp\|danger\|…` |

Escalas úteis já definidas: `--if-text-*`, `--if-space-*` (grid 4px), `--if-radius-*`, `--shadow-if-*`, `--if-layout-page-max` / reading / modal.

### Shell da aplicação

| Peça | Path |
|------|------|
| Shell | `components/dashboard/dashboard-shell.tsx` |
| Sidebar | `components/dashboard/app-sidebar.tsx` |
| Topbar | `components/dashboard/app-topbar.tsx` |
| Canvas CRM | classe `avila-crm-canvas` + `insure-main-surface` |

### Componentes compartilhados relevantes

| Camada | Exemplos | Path |
|--------|----------|------|
| shadcn + Base UI | Button, Input, Dialog, Sheet, Dropdown, Badge, Table, Card, Skeleton | `components/ui/*` |
| DS app | PageHeader, FormSelect, Empty/Loading, DataTable | `components/design-system/*`, `components/shared/*` |
| CRM primitives | StatusPill, EntitySheetShell, MetricStrip, FilterChip, SectionPanel | `components/crm/primitives/*` |
| CRM chrome | CrmPageHeader, CommercialMetricStrip, commercial-light-shell | `components/crm/*` |
| `@repo/ui` | Kit enterprise (kpi, drawer, kanban…) | **pouco consumido** pelo web CRM |

**Gap estrutural:** não há `select.tsx` DS — selects nativos + `FormSelect` / `FilterSelect`. Dialog size presets existem em layout tokens (`--if-layout-modal-max`) mas o share E11 ignora e fixa `sm:max-w-lg`.

---

## 3. Diagnóstico por módulo-alvo

### 3.1 Leads (`/leads`)

| Path | Papel |
|------|-------|
| `components/leads/leads-page.tsx` | Listagem, filtros, tabela, ações |
| `components/leads/lead-capture-metrics.tsx` | Indicadores (grid próprio) |
| `components/leads/lead-detail-sheet.tsx` | Sheet legado |
| `components/leads/lead-sheet-v2.tsx` | Sheet v2 (`?sheet=v2`) |
| `components/leads/lead-shared.ts` | Tons / helpers |

**Problemas identificados no código:**

1. **Hierarquia inconsistente** — `PageHeader` (DS) + métricas `LeadCaptureMetricsGrid`, enquanto Quotes/Policies usam `CrmPageHeader` + `CommercialMetricStrip`.
2. **Tabela densamente truncada** — `table-fixed min-w-[1135px]` com larguras rígidas e `truncate` em nome, contato, owner, origem, pipeline e ações.
3. **Ações desconectadas** — 4 icon-buttons inline (Ligar / WA / Agendar / Abrir) + Dropdown “Mais”; coluna ~192px satura e parece menu improvisado.
4. **Status em três estilos** — `statusStyles` hex na tabela; badges no sheet legado; `StatusPill` + `LEAD_STATUS_TONE` no v2. `StatusPill` atual inclina para tons pensados em dark (`sky-300` / `emerald-300`) — contraste fraco no ivory.
5. **Painel lateral já existe** — dual render legacy/v2; oportunidade de consolidar UX do detalhe sem perder listagem (não inventar terceiro sheet).
6. Hex locais (`#D6CFC4`, `#10294B`, …) em cards/filtros em paralelo aos tokens.

**Preservar:** filtros, permissões (`PermissionGate`), ações (converter, questionário, share E11, editar, excluir), query keys / invalidação, contratos de API.

### 3.2 Compartilhamento inteligente (E11)

| Path | Nota |
|------|------|
| `intelligent-questionnaire-share-dialog.tsx` | `DialogContent` com **`sm:max-w-lg` (~512px)** + scroll interno |
| `intelligent-share.util.ts` | Filtros/contexto builder vs leads |

**Problemas:** modal estreito para fluxo denso (template + lead modes + origem + validade + link); selects nativos com `border-[#d6cfc4]`; verdes de sucesso hex locais em vez de `--avila-action-success`; footer de CTAs compete com o scroll.

**Preservar:** contratos E5/E6, modes locked/existing/create/anonymous, tokens públicos, WhatsApp/cópia.

### 3.3 Formulário público (`/questionario/:token`)

| Path | Nota |
|------|------|
| `app/questionario/[token]/page.tsx` | Rota |
| `public-questionnaire-form.tsx` | Container **`max-w-3xl` (~768px)** |
| `intelligent-form-step.tsx` | Etapas |
| `questionnaire-answer-field.tsx` | Campos |

**Problemas:** em desktop largo, coluna estreita central + área vazia lateral; oportunidade de container reading mais largo / composição em duas zonas sem alterar fluxo; CTAs e progresso já existem — precisam de hierarquia e densidade melhores.

**Preservar:** submissions, shares, tokens, versionamento, complete/draft, criação de Lead E6, validação e branching.

---

## 4. Diferenças entre módulos CRM

| Aspecto | Leads | Quotes / Policies | Pipeline |
|---------|-------|-------------------|----------|
| Header | `PageHeader` DS | `CrmPageHeader` | Board chrome |
| Métricas | `LeadCaptureMetricsGrid` | `CommercialMetricStrip` | Colunas / deal metrics |
| Status | Hex pills locais | `StatusPill` | Stage colors |
| Detalhe | Dual sheet | Drawers | Deal sheet / kanban |

Leads é o **outlier**: mais ações por linha, métricas custom, dois sheets, menos alinhamento ao chrome comercial.

---

## 5. Estratégia de padronização (reutilizável)

### Nível Design System (E12.2 — primeiro)

1. **Canonicalizar cores** — preferir `var(--avila-*)` / `var(--border)` / `--avila-action-*`; eliminar hex novos nas superfícies tocadas.
2. **StatusPill light-safe** — variantes legíveis no canvas ivory (mapear `--crm-tone-*`).
3. **Presets de Dialog** — `sm | md | lg` alinhados a `--if-layout-modal-*` (share usa `md`/`lg`).
4. **Chrome de página único** — alinhar Leads ao padrão comercial (`CrmPageHeader` + strip) **ou** documentar especialização mínima das métricas de captação sem inventar terceiro header.
5. **Não reimplementar** o kit `@repo/ui` enterprise no web — reutilizar o que já está em `components/ui` + CRM primitives.

### Nível página (E12.3–E12.5)

1. Leads — colunas, ações no menu contextual, StatusPill, detalhe via sheet existente.
2. Share — largura, seções, área de link destacada, footer sticky.
3. Público — largura responsiva, progresso, CTAs, confirmação.

---

## 6. Plano de execução

| Etapa | Escopo | Critério de saída | Risco |
|-------|--------|-------------------|-------|
| **E12.1** | Auditoria + plano (este doc) | Diagnóstico aprovado | — |
| **E12.2** | Tokens / StatusPill light / commercial shell → CSS vars; dialog size presets | Screenshots DS; smoke visual shell; testes unitários afetados | Médio (regressão nav/chrome) |
| **E12.3** | Redesign `/leads` | Hierarquia, filtros compactos, tabela, ações, sheet; filtros/ACL intactos | Alto operacional |
| **E12.4** | Redesign share dialog E11 | Modal adequado; Copiar/WA; fluxos E11 | Médio |
| **E12.5** | Redesign form público | Desktop largo + mobile full-width; fluxo E6 intacto | Baixo–médio |

**Regra:** não avançar etapa seguinte sem testes + screenshots before/after da etapa corrente.

### Viewports obrigatórios

1920 · 1440 · 1366 · tablet · mobile — contraste, foco, hit targets.

### Fora de escopo / proibido

- Alterar contratos de API ou regras comerciais  
- Remover funcionalidades  
- Endpoints novos sem necessidade comprovada  
- Outras worktrees; push / merge / deploy  
- Quebrar homologação E10/E11  

---

## 7. Arquivos-chave a tocar (previsto — ainda não alterados)

**E12.2:** `avila-brand.css` / `crm-operational.css` (só se necessário), `status-pill.tsx`, `commercial-light-shell.tsx` (hex→vars), possivelmente `dialog.tsx` size variants, `button.tsx` se contraste CRM.

**E12.3:** `leads-page.tsx`, `lead-capture-metrics.tsx`, sheets (`lead-sheet-v2` preferencial), `lead-shared.ts`.

**E12.4:** `intelligent-questionnaire-share-dialog.tsx` (+ util só se UI helpers).

**E12.5:** `public-questionnaire-form.tsx`, `intelligent-form-step.tsx`, campos públicos.

Relatório final agregado: `docs/reports/sprint-e12/` (este arquivo + etapas seguintes + evidências em `.smoke-evidence/crm-e12/`).

---

## 8. Próximo passo

Aguardando autorização para iniciar **E12.2 — Padronização dos componentes compartilhados**, sem redesenhar Leads/Share/Público ainda.
