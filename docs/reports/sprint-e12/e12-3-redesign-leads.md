# Sprint E12.3 — Redesign da tela de Leads

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-29  
**Pré-requisito:** E12.2 (tokens / StatusPill / shell comercial)  
**Push / merge / deploy:** não realizados

**Veredito:** `/leads` passou a consumir o Design System E12.2 — indicadores comerciais, filtros compactos, tabela com StatusPill e ações enxutas, cards mobile e sheet de detalhe com próxima ação destacada. Contratos API, ACL e compartilhamento E11 preservados.

---

## 1. Implementação

### Indicadores
- `LeadCaptureMetricsGrid` alinhado a `commercialMetricCardClass` / grid comercial.
- Tokens `--commercial-*` e `--crm-pill-*`; click-to-filter e mapping `meta.counts` intactos (`computeLeadCaptureMetrics`).
- Validação visual: filtro “Leads novos” → Status=Novo, contagem do título **10**, chips ativos; KPIs globais permanecem 10/10/3/0/22/2 (query de indicadores sem status).

### Filtros
- Card via `crmFilterCardClass`.
- Campos full-width no mobile / compactos no desktop.
- Chips de filtros aplicados preservados.

### Listagem
- Colunas rebalanceadas (Lead ~200px, Contato ~168px, Origem ~110px…).
- Status → `StatusPill` + `LEAD_STATUS_*` (fonte única em `lead-shared`).
- Coluna “Ação” fundida em **Negócio** (Converter / Abrir negócio).
- Ações: WhatsApp + Abrir + menu (Ligar, Agendar, share E11, convert, edit, delete).
- Wrapper `commercialTableWrapClass`; desktop `md+`.

### Mobile
- `LeadListMobile`: cards com status, contato, pipeline, Converter/Negócio, WhatsApp, Abrir e menu (inclui **Compartilhar questionário**).
- Paginação compacta abaixo de `md`.

### Detalhe
- Sheet legado: `StatusPill`, bloco **Próxima ação comercial**, CTA **Abrir negócio** no header, chrome comercial.

---

## 2. Arquivos alterados / criados

| Arquivo | Ação |
|---------|------|
| `apps/web/components/leads/leads-page.tsx` | Redesign listagem/filtros/ações/mobile |
| `apps/web/components/leads/lead-capture-metrics.tsx` | Cards DS E12.2 |
| `apps/web/components/leads/lead-list-mobile.tsx` | **Criado** — cards mobile |
| `apps/web/components/leads/lead-detail-sheet.tsx` | Header / próxima ação / StatusPill |
| `apps/web/components/leads/lead-shared.ts` | Comentário: fonte única de status |

API / E11 dialog / regras comerciais: **inalterados**.

---

## 3. Testes

| Suite | Resultado |
|-------|-----------|
| `lead-capture-metrics.spec.ts` | passed |
| `lead-detail-view.spec.ts` | passed |
| `lead-operational-signals.spec.ts` | passed |
| `intelligent-share.util.spec.ts` (E11) | passed |
| `status-pill` + `commercial-light-shell` | passed |
| **Total** | **26 passed / 6 files** |

### Homologação manual
- Filtro por métrica → Status Novo + chip + título 10  
- Menu: Ligar · Agendar · Abrir negócio · Preencher · **Compartilhar questionário** · Converter · Editar · Excluir  
- Sheet detalhe com próxima ação e seções Cadastro/Comercial/…  
- Viewports 1366 / 768 / 390  

---

## 4. Evidências

`.smoke-evidence/crm-e12/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-3-before-leads-1366.png` | Antes |
| `e12-3-after-leads-1366.png` | Depois desktop |
| `e12-3-after-lead-detail.png` | Sheet detalhe |
| `e12-3-after-leads-768.png` | Tablet |
| `e12-3-after-leads-390.png` | Mobile (filtros) |
| `e12-3-after-leads-390-cards.png` | Mobile (scroll/lista) |

---

## 5. Pendências

| # | Item | Nota |
|---|------|------|
| P1 | Default `?sheet=v2` | Mantido legado por risco E10; polish V2 incremental |
| P2 | HEX em workspaces irmãos | Fora de `/leads` |
| P3 | Share dialog layout | **E12.4** |
| P4 | Form público | **E12.5** |

---

## 6. Próximo passo

Aguardando autorização para **E12.4 — Redesign do compartilhamento inteligente**.
