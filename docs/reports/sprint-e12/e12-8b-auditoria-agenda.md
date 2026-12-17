# E12.8b — Auditoria técnica e UX da Agenda

**Data:** 2026-12-16  
**Worktree:** `InsureFlow-wt-crm-ux`  
**Natureza:** diagnóstico. Nenhuma correção foi implementada.  
**Evidências:** `.smoke-evidence/crm-e12/e12-8b/`  
**Push / merge / deploy:** não realizados

A tela em produção é uma **fila operacional por janela de tempo**, não um calendário. O item do menu **Agenda Comercial** abre `/crm/agenda`.

---

## 1. Estado atual

A Agenda Comercial lista compromissos já existentes em cinco janelas: Hoje, Atrasados, Próximos 7 dias, Próximos 30 dias e Futuras (o que passa de 30 dias). Há filtros por tipo, indicadores no topo e criação rápida de atividade.

Na base local, em 16/12/2026, a sessão admin viu:

| Indicador | Valor |
|---|---|
| Atividades hoje | 0 |
| Atividades atrasadas | 40 |
| Follow-ups pendentes | 9 |
| Renovações próximas | 0 |
| Reativações hoje | 0 |
| Reativações atrasadas | 1 |

Hoje mostra o estado vazio, com o texto de que os indicadores olham a carteira inteira e a lista só o período escolhido, e o atalho **Ver atrasados**. Atrasados abre uma tabela. A URL permanece `/crm/agenda`: o chip não grava `?window=`. O link de notificações `/crm/agenda?window=overdue` só vale na entrada da página.

A superfície usa o claro comercial (paper, navy, borda `#D6CFC4`) em `.avila-agenda-surface`. Não há grade diária, semanal ou mensal, nem busca por texto, nem filtro de responsável na interface.

---

## 2. O que existe e o que não existe

### Implementado

- Leitura da fila unificada `GET /api/v1/commercial-agenda` (`crm:view`), com tenant e escopo de unidade de negócio.
- Cinco origens no serviço: atividade, follow-up de lead, renovação de apólice, reativação de lead perdido e SLA de negócio aberto.
- Janela e tipo na interface. A API também aceita `assignedUserId` e `limit` (padrão 100, máximo 200); a tela não envia responsável.
- Criação, para quem tem `crm:manage`, no drawer **Nova ligação** e equivalentes: tipo, assunto, descrição, vínculo obrigatório (Lead, Negócio, Cliente ou Apólice), quando ocorreu, próximo follow-up e resultado. O autor é o usuário logado. Não há campo de responsável.
- Em itens `activity:` e `follow_up:`: Concluir, Reagendar e Registrar resultado.
- Link **Abrir Lead** (`/leads?lead=`) e **Abrir Cliente** (`/clientes?customerId=`).
- Prioridade calculada: atrasado = alta, hoje = média, demais = baixa.
- Estados de carregamento, erro com nova tentativa, e vazio.
- Sino do topo com um item estático “Abrir atrasados na Agenda”. Não é uma caixa de lembretes.

### Ausente ou incompleto

- Visualização diária, semanal e mensal, e navegação por data.
- Lista de concluídos e ação de cancelar na Agenda. A API de atividades tem `pending | completed | cancelled` e `DELETE`, mas a Agenda não oferece cancelar nem editar o assunto de um item já criado.
- Concluir ou reagendar renovação, reativação e SLA. O parser da tela só aceita `activity:` e `follow_up:`.
- Busca textual e filtro por responsável na tela.
- Escolha de responsável na criação.
- Link para o negócio ou para o Customer 360. O cliente abre o cadastro `/clientes`.
- Paginação. O serviço corta em 100 depois de ler até 800 registros de cada origem.
- Lembrete agendado (e-mail, push ou job). O recálculo de lembrete do diálogo de Lead é outro fluxo.
- Sincronia da URL com o período escolhido.

### Placeholder ou legado, fora da rota atual

- `apps/web/components/crm/agenda-page.tsx` exporta `AgendaPage` e **não é importado** por nenhuma rota.
- `/crm/atividades` (`ActivitiesPage`) lista atividades com busca, em visual escuro, e **não está no menu**.
- O preview do Dashboard (`DashboardAgendaPreview`) lê só `GET /activities?status=pending`, não a agenda unificada. O “hoje” do dashboard e o “hoje” da Agenda podem divergir.

---

## 3. Rotas, componentes e endpoints

