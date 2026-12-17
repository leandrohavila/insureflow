# Sprint E11 — Compartilhamento inteligente de questionários

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch:** `feature/crm-ux-integracao-consolidada`  
**Data:** 2026-11-29  
**Evidências:** `.smoke-evidence/crm-e11/`  
**Push / merge / deploy:** não realizados

**Veredito:** Builder e Leads passam a usar o **mesmo diálogo inteligente**, com seletor de templates ativos/publicados, versão publicada, origem, validade, cópia de link e WhatsApp. Contratos E5/E6 preservados (submission → share → token público).

---

## 1. Diagnóstico inicial

| Ponto | Antes (E5/E6) | Gap E11 |
|-------|---------------|---------|
| Builder share | Template fixo do workspace selecionado | Sem seletor explícito de questionário |
| Leads | Só “Preencher questionário” (wizard interno) | Sem ação de compartilhar link público |
| Diálogo | Dois fluxos paralelos (`builder-share-dialog` + share por submission) | Faltava componente compartilhado por contexto |
| Contratos | `POST submissions` + `POST .../shares` | Suficientes — sem endpoint novo |

---

## 2. Arquivos alterados / criados

| Arquivo | Ação |
|---------|------|
| `apps/web/components/questionnaires/intelligent-questionnaire-share-dialog.tsx` | **Criado** — diálogo único (Builder + Leads) |
| `apps/web/lib/questionnaires/intelligent-share.util.ts` | **Criado** — filtro de ativos, produto, versão |
| `apps/web/lib/questionnaires/intelligent-share.util.spec.ts` | **Criado** — vitest |
| `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx` | Wrapper fino → diálogo inteligente |
| `apps/web/components/leads/leads-page.tsx` | Ação “Compartilhar questionário” + diálogo |

Contratos API: **nenhuma alteração**.

---

## 3. Comportamento

### Builder (`context=builder`)
1. Seletor de templates `status=active` (nome · produto · versão).
2. Pré-seleciona o template do workspace, se houver.
3. Modos: Lead existente / Cadastrar Lead / Sem Lead.
4. Origem + validade → Gerar link → Copiar / WhatsApp.

### Leads (`context=leads`)
1. Ação em **Mais ações** → “Compartilhar questionário”.
2. Lead travado (não pede dados de novo).
3. Usuário escolhe o questionário publicado e vê a versão.
4. Origem (default WhatsApp) + validade → link individual.

### Rastreabilidade (contratos E5/E6)
- `submission.leadId` = Lead correto (ou ausente no anônimo).
- `share` ligado à submission.
- `templateVersionId` pinado na criação da submission.
- `origin` gravado na submission.
- Token público sem PII no path.
- Isolamento: auth Bearer + tenant (401 em token inválido).

---

## 4. Testes executados

| Suite / cenário | Resultado |
|-----------------|-----------|
| vitest `intelligent-share.util.spec.ts` | **5 passed** |
| vitest `builder-share.util.spec.ts` | **5 passed** |
| API: share Lead A + template E2E | OK · `templateVersionId` preservado |
| API: share Lead B + template Auto | OK · leads distintos |
| API: share sem Lead | OK |
| API: origin WHATSAPP | OK |
| API: token inválido → 401 | OK |
| UI Builder: seletor + modos Lead | OK |
| UI Leads: ação + Lead travado + link + Copiar/WhatsApp | OK |

---

## 5. Evidências visuais

| Arquivo | Conteúdo |
|---------|----------|
| `e11-builder-share-dialog.png` | Builder · seletor · Lead existente / Cadastrar / Sem Lead |
| `e11-leads-share-dialog.png` | Leads · Lead selecionado · origem/validade |
| `e11-leads-share-link-generated.png` | Link gerado · Copiar · WhatsApp · submission id |

---

## 6. Checklist dos requisitos

1. Builder com Lead existente — **OK**  
2. Builder sem Lead — **OK** (modo Sem Lead + E6 complete)  
3. Compartilhar pela tela de Leads — **OK**  
4. Lead correto no fluxo — **OK** (banner + `leadId` na submission)  
5. Envio público atualiza CRM — **OK** (contrato E6 preservado)  
6. Dois Leads diferentes — **OK** (API smoke)  
7. Dois questionários diferentes — **OK** (API smoke)  
8. Versão publicada — **OK** (UI `v4` + `templateVersionId`)  
9. WhatsApp e cópia do link — **OK**  
10. Isolamento multi-tenant — **OK** (401; contratos tenant existentes)

---

## 7. Pendências

| # | Severidade | Descrição |
|---|------------|-----------|
| P1 | Baixa | Histórico longo de shares do Lead no diálogo (hoje: sucesso da geração + submission id; histórico completo permanece no painel de submission) |
| P2 | Info | Hydration warning DevTools em sidebar/filtros — não bloqueia o fluxo |
| P3 | Info | `/questionarios` root ainda placeholder (E10); builder em `/questionarios/templates` |

---

## 8. Conclusão

O compartilhamento de questionários ficou **centralizado e padronizado** entre Builder e CRM Leads, sem inventar endpoints e sem alterar respostas/shares históricos. Pronto para uso local; sem push/merge/deploy nesta sprint.
