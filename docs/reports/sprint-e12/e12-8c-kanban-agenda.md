# E12.8c — Kanban da Agenda por prazo

A Agenda Comercial em `/crm/agenda` passou a ser um quadro de quatro colunas pelo vencimento. O status aparece no cartão e no filtro, e não define a coluna.

## Colunas

Classificação no fuso local do navegador, para a coluna coincidir com a data exibida:

| Coluna | Intervalo | Ordem |
| --- | --- | --- |
| Atrasadas | antes da meia-noite local de hoje | vencimento mais antigo primeiro |
| Hoje | o dia local corrente | vencimento mais próximo primeiro |
| Próximos dias | de amanhã até o fim do 7º dia (hoje + 7) | vencimento mais próximo primeiro |
| Futuras | a partir do dia seguinte a esse 7º dia | vencimento mais próximo primeiro |

`?window=overdue|today|next7|next30|future` continua abrindo a agenda e rola o quadro até a coluna correspondente. A consulta não envia `window`, porque as janelas da API não são estas colunas: `next7` da API inclui hoje, e `future` da API começa depois de 30 dias. Quem já usa `window=today` (indicadores e captação) permanece no contrato anterior.

## O que a API já oferecia

`GET /api/v1/commercial-agenda` (`crm:view`) aceita `window`, `type`, `assignedUserId` e `limit` (padrão 100, máximo 200). O serviço junta atividade, follow-up, renovação, reativação e SLA, ordena por `at` e corta no limite. Concluir e reagendar existem só para `activity:` e `follow_up:`. Renovação, reativação e SLA não têm essas mutações.

## Filtros

Os seis filtros se combinam no quadro, sobre uma única carga de 200 registros (o máximo já previsto no DTO):

- Cliente ou Lead, pelo nome já presente no item
- Responsável, pelos `ownerUserId` carregados
- Produto, pelo campo aditivo abaixo
- Tipo de atividade
- Status
- Período de vencimento (`de` / `até`), no dia local

`type` e `assignedUserId` já existem na query, e não foram usados nesta carga. Enviá-los reduziria a lista antes dos outros filtros e faria o quadro e os selects divergirem. O período e o texto de cliente/lead não existem como query. Quando a resposta traz 200 itens, o quadro avisa que só entram os vencimentos mais antigos: o serviço ordena do mais antigo para o mais novo e descarta o restante.

## Contrato alterado

Campo aditivo em cada item de `GET /api/v1/commercial-agenda`. Sem endpoint novo e sem query nova.

| Campo | Tipo | Origem |
| --- | --- | --- |
| `product` | `string \| null` | atividade: `deal.productType`; renovação: `PolicyRenewal.product`; SLA: `deal.productType`; follow-up e reativação: `null` |

O cartão mostra o produto quando o valor existe. O fuso da coluna é o do navegador. A janela da API continua no fuso local do servidor, e o status de reativação continua em dia UTC. Essas duas regras não foram alteradas.

## Interface

Cartão, quando o dado existe: cliente ou lead, tipo, produto, responsável, vencimento e status. Atraso em borda e data vermelhas. Ações de atividade e follow-up: concluir, reagendar e registrar resultado, com `crm:manage`. Acesso ao cadastro: lead em `/leads?lead=`, cliente em `/clientes?customerId=`, negócio em `/crm/negocios?deal=`. Criação rápida segue o drawer já existente.

No desktop e no tablet as colunas ficam lado a lado e a rolagem horizontal fica no quadro. No celular as colunas empilham e a página rola na vertical. O documento não ganha rolagem horizontal.

## Testes

- `apps/web/lib/crm/agenda-board.spec.ts`: 2 testes, coluna e ordem. Passou.
- `commercial-agenda-window.util.spec.ts` e `commercial-agenda-priority.util.spec.ts`: 7 testes. Passaram. A janela da API não mudou.

## Verificação em `/crm/agenda`

Sessão local admin, em 16/12/2026. Documento com `scrollWidth - clientWidth = 0` em 1366, 768 e 390. Quadro: 40 atrasadas, 0 hoje, 0 próximos dias, 4 futuras. A primeira atrasada é 25/05/2026; as futuras começam em 23/11/2027. Filtro Follow-up deixou 5 cartões, com Concluir, Reagendar, Registrar resultado e Abrir Cliente. SLA abre o negócio e não oferece conclusão. Renovação exibe `Produto: Seguro Auto`. O drawer de Ligar abre. Console sem erro.

Evidência: `.smoke-evidence/crm-e12/e12-8c/`.

## Fora deste ciclo

Não houve commit, push, merge nem deploy. Menu de Leads, navegação do Customer 360 e o preview da agenda no dashboard não foram alterados.
