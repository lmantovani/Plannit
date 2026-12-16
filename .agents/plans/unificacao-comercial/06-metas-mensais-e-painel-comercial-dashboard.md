# Subplano — Etapa 06 (6A e 6B): Janela de Performance do Vendedor, Metas Sazonais e Painel Comercial (`/dashboard`)

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 04](./04-temperatura-orcamentos-fechamento-soltos-e-perdas.md) e [Etapa 05](./05-modulo-followup-ativo.md)  
> **Wireframe de Validação Prévia (Reunião 26/11):** [wireframe-vendedor-metas.html](./wireframe-vendedor-metas.html) — *validar com o Thiago Aguiar antes de iniciar a codificação!*  
> **Substitui na Planilha / Reunião:** Abas `Metas`, `Dashboard` (`TESTE PLANILHA LIVIA.xlsx`), aba `RESUMO` (`MAI 2026 Livia.xlsx`) + **Reunião 26/Nov** (Janela de Performance clicando no vendedor na Fila + Aproveitamento de Ambientes + Pipeline Pós-Qualificação + Sazonalidade de Metas e Meta Empresa vs. Equipe) — **Marco de Aposentadoria do Excel**

---

## 1. Objetivo e Divisão em 2 Sub-entregas Revisáveis

Para manter revisões pequenas e organizadas (conforme alinhado), a Etapa 06 é dividida em **duas branches sequenciais**:

- **Sub-etapa 6A (`feature/etapa-06a-performance-vendedor`) — Serviço Analítico + Janela Detalhada de Performance do Vendedor:**
  - Cria o núcleo de cálculo (`PainelComercialService`) e a tabela base de metas (`metas_vendas`) + a **Janela/Painel Detalhado do Vendedor**, aberta ao clicar no nome de qualquer vendedor na **Fila de Atendimento (`/atendimentos/fila`)** (e também acessível pelo `/dashboard`).
  - Entrega todas as métricas pedidas pelo Thiago na reunião de 26/11 (filtráveis por período e segmento), incluindo:
    - **Orçamentos em Aberto** (`Qtd` + `R$`) quebrados dinamicamente por cada Temperatura de `/configuracoes` (`Quente`, `Morno`, `Frio`) + **Previsão Ponderada**;
    - **Pipeline Qualificado (Estimado — Móveis Planejados)** em indicador próprio separado dos orçamentos formais (soma do `orcamentoEstimado` de leads qualificados ainda sem proposta 3D final);
    - **Perdidos** (`Qtd` + `R$` + ranking de motivos de perda);
    - **Taxa de Conversão:** `Vendas ÷ Atendimentos` (exibindo também `Qualificação = Orçamentos ÷ Atendimentos` e `Fechamento = Vendas ÷ Orçamentos` no detalhe do funil);
    - **Ticket Médio:** `Valor Vendido ÷ Qtd. de Vendas`;
    - **Itens por Venda (Móveis Soltos):** `Total de Itens Vendidos ÷ Qtd. de Vendas`;
    - **Ambientes por Venda (Móveis Planejados):** `Total de Ambientes Fechados ÷ Qtd. de Vendas`;
    - **Índice de Aproveitamento de Ambientes (Móveis Planejados):** `Ambientes Fechados ÷ Ambientes do Projeto` (ex.: 18 fechados de 24 ambientes trazidos = 75%);
    - **Atendimentos por Canal / Origem** (destacando 1º atendimento vs. retorno);
    - **Progresso da Meta** (valor fechado vs. meta do mês/trimestre/ano);
    - **Visão Planilhada / Administrativa** dos orçamentos e atendimentos do vendedor com filtro por temperatura (`Quente` / `Morno` / `Frio` / `Perdidos` / `Fechados`) e **exportação CSV/XLSX**.

