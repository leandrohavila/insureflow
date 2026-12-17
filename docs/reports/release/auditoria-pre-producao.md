# Auditoria pré-produção — Git, worktrees e fluxo de publicação

**Data:** 2026-12-17  
**Worktree autorizada:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Repositório Git:** `C:\Projetos\InsureFlow` (esta pasta é worktree ligada; `gitdir` em `C:/Projetos/InsureFlow/.git/worktrees/InsureFlow-wt-crm-ux`)  
**Remoto:** `https://github.com/leandrohavila/insureflow.git`  
**Escopo:** leitura de Git, worktrees, branches e documentação de deploy. Nenhum commit, push, merge, rebase, reset, checkout, deploy ou alteração de configuração de produção foi feito. Nenhuma outra worktree foi modificada.

A pasta aberta no início da sessão era `C:\Projetos\InsureFlow\apps`, dentro da worktree principal `C:\Projetos\InsureFlow` (branch `debug/pr36`). A auditoria e este relatório foram feitos na worktree autorizada.

---

## 1. Estado atual do Git

| Item | Valor |
|---|---|
| Caminho real da worktree autorizada | `C:\Projetos\InsureFlow-wt-crm-ux` |
| Branch atual | `feature/crm-ux-integracao-consolidada` |
| Upstream | `origin/feature/crm-ux-integracao-consolidada` |
| Commit atual | `a4ff64fc149e7f2b0154fdd6016bb92a5a0c7fb7` (`a4ff64f`) |
| Autor / data do commit | Leandro Avila, 2026-11-21 09:28:03 -0300 |
| Assunto | `feat(web): activities, quotes, settings and remaining CRM UX polish` |
| Estado | **Sujo.** Há alterações pendentes não commitadas. |
| Índice (staged) | vazio |
| Arquivos modificados no diff | 74 arquivos, +4429 / −1601 |
| Entradas untracked no `git status` | 50 caminhos (arquivos ou diretórios) |
| Removidos | nenhum |
| Commits locais ainda não enviados | **0.** `HEAD` e o upstream estão iguais (`0` à frente, `0` atrás). |
| Commits no upstream que ainda não estão locais | **0** |

O conteúdo commitado desta branch já está em `origin/main`. O que falta publicar é a working tree, não um commit.

`git diff HEAD origin/main` está vazio: a árvore commitada de `a4ff64f` é a mesma de `origin/main` (`72c09d66f48ec987b03f3e812db523de922af671`). Os dois commits que existem em `origin/main` e não são ancestrais desta branch são merges, sem diferença de arquivos:

- `72c09d6` — Merge pull request #36, 2026-11-21 10:41:55 -0300. Pais: `02d4133` e `a4ff64f`.
- `02d4133` — Merge pull request #35, 2026-11-16 20:38:02 -0300.

A PR #36 está `MERGED` no GitHub (base `main`, head `feature/crm-ux-integracao-consolidada`, merge `72c09d6`, em 2026-11-21T13:41:55Z). O CI de `main` nesse commit concluiu com sucesso: [run 44910153291](https://github.com/leandrohavila/insureflow/actions/runs/44910153291).

Não há alterações pendentes em `packages/database` nem em migrations.

### Arquivos modificados (74)

API:

- `apps/api/src/modules/commercial-agenda/commercial-agenda.service.ts`
- `apps/api/src/modules/questionnaires/public-questionnaire.service.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaires-permissions.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaires.controller.ts`
- `apps/api/src/modules/questionnaires/questionnaires.service.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaires.service.ts`

Web — rotas e estilo:

- `apps/web/app/(dashboard)/crm/clientes/page.tsx`
- `apps/web/app/(dashboard)/crm/customer-360/[id]/page.tsx`
- `apps/web/app/(dashboard)/crm/renovacoes/page.tsx`
- `apps/web/app/api/policies/route.ts`
- `apps/web/app/avila-brand.css`

Web — CRM, leads, questionários, cotações e UI:

