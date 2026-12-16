# Plano Orquestrador — Unificação Comercial e Substituição das Planilhas no Plannit

> **Projeto:** Plannit — Líder Móveis Planejados  
> **Base de Referência:** Planilhas reais (`TESTE PLANILHA LIVIA.xlsx` e `MAI 2026 Livia.xlsx`), Especificação v1 (Thiago Ribeiro), Reunião de Alinhamento (05/Nov/2026) e **Reunião de Revisão Comercial (26/Nov/2026)**  
> **Estratégia de Execução:** Desenvolvimento incremental em **etapas pequenas, independentes e revisáveis**, cada uma em sua própria branch/commit com valor funcional imediato e testes automatizados.  
> **Wireframe de Validação (Etapa 06A/6B):** [wireframe-vendedor-metas.html](./wireframe-vendedor-metas.html)

---

## 1. Objetivo Estratégico

Unificar toda a rotina comercial da loja (recepção, showroom, móveis soltos, móveis planejados, follow-ups, performance individual do vendedor, metas sazonais e indicadores gerenciais) dentro do **Plannit**, aposentando definitivamente o controle paralelo em Excel sem perder governança, qualidade de código nem rastreabilidade.

### Decisões de Negócio já Alinhadas
- **Móveis Soltos vs. Móveis Planejados:**
  - **Móveis Soltos:** orçamento e fechamento (`Valor Orçado`, `Valor Vendido`, `Qtd de Peças`, `Data da Venda`) acontecem **direto no card do CRM**, sem passar por Briefing Técnico, Fila 3D ou Render.
  - **Móveis Planejados:** mantém o fluxo técnico completo (`CRM → Briefing → Fila 3D → Projeto → Fechamento / Handoff RN006`).
  - **Cliente comprando ambos:** gera **duas oportunidades/cards separados** (um para Soltos, outro para Planejados) vinculados ao mesmo `Cliente`.
- **Origem / Procedência:** mantém o padrão atual de 1 campo de Origem parametrizável em `/configuracoes` (enriquecido com `WhatsApp`, `E-mail`, `Captação` e `Porta / Showroom`), **desacoplando** o vínculo do Especificador da origem (permitindo cliente de Porta/Instagram com arquiteto vinculado).
- **Telefone na criação do Lead:** **opcional** na entrada rápida (exigido apenas onde fizer sentido na qualificação/conversão).
- **Pendência Pós-Atendimento na Fila (Reunião 26/11):** quando outro usuário (Recepção/Gestor) encerra na Fila um atendimento de outro vendedor, o padrão é o botão rápido *"Concluir e gerar pendência p/ o vendedor"* (liberando a fila imediatamente e alertando o vendedor responsável para completar cadastro/descarte), mantendo a opção de já preencher o desfecho caso saiba.
- **Temperatura de Orçamento:** padrão inicial `Quente`, `Morno` e `Frio`, **100% parametrizável em `/configuracoes`** (cor, ordem, probabilidade de fechamento e prazo padrão de follow-up), exibida como etiqueta colorida tanto no **Kanban/Lista do CRM** (com filtros) quanto na **visão administrativa/planilhada do vendedor**.
- **Pipeline Qualificado (Estimado — Planejados) (Reunião 26/11):** o valor estimado pós-qualificação RN001 de Móveis Planejados é exibido em indicador próprio separado de *Orçamentos Formais em Aberto*, evitando distorcer taxas de conversão e projeção ponderada.
- **Métricas de Performance do Vendedor (Reunião 26/11):** ao clicar no vendedor na Fila de Atendimento, abre a janela detalhada com orçamentos em aberto por temperatura (`Qtd` + `R$`), perdidos, taxa de conversão (`Vendas ÷ Atendimentos`), ticket médio (`Valor Vendido ÷ Vendas`), `Itens ÷ Vendas` (Soltos), `Ambientes Fechados ÷ Vendas` (Planejados), **Índice de Aproveitamento de Ambientes** (`Ambientes Fechados ÷ Ambientes do Projeto`), canais/origens, motivos de perda e progresso na meta.
- **Metas Sazonais & Empresa vs. Equipe (Reunião 26/11):** separa **Meta Global da Empresa** da **Soma das Metas Distribuídas à Equipe** (permitindo distribuir ex.: R$ 15M para meta global de R$ 10M), com distribuição anual igualmente ou por pesos de sazonalidade (trimestral/mensal) ajustáveis mês a mês, visões **Mensal / Trimestral / Anual** e gráfico **Realizado × Linha da Meta**.
- **Follow-up Ativo:** **aba/página própria `/follow-ups`** no menu lateral (com badge de atrasados), conectada diretamente aos cards do CRM.

