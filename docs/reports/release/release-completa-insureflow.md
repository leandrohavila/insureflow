# Release completa InsureFlow — homologação local

**Auditoria final (2026-12-17): liberar o envio ao GitHub somente do código, dos testes e da documentação intencional.** Não liberar um `git add` da working tree inteira. Não houve commit, push, PR, merge nem deploy nesta auditoria. Nenhum código foi alterado.

**Data:** 2026-12-17  
**Worktree:** `C:\Projetos\InsureFlow-wt-crm-ux`  
**Branch local:** `release/crm-e2-e128-completo`  
**HEAD ainda commitado:** `a4ff64fc149e7f2b0154fdd6016bb92a5a0c7fb7` (`a4ff64f`)  
**Produção que continua no ar:** `origin/main` `72c09d66f48ec987b03f3e812db523de922af671`

A homologação local desta etapa foi executada. A publicação **não foi feita**. Não houve commit, push, pull request, merge nem deploy. O sistema em produção permanece o de 21/11/2026.

---

## Resultado

A homologação local está concluída, com uma pendência não crítica na checklist da Agenda (AG-004). Não apareceu falha crítica de permissão, tenant, contrato ou integridade.

O deploy continua aguardando a revisão deste relatório. A branch e o ponto de recuperação foram preservados.

---

## Banco de teste

Docker Desktop foi iniciado. Os contêineres já existentes `insureflow-postgres` e `insureflow-redis` foram apenas iniciados. Nenhum volume foi recriado e nenhum dado local foi apagado.

| Verificação | Resultado |
|---|---|
| Destino | PostgreSQL local, host `localhost`, porta `5432`, banco `insureflow` |
| Origem da URL | `.env.local`, `APP_ENV=local`. Não há `DATABASE_URL_DIRECT` |
| Banco remoto | Não foi usado. Não há `.env.production` nem `apps/api/.env` nesta worktree |
| Schema | 42 migrations. `prisma migrate status`: schema já atualizado. `migrate deploy` não foi necessário |
| Redis | `127.0.0.1:6379`, PING ok |
| API local | `http://localhost:4000`, conexão com esse Postgres |
| Web local | `http://localhost:3000` |

Não foi criada configuração de produção. Nenhuma migration destrutiva foi executada.

---

## Testes E2E

Comando: `npm run test:e2e` em `apps/api`, com `APP_ENV=local`.

**9 suítes, 29 testes, todos passaram** depois de alinhar dois contratos que o código já cumpria. A validação de status inválido (400) e a limpeza de strings vazias continuam no teste de criação de lead.

| Arquivo | Cenário | Resultado |
|---|---|---|
| `app.e2e-spec.ts` | `GET /` com o app completo | Passou. Corpo real: nome da API, `/docs` e `/api/v1/health` |
| `leads-create.e2e-spec.ts` | Criar lead sem status; rejeitar status inválido; aceitar strings vazias de cliente legado | Passou. O serviço recebe tenant, DTO, ator e `{ idempotencyKey }` |
| `sales-performance.e2e-spec.ts` | Indicadores, ranking, metas e comissões | Passou |
| `sales-pipeline.e2e-spec.ts` | Pipelines, dashboard executivo e SLA | Passou |
| `lead-loss-reasons.e2e-spec.ts` | Criar motivo de perda configurável | Passou |
| `customer-360.e2e-spec.ts` | Visão 360, dashboard, oportunidades e 404 de outra unidade | Passou |
| `business-units.e2e-spec.ts` | Criar unidade, contexto ativo e troca | Passou |
| `business-unit-detail-acl.e2e-spec.ts` | Lead da unidade atual 200; lead, cliente, negócio de outra unidade e registro inexistente 404 | Passou |
| `communications.e2e-spec.ts` | Envio, dashboard, inbound, webhook Evolution sem JWT e conexão de instância | Passou |

O `GET /` antigo esperava `Hello World!`. O teste passou a esperar o JSON público que a API já devolve. O teste de criação de lead passou a esperar o quarto argumento de idempotência, que o controller já envia. Nenhum guard, whitelist ou regra de status foi afrouxado.

---

## CI

`npm run ci` depois das correções desta etapa: **exit 0**. Inclui lint, check-types, `prisma validate` e build de `web` e `api`. O validate usou o Postgres local já descrito.

Suítes já verdes na etapa anterior e mantidas: API Jest 497; Vitest web 49; navegação, canvas e agenda 14.