- `apps/web/components/crm/commercial-agenda-workspace.tsx`
- `apps/web/components/crm/crm-controls.spec.ts`
- `apps/web/components/crm/crm-controls.tsx`
- `apps/web/components/crm/crm-form-drawer.tsx`
- `apps/web/components/crm/customer-360-workspace.tsx`
- `apps/web/components/crm/customers-portfolio-page.tsx`
- `apps/web/components/crm/primitives/entity-sheet-shell.tsx`
- `apps/web/components/crm/primitives/status-pill.tsx`
- `apps/web/components/crm/renewals-workspace.tsx`
- `apps/web/components/dashboard/app-notifications.tsx`
- `apps/web/components/dashboard/app-sidebar.tsx`
- `apps/web/components/dashboard/use-dashboard-breadcrumbs.ts`
- `apps/web/components/design-system/forms.tsx`
- `apps/web/components/leads/lead-capture-metrics.tsx`
- `apps/web/components/leads/lead-detail-sheet.tsx`
- `apps/web/components/leads/lead-questionnaires-panel.tsx`
- `apps/web/components/leads/lead-shared.ts`
- `apps/web/components/leads/leads-page.tsx`
- `apps/web/components/questionnaires/intelligent-form-step.tsx`
- `apps/web/components/questionnaires/intelligent-form-wizard.tsx`
- `apps/web/components/questionnaires/public-questionnaire-form.tsx`
- `apps/web/components/questionnaires/questionnaire-answer-field.shared.ts`
- `apps/web/components/questionnaires/questionnaire-answer-field.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-canvas.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-surfaces.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-workspace.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/constants.ts`
- `apps/web/components/questionnaires/questionnaire-builder/form-preview.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/template-list.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/utils.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.tsx`
- `apps/web/components/questionnaires/questionnaire-nav-tabs.tsx`
- `apps/web/components/questionnaires/questionnaire-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-submission-constants.ts`
- `apps/web/components/questionnaires/questionnaire-submissions-page.tsx`
- `apps/web/components/questionnaires/questionnaire-templates-page.tsx`
- `apps/web/components/quotes/proposals-page.tsx`
- `apps/web/components/quotes/quote-comparison-table.tsx`
- `apps/web/components/quotes/quotes-page.tsx`
- `apps/web/components/shared/data-table.tsx`
- `apps/web/components/ui/button.tsx`
- `apps/web/components/ui/dialog.tsx`
- `apps/web/components/ui/input.tsx`
- `apps/web/components/ui/sheet.tsx`
- `apps/web/components/ui/sidebar.tsx`

Web — bibliotecas:

- `apps/web/lib/data-access/modules/commercial-agenda/api.ts`
- `apps/web/lib/data-access/modules/index.ts`
- `apps/web/lib/data-access/modules/policies/api.ts`
- `apps/web/lib/data-access/modules/questionnaires/api.ts`
- `apps/web/lib/data-access/modules/questionnaires/hooks.ts`
- `apps/web/lib/data-access/modules/questionnaires/types.ts`
- `apps/web/lib/data-access/query-keys.ts`
- `apps/web/lib/design-system/foundation.css`
- `apps/web/lib/design-system/index.ts`
- `apps/web/lib/layout/crm-canvas.spec.ts`
- `apps/web/lib/layout/crm-canvas.ts`
- `apps/web/lib/leads/lead-capture-metrics.spec.ts`
- `apps/web/lib/leads/lead-capture-metrics.ts`
- `apps/web/lib/leads/use-lead-capture-metrics.ts`
- `apps/web/lib/navigation.spec.ts`
- `apps/web/lib/navigation.ts`

Docs:

- `docs/reports/sprint6-phase5-questionnaire-redesign.md`

### Caminhos novos (untracked)

Código e testes:

- `apps/api/src/modules/questionnaires/public-lead-capture.util.spec.ts`
- `apps/api/src/modules/questionnaires/public-lead-capture.util.ts`
- `apps/api/src/modules/questionnaires/questionnaire-version-restore.spec.ts`
- `apps/web/app/(dashboard)/apolices/`
- `apps/web/app/(dashboard)/questionarios/page.tsx`
- `apps/web/app/(dashboard)/renovacoes/`
- `apps/web/app/api/policies/[id]/`
- `apps/web/app/api/questionnaires/templates/[id]/versions/`
- `apps/web/components/crm/commercial-light-shell.spec.ts`
- `apps/web/components/crm/commercial-light-shell.tsx`
- `apps/web/components/crm/primitives/status-pill.spec.ts`
- `apps/web/components/leads/lead-action-menu.spec.ts`
- `apps/web/components/leads/lead-action-menu.tsx`
- `apps/web/components/leads/lead-list-mobile.tsx`
- `apps/web/components/policies/`
- `apps/web/components/questionnaires/intelligent-questionnaire-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/utils.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.ts`
- `apps/web/lib/crm/agenda-board.spec.ts`
- `apps/web/lib/crm/agenda-board.ts`
- `apps/web/lib/data-access/modules/policies/hooks.ts`
- `apps/web/lib/data-access/modules/policies/index.ts`
- `apps/web/lib/data-access/modules/policies/types.ts`
- `apps/web/lib/design-system/overlay-size.spec.ts`
- `apps/web/lib/design-system/overlay-size.ts`
- `apps/web/lib/questionnaires/builder-share.util.spec.ts`
- `apps/web/lib/questionnaires/builder-share.util.ts`
- `apps/web/lib/questionnaires/intelligent-share.util.spec.ts`
- `apps/web/lib/questionnaires/intelligent-share.util.ts`
- `scripts/e10-crm-homologation.cjs`

