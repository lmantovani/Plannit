# Subplano — Etapa 08: Ausências/Folgas, Validação de Vendas (Tabela/Desconto) e Rateio de Comissões

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 06](./06-metas-mensais-e-painel-comercial-dashboard.md)  
> **Substitui na Planilha / Reunião:** Linhas de folgas/feriados das planilhas da Lívia + Fase 6 do Plano de 05/Nov + RN-L11 a RN-L18 e RN-L28 da Especificação v1

---

## 1. Objetivo e Valor Entregue

Por ser a etapa de maior valor de governança financeira e comercial, ela é dividida em **3 sub-entregas independentes (8A, 8B e 8C)** para mantermos revisões curtas e controladas:

- **Sub-etapa 8A — Registro de Ausências/Folgas e Ajuste Proporcional de Meta (RN-L28):**
  - Elimina definitivamente o hábito de lançar *"feriado"*, *"folga de meta"*, *"banco de horas"* e *"folga de aniversário"* no meio dos atendimentos.
  - Catálogo configurável de **Tipos de Ausência** em `/configuracoes` com flag `reduz_meta` (ex.: Férias/Atestado/Licença = reduz; Folga de prêmio/Banco de horas/Aniversário = não reduz).
  - Calcula automaticamente a **Meta Ajustada** no Painel Comercial descontando dias úteis de ausências que reduzem meta.

- **Sub-etapa 8B — Venda em 2 Estágios (Declarada → Confirmada), Conferência de Preço de Tabela & Alçada de Desconto (RN-L11 a RN-L17):**
  - **Quem vende não confirma a própria venda:** a vendedora declara a venda (informando `valorTabelaDeclarado` e `valorVendido`); a venda entra na **Fila de Validação Comercial** para o Administrativo/Financeiro conferir checklist (cadastro completo, contrato, forma de pagamento) + `valorTabelaConferido`.
  - Calcula automaticamente **Desconto Real**, **Over** (tabela inflada) e **Desconto Aparente**; se o Desconto Real exceder a **Alçada de Desconto** parametrizada por segmento em `/configuracoes`, exige aprovação formal do Gestor (`aprovacoes_desconto`).
  - Integra-se harmonicamente ao **Handoff Técnico (RN006)** para Planejados (sem duplicar burocracia).

- **Sub-etapa 8C — Divisão de Vendas e Rateio de Comissões (RN-L18 / Regra 60/40):**
  - Suporte nativo a vendas compartilhadas (como a linha *L089: "Venda dividida da Joyce comigo"* na planilha da Lívia) ou projetos com transferência entre quem projeta/digita e quem fecha (padrão configurável **60% / 40%** ou divisão livre somando 100%, aprovada pelo gestor).
  - Reflete o rateio corretamente no faturamento/meta de cada vendedora no `/dashboard`, mantendo o crédito de atendimento e taxa de conversão no vendedor principal.

---

## 2. Tarefas Específicas (Em 3 Sub-entregas Revisáveis)

### Sub-etapa 8A — Ausências/Folgas & Meta Ajustada
- [ ] **T8A.1 — Migration + Models + Seeder:**
  - `tipos_ausencia_catalogo` (`id`, `nome`, `slug`, `reduz_meta` boolean, `ordem`, `is_active`) com seed inicial (*Férias*, *Atestado Médico*, *Licença*, *Folga de Meta Mensal*, *Folga de Meta Trimestral*, *Folga Banco de Horas*, *Folga de Aniversário*, *Feriado*).
  - `registros_ausencia_vendedores` (`id`, `vendedor_id`, `tipo_ausencia_id`, `data_inicio`, `data_fim`, `dias_uteis`, `observacao`, `lancado_por_id`, `created_at`).
- [ ] **T8A.2 — Aba `Tipos de Ausência` em `/configuracoes`** (CRUD + `notifyCatalogoUpdate`) e tela/aba de lançamento de ausências para gestores/RH.
- [ ] **T8A.3 — Atualizar `PainelComercialService`:** exibir `Meta Original` vs. `Meta Ajustada` (proporcional aos dias úteis trabalhados quando houver ausências com `reduz_meta = true`).
- [ ] **T8A.4 — Testes Japa + Revisão da Sub-etapa 8A.**

