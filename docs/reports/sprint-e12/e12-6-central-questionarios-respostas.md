# Sprint E12.6 — Central de Questionários e Experiência Operacional

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch:** `feature/crm-ux-integracao-consolidada`  
**Data:** 2026-11-29  
**Pré-requisito:** E12.1–E12.5  
**Push / merge / deploy:** não realizados

**Veredito:** Central interna consolidada em `/questionarios/templates` + `/questionarios/respostas`, com hub `/questionarios` redirecionando para templates. Menu de ações do Lead agrupado (Comercial / Questionários / Cadastro), painel do Lead separando Preencher / Compartilhar / Consultar, respostas no shell comercial E12.2. Contratos E5/E6/E11 e formulário público E12.5 **intocados**.

---

## 1. Diagnóstico inicial (Fase 1)

| Área | Achado |
|------|--------|
| `/questionarios` | Catch-all placeholder — não era a central real |
| `/questionarios/templates` | Builder completo (listagem, status, versão, share, histórico) |
| `/questionarios/respostas` | Listagem real de submissions; estilos parcialmente “escuros” / fora do DS |
| Preenchimento interno | `IntelligentFormWizard` — distinto do público, mas header pouco explícito |
| Share E11 no Lead | `IntelligentQuestionnaireShareDialog` + menu; painel do sheet sem CTA de share novo |
| Menu de ações | Labels longos + `w-(--anchor-width)` estreito → texto quebrado |
| Status de template | API: `draft` / `active` / `archived`; publicação = `publishedVersion` (não é enum) |
| Endpoints inventáveis | Nenhum necessário — list/filter/share/fill/view já cobertos |

---

## 2. Implementação

### Fase 2 — Central de modelos
- Redirect `/questionarios` → `/questionarios/templates`.
- Cards com `StatusPill`, produto/ramo, versão atual e indicador **· Publicado** quando há versão publicada.
- Labels de status alinhadas aos estados reais: **Rascunho** (`draft`), **Ativo** (`active`), **Inativo** (`archived`).
- Pesquisa, filtro, edição, histórico, restauração e compartilhamento: ações **já existentes** no builder (sem endpoint novo).

### Fase 3 — Central de respostas
- Shell comercial (`commercialPageClass` / filtros / tabela).
- Colunas: Lead (+ modo interno/cliente), Questionário + produto + `vN` (`templateVersionId` histórico), Origem, Status (`StatusPill`), Envio, Responsável.
- Filtro por origem; detalhe via sheet existente.
- `commercialTableWrapClass`: `overflow-x-auto` para viewports estreitas (colunas densas usam `hideOnMobile` no DataTable).

### Fase 4 — Lead
- `LeadActionMenuContent`: grupos Comercial / Questionários / Cadastro; `min-w-[15.5rem]`; ícones alinhados; labels em uma linha.
- Painel: **Preencher internamente**, **Compartilhar link** (E11), **Consultar respostas**.
- Wizard interno: banner **“Preenchimento interno · Corretor”** + `size="lg"`.
- `LeadDetailSheet` → `onShareIntelligentQuestionnaire` ligado em `leads-page`.

### Fase 5 — Design System
- Reuso de tokens E12.2, `StatusPill`, `crmFilterCardClass` / commercial shell.
- Sem tema visual paralelo.

### Fase 6 — Contratos
- Público GET/PATCH/POST complete: **não alterados**.
- Tokens, versionamento imutável, E6 lead capture, ACL multi-tenant: **preservados**.
- Nenhum endpoint novo criado nesta entrega.

---

## 3. Arquivos modificados / criados (E12.6)