Relatórios e artefatos locais (não entram numa publicação sem revisão):

- `.smoke-evidence/`
- `apps/web/.smoke-evidence/`
- `apps/web/page-2026-11-21T17-44-17-435Z.png`
- `apps/web/page-2026-11-21T17-44-46-555Z.png`
- `apps/api/storage/` (diretório `proposals/`; conteúdo não inventariado)
- `docs/reports/sprint-e2-builder-stability.md`
- `docs/reports/sprint-e3-version-restore.md`
- `docs/reports/sprint-e4-homologacao-builder.md`
- `docs/reports/sprint-e5-publicacao-compartilhamento.md`
- `docs/reports/sprint-e6-captacao-publica-leads.md`
- `docs/reports/sprint-e7/`
- `docs/reports/sprint-e8/`
- `docs/reports/sprint-e9/`
- `docs/reports/sprint-e10/`
- `docs/reports/sprint-e11/`
- `docs/reports/sprint-e12/`

`.gitignore` não ignora `storage` nem `.smoke-evidence`. Um `git add` amplo incluiria esses artefatos.

### Removidos

Nenhum.

---

## 2. Branch correta para desenvolvimento e produção

| Papel | Branch | Commit | Leitura |
|---|---|---|---|
| Produção no GitHub | `main` (default do repositório = `origin/main`) | `72c09d6` | Último merge é a PR #36. CI desse push: sucesso. |
| Branch local chamada `main` | `main` | `badbb4f` (2026-09-27) | **Desatualizada:** 0 à frente e 26 atrás de `origin/main`. Não está em checkout. Não usar como base. |
| Worktree principal | `debug/pr36` em `C:\Projetos\InsureFlow` | `72c09d6` | Working tree limpa. O commit coincide com `origin/main`. |
| Linha do CRM ainda não commitado | `feature/crm-ux-integracao-consolidada` | `a4ff64f` + working tree | Branch já mergeada. O trabalho de dezembro existe só nos arquivos locais. |
| `develop` local | `develop` | `67a2e9c` (2026-05-27) | 2 à frente e 2 atrás de `origin/develop`. 0 commits próprios em relação a `origin/main` e 130 atrás. |
| `origin/develop` | `develop` | `84990af` (2026-06-26) | 2 commits que `origin/main` não contém; `origin/main` tem 132 que esta branch não contém. Último CI em 2026-06-26, sucesso. |
| Release antiga | `origin/release/crm-operacao-avila` | `01e34fb` (2026-09-23) | 0 commits próprios e 51 atrás de `origin/main`. |

Commits que estão em `origin/develop` e não estão em `origin/main`:

- `41b2611` — `style(web): adjust application spacing` (2026-06-26)
- `84990af` — `style(web): increase login spacing` (2026-06-26)

**Base correta para o próximo desenvolvimento do CRM:** `origin/main` (`72c09d6`). A árvore commitada já é a mesma de `a4ff64f`; a working tree desta worktree é o delta a revisar.

**Branch de produção no Git:** `main`. Os registros de deploy de 2026-11-21 (abaixo) apontam para `72c09d6`, não para `develop`.

O comentário em `railway.toml` ainda diz “Branch: develop”. Esse comentário está na árvore de `origin/main` e descreve o painel, não o que o GitHub registrou no último deploy. Antes de publicar de novo, o painel Railway precisa ser conferido. Esta auditoria não abriu o painel e não alterou a configuração.

---

## 3. Diferenças entre as worktrees

`git worktree list` em 2026-12-17. Status obtido com `git status` somente leitura. Nenhuma worktree foi alterada.

