# Subplano — Etapa 06: Metas Mensais por Segmento e Novo Painel Comercial (`/dashboard`)

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 04](./04-temperatura-orcamentos-fechamento-soltos-e-perdas.md) e [Etapa 05](./05-modulo-followup-ativo.md)  
> **Substitui na Planilha:** Abas `Metas`, `Dashboard` (`TESTE PLANILHA LIVIA.xlsx`) e aba `RESUMO` (`MAI 2026 Livia.xlsx`) — **Marco de Aposentadoria do Excel**

---

## 1. Objetivo e Valor Entregue

Entregar **100% da camada gerencial das planilhas dentro do Plannit**, permitindo que vendedoras, gerentes e diretoria acompanhem em tempo real:

1. **Gestão de Metas Mensais de Vendas (R$)** por **Vendedor × Ano/Mês × Segmento (`Móveis Soltos` e `Móveis Planejados`)**;
2. **Painel Comercial Completo no `/dashboard`** (em aba dedicada *"Painel Comercial"* ao lado da aba existente *"Operação & Projetos 3D"* para preservar os alertas RN016 e WIP dos projetistas):
   - Filtros: **Ano**, **Período** (`Ano todo`, mês específico ou intervalo personalizado `De` / `Até`) e **Vendedor** (gestor vê consolidado da loja ou filtra por vendedora; vendedora vê os próprios indicadores);
   - Tabela comparativa completa **Móveis Soltos | Móveis Planejados | Total**:
     - **Volume:** Atendimentos, Orçamentos feitos, Vendas, Itens/Ambientes vendidos;
     - **Receita:** Valor vendido, Valor vendido c/ especificador, Ticket médio, Média de itens por venda;
     - **Conversão & Eficiência:** Qualificação (`Atend. → Orçamento`), Conversão (`Orçamento → Venda`), Aproveitamento (`Vendido / Orçado`), `% venda c/ especificador`, Tempo médio de ciclo (dias);
     - **Pipeline em Aberto & Projeção:** Total em aberto por cada Temperatura cadastrada + **Projeção Ponderada do Mês** ($\text{Realizado} + \sum \text{Valor Orçado} \times \% \text{Probabilidade}$, marcada como *estimativa inicial* conforme princípio da Spec v1) + Valor perdido;
     - **Meta vs. Realizado:** Meta do período (`Soltos`, `Planejados`, `Total`), `% atingido`, Quanto falta e Ritmo diário necessário;
   - Blocos visuais laterais/inferiores: **Procedência dos Clientes**, **Motivos de Perda**, **Evolução Mensal de Vendas (Jan–Dez, Soltos vs. Planejados)** e **Funil do Período**.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T6.1 — Criar migration da tabela `metas_vendas`:**
  - `id`, `vendedor_id` (integer unsigned FK → `users.id`), `ano` (integer, ex.: `2026`), `mes` (integer 1–12), `meta_soltos` (decimal 14,2 default `0`), `meta_planejados` (decimal 14,2 default `0`), `configurado_por_id` (integer unsigned nullable FK → `users.id`), `created_at`, `updated_at`.
  - Constraint `UNIQUE (vendedor_id, ano, mes)`.
- [ ] **T6.2 — Executar `node ace migration:run` e criar model `app/models/meta_venda.ts`.**

### 2.2. Backend — Serviço Analítico, Metas e `DashboardController`
- [ ] **T6.3 — Registrar permissão RBAC** `metas.gerenciar` (padrão: Diretoria e Gerente Comercial) em `perfil_permissao.ts` e `perfil_permissoes_seeder.ts`.
- [ ] **T6.4 — Criar serviço de domínio `app/services/painel_comercial_service.ts`:**
  - Centraliza todos os cálculos para garantir consistência matemática, legibilidade e testabilidade unitária/funcional:
    - Separa claramente **Atendimentos** (oportunidades + passagens na loja sem duplicar folgas/feriados!) de **Oportunidades Novas**;
    - Quebra todos os números por `moveis_soltos`, `moveis_planejados` e `total` (lembrando RN-L23: nunca somar peças com ambientes sem identificar);
    - Para **Móveis Planejados**, considera tanto o fechamento no `Lead` quanto o `valorContrato` / `valorTotalFechamento` em `Projeto`/`Fechamento` sem contar em duplicidade;
    - Calcula `aproveitamentoPct`, `conversaoPct`, `qualificacaoPct`, `ticketMedio`, `mediaItensPorVenda`, `pctVendaComEspecificador`, `tempoMedioCicloDias`;
    - Calcula **Pipeline em Aberto** agrupado dinamicamente pelas temperaturas de `temperaturas_orcamento_catalogo` e a **Projeção Ponderada** usando `probabilidadeFechamentoPct` de cada temperatura;
    - Consolida `procedencias`, `motivosPerda`, `vendasPorMes` (Jan–Dez, Soltos vs. Planejados) e `meta` vs. `realizado`.
