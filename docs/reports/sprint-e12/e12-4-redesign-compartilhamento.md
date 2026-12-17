# Sprint E12.4 — Redesign do compartilhamento de questionários

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Data:** 2026-11-29  
**Pré-requisito:** E12.2 (tokens / Dialog size / forms) + E11 (share inteligente)  
**Push / merge / deploy:** não realizados

**Veredito:** o diálogo `IntelligentQuestionnaireShareDialog` passou a usar `Dialog size="lg"`, etapas numeradas com shell comercial E12.2, footer sticky e fluxo mobile-first. Contratos E5/E6/E11 (submission → share → token), permissões e regras comerciais permanecem intactos. Compartilhamento preservado em **Leads** (Lead travado) e **Builder** (Lead existente / Cadastrar / Sem Lead).

---

## 1. Implementação

### Layout
- `DialogContent size="lg"` + canvas Ávila (`--avila-ivory` / `--commercial-*`).
- Hierarquia em 4 etapas fixas: Lead → Questionário → Configurações → Link gerado.
- `SectionCard` com badge numérico e tokens comerciais.
- Corpo com scroll único; header e footer sticky (`max-h` em `dvh`).
- Botões `min-h-10`, full-width no mobile (`flex-col-reverse` no footer).

### Seleção do questionário
- Lista somente templates **ativos e publicados** (`filterShareableTemplates` + `status: active`).
- Opção exibe **nome · produto · versão**.
- Card de confirmação com nome, produto e **Versão publicada vN**.
- Sem seleção silenciosa incorreta: pré-seleção do Builder só se elegível; auto-select apenas se houver 1 opção; limpa seleção inválida.

### Lead
- **Leads:** Lead travado em banner de sucesso (nome, telefone, e-mail).
- **Builder:** modos `Lead existente` · `Cadastrar Lead` · `Sem Lead` preservados.

### Configurações
- Origem da captação + validade (7/14/30) com `formSelectClassName`.
- Resumo textual antes de gerar: origem · validade · template/versão.

### Link gerado
- Confirmação “Link gerado com sucesso”.
- Identifica questionário, versão publicada e Lead (ou “Sem Lead prévio”).
- Copiar link (Clipboard API + fallback `execCommand`) com feedback **Copiado**.
- WhatsApp via `buildQuestionnaireWhatsAppHref` + `window.open`.

---

## 2. Arquivos

| Arquivo | Ação |
|---------|------|
| `apps/web/components/questionnaires/intelligent-questionnaire-share-dialog.tsx` | Redesign completo do diálogo (layout, etapas, DS, copy fallback) |
| `apps/web/components/questionnaires/questionnaire-builder/builder-share-dialog.tsx` | Inalterado (wrapper E11) |
| `apps/web/components/leads/leads-page.tsx` | Inalterado (entrada Leads) |

API / ACL / permissões / endpoints: **inalterados**.

---

## 3. Testes

| Suite | Resultado |
|-------|-----------|
| `intelligent-share.util.spec.ts` | **5 passed** (`npx vitest run` em `apps/web`) |

### Homologação manual

| Cenário | Resultado |
|---------|-----------|
| Leads — Lead travado Homolog Prox7 194925 | OK — etapa 1 com identificação |
| Template Seguro Auto — Cotação · Automóvel · **v4** | OK — versão publicada exibida |
| Gerar link (origem WhatsApp, 14 dias) | OK — token público + submission |
| Copiar link | Fallback visível em automação (Clipboard restrito); fallback `execCommand` adicionado |
| WhatsApp | OK — `https://wa.me/5511977772026?text=…` com URL do questionário |
| Builder — modos Lead existente / Cadastrar / Sem Lead | OK |
| Builder — Sem Lead + TESTE E2E v4 | OK — “Sem Lead prévio” no resultado |
| Desktop 1366 / Tablet 768 / Mobile 390 | OK — sem scroll horizontal no dialog |

---

## 4. Evidências

`.smoke-evidence/crm-e12/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-4-after-share-dialog-1366.png` | Leads — dialog aberto (pré-geração) |
| `e12-4-after-share-link-1366.png` | Leads — link gerado desktop |
| `e12-4-after-share-link-768.png` | Tablet 768 |
| `e12-4-after-share-link-390.png` | Mobile 390 (topo) |
| `e12-4-after-share-link-390-result.png` | Mobile 390 (etapa link + ações) |
| `e12-4-after-builder-share-modes.png` | Builder — modos Lead + Sem Lead |
| `e12-4-after-builder-sem-lead-link.png` | Builder — link gerado sem Lead |

---

## 5. Preservações / não-objetivos

- Contratos E5/E6/E11 (create submission → create share → public URL).
- Sem novos endpoints.
- Sem alteração de permissões ou regras comerciais.
- Worktrees irmãs não tocadas.
- Sem push / merge / deploy.

---

## 6. Pendências

| # | Item | Nota |
|---|------|------|
| P1 | Form público | **E12.5** |
| P2 | Relatório agregado sprint-e12 | após E12.5 |

---

## 7. Próximo passo

Aguardando autorização para **E12.5 — Redesign do formulário público**.