A worktree com as alterações mais recentes do CRM é **`C:\Projetos\InsureFlow-wt-crm-ux`**. Os arquivos da E12.8 foram gravados em 2026-12-16 (`lead-action-menu.tsx` 10:51, `navigation.ts` 14:53, `agenda-board.ts` 20:55, relatório E12.8c 21:01). O mesmo arquivo de agenda na worktree `InsureFlow-wt-sprint40` está datado de 2026-09-17. As outras branches de CRM têm commits de outubro de 2026 ou anteriores. A PR #36, que entrou em `main`, também saiu desta branch.

| Worktree | Branch / HEAD | Status |
|---|---|---|
| `C:\Projetos\InsureFlow` | `debug/pr36` @ `72c09d6` | limpa; igual a `origin/main` |
| `C:\Projetos\InsureFlow-wt-crm-ux` | `feature/crm-ux-integracao-consolidada` @ `a4ff64f` | **124 entradas sujas.** CRM mais recente. |
| `C:\Projetos\InsureFlow-wt-sprint40` | `feature/sprint-comercial-4.3` @ `446a472` | 49 entradas (API de agenda, reativação, loss reasons) |
| `C:\Projetos\InsureFlow-wt-agenda` | `feature/ux-3.1-leads-ops` @ `3c9b9a7` | 11 entradas (leads, captura, data-table) |
| `C:\Projetos\InsureFlow-wt-origem-fix` | `feat/crm-lead-source-normalization` @ `4357d77` | 10 entradas (origem do lead e ficha) |
| `C:\Projetos\InsureFlow-wt-sprint44` | `feature/sprint-comercial-4.4` @ `40338af` | 9 entradas (reativações e dois relatórios) |
| `C:\Projetos\InsureFlow-wt-sprint91` | `cursor/sprint-9-portal-conversao-f4ed` @ `ef82f7c` | 6 entradas no portal público, não no CRM |
| `C:\Projetos\InsureFlow-wt-capture` | detached @ `0ab095f` | 5 entradas (captura / marca) |
| `C:\Projetos\InsureFlow-wt-crm-01` | `fix/crm-01-marcar-lead-perdido` @ `698ebd8` | 5 entradas (leads service e specs) |
| `C:\Projetos\InsureFlow-wt-portalconfig` | `feature/portal-config-public-url-slug` @ `f9c99c0` | 5 relatórios untracked |
| `C:\Projetos\InsureFlow-wt-crm-estabilizacao` | `fix/crm-filtros-renovacao-questionario` @ `9cda565` | 2 entradas (busca de lead) |
| `C:\Projetos\InsureFlow-deploy-8804911` | detached @ `8804911` | limpa |
| `C:\Projetos\InsureFlow-rel001-deploy` | detached @ `17d1645` | limpa |
| `C:\Projetos\InsureFlow-ux-2.0` | detached @ `715b38f` | limpa |
| `C:\Projetos\InsureFlow-wt-lead-search-filter` | `fix/crm-lead-search-document` @ `cfd48f2` | limpa |
| `C:\Projetos\InsureFlow-wt-main-44merge` | `fix/vercel-npm-ci-lockfile` @ `fe32ec4` | limpa |
| `C:\Projetos\InsureFlow-wt-portal-refine` | `fix/portal-video-whatsapp-cards` @ `c114eae` | limpa |
| `C:\Projetos\InsureFlow-wt-questionario-lead` | detached @ `8cc7272` | limpa |
| `C:\Projetos\InsureFlow-wt-wave1-deploy` | detached @ `446a472` | limpa |
| `C:\Users\avila\AppData\Local\Temp\insureflow-pr3-validate` | detached @ `b1258bb` | **1614 entradas.** A amostra são deleções de arquivos versionados. Não usar para publicação. Não foi inspecionada além do status. |

Pastas em `C:\Projetos` que **não** estão em `git worktree list` e não têm marcador Git: `InsureFlow-local-backups`, `InsureFlow-login-spacing-prod`, `InsureFlow-margins-prod`, `docs`. Não foram modificadas nem usadas como fonte.

A worktree principal está limpa em `72c09d6` e **não** contém o CRM de dezembro. Publicar a partir dela republicaria o que já foi mergeado na PR #36.

---

## 4. Alterações pendentes

Tudo o que está pendente está nesta worktree, sem stage e sem commit. O remoto da branch já tem `a4ff64f`. `origin/main` também já tem essa árvore, via PR #36.

