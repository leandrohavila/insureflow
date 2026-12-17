# Sprint E12.2 — Padronização do Design System

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-29  
**Pré-requisito:** E12.1 (`e12-1-auditoria-design-system.md`)  
**Push / merge / deploy:** não realizados  
**Redesign de páginas:** não realizado (escopo E12.3+)

**Veredito:** Tokens comerciais e pills legíveis no canvas ivory; Dialog/Sheet com presets `sm|md|lg`; shell comercial, controles CRM, Input/FormSelect e botões `crm*` sem HEX ad-hoc. Fluxos E10/E11 preservados nos utilitários.

---

## 1. O que foi feito

| Objetivo | Implementação |
|----------|----------------|
| Consolidar tokens | `--commercial-*` + `--crm-pill-*` em `avila-brand.css`; modal/sheet sizes em `foundation.css` |
| Eliminar HEX no shell compartilhado | `commercial-light-shell`, `crm-controls`, `crm-form-drawer`, `entity-sheet-shell`, `button` (`crmPrimary`/`crmSecondary`) |
| StatusPill no canvas claro | Soft/outline via `--crm-pill-*-fg/bg` (sem `sky-300` / `emerald-300`) |
| Presets Dialog/Sheet | Prop `size` + `overlay-size.ts` (`--if-layout-modal-*` / `--if-layout-sheet-*`) |
| Formulários / botões / seletores | `formControlClassName`, `formSelectClassName`, `Input` h-9 com borda comercial |
| Shell comercial | Classes e `commercialLightSurfaceStyle` compartilhados |

**Fora desta etapa (proposital):** redesign de `/leads`, share dialog E11, form público; HEX locais ainda presentes em `leads-page.tsx` (`statusStyles`) e workspaces pontuais (E12.3+).

---

## 2. Arquivos alterados / criados

| Arquivo | Ação |
|---------|------|
| `apps/web/app/avila-brand.css` | Tokens `--commercial-*`, `--crm-pill-*`; `--border` → commercial |
| `apps/web/lib/design-system/foundation.css` | `--if-layout-modal-sm\|md\|lg`, `--if-layout-sheet-*` |
| `apps/web/lib/design-system/overlay-size.ts` | **Criado** — presets |
| `apps/web/lib/design-system/overlay-size.spec.ts` | **Criado** |
| `apps/web/lib/design-system/index.ts` | Export overlay-size |
| `apps/web/components/ui/dialog.tsx` | Prop `size` |
| `apps/web/components/ui/sheet.tsx` | Prop `size` |
| `apps/web/components/ui/button.tsx` | `crmPrimary` / `crmSecondary` → vars |
| `apps/web/components/ui/input.tsx` | Contorno comercial light + dark preservado |
| `apps/web/components/design-system/forms.tsx` | `formControlClassName` + select alinhado |
| `apps/web/components/crm/primitives/status-pill.tsx` | Tons light-safe |
| `apps/web/components/crm/primitives/status-pill.spec.ts` | **Criado** |
| `apps/web/components/crm/primitives/entity-sheet-shell.tsx` | Surface via `commercialLightSurfaceStyle` |
| `apps/web/components/crm/commercial-light-shell.tsx` | HEX → tokens + surface style |
| `apps/web/components/crm/commercial-light-shell.spec.ts` | **Criado** |
| `apps/web/components/crm/crm-controls.tsx` | HEX → tokens |
| `apps/web/components/crm/crm-controls.spec.ts` | Expectativas atualizadas |
| `apps/web/components/crm/crm-form-drawer.tsx` | Tokens + surface compartilhada |

Contratos API / regras comerciais: **inalterados**.

---

## 3. Como usar os presets (para E12.3–E12.5)

```tsx
<DialogContent size="md">…</DialogContent>   // share inteligente → md/lg
<SheetContent size="lg" side="right">…</SheetContent>
```

Defaults permanecem `sm` (compatível com consumidores existentes).

---

## 4. Testes executados

| Suite | Resultado |
|-------|-----------|
| `crm-controls.spec.ts` | passed |
| `commercial-light-shell.spec.ts` | passed |
| `status-pill.spec.ts` | passed |
| `overlay-size.spec.ts` | passed |
| `intelligent-share.util.spec.ts` + `builder-share.util.spec.ts` (regressão E11) | **10 passed** |
| **Total** | **21 passed / 6 files** |

---

## 5. Evidências visuais

Pasta: `.smoke-evidence/crm-e12/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-2-before-leads-1366.png` | Antes (com dados) |
| `e12-2-after-leads-data-1366.png` | Depois 1366px com tabela |
| `e12-2-after-leads-1366.png` | Depois (janela API down — estado vazio) |
| `e12-2-after-leads-768.png` | Tablet 768px |
| `e12-2-after-leads-390.png` | Mobile 390px |
| `e12-2-after-cotacoes-shell.png` | Cotações (shell comercial) — se capturado |

**Nota:** Durante a validação a API caiu e foi reiniciada localmente; a listagem voltou a carregar (37 leads / status visíveis). Não houve push/deploy.

---

## 6. Responsividade (1366 / 768 / 390)

| Viewport | Observação |
|----------|------------|
| 1366 | Shell, filtros e tabela legíveis; tokens comerciais aplicados no filter card |
| 768 | Filtros empilham; cards de métrica em grid; sem quebra estrutural do DS |
| 390 | Header/ações compactos; filtros em coluna; área útil preservada |

Contraste dos controles: borda `--commercial-border`, texto `--commercial-ink`, focus navy/gold ring.

---

## 7. Regressões verificadas

- Leads listagem + filtros + ações: carregam após API up  
- Utilitários share E11: testes unitários OK  
- Cotações abre com chrome comercial  
- Nenhuma alteração de endpoint ou payload  

---

## 8. Pendências (para E12.3+)

| # | Item | Etapa |
|---|------|-------|
| P1 | Migrar `statusStyles` hex de `leads-page` → `StatusPill` | E12.3 |
| P2 | Aplicar `DialogContent size="md\|lg"` no share E11 + layout | E12.4 |
| P3 | Form público width / progress (tokens já disponíveis) | E12.5 |
| P4 | HEX remanescentes em workspaces (`renewals`, `reactivations`, etc.) | incremental |
| P5 | Select DS completo (ainda native + FormSelect) | opcional pós-E12 |

---

## 9. Próximo passo

Aguardando autorização para **E12.3 — Redesign de `/leads`**, consumindo StatusPill + chrome comercial já padronizados.