- **Sub-etapa 6B (`feature/etapa-06b-metas-sazonais-painel`) — Gestão Avançada de Metas Sazonais & Novo Painel Comercial (`/dashboard`):**
  - **Meta Global da Empresa vs. Soma das Metas da Equipe:** permite cadastrar separadamente a Meta Global da Loja (`metas_empresa`) e as metas individuais dos vendedores (`metas_vendas`), **sem bloquear** quando a soma das metas da equipe for maior que a meta da empresa (ex.: R$ 15M distribuídos à equipe para uma meta global de R$ 10M), exibindo o comparativo claramente.
  - **Distribuição Anual com Sazonalidade e Ajuste Livre:** informa a meta anual e distribui igualmente (`÷ 12`) ou por **pesos sazonais por trimestre/mês** (ex.: reduzindo meses mais fracos como dezembro e redistribuindo o valor nos demais meses), mantendo **edição manual livre de qualquer mês** (inclusive ao reavaliar a projeção ponderada no fechamento do mês).
  - **Acompanhamento Mensal, Trimestral e Anual** (permitindo ver compensação de meses mais fracos dentro do trimestre/ano) + **Gráfico Realizado × Linha da Meta (Jan–Dez)**.
  - **Painel Comercial Completo no `/dashboard`** em aba dedicada (*"Painel Comercial"*) ao lado da aba *"Operação & Projetos 3D"* (preservando 100% dos alertas RN016 e WIP dos projetistas).

---

## 2. Tarefas Específicas — Sub-etapa 6A (Performance do Vendedor)

### 2.1. Banco de Dados & Serviço Analítico
- [ ] **T6A.1 — Criar migration das tabelas de metas:**
  - `metas_vendas`: `id`, `vendedor_id` (FK `users.id`), `ano` (integer), `mes` (integer 1–12), `meta_soltos` (decimal 14,2 default `0`), `meta_planejados` (decimal 14,2 default `0`), `configurado_por_id` (FK nullable `users.id`), `created_at`, `updated_at`, `UNIQUE (vendedor_id, ano, mes)`.
  - `metas_empresa`: `id`, `ano` (integer), `mes` (integer 1–12), `meta_soltos` (decimal 14,2 default `0`), `meta_planejados` (decimal 14,2 default `0`), `configurado_por_id` (FK nullable `users.id`), `created_at`, `updated_at`, `UNIQUE (ano, mes)`.
- [ ] **T6A.2 — Executar `node ace migration:run` e criar models `app/models/meta_venda.ts` e `app/models/meta_empresa.ts`.**
- [ ] **T6A.3 — Criar serviço de domínio `app/services/painel_comercial_service.ts`:**
  - Centraliza todos os cálculos por período (`mes`, `trimestre`, `ano` ou intervalo `dataInicio`..`dataFim`), por vendedor ou consolidado da loja, sempre quebrando `moveis_soltos`, `moveis_planejados` e `total` (RN-L23: nunca somar peças de Soltos com ambientes de Planejados sem separar):
    - `atendimentos` (oportunidades + passagens na loja, quebrando `primeiroAtendimento` vs. `retorno`);
    - `orcamentosEmAberto`: `quantidade`, `valorTotal`, lista agrupada dinamicamente por `temperaturas_orcamento_catalogo` (`qtd`, `valor`, `projecaoPonderada`);
    - `pipelineQualificadoPlanejados`: `quantidade`, `valorEstimado` (leads de Planejados qualificados com `orcamentoEstimado > 0` que ainda não possuem `valorOrcado` formal);
    - `vendas`: `quantidade`, `valorVendido`, `valorComEspecificador`, `pctVendaComEspecificador`;
    - `taxaConversaoPct` (`vendas / atendimentos * 100`), `qualificacaoPct` (`orcamentos / atendimentos * 100`), `conversaoOrcamentoPct` (`vendas / orcamentos * 100`), `aproveitamentoFinanceiroPct` (`valorVendido / valorOrcado * 100`);
    - `ticketMedio` (`valorVendido / qtdVendas`);
    - `itensPorVendaSoltos` (`totalPecasSoltos / qtdVendasSoltos`);
    - `ambientesPorVendaPlanejados` (`totalAmbientesFechados / qtdVendasPlanejados`);
    - `aproveitamentoAmbientesPct` (`totalAmbientesFechados / totalAmbientesProjeto * 100`);
    - `perdidos` (`quantidade`, `valor`, ranking de `motivosPerda`), `canaisOrigem` (ranking por origem ativa), `tempoMedioCicloDias`;
    - `metas`: realizado vs. meta do **Mês**, **Trimestre** e **Ano** (vendedor + comparativo Empresa vs. Equipe quando consolidado).