O conjunto pendente é maior que a E12.8. Os relatórios untracked cobrem E2–E12 (builder, versões, homologação, publicação, captação, e as pastas `sprint-e7` até `sprint-e12`). Os arquivos tocados misturam agenda, Customer 360, menu de leads, design system, questionários, apólices, renovações e cotações.

Não há migration Prisma pendente. O campo novo da agenda é aditivo na resposta da API já existente.

Artefatos que precisam ficar de fora de qualquer commit futuro, salvo decisão explícita: `.smoke-evidence/`, screenshots soltos em `apps/web/`, e `apps/api/storage/proposals/`.

---

## 5. Entregas prontas para homologação

Nenhuma entrega abaixo está em commit, em `origin/main` ou num deploy. “Pronta para homologação” aqui significa: o código citado pelo relatório existe na working tree e há teste automatizado apontando para o comportamento. Esta auditoria **não reexecutou** as suítes. Os resultados de 2026-12-16 continuam sendo o relato dos próprios relatórios.

| Etapa | Relatório | Código conferido | Teste no disco | Commit |
|---|---|---|---|---|
| E12.8a.1 | `docs/reports/sprint-e12/e12-8a1-menu-leads-design-system.md` (untracked) | `lead-action-menu.tsx` aplica `--avila-paper` e `--commercial-ink` em `LeadActionMenuContent` | `lead-action-menu.spec.ts` (untracked) afirma esses tokens | não |
| E12.8a.2 | `e12-8a-2-customer-360-navigation.md` | `navigation.ts`: Customer 360 → `/crm/clientes`; item Dashboard 360 separado. Também sidebar, breadcrumb e as páginas de carteira e ficha | `navigation.spec.ts` (modificado) contém “Customer 360 abre a carteira e o Dashboard 360 permanece separado” | não |
| E12.8c | `e12-8c-kanban-agenda.md` | `agenda-board.ts` define Atrasadas, Hoje, Próximos dias e Futuras. A workspace importa esse módulo. `commercial-agenda.service.ts` devolve `product` | `agenda-board.spec.ts` (untracked), 2 casos de coluna e ordem | não |

Essas três podem ir para uma homologação **local e isolada** depois que o recorte for separado do restante da working tree e os testes forem executados de novo. Hoje elas não formam um pacote publicável: dividem arquivos com E2–E12.7 e não passaram pelo CI desta working tree.

E12.8b (`e12-8b-auditoria-agenda.md`) é diagnóstico. O próprio relatório diz que nenhuma correção foi implementada. A etapa existe como relatório untracked. Não é entrega de produto.

O índice `docs/reports/sprint-e12/README.md` para em E12.7 e não lista E12.8a–E12.8c.

---

## 6. Entregas que ainda precisam de testes

| Etapa | Situação |
|---|---|
| E12.8a.3 | Código presente: `sidebar.tsx` fecha o sheet no mobile (`setOpenMobile(false)`), `customers-portfolio-page.tsx` tem lista `md:hidden`, e a ficha está em `customer-360-workspace.tsx`. O relatório cita o mesmo `navigation.spec.ts` (regressão da E12.8a.2) e uma passagem manual no Chrome. Não há spec novo de carteira, abas ou drawer no conjunto modificado. `use-responsive-sidebar.spec.ts` e `customer-360-domains.spec.ts` existem e **não** estão sujos; não cobrem esta correção. |
| E12.8c — campo `product` | Não há ocorrência de `product` nos specs de `apps/api/src/modules/commercial-agenda`. O quadro tem teste de coluna; o contrato novo da API não tem. |
| E12.8a.1, E12.8a.2, E12.8c | Specs presentes, não reexecutados em 2026-12-17 e fora do CI. |
| E12.8b | Sem código novo para testar. As lacunas descritas (calendário, busca, responsável, paginação, mutação de renovação/SLA) continuam fora do quadro da E12.8c. |
| Pacote E2–E12 | Sem commit. O CI (`.github/workflows/ci.yml`) só dispara em push e pull request para `main` e `develop`. Esta working tree não gerou esse disparo. |

Homologação de publicação exige uma suíte executada no commit que for proposto, não o relatório de 2026-12-16.

---

## 7. Fluxo recomendado para publicação

Não executar este fluxo até autorização explícita. A ordem abaixo é a que o repositório e os registros de deploy sustentam.

### Como publica hoje

