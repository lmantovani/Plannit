# Subplano — Etapa 05: Aba Própria de Follow-up Ativo (`/follow-ups`)

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 04](./04-temperatura-orcamentos-fechamento-soltos-e-perdas.md)  
> **Substitui na Planilha:** Aba `Follow-up` (`TESTE PLANILHA LIVIA.xlsx`) + colunas `Próx. Follow-up` e `Atraso Follow-up`

---

## 1. Objetivo e Valor Entregue

Entregar à vendedora e aos gestores uma **tela dedicada no menu lateral (`/follow-ups`)** que funciona como a lista de prioridades diária do comercial — exatamente como a aba `Follow-up` da planilha, mas interativa e sem fórmulas quebradas:

1. **Ordenação automática de urgência:** exibe todos os leads/oportunidades em aberto (não vendidos nem perdidos), **do follow-up mais atrasado para o mais distante**, destacando atrasos em vermelho com contagem exata de dias (`Atraso (dias)`);
2. **Badge de alerta na Sidebar:** mostra em tempo real quantos follow-ups estão vencidos (para a carteira do vendedor ou equipe do gestor);
3. **Sugestão inteligente de próxima data:** ao alterar a Temperatura (ou ao criar um orçamento), o sistema sugere automaticamente `Próx. Follow-up` usando `prazo_followup_dias` configurado em `/configuracoes?tab=temperaturas` (ex.: Quente +3d, Morno +10d, Frio +21d), aceitando override manual (ex.: *"Retorno a pedido do cliente"* com motivo, sem contar atraso indevido);
4. **Ação em 1 clique na própria tela:** botão `Registrar Retorno` abre modal rápido para anotar o que aconteceu (grava em `InteracaoLead`), atualizar temperatura/valor se mudou e já definir o próximo follow-up — sem precisar navegar de volta ao Kanban.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T5.1 — Criar migration adicionando campos de follow-up na tabela `leads`:**
  - `proximo_followup_em`: `date` nullable (data do próximo contato).
  - `followup_motivo_prazo`: `varchar(200)` nullable (opcional: usado quando o cliente pede retorno numa data distante, ex.: *"Cliente retorna de viagem em 15/12"*).
  - Índice em `(vendedor_id, proximo_followup_em)` para listagem rápida.
- [ ] **T5.2 — Executar `node ace migration:run`.**

### 2.2. Backend — Controller, Rotas, Permissões RBAC e Contador Global
- [ ] **T5.3 — Registrar permissões RBAC** em `app/models/perfil_permissao.ts` e `database/seeders/perfil_permissoes_seeder.ts`:
  - `followups.visualizar` (padrão: Diretoria, Gerente Comercial, Vendedor).
- [ ] **T5.4 — Criar `app/controllers/followups_controller.ts` e rotas em `start/routes.ts`:**
  - `GET /follow-ups`:
    - Busca todos os leads **em aberto** (etapas do tipo `'aberta'`, excluindo ganhos, perdidos e descartes rápidos de showroom).
    - **Isolamento por perfil:** `vendedor` vê apenas sua carteira (`vendedor_id = user.id`); Diretoria/Gerente Comercial veem todos e podem filtrar por vendedor.
    - Filtros: `situacao` (`todos` | `atrasados` | `hoje` | `proximos_7d` | `sem_data`), `segmento`, `temperaturaId`, `vendedorId`, busca por cliente/produto.
    - Ordenação padrão idêntica à planilha: **1º vencidos (mais atrasados no topo) → 2º hoje → 3º futuros mais próximos → 4º sem data de follow-up**.
    - KPIs de topo: `Atrasados`, `Para Hoje`, `Próximos 7 dias`, `Sem data definida`, `Valor em Aberto na Fila (R$)`.
    - Preload de `temperatura`, `vendedor`, `arquiteto`, `interacoes` (última interação + contagem `totalRetornos`).
  - `POST /follow-ups/:leadId/registrar-retorno`:
    - Em `db.transaction`: cria `InteracaoLead` (tipo + resumo + opcional salvar no Prontuário), atualiza `lead.proximoFollowupEm`, `lead.ultimaInteracaoEm`, e se alterada a temperatura, grava `HistoricoTemperaturaLead`.
    - Suporta Inertia (`flash('success')` + `redirect().back()`) e `wantsJson()`.
  - `PATCH /crm/leads/:id/followup`: atalho para atualizar apenas `proximoFollowupEm` e `followupMotivoPrazo` direto do `LeadDrawer` no CRM.
