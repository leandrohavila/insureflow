# Sprint E12.7 — Auditoria integrada de UX (parcial: Dashboard + Leads)

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch:** `feature/crm-ux-integracao-consolidada`  
**Data:** 2026-11-30  
**Modo:** **somente auditoria** — nenhuma correção, CSS, contrato ou endpoint alterado nesta etapa.  
**Push / merge / deploy:** não realizados

**Escopo desta entrega:** módulos **A. Dashboard** e **B. Leads** (mensagem de escopo truncada após “consultar questionários”). Demais módulos do CRM (Pipeline, Agenda, Questionários hub, etc.) ficam **pendentes** até autorização/continuação do briefing.

---

## 1. Veredito

| Módulo | Maturidade vs E12.2 | Veredito |
|--------|---------------------|----------|
| **Dashboard (`/`)** | Parcial — marca Ávila presente, mas stack própria (`dashboard-*`, HEX `#e4ddd2`, hovers `white/[0.0x]`) | **Inconsistente** com shell comercial E12.2; denso; hierarquia fraca no 1º viewport |
| **Leads (`/leads`)** | Alta — E12.3 + E12.6 (StatusPill, commercial shell, menu agrupado, CTAs questionário) | **Alinhado** ao DS; residual de densidade (métricas + filtros antes da lista) e sheet legado |

Nenhuma falha P0 de contrato/segurança encontrada no escopo A/B. Prioridade é **coerência visual/operacional**, não bug bloqueante.

---

## 2. Método

1. Leitura de E12.1–E12.6 e código (`dashboard-home`, KPI tiles, `leads-page`, menu, sheet, painel questionários).  
2. Homologação visual local (API :4000 + web :3000): 1366 e 390px.  
3. Evidências em `.smoke-evidence/crm-e12/e12-7/`.

---

## 3. Achados — A. Dashboard

### O que já funciona
- Rota principal `/` = `DashboardHome`; CTAs de captura (Lead Seguro / Imobiliário / Negócio).
- Agrupamento por seções: Leads → Clientes/negócios → Operação do dia → Pipeline/receita → Pipeline hero → Funil → analytics → Agenda → Cotações.
- Loading com “—” / “Carregando…”.
- Em 390px, métricas empilham em coluna legível.

### Problemas priorizados

| ID | Sev | Área | Observação | Direção de correção (não implementar agora) |
|----|-----|------|------------|---------------------------------------------|
| D-01 | **P1** | Tokens / DS | Bordas HEX `#e4ddd2` e tiles ivory locais em `dashboard-home`, `dashboard-primary-indicators`, `dashboard-kpi-tile` — paralelo a `--commercial-border` / `--crm-surface-*` | Migrar para tokens E12.2 / commercial shell |
| D-02 | **P1** | Tokens legado dark | `dashboard-utils`: `hover:border-white/[0.12]`, `hover:bg-white/[0.03]`; `commercial-dashboard-workspace`: `border-white/[0.08]` | Remover hovers “glass dark”; alinhar ao light CRM |
| D-03 | **P1** | Hierarquia 1º viewport | Quase só grade de KPI cells; Pipeline hero / Prioridades / Funil ficam abaixo da dobra | Reduzir KPIs “acima da dobra” (ex.: 4–6 operacionais) + destaque a atrasados/prioridades |
| D-04 | **P1** | Legibilidade operacional | “Atividades atrasadas” 41 em vermelho compete com dezenas de células neutras; Pipeline Seguros/Imob. **0** com 31 negócios — risco de leitura errada | Priorizar alerta; revisar definição/labels dos KPIs de pipeline de lead vs deal |
| D-05 | **P2** | Funil | Barras com % relativos (ex.: Clientes 100%, Leads 72%) podem ser lidos como taxa de conversão | Clarificar semântica (% do máximo da série) ou funil de conversão real |
| D-06 | **P2** | Empty / placeholder | Muitos “—” (sinistros, renovação, comissão, aniversariantes) sem empty state explicativo | Empty copy ou ocultar métricas sem fonte |
| D-07 | **P2** | Links | Vários “Ver →” genéricos (acessibilidade / intenção) | Labels específicas (“Ver cotações”, etc.) |
| D-08 | **P2** | Gráficos / HEX | Funil e stage bar com paleta HEX navy/gold hardcoded (`dashboard-commercial-funnel`, `dashboard-pipeline-stage-bar`) | Mapear para `--avila-navy-*` / `--crm-tone-*` |
| D-09 | **P3** | Multi-dashboard | `/crm/dashboard-comercial` e irmãos ainda com chrome distinto do home | Unificar chrome na mesma onda de DS |
| D-10 | **P3** | GlassCard | Componente motion/glass ainda no ecossistema dashboard | Avaliar deprecação vs comercial card |

### Responsividade Dashboard
- **1366:** grades amplas; boa legibilidade de números; scroll longo.  
- **390:** CTAs no header apertados; métricas 1 coluna OK; conteúdo abaixo da dobra exige scroll significativo.