| Peça | Onde |
|---|---|
| Menu | `apps/web/lib/navigation.ts` — Agenda Comercial, `/crm/agenda`, permissão `crm:view` |
| Página | `apps/web/app/(dashboard)/crm/agenda/page.tsx` |
| Tela | `apps/web/components/crm/commercial-agenda-workspace.tsx` |
| Estilo | `apps/web/app/avila-brand.css` (`.avila-agenda-surface`) |
| Cliente HTTP | `apps/web/lib/data-access/modules/commercial-agenda/api.ts` |
| Proxy | `apps/web/app/api/commercial-agenda/route.ts` → `/api/v1/commercial-agenda` |
| API | `apps/api/src/modules/commercial-agenda/commercial-agenda.controller.ts` |
| Agregação | `commercial-agenda.service.ts` |
| Janela e prioridade | `commercial-agenda-window.util.ts`, `commercial-agenda-priority.util.ts` |
| Criação e conclusão de atividade | `POST/PATCH /api/v1/activities` (`crm:manage`), DTO em `activity.dto.ts` |
| Follow-up | `PATCH /api/v1/lead-follow-ups/:id` |
| Modelo | `Activity` (lead, deal, customer, policy, `performedBy`, `occurredAt`, `nextFollowUpAt`, status) e `LeadFollowUp` |

A data exibida usa o fuso do navegador (`toLocaleString`). A janela Hoje/Atrasados usa `setHours` no processo da API (fuso do servidor). O status de reativação usa início do dia em UTC (`startOfUtcDay`). Não há fuso por tenant.

Coleta: atividades não canceladas com `nextFollowUpAt` ou `occurredAt` pendente, de 90 dias atrás até 800 dias à frente; follow-ups `PENDING`; renovações que não estão `LOST` nem `RENEWED`; leads `lost` com reativação e `nextReactivationAt`; negócios `open` com SLA estourado.

---

## 4. Achados

### P1 — alto impacto operacional

1. **Não há calendário.** A Agenda não mostra dia, semana ou mês. O operador só escolhe uma janela relativa a “agora”.
2. **Ações fora da área visível.** A tabela tem `min-width: 64rem` e, medida em 1366 px, `scrollWidth` 1662 contra 1108 px úteis. Em 390 px, 1662 contra 388 px. Concluir, reagendar e abrir o vínculo ficam no scroll horizontal. Vários SLAs atrasados aparecem sem cliente, sem responsável e sem ação.
3. **Renovação, reativação e SLA não se concluem nem se reagendam nesta tela.** Só atividade e follow-up têm esses botões. Na lista de atrasados, a ação visível do cliente foi apenas **Abrir Cliente**.
4. **Dois “hojes”.** O card do Dashboard não usa a agenda unificada. Follow-up, renovação, reativação e SLA podem existir na Agenda e faltar no Dashboard, ou o inverso.
5. **Corte silencioso em 100 itens** e teto de 800 por origem, sem aviso.
6. **Fuso dividido.** Janela no fuso do servidor, rótulo no fuso do browser, reativação em UTC. Perto da meia-noite o mesmo compromisso pode ser “hoje” numa regra e “atrasado” na outra.

### P2 — UX e consistência

7. Sem busca e sem filtro de responsável, embora a API já filtre `assignedUserId`.
8. O período não entra na URL. Recarregar volta para Hoje, mesmo depois de Atrasados. A notificação com `?window=overdue` não acompanha os chips.
9. **Abrir Cliente** vai para `/clientes`, o cadastro, e não para `/crm/customer-360/[id]`. Não há atalho para o negócio (`dealId` já vem no payload).
10. Não há cancelar nem editar o compromisso na Agenda. O drawer cria; não reabre o item.
11. Em 390 px a primeira tela é tomada por ações rápidas, seis indicadores e os chips. A lista de 40 atrasados fica abaixo da dobra. O botão flutuante cobre **Visita** / **Tarefa**.
12. O sino não lista lembretes. É um atalho fixo para atrasados.
13. Legado: `AgendaPage` sem rota e `/crm/atividades` fora do menu, com outro visual.

### P3 — refinamento

14. O rótulo de prioridade baixa na tela é “Baixa”; o util da API diz “Normal”.
15. Os indicadores de hoje, atrasados, follow-ups e renovações não são links. Só os dois de reativação abrem `/crm/reativacoes`.
16. “Futuras” significa “depois de 30 dias”, não “tudo que ainda vai acontecer”. “Próximos 7 dias” inclui hoje.

