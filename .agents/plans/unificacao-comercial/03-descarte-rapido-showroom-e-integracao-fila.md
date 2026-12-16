# Subplano — Etapa 03: Descarte Rápido de Showroom, Integração Fila → CRM e Pendência Pós-Atendimento

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 01](./01-catalogos-comerciais-configuracoes.md) e [Etapa 02](./02-segmento-moveis-soltos-e-crm-flexivel.md)  
> **Substitui na Planilha / Reunião:** Fase 2 do Plano de 05/Nov + atendimentos sem orçamento (*"só conhecendo"*, *"não teve orçamento"*, *"produto não comercializado"*) + **Reunião 26/Nov** (pendência de cadastro para o vendedor quando terceiro encerra o atendimento na Fila)

---

## 1. Objetivo e Valor Entregue

Conectar a **Fila de Atendimento (`/atendimentos/fila`)** diretamente ao **CRM (`/crm`)** sem retrabalho, garantir que nenhum atendimento fique sem cadastro completo quando a recepção/gestor libera a fila e oferecer o **Descarte Rápido de Showroom**:

1. **Na Fila de Atendimento (`/atendimentos/fila`):** ao concluir um atendimento, o vendedor seleciona em poucos cliques o `Segmento`, `Categoria / Produto buscado` e:
   - Se **evoluiu** (`gerou_lead`, `gerou_orcamento`, `retorno_agendado`) → o Lead já nasce completo no quadro certo do CRM (`Móveis Soltos` ou `Planejados`) com Cliente, Especificador e Produto preenchidos;
   - Se **não evoluiu** (`nao_evoluiu`) → seleciona o **Motivo do Descarte** (catálogo de `/configuracoes`, família `sem_orcamento`/`ambos`), registrando demanda não atendida sem poluir as colunas ativas do CRM.
2. **Pendência de Pós-Atendimento quando outro usuário encerra (Reunião 26/11):**
   - Quando um usuário diferente do vendedor do atendimento (ex.: Recepção ou Gerente) clica em **Concluir Atendimento** para liberar a fila rapidamente, a opção padrão é **"Concluir e gerar pendência p/ o vendedor completar o cadastro"** (mantendo também a opção de já preencher o desfecho se souber os detalhes).
   - O atendimento encerra e move o vendedor para o fim da fila normalmente, mas gera uma **pendência destacada para o vendedor responsável** (na Fila de Atendimento e no topo do `/crm`) com botão **"Concluir Cadastro"** para que ele informe depois o segmento, produto, desfecho (gerar card no CRM ou descarte rápido) e observações.
3. **No CRM (`/crm` — Modal Novo Lead):** checkbox `[ ] Atendimento não evoluiu (Descarte rápido de showroom)` que simplifica o formulário para apenas *Segmento*, *Categoria/Produto procurado*, *Motivo do descarte* e *Nome/Telefone opcionais*.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [x] **T3.1 — Criar migration adicionando campos de atendimento, descarte e pendência de pós-atendimento:**
  - Em `leads`:
    - `descarte_showroom`: `boolean` not nullable default `false` (distingue descarte rápido de showroom de uma perda após orçamento).
    - `motivo_perda_id`: integer unsigned nullable FK → `motivos_perda_catalogo.id` (`onDelete('SET NULL')`).
    - `data_fechamento_perda`: `date` nullable (gravada automaticamente no descarte rápido).
  - Em `atendimento_registros`:
    - `segmento`: `varchar(30)` nullable (`'moveis_soltos' | 'moveis_planejados'`).
    - `categoria_produto_id`: integer unsigned nullable FK → `categorias_produto_catalogo.id` (`onDelete('SET NULL')`).
    - `produto_buscado`: `varchar(300)` nullable.
    - `motivo_perda_id`: integer unsigned nullable FK → `motivos_perda_catalogo.id` (`onDelete('SET NULL')`).
    - `cadastro_pendente_vendedor`: `boolean` not nullable default `false` (ativado quando terceiro encerra o atendimento em modo rápido).
    - `pendencia_resolvida_em`: `timestamp` nullable.
    - `pendencia_resolvida_por_id`: integer unsigned nullable FK → `users.id` (`onDelete('SET NULL')`).
    - Índice em `(vendedor_id, cadastro_pendente_vendedor)` para listagem rápida de pendências.
