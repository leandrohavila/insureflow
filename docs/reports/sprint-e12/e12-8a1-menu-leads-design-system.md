# E12.8a.1 — Padronização visual do menu de ações dos Leads

**Data:** 2026-12-16  
**Worktree:** `InsureFlow-wt-crm-ux`  
**Escopo:** somente a aparência do menu ⋯ de Leads  
**Evidências:** `.smoke-evidence/crm-e12/e12-8a1/`  
**Push / merge / deploy:** não realizados

**Veredito:** o menu de ações passou a usar a superfície clara do CRM (paper, texto navy, hover ivory, borda e sombra leves). O hotfix funcional (`DropdownMenuGroup` / ausência de `MenuGroupContext`) permanece intacto. O `DropdownMenu` compartilhado não foi alterado.

---

## Causa da inconsistência visual

O popup do Base UI é portado para o `document.body`, fora de `.avila-crm-canvas` e de `commercialLightSurfaceStyle`.

O tema padrão da aplicação é escuro (`InsureFlowThemeProvider defaultTheme="dark"`). Nesse tema, `--popover` é `--avila-navy-900` (`#10294b`) e `--popover-foreground` é `#f6f1e8`.

`DropdownMenuContent` usa `bg-popover` e `text-popover-foreground`. Medição antes da correção, com o menu aberto em `/leads`:

| Propriedade | Valor medido |
|-------------|--------------|
| Fundo | `rgb(16, 41, 75)` — navy preenchido |
| Texto | `rgb(246, 241, 232)` — branco quente |
| Cabeçalhos | `10px`, `rgb(168, 161, 150)` |

Dialogs e menus comerciais que já estavam corretos reaplicam a superfície clara no próprio portal (`avila-crm-canvas`, `bg-[var(--avila-paper)]`). O menu de Leads não fazia isso.

---

## Correção

Somente `LeadActionMenuContent`. Cada grupo continua dentro de `DropdownMenuGroup` (exigência do hotfix). Handlers, permissões, `disabled`, `align="end"` e `min-w-[15.5rem]` foram mantidos.

A superfície clara é uma classe local que redefine os tokens no popup:

- fundo `--avila-paper`
- texto `--commercial-ink`
- hover `--commercial-hover`
- borda e separadores `--commercial-border`
- cabeçalhos `--commercial-muted` a `11px`
- ação destrutiva `--avila-action-danger`
- `color-scheme: light`, `rounded-xl`, `shadow-md`

O reset global `* { padding: 0 }` em `globals.css` está fora de `@layer` e anula utilitários de padding. Por isso o espaçamento deste menu usa utilitários com `!` (`p-1.5!`, `px-2!`, `py-1.5!`, `my-1!`). Itens ficam com `6px 8px` e `32px` de altura. Nenhum HEX foi introduzido.

---

## Arquivos alterados

| Arquivo | Mudança |
|---------|---------|
| `apps/web/components/leads/lead-action-menu.tsx` | Superfície clara, cabeçalhos, espaçamento e ícones discretos |
| `apps/web/components/leads/lead-action-menu.spec.ts` | Asserção dos tokens da superfície clara |
| `docs/reports/sprint-e12/e12-8a1-menu-leads-design-system.md` | Este relatório |

**Não alterados:**

- `apps/web/components/ui/dropdown-menu.tsx`
- APIs, contratos e regras de habilitação
- Outros consumidores de dropdown

---

## Tokens reutilizados

| Token | Uso no menu |
|-------|-------------|
| `--avila-paper` | Fundo (`#fffcfa`) |
| `--commercial-ink` | Texto e `--accent-foreground` |
| `--commercial-muted` | Cabeçalhos e ícones |
| `--commercial-hover` | Fundo do item em foco |
| `--commercial-border` | Anel e separadores |
| `--avila-action-danger` | “Excluir lead” |
| `shadow-md` | Sombra leve já usada pelo dropdown |
| `rounded-xl` | Cantos, no mesmo raio dos painéis comerciais |

---

## Hotfix funcional preservado

- Abertura pelo botão “Mais ações”.
- `DropdownMenuLabel` continua dentro de `DropdownMenuGroup`.
- Grupos Comercial, Questionários e Cadastro.
- Fechamento ao escolher uma ação (`Agendar` abre o diálogo).
- Fechamento com Escape e ao clicar fora.
- Seta para baixo move o foco entre os itens.
- “Converter em negócio” permanece desabilitado no lead já convertido.
- “Excluir lead” continua oculto em lead convertido e visível, em vermelho, no lead não convertido.
- Console sem `MenuGroupContext` e sem outros erros.

---

## Testes

| Verificação | Resultado |
|-------------|-----------|
| `npx vitest run components/leads/lead-action-menu.spec.ts` | **3/3 passed** |
| Desktop 1366×900 | Fundo paper, texto navy, 7 itens sem truncar, menu dentro da viewport (`248×362`, `clipped: false`) |
| Tablet 768×1024 | Mesma superfície, sem corte, sem quebra de linha |
| Mobile 390×844 | Mesma superfície, largura 248px, todos os grupos visíveis |
| Hover | `rgb(251, 246, 239)` — `--commercial-hover` |
| Menu “Novo Lead” | Continua navy (`rgb(16, 41, 75)`), componente compartilhado intacto |
| Menu Notificações | Superfície própria inalterada (`rgb(245, 240, 231)`) |

---

## Evidências

Diretório: `.smoke-evidence/crm-e12/e12-8a1/`

| Arquivo | Conteúdo |
|---------|----------|
| `before-leads-menu-1366.png` | Antes, desktop — fundo navy |
| `before-leads-menu-768.png` | Antes, tablet |
| `before-leads-menu-390.png` | Antes, mobile |
| `before-metrics.json` | Fundo `rgb(16, 41, 75)`, texto `rgb(246, 241, 232)` |
| `after-leads-menu-1366.png` | Depois, desktop — superfície clara |
| `after-leads-menu-768.png` | Depois, tablet |
| `after-leads-menu-390.png` | Depois, mobile |
| `after-leads-menu-destructive-1366.png` | Lead não convertido, com “Excluir lead” |
| `after-metrics.json` | Cores, truncamento, fechamento, teclado e menus vizinhos |

---

## Resultado

| Critério | Status |
|----------|--------|
| Fundo claro, texto navy | Aplicado |
| Grupos e ações | Preservados |
| Hotfix `MenuGroupContext` | Preservado |
| Dropdown compartilhado | Intocado |
| Outros menus | Não alterados |
| Push / merge / deploy | Não feitos |
