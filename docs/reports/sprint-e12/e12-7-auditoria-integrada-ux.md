# Sprint E12.7 — Auditoria integrada de UX do CRM

**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch:** `feature/crm-ux-integracao-consolidada`  
**Data:** 2026-11-30  
**Modo:** **somente diagnóstico** — nenhum CSS, componente, contrato, endpoint ou regra de negócio foi alterado.  
**Push / merge / deploy:** não realizados

**Ambiente homologado:** web `localhost:3000` + API `localhost:4000` (dados locais de homologação).  
**Evidências:** `.smoke-evidence/crm-e12/e12-7/`

---

## 1. Resumo executivo

A experiência do CRM **não pode ser considerada visualmente consistente de ponta a ponta**. Há **dois polos**:

| Polo | Módulos | Característica |
|------|---------|----------------|
| **Comercial claro (E12.2+)** | Leads, Questionários (hub E12.6), Cotações, Propostas, Apólices, Renovações | Ivory/navy, `StatusPill`, shell comercial, split list+detalhe |
| **Legado / misto** | Dashboard home, Pipeline (chrome operacional), Agenda (lista sem calendário), Clientes, Customer 360 (ficha), Dashboard 360 (nav) | HEX paralelo, `glass` / `border-white/[0.0x]`, densidade alta, navegação ambígua |

**Operação diária:** os fluxos principais **existem e funcionam** no código/UI inspecionados (pipeline com cards e atrasos; cotações com “Melhor prêmio”; propostas com PDF; renovações com urgência; questionários com versionamento/share). O que impede “UX consistente” é sobretudo **adoção irregular do DS**, **densidade/hierarquia** e **gaps de navegação** (ex.: item de menu “Customer 360” ≠ ficha 360 do cliente).

**Confronto com E12.1–E12.6:** entregas de Leads/share/form público/central de questionários **confirmadas** na UI. Dívidas E12.1 (HEX, badges múltiplos, workspaces irmãos) **permanecem** fora desses núcleos. Pendência E12.3 (`?sheet=v2`) **ainda aberta**.

---

## 2. Matriz por módulo

### A. Dashboard (`/`)

| Critério | Avaliação |
|----------|-----------|
| DS E12.2 | **Parcial** — ivory/navy, mas tiles/bordas `#e4ddd2` e hovers dark em utils |
| Hierarquia | **Fraca** no 1º viewport (quase só KPIs) |
| Ações | CTAs de captura claros |
| Loading/empty | “—” / “Carregando…”; muitos placeholders sem copy |
| Responsividade | 1366 OK; 390 empilha, CTAs apertados |

**Positivos:** seções agrupadas; alerta de atrasadas em tom danger; Pipeline hero com valor real (R$ 343.000).  
**Problemas:** D-01…D-10 (ver §3).

### B. Leads (`/leads`)

| Critério | Avaliação |
|----------|-----------|
| DS E12.2 | **Alto** (E12.3/E12.6) |
| Hierarquia | Métricas + filtros competem com a fila |
| Ações | Menu agrupado; sheet com Preencher/Compartilhar |
| Responsividade | Cards mobile OK |

**Positivos:** StatusPill; commercial shell; questionários no Lead separados.  
**Problemas:** L-01…L-08 (densidade, ordenação default Convertido no topo, HEX residual, sheet legado).

### C. Pipeline (`/crm/negocios`)

| Critério | Avaliação |
|----------|-----------|
| DS | **Misto** — board útil; chrome/métricas não usam `commercialPageClass` |
| Kanban | **Real** — colunas Novo Lead→…, cards com valor, “Atrasada”, tags Seguro |
| Movimentação | DnD presente no código (`draggable-deal-card` / update pipeline) — não forçada em homologação |
| Responsividade | 1366: scroll horizontal entre colunas; 390: coluna única + toolbar densa |

**Positivos:** KPIs alinhados ao dashboard (31 / R$ 343k); vista Kanban/Lista; densidade Compacto/Confortável.  
**Problemas:** P-01…P-04.

### D. Agenda Comercial (`/crm/agenda`)

| Critério | Avaliação |
|----------|-----------|
| Calendário | **Ausente** — agenda operacional em **lista/tabela**, não grade mensal/semanal |
| DS | HEX `#D6CFC4` / `#10294B` em métricas; StatusPill em prioridade/status |
| Ações | Ligar, WhatsApp, agendar, follow-up — toolbar longa |
| Responsividade | Tabela com **scroll horizontal**; ação “Registrar res…” truncada |

