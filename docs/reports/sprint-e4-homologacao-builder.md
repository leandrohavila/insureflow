# Sprint E4 — Homologação Integrada do Builder de Questionários

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Template exclusivo:** `TESTE E2E INSUREFLOW` (`cmwqp4ow5000zkw8wz88lter6`)  
**Lead vinculado:** Demonstração E5 (`cmwlflp1g000dkwwkhvcvt8kg`)  
**Ambiente:** local `:3000` + API `:4000`  
**Push / merge / deploy:** não realizados

---

## 1. Auditoria inicial (sem código)

### Fluxo real identificado

```
Builder (template + fields)
  → PATCH status=active  (disponibilidade operacional)
  → POST .../versions    (snapshot imutável)
  → POST submissions { templateId, leadId }  (vincula Lead + templateVersionId)
  → POST submissions/:id/shares              (token público)
  → GET/POST /public/questionnaires/:token   (formulário do cliente)
  → GET submissions / tela Respostas
```

### Contratos relevantes

| Etapa | Contrato |
|-------|----------|
| Templates/campos | CRUD `/api/questionnaires/templates` (+ `/fields`) |
| Publicar status | `PATCH` template `{ status: "active" }` |
| Snapshot | `POST/GET .../templates/:id/versions` |
| Restore | `POST .../versions/:versionId/restore` |
| Submissão | `POST/GET /api/questionnaires/submissions` |
| Link público | `POST .../submissions/:id/shares` → `/questionario/:token` |
| Formulário | `GET/PATCH/POST /api/public/questionnaires/:token[/complete]` |

### Integração com Leads

- **Existe:** submission exige/`aceita` `leadId`; painel no Lead (`LeadQuestionnairesPanel`) + share dialog; Respostas exibe lead.
- **Não existe:** formulário público aberto direto a partir do template no Builder (sem submission/share). Documentado como pendência de produto, não inventado.

### Base E1–E3

- E1: DnD/reorder, Import desabilitado, Publicar = status.
- E2: Versões BFF, contraste, ordenação de cards **sem contrato**.
- E3: restore seguro + preview; Publicar status ≠ snapshot.

---

## 2. Cenário principal — resultados

| # | Passo | Resultado |
|---|--------|-----------|
| 1 | Criar questionário `TESTE E2E INSUREFLOW` | **OK** (201) |
| 2 | Adicionar seções (Dados pessoais, Veículo via settings) | **OK** |
| 3 | Campos estilo biblioteca (cpf/email/plate kinds) | **OK** |
| 4 | Campo personalizado (`Observação personalizada E4`) | **OK** |
| 5 | Obrigatórios (nome, CPF, placa) | **OK** |
| 6 | Reordenar perguntas (CPF↔Nome) | **OK** |
| 7 | Salvar (persistência API) | **OK** |
| 8 | Publicar status + snapshot v1 | **OK** |
| 9 | Abrir formulário público (share token) | **OK** |
| 10 | Preencher e enviar resposta | **OK** (`completed`) |
| 11 | Registrar em Respostas | **OK** (2 submissões no filtro) |
| 12 | Vínculo com Lead | **OK** (Demonstração E5) |

**Classificação cenário principal:** **OK**

---

## 3. Versionamento + restore + novas respostas

| Passo | Resultado |
|-------|-----------|
| v1 criada | **OK** |
| Alterar perguntas + publicar v2 | **OK** |
| Consultar histórico `[2,1]` | **OK** |
| Restaurar v1 → novas versões `[4,3,2,1]` | **OK** |
| Campos restaurados (label original; telefone V2 removido) | **OK** |
| Abrir formulário pós-restore (v4) | **OK** |
| Enviar nova resposta pós-restore | **OK** (após placa válida `ABC1D23`) |
| Resposta antiga permanece em v1 | **OK** |
| Resposta nova vinculada a v4 | **OK** |
| Sem alteração retroativa | **OK** |
| Histórico íntegro | **OK** |

Checks automatizados:

```
historyIntact ✓
oldStillV1 ✓
oldAnswersPreserved ✓
newUsesLatest ✓
noRetroactive ✓
telefoneRemovedAfterRestore ✓
nomeRestored ✓
```

**Classificação versionamento/restore/respostas:** **OK**

### Incidente de teste (não regressão de produto)