Fixture nova da agenda: `commercial-agenda.service.spec.ts` e o caso de virada do dia passaram (7 testes na pasta da agenda). `agenda-board.spec.ts` passou com 3 casos, incluindo vencimento inválido.

---

## Navegação integrada

Sessão local do administrador. Cada módulo abriu com o título esperado, sem `Application error`, e com `scrollWidth` igual à largura da viewport.

| Módulo | Rota | 1366 | 768 | 390 |
|---|---|---|---|---|
| Dashboard | `/` | Dashboard, 1366/1366 | Dashboard, 768/768 | Dashboard, 390/390 |
| Leads | `/leads` | Leads, filtros e lista | Leads | Leads |
| Pipeline | `/crm/negocios` | Pipeline Comercial | Pipeline Comercial | Pipeline Comercial |
| Agenda | `/crm/agenda` | Quadro e filtros | Quadro, datas inteiras | Quadro, sem rolagem global |
| Questionários | `/questionarios/templates` | Builder de Questionários | Builder | Builder |
| Cotações | `/cotacoes` | Cotações | Cotações | Cotações |
| Propostas | `/propostas` | Centro de Propostas | Centro de Propostas | Centro de Propostas |
| Clientes | `/clientes` | Clientes | Clientes | Clientes |
| Customer 360 | `/crm/clientes` | Carteira | Carteira | Carteira |
| Apólices | `/apolices` | Apólices, filtros presentes | Apólices | Apólices |
| Renovações | `/crm/renovacoes` | Renovações | Renovações | Renovações |

Formulários e modais exercitados na Agenda: criar tarefa, reagendar e registrar resultado. O lead aberto pela agenda mostrou o detalhe. O negócio aberto pela agenda mostrou a ficha. O cliente passou a abrir a carteira em `/crm/clientes`.

Evidências: `docs/reports/release/evidence/homologacao-2026-12-17/{1366,768,390}/`. Há um PNG por módulo em cada largura. Em 390 também há `agenda-card.png`.

No 768 a sidebar permanece aberta e a coluna seguinte do quadro começa cortada até o quadro ser rolado por dentro. O documento não ganha rolagem horizontal. Em 390 o DOM tem um único `h1`; a captura do emulador pode parecer duplicada, mas a página não está duplicada.

---

## Checklist da Agenda

