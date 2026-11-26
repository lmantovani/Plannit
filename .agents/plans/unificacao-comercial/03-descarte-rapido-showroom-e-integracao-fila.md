# Subplano — Etapa 03: Descarte Rápido de Showroom e Integração Fila de Atendimento → CRM

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 01](./01-catalogos-comerciais-configuracoes.md) e [Etapa 02](./02-segmento-moveis-soltos-e-crm-flexivel.md)  
> **Substitui na Planilha / Reunião:** Fase 2 do Plano de 05/Nov + atendimentos sem orçamento (*"só conhecendo"*, *"não teve orçamento"*, *"produto não comercializado"*)

---

## 1. Objetivo e Valor Entregue

Conectar a **Fila de Atendimento (`/atendimentos/fila`)** diretamente ao **CRM (`/crm`)** sem retrabalho e oferecer o **Descarte Rápido de Showroom** para visitantes que não evoluem para orçamento:

1. **Na Fila de Atendimento (`/atendimentos/fila`):** ao concluir um atendimento, a vendedora seleciona em poucos cliques o `Segmento`, `Categoria / Produto buscado` e:
   - Se **evoluiu** (`gerou_lead`, `gerou_orcamento`, `retorno_agendado`) → o Lead já nasce completo no quadro certo do CRM (`Móveis Soltos` ou `Planejados`) com Cliente, Especificador e Produto preenchidos;
   - Se **não evoluiu** (`nao_evoluiu`) → seleciona o **Motivo do Descarte** (catálogo de `/configuracoes`, família `sem_orcamento`/`ambos`), registrando demanda não atendida sem poluir as colunas ativas do CRM.
2. **No CRM (`/crm` — Modal Novo Lead):** checkbox `[ ] Atendimento não evoluiu (Descarte rápido de showroom)` que simplifica o formulário para apenas *Segmento*, *Categoria/Produto procurado*, *Motivo do descarte* e *Nome/Telefone opcionais*.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T3.1 — Criar migration adicionando campos de atendimento/descarte:**
  - Em `leads`:
    - `descarte_showroom`: `boolean` not nullable default `false` (distingue descarte rápido de showroom de uma perda após orçamento).
    - `motivo_perda_id`: integer unsigned nullable FK → `motivos_perda_catalogo.id` (`onDelete('SET NULL')`).
    - `data_fechamento_perda`: `date` nullable (gravada automaticamente no descarte rápido).
  - Em `atendimento_registros`:
    - `segmento`: `varchar(30)` nullable (`'moveis_soltos' | 'moveis_planejados'`).
    - `categoria_produto_id`: integer unsigned nullable FK → `categorias_produto_catalogo.id` (`onDelete('SET NULL')`).
    - `produto_buscado`: `varchar(300)` nullable.
    - `motivo_perda_id`: integer unsigned nullable FK → `motivos_perda_catalogo.id` (`onDelete('SET NULL')`).
- [ ] **T3.2 — Executar `node ace migration:run`** para regenerar `database/schema.ts`.

### 2.2. Backend — `LeadsController` e `AtendimentosFilaController`
- [ ] **T3.3 — Atualizar `app/validators/lead.ts` e `LeadsController.store`:**
  - Aceitar `descarteShowroom: boolean`, `motivoPerdaId` (obrigatório e validado ativo em `motivos_perda_catalogo` quando `descarteShowroom === true`), `categoriaProdutoId`, `produtoBuscado`.
  - Quando `descarteShowroom === true`:
    - `nome` passa a aceitar valor padrão se vazio (ex.: `"Visitante Showroom"`), `telefone` opcional.
    - Grava `statusFunil = segmento === 'moveis_soltos' ? 'soltos_perdido' : 'perdido'`, `descarteShowroom = true`, `motivoPerdaId`, `motivoPerda` (texto espelho do catálogo para retrocompatibilidade), `dataFechamentoPerda = hoje`, registrando `HistoricoStatusLead`.
  - No `LeadsController.index`:
    - Carregar `motivosPerdaCatalogo` (ativos + ordenados).
    - No Kanban padrão, **não poluir** a coluna de Perdidos com descartes rápidos de showroom (ou oferecer toggle de filtro *"Exibir descartes rápidos de showroom"* desligado por padrão na visão Kanban, mas sempre contabilizado nas métricas/relatórios).