### 2.2. Backend & Frontend — Janela de Performance do Vendedor
- [ ] **T6A.4 — Criar endpoint `GET /atendimentos/fila/vendedor/:id/performance` (e/ou `/comercial/vendedores/:id/performance`) + exportação CSV:**
  - **Isolamento por perfil:** Vendedor comum só pode consultar o próprio `id` (`403` para outro vendedor); Diretoria e Gerente Comercial consultam qualquer vendedor.
  - Suporta filtros `periodo` (`mes` | `trimestre` | `ano` | `personalizado`), `ano`, `mes`, `trimestre`, `dataInicio`, `dataFim`, `segmento`, `temperaturaId` e `?export=csv`.
- [ ] **T6A.5 — Implementar a Janela/Drawer/Modal Detalhado de Performance do Vendedor a partir da Fila (`/atendimentos/fila`):**
  - Tornar cada vendedor clicável na fila/lista de vendedores em `inertia/pages/atendimentos/fila.tsx` (seguindo fielmente o wireframe aprovado em [wireframe-vendedor-metas.html](./wireframe-vendedor-metas.html)).
  - Exibir todos os KPIs, cards clicáveis de Temperatura (`Quente`/`Morno`/`Frio`), card separado de **Pipeline Qualificado (Estimado — Planejados)**, barra de Meta (Mês/Trimestre/Ano), rankings de Motivos de Perda e Canais, e a tabela planilhada filtrável com botão de exportação CSV.
- [ ] **T6A.6 — Criar testes funcionais Japa (`tests/functional/performance_vendedor.spec.ts`):**
  - Validar todos os cálculos (`Vendas ÷ Atendimentos`, `Ticket Médio`, `Itens ÷ Vendas`, `Ambientes Fechados ÷ Vendas`, `Ambientes Fechados ÷ Ambientes do Projeto`, `Pipeline Qualificado Estimado` separado, `Orçamentos por Temperatura`, `Perdidos`, `Canais`).
  - Validar isolamento por perfil (`vendedor` não acessa performance de outro vendedor → `403`; Diretoria/Gerente → `200`).
  - Validar `npm run typecheck`, `npm run build` e revisão da **Sub-etapa 6A**.

---

## 3. Tarefas Específicas — Sub-etapa 6B (Metas Sazonais & Painel Comercial `/dashboard`)

### 3.1. Backend — RBAC, Gestão de Metas Sazonais e `DashboardController`
- [ ] **T6B.1 — Registrar permissão RBAC `metas.gerenciar`** (padrão: Diretoria e Gerente Comercial) em `app/models/perfil_permissao.ts` e `database/seeders/perfil_permissoes_seeder.ts`.
- [ ] **T6B.2 — Criar endpoints de Metas Mensais/Anuais (`MetasVendasController` + rotas protegidas por `metas.gerenciar`):**
  - `GET /metas-vendas?ano=2026`: retorna `metasEmpresa` (12 meses), `metasVendedores` (12 meses por vendedor ativo), resumo **Meta Empresa vs. Soma da Equipe** e **Projeção Ponderada do Mês Atual** (para auxiliar o gestor no ajuste fino).
  - `PUT /metas-vendas/empresa`: salva os 12 meses da Meta Global da Empresa (`Soltos` e `Planejados`) com VineJS validator.
  - `PUT /metas-vendas/vendedor`: salva os 12 meses de um vendedor específico (aceitando distribuição igual, distribuição por pesos sazonais ou ajuste manual livre — sem travar quando a soma da equipe superar a meta da empresa).
- [ ] **T6B.3 — Evoluir `app/controllers/dashboard_controller.ts`:**
  - Aceitar query params: `ano`, `visaoPeriodo` (`mes` | `trimestre` | `ano`), `mes` (`1..12`), `trimestre` (`1..4`), `vendedorId` (forçado para `user.id` se perfil for `VENDEDOR`), `aba` (`comercial` | `operacional`).
  - Retornar todos os indicadores consolidados via `PainelComercialService`, série mensal Jan–Dez (`realizadoSoltos`, `realizadoPlanejados`, `metaEmpresa`, `metaEquipe`) para o gráfico **Realizado × Linha da Meta**, e preservar intactos os dados da aba `operacional` (RN016 / WIP / Projetos 3D).

