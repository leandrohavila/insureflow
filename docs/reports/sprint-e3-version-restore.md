# Sprint E3 — Gestão de Versões e Restauração Segura

## 1. Diagnóstico da arquitetura existente (E2)

| Tópico | Achado |
|--------|--------|
| Armazenamento | `QuestionnaireTemplateVersion` imutável (`definition` JSON, `versionNumber`, `publishedAt`, `publishedById`) |
| Schema do snapshot | `schemaVersion: 1`, `branch`, `sections[]`, `fields[]` (key/label/type/required/order/sectionKey/options/validation/settings), `rules?`, `catalogVersion?` |
| Identificação | `templateId` + `tenantId` + `version.id` |
| Permissões | `GET versions` → `questionnaires:view`; publish/restore → `questionnaires:manage` |
| Multi-tenant | `ensureTemplateBelongsToTenant` + `where: { id, tenantId, templateId }` |
| Restore pré-E3 | **Inexistente** — só listagem + publish de snapshot |
| Publicação operacional | CTA Publicar = `status → active` (inalterado). Snapshot imutável = `POST .../versions` |

Relação com respostas: submissions apontam para `templateVersionId` do snapshot usado na abertura; restore **não** altera submissions, leads nem dados comerciais — só reescreve campos editáveis do template e cria **novas** versões.

## 2. Causa e solução

**Causa:** menu Versões listava histórico, mas restauração/visualização completa não existiam no contrato web.

**Solução:** endpoint dedicado de restore seguro + UI de histórico/visualização/confirmação/sucesso.

Fluxo de restore (regra de negócio):
1. Publica estado atual do editor (nova versão no histórico).
2. Em transação: substitui campos + settings a partir do snapshot; grava audit `questionnaire_template.version_restored`.
3. Publica novamente o conteúdo restaurado (nova versão atual).
4. Versões anteriores permanecem intactas (ex.: v1…v3 intactas → v4 = cópia de v1).

## 3. Arquivos modificados / criados

**API**
- `apps/api/src/modules/questionnaires/questionnaires.service.ts`
- `apps/api/src/modules/questionnaires/questionnaires.controller.ts`
- `apps/api/src/modules/questionnaires/questionnaire-version-restore.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaires-permissions.spec.ts`

**Web**
- `apps/web/app/api/questionnaires/templates/[id]/versions/route.ts` (E2)
- `apps/web/app/api/questionnaires/templates/[id]/versions/[versionId]/restore/route.ts`
- `apps/web/lib/data-access/modules/questionnaires/{api,hooks,types}.ts`
- `apps/web/lib/data-access/query-keys.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util(.spec).ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx`
- `apps/web/components/questionnaires/questionnaire-templates-page.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/utils.ts` (`formatDateTime`)

**Docs / evidências**
- `docs/reports/sprint-e3-version-restore.md`
- `.smoke-evidence/builder-e3/`

## 4. Contratos

| Método | Rota | Permissão |
|--------|------|-----------|
| GET | `/api/v1/questionnaires/templates/:id/versions` | `questionnaires:view` |
| POST | `/api/v1/questionnaires/templates/:id/versions` | `questionnaires:manage` |
| **POST** | **`/api/v1/questionnaires/templates/:id/versions/:versionId/restore`** | **`questionnaires:manage`** |

BFF espelha em `/api/questionnaires/templates/...`.

Resposta do restore: `{ template, restoredFrom, publishedVersion }`.

## 5. Testes e resultados

| Tipo | Resultado |
|------|-----------|
| Vitest `versions-menu.util` | **7 passed** |
| Jest restore (happy path, atual, tenant, inexistente, snapshot inválido, outro template, submissions intocadas) | **6 passed** no restore spec |
| Jest permissions (restore exige manage) | **passed** (suite 2/2, 8 testes no total com restore) |
| Manual — histórico nº/data/responsável/Atual | OK |
| Manual — visualizar seções + perguntas (somente leitura) | OK |
| Manual — restaurar v1 → novas versões, histórico `[4,3,2,1]` | OK |
| Manual — reload Builder: `template.version=4`, histórico intacto | OK |
| Segurança — outro tenant / versão inexistente / snapshot vazio | OK (unit) |
| Permissão manage no controller | OK (metadata) |

## 6. Evidências visuais

- `.smoke-evidence/builder-e3/e3-versoes-historico.png` — histórico com responsável/data
- `.smoke-evidence/builder-e3/e3-after-restore-v4.png` — pós-restore (v4 Atual, v1–v3 intactas)
- `.smoke-evidence/builder-e3/e3-preview-secoes-perguntas.png` — visualização detalhada do snapshot

## 7. Pendências técnicas

- Diff campo a campo entre versões (não pedido como obrigatório).
- Ordenação persistida de cards de template (pendência E2, sem contrato).
- Teste E2E automatizado de regressão “enviar formulário” pós-restore não executado nesta sprint (restore não toca submissions; validação unitária confirma ausência de writes em submissions).

## 8. Confirmação operacional

- Worktree exclusiva: `InsureFlow-wt-crm-ux`
- **Sem push, sem merge, sem deploy/produção**
- Regra de publicação operacional (`status → active`) **não alterada**
