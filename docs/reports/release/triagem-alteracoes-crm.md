# Triagem das alterações locais — release a partir de origin/main

**Data:** 2026-12-17  
**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch:** `feature/crm-ux-integracao-consolidada` @ `a4ff64f`  
**Base:** `origin/main` @ `72c09d6` (árvore commitada idêntica a `a4ff64f`)  
**Escopo:** leitura do diff e dos arquivos novos. Nenhum reset, clean, checkout, stash, rebase, commit, branch, push, merge ou deploy. Nenhuma outra worktree foi acessada para escrita.

Há **74 arquivos modificados** e **50 caminhos novos** no `git status` (124). Vários caminhos novos são diretórios; o conteúdo usado na proposta está nomeado abaixo. Esta triagem não reexecutou testes.

Nenhum caminho entra na classe A. Teste automatizado no disco não basta para publicação.

---

## Contagem

| Classe | Significado | Caminhos |
|---|---|---|
| A | Pronto para possível publicação | **0** |
| B | Implementado; falta homologação | 78 |
| C | Incompleto ou com pendência que bloqueia o recorte | 1 |
| D | Documentação, relatório ou evidência | 18 |
| E | Peça compartilhada; o efeito atravessa módulos | 27 |
| F | Não identificado | **0** |

B e E precisam de homologação. E, além disso, não pode ir para produção sem o conjunto que a compila e sem passagem visual nos módulos que a reutilizam.

---

## 1. Inventário — 74 modificados

Natureza: `feat` funcional, `ui` visual, `contrato` de API/BFF, `teste`, `doc`. Dependência: o que precisa existir no mesmo deploy para o arquivo não quebrar ou não mentir para o usuário.

