# Subplano — Etapa 02: Segmento (`Móveis Soltos` vs. `Planejados`), Quadro Kanban "Móveis Soltos" e CRM Flexível

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 01](./01-catalogos-comerciais-configuracoes.md)  
> **Substitui na Planilha:** Colunas `Segmento`, `Produto buscado / Observações`, `Tem espec.?`, `Nome do especificador` + separação de oportunidades por segmento

---

## 1. Objetivo e Valor Entregue

Adaptar o núcleo do CRM para a realidade real da loja (onde ~67% dos atendimentos são **Móveis Soltos** e ~33% são **Móveis Planejados**), eliminando os 4 maiores bloqueios que hoje impedem a vendedora de sair do Excel:

1. **Segmento explícito no Lead (`Móveis Soltos` vs. `Móveis Planejados`)** com novo Quadro Kanban nativo **"Móveis Soltos"** (etapas comerciais ágeis, **sem travas** de qualificação de obra RN001, Briefing Técnico ou Fila 3D);
2. **Telefone opcional na criação rápida do Lead** (eliminando preenchimento fictício quando só existe o nome ou contato do arquiteto);
3. **Desacoplamento de `Origem` × `Especificador`** (permitindo vincular um Especificador a um cliente que chegou pela `Porta`, `WhatsApp` ou `Instagram` — e não apenas quando a origem é `Especificador`);
4. **Múltiplas oportunidades por segmento para o mesmo Cliente:** botão fácil para abrir um card de `Móveis Soltos` e outro de `Móveis Planejados` para o mesmo cliente (ex.: *Carol e Leo* / *Matheus e Duda*).

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T2.1 — Criar migration de evolução da tabela `leads`:**
  - `segmento`: `varchar(30)` not nullable, default `'moveis_planejados'` (garante compatibilidade retroativa com todos os leads existentes no banco).
  - `telefone`: alterar de `NOT NULL` para `NULLABLE` (`table.string('telefone', 30).nullable().alter()`).
  - `produto_buscado`: `varchar(300)` nullable (ex.: *"Sofá Retrátil M600"*, *"Mesa jantar 180Ø com pedra"*).
  - `categoria_produto_id`: integer unsigned nullable FK → `categorias_produto_catalogo.id` (`onDelete('SET NULL')`).
- [ ] **T2.2 — Criar seeder/migration idempotente do Quadro Kanban `"Móveis Soltos"`** em `kanban_quadros_catalogo` e `kanban_etapas_catalogo`:
  - Quadro `moveis_soltos` (*"Móveis Soltos"*, ordem logo após `comercial`, ativo por padrão).
  - Etapas enxutas (todas com `exige_qualificacao: false`):
    1. `soltos_atendimento` — *Atendimento Showroom* (`aberta`)
    2. `soltos_especificacao` — *Seleção / Especificação* (`aberta`)
    3. `soltos_orcamento` — *Orçamento Enviado* (`aberta`)
    4. `soltos_negociacao` — *Em Negociação* (`aberta`)
    5. `soltos_vendido` — *Vendido* (`ganho`)
    6. `soltos_perdido` — *Perdido* (`perdido`, `exige_motivo_perda: true`)
- [ ] **T2.3 — Executar `node ace migration:run` e rodar o seeder do Kanban.**

### 2.2. Backend — Models, Validators e `LeadsController`
- [ ] **T2.4 — Atualizar `app/models/lead.ts`:**
  - Adicionar `SegmentoLead` (`MOVEIS_SOLTOS = 'moveis_soltos'`, `MOVEIS_PLANEJADOS = 'moveis_planejados'`) e `SEGMENTO_LEAD_LABELS`.
  - Adicionar relacionamento `@belongsTo(() => CategoriaProdutoCatalogo)`.
- [ ] **T2.5 — Atualizar `app/validators/lead.ts`:**
  - `telefone`: passar para opcional/nullable em `createLeadValidator` e `updateLeadValidator` (se informado, validar formato mínimo).
  - `segmento`: `vine.enum(['moveis_soltos', 'moveis_planejados']).optional()`.
  - `produtoBuscado`: `vine.string().trim().maxLength(300).nullable().optional()`.
  - `categoriaProdutoId`: opcional validado com `.exists()` ativo em `categorias_produto_catalogo`.
  - `possuiArquiteto`: boolean opcional; `arquitetoId` aceito em **qualquer origem** quando `possuiArquiteto === true` ou `origem === 'arquiteto'` (validado ativo em `arquitetos`).
  - Validar `origem` contra `origens_lead_catalogo` ativo (corrigindo pendência da skill `sincronizacao-catalogos-configuracoes`).
