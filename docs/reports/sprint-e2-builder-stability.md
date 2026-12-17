# Sprint E2 — Estabilidade e UX do Builder

## Causas raiz

### C. Histórico de versões (erro ao clicar)
- **Causa:** `VersionsMenu` renderizava `DropdownMenuLabel` fora de `DropdownMenuGroup`. Base UI exige `Menu.Group` para `GroupLabel` → crash: `MenuGroupContext is missing`.
- **Causa secundária:** menu era UI mock (versão inventada `version-1`), sem BFF `/api/questionnaires/templates/:id/versions` apesar da API Nest (`GET`/`POST` versions) existir.

### B. Publicar desabilitado
- **Causa (regra de negócio):** CTA Publicar = promover `status` → `active`. Já ativo ⇒ desabilitado. Templates `draft`/`archived` permanecem publicáveis.
- **Não confundir** com `POST /templates/:id/versions` (snapshot imutável). `PATCH status=active` não cria versão automaticamente.

### A. Legibilidade
- Trigger de Versões usava `bg-background/40` (baixo contraste no canvas CRM).
- Preview usava `outline` no estado inativo (contraste fraco no papel Ávila).

### D. Ordenação dos cards de templates
- **Sem contrato:** `QuestionnaireTemplate` não tem `sortOrder`/`order` de lista; listagem API ordena por `updatedAt desc`.
- **Campo `order` existe só em `QuestionnaireField`** (perguntas/seções), já com DnD.
- **Pendência documentada:** sem inventar endpoint/modelo. DnD de cards de template fica bloqueado até contrato oficial.

## Correções

| Área | Mudança |
|------|---------|
| Versões | Wrap `DropdownMenuLabel` em `DropdownMenuGroup`; BFF GET/POST versions; client/hook; menu consome API real (loading/empty/error) |
| Notificações | Mesmo wrap de Group (mesmo crash Base UI) |
| Publicar | Regra preservada; tooltip com hint de Salvar quando ativo+dirty |
| UX botões | Versões/`Preview` em `crmSecondary`; tipografia navy no menu |
| Ordenação cards | Não implementada — pendência abaixo |

## Pendências

1. **Ordenação persistida dos cards de template** — requer `sortOrder` (ou equivalente) + endpoint de reorder; hoje inexistente no Prisma/API.
2. **Restaurar versão anterior** — listagem existe; restore ainda sem CTA/contrato de escrita no Builder.
3. **Publicar status ≠ publicar snapshot** — se produto quiser que Publicar também grave `QuestionnaireTemplateVersion`, alinhar regra e chamar `POST .../versions` explicitamente (hoje separado).

## Testes executados

| Tipo | Resultado |
|------|-----------|
| Unit (vitest) `builder-publish.util`, `versions-menu.util`, `utils` | **17 passed** |
| Integração API `questionnaires-permissions` (list/publish versions) | **2 passed** |
| Manual browser — Versões abre sem `MenuGroupContext` | **OK** — empty + lista real (`v1 · Atual`) |
| Manual — Publicar em `draft` habilita; após ativar desabilita | **OK** (`post-fix-test`) |
| Manual — console sem crash de Versões | **OK** |
| Ordenação cards template | **Pendência** (sem contrato) |

Evidências: `.smoke-evidence/builder-e2/e2-before-versoes-error.png`, `e2-after-versoes-ok.png`.

## Arquivos alterados

- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx`
- `apps/web/components/questionnaires/questionnaire-templates-page.tsx`
- `apps/web/components/dashboard/app-notifications.tsx`
- `apps/web/app/api/questionnaires/templates/[id]/versions/route.ts`
- `apps/web/lib/data-access/modules/questionnaires/{api,hooks,types}.ts`
- `apps/web/lib/data-access/query-keys.ts`
- `docs/reports/sprint-e2-builder-stability.md`
- Evidências: `.smoke-evidence/builder-e2/`