### Sub-etapa 8B — Venda Declarada vs. Confirmada, Tabela e Alçada de Desconto
- [ ] **T8B.1 — Migration + Models:**
  - `vendas_comerciais`: `id`, `lead_id`, `projeto_id` (nullable), `segmento`, `estado` (`'declarada' | 'confirmada' | 'revertida'`), `valor_vendido`, `quantidade_itens`, `valor_tabela_declarado` (nullable), `valor_tabela_conferido` (nullable), `desconto_real_pct`, `over_pct`, `checklist_json`, `declarada_por_id`, `declarada_em`, `validada_por_id`, `validada_em`, `motivo_reversao`, `created_at`, `updated_at`.
  - `aprovacoes_desconto`: `id`, `venda_id`, `percentual_desconto`, `alcada_maxima_pct`, `solicitado_por_id`, `status` (`'pendente' | 'aprovada' | 'rejeitada'`), `aprovado_por_id`, `justificativa`, `decidido_em`, `created_at`.
  - Parâmetros em `/configuracoes` (ex.: `parametros_comerciais`): alçada máxima de desconto por segmento (`Soltos` / `Planejados`), prazo de alerta (dias) para venda declarada sem validação e valor opcional de dispensa de validação.
- [ ] **T8B.2 — RBAC:** permissões `vendas.validar_comercial` (Administrativo/Financeiro/Diretoria) e `vendas.aprovar_desconto` (Diretoria/Gerente Comercial).
- [ ] **T8B.3 — Fluxo na UI & Painel Comercial:**
  - Ao fechar no CRM, a venda nasce como **`Declarada (Aguardando Validação)`** e aparece destacada separadamente do **Realizado Confirmado** no `/dashboard`.
  - Tela/aba **Fila de Validação & Alçada de Descontos** com checklist em 1 clique, conferência do preço de tabela (mostrando cálculo instantâneo de *Over* e *Desconto Real*), bloqueio automático acima da alçada e botão de aprovação gerencial.
- [ ] **T8B.4 — Testes Japa + Revisão da Sub-etapa 8B.**

### Sub-etapa 8C — Divisão de Vendas & Rateio de Comissões (60/40)
- [ ] **T8C.1 — Migration + Model `venda_divisoes`:**
  - `id`, `venda_id` (FK `vendas_comerciais.id`), `vendedor_id` (FK `users.id`), `papel` (`'principal' | 'digitacao_projeto' | 'fechamento' | 'compartilhada'`), `percentual` (decimal 5,2 — validação estrita: soma dos registros da venda = `100.00%`), `aprovado_por_id`, `created_at`.
- [ ] **T8C.2 — UI de Rateio na Venda / Fechamento:**
  - Atalho de 1 clique **"Aplicar Padrão 60/40"** (60% digitação/projeto + 40% fechamento) ou divisão customizada (ex.: 50/50) exigindo soma exata de 100% e aprovação gerencial.
- [ ] **T8C.3 — Atualizar `PainelComercialService`:**
  - Faturamento e `% Meta` de cada vendedora consideram o percentual do rateio; contagem de atendimentos e taxa de conversão continuam vinculados apenas ao vendedor principal (RN-L18).
- [ ] **T8C.4 — Testes Japa + Revisão da Sub-etapa 8C.**

---

## 3. Critérios de Aceite para Revisão

1. **(8A)** Folgas e feriados são lançados fora do CRM; ausências marcadas com `reduz_meta` ajustam automaticamente a meta mensal da vendedora.
2. **(8B)** Venda declarada pela vendedora aparece como *"Aguardando Validação"* até ser conferida pelo Administrativo/Financeiro; descontos acima da alçada bloqueiam confirmação até aprovação do Gestor.
3. **(8C)** Venda dividida (60/40 ou 50/50) distribui corretamente a receita para meta/comissão de cada vendedora sem duplicar o total da loja.

> **Nota de Alinhamento antes de iniciar a Etapa 08:** Confirmar com Thiago Ribeiro as pendências da Seção 10 da Spec v1 (percentuais iniciais de alçada de desconto por segmento e prazo de alerta de venda aguardando validação).