- [x] **T3.2 — Executar `node ace migration:run`** para regenerar `database/schema.ts`.

### 2.2. Backend — `LeadsController` e `AtendimentosFilaController`
- [x] **T3.3 — Atualizar `app/validators/lead.ts` e `LeadsController.store`:**
  - Aceitar `descarteShowroom: boolean`, `motivoPerdaId` (obrigatório e validado ativo em `motivos_perda_catalogo` quando `descarteShowroom === true`), `categoriaProdutoId`, `produtoBuscado`.
  - Quando `descarteShowroom === true`:
    - `nome` aceita valor padrão se vazio (ex.: `"Visitante Showroom"`), `telefone` opcional.
    - Grava `statusFunil = segmento === 'moveis_soltos' ? 'soltos_perdido' : 'perdido'`, `descarteShowroom = true`, `motivoPerdaId`, `motivoPerda` (texto espelho do catálogo para retrocompatibilidade), `dataFechamentoPerda = hoje`, registrando `HistoricoStatusLead`.
  - No `LeadsController.index`:
    - Carregar `motivosPerdaCatalogo` (ativos + ordenados) e a contagem/lista de `pendenciasPosAtendimento` do vendedor logado (para o banner de alerta no topo do `/crm`).
    - No Kanban padrão, **não poluir** a coluna de Perdidos com descartes rápidos de showroom (oferecer toggle *"Exibir descartes rápidos de showroom"* desligado por padrão na visão Kanban, mas sempre contabilizado nas métricas/relatórios).
- [x] **T3.4 — Atualizar `app/validators/atendimento_fila.ts`, `start/routes.ts` e `AtendimentosFilaController`:**
  - Em `index`: enviar `categoriasProdutoCatalogo`, `motivosPerdaCatalogo` (ativos + ordenados) e `pendenciasCadastro` (atendimentos com `cadastro_pendente_vendedor = true` — vendedor vê apenas as suas; gestores veem todas com indicação do vendedor responsável).
  - Em `concluirAtendimento`:
    - Aceitar `gerarPendenciaVendedor: boolean` (habilitado quando `user.id !== registro.vendedorId`), `segmento`, `categoriaProdutoId`, `produtoBuscado`, `motivoPerdaId`.
    - **Fluxo A — Encerramento rápido por terceiro (`gerarPendenciaVendedor === true` e `user.id !== registro.vendedorId`):** encerra o atendimento, envia o vendedor para o fim da fila normalmente, grava `cadastroPendenteVendedor = true` (sem exigir desfecho/motivo na hora) e registra evento de auditoria.
    - **Fluxo B — Conclusão completa (pelo próprio vendedor ou por terceiro que conhece o desfecho):**
      - Se `desfecho === 'nao_evoluiu'`, exige `motivoPerdaId` (validado contra catálogo ativo).
      - Se `criarLeadNoCrm === true`, cria o `Lead` já com `segmento`, `categoriaProdutoId`, `produtoBuscado`, `arquitetoId`, `clienteId`, `origem` coerente (`showroom` ou `arquiteto`) e no quadro certo (`soltos_atendimento` ou `novo_lead`).
  - Novo endpoint `POST /atendimentos/fila/:id/completar-cadastro` (vendedor dono do atendimento ou gestor):
    - Permite resolver um atendimento com `cadastro_pendente_vendedor = true`: informa `segmento`, `categoriaProdutoId`, `produtoBuscado`, `desfecho`, `motivoPerdaId` (se `nao_evoluiu`), `criarLeadNoCrm` (se evoluiu) e observação; grava `cadastroPendenteVendedor = false`, `pendenciaResolvidaEm = now`, `pendenciaResolvidaPorId = user.id` em `db.transaction`.