- [ ] **T3.4 — Atualizar `app/validators/atendimento_fila.ts` e `AtendimentosFilaController`:**
  - Em `index`: enviar `categoriasProdutoCatalogo` e `motivosPerdaCatalogo` (ativos + ordenados).
  - Em `concluirAtendimento`:
    - Aceitar `segmento`, `categoriaProdutoId`, `produtoBuscado`, `motivoPerdaId`.
    - Se `desfecho === 'nao_evoluiu'`, exigir `motivoPerdaId` (validado contra catálogo ativo).
    - Se `criarLeadNoCrm === true`, criar o `Lead` já com `segmento`, `categoriaProdutoId`, `produtoBuscado`, `arquitetoId`, `clienteId`, `origem` coerente (`showroom` ou `arquiteto`) e no quadro certo (`soltos_atendimento` ou `novo_lead`).

### 2.3. Frontend — `/crm` e `/atendimentos/fila`
- [ ] **T3.5 — Atualizar Modal "Novo Lead" em `inertia/pages/crm/index.tsx`:**
  - Adicionar toggle/checkbox destacado: **`Atendimento não evoluiu (Descarte rápido de showroom)`**.
  - Ao ativar, alterna para o modo ultrarrápido (Segmento, Categoria/Produto procurado, Motivo do descarte com botões/select + atalho *"Configurar ↗"* para gestores, e Nome/Telefone opcionais).
  - Conectar `useSincronizarCatalogos` incluindo `motivosPerdaCatalogo` e `categoriasProdutoCatalogo`.
- [ ] **T3.6 — Atualizar Modal "Concluir Atendimento" em `inertia/pages/atendimentos/fila.tsx`:**
  - Adicionar seleção em botões de `Segmento` (`Móveis Soltos` / `Móveis Planejados`) e campo `Categoria / Produto buscado`.
  - Quando desfecho selecionado for **`Não Evoluiu`**, exibir seleção rápida do `Motivo do Descarte` (puxando do catálogo de `/configuracoes`, filtrando motivos `sem_orcamento` / `ambos`).
  - Quando `criarLeadNoCrm` marcado, informar visualmente em qual quadro do CRM o card será aberto (`Móveis Soltos` ou `Comercial - Planejados`).
  - Exibir na tabela de Métricas/Auditoria da Fila o segmento/motivo quando preenchido.

### 2.4. Testes Automatizados & Verificação
- [ ] **T3.7 — Escrever testes funcionais Japa (`tests/functional/descarte_rapido_showroom.spec.ts` + atualização em `atendimentos_fila.spec.ts`):**
  - Criar descarte rápido no CRM sem nome/telefone obrigatórios, exigindo `motivoPerdaId` ativo (rejeitando motivo inativo/inexistente).
  - Concluir atendimento na Fila como `nao_evoluiu` exigindo `motivoPerdaId`.
  - Concluir atendimento na Fila criando lead de `moveis_soltos` → verifica criação no estágio `soltos_atendimento` com `produtoBuscado` e `arquitetoId`.
- [ ] **T3.8 — Rodar `npm run typecheck`, `npm run build` e testes funcionais Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Vendedora consegue registrar um visitante que não evoluiu em **menos de 10 segundos** tanto pelo `/atendimentos/fila` quanto pelo botão `+ Novo Lead` no `/crm`.
2. Descartes rápidos não poluem o funil ativo do Kanban do CRM, mas ficam gravados no banco com categoria de produto e motivo estruturado.
3. Atendimentos concluídos na Fila que geram lead já caem no quadro correto (`Móveis Soltos` ou `Planejados`) sem precisar redigitar os dados.
4. Alterar/criar um Motivo de Perda em `/configuracoes` reflete imediatamente nos dois modais sem recarregar a página.
