# Hotfix — Menu de ações da grid de Leads (`MenuGroupContext`)

**Data:** 2026-11-30  
**Worktree:** `InsureFlow-wt-crm-ux`  
**Escopo:** somente correção do runtime no menu ⋯ de Leads  
**Evidências:** `.smoke-evidence/crm-e12/hotfix-dropdown-menu-leads/`

---

## Causa raiz

`DropdownMenuLabel` no projeto é um wrapper de **Base UI** `Menu.GroupLabel` (`components/ui/dropdown-menu.tsx`), que **exige** contexto de `Menu.Group` / `Menu.RadioGroup`.

No menu de ações dos Leads (`LeadActionMenuContent`), os labels **Comercial**, **Questionários** e **Cadastro** eram renderizados **fora** de `DropdownMenuGroup`. Ao abrir o menu, o Base UI lançava:

> `Base UI: MenuGroupContext is missing. Menu group parts must be used within <Menu.Group> or <Menu.RadioGroup>.`

Isso **não** é o contrato do Radix UI (onde `DropdownMenuLabel` costuma funcionar sem `Group`).

O stack apontava `DropdownMenuLabel` → uso em `leads-page` / conteúdo do menu de ações.

---

## Arquivos alterados

| Arquivo | Mudança |
|---------|---------|
| `apps/web/components/leads/lead-action-menu.tsx` | Import de `DropdownMenuGroup`; cada bloco Label+itens envolvido em `<DropdownMenuGroup>` |

**Não alterados (de propósito):**

- `components/ui/dropdown-menu.tsx` — API compartilhada correta; demais consumidores já usam Group.
- Regras de negócio, permissões, handlers, largura (`min-w-[15.5rem]`), alinhamento (`align="end"`).

---

## Correção realizada

Para cada grupo visível:

```tsx
<DropdownMenuGroup>
  <DropdownMenuLabel …>{GROUP_LABEL[entry.group]}</DropdownMenuLabel>
  {entry.items.map(/* DropdownMenuItem inalterado */)}
</DropdownMenuGroup>
```

Separadores entre grupos e classes de largura/itens preservados.

---

## Demais menus com `DropdownMenuLabel`

Auditoria estática — todos já estavam dentro de `DropdownMenuGroup`:

| Consumidor | Status |
|------------|--------|
| `components/dashboard/app-notifications.tsx` | OK (Label em Group) |
| `components/dashboard/app-topbar.tsx` | OK (Label em Group) |
| `components/questionnaires/questionnaire-builder/versions-menu.tsx` | OK (Label em Group) |

Nenhuma mudança necessária nesses arquivos. Menu de **Notificações** validado em runtime sem `MenuGroupContext`.

---

## Testes executados

1. **Unit** (`npx vitest run components/leads/lead-action-menu.spec.ts`): **2/2 passed** — grupos comercial / questionário / cadastro e cópia dos itens.
2. **Browser `/leads`:** abrir ⋯ (`Mais ações`) → `aria-expanded=true` + `role=menuitem` para:
   - Ligar, Agendar, Abrir negócio  
   - Preencher questionário, Compartilhar questionário  
   - Converter em negócio, Editar lead  
3. Abrir/fechar repetidamente (toggle) sem crash.
4. Confirmação: **ausência** de `MenuGroupContext` / Runtime Error do menu no texto da página ao abrir.
5. Menu **Notificações** abre com label + itens (já agrupado).
6. Hydration warning pré-existente do Next (sidebar / trigger) **não** é este hotfix; não bloqueia a abertura do menu após o Group.

Itens destrutivos / convertidos: lead convertido na amostra manteve ações comerciais + questionários + cadastro (sem Excluir, conforme `isLeadConverted`).

---

## Evidências visuais

Diretório: `.smoke-evidence/crm-e12/hotfix-dropdown-menu-leads/`

| Arquivo | Conteúdo |
|---------|----------|
| `validation.json` | Snapshot estrutural: menuitems observados, `menuGroupContextError: false` |
| `hotfix-notifications-menu.png` | Menu Notificações aberto (outro consumidor de Label) |
| `hotfix-leads-page-no-runtime-error.png` | `/leads` sem overlay de `MenuGroupContext` |
| `hotfix-leads-action-menu-open.png` | Captura da página no ciclo de validação |

A abertura correta do menu de ações foi confirmada pela **árvore de acessibilidade** (`expanded` + lista completa de `menuitem`) e pelo DOM sem texto `MenuGroupContext`.

---

## Resultado

| Critério | Status |
|----------|--------|
| Runtime `MenuGroupContext` no ⋯ de Leads | Corrigido |
| Grupos Comercial / Questionários / Cadastro | Preservados |
| Ações existentes | Preservadas |
| Largura / align | Preservados |
| `dropdown-menu.tsx` compartilhado | Intocado |
| Outros menus com Label | OK (já em Group) |
| Push / merge / deploy | Não feitos |

**Aguardando autorização para continuar.**