| Superfície | Plataforma | Como o repo descreve o build |
|---|---|---|
| Frontend `corretoraavila.com.br` | Vercel, projeto `web`, root `apps/web`, região `gru1` | `apps/web/vercel.json`: `npm ci` na raiz do monorepo e `npx turbo run build --filter=web`. Redirect permanente de `www.corretoraavila.com.br` para o apex. |
| API no domínio `api.corretoraavila.com.br` | Railway, serviço documentado como `insureflow`, ambiente GitHub `thorough-spirit / production` | `railway.toml` na raiz: Dockerfile `apps/api/Dockerfile`, healthcheck `GET /api/v1/health`, `PORT=4000`. O processo `apps/api/scripts/start-release.cjs` roda `prisma migrate deploy` e só então sobe `dist/main.js`. |
| API também registrada na Vercel | Projeto `insureflow-api` | `apps/api/vercel.json` usa `npm install` (não `npm ci`) e `npm run build -w api`. O `vercel.json` da raiz reescreve o tráfego para um service `api`. |
| Portal público | Vercel, projeto `insureflow-portal-imobiliario-publico` | Fora do CRM desta auditoria. Os deploys de Production desse projeto em `02d4133` e `72c09d6` ficaram `inactive` / “Skipped - Not affected”. |
| CI | GitHub Actions, workflow `CI` | Push e pull request em `main` e `develop`. Node 22, npm 11.12.1, `npm ci`, `npm run db:generate`, `npm run ci` (lint, tipos, `db:validate`, build de `web` e `api`). O job usa placeholders locais de banco e segredo; os valores não são os de produção e não são repetidos aqui. |

Há também `docker-compose.yml` para execução local. Não é o caminho de produção documentado.

### O que os registros mostram em 2026-11-21

Consulta somente leitura à API de deployments do GitHub. Nenhum deploy foi disparado nesta auditoria. Os domínios públicos não foram chamados de novo.

| Ambiente | SHA | Estado registrado |
|---|---|---|
| Production – web (Vercel) | `72c09d6` | success, “Deployment has completed” |
| Production – insureflow-api (Vercel) | `72c09d6` | success, “Deployment has completed” |
| thorough-spirit / production (Railway) | `72c09d6` | success |
| thorough-spirit / hml (Railway) | `72c09d6` | success |
| Production – portal | `72c09d6` | inactive, “Skipped - Not affected” |

O commit que esses registros apontam é o merge da PR #36, não a working tree de dezembro.

### Variáveis relevantes (somente nomes)

Exemplos versionados (`.env.example`, `apps/api/.env.example`, `packages/database/.env.example`) trazem placeholders locais. Produção usa os mesmos nomes no painel, com valores que não estão neste relatório.

API / Railway: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_DAYS`, `PORT`, `CORS_ORIGIN`, `REDIS_URL`, `API_PUBLIC_URL`, `OWNERSHIP_ENFORCEMENT`, `THROTTLE_TTL`, `THROTTLE_LIMIT`, `R2_ENABLED`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL`, `NODE_ENV`.

Web / Vercel: `AUTH_SECRET`, `API_INTERNAL_URL`, `PORTAL_PUBLIC_URL`.

O checklist em `docs/infra/release-checklists.md` exige, na API, `DATABASE_URL` pooled, `JWT_SECRET` com pelo menos 32 caracteres, `CORS_ORIGIN` com o apex e o www, `REDIS_URL` do Redis do Railway, start command vazio (o CMD do Dockerfile) e health de API, banco e Redis. Na web, root `apps/web`, `AUTH_SECRET` e `API_INTERNAL_URL` apontando para a API Railway.

### Como verificar um deploy concluído

1. GitHub Actions do commit em `main`: workflow `CI` com conclusion `success`.
2. Deployment do GitHub no ambiente Production de `web` e no ambiente Railway `thorough-spirit / production`, estado `success`, SHA igual ao merge.
3. `GET https://api.corretoraavila.com.br/api/v1/health`, `/api/v1/health/db` e `/api/v1/health/redis` com HTTP 200.
4. `API_URL=https://api.corretoraavila.com.br WEB_URL=https://corretoraavila.com.br npm run prod:domain:smoke`.
5. Login e uma rota de CRM no apex. O redirect www → apex está em `apps/web/vercel.json`.

### Rollback documentado

Fonte: `docs/infra/release-checklists.md`. Não foi executado.