| Item | Resultado | Evidência |
|---|---|---|
| AG-001 Abrir agenda | APROVADO | `/crm/agenda`, título Agenda Comercial |
| AG-002 Atualizar página | APROVADO | Reload manteve a tarefa em 28/12/2026 10:00 |
| AG-003 Usuário autorizado | APROVADO | Admin entrou. O layout de `/crm` exige `crm:view` |
| AG-004 Usuário sem permissão | PENDENTE | Os usuários locais existentes têm `crm:view`. Não criei usuário novo para não alterar o cadastro |
| AG-005 Conferir cartões | APROVADO | Cartões com tipo, parte, responsável, data e status |
| AG-201 Atrasadas e ordenação | APROVADO | 38 itens, ordenados do mais antigo para o mais novo |
| AG-202 Hoje | APROVADO | Coluna vazia no carregamento. Tarefa criada às 18:30 de 17/12/2026 caiu em Hoje |
| AG-203 Próximos dias | APROVADO | Coluna presente e vazia neste conjunto. A regra de 7 dias passou no teste de coluna |
| AG-204 Futuras e ordenação | APROVADO | 4 itens ordenados. A tarefa reagendada foi para Futuras em 28/12/2026 10:00 |
| AG-205 Exclusividade | APROVADO | Nenhum id repetido entre colunas |
| AG-301 Cliente ou lead | APROVADO | Nome do lead ou do cliente. SLA sem parte mostra "—" |
| AG-302 Tipo | APROVADO | SLA, Renovação, Reativação, Tarefa e demais tipos do quadro |
| AG-303 Produto | APROVADO | Renovação exibe "Produto: Seguro Auto" |
| AG-304 Responsável | APROVADO | Nome ou "—" |
| AG-305 Vencimento | APROVADO | Datas completas, por exemplo 25/05/2026 11:44 e 28/12/2026 10:00 |
| AG-306 Status | APROVADO | Atrasada, Pendente, Concluída e status de renovação |
| AG-307 Destaque de atraso | APROVADO | Data atrasada em `rgb(192, 57, 43)` |
| AG-401 Responsável | APROVADO | Ana Costa reduziu o quadro |
| AG-402 Produto | APROVADO | Seguro Auto deixou 12 cartões |
| AG-403 Período | APROVADO | 01/05/2026 a 31/05/2026 reduziu as atrasadas |
| AG-404 Tipo | APROVADO | Renovação |
| AG-405 Status | APROVADO | Pendente |
| AG-406 Cliente ou lead | APROVADO | Texto "AVILA" |
| AG-407 Combinação | APROVADO | Bruno Comercial + Seguro Auto + Renovação |
| AG-408 Limpar filtros | APROVADO | Botão "Limpar filtros" devolveu o quadro inteiro |
| AG-501 Concluir | APROVADO | Mensagem "Atividade concluída." e status Concluída |
| AG-502 Reagendar | APROVADO | 17/12 18:30 passou para 28/12 10:00 e mudou de coluna |
| AG-503 Registrar resultado | APROVADO | Diálogo salvou o resultado e concluiu a atividade |
| AG-504 Abrir lead | APROVADO | `/leads?lead=` abriu o detalhe do lead |
| AG-505 Abrir cliente | APROVADO | Depois da correção, `/crm/clientes?customer=` abriu "CRM0064 Cliente 094544" |
| AG-506 Abrir negócio | APROVADO | `/crm/negocios?deal=` abriu "Carro Zero" |
| AG-507 Renovação, reativação e SLA | APROVADO | Esses cartões não têm Concluir nem Reagendar. Têm Abrir Lead, Cliente ou negócio |
| AG-601 Link de atrasadas | APROVADO | `/crm/agenda?window=overdue` deixa a coluna Atrasadas visível |
| AG-701 Desktop | APROVADO | 1366, documento 1366/1366 |
| AG-702 Tablet | APROVADO | 768, documento 768/768. Sidebar aberta; a coluna seguinte começa fora da área visível |
| AG-703 Celular | APROVADO | 390, um título, documento 390/390 |
| AG-704 Datas sem cortes | APROVADO | 25/05/2026 11:44 inteira no cartão de 390 e de 768 |
| AG-705 Sem rolagem horizontal global | APROVADO | `scrollWidth` igual a `clientWidth` nas três larguras |
| AG-706 Ações acessíveis | APROVADO | "Abrir negócio" com 116×36 px dentro da tela de 390 |
| AG-801 Mais de 200 registros | APROVADO | Fixture Jest isolada com 205 follow-ups. A API devolve os 200 mais antigos e exclui o 205. Nenhum registro foi inserido em banco |
| AG-802 Vencimento nulo | APROVADO | Reativação sem data fica de fora. Data inválida não entra em coluna |
| AG-803 Virada do dia | APROVADO | 23:50 do dia anterior é atraso; 00:10 do dia corrente é hoje |
| AG-804 Fuso horário | APROVADO | 14:44 UTC aparece como 11:44. O status de reativação passou a usar o dia local |
| AG-805 Persistência | APROVADO | Reload manteve o novo horário e, depois, o status Concluída |
| AG-806 Campo product na API | APROVADO | Resposta ao vivo e fixture trazem `product`. Renovação de teste: "Seguro Auto" |

A tarefa usada em AG-202, AG-501, AG-502, AG-503 e AG-805 foi criada no banco **local** do Docker, no lead "INSUREFLOW E2E 001 · 81997537", e ficou concluída com vencimento em 28/12/2026 10:00. Não foi escrita em produção.

---

## Correções desta homologação

| Correção | Efeito |
|---|---|
| Expectativa do `GET /` e do quarto argumento de criação de lead | Os E2E passam a travar o contrato atual, sem desligar validação |
| Status de reativação usa o dia local | O rótulo deixa de divergir da coluna perto da meia-noite |
| Botão "Limpar filtros" na Agenda | Zera responsável, produto, tipo, status, período e nome |
| Link "Abrir Cliente" aponta para `/crm/clientes?customer=` | A carteira abre a ficha. O endereço antigo `/clientes?customerId=` não selecionava ninguém |

Não houve mudança de schema nem migration.

As correções da etapa anterior continuam na working tree: guardas de `/apolices`, `/questionarios`, `/renovacoes` e `/propostas`; dígito de CNPJ; telefone do lead no compartilhamento; ajustes de lint e tipo.

---

## Pendências não críticas