| Arquivo | Ação |
|---------|------|
| `apps/web/app/(dashboard)/questionarios/page.tsx` | **Novo** — redirect para templates |
| `apps/web/components/leads/lead-action-menu.tsx` | **Novo** — menu agrupado |
| `apps/web/components/leads/lead-action-menu.spec.ts` | **Novo** — testes de grupos/labels |
| `apps/web/components/leads/leads-page.tsx` | Menu + wiring share no sheet |
| `apps/web/components/leads/lead-list-mobile.tsx` | Menu compartilhado |
| `apps/web/components/leads/lead-detail-sheet.tsx` | `onShareIntelligentQuestionnaire` |
| `apps/web/components/leads/lead-questionnaires-panel.tsx` | CTAs Preencher / Compartilhar / Consultar |
| `apps/web/components/questionnaires/questionnaire-submissions-page.tsx` | Hub respostas + DS |
| `apps/web/components/questionnaires/questionnaire-submission-constants.ts` | Tons/labels origem/status |
| `apps/web/components/questionnaires/questionnaire-builder/template-list.tsx` | Cards DS + Publicado |
| `apps/web/components/questionnaires/questionnaire-builder/constants.ts` | Labels Rascunho/Ativo/Inativo |
| `apps/web/components/questionnaires/intelligent-form-wizard.tsx` | Header interno explícito |
| `apps/web/components/crm/commercial-light-shell.tsx` | `overflow-x-auto` na tabela |
| `apps/web/components/crm/commercial-light-shell.spec.ts` | Assert scroll horizontal |

---

## 4. Componentes reutilizados

- `StatusPill`, `commercial-*` shell, `crmFilterCardClass`
- `IntelligentQuestionnaireShareDialog` (E11/E12.4)
- `IntelligentFormWizard` (preenchimento interno)
- Builder: versions menu, share, publish (E3–E5)
- `QuestionnaireSubmissionDetailSheet`

---

## 5. Contratos preservados

| Contrato | Status |
|----------|--------|
| Público `GET/PATCH/POST .../complete` | Intacto |
| Share token / E11 intelligent share | Intacto |
| Criação automática de Lead (E6) | Intacto |
| Versionamento imutável + restore | Intacto (respostas ligadas a `templateVersionId`) |
| Permissões multi-tenant | Intacto |
| Formulário público E12.5 | Intacto |

**Não implementado por ausência de contrato:** ações de “inativar modelo” além do status `archived` já existente; endpoints dedicados de “central” — desnecessários.

---

## 6. Testes e resultados

| Suite | Resultado |
|-------|-----------|
| `lead-action-menu.spec.ts` | **2 passed** |
| `commercial-light-shell.spec.ts` | **3 passed** |
| `status-pill.spec.ts` | passed |
| `intelligent-share.util.spec.ts` | passed |
| `intelligent-form-flow.spec.ts` | passed |
| **Total** | **5 files / 15 tests passed** |

Homologação visual local: ver checklist em `.smoke-evidence/crm-e12/e12-6/validation-checklist.md`.

---

## 7. Evidências visuais

Diretório: `.smoke-evidence/crm-e12/e12-6/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-6-templates-hub-1366.png` | Central de modelos desktop |
| `e12-6-templates-768.png` | Builder / preview ~768 |
| `e12-6-respostas-hub-1366.png` | Central de respostas desktop |
| `e12-6-respostas-390.png` | Respostas 390px |
| `e12-6-respostas-360.png` | Respostas 360px |
| `validation-checklist.md` | Checklist itens 1–10 |

> Nota: captura do menu “Mais ações” no browser embutido foi impactada por overlay de hydration (`data-cursor-ref` do tooling). Menu validado por código + `lead-action-menu.spec.ts`.

---

## 8. Pendências

1. Layout mobile de respostas ainda prioriza Lead + Status (`hideOnMobile`); questionário/origem no detalhe do sheet — eventual card mobile dedicado fica para refinagem.
2. Overlay de hydration no ambiente Cursor browser não é regressão de produto (atributo injetado pelo tooling).
3. Screenshot dedicado do menu aberto em browser “limpo” (sem refs) recomenda-se na homologação manual do time.

---

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Confundir status `draft` com “não publicado” | Label **Rascunho** + badge **Publicado** separado via `publishedVersion` |
| Alterar respostas ao restaurar versão | Backend imutável; UI só exibe `templateVersion` histórica |
| Menu estreito voltar a cortar texto | Largura fixa mínima + `whitespace-nowrap` no item |

---

## 10. Restrições cumpridas

- Trabalho exclusivo em `InsureFlow-wt-crm-ux`
- Sem push, merge, publish ou deploy
- Sem remoção de funcionalidades
- Sem mascarar erros de API com dados fictícios
- Sem inventar endpoints