**Positivos:** filtros Hoje/Atrasados + tipos; métricas (41 atrasadas) coerentes com dashboard.  
**Problemas:** A-01…A-04.

### E. Questionários

| Superfície | Estado real |
|------------|-------------|
| `/questionarios` | Redirect → templates (E12.6) |
| Templates/builder | Listagem, StatusPill, Publicado, versões, publicar, share |
| Respostas | Hub comercial com Lead/origem/versão |
| Interno / E11 / público | Confirmados em E12.4–E12.6; revalidado builder 768 |

**Positivos:** núcleo mais alinhado ao DS pós-E12.  
**Problemas:** Q-01…Q-03 (densidade builder; respostas mobile `hideOnMobile`; HEX residual em labels de status já melhoradas).

### F. Cotações (`/cotacoes`)

| Critério | Avaliação |
|----------|-----------|
| Listagem + detalhe | Split real com comparativos |
| Melhor opção | Badge **“Melhor prêmio”** (menor premium) — implementado |
| DS | Shell comercial + StatusPill; ainda muitos HEX `#10294B` / `#5C6578` |
| Mobile 390 | KPIs + filtros + tabela (COMPARATIVO/STATUS) legível |

**Problemas:** C-01…C-03.

### G. Propostas (`/propostas`)

| Critério | Avaliação |
|----------|-----------|
| Ciclo | Status Criada→…; histórico; **Gerar/Baixar PDF** reais na UI |
| DS | Mesmo padrão split comercial das cotações |
| Observação | Assinatura eletrônica marcada como etapa futura (copy honesta) |

**Problemas:** PR-01…PR-02 (crowding tabela; HEX).

### H. Apólices (`/apolices`)

| Critério | Avaliação |
|----------|-----------|
| Listagem | 15 registros; StatusPill; split detalhe |
| Integridade | Copy explícita: vínculo direto com proposta **fora do contrato API atual** |
| Ações | Editar; Nova apólice |

**Problemas:** AP-01…AP-02.

### I. Renovações (`/crm/renovacoes`; `/renovacoes` redireciona)

| Critério | Avaliação |
|----------|-----------|
| Urgência | Cards Na fila / Vencidas (9) / 30d; prazo colorido (“Vencida há Nd”) |
| Ações | Converter / Perdida no detalhe |
| DS | Shell comercial + HEX residual |

**Problemas:** R-01…R-02.

### J. Clientes e Customer 360

| Rota | O que é de fato |
|------|-----------------|
| `/clientes` | Cadastro/carteira (18) — `glass-panel`, `border-white/[0.05]` |
| Sidebar **Customer 360** | → `/crm/dashboard-360` (**Dashboard 360** executivo, não ficha) |
| `/crm/customer-360/[id]` | Ficha 360 real (timeline, leads, deals, apólices…) — **sem deep-link na listagem** |

**Problemas:** J-01 (P1 navegação), J-02…J-04.

---

## 3. Problemas priorizados

### P0 — Bloqueia operação essencial

**Nenhum P0 confirmado com evidência nesta auditoria.** Fluxos essenciais abrem e listam dados; não houve travamento de API mascarado nem tela placeholder no escopo A–J (exceto ausência de calendário visual, classificada como P1 de expectativa/produto).

### P1 — Alto impacto

| ID | Tela | Evidência | Impacto | Recomendação | Dependências |
|----|------|-----------|---------|--------------|--------------|
| J-01 | Nav “Customer 360” | `e12-7-dashboard360-nav-1366.png`; href `/crm/dashboard-360` | Corretor não chega à ficha 360; confunde dashboard com 360 | Renomear menu (“Dashboard 360”) + link “Abrir 360” em Clientes | Navegação + clientes |
| D-01/D-03 | Dashboard | `e12-7-dashboard-1366.png` | 1º viewport só KPIs; DS paralelo | Tokens comerciais + priorizar operação (atrasados) acima da dobra | E12.2 |
| L-01/L-02 | Leads | `e12-7-leads-1366.png` | Fila útil abaixo; Convertidos no topo | Colapsar filtros; default operacional | Preferências CRM |
| A-01 | Agenda | `e12-7-agenda-1366.png` | Sem calendário; expectativa do escopo E12.7 | Decidir: calendário real **ou** renomear “Fila de atividades” | Produto |
| A-02 | Agenda | mesma | Scroll H + “Registrar res…” truncado | Rebalancear colunas / ações overflow | DataTable |
| P-01 | Pipeline | `e12-7-pipeline-1366.png` / `390` | Kanban exige scroll H; mobile toolbar densa | Lista como default mobile; sticky stages | Pipeline board |
| C-01 | Cotações | `e12-7-cotacoes-1366.png` | Tabela de seguradoras com scroll H no painel | Compactar colunas; sticky melhor prêmio | quote-comparison-table |