- **Web (Vercel):** promover o deployment anterior no painel, manter as variáveis e repetir login + CRM.
- **API (Railway):** redeploy do deployment anterior. O boot **não** desfaz migrations.
- **Banco:** se uma migration já rodou, a opção preferida é uma migration corretiva. A alternativa é restore Neon (branch ou PITR), apontar `DATABASE_URL` para o banco restaurado e redeploy da API compatível com esse schema. Dados gravados depois do ponto de restore podem se perder.
- **Portal:** um rollback do CRM não corrige o portal. O último Production desse projeto foi ignorado por “not affected”.

### Sequência recomendada quando houver autorização

1. Confirmar no painel qual branch a Vercel (`web` e `insureflow-api`) e o Railway (`thorough-spirit / production`) observam. O Git diz `main`. O comentário do `railway.toml` ainda diz `develop`.
2. Partir de `origin/main` (`72c09d6`), não da branch local `main` (`badbb4f`) e não de `develop`.
3. Separar o recorte desejado (E12.8, ou E2–E12 inteiro) do restante. Excluir evidências, screenshots e `apps/api/storage`.
4. Abrir PR para `main` e esperar o CI. Não há atalho de deploy a partir desta working tree suja.
5. Só então deixar o deploy de Production ocorrer, sabendo que o boot da API aplica `prisma migrate deploy`.
6. Rodar o smoke da seção anterior. Rollback só pelo deployment anterior, com plano de banco se houver migration.

---

## 8. Riscos e impedimentos

1. **A working tree não pode ser publicada como está.** 74 arquivos modificados e 50 caminhos novos, sem commit, misturam várias sprints. A branch atual já foi mergeada; o delta de dezembro não está em `main`.
2. **Várias worktrees sujas.** A mais perigosa para um engano operacional é `C:\Users\avila\AppData\Local\Temp\insureflow-pr3-validate` (1614 entradas, amostra de deleções). `InsureFlow-wt-sprint40` tem 49 entradas numa agenda antiga.
3. **`develop` não é a linha de produção atual**, apesar do comentário em `railway.toml`. Está 132 commits atrás de `origin/main` e guarda dois commits de espaçamento que `main` não tem. O último CI de `develop` é de 2026-06-26. O deploy Railway de 2026-11-21 registrou `72c09d6`.
4. **A branch local `main` está 26 commits atrás.** Usá-la como base perderia a PR #35 e a PR #36.
5. **Boot da API aplica migration automaticamente.** Um deploy com schema novo altera o banco antes do processo escutar. Rollback de imagem não reverte SQL. Nesta working tree não há migration nova; o risco aparece se o recorte futuro incluir `packages/database`.
6. **Dois caminhos de API.** Railway é o domínio documentado (`api.corretoraavila.com.br`). A Vercel também tem Production `insureflow-api` com sucesso em `72c09d6`, e o build desse projeto usa `npm install` em vez de `npm ci`. Publicar os dois sem saber qual URL o frontend usa pode divergir.
7. **Portal não acompanhou o merge de 21/11.** O registro ficou “Skipped - Not affected”.
8. **CI não cobre esta working tree.** Sem PR para `main` ou `develop`, lint, tipos e build não rodam no GitHub.
9. **Testes da E12.8 não foram reexecutados** e a E12.8a.3 não tem spec próprio. O campo `product` da agenda também não tem spec de API.
10. **Artefatos locais sem ignore.** Evidências, PNGs e `apps/api/storage/proposals` entrariam num add amplo.
11. **O commit servido agora nos domínios não foi revalidado por HTTP** nesta auditoria. O que está confirmado é o registro GitHub de 2026-11-21 para o SHA `72c09d6`. Isso é anterior a toda a E12.8.

---

## Diagnóstico

O Git de produção está em `origin/main` (`72c09d6`), com CI e deployments de web, API Vercel e Railway registrados como sucesso em 2026-11-21. A worktree autorizada está nessa mesma árvore commitada e, por cima, com o CRM de dezembro ainda não commitado.

E12.8a.1, E12.8a.2 e E12.8c têm código e algum teste automatizado na working tree. E12.8a.3 tem código e relato manual, sem spec dedicado. E12.8b é só auditoria. Nenhuma delas está pronta para produção.

**Publicação bloqueada** até autorização para recortar, commitar a partir de `origin/main`, passar no CI e só então deployar. Nada disso foi feito nesta etapa.