| # | Caminho | Entrega | Módulo | Natureza | Depende de | Tipo | Classe |
|---|---|---|---|---|---|---|---|
| 1 | `apps/api/src/modules/commercial-agenda/commercial-agenda.service.ts` | E12.8c | Agenda | contrato aditivo `product` | nenhuma migration; UI antiga ignora o campo | código | B |
| 2 | `apps/api/src/modules/questionnaires/public-questionnaire.service.spec.ts` | E6 | Questionários | teste de captação no complete público | `questionnaires.service.ts` + util de captação | teste | B |
| 3 | `apps/api/src/modules/questionnaires/questionnaires-permissions.spec.ts` | E3 | Questionários | teste de `questionnaires:manage` no restore | controller do restore | teste | B |
| 4 | `apps/api/src/modules/questionnaires/questionnaires.controller.ts` | E3 | Questionários | `POST .../versions/:versionId/restore` | service; permissão `questionnaires:manage`; `tenantId` do JWT | código | B |
| 5 | `apps/api/src/modules/questionnaires/questionnaires.service.spec.ts` | E3/E6 | Questionários | testes do service | o service | teste | B |
| 6 | `apps/api/src/modules/questionnaires/questionnaires.service.ts` | E3 + E6 | Questionários | restore de template **e** criação/conversão de lead no complete público | util de captação; `LeadsService`; tabela de versões já em `main` | código | B |
| 7 | `apps/web/app/(dashboard)/crm/clientes/page.tsx` | E12.8a.2 | Customer 360 | guarda `clients:view` | página de carteira já existente | código | B |
| 8 | `apps/web/app/(dashboard)/crm/customer-360/[id]/page.tsx` | E12.8a.2 | Customer 360 | guarda `clients:view` | workspace da ficha | código | B |
| 9 | `apps/web/app/(dashboard)/crm/renovacoes/page.tsx` | E9 | Renovações | header no shell comercial | `commercial-light-shell` | ui | B |
| 10 | `apps/web/app/api/policies/route.ts` | E8 | Apólices | BFF `POST /api/policies` | `POST /api/v1/policies` já em `main` | contrato | B |
| 11 | `apps/web/app/avila-brand.css` | E12.2 | Design system | tokens `--commercial-*` e pills | consumidores do canvas | ui | E |
| 12 | `apps/web/components/crm/commercial-agenda-workspace.tsx` | E12.8c | Agenda | quadro por prazo, filtros, `limit` 200 | `agenda-board.ts`; cliente da agenda | feat | B |
| 13 | `apps/web/components/crm/crm-controls.spec.ts` | E12.2 | CRM | teste dos tokens | `crm-controls.tsx` | teste | E |
| 14 | `apps/web/components/crm/crm-controls.tsx` | E12.2 | CRM | HEX → tokens | `avila-brand.css` | ui | E |
| 15 | `apps/web/components/crm/crm-form-drawer.tsx` | E12.2 | CRM | superfície compartilhada | shell comercial | ui | E |
| 16 | `apps/web/components/crm/customer-360-workspace.tsx` | E12.8a.3 | Customer 360 | faixa de abas com scroll | rota da ficha | ui | B |
| 17 | `apps/web/components/crm/customers-portfolio-page.tsx` | E12.8a.3 | Customer 360 | cards &lt;768 e colunas `hideBelowLg` | `data-table.tsx` | ui | B |
| 18 | `apps/web/components/crm/primitives/entity-sheet-shell.tsx` | E12.2 | CRM | superfície clara do sheet | shell comercial | ui | E |
| 19 | `apps/web/components/crm/primitives/status-pill.tsx` | E12.2 | CRM | pill legível no canvas claro | tokens em `avila-brand.css` | ui | E |
| 20 | `apps/web/components/crm/renewals-workspace.tsx` | E9 | Renovações | tabela, período, urgência, detalhe | shell comercial; API de renovações já em `main` | ui | B |
| 21 | `apps/web/components/dashboard/app-notifications.tsx` | hotfix menu | Chrome | `DropdownMenuLabel` dentro de `DropdownMenuGroup` | primitivo já em `main` (`GroupLabel`) | ui | E |
| 22 | `apps/web/components/dashboard/app-sidebar.tsx` | E12.8a.2 | Navegação | usa `isNavItemActive` | `navigation.ts` | ui | E |
| 23 | `apps/web/components/dashboard/use-dashboard-breadcrumbs.ts` | E12.8a.2 | Navegação | “Dashboard 360”; miolo `customer-360` → `/crm/clientes` | rótulos globais do shell | ui | E |
| 24 | `apps/web/components/design-system/forms.tsx` | E12.2 | Formulários | `formControlClassName` comercial | tokens | ui | E |
| 25 | `apps/web/components/leads/lead-capture-metrics.tsx` | E8 / E12 | Leads | cards no shell claro | métricas + shell | ui | B |
| 26 | `apps/web/components/leads/lead-detail-sheet.tsx` | E12.3 / E12.6 | Leads | sheet e ação de compartilhar | diálogo de share | ui | B |
| 27 | `apps/web/components/leads/lead-questionnaires-panel.tsx` | E12.6 | Leads | CTAs do questionário no lead | APIs de questionário já em `main` | ui | B |
| 28 | `apps/web/components/leads/lead-shared.ts` | E12.3 | Leads | comentário: rótulos únicos de status | nenhum contrato | doc no código | B |
| 29 | `apps/web/components/leads/leads-page.tsx` | E8, E12.3, E12.6, E12.8a.1 | Leads | lista, métricas, menu, share | menu, lista mobile, shell, diálogo de share | feat | B |
| 30 | `apps/web/components/questionnaires/intelligent-form-step.tsx` | E12.5 | Questionário público | variante `public` | form público | ui | B |
| 31 | `apps/web/components/questionnaires/intelligent-form-wizard.tsx` | E12.6 | Questionários | header interno | builder | ui | B |
| 32 | `apps/web/components/questionnaires/public-questionnaire-form.tsx` | E6 / E12.5 | Questionário público | shell mobile e texto pós-envio | complete público com captação (E6) | feat | B |
| 33 | `apps/web/components/questionnaires/questionnaire-answer-field.shared.ts` | E12.5 | Questionário público | densidade e autocomplete | campo de resposta | ui | B |
| 34 | `apps/web/components/questionnaires/questionnaire-answer-field.tsx` | E12.5 | Questionário público | teclado, FILE, selects claros | shared do campo | ui | B |
| 35 | `apps/web/components/questionnaires/questionnaire-builder/builder-canvas.tsx` | E2–E12 | Builder | canvas do editor | workspace | ui | B |
| 36 | `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx` | E2–E12 | Builder | publicar, versões, import desabilitado | client de versões | feat | B |
| 37 | `apps/web/components/questionnaires/questionnaire-builder/builder-surfaces.ts` | E12 | Builder | classes de superfície | tokens | ui | B |
| 38 | `apps/web/components/questionnaires/questionnaire-builder/builder-workspace.tsx` | E2–E12 | Builder | composição do editor | header, canvas, menu de versões | feat | B |
| 39 | `apps/web/components/questionnaires/questionnaire-builder/constants.ts` | E12.6 | Builder | rótulos Rascunho/Ativo/Inativo | lista de templates | ui | B |
| 40 | `apps/web/components/questionnaires/questionnaire-builder/form-preview.tsx` | E2–E12 | Builder | preview | canvas | ui | B |
| 41 | `apps/web/components/questionnaires/questionnaire-builder/template-list.tsx` | E12.6 | Builder | cards e estado Publicado | shell | ui | B |
| 42 | `apps/web/components/questionnaires/questionnaire-builder/utils.ts` | E2–E4 | Builder | helpers do editor | specs `utils.spec.ts` | código | B |
| 43 | `apps/web/components/questionnaires/questionnaire-builder/versions-menu.tsx` | E3 | Builder | histórico, ver, restaurar | `POST .../restore` e BFF de restore | feat | B |
| 44 | `apps/web/components/questionnaires/questionnaire-nav-tabs.tsx` | E12.6 | Questionários | abas da central | hub | ui | B |
| 45 | `apps/web/components/questionnaires/questionnaire-share-dialog.tsx` | E5 / E11 | Questionários | diálogo anterior de share | fluxo de share já em `main` | ui | B |
| 46 | `apps/web/components/questionnaires/questionnaire-submission-constants.ts` | E12.6 | Respostas | tons de origem/status | página de respostas | ui | B |
| 47 | `apps/web/components/questionnaires/questionnaire-submissions-page.tsx` | E12.6 | Respostas | hub de respostas | API de submissions já em `main` | ui | B |
| 48 | `apps/web/components/questionnaires/questionnaire-templates-page.tsx` | E12.6 | Templates | hub visual | lista DS | ui | B |
| 49 | `apps/web/components/quotes/proposals-page.tsx` | E9 | Propostas | superfície clara e bloco documental | shell; API de propostas já em `main` | ui | B |
| 50 | `apps/web/components/quotes/quote-comparison-table.tsx` | E9 | Cotações | destaque de menor prêmio | página de cotações | ui | B |
| 51 | `apps/web/components/quotes/quotes-page.tsx` | E9 | Cotações | métricas, chips, painel | shell; canvas em `/cotacoes` | ui | B |
| 52 | `apps/web/components/shared/data-table.tsx` | E12.8a.3 | Tabelas | prop opcional `hideBelowLg` | só a carteira seta a prop hoje | ui | E |
| 53 | `apps/web/components/ui/button.tsx` | E12.2 | UI | variantes `crmPrimary` / `crmSecondary` em tokens | `avila-brand.css` | ui | E |
| 54 | `apps/web/components/ui/dialog.tsx` | E12.2 | UI | prop `size`; default `sm` | `overlay-size.ts` + tokens em `foundation.css` | ui | E |
| 55 | `apps/web/components/ui/input.tsx` | E12.2 | UI | contorno comercial no light; `dark:` preservado | tokens; vale para todo `Input` | ui | E |
| 56 | `apps/web/components/ui/sheet.tsx` | E12.2 | UI | prop `size`; default `sm` | `overlay-size.ts` + `foundation.css` | ui | E |
| 57 | `apps/web/components/ui/sidebar.tsx` | E12.8a.3 | Chrome | fecha o drawer mobile ao clicar no item | todos os módulos no celular | ui | E |
| 58 | `apps/web/lib/data-access/modules/commercial-agenda/api.ts` | E12.8c | Agenda | tipo `product` e query `limit` | service aditivo; `limit` já existia na API | contrato | B |
| 59 | `apps/web/lib/data-access/modules/index.ts` | E8 | Data access | reexporta `policiesDataAccess` | módulo `policies` | código | B |
| 60 | `apps/web/lib/data-access/modules/policies/api.ts` | E8 | Apólices | listar, obter, criar, atualizar | BFF GET/POST e `[id]` | contrato | B |
| 61 | `apps/web/lib/data-access/modules/questionnaires/api.ts` | E2/E3 | Questionários | listar/publicar versão e restaurar | BFF `versions` e `restore` | contrato | B |
| 62 | `apps/web/lib/data-access/modules/questionnaires/hooks.ts` | E3 | Questionários | queries de versões e mutation de restore | `api.ts` | código | B |
| 63 | `apps/web/lib/data-access/modules/questionnaires/types.ts` | E3 | Questionários | tipos de versão e restore | client | contrato | B |
| 64 | `apps/web/lib/data-access/query-keys.ts` | E3 | Data access | chave `templates.versions` | hooks | código | B |
| 65 | `apps/web/lib/design-system/foundation.css` | E12.2 | Design system | `--if-layout-modal-*` e `--if-layout-sheet-*` | dialog e sheet | ui | E |
| 66 | `apps/web/lib/design-system/index.ts` | E12.2 | Design system | exporta `overlay-size` | o módulo novo | código | E |
| 67 | `apps/web/lib/layout/crm-canvas.spec.ts` | E9 | Layout | teste dos prefixos comerciais | `crm-canvas.ts` | teste | E |
| 68 | `apps/web/lib/layout/crm-canvas.ts` | E9 | Layout | canvas claro em cotações, propostas, apólices, renovações | `avila-brand.css` | ui | E |
| 69 | `apps/web/lib/leads/lead-capture-metrics.spec.ts` | E8 | Leads | teste do total vindo de `counts` | `lead-capture-metrics.ts` | teste | B |
| 70 | `apps/web/lib/leads/lead-capture-metrics.ts` | E8 | Leads | prioriza `meta.total` da mesma agregação | hook | código | B |
| 71 | `apps/web/lib/leads/use-lead-capture-metrics.ts` | E8 | Leads | uma query de funil; deixa de somar as duas BUs | API de leads já em `main` | código | B |
| 72 | `apps/web/lib/navigation.spec.ts` | E12.8a.2 | Navegação | Customer 360 → `/crm/clientes` | `navigation.ts` | teste | E |
| 73 | `apps/web/lib/navigation.ts` | E12.8a.2 | Navegação | Customer 360, Dashboard 360, `isNavItemActive` | sidebar | feat | E |
| 74 | `docs/reports/sprint6-phase5-questionnaire-redesign.md` | E2 (nota) | Docs | importar template fica desabilitado | nenhum runtime | doc | D |