- [ ] **T5.5 — Compartilhar contador de follow-ups vencidos** em `app/middleware/inertia_middleware.ts` (ou query leve cacheada/rápida para usuários com permissão) para exibir o badge na Sidebar sem sobrecarregar requisições.

### 2.3. Frontend — Nova Página `inertia/pages/followups/index.tsx` + Sidebar + Integração no CRM
- [ ] **T5.6 — Adicionar item `Follow-ups` na Sidebar (`inertia/layouts/app_layout.tsx`)** logo abaixo de `CRM / Leads`, com badge vermelho quando houver atrasos > 0.
- [ ] **T5.7 — Criar `inertia/pages/followups/index.tsx`:**
  - Cards KPI no topo (clicáveis como filtro rápido: `Atrasados`, `Hoje`, `Próximos 7 dias`, `Sem Data`).
  - Barra de filtros (Busca por cliente/produto, Segmento, Temperatura, Vendedor com `BuscaAutocomplete` para gestores).
  - Tabela operacional limpa seguindo o design system (`.table-base`), exibindo:
    - **Cliente** (+ Especificador se houver + Produto buscado)
    - **Segmento** (badge `Soltos` / `Planejados`)
    - **Etapa atual**
    - **Temperatura** (badge colorido dinâmico)
    - **Valor Orçado**
    - **Próx. Follow-up** & **Atraso (dias)** (destaque vermelho quando atrasado, âmbar se hoje, neutro se futuro)
    - **Última interação / Nº retornos**
    - **Ações:** botão `Registrar Retorno` (modal rápido com atalhos de data `+3d`, `+7d`, `+10d`, `+15d`, `+21d` ou data livre) + link para abrir o card no `/crm`.
- [ ] **T5.8 — Integrar `Próx. Follow-up` no `LeadDrawer` e cards do `/crm`:**
  - Exibir data e alerta de atraso no card do Kanban.
  - Permitir definir/alterar `Próx. Follow-up` ao registrar interação ou alterar temperatura no `LeadDrawer` (já sugerindo a data pelo `prazoFollowupDias` da temperatura).

### 2.4. Testes Automatizados & Verificação
- [ ] **T5.9 — Criar testes funcionais Japa (`tests/functional/followups.spec.ts`):**
  - Ordenação correta (atrasado > hoje > futuro > sem data), excluindo leads vendidos/perdidos/descartados.
  - Isolamento: vendedor A não vê follow-ups do vendedor B; gestor vê ambos e filtra por vendedor.
  - Registrar retorno atualiza `proximoFollowupEm`, incrementa interações e grava `HistoricoTemperaturaLead` se a temperatura mudar.
- [ ] **T5.10 — Rodar `npm run typecheck`, `npm run build` e testes Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Menu lateral exibe **Follow-ups** com badge numérico quando há follow-ups atrasados.
2. A página `/follow-ups` lista leads abertos do mais atrasado para o mais distante, com destaque visual vermelho nos vencidos.
3. Clicar em `Registrar Retorno` permite gravar o contato, ajustar temperatura e agendar o próximo follow-up em poucos segundos sem sair da tela.
4. Ao trocar a temperatura de um lead no CRM, o sistema já sugere automaticamente a próxima data de follow-up com base no prazo configurado em `/configuracoes`.