- AG-004 não foi executado com um usuário sem `crm:view`.
- Concluir muda o status, e o cartão continua no quadro enquanto o próximo horário estiver na janela consultada.
- No tablet a sidebar fica aberta e o quadro rola por dentro.
- A janela de busca das renovações ainda usa o início do dia UTC no limite inferior de 90 dias. As colunas do quadro usam o dia local.
- A Agenda pede no máximo 200 itens ao client. A API corta nesse limite depois de ler as origens. O aviso visual só aparece quando a resposta chega a 200.
- Há uma atividade de homologação concluída no Postgres local, descrita acima.

---

## Publicação

| Passo | Estado |
|---|---|
| Commit | Não criado. HEAD segue `a4ff64f` |
| Push, pull request, merge | Não feitos |
| Railway e Vercel | Não disparados. Produção segue `72c09d6` |
| Smoke de produção | Não executado |
| Ponto de recuperação | `C:\Projetos\InsureFlow-local-backups\pre-release-2026-12-17\` |

O rollback de aplicação, se um deploy futuro acontecer, continua sendo promover de novo o deployment Vercel `7964183640` e o deployment Railway `7964151663`. Esta release não adiciona migration. Rollback da imagem não desfaz SQL.

---

## Auditoria final antes do GitHub

Comparação: working tree de `release/crm-e2-e128-completo` contra `origin/main` `72c09d6`. HEAD commitado segue `a4ff64f`. Não há arquivo removido. O diff rastreado tem 81 arquivos (`+4484 / -1626`). Não há migration Prisma nem arquivo de Vercel, Railway ou variável de ambiente nova.

| Item | Resultado | Leitura |
|---|---|---|
| Código, testes e relatórios de sprint | APROVADO | Entram no envio |
| Pacote se a working tree for adicionada inteira | PENDENTE | Excluir evidências, PDFs, PNGs soltos e o script de homologação |
| Autenticação das rotas novas de BFF | APROVADO | `backendFetch` recusa a chamada sem token de sessão |
| `policies:view` | APROVADO | Página `/apolices` e API exigem a permissão; escrita exige `policies:manage` |
| `questionnaires:view` | APROVADO | `/questionarios` e Templates exigem a permissão; restore exige `questionnaires:manage` |
| `crm:view` | APROVADO | O layout de `/crm` cobre a Agenda. `/renovacoes` exige a mesma permissão antes do redirect |
| Multi-tenant | APROVADO | Restore filtra `tenantId` + `templateId`. A captação pública usa o tenant do share, não o body |
| Rotas públicas | APROVADO | Só o questionário por token fica sem login. O token é consultado pelo hash |
| Upload e armazenamento | APROVADO | O diff não abre upload novo. Os PDFs em `apps/api/storage/` são artefato local |
| Variáveis de ambiente | APROVADO | O diff não lê nome novo de ambiente |
| Logs no diff | APROVADO | O diff rastreado não adiciona `console.*` |
| Varredura de segredos | APROVADO | Nenhuma chave, URL remota ou segredo no diff do produto. O script de homologação tem credencial de demonstração local e fica de fora |
| E2E da raiz e da idempotência | APROVADO | Corrigem a expectativa. Status inválido continua 400 e string vazia continua fora do DTO |
| Agenda: 40 itens | APROVADO | Evidência na seção da checklist |
| AG-004 | PENDENTE | Não há usuário local sem `crm:view`. Nenhum usuário teve permissão alterada |
| Data local da reativação | APROVADO | Coberta por `commercial-agenda.service.spec.ts` e pelo teste de virada do dia |
| Limpar filtros e link do Customer 360 | PENDENTE | Validados no navegador. Não há teste automatizado desses dois comportamentos de tela |
| Vercel, Railway e Postgres de produção | APROVADO | Mesmo frontend, mesma API e o boot que já roda `migrate deploy`. Sem migration nova, o boot não altera o schema |
| Rollback | APROVADO | Aplicação volta a `72c09d6`. Não há SQL novo para desfazer |

### O que não entra no commit

- `.smoke-evidence/` e `apps/web/.smoke-evidence/`
- `docs/reports/release/evidence/` (327 PNGs, JSON e PDFs de evidência)
- `apps/api/storage/` (3 PDFs locais)
- `apps/web/page-2026-11-21T17-44-17-435Z.png` e `apps/web/page-2026-11-21T17-44-46-555Z.png`
- `scripts/e10-crm-homologation.cjs`

O relatório `docs/reports/release/release-completa-insureflow.md` e os relatórios de sprint são documentação intencional.

### Recomendação

Liberar o envio ao GitHub do código, dos testes e da documentação intencional. Não liberar o envio da working tree completa. Não publicar em produção neste passo.