---

## 2. Inventário — 50 caminhos novos

| # | Caminho | Entrega | Módulo | Natureza | Conteúdo real | Classe |
|---|---|---|---|---|---|---|
| 75 | `.smoke-evidence/` | E2–E12 | Evidência | screenshots, JSON e um PDF de proposta | dezenas de arquivos locais | D |
| 76 | `apps/api/src/modules/questionnaires/public-lead-capture.util.spec.ts` | E6 | Questionários | teste | extração de identidade e origem | B |
| 77 | `apps/api/src/modules/questionnaires/public-lead-capture.util.ts` | E6 | Questionários | código | mapa origem → `Lead.source`; sem I/O | B |
| 78 | `apps/api/src/modules/questionnaires/questionnaire-version-restore.spec.ts` | E3 | Questionários | teste | restore não apaga histórico | B |
| 79 | `apps/api/storage/` | local | Arquivos | PDF gerado | `storage/proposals/.../*-v1.pdf` (dois arquivos) | D |
| 80 | `apps/web/.smoke-evidence/` | E12.4 / E12.5 | Evidência | screenshots do share e do form público | só imagens | D |
| 81 | `apps/web/app/(dashboard)/apolices/` | E8 | Apólices | rota | `page.tsx` monta `PoliciesPage` **sem** `requirePermission` | C |
| 82 | `apps/web/app/(dashboard)/questionarios/page.tsx` | E12.6 | Questionários | rota | redirect para `/questionarios/templates` | B |
| 83 | `apps/web/app/(dashboard)/renovacoes/` | E8 | Renovações | rota | `page.tsx` redireciona para `/crm/renovacoes` | B |
| 84 | `apps/web/app/api/policies/[id]/` | E8 | Apólices | BFF | `route.ts` GET e PATCH para a API já em `main` | B |
| 85 | `apps/web/app/api/questionnaires/templates/[id]/versions/` | E2 + E3 | Questionários | BFF | `route.ts` lista e publica (API já em `main`); `[versionId]/restore/route.ts` chama o restore novo | B |
| 86 | `apps/web/components/crm/commercial-light-shell.spec.ts` | E12.2 | CRM | teste | scroll horizontal da tabela | E |
| 87 | `apps/web/components/crm/commercial-light-shell.tsx` | E9 / E12.2 | CRM | ui | métricas, painéis e superfície | E |
| 88 | `apps/web/components/crm/primitives/status-pill.spec.ts` | E12.2 | CRM | teste | tons da pill | E |
| 89 | `apps/web/components/leads/lead-action-menu.spec.ts` | E12.8a.1 | Leads | teste | tokens `--avila-paper` e `--commercial-ink` | B |
| 90 | `apps/web/components/leads/lead-action-menu.tsx` | hotfix + E12.6 + E12.8a.1 | Leads | feat | menu agrupado e superfície clara | B |
| 91 | `apps/web/components/leads/lead-list-mobile.tsx` | E12.3 / E12.6 | Leads | ui | cards mobile com o mesmo menu | B |
| 92 | `apps/web/components/policies/` | E8 / E9 | Apólices | feat | `policies-page.tsx` lista, filtra, cria e edita | B |
| 93 | `apps/web/components/questionnaires/intelligent-questionnaire-share-dialog.tsx` | E11 / E12.4 | Share | feat | diálogo único; cria lead **autenticado** pela API já existente | B |
| 94 | `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.spec.ts` | E5 | Builder | teste | publicação | B |
| 95 | `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.ts` | E5 | Builder | código | helper de publicar | B |
| 96 | `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx` | E11 | Builder | ui | wrapper do diálogo inteligente | B |
| 97 | `apps/web/components/questionnaires/questionnaire-builder/utils.spec.ts` | E2–E4 | Builder | teste | utils do editor | B |
| 98 | `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.spec.ts` | E3 | Builder | teste | regras do menu de versões | B |
| 99 | `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.ts` | E3 | Builder | código | helper do menu de versões | B |
| 100 | `apps/web/lib/crm/agenda-board.spec.ts` | E12.8c | Agenda | teste | coluna e ordem (2 casos) | B |
| 101 | `apps/web/lib/crm/agenda-board.ts` | E12.8c | Agenda | código | Atrasadas, Hoje, Próximos dias, Futuras | B |
| 102 | `apps/web/lib/data-access/modules/policies/hooks.ts` | E8 | Apólices | código | hooks de lista e mutação | B |
| 103 | `apps/web/lib/data-access/modules/policies/index.ts` | E8 | Apólices | código | barrel | B |
| 104 | `apps/web/lib/data-access/modules/policies/types.ts` | E8 | Apólices | contrato | filtros e payload já alinhados à API de `main` | B |
| 105 | `apps/web/lib/design-system/overlay-size.spec.ts` | E12.2 | Design system | teste | presets sm/md/lg | E |
| 106 | `apps/web/lib/design-system/overlay-size.ts` | E12.2 | Design system | código | classes de dialog e sheet | E |
| 107 | `apps/web/lib/questionnaires/builder-share.util.spec.ts` | E5 / E11 | Share | teste | URL pública e limite anônimo | B |
| 108 | `apps/web/lib/questionnaires/builder-share.util.ts` | E5 / E11 | Share | código | URL, WhatsApp, texto de share anônimo | B |
| 109 | `apps/web/lib/questionnaires/intelligent-share.util.spec.ts` | E11 / E12.4 | Share | teste | modos do diálogo | B |
| 110 | `apps/web/lib/questionnaires/intelligent-share.util.ts` | E11 / E12.4 | Share | código | regras do diálogo | B |
| 111 | `apps/web/page-2026-11-21T17-44-17-435Z.png` | — | Evidência | screenshot solto na raiz do web | imagem | D |
| 112 | `apps/web/page-2026-11-21T17-44-46-555Z.png` | — | Evidência | screenshot solto | imagem | D |
| 113 | `scripts/e10-crm-homologation.cjs` | E10 | Script | ferramenta local | não é runtime de produção | D |
| 114 | `docs/reports/sprint-e10/` | E10 | Docs | relatório de homologação | markdown | D |
| 115 | `docs/reports/sprint-e11/` | E11 | Docs | relatório | markdown | D |
| 116 | `docs/reports/sprint-e12/` | E12 | Docs | relatórios E12.1–E12.8c | markdown; o README para em E12.7 | D |
| 117 | `docs/reports/sprint-e2-builder-stability.md` | E2 | Docs | relatório | markdown | D |
| 118 | `docs/reports/sprint-e3-version-restore.md` | E3 | Docs | relatório | markdown | D |
| 119 | `docs/reports/sprint-e4-homologacao-builder.md` | E4 | Docs | relatório | markdown | D |
| 120 | `docs/reports/sprint-e5-publicacao-compartilhamento.md` | E5 | Docs | relatório | markdown | D |
| 121 | `docs/reports/sprint-e6-captacao-publica-leads.md` | E6 | Docs | relatório | markdown | D |
| 122 | `docs/reports/sprint-e7/` | E7 | Docs | relatório | markdown | D |
| 123 | `docs/reports/sprint-e8/` | E8 | Docs | relatório | markdown | D |
| 124 | `docs/reports/sprint-e9/` | E9 | Docs | relatório | markdown | D |

