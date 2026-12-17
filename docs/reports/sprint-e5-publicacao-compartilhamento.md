# Sprint E5 — Publicação e compartilhamento de questionários

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Template:** `TESTE E2E INSUREFLOW`  
**Lead:** Demonstração E5  
**Ambiente:** local `:3000` + API `:4000`  
**Push / merge / deploy:** não realizados

---

## 1. Auditoria (contratos existentes)

| Regra | Contrato | Conclusão |
|-------|----------|-----------|
| Publicar | `PATCH` template `{ status: "active" }` | Preservado (não confundir com snapshot `POST .../versions`) |
| Share | `POST submissions` → `POST .../shares` → `/questionario/:token` | Sem endpoint novo |
| Lead opcional | Admin (`canViewAllBusinessUnits`) pode criar submission sem `leadId`; ator restrito exige lead/cliente/negócio | Documentado + coberto por teste |
| Lead após complete | Submission concluída bloqueia mudança de `leadId` (`ConflictException`) | **not_implemented** — sem inventar contrato |
| Snapshots / respostas históricas | Restore/revise já existentes; share não altera answers/definition | Preservado |

**Mitigação do cenário sem Lead prévio:** cadastrar Lead **antes** do share (modo “Cadastrar Lead” + API de duplicates) ou usar Lead existente. Link anônimo (admin) gera submission/share, mas não permite vincular Lead depois do envio público.

---

## 2. Implementação

| Item | Entrega |
|------|---------|
| CTA Compartilhar no Builder | `builder-header.tsx` — habilitado só com `status === active` |
| Abrir após publicar | `handlePublish` → `onSuccess` abre diálogo |
| Diálogo Builder | `builder-share-dialog.tsx` — Lead existente / Cadastrar Lead / Sem Lead |
| Utilitários | `builder-share.util.ts` — URL pública, WhatsApp `wa.me`, limitação anônima |
| Copiar link + WhatsApp | No Builder e em `questionnaire-share-dialog.tsx` |
| Vínculo submission ↔ templateVersionId ↔ Lead | Via `createSubmission` existente (versão publicada + `leadId`) |

Arquivos principais:

- `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx`
- `apps/web/components/questionnaires/questionnaire-builder/builder-header.tsx`
- `apps/web/components/questionnaires/questionnaire-templates-page.tsx`
- `apps/web/lib/questionnaires/builder-share.util.ts`
- `apps/web/components/questionnaires/questionnaire-share-dialog.tsx`

---

## 3. Testes automatizados

| Suite | Resultado |
|-------|-----------|
| `apps/web` vitest `builder-share.util.spec.ts` | **5 passed** |
| `apps/api` jest `questionnaires-permissions.spec.ts` | **passed** (`createSubmission`/`createShare` exigem `questionnaires:manage`) |
| `apps/api` jest `questionnaires.service.spec.ts` | **passed** (inclui E5: restrito sem lead; admin anônimo + share; completed não vincula lead; multi-tenant já existente) |

Comandos:

```text
npx vitest run lib/questionnaires/builder-share.util.spec.ts   # WEB_VITEST_EXIT=0
npx jest src/modules/questionnaires/questionnaires.service.spec.ts \
         src/modules/questionnaires/questionnaires-permissions.spec.ts --watchman=false
# API_JEST_EXIT=0 — 24 tests
```

---

## 4. Homologação visual (Browser)

| # | Cenário | Resultado | Evidência |
|---|---------|-----------|-----------|
| 1 | CTA Compartilhar em template Ativo | OK | `.smoke-evidence/builder-e5/e5-builder-share-cta.png` |
| 2 | Diálogo + Lead existente (Demonstração E5) | OK | `e5-share-dialog-lead.png` |
| 3 | Gerar link + Copiar + WhatsApp | OK | `e5-share-link-whatsapp.png` |
| 4 | Modo Sem Lead (limitação contratual) | OK (documentado) | `e5-share-anonymous-limitation.png` |
| 5 | Formulário público do token gerado | OK | `e5-public-form-from-share.png` |

Link gerado na homologação (local):  
`http://localhost:3000/questionario/QTAFcss9iHvdxlqyqxTxHNual-v6uLZrORMLmXBhrvQ`

---

## 5. Checklist dos requisitos

1. Publicação `status: active` — **OK**  
2. Ação clara Compartilhar pós-publicar — **OK**  
3. Selecionar Lead existente — **OK**  
4. Submission + share pelos contratos existentes — **OK**  
5. Exibir link público — **OK**  
6. Copiar link — **OK**  
7. Preparar WhatsApp (`wa.me`) — **OK**  
8. Investigar link sem Lead — **OK** (admin permitido; pós-complete não)  
9. Cadastrar interessado sem duplicar — **OK** (antes do share + duplicates); pós-envio **não** (contrato)  
10. Vínculo submission / templateVersionId / Lead — **OK**  
11. Não alterar respostas/snapshots históricos — **OK**  
12. Testes permissões / multi-tenant / envio — **OK** (unit + smoke UI)  
13. Não inventar endpoints — **OK**  
14. Sem push/merge/deploy — **OK**

---

## 6. Pendência de produto (explícita)

`LEAD_AFTER_PUBLIC_COMPLETE_STATUS = "not_implemented"`  

Para permitir identificar/cadastrar Lead **após** o complete público sem duplicar, seria necessário novo contrato (ex.: endpoint de binding pré-complete ou criação de Lead no fluxo público). Fora do escopo E5.