---

## 4. Achados — B. Leads

### O que já funciona (E12.3 / E12.6)
- Indicadores `LeadCaptureMetricsGrid` com tokens comerciais + click-to-filter.
- Filtros em `crmFilterCardClass`; StatusPill na tabela.
- Desktop: WhatsApp + Abrir + menu; mobile: `LeadListMobile` com cards e mesmas ações.
- Menu E12.6: grupos **Comercial / Questionários / Cadastro**, largura mínima, labels em uma linha.
- Sheet: bloco **Próxima ação comercial**; aba/seção Questionários com **Preencher internamente** + **Compartilhar link** (E11).
- Consultar respostas aparece quando há submission (CTA condicional — correto).

### Problemas priorizados

| ID | Sev | Área | Observação | Direção de correção |
|----|-----|------|------------|---------------------|
| L-01 | **P1** | Densidade 1º viewport | 6 métricas + 7 filtros empurram a lista para baixo (desktop e mobile) | Colapsar filtros / métricas secundárias; default focado em “trabalhar fila” |
| L-02 | **P1** | Ordenação operacional | Default “Mais recentes” surfaceia muitos **Convertido** no topo; leads Novo/Contatado ficam abaixo | Default por prioridade operacional (novos / sem próxima ação) ou filtro rápido “Ativos” |
| L-03 | **P2** | HEX residual | Ainda há `#D6CFC4` / `#F6F1E8` / `#10294B` em pontos da listagem (`leads-page`) | Substituir por `--commercial-*` / `--avila-*` |
| L-04 | **P2** | Sheet legado | Default ainda sheet legado (`?sheet=v2` opt-in) — pendência E12.3 P1 | Plano de rollout V2 sem regressão E10 |
| L-05 | **P2** | Sheet densidade | Muitas seções + footer sticky + barras de ação; aba Questionários exige scroll | Hierarquia: CTAs questionário mais altos / menos ruído no Cadastro |
| L-06 | **P2** | Mobile cards | Ações Negócio / WhatsApp / olho / ⋯ densas; WhatsApp desabilitado sem affordance clara de “sem telefone” | Tooltip/hint; ordenar CTAs por frequência |
| L-07 | **P3** | Métrica “Sem contato” | Card existe; mapping de status no click parcial vs demais chips | Validar paridade click-to-filter |
| L-08 | **P3** | Dualidade capture metrics | Dashboard usa métricas de captura; Leads usa strip operacional — números diferentes (37 vs chips 10/3/22) | Documentar diferença de semântica na UI (global vs fila) |

### Questionários no Lead (checklist pedido)
| Fluxo | Estado |
|-------|--------|
| Preencher internamente | Presente (painel + menu) |
| Compartilhar link (E11) | Presente (painel + menu) |
| Consultar respostas | Presente quando há submission; vazio: “Nenhuma resposta associada…” |
| Confusão com form público | Wizard interno com banner “Preenchimento interno · Corretor” (E12.6) — OK |

---

## 5. Matriz de priorização (próximas implementações)

Ordem sugerida **após** autorização de correção (fora desta etapa):

1. **P1 Dashboard DS + hierarquia** (D-01…D-04) — maior gap de consistência CRM  
2. **P1 Leads densidade / fila** (L-01, L-02) — impacto diário do comercial  
3. **P2** Funil/labels, empties, HEX residual Leads, sheet V2  
4. **Continuar auditoria** Pipeline, Agenda, Questionários hub, Cotações, etc.

---

## 6. Evidências

`.smoke-evidence/crm-e12/e12-7/`

| Arquivo | Conteúdo |
|---------|----------|
| `e12-7-dashboard-1366.png` | Dashboard KPI board desktop |
| `e12-7-dashboard-below-fold-1366.png` | Funil + analytics |
| `e12-7-dashboard-390.png` | Dashboard mobile |
| `e12-7-leads-1366.png` | Leads métricas + tabela |
| `e12-7-leads-390.png` | Leads filtros mobile |
| `e12-7-leads-390-cards.png` | Cards mobile |
| `e12-7-lead-detail-sheet-1366.png` | Sheet detalhe |
| `e12-7-lead-questionarios-tab-1366.png` | Preencher / Compartilhar |

---

## 7. Fora de escopo nesta mensagem

Prompt truncado. **Não auditados ainda** nesta entrega: Pipeline/Negócios, Agenda, Reativações, Clientes/Customer 360, hub Questionários/Respostas (além do já coberto em E12.6), Cotações/Propostas/Apólices, Imobiliário, Automação, Configurações.

---

## 8. Próximo passo

Aguardando:
1. Continuação do briefing E12.7 (módulos C…), **ou**  
2. Autorização para **onda de correção** priorizando P1 Dashboard + P1 Leads (sem misturar com novos contratos).