Esses 50 caminhos são os que a auditoria de 17/12 contou. `docs/reports/release/` surgiu depois, ao gravar `auditoria-pre-producao.md` e este relatório. Também é classe D e fica fora do runtime.

---

## 3. Dependências

### Frontend e backend

| Fluxo | Frontend novo ou alterado | Backend | Pode ir separado? |
|---|---|---|---|
| Agenda kanban | workspace, `agenda-board`, cliente com `limit` e `product` | campo `product` aditivo no service | A UI funciona se o campo vier ausente. A API nova é compatível com a UI de `main`. O ideal é o mesmo deploy. |
| Apólices | página, BFF POST e `[id]`, client | `GET/POST/PATCH /policies` **já em `main`**. Este diff não altera o controller de apólices | UI sem o BFF quebra create/edit. BFF sem a UI não muda o que está no ar. |
| Restore de versão | menu, hooks, `api.ts`, BFF `restore` | endpoint novo no controller + service | UI sem API responde 404. API sem UI fica sem entrada. |
| Captação pública | form público promete o pós-envio | `completePublicQuestionnaire` passa a criar/vincular lead e converter | Texto novo sem a API mente. API sem o texto novo já cria lead. Os dois estão no mesmo service que o restore. |
| Share no CRM | diálogo inteligente | listar/publicar versão e criar share **já em `main`**. O diálogo também chama `useQuestionnaireTemplateVersions` | Precisa do BFF `versions/route.ts` (GET/POST). Não precisa do restore. |
| Customer 360 / cotações / renovações | UI e canvas | contratos já em `main` | Só web. |