Não há P0. A listagem exige sessão e `crm:view`; a escrita exige `crm:manage`; as consultas levam `tenantId` e o filtro de unidade. Não foi encontrado vazamento de tenant nesta leitura.

---

## 5. Evidências

`.smoke-evidence/crm-e12/e12-8b/`

| Arquivo | O que mostra |
|---|---|
| `agenda-1366.png` | Hoje vazio, 40 atrasados no indicador, ações rápidas e filtros numa linha |
| `agenda-768.png` | Os mesmos blocos reorganizados; sidebar continua aberta |
| `agenda-390.png` | Ações, indicadores e chips; a lista não cabe na primeira tela |
| `agenda-1366-atrasados.png` | Tabela de SLAs atrasados; coluna Ações cortada |
| `agenda-1366-acoes.png` | Depois do scroll interno: SLAs sem ação; cliente só com Abrir Cliente |
| `agenda-1366-drawer.png` | Drawer Nova ligação, vínculo e horário |
| `agenda-390-atrasados.png` | Chip Atrasados selecionado; a tabela segue abaixo da dobra |

Medição: em 390 px o documento não ganhou scroll horizontal (`overflowX` 0). O scroll é o da tabela (1662 px dentro de 388 px).

---

## 6. Riscos e dependências

- Unificar o “hoje” do Dashboard com a Agenda muda o número que o operador já vê na home.
- Tratar SLA, renovação e reativação como atividade editável muda o significado desses registros. Hoje eles entram só como leitura.
- Um calendário novo não substitui a fila de atrasados; as duas leituras atendem perguntas diferentes.
- Fuso do servidor precisa ser explícito antes de corrigir Hoje/Atrasados. Depende do ambiente da API, não de um campo de tenant.
- `AgendaPage` e `/crm/atividades` não devem ser apagados nesta trilha sem conferir links externos.
- A criação rápida já depende de `ActivityFormDialog`, compartilhado com Leads e Pipeline.

---

## 7. Evolução proposta, sem implementar

**Etapa A — operar a fila que já existe**  
Deixar Concluir, Reagendar e Abrir visíveis sem scroll horizontal em 1366, 768 e 390. Dar ação ou destino claro para SLA, renovação e reativação. Ligar cliente ao Customer 360 e negócio ao pipeline. Persistir a janela na URL. Avisar quando a lista for cortada em 100.

**Etapa B — achar o compromisso**  
Busca por nome. Filtro de responsável usando `assignedUserId`. Um responsável escolhido na criação, se o contrato de atividade passar a aceitar isso. Hoje o DTO não tem esse campo: exigiria contrato novo e autorização.

**Etapa C — calendário**  
Dia, semana e mês sobre os mesmos itens, mais a lista de futuros. Cor por tipo e status. A fila Hoje/Atrasados permanece.

**Etapa D — uma fonte só**  
O preview do Dashboard passa a usar a agenda unificada. Aí se decide o destino de `AgendaPage` e de `/crm/atividades`.

Lembretes enviados ficam fora destas etapas: não há serviço disso na Agenda.

---

## 8. Critérios de aceite sugeridos

1. Em 1366, 768 e 390, a ação principal da linha aparece sem scroll horizontal da página.
2. Item de atividade ou follow-up pode ser concluído e reagendado, e o estado volta na lista.
3. SLA, renovação e reativação têm um destino explícito, ou a linha explica que são só leitura.
4. Abrir cliente leva à ficha do cliente daquele id; abrir lead continua no lead.
5. Recarregar em Atrasados permanece em Atrasados.
6. Busca e responsável, quando existirem, não misturam tenant nem unidade.
7. Hoje e Atrasados usam a mesma regra de dia no servidor e na tela.
8. O número de “hoje” do Dashboard e o da Agenda usam a mesma fonte, ou a diferença fica escrita na interface.
9. Dia, semana e mês, se forem construídos, mostram o mesmo conjunto da lista daquela data.

---

## Testes executados

`npx jest` em `apps/api`:

- `commercial-agenda-window.util.spec.ts`
- `commercial-agenda-priority.util.spec.ts`

**7 testes, 2 suítes, 0 falhas.** Cobrem a janela e a prioridade. Não há teste de UI da Agenda nem do serviço agregado. Existem specs de sincronização de lead com a agenda (`lead-renewal-agenda`, `lead-agenda-reconcile`); não foram executados nesta auditoria.

Nenhuma alteração funcional foi feita. Sem commit, push, merge ou deploy.