### 3.2. Frontend — Novo `/dashboard` e Tela de Gestão de Metas Sazonais
- [ ] **T6B.4 — Evoluir `inertia/pages/dashboard.tsx` com 2 abas limpas:**
  - **Aba 1: Painel Comercial (padrão para Comercial/Diretoria):**
    - Filtros no topo: `Ano`, `Visão` (`Mensal` | `Trimestral` | `Anual`), `Mês/Trimestre`, e `Vendedor` (`BuscaAutocomplete` para gestores, com atalho para abrir a janela detalhada do vendedor).
    - **Cards de destaque no topo:** Faturamento Realizado + `% Meta (Mês / Trimestre / Ano)`, Projeção Ponderada *(com selo "estimativa inicial" e tooltip da fórmula)*, Pipeline Qualificado (Estimado — Planejados) e Taxa de Conversão (`Vendas ÷ Atendimentos`).
    - **Gráfico Visual "Realizado × Linha da Meta (Jan–Dez)":** barras empilhadas (Soltos + Planejados) comparadas à linha da Meta (alternando entre *Meta Empresa* e *Meta Equipe*), destacando meses acima e abaixo da linha.
    - **Tabela Comparativa Principal (`Móveis Soltos | Móveis Planejados | Total`):** Volume, Receita, Conversão & Eficiência (incluindo Aproveitamento de Ambientes), Pipeline em Aberto por Temperatura e Meta vs. Realizado.
    - **Blocos Analíticos:** Procedência dos Clientes, Motivos de Perda e Funil do Período.
  - **Aba 2: Operação & Projetos 3D:** mantém 100% do painel existente (Alertas RN016, Fila de Projetistas WIP, Projetos Recentes).
- [ ] **T6B.5 — Criar interface de Gestão de Metas Sazonais** (acessível via botão `Gerenciar Metas` no Painel Comercial e em `/configuracoes?tab=metas`):
  - **Bloco 1 — Meta Global da Empresa vs. Meta Distribuída à Equipe:** exibe claramente a diferença (ex.: *Empresa R$ 10M | Equipe R$ 15M | Folga +50%*).
  - **Bloco 2 — Distribuidor Sazonal:** seleciona `Empresa` ou um `Vendedor`, informa valor anual (`Soltos` / `Planejados`), escolhe **Igual (÷12)** ou **Pesos por Trimestre (Q1/Q2/Q3/Q4)** para preencher automaticamente os 12 meses.
  - **Bloco 3 — Grade Editável (Jan–Dez):** permite ajustar qualquer mês manualmente (mostrando a projeção ponderada do mês corrente como referência) e salvar em lote.

### 3.3. Testes Automatizados & Verificação
- [ ] **T6B.6 — Criar testes funcionais Japa (`tests/functional/metas_e_painel_comercial.spec.ts`):**
  - Salvar Meta Global da Empresa e Metas dos Vendedores (inclusive com soma da equipe > meta da empresa); validar bloqueio `403` para vendedor comum.
  - Validar agregação Mensal, Trimestral e Anual + série Jan–Dez para o gráfico Realizado × Meta.
  - Validar isolamento de perfil no `/dashboard`: vendedor recebe apenas os próprios números mesmo passando `?vendedorId=<outro>`.
- [ ] **T6B.7 — Rodar `npm run typecheck`, `npm run build` e testes Japa.**

---

## 4. Critérios de Aceite para Revisão

1. **(6A)** Ao clicar em um vendedor na Fila de Atendimento (`/atendimentos/fila`), abre a janela detalhada com todas as métricas validadas no wireframe (Orçamentos por temperatura, Pipeline Pós-Qualificação separado, Taxa de Conversão `Vendas ÷ Atendimentos`, Ticket Médio, Itens/Venda, Ambientes/Venda, Aproveitamento de Ambientes, Motivos de Perda, Canais, Meta do Mês e tabela planilhada com exportação).
2. **(6B)** Gestor consegue definir a Meta Global da Empresa separada das metas distribuídas à equipe (ex.: R$ 15M na equipe para R$ 10M na empresa), aplicar sazonalidade por trimestre/mês e ajustar qualquer mês livremente.
3. **(6B)** O `/dashboard` exibe acompanhamento **Mensal, Trimestral e Anual**, o gráfico **Realizado × Linha da Meta** e todos os indicadores das abas `Dashboard` e `RESUMO` das planilhas da Lívia, preservando a aba operacional 3D/RN016.
4. **Marco atingido:** a loja já pode operar 100% sem nenhuma das 5 abas das planilhas Excel.