### Contratos

- Agenda: cada item ganha `product: string | null`. Sem query nova. O client passa a poder enviar `limit` (a API já aceitava).
- Questionários: único endpoint HTTP novo é `POST /api/v1/questionnaires/templates/:id/versions/:versionId/restore`, permissão `questionnaires:manage`.
- Apólices: nenhum contrato de API novo. O BFF passa a encaminhar POST e PATCH, que a API já expõe.
- Não há DTO Prisma novo.

### Prisma e migrations

Nenhum arquivo em `packages/database` está sujo. Restore usa `QuestionnaireTemplateVersion`, já entregue na PR #36. Captação usa `Lead` e conversão já existentes. **Esta working tree não exige migração.**

O boot Railway continua rodando `prisma migrate deploy`. Publicar só este diff não adiciona SQL. Um restore reescreve campos do template e grava versões novas; isso é dado, não schema.

### Compartilhados

`dialog.tsx` e `sheet.tsx` importam `overlay-size.ts` e usam variáveis de `foundation.css`. Sem os três, o build do web quebra ou o `max-width` some.

`Input`, `button` (`crm*`), `forms.tsx`, `data-table`, `sidebar` e `navigation` / `app-sidebar` servem o app inteiro, não só o CRM.

`commercial-light-shell` é importado por leads, cotações, propostas, apólices e renovações. Entrar uma dessas páginas sem o shell quebra o build.

`leads-page.tsx` importa, todos novos ou alterados juntos:

- `lead-action-menu.tsx`
- `lead-list-mobile.tsx`
- `commercial-light-shell.tsx`
- `intelligent-questionnaire-share-dialog.tsx`

O diálogo importa `builder-share.util.ts`, `intelligent-share.util.ts`, `formControlClassName` e os hooks de versão.

`questionnaires.service.ts` junta E3 e E6. Não dá para publicar o restore e deixar a captação de fora sem editar o arquivo.