### P2 — Moderado

| ID | Tela | Evidência | Impacto | Recomendação |
|----|------|-----------|---------|--------------|
| D-02/D-08 | Dashboard | código + below-fold | HEX funil/stages; hovers dark | Mapear `--avila-*` / `--crm-tone-*` |
| D-04/D-05 | Dashboard | KPIs pipeline 0 vs deals; funil % | Leitura enganosa | Labels/semântica |
| L-03/L-04 | Leads | código + E12.3 | HEX residual; sheet v2 opt-in | Tokens; plano V2 |
| Q-01 | Builder | `e12-7-questionarios-templates-768.png` | Toolbar densa; possível overlay “ações” | Hierarquia builder |
| Q-02 | Respostas mobile | E12.6 + hideOnMobile | Colunas ocultas | Cards mobile |
| C-02/PR-01/AP-01/R-01 | Cotação→Renovação | screenshots split | HEX `#10294B` / `#5C6578` / `#D6CFC4` | Unificar tokens |
| J-02 | Clientes | `e12-7-clientes-1366.png` + `glass-panel` | Visual legado dark-on-light | Migrar commercial shell |
| J-03 | Customer 360 ficha | `e12-7-customer360-detail-1366.png` + `border-white/*` | 12 abas; densidade | Tabs overflow + DS light |
| P-02 | Pipeline | deals-page sem commercial shell | Inconsistência vs Leads/Cotações | Adotar shell |
| AP-02 | Apólices | copy no detalhe | Gap contrato proposta↔apólice | Manter honestidade; roadmap API se necessário |

### P3 — Refino

| ID | Tema |
|----|------|
| D-06/D-07 | Empty “—”; links “Ver →” |
| L-05…L-08 | Densidade sheet; hint WhatsApp off; dualidade métricas |
| D-09/D-10 | Multi-dashboards; GlassCard |
| PR-02 | Assinatura eletrônica futura (já comunicada) |
| R-02 | Visual urgência vs StatusPill tones |

---

## 4. Auditoria do Design System

### Padronizado e reutilizado
- Tokens Ávila + `--commercial-*` (E12.2)
- `StatusPill`, `commercial-light-shell`, `CrmPageHeader`, `DataTable`
- Split list+detalhe em Cotações / Propostas / Apólices / Renovações
- Menu Lead agrupado; share E11; form público E12.5

### Inconsistente / estilos próprios
- Dashboard: `dashboard-tile`, HEX `#e4ddd2`, funil HEX
- Pipeline/Agenda: chrome operacional próprio
- Clientes: `glass-panel`, `border-white/[0.05]`
- Customer 360: **24** ocorrências `border-white/[0.0x]`
- Cotações→Renovações: HEX navy/muted em vez de só tokens

### Deveria ser compartilhado
- Metric strip comercial única (hoje: dashboard tiles vs commercialMetricCard vs agenda metric class)
- Filter chips padronizados (`CrmFilterChip` vs pills locais)
- Empty/loading/error unificados
- Padrão de link “Abrir 360 / Abrir negócio / Abrir lead”

---

## 5. Responsividade

| Módulo | 1366 | 768 | 390 |
|--------|------|-----|-----|
| Dashboard | OK; scroll longo | (parcial via 390) | CTAs apertados; KPIs 1 col |
| Leads | OK | — | Filtros densos; cards OK |
| Pipeline | Scroll H kanban | — | Toolbar + 1 coluna visível |
| Agenda | Scroll H tabela | — | Não capturado dedicado |
| Questionários | OK (E12.6) | Builder usável | Respostas: colunas ocultas |
| Cotações | Split OK; scroll H interno | — | KPIs+lista OK |
| Propostas/Apólices/Renovações | Split OK | — | Padrão similar a cotações (inferido) |
| Clientes / C360 | OK / abas densas | — | Risco de overflow de tabs |

**Achados transversais:** scroll horizontal em Agenda e Kanban; textos truncados em ações; sem evidência de diálogo fora da viewport nesta rodada.

---

## 6. Fluxos críticos

### Lead → Pipeline → Cotação → Proposta → Cliente → Apólice → Renovação