---

## 2. Mapa Visual e Ordem de Execução

```mermaid
flowchart TD
    F0["Concluído: Fila de Atendimento<br/>(/atendimentos/fila)"] --> E01["Etapa 01: Catálogos Comerciais<br/>(/configuracoes)"]
    E01 --> E02["Etapa 02: Segmento Soltos/Planejados,<br/>Quadro Móveis Soltos e CRM Flexível"]
    E02 --> E03["Etapa 03: Descarte Rápido de Showroom,<br/>Integração Fila → CRM e Pendência Vendedor"]
    E03 --> E04["Etapa 04: Temperatura (Kanban+Lista), Orçamentos,<br/>Ambientes do Projeto/Fechados e Perda Padronizada"]
    E04 --> E05["Etapa 05: Aba Própria de Follow-up Ativo<br/>(/follow-ups)"]
    E05 --> W06["Marco: Validação do Wireframe<br/>(Vendedor + Metas com Thiago)"]
    W06 --> E06A["Etapa 06A: Janela Detalhada de Performance<br/>do Vendedor (a partir da Fila)"]
    E06A --> E06B["Etapa 06B: Metas Sazonais (Empresa vs. Equipe)<br/>e Painel Comercial (/dashboard)"]
    E06B --> E07["Etapa 07: Histórico Unificado<br/>na Ficha do Cliente (/clientes/:id)"]
    E07 --> E08["Etapa 08: Ausências/Folgas, Validação de Venda<br/>(Tabela/Desconto) e Rateio de Comissões"]
```

> **Marco de Aposentadoria do Excel:** Ao finalizar a **Etapa 06B**, **100% das 5 abas** de `TESTE PLANILHA LIVIA.xlsx` (`Lançamentos`, `Dashboard`, `Follow-up`, `Metas` e `Base de Apoio`) e `MAI 2026 Livia.xlsx` estarão substituídas pelo Plannit, acrescidas da visão individual do vendedor e da gestão sazonal de metas definidas em 26/11. As **Etapas 07 e 08** entregam a Ficha 360º do Cliente e a governança financeira/RH (revisão futura conforme alinhado com Thiago).

---

## 3. Painel de Controle das Etapas (Checklist Mestre)