### Permissões e tenant

- Customer 360 e carteira CRM: página passa a exigir `clients:view`. O layout `/crm` já exige `crm:view`.
- Restore: `questionnaires:manage` e `ensureTemplateBelongsToTenant`.
- Captação pública: o relatório E6 amarra o lead ao `tenantId` do share, responsável = criador do share, BU da submission/template. Formulário público não manda tenant no body. A regra está no service, não numa variável nova.
- Apólices: a API em `main` protege o recurso. A rota nova `/apolices` só chama `requireSession` do layout do dashboard. Não há `requirePermission("policies:view")` na página. O menu esconde o item; a URL direta abre a tela.
- Agenda: continua `crm:view` para leitura. Concluir/reagendar continuam `crm:manage` e só para `activity:` e `follow_up:`.

### Ambiente, build e deploy

O diff não altera `package.json`, lockfile, Dockerfile, `vercel.json` nem `railway.toml`. Não há variável de ambiente nova.

Deploy web (Vercel, `apps/web`) recompila o Next. Deploy API (Railway) só é necessário se o pacote incluir `commercial-agenda.service.ts` ou `questionnaires.service.ts` / controller. Os dois deploys de 21/11 já estão em `72c09d6`; este diff está fora deles.

---

## 4. Riscos

Não publicar isoladamente:

1. `dialog.tsx` ou `sheet.tsx` sem `overlay-size.ts` e `foundation.css`.
2. `leads-page.tsx` sem menu, lista mobile, shell e diálogo de share.
3. Diálogo de share sem `versions/route.ts` e sem o client em `questionnaires/api.ts`.
4. `versions-menu.tsx` sem o endpoint de restore.
5. `public-questionnaire-form.tsx` sem o service de captação, ou o contrário.
6. Qualquer página E9 (cotações, propostas, apólices, renovações) sem `commercial-light-shell.tsx` e sem `crm-canvas.ts`.
7. Carteira sem `data-table.tsx` (`hideBelowLg`).
8. `questionnaires.service.ts` partido no meio: restore e captação viajam juntos.

Regressões possíveis:

- `Input` muda todo campo light do app. O tema escuro fica nas classes `dark:`.
- Sidebar mobile fecha em **todos** os módulos, não só no CRM.
- Customer 360 deixa de abrir `/crm/dashboard-360`. Quem tiver o endereço antigo do item de menu muda de tela. Dashboard 360 ganha item próprio.
- Métricas de leads deixam de somar Corretora + Imobiliária. O número na tela muda de propósito.
- Captação pública cria lead e pode converter para negócio `novo` a partir de um token anônimo. Duplicidade por documento não sobrescreve; e-mail/telefone reutilizam. Erro aqui grava dado de produção.
- Restore reescreve os campos editáveis do template. Não altera submissions já gravadas, segundo o relatório E3 e o spec. Continua sendo mutação de template.
- `hideBelowLg` é opcional. Quem não seta a prop mantém o comportamento anterior.

Sem homologação suficiente para produção:

- Nenhuma suíte foi reexecutada em 17/12.
- E12.8a.3 não tem spec de cards, abas ou drawer. O spec de navegação cobre só o destino do menu.
- O campo `product` não tem spec de API.
- E12.8b descreve lacunas que o kanban não fecha: calendário, concluídos, cancelar, mutação de renovação/SLA, paginação além de 200, preview do dashboard ainda lê outra API.
- E6 foi homologada em local, com um template de teste. Não há registro de produção.
- `/apolices` não repete a guarda de permissão usada em Customer 360.

Migração de banco: **não**.

---

## 5. Proposta de release

### Pacote 1 — mínimo seguro para produção

**Nenhum arquivo.**

Não há alteração local que eu possa tratar como pronta. O candidato mais estreito seria só `app-notifications.tsx` (envolver o rótulo do sino em `DropdownMenuGroup`, porque `DropdownMenuLabel` é `GroupLabel`). Ele não muda API. Mesmo assim fica na classe E: é chrome global, não foi retestado aqui, e o sintoma em produção não foi medido de novo. Não entra num pacote mínimo.

`origin/main` (`72c09d6`) permanece o que está publicado.

### Pacote 2 — recomendado depois de homologação adicional

Superfície comercial que usa API já presente em `main`, mais o campo aditivo da agenda. Exclui restore, captação pública e o editor de questionários.

Homologação mínima antes de qualquer commit deste pacote: build web, testes listados na seção 6, e passagem manual em leads, carteira, ficha, dashboard 360, agenda, cotações, propostas e renovações, em 1366, 768 e 390. Incluir apólices só depois da pendência da rota.

**Design system e chrome (classe E — um deploy só):**