| Elo | Evidência de continuidade |
|-----|---------------------------|
| Lead → Negócio | Converter / Abrir negócio; pipeline com leads convertidos |
| Negócio → Cotação | Hub cotações com vínculo Lead/Negócio; stage “Cotação” no kanban |
| Cotação → Proposta | “Propostas vinculadas”; centro de propostas com PDF |
| Proposta → Cliente | Cliente listado; Customer 360 mostra estágio Fechamento / negócio ganho |
| Cliente → Apólice | Apólices com vínculo cliente; 360 lista apólices |
| Apólice → Renovação | Fila com Converter/Perdida; urgência |

**Fricção UX (não necessariamente bug de domínio):** descoberta do 360; apólice sem vínculo de proposta no contrato; densidade entre telas.

### Lead → Questionário → Respostas → Cotação

| Elo | Estado |
|-----|--------|
| Lead Preencher/Compartilhar | Confirmado no sheet |
| Respostas hub | Confirmado E12.6 + revalidação parcial |
| Resposta → Cotação | Continuidade comercial via Lead/Negócio (não há CTA “criar cotação” direto na resposta nesta auditoria) — **P2 de jornada** |

---

## 7. Roadmap recomendado (após autorização)

Etapas pequenas; **não iniciar sem OK explícito**.

| Etapa | Escopo | Aceite |
|-------|--------|--------|
| **E12.8a** | Navegação 360: renomear menu + CTA em Clientes | Menu não engana; 360 abrível em ≤2 cliques |
| **E12.8b** | Dashboard home → tokens + hierarquia operacional | Sem HEX `#e4ddd2` nos tiles; 1º viewport com atrasados/prioridades |
| **E12.8c** | Leads densidade + default de fila | Lista útil acima da dobra; default não prioriza Convertido |
| **E12.8d** | Agenda: calendário **ou** rebrand + tabela sem truncar ações | Sem scroll H em 1366; labels completas |
| **E12.8e** | Pipeline mobile/lista default + shell comercial | 390 sem toolbar excessiva; tokens alinhados |
| **E12.8f** | Wave HEX Cotação→Renovação | Zero HEX navy/muted hardcode nesses pages |
| **E12.8g** | Clientes + Customer 360 → commercial light | Remover glass/white borders; tabs overflow |
| **E12.8h** | Jornada Resposta→Cotação (só se produto aprovar) | CTA documentado sem inventar API |

---

## 8. Conclusão

A UX do CRM é **operacionalmente avançada em vários módulos comerciais**, com **ilhas bem resolvidas** (Leads pós-E12.3/6, Questionários, Cotações/Propostas/Apólices/Renovações).  
**Não** está pronta para ser declarada “consistente”:

1. DS ainda **bifurcado** (comercial claro vs legado glass/HEX).  
2. **Navegação Customer 360** enganosa (P1).  
3. **Densidade e hierarquia** no Dashboard, Leads e Agenda prejudicam a corretora no dia a dia.  
4. Agenda **não** entrega calendário visual (escopo vs implementação).

**Próximo passo:** aguardar autorização para **E12.8a** (navegação 360) ou para o pacote P1 completo — **sem correções nesta E12.7**.

---

## Anexo A — Contagem

| Prioridade | Qtde |
|------------|------|
| P0 | **0** |
| P1 | **7** (J-01, D-01/03, L-01/02, A-01, A-02, P-01, C-01) |
| P2 | **~18** (agrupados na §3) |
| P3 | **~10** |

## Anexo B — Módulos auditados

Todos do escopo A–J foram inspecionados em **código + UI local** (Desktop 1366; amostras 768/390).

## Anexo C — Evidências (principais)

| Arquivo |
|---------|
| `e12-7-dashboard-1366.png`, `e12-7-dashboard-below-fold-1366.png`, `e12-7-dashboard-390.png` |
| `e12-7-leads-1366.png`, `e12-7-leads-390.png`, `e12-7-leads-390-cards.png`, `e12-7-lead-detail-sheet-1366.png`, `e12-7-lead-questionarios-tab-1366.png` |
| `e12-7-pipeline-1366.png`, `e12-7-pipeline-390.png` |
| `e12-7-agenda-1366.png` |
| `e12-7-questionarios-templates-768.png` |
| `e12-7-cotacoes-1366.png`, `e12-7-cotacoes-390.png` |
| `e12-7-propostas-1366.png`, `e12-7-apolices-1366.png`, `e12-7-renovacoes-1366.png` |
| `e12-7-clientes-1366.png`, `e12-7-customer360-detail-1366.png`, `e12-7-dashboard360-nav-1366.png` |

## Anexo D — Relatório parcial anterior

`e12-7-auditoria-ux-integrada.md` (A+B) permanece como rascunho; **este documento** é a entrega oficial completa da E12.7.