| Etapa | Subplano | Status | Aba da Planilha / Requisito Substituído | Branch Sugerida |
| :---: | :--- | :---: | :--- | :--- |
| **00** | Fila de Atendimento dos Vendedores (`/atendimentos/fila`) | ✅ Concluída | Fluxo da Porta / Rodízio da Vez | `feature/fila-atendimentos` |
| **01** | [01-catalogos-comerciais-configuracoes.md](./01-catalogos-comerciais-configuracoes.md) | ✅ Concluída | Aba `Base de Apoio` (Temperaturas, Motivos de Perda, Categorias de Produto, Origens) | `feature/etapa-01-catalogos-comerciais` |
| **02** | [02-segmento-moveis-soltos-e-crm-flexivel.md](./02-segmento-moveis-soltos-e-crm-flexivel.md) | ✅ Concluída | Colunas `Segmento`, `Produto buscado`, `Tem espec.?` + Quadro **Móveis Soltos** | `feature/etapa-02-segmento-moveis-soltos` |
| **03** | [03-descarte-rapido-showroom-e-integracao-fila.md](./03-descarte-rapido-showroom-e-integracao-fila.md) | 🔄 Em revisão | Descarte rápido de showroom + integração Fila → CRM + **Pendência p/ vendedor quando terceiro conclui** | `feature/etapa-03-descarte-rapido-showroom` |
| **04** | [04-temperatura-orcamentos-fechamento-soltos-e-perdas.md](./04-temperatura-orcamentos-fechamento-soltos-e-perdas.md) | ⬜ Pendente | Aba `Lançamentos` completa (`Temperatura` Kanban+Lista, `Valor Orçado`, `Valor Vendido`, `Ambientes Projeto vs. Fechados`, `Motivo Perda`, `Ciclo`) | `feature/etapa-04-orcamentos-temperatura-fechamento` |
| **05** | [05-modulo-followup-ativo.md](./05-modulo-followup-ativo.md) | ⬜ Pendente | Aba `Follow-up` (fila ordenada por atraso em vermelho + remarcação rápida + sugestão por temperatura) | `feature/etapa-05-followup-ativo` |
| **06A** | [06-metas-mensais-e-painel-comercial-dashboard.md](./06-metas-mensais-e-painel-comercial-dashboard.md) | ⬜ Pendente | **Janela de Performance do Vendedor** (clicando na Fila): Orçamentos por temperatura, Pipeline Pós-Qualificação, Conversão, Ticket, Itens/Ambientes por venda, Aproveitamento de Ambientes, Canais, Perdas, Visão Planilhada/Exportação | `feature/etapa-06a-performance-vendedor` |
| **06B** | [06-metas-mensais-e-painel-comercial-dashboard.md](./06-metas-mensais-e-painel-comercial-dashboard.md) | ⬜ Pendente | **Metas Sazonais (Empresa vs. Equipe, Mensal/Trimestral/Anual)** + Gráfico Realizado × Meta + Painel Comercial Consolidado (`/dashboard`) | `feature/etapa-06b-metas-sazonais-painel` |
| **07** | [07-historico-unificado-ficha-cliente.md](./07-historico-unificado-ficha-cliente.md) | ⬜ Pendente | Timeline consolidada em `/clientes/:id` + proteção de carteira (RN-L30) | `feature/etapa-07-historico-unificado-cliente` |
| **08** | [08-ausencias-validacao-vendas-tabela-e-rateio-comissoes.md](./08-ausencias-validacao-vendas-tabela-e-rateio-comissoes.md) | ⬜ Pendente | Folgas/Ausências (RH/meta) + Venda Declarada/Confirmada + Preço de Tabela + Rateio 60/40 *(revisão futura)* | `feature/etapa-08-governanca-vendas-ausencias` |

---

## 4. Regras de Governança e Ciclo de Revisão por Etapa

Para manter total controle do código e evitar alterações grandes demais de uma só vez, **toda etapa segue obrigatoriamente este ritual**:

1. **Alinhamento antes de codar:** abrir o subplano da etapa atual e confirmar eventuais ajustes finos de regra ou layout (na Etapa 06A/6B, validar antes o wireframe [wireframe-vendedor-metas.html](./wireframe-vendedor-metas.html) com o Thiago).
2. **Branch dedicada por etapa:** criar a branch da etapa a partir da última etapa aprovada.
3. **Padrões técnicos obrigatórios do Plannit:**
   - Migrations com `up`/`down` + `node ace migration:run` (nunca editar `database/schema.ts` manualmente).
   - Novos catálogos seguem estritamente as skills `parametrizacao-campos-configuracoes` e `sincronizacao-catalogos-configuracoes` (`useSincronizarCatalogos`, `notifyCatalogoUpdate`, validação `.exists()` de ativos no VineJS, atalho *"Configurar ↗"* para gestores).
   - Novas rotas/telas restritas registradas na Matriz Dinâmica de Permissões (`rbac-permissoes-dinamicas`).
   - Mutações respeitando o contrato Inertia + `wantsJson()` + flash apenas `'success'` / `'error'`.
4. **Portão de qualidade antes de entregar a revisão:**
   - `npm run typecheck` com **0 erros**;
   - `npm run build` concluído com sucesso;
   - Testes funcionais Japa da etapa (e regressão dos módulos tocados) **100% passando**;
   - Atualização do `AGENTS.md` quando houver mudança arquitetural relevante.
5. **Revisão funcional pelo usuário:** você testa na interface, aprova ou pede ajustes finos, comitamos a etapa e só então avançamos para o próximo subplano.