- `apps/web/app/avila-brand.css`
- `apps/web/lib/design-system/foundation.css`
- `apps/web/lib/design-system/index.ts`
- `apps/web/lib/design-system/overlay-size.ts`
- `apps/web/lib/design-system/overlay-size.spec.ts`
- `apps/web/components/ui/button.tsx`
- `apps/web/components/ui/dialog.tsx`
- `apps/web/components/ui/input.tsx`
- `apps/web/components/ui/sheet.tsx`
- `apps/web/components/ui/sidebar.tsx`
- `apps/web/components/shared/data-table.tsx`
- `apps/web/components/design-system/forms.tsx`
- `apps/web/components/dashboard/app-notifications.tsx`
- `apps/web/components/dashboard/app-sidebar.tsx`
- `apps/web/components/dashboard/use-dashboard-breadcrumbs.ts`
- `apps/web/lib/navigation.ts`
- `apps/web/lib/navigation.spec.ts`
- `apps/web/lib/layout/crm-canvas.ts`
- `apps/web/lib/layout/crm-canvas.spec.ts`
- `apps/web/components/crm/commercial-light-shell.tsx`
- `apps/web/components/crm/commercial-light-shell.spec.ts`
- `apps/web/components/crm/crm-controls.tsx`
- `apps/web/components/crm/crm-controls.spec.ts`
- `apps/web/components/crm/crm-form-drawer.tsx`
- `apps/web/components/crm/primitives/entity-sheet-shell.tsx`
- `apps/web/components/crm/primitives/status-pill.tsx`
- `apps/web/components/crm/primitives/status-pill.spec.ts`

**Leads, share autenticado e Customer 360:**

- `apps/web/components/leads/leads-page.tsx`
- `apps/web/components/leads/lead-action-menu.tsx`
- `apps/web/components/leads/lead-action-menu.spec.ts`
- `apps/web/components/leads/lead-list-mobile.tsx`
- `apps/web/components/leads/lead-detail-sheet.tsx`
- `apps/web/components/leads/lead-questionnaires-panel.tsx`
- `apps/web/components/leads/lead-shared.ts`
- `apps/web/components/leads/lead-capture-metrics.tsx`
- `apps/web/lib/leads/lead-capture-metrics.ts`
- `apps/web/lib/leads/lead-capture-metrics.spec.ts`
- `apps/web/lib/leads/use-lead-capture-metrics.ts`
- `apps/web/components/questionnaires/intelligent-questionnaire-share-dialog.tsx`
- `apps/web/lib/questionnaires/intelligent-share.util.ts`
- `apps/web/lib/questionnaires/intelligent-share.util.spec.ts`
- `apps/web/lib/questionnaires/builder-share.util.ts`
- `apps/web/lib/questionnaires/builder-share.util.spec.ts`
- `apps/web/lib/data-access/modules/questionnaires/api.ts`
- `apps/web/lib/data-access/modules/questionnaires/hooks.ts`
- `apps/web/lib/data-access/modules/questionnaires/types.ts`
- `apps/web/lib/data-access/query-keys.ts`
- `apps/web/app/api/questionnaires/templates/[id]/versions/route.ts`
- `apps/web/app/(dashboard)/questionarios/page.tsx`
- `apps/web/app/(dashboard)/crm/clientes/page.tsx`
- `apps/web/app/(dashboard)/crm/customer-360/[id]/page.tsx`
- `apps/web/components/crm/customers-portfolio-page.tsx`
- `apps/web/components/crm/customer-360-workspace.tsx`

O client de questionários também exporta restore. Sem o menu de versões e sem o BFF de restore, essa função não é chamada. Pode ir neste pacote.

**Agenda (web + API aditiva):**

- `apps/web/lib/crm/agenda-board.ts`
- `apps/web/lib/crm/agenda-board.spec.ts`
- `apps/web/components/crm/commercial-agenda-workspace.tsx`
- `apps/web/lib/data-access/modules/commercial-agenda/api.ts`
- `apps/api/src/modules/commercial-agenda/commercial-agenda.service.ts`

**Cotações, propostas e renovações:**

- `apps/web/components/quotes/quotes-page.tsx`
- `apps/web/components/quotes/quote-comparison-table.tsx`
- `apps/web/components/quotes/proposals-page.tsx`
- `apps/web/components/crm/renewals-workspace.tsx`
- `apps/web/app/(dashboard)/crm/renovacoes/page.tsx`
- `apps/web/app/(dashboard)/renovacoes/page.tsx`

**Apólices — só depois da guarda na rota:**

- `apps/web/app/(dashboard)/apolices/page.tsx` (classe C; não commitar enquanto a página não exigir `policies:view`)
- `apps/web/components/policies/policies-page.tsx`
- `apps/web/lib/data-access/modules/policies/api.ts`
- `apps/web/lib/data-access/modules/policies/hooks.ts`
- `apps/web/lib/data-access/modules/policies/types.ts`
- `apps/web/lib/data-access/modules/policies/index.ts`
- `apps/web/lib/data-access/modules/index.ts`
- `apps/web/app/api/policies/route.ts`
- `apps/web/app/api/policies/[id]/route.ts`

Este subconjunto exige deploy só do web, exceto a agenda, que exige deploy da API. Não há migration.

### Pacote 3 — fora desta release

**Questionários que mutam dado (E2–E6 e E12 do builder / form público):**

