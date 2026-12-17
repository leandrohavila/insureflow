# Sprint E12.5 — Redesign do formulário público (mobile first)

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-29  
**Pré-requisito:** E12.2 (tokens) + E11/E12.4 (share → token público)  
**Push / merge / deploy:** não realizados

**Veredito:** `/questionario/:token` foi redesenhado com prioridade a smartphones (320–430px): marca InsureFlow · Ávila, progresso com %, campos touch-friendly, navegação Continuar/Voltar/Salvar, revisão e confirmação. Contratos públicos E5/E6 preservados (`GET` / `PATCH` draft / `POST` complete). Preenchimento completo homologado em viewport 390px até “Recebemos suas respostas”.

---

## 1. Auditoria (antes)

| Item | Achado |
|------|--------|
| Rota | `apps/web/app/questionario/[token]/page.tsx` → `PublicQuestionnaireForm` |
| Fluxo | Etapas via `buildIntelligentSteps` + `IntelligentFormStep` |
| API | `GET/PATCH/POST /api/public/questionnaires/:token` (+ `/complete`) |
| Draft | `PATCH` com `answers` — suporte real (não simulado) |
| Complete | `POST .../complete` — definitivo; lead/origem no backend |
| Máscaras | Já em `QuestionnaireAnswerField` (CPF/telefone/CEP/placa/data) |
| FILE | Tipo existia no builder; UI pública caía em input texto |
| Dor mobile | Botões pequenos, hierarquia fraca, footer pouco “thumb-first” |

---

## 2. Implementação

### Shell público
- Marca **InsureFlow · Ávila**, produto/ramo e badge de versão.
- Fundo com leve atmosfera Ávila; card full-bleed no mobile (`px-3`, safe-area).
- Estados: loading, link inválido, revisão, sucesso (ícone + mensagem clara).

### Etapas (`variant="public"`)
- Progresso textual + **%** + barra mais alta.
- Uma coluna; tipografia e gaps maiores.
- Footer sticky com safe-area: **Continuar** (primário) + **Voltar** / **Salvar**.
- Wizard interno CRM permanece no variant `default`.

### Campos
- `density="comfortable"`: `min-h-12`, `text-base`, opções radio/checkbox toucháveis.
- `inputMode` / `autoComplete` por tipo/chave.
- **FILE**: `input type="file"` com `accept` e `capture` quando aplicável; valor JSON `{name,size,type}` (contrato de answers JSON — sem multipart novo).
- Validação próxima ao campo + `*` obrigatório preservados.

### Salvamento
- Rascunho via `PATCH` existente; notice de sucesso / erro de conexão.
- Retomada: `GET` devolve `answers` → `answersToFormState`.

---

## 3. Arquivos

| Arquivo | Ação |
|---------|------|
| `apps/web/components/questionnaires/public-questionnaire-form.tsx` | Shell mobile-first + revisão/sucesso |
| `apps/web/components/questionnaires/intelligent-form-step.tsx` | Variant `public` |
| `apps/web/components/questionnaires/questionnaire-answer-field.tsx` | Density, teclado, FILE, light selects |
| `apps/web/components/questionnaires/questionnaire-answer-field.shared.ts` | `density` + `resolveFieldAutoComplete` |

API / ACL / regras comerciais: **inalterados**.

---

## 4. Testes

| Suite | Resultado |
|-------|-----------|
| `intelligent-form-flow.spec.ts` | **2 passed** |

### Homologação manual (390px)

| Passo | Resultado |
|-------|-----------|
| Abrir token Seguro Auto v4 | OK |
| Salvar rascunho etapa 1 | OK — “Progresso salvo…” |
| Etapas 1→5 (dados, veículo, condutor, uso, cobertura) | OK |
| Revisar e enviar | OK — resumo questionário / 5 etapas / v4 |
| Enviar | OK — **Recebemos suas respostas** |
| Viewports 320 / 768 / 1366 | OK — sem scroll horizontal no card |

Token usado no fill completo: `P5eQ85ZUh0a5cy1jIiU9WMYhiJVTMRAS4vvqpvc42sY` (após envio fica `completed`).

---

## 5. Evidências

`.smoke-evidence/crm-e12/e12-5/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-5-before-public-390.png` | Antes (390) |
| `e12-5-after-public-390.png` | Depois etapa 1 |
| `e12-5-after-public-390-step5.png` | Etapa 5 cobertura |
| `e12-5-after-public-390-review.png` | Revisão / enviando |
| `e12-5-after-public-390-done.png` | Conclusão |
| `e12-5-after-public-320.png` | 320px |
| `e12-5-after-public-768.png` | 768px |
| `e12-5-after-public-1366.png` | 1366px |

---

## 6. Pendências

| # | Item | Nota |
|---|------|------|
| P1 | Upload binário real (S3/multipart) | Fora do contrato atual; metadados JSON apenas |
| P2 | Dispositivos físicos Android/iPhone | Homologado via emulação CDP 320–430; validar em aparelho real se necessário |
| P3 | Relatório agregado sprint-e12 | Pode fechar após esta entrega |

---

## 7. Status

**E12.5 concluída** na worktree `InsureFlow-wt-crm-ux`, sem push/merge/deploy.
