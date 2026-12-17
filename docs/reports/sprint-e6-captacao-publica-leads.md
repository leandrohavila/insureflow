# Sprint E6 — Captação pública e conversão automática de Leads

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Template:** `TESTE E2E INSUREFLOW` (`cmwqp4ow5000zkw8wz88lter6`)  
**Ambiente:** local `:3000` + API `:4000`  
**Push / merge / deploy:** não realizados

---

## 1. Diagnóstico da arquitetura

### Fluxo E1–E5 preservado

```
Publicar (status=active)
  → Share (submission + token)  [E5: com ou sem Lead]
  → GET/PATCH/POST /public/questionnaires/:token
  → complete → status completed (lock de answers/leadId)
```

### Gap E5 → E6

No E5, submission anônima completava **sem** Lead; após `completed`, `leadId` ficava bloqueado.  
**E6 resolve no próprio `completePublicQuestionnaire`**, vinculando Lead **no mesmo update** que conclui (antes do lock).

### Contratos utilizados (sem inventar endpoints)

| Uso | Contrato |
|-----|----------|
| Formulário público | `GET/PATCH/POST /api/v1/public/questionnaires/:token[/complete]` — body continua `{ answers }` |
| Criar Lead | `LeadsService.createLead` |
| Duplicidade | `LeadsService.findDuplicates` (documento) + match interno e-mail/telefone |
| Pipeline | `LeadsService.convertLead` (estágio default `novo`) |
| Origem | `submission.origin` ∈ `QUESTIONNAIRE_ORIGINS` → `Lead.source` |
| Share anônimo | `POST submissions` sem `leadId` + `POST .../shares` (E5) |

Nenhum endpoint HTTP novo. Nenhuma alteração em snapshots/respostas históricas.

---

## 2. Regras de identificação de Leads

1. Se a submission já tem `leadId` → mantém (fluxo com Lead prévio intacto).
2. Extrai identidade das respostas (`full_name`/`cpf`/`email`/`phone` ou label/type/mask).
3. **Documento (CPF/CNPJ):** `findDuplicates` — reutiliza o mais recente; **não sobrescreve** campos.
4. Sem documento: match por e-mail (case-insensitive) ou telefone (contém dígitos).
5. Sem match: `createLead` com `source` mapeado da origem, responsável = criador do share, BU da submission/template/membership do corretor.
6. Lead **novo** sem deal → `convertLead` (estágio `novo`) para aparecer no Pipeline.
7. Lead **já existente** com deal → só vincula submission; não reconverte.
8. Reenvio do mesmo token → `409 Conflict` (já existente).

### Mapa origem → `Lead.source`

| Origin (submission) | Lead.source |
|---------------------|-------------|
| SITE | site |
| INSTAGRAM | instagram |
| WHATSAPP | whatsapp |
| INTERNAL | link_direto |
| PHONE | telefone |
| INDICATION | indicacao |

Facebook/Campanhas: cabem em `Lead.source` (texto livre) sem novo enum; UI do Builder lista as origens do contrato atual.

---

## 3. Arquivos modificados / criados

| Arquivo | Papel |
|---------|-------|
| `apps/api/.../public-lead-capture.util.ts` | Extração de identidade + mapa de origem |
| `apps/api/.../public-lead-capture.util.spec.ts` | Unit |
| `apps/api/.../questionnaires.service.ts` | Bind/create Lead + convert no complete público |
| `apps/api/.../public-questionnaire.service.spec.ts` | E6 create / duplicate / reenvio |
| `apps/web/.../builder-share.dialog.tsx` | Seletor de origem + texto Sem Lead |
| `apps/web/.../builder-share.util.ts` | Status `implemented_on_complete` |
| `apps/web/.../public-questionnaire-form.tsx` | Confirmação amigável pós-envio |

---

## 4. Testes executados

| Suite | Resultado |
|-------|-----------|
| `public-lead-capture.util.spec.ts` | **passed** |
| `public-questionnaire.service.spec.ts` (incl. E6 create/match + token inválido + reenvio) | **12 passed** |
| `questionnaires.service.spec.ts` + permissions (E5 regressão) | **24 passed** |
| `builder-share.util.spec.ts` | **5 passed** |
| Smoke API: Lead novo + origin INSTAGRAM + convert + deal stage `novo` | **OK** |
| Smoke API: CPF duplicado reutiliza Lead sem sobrescrever | **OK** |
| Smoke API: reenvio → 409; token inválido → 404 | **OK** |
| Smoke UI: confirmação pública + Lead em lista + negócio no Kanban | **OK** |

Homologação API (exemplo):

```json
{
  "name": "E6 Pipe 75438784",
  "source": "instagram",
  "status": "converted",
  "deal": { "title": "Lead: E6 Pipe 75438784", "stage": "novo" },
  "submission": { "origin": "INSTAGRAM", "templateVersionId": "cmwqp559c0026kw8w8lt1notg" },
  "repeatStatus": 409
}
```

---

## 5. Evidências visuais

| # | Evidência | Arquivo |
|---|-----------|---------|
| 1 | Confirmação pública sem login | `.smoke-evidence/builder-e6/e6-public-confirmation.png` |
| 2 | Lead na lista (origem instagram, Convertido) | `.smoke-evidence/builder-e6/e6-lead-list.png` |
| 3 | Negócio no Pipeline (coluna Novo Lead) | `.smoke-evidence/builder-e6/e6-pipeline-deal.png` |

---

## 6. Checklist dos requisitos

1. Captação Lead novo — **OK**  
2. Interessado já cadastrado (match documento) — **OK**  
3. Duplicidade — **OK** (`findDuplicates` + e-mail/telefone)  
4. Envio repetido — **OK** (409)  
5. Campos obrigatórios — **OK** (validação pública existente)  
6. Versão restaurada — **OK** (complete usa `templateVersionId` pinned; homologação na v restaurada E4)  
7. Vínculo Lead ↔ submission — **OK**  
8. Lead no Pipeline — **OK** (convert → estágio `novo`)  
9. Origem registrada — **OK**  
10. Multi-tenant — **OK** (token hash + tenant na share; match Lead só no tenant)  
11. Público sem auth — **OK**  
12. Token inválido — **OK** (404)

---

## 7. Pendências

- Rota legacy `/pipeline` apresentou erro de servidor no smoke; o Pipeline operacional é `/crm/negocios` (onde o negócio E6 aparece).
- Facebook / Campanhas como opções de UI dedicadas ainda não estão no enum `QUESTIONNAIRE_ORIGINS` — podem ser gravadas em `Lead.source` livre quando o produto expandir o enum.
- Match por telefone é heurístico (`contains` nos últimos dígitos); documento continua sendo o contrato oficial de duplicates.
- Templates sem campos de identidade (nome/CPF/e-mail/telefone) completam sem criar Lead (`mode: skipped`).

---

## 8. Conclusão

O interessado preenche o formulário público **sem cadastro prévio**; no envio o sistema cria ou identifica o Lead, vincula a submission (preservando `templateVersionId`), registra a origem e coloca o Lead novo no Pipeline comercial no estágio inicial `novo`. O compartilhamento com Lead existente (E5) permanece intacto.