Primeira tentativa de complete pós-restore com placa `E4C2D45` → **400** `Informe uma placa válida` (validador de máscara). Completar com `ABC1D23` → **201**. Validação funcionando; dado de teste inválido.

---

## 4. Integrações

| Integração | Classificação | Nota |
|------------|---------------|------|
| Builder ↔ API | **OK** | CRUD template/fields/versions |
| Publicação (status) ↔ uso operacional | **OK** | só `active` recebe submissões |
| Snapshot ↔ formulário | **OK** | `templateVersionId` no open |
| Formulário ↔ submissões | **OK** | complete → `completed` |
| Submissões ↔ tela Respostas | **OK** | 2 concluídas filtradas |
| Respostas ↔ Leads | **OK** | leadId + nome no grid |
| Restore ↔ novas respostas | **OK** | v1 antiga / v4 nova |
| Permissões manage/view | **OK** | fluxo admin; metadata E3 |
| Multi-tenant | **OK** (unit E3) | restore cross-tenant bloqueado |
| Link público direto do Builder (sem Lead/submission) | **NÃO IMPLEMENTADA** | requer share de submission |
| Ordenação persistida de cards de template | **NÃO IMPLEMENTADA** | pendência E2 |
| Publicar CTA também gera snapshot | **PENDENTE** | contratos separados (E2/E3) |

---

## 5. UX

| Item | Classificação |
|------|---------------|
| Legibilidade botões crmPrimary/Secondary | **OK** |
| Preview do cliente no Builder | **OK** |
| Navegação Templates ↔ Respostas | **OK** |
| Menu Versões (histórico/restore) | **OK** |
| Publicar disabled em ativo + tooltip | **OK** |
| Formulário público etapas/progresso | **OK** |
| Feedback link já enviado | **OK** (“Questionário enviado”) |
| Responsividade básica (form mobile-friendly) | **OK** (layout 1 coluna) |
| Console sem `MenuGroupContext` | **OK** |
| Hydration overlay Next (dev / sidebar) | **PENDENTE** | ruído conhecido de dev; não bloqueia fluxo |

---

## 6. Bugs identificados / correções

| Item | Tipo | Ação nesta sprint |
|------|------|-------------------|
| Placa inválida no teste (`E4C2D45`) | dado de teste | Sem correção de código; reteste com placa válida |
| Lista Respostas mostra `template.version` atual na coluna Template | UX menor | **PENDENTE** — preferível exibir `templateVersion.versionNumber` da submission |
| Nenhum bug bloqueante de restore/respostas | — | Nenhuma correção de código necessária |

---

## 7. Evidências

| Arquivo | Conteúdo |
|---------|----------|
| `.smoke-evidence/builder-e4/e4-builder-versoes-preview.png` | Builder + Versões v1–v4 + preview |
| `.smoke-evidence/builder-e4/e4-respostas-lead.png` | 2 submissões concluídas + Lead |
| `.smoke-evidence/builder-e4/e4-formulario-publico.png` | Formulário público aberto (pós-restore) |

IDs de referência:

- Template: `cmwqp4ow5000zkw8wz88lter6`
- Submission v1: `cmwqp4pnk001fkw8wp2o9v99a` → versão **1**
- Submission v4: `cmwqp566u002akw8wbt2rdn9b` → versão **4**

---

## 8. Pendências próxima sprint

1. CTA no Builder para “disponibilizar formulário” (criar submission + share) sem passar pelo Lead — se produto exigir.
2. Coluna Respostas: versão da **submission**, não só versão atual do template.
3. Ordenação de cards de template (contrato ausente).
4. Unificar ou clarificar UX Publicar status vs Publicar snapshot.
5. Suite E2E automatizada (Playwright) cobrindo o script desta homologação.

---

## 9. Veredito

| Área | Status |
|------|--------|
| Cenário principal ponta a ponta | **OK** |
| Versionamento + restore | **OK** |
| Envio de resposta após restore | **OK** |
| Recuperação/preservação de respostas antigas | **OK** |
| Módulo homologado para o escopo E4 | **SIM** (com pendências de produto listadas, sem bloqueio do critério de envio/recuperação pós-restore) |

**Confirmação:** sem push, merge ou deploy; template exclusivo de teste; respostas/templates de produção não alterados deliberadamente além do ambiente local de homologação.
