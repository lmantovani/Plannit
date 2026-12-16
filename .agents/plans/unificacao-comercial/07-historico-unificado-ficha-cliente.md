# Subplano — Etapa 07: Histórico Unificado na Ficha do Cliente (`/clientes/:id`) e Proteção de Carteira

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** [Etapa 03](./03-descarte-rapido-showroom-e-integracao-fila.md) e [Etapa 04](./04-temperatura-orcamentos-fechamento-soltos-e-perdas.md)  
> **Substitui na Planilha / Reunião:** Fase 3 do Plano de 05/Nov + Seção 4.5 e RN-L30 da Especificação v1

---

## 1. Objetivo e Valor Entregue

Transformar a Ficha do Cliente (`/clientes/:id`) na **visão 360º definitiva** do relacionamento com o cliente — eliminando a necessidade de ficar entrando em cada card do CRM para descobrir o que já foi conversado com ele:

1. **Timeline Unificada de Interações & Atendimentos:** agrega cronologicamente em uma única linha do tempo com filtros por tipo:
   - Atendimentos presenciais da recepção (`atendimento_registros`);
   - Interações comerciais do CRM (`interacoes_lead`), exibindo tag da oportunidade/segmento (`Soltos` / `Planejados`);
   - Compromissos da agenda (`compromissos_agenda`);
   - Notas do Prontuário do Cliente (`prontuario_clientes`).
2. **Lista consolidada de Oportunidades (Soltos + Planejados) na Ficha do Cliente:** além dos `Projetos` técnicos já exibidos, mostra todas as oportunidades (`Lead`) do cliente com status, temperatura, valor orçado/vendido e atalho para abrir no CRM ou criar nova oportunidade (escolhendo o segmento).
3. **Botão de Registro Rápido de Interação** direto na ficha do cliente (vinculando a uma oportunidade aberta do cliente ou ao prontuário geral).
4. **Vendedor Responsável & Proteção de Carteira (RN-L30 — opcional/configurável):** grava `vendedor_responsavel_id` no `Cliente` e, se habilitado, exibe para outras vendedoras apenas *"Cliente já cadastrado — Responsável: [Nome]"* (sem expor valores/histórico), com opção para o gestor conceder `AcessoTemporario` auditado (ex.: cobertura de férias).

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T7.1 — Criar migration para dono da carteira do cliente e acesso temporário (RN-L30):**
  - Em `clientes`: `vendedor_responsavel_id` (integer unsigned nullable FK → `users.id`).
  - Nova tabela `cliente_acessos_temporarios`:
    - `id`, `cliente_id` (FK `clientes.id`), `vendedor_id` (FK `users.id`), `concedido_por_id` (FK `users.id`), `valido_ate` (timestamp), `motivo` (varchar 300 nullable), `created_at`.
- [ ] **T7.2 — Executar `node ace migration:run` e atualizar model `Cliente` + criar model `ClienteAcessoTemporario`.**

### 2.2. Backend — `ClientesController`
- [ ] **T7.3 — Evoluir `ClientesController.show`:**
  - Carregar `leads` vinculados ao cliente (com `vendedor`, `temperatura`, `interacoes`, `compromissos`) e `atendimento_registros` vinculados ao `cliente_id`.
  - Montar `timelineUnificada` ordenada por data descrescente contendo itens tipados: `'atendimento_fila' | 'interacao_crm' | 'compromisso' | 'prontuario'`, com `dataHora`, `autorNome`, `titulo`, `resumo`, `contextoBadge` (ex.: `Móveis Soltos`, `Projeto PRJ-2026-001`, `Showroom`).
  - Aplicar regra de visibilidade de carteira (RN-L30): Diretoria/Gerente/Administrativo/Financeiro sempre veem tudo; Vendedor vê completo se for `vendedorResponsavelId`, dono de alguma oportunidade daquele cliente, ou possuir `ClienteAcessoTemporario` vigente — caso contrário recebe visão restrita (*"Cliente pertence à carteira de [Nome]"*).
- [ ] **T7.4 — Criar endpoints:**
  - `POST /clientes/:id/interacoes-rapidas` → registra interação rápida vinculada a uma oportunidade aberta do cliente (ou cria registro no prontuário) sem precisar ir ao `/crm`.
  - `POST /clientes/:id/acesso-temporario` (gestores) → libera cobertura temporária para outro vendedor com data-limite e auditoria.
  - `PATCH /clientes/:id/responsavel` (gestores) → transfere o responsável pela carteira do cliente.

### 2.3. Frontend — `inertia/pages/clientes/show.tsx`
- [ ] **T7.5 — Adicionar seção/aba `"Histórico Unificado"`** com filtros por origem (`Todos`, `CRM`, `Showroom/Fila`, `Agenda`, `Prontuário`), badges coloridos por contexto e modal de **+ Registrar Interação Rápida**.
- [ ] **T7.6 — Exibir seção `"Oportunidades Comerciais (Soltos & Planejados)"`** ao lado dos Projetos Técnicos, mostrando resumo consolidado de compras (Soltos + Planejados).
- [ ] **T7.7 — Exibir cartão de proteção de carteira (RN-L30)** quando vendedor sem acesso tentar abrir cliente de outra carteira + controles de Transferência / Acesso Temporário para gestores.

### 2.4. Testes Automatizados & Verificação
- [ ] **T7.8 — Criar testes funcionais Japa (`tests/functional/clientes_historico_unificado.spec.ts`):**
  - Timeline unificada retorna registros das 4 fontes em ordem cronológica correta.
  - Registro rápido de interação direto da ficha grava em `interacoes_lead` e aparece na timeline.
  - Proteção de carteira bloqueia dados sensíveis para vendedor terceiro e libera após concessão de `AcessoTemporario` dentro da validade.
- [ ] **T7.9 — Rodar `npm run typecheck`, `npm run build` e testes Japa.**

---

## 3. Critérios de Aceite para Revisão

1. Ao abrir `/clientes/:id`, o gestor e o vendedor responsável visualizam toda a vida do cliente em uma única timeline filtrável (Fila + CRM + Agenda + Prontuário).
2. É possível registrar um novo contato direto da ficha do cliente sem sair da tela.
3. Vendedor não consegue visualizar valores nem histórico de cliente de outra carteira sem acesso temporário liberado pelo gestor.