### 2.3. Frontend — `/crm` e `/atendimentos/fila`
- [x] **T3.5 — Atualizar Modal "Novo Lead" e topo do CRM em `inertia/pages/crm/index.tsx`:**
  - Adicionar toggle/checkbox destacado: **`Atendimento não evoluiu (Descarte rápido de showroom)`**.
  - Ao ativar, alterna para o modo ultrarrápido (Segmento, Categoria/Produto procurado, Motivo do descarte com botões/select + atalho *"Configurar ↗"* para gestores, e Nome/Telefone opcionais).
  - Conectar `useSincronizarCatalogos` incluindo `motivosPerdaCatalogo` e `categoriasProdutoCatalogo`.
  - Se o vendedor possuir atendimentos pendentes de conclusão (`pendenciasPosAtendimento.length > 0`), exibir banner compacto no topo do `/crm` com botão para abrir o modal de completar o cadastro direto ou ir para `/atendimentos/fila`.
- [x] **T3.6 — Atualizar `inertia/pages/atendimentos/fila.tsx`:**
  - **Modal "Concluir Atendimento":**
    - Quando o usuário logado **não for o vendedor** daquele atendimento, mostrar em destaque no topo o modo padrão **"Concluir rápido e gerar pendência para [Nome do Vendedor] completar o cadastro"** (1 clique para liberar a fila!), com toggle *"Já sei os detalhes — preencher desfecho agora"*.
    - No preenchimento completo: seleção em botões de `Segmento` (`Móveis Soltos` / `Móveis Planejados`), `Categoria / Produto buscado`, seleção rápida de `Motivo do Descarte` (quando `Não Evoluiu`, filtrando família `sem_orcamento` / `ambos` + atalho *"Configurar ↗"*) e indicação clara de em qual quadro do CRM o card será aberto.
  - **Bloco "Pendências de Cadastro Pós-Atendimento":**
    - Lista visível na tela da Fila com contador (badge âmbar) e botão **"Completar Cadastro"** que abre o modal de fechamento de cadastro para o vendedor responsável (ou gestor).
  - Exibir na tabela de Métricas/Auditoria da Fila o segmento, motivo e status de pendência quando aplicável.

### 2.4. Testes Automatizados & Verificação
- [x] **T3.7 — Escrever testes funcionais Japa (`tests/functional/descarte_rapido_showroom.spec.ts` + atualização em `atendimentos_fila.spec.ts`):**
  - Criar descarte rápido no CRM sem nome/telefone obrigatórios, exigindo `motivoPerdaId` ativo (rejeitando motivo inativo/inexistente).
  - Concluir atendimento na Fila como `nao_evoluiu` exigindo `motivoPerdaId`.
  - Concluir atendimento na Fila criando lead de `moveis_soltos` → verifica criação em `soltos_atendimento` com `produtoBuscado` e `arquitetoId`.
  - **Pendência de terceiro:** Recepção/Gerente conclui atendimento de outro vendedor com `gerarPendenciaVendedor: true` → libera a fila, marca `cadastroPendenteVendedor = true`, aparece para o vendedor responsável, e ao chamar `POST /atendimentos/fila/:id/completar-cadastro` resolve a pendência e cria o card no CRM (ou grava descarte com motivo); outro vendedor não pode resolver a pendência de colega (`403`).
- [x] **T3.8 — Rodar `npm run typecheck`, `npm run build` e testes funcionais Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Vendedora consegue registrar um visitante que não evoluiu em **menos de 10 segundos** tanto pelo `/atendimentos/fila` quanto pelo botão `+ Novo Lead` no `/crm`.
2. Quando a Recepção ou o Gerente encerra na Fila o atendimento de outro vendedor sem saber os detalhes, o sistema libera a fila em 1 clique e cria automaticamente uma **pendência** para o vendedor responsável completar o cadastro depois.
3. Descartes rápidos não poluem o funil ativo do Kanban do CRM, mas ficam gravados no banco com categoria de produto e motivo estruturado.
4. Atendimentos concluídos na Fila que geram lead já caem no quadro correto (`Móveis Soltos` ou `Planejados`) sem precisar redigitar os dados.
5. Alterar/criar um Motivo de Perda em `/configuracoes` reflete imediatamente nos modais sem recarregar a página.