- `apps/api/src/modules/questionnaires/questionnaires.service.ts`
- `apps/api/src/modules/questionnaires/questionnaires.controller.ts`
- `apps/api/src/modules/questionnaires/questionnaires.service.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaires-permissions.spec.ts`
- `apps/api/src/modules/questionnaires/public-questionnaire.service.spec.ts`
- `apps/api/src/modules/questionnaires/public-lead-capture.util.ts`
- `apps/api/src/modules/questionnaires/public-lead-capture.util.spec.ts`
- `apps/api/src/modules/questionnaires/questionnaire-version-restore.spec.ts`
- `apps/web/app/api/questionnaires/templates/[id]/versions/[versionId]/restore/route.ts`
- `apps/web/components/questionnaires/public-questionnaire-form.tsx`
- `apps/web/components/questionnaires/intelligent-form-step.tsx`
- `apps/web/components/questionnaires/intelligent-form-wizard.tsx`
- `apps/web/components/questionnaires/questionnaire-answer-field.tsx`
- `apps/web/components/questionnaires/questionnaire-answer-field.shared.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-canvas.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-surfaces.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-workspace.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/constants.ts`
- `apps/web/components/questionnaires/questionnaire-builder/form-preview.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/template-list.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/utils.ts`
- `apps/web/components/questionnaires/questionnaire-builder/utils.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.ts`
- `apps/web/components/questionnaires/questionnaire-builder/versions-menu.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-publish.util.spec.ts`
- `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-nav-tabs.tsx`
- `apps/web/components/questionnaires/questionnaire-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-submission-constants.ts`
- `apps/web/components/questionnaires/questionnaire-submissions-page.tsx`
- `apps/web/components/questionnaires/questionnaire-templates-page.tsx`

Motivo: o service único cria lead a partir do formulário público e restaura template. O editor depende desse restore. Homologação local de novembro não autoriza esse efeito em produção. Fica para uma release própria, com API e web no mesmo SHA.

**Não versionar:**

- `.smoke-evidence/`
- `apps/web/.smoke-evidence/`
- `apps/web/page-2026-11-21T17-44-17-435Z.png`
- `apps/web/page-2026-11-21T17-44-46-555Z.png`
- `apps/api/storage/`
- `scripts/e10-crm-homologation.cjs`

**Documentação:** os relatórios em `docs/reports/sprint-e2*` até `sprint-e12/`, a nota em `sprint6-phase5-questionnaire-redesign.md` e `docs/reports/release/` não afetam o runtime. Podem acompanhar um commit de docs depois que o código correspondente existir. Não entram no pacote de produção desta triagem. `.gitignore` não ignora evidências nem `storage`; um `git add` amplo os incluiria.

---

## 6. Testes necessários antes do pacote 2

Não foram executados nesta triagem.

| Alvo | Comando já citado nos relatórios | Lacuna |
|---|---|---|
| Menu de leads | `npx vitest run components/leads/lead-action-menu.spec.ts` em `apps/web` | não cobre o clique real nem o sino |
| Navegação | `npx tsx --test lib/navigation.spec.ts lib/layout/crm-canvas.spec.ts` | não cobre cards nem abas |
| Agenda | `agenda-board.spec.ts` e os specs de janela/prioridade já em `main` | não cobre `product` nem filtro combinado |
| Design system | specs de controls, shell, pill, overlay-size | não cobrem Input/Dialog em login, pipeline e portal |
| Métricas | `lead-capture-metrics.spec.ts` | confirmar que a soma das duas BUs deixou de ser o número do card |
| CI | `npm run ci` num branch a partir de `origin/main` | o workflow só roda em PR/push para `main` ou `develop` |
| Manual | leads, carteira, ficha, Dashboard 360, agenda, cotações, propostas, renovações | 1366, 768 e 390; permissão sem `clients:view` e sem `crm:view` |

Para o pacote 3, no futuro: `questionnaire-version-restore.spec.ts`, `public-lead-capture.util.spec.ts`, `public-questionnaire.service.spec.ts`, mais um complete público anônimo, um duplicado por CPF e um token reenviado (409), num tenant que não seja o de produção.

---

## 7. Pendências

1. Classe A vazia. Nada desta working tree entra em produção neste estado.
2. `/apolices` sem `requirePermission("policies:view")`.
3. E12.8a.3 sem teste automatizado de responsivo.
4. Campo `product` sem spec de API.
5. E3 e E6 inseparáveis em `questionnaires.service.ts`.
6. E12.8b continua diagnóstico: o kanban não implementa calendário, busca, responsável na criação, nem ações de renovação/SLA.
7. README de E12 não lista E12.8.
8. Evidências, PNGs e PDFs em `apps/api/storage/proposals/` fora de qualquer commit.
9. Pacote 2 ainda precisa de branch nova a partir de `origin/main`, CI e homologação. Esta triagem não criou branch nem commit.
10. Confirmar no painel, numa etapa autorizada, se Vercel e Railway observam `main`. O comentário do `railway.toml` ainda diz `develop`.

---

## Diagnóstico

A working tree é um bloco único de E2 a E12.8, não uma release pronta. O único pacote defensável para uma próxima homologação é o comercial do pacote 2, e mesmo ele espera testes e a guarda de `/apolices`. Restore de questionário e captação pública ficam de fora porque alteram template e criam lead a partir do formulário público, no mesmo arquivo de service.

Aguardo autorização antes de separar arquivos, criar branch ou commitar.
