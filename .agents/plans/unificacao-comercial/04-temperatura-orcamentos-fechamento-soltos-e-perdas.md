# Subplano — Etapa 04: Temperatura, Versões de Orçamento, Fechamento Direto de Soltos e Perda Padronizada

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 01](./01-catalogos-comerciais-configuracoes.md), [Etapa 02](./02-segmento-moveis-soltos-e-crm-flexivel.md) e [Etapa 03](./03-descarte-rapido-showroom-e-integracao-fila.md)  
> **Substitui na Planilha:** Aba `Lançamentos` completa (`TESTE PLANILHA LIVIA.xlsx`) — `Temperatura`, `Valor Orçado`, `Valor Vendido`, `Qtd Itens/Amb.`, `Data Venda/Perda`, `Motivo da Perda`, `Nº Retornos`, `Dias desde 1º Atend.`, `Tempo de Ciclo`

---

## 1. Objetivo e Valor Entregue

Tornar o card do CRM (`LeadDrawer`) capaz de registrar **100% dos dados comerciais** que hoje a vendedora lança na aba `Lançamentos` do Excel — com histórico imutável (append-only) e cálculo automático de métricas de ciclo:

1. **Temperatura configurável no Lead** (`Quente`, `Morno`, `Frio` ou novos níveis de `/configuracoes`) com **histórico imutável** (`historico_temperaturas_lead`) + previsão de mês de fechamento;
2. **Orçamentos com versionamento imutável** (`versoes_orcamento_lead`: v1, v2, v3... com valor orçado e motivo de revisão: *Mudança de Escopo* ou *Ajuste Comercial*), mantendo o último valor refletido no card;
3. **Fechamento Comercial Direto no Lead** (principalmente para **Móveis Soltos**, mas sincronizável com Planejados): registra `valorVendido`, `quantidadeItens` (peças/ambientes) e `dataFechamentoPerda`, permitindo inclusive **fechamento parcial / complemento** sem perder o histórico;
4. **Perda Padronizada** usando o catálogo `motivos_perda_catalogo` de `/configuracoes` + campo obrigatório de concorrente quando o motivo exigir;
5. **Indicadores automáticos no card:** `Dias desde 1º Atend.`, `Nº de Retornos` (total de interações), `Tempo de Ciclo (dias)` e `% Aproveitamento (Vendido / Orçado)`.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T4.1 — Criar migration de campos comerciais no `leads` e tabelas de histórico append-only:**
  - Novas colunas em `leads`:
    - `temperatura_id`: integer unsigned nullable FK → `temperaturas_orcamento_catalogo.id` (`onDelete('SET NULL')`).
    - `previsao_fechamento_mes`: `varchar(7)` nullable (formato `YYYY-MM`, preenchimento automático no mês corrente para `quente`).
    - `valor_orcado`: `decimal(14, 2)` nullable (espelho sempre atualizado da última versão de orçamento).
    - `valor_vendido`: `decimal(14, 2)` nullable.
    - `quantidade_itens`: `integer` nullable (peças em Soltos; ambientes em Planejados).
    - `valor_concorrente_ou_pretendido`: `decimal(14, 2)` nullable (opcional na perda por preço/concorrência).
  - Nova tabela `historico_temperaturas_lead` (imutável / RN017):
    - `id`, `lead_id` (FK `leads.id`), `temperatura_anterior_id` (FK nullable), `temperatura_nova_id` (FK not null), `alterado_por_id` (FK `users.id`), `origem` (`'manual' | 'sugestao'`), `observacao` (text nullable), `created_at`.
  - Nova tabela `versoes_orcamento_lead` (imutável / RN017):
    - `id`, `lead_id` (FK `leads.id`), `numero_versao` (integer: 1, 2, 3...), `valor_orcado` (decimal 14,2), `valor_tabela_declarado` (decimal 14,2 nullable — já prepara terreno p/ Etapa 08!), `motivo_revisao` (varchar 40 nullable: `'inicial' | 'mudanca_escopo' | 'ajuste_comercial'`), `observacao` (text nullable), `criado_por_id` (FK `users.id`), `created_at`.
- [ ] **T4.2 — Executar `node ace migration:run`.**

### 2.2. Backend — Models, Validators e Endpoints em `LeadsController`
- [ ] **T4.3 — Criar models `HistoricoTemperaturaLead` e `VersaoOrcamentoLead`** e adicionar relações + getters computados no `Lead`:
  - `diasDesdePrimeiroAtendimento` (em dias até fechamento/perda ou hoje);
  - `tempoCicloDias` (quando vendido/perdido: `dataFechamentoPerda - createdAt`);
  - `aproveitamentoPct` (`valorVendido / valorOrcado * 100` quando ambos > 0).