- [ ] **T6.5 — Criar endpoints de Metas Mensais** (em `MetasVendasController` ou em `DashboardController`/`ConfiguracoesController` com permissão `metas.gerenciar`):
  - `GET /metas-vendas` (ou aba dedicada em `/configuracoes?tab=metas` + acesso rápido no Painel Comercial) para visualizar e lançar a grade anual (Jan–Dez) por vendedor (`Meta Soltos` e `Meta Planejados`).
  - `PUT /metas-vendas` (batch save do ano selecionado por vendedor, com VineJS validator, suporte `wantsJson()` e flash).
- [ ] **T6.6 — Evoluir `app/controllers/dashboard_controller.ts`:**
  - Aceitar query params: `ano`, `mes` (`0` = ano todo, ou `1..12`), `vendedorId` (ignorado e forçado para `user.id` se perfil for `VENDEDOR`), `aba` (`comercial` | `operacional`).
  - Chamar `PainelComercialService` e preservar todos os dados atuais de Projetos 3D / RN016 / WIP na aba `operacional`.

### 2.3. Frontend — Novo `/dashboard` e Tela de Metas Mensais
- [ ] **T6.7 — Evoluir `inertia/pages/dashboard.tsx` com 2 abas limpas:**
  - **Aba 1: Painel Comercial (padrão para Comercial/Diretoria):**
    - Barra de filtros no topo: `Ano` (`2025`, `2026`, `2027`...), `Período` (`Ano todo` ou `Jan..Dez`), e `Vendedor` (`BuscaAutocomplete`, visível para gestores).
    - **Cards de destaque no topo:** Faturamento Total + `% Meta`, Projeção Ponderada do Mês *(com selo "estimativa inicial" e tooltip da fórmula)*, Pipeline em Aberto e Taxa de Conversão.
    - **Tabela Principal (fiel à aba `Dashboard` da planilha):** colunas `Indicador | Móveis Soltos | Móveis Planejados | Total` agrupadas em seções (*Volume*, *Receita*, *Conversão & Eficiência*, *Pipeline em Aberto*, *Meta*).
    - **Blocos Analíticos:**
      - Gráfico/barras de **Vendas por Mês (Jan–Dez — Soltos vs. Planejados)**;
      - **Procedência dos Clientes** (ranking por origem);
      - **Motivos de Perda** (ranking por catálogo de motivos);
      - **Funil do Período** (`Atendimentos → Orçamentos → Vendas` por segmento).
  - **Aba 2: Operação & Projetos 3D:** mantém 100% do painel existente (Alertas RN016, Fila de Projetistas WIP, Projetos Recentes).
- [ ] **T6.8 — Criar interface de Gestão de Metas Mensais** (ex.: modal/aba em `/configuracoes?tab=metas` acessível também via botão `Gerenciar Metas` no Painel Comercial para Diretoria/Gerente):
  - Seletor de `Vendedor` + `Ano` + tabela editável dos 12 meses (`Meta Móveis Soltos` | `Meta Móveis Planejados` | `Total Mensal` + `Total Anual` automático).

### 2.4. Testes Automatizados & Verificação
- [ ] **T6.9 — Criar testes funcionais Japa (`tests/functional/metas_e_painel_comercial.spec.ts`):**
  - Salvar metas mensais por vendedor/segmento (Diretoria/Gerente `200`, Vendedor comum `403`).
  - Validar todos os cálculos do `PainelComercialService` com massa controlada (Soltos vs. Planejados, com/sem especificador, pipeline por temperatura + projeção ponderada, motivos de perda, procedência, `% meta`).
  - Validar isolamento de perfil: vendedor só recebe os próprios números mesmo tentando passar `?vendedorId=<outro>`.
- [ ] **T6.10 — Rodar `npm run typecheck`, `npm run build` e testes Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Gestor lança as metas de 2026 (`Soltos` e `Planejados`) para uma vendedora e o Painel Comercial calcula imediatamente o `% de atingimento` mensal e anual.
2. Todos os indicadores das abas `Dashboard` e `RESUMO` das planilhas da Lívia estão visíveis e filtráveis por Ano, Mês e Vendedor no `/dashboard`.
3. Vendedora logada enxerga exclusivamente os próprios números; Diretoria e Gerente veem consolidado da loja ou individual por vendedora.
4. A aba operacional (Projetos 3D / RN016 / WIP) segue intacta e funcional.
5. **Marco atingido:** a loja já pode operar sem nenhuma das 5 abas das planilhas Excel.