- [ ] **T2.6 — Atualizar `app/controllers/leads_controller.ts`:**
  - No `store`:
    - Se `segmento === 'moveis_soltos'`, iniciar o lead automaticamente na 1ª etapa do quadro `moveis_soltos` (`soltos_atendimento`) em vez de `novo_lead` (Planejados).
    - Gravar `arquitetoId` e `possuiArquiteto` sempre que selecionado (desacoplado de `origem === 'arquiteto'`); se `origem === 'arquiteto'`, manter `possuiArquiteto = true` por padrão.
    - Aceitar `telefone` nulo/vazio sem erro.
  - No `index`:
    - Carregar `categoriasProdutoCatalogo` (ativos + ordenados) para o modal e filtros.
    - Adicionar filtro por `segmento` (`todos` | `moveis_soltos` | `moveis_planejados`).
    - Serializar `segmento`, `segmentoLabel`, `produtoBuscado`, `categoriaProduto` em cada lead.
  - Em `criarNovoProjetoCard` (e em `ClientesController.criarNovoProjetoCrm`): permitir escolher o `segmento` ao criar nova oportunidade para o mesmo cliente (facilitando ter 1 card de Soltos + 1 card de Planejados simultâneos).
  - Garantir que `converterLead` (quando for converter em Cliente) solicite telefone se ainda não preenchido, ou permita converter com telefone opcional mantendo compatibilidade com `clientes.telefone` (verificar se `clientes.telefone` precisa de aviso amigável).

### 2.3. Frontend — CRM (`/crm`)
- [ ] **T2.7 — Atualizar Modal "Novo Lead" em `inertia/pages/crm/index.tsx`:**
  - Adicionar seletor visual em botões no topo: **`Móveis Soltos`** | **`Móveis Planejados`** (já pré-selecionado conforme o quadro Kanban que o usuário estiver visualizando!).
  - Campo `Telefone` marcado como *(opcional)*.
  - Campo `Categoria / Produto buscado` (autocomplete/select do catálogo `categoriasProdutoCatalogo` + texto curto `Produto buscado`).
  - **Especificador desacoplado:** checkbox/toggle `Possui Especificador / Arquiteto?` visível para qualquer origem (marcado automaticamente se escolher Origem = `Especificador`, mas liberado também para `Porta/Showroom`, `Instagram`, `WhatsApp`, etc.), usando o `EspecificadorAutocomplete` já existente.
  - Trocar listener antigo de sincronização pelo hook `useSincronizarCatalogos(['origensCatalogo', 'campanhasCatalogo', 'categoriasProdutoCatalogo'])`.
- [ ] **T2.8 — Atualizar Cards do Kanban e `LeadDrawer`:**
  - Exibir badge compacto de segmento (`Soltos` / `Planejados`) e resumo de `produtoBuscado` no card e no cabeçalho do Drawer.
  - No `LeadDrawer` de leads de **`Móveis Soltos`**, esconder o bloco pesado de "Briefing Técnico / Enviar para Fila 3D" (mostrando apenas ações comerciais pertinentes a Soltos).
  - Adicionar filtro rápido de `Segmento` na barra superior do `/crm`.
  - No botão `+ Nova Oportunidade p/ este Cliente` (no Drawer e na Ficha do Cliente), oferecer escolha rápida do segmento (`Móveis Soltos` ou `Móveis Planejados`).

### 2.4. Testes Automatizados & Verificação
- [ ] **T2.9 — Criar/atualizar testes funcionais Japa (`tests/functional/leads_segmento_soltos.spec.ts`):**
  - Criar lead de `Móveis Soltos` sem telefone → cai automaticamente em `soltos_atendimento` e move livremente entre etapas de Soltos sem exigir qualificação RN001.
  - Criar lead de `Móveis Planejados` → mantém comportamento atual (etapa `novo_lead` e trava RN001 preservada).
  - Criar lead com origem `showroom` (Porta) + `possuiArquiteto = true` + `arquitetoId` válido → persiste ambos corretamente.
  - Criar 2 oportunidades (1 Soltos + 1 Planejados) vinculadas ao mesmo cliente sem colisão.
- [ ] **T2.10 — Rodar `npm run typecheck`, `npm run build` e testes Japa (`leads_segmento_soltos.spec.ts` + `leads_especificador.spec.ts` + `leads_campanha.spec.ts`).**

---

## 3. Critérios de Aceite para Revisão

1. Na tela `/crm`, o quadro **"Móveis Soltos"** aparece no seletor de quadros com suas 6 colunas e permite arrastar cards sem pedir qualificação de obra/Briefing.
2. É possível criar um lead informando apenas Nome + Segmento + Origem (sem telefone).
3. Ao escolher Origem = `Showroom` (ou `WhatsApp`), é possível marcar `Possui Especificador?` e vincular uma arquiteta normalmente.
4. É possível criar duas oportunidades distintas (Soltos + Planejados) para o mesmo cliente.
5. Fluxo existente de Planejados, Briefing e RN001 continua 100% íntegro.