- [ ] **T4.4 — Criar validators VineJS e rotas em `start/routes.ts`:**
  - `PATCH /crm/leads/:id/temperatura` → atualiza `temperaturaId` (validado ativo no catálogo) + `previsaoFechamentoMes` + grava `HistoricoTemperaturaLead` em `db.transaction`.
  - `POST /crm/leads/:id/orcamentos` → cria nova `VersaoOrcamentoLead` (exigindo `motivoRevisao` a partir da versão 2) e atualiza `lead.valorOrcado` em `db.transaction`.
  - `POST /crm/leads/:id/fechar-venda` → registra `valorVendido`, `quantidadeItens`, `dataFechamentoPerda` (padrão hoje), move o card para etapa ganha (`soltos_vendido` ou `fechado`) e grava `HistoricoStatusLead` em `db.transaction`.
  - Atualizar `POST /crm/leads/:id/perder` (e `updateStatus` quando etapa tiver `exigeMotivoPerda`) para exigir `motivoPerdaId` ativo no catálogo, exigir `concorrentePerdido` se `motivo.exigeConcorrente === true`, gravar `dataFechamentoPerda` e `valorConcorrenteOuPretendido` opcional.
- [ ] **T4.5 — Atualizar `LeadsController.index`:**
  - Enviar `temperaturasCatalogo` (ativos + ordenados).
  - Preload de `temperatura`, `motivoPerdaCatalogo`, `versoesOrcamento` e `historicoTemperaturas`.
  - **Importante para KPIs e histórico:** permitir que leads convertidos/fechados não desapareçam silenciosamente quando o usuário filtrar por fechados ou consultar o histórico no CRM.
  - Adicionar filtro por `temperaturaId` na barra do `/crm`.

### 2.3. Frontend — `LeadDrawer`, Cards e Modais no `/crm`
- [ ] **T4.6 — Enriquecer o card do Kanban (`/crm`):**
  - Exibir pílula colorida de **Temperatura** (cor vinda do catálogo de `/configuracoes`), **Valor Orçado** (ou **Valor Vendido** se ganho), **Qtd. de retornos** e **Dias desde o 1º atendimento**.
- [ ] **T4.7 — Evoluir o `LeadDrawer` (`inertia/pages/crm/index.tsx`):**
  - **Bloco Temperatura & Previsão:** seleção rápida em botões coloridos com as temperaturas ativas de `/configuracoes` + campo `Previsão de fechamento (Mês/Ano)` + atalho *"Configurar ↗"* para gestores + mini histórico de mudanças de temperatura.
  - **Bloco Orçamentos (Versões):** exibe valor vigente, botão `+ Novo Orçamento / Revisão` (modal/inline pedindo valor + motivo de revisão a partir da v2) e lista das versões anteriores (mostrando evolução v1 → vN).
  - **Botão `Registrar Venda` (para Móveis Soltos e fechamento rápido):** abre modal solicitando `Valor Vendido (R$)`, `Qtd. de Peças/Ambientes`, `Data da Venda` (padrão hoje) e observação; já mostra em tempo real o `% de Aproveitamento` sobre o valor orçado!
  - **Modal de Perda atualizado:** substitui texto livre por seleção do catálogo `motivosPerdaCatalogo` (exibindo campo obrigatório de Concorrente apenas se `exigeConcorrente = true` + campo opcional de valor concorrente/pretendido).
  - Sincronização cross-tab ativa via `useSincronizarCatalogos(['temperaturasCatalogo', 'motivosPerdaCatalogo', ...])`.

### 2.4. Testes Automatizados & Verificação
- [ ] **T4.8 — Criar testes funcionais Japa (`tests/functional/leads_orcamentos_temperatura_fechamento.spec.ts`):**
  - Alteração de temperatura grava registro imutável em `historico_temperaturas_lead` e recusa temperatura inativa.
  - Criação de v1 de orçamento (sem exigir motivo) e v2 (exigindo `motivoRevisao`), atualizando `lead.valorOrcado`.
  - Fechamento direto de venda em `Móveis Soltos` gravando `valorVendido`, `quantidadeItens`, `dataFechamentoPerda`, movendo para `soltos_vendido` e gravando histórico.
  - Perda exigindo `motivoPerdaId` ativo e exigindo `concorrentePerdido` quando `exigeConcorrente = true`.
- [ ] **T4.9 — Rodar `npm run typecheck`, `npm run build` e testes Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Ao abrir qualquer card no CRM, a vendedora vê e altera Temperatura, lança/revisa Orçamento (com histórico v1, v2...) e vê `Nº de retornos` + `Dias desde 1º atend.`.
2. Para um card de **Móveis Soltos**, ela consegue ir de `Atendimento` → `Orçamento Enviado` → `Vendido` informando Valor Vendido, Qtd de Peças e Data da Venda **sem criar Briefing/Projeto 3D**.
3. Ao arrastar para `Perdido`, o sistema exige um motivo ativo do catálogo de `/configuracoes` e pede o concorrente quando aplicável.
4. Criar ou editar uma Temperatura em `/configuracoes` reflete imediatamente no `LeadDrawer` sem recarregar a página.
