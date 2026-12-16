# Subplano — Etapa 01: Catálogos Comerciais Parametrizáveis em `/configuracoes`

> **Orquestrador:** [00-plano-orquestrador.md](./00-plano-orquestrador.md)  
> **Dependências:** Nenhuma (etapa fundacional)  
> **Substitui na Planilha:** Aba `Base de Apoio` (`TESTE PLANILHA LIVIA.xlsx`) e aba `DADOS` (`MAI 2026 Livia.xlsx`)

---

## 1. Objetivo e Valor Entregue

Criar a fundação parametrizável em `/configuracoes` para que a Diretoria e a Gerência Comercial gerenciem livremente — sem depender de deploy — todas as listas de apoio que alimentam o CRM, o Follow-up, o Descarte Rápido e o Painel Comercial:

1. **Temperaturas de Orçamento** (padrão inicial: `Quente`, `Morno`, `Frio`, cada uma com cor, probabilidade padrão de fechamento `%` e prazo padrão de follow-up em dias);
2. **Motivos de Perda / Descarte** (lista estruturada em duas famílias: *Com Orçamento* e *Sem Orçamento / Showroom*, com flag `exigeConcorrente`);
3. **Categorias de Produto de Showroom** (para classificar interesse em Móveis Soltos e Descarte Rápido);
4. **Ampliação das Origens de Lead existentes** (incluindo `WhatsApp`, `E-mail` e `Captação` no seeder sem alterar slugs críticos como `arquiteto`, `showroom` e `outro`).

Ao final desta etapa, o usuário já consegue acessar `/configuracoes`, visualizar, criar, editar, reordenar e ativar/desativar esses novos catálogos, sem qualquer risco de regressão nas telas em uso.

---

## 2. Tarefas Específicas (Em Ordem de Execução)

### 2.1. Banco de Dados & Migrations
- [ ] **T1.1 — Criar migration das 3 novas tabelas de catálogo:**
  - `temperaturas_orcamento_catalogo`:
    - `id`, `nome` (varchar 80), `slug` (varchar 80, unique), `cor` (varchar 20, ex.: `#dc2626`, `#f59e0b`, `#3b82f6`), `probabilidade_fechamento_pct` (integer 0–100), `prazo_followup_dias` (integer > 0), `ordem` (integer), `is_active` (boolean default `true`), `created_at`, `updated_at`.
  - `motivos_perda_catalogo`:
    - `id`, `nome` (varchar 120), `slug` (varchar 120, unique), `familia` (varchar 30: `'com_orcamento' | 'sem_orcamento' | 'ambos'`), `exige_concorrente` (boolean default `false`), `ordem` (integer), `is_active` (boolean default `true`), `created_at`, `updated_at`.
  - `categorias_produto_catalogo`:
    - `id`, `nome` (varchar 120), `slug` (varchar 120, unique), `segmento_padrao` (varchar 30: `'moveis_soltos' | 'moveis_planejados' | 'ambos'`), `ordem` (integer), `is_active` (boolean default `true`), `created_at`, `updated_at`.
- [ ] **T1.2 — Executar `node ace migration:run`** para aplicar e regenerar `database/schema.ts`.

### 2.2. Models Lucid & Seeders Idempotentes
- [ ] **T1.3 — Criar os models estendendo `#database/schema` com scopes `ativos()` e `ordenados()`:**
  - `app/models/temperatura_orcamento_catalogo.ts`
  - `app/models/motivo_perda_catalogo.ts`
  - `app/models/categoria_produto_catalogo.ts`
- [ ] **T1.4 — Criar/atualizar seeders idempotentes (`updateOrCreate` por `slug`):**
  - **Temperaturas padrão:**
    - `Quente` (`quente`, `#dc2626`, probabilidade `80%`, follow-up `3` dias)
    - `Morno` (`morno`, `#f59e0b`, probabilidade `30%`, follow-up `10` dias)
    - `Frio` (`frio`, `#3b82f6`, probabilidade `5%`, follow-up `21` dias)
  - **Motivos de Perda padrão (da planilha + Spec v1):**
    - `Preço` (`preco`, `ambos`, `exigeConcorrente: false`)
    - `Concorrente (Soltos)` (`concorrente_soltos`, `com_orcamento`, `exigeConcorrente: true`)
    - `Concorrente (Planejados)` (`concorrente_planejados`, `com_orcamento`, `exigeConcorrente: true`)
    - `Prazo` (`prazo`, `ambos`, `exigeConcorrente: false`)
    - `Influência do Arquiteto` (`influencia_arquiteto`, `com_orcamento`, `exigeConcorrente: false`)
    - `Condição de Pagamento` (`condicao_pagamento`, `com_orcamento`, `exigeConcorrente: false`)
    - `Desistência / Sem retorno` (`desistencia_sem_retorno`, `ambos`, `exigeConcorrente: false`)
    - `Produto não comercializado` (`produto_nao_comercializado`, `sem_orcamento`, `exigeConcorrente: false`)
    - `Apenas conhecendo a loja` (`apenas_conhecendo`, `sem_orcamento`, `exigeConcorrente: false`)
    - `Outro` (`outro`, `ambos`, `exigeConcorrente: false`)
  - **Categorias de Produto padrão:**
    - `Sofá`, `Mesa de Jantar`, `Cadeira / Poltrona`, `Aparador / Buffet`, `Cama / Cabeceira`, `Berço / Infantil`, `Área Externa`, `Decoração / Complementos`, `Móveis Planejados (Sob Medida)`, `Outro`.
  - **Origens de Lead (enriquecimento idempotente):** adicionar `WhatsApp` (`whatsapp`), `E-mail` (`email`) e `Captação` (`captacao`), preservando todos os slugs existentes (`showroom`, `arquiteto`, `instagram`, `indicacao`, `site_google`, `construtora`, `outro`).

### 2.3. Backend — Validators, Rotas e `ConfiguracoesController`
- [ ] **T1.5 — Criar validators VineJS** em `app/validators/configuracoes.ts` para criação/edição de Temperaturas, Motivos de Perda e Categorias de Produto (com mensagens em PT-BR).
- [ ] **T1.6 — Adicionar endpoints CRUD em `start/routes.ts`** (protegidos pelo grupo `/configuracoes`) e métodos correspondentes em `app/controllers/configuracoes_controller.ts`:
  - `POST / PUT / PATCH :id/toggle / DELETE` para `temperaturas-orcamento`, `motivos-perda` e `categorias-produto`.
  - Suporte completo a `wantsJson()` (retornando `201` na criação) para futuros cadastros rápidos, além do fluxo padrão Inertia (`flash('success' | 'error')` + `redirect().back()`).
  - Carregar as 3 listas no `ConfiguracoesController.index`.

### 2.4. Frontend — Abas em `/configuracoes` e Sincronização Cross-Tab
- [ ] **T1.7 — Atualizar `inertia/pages/configuracoes/index.tsx`:**
  - Incluir as chaves `temperaturas`, `motivos_perda` e `categorias_produto` em `TabKey` e na leitura de `?tab=`.
  - Criar componentes dedicados (seguindo o padrão de `CategoriasProntuarioPanel.tsx`) com tabela padronizada, badge de cor (nas Temperaturas), tags de família/concorrente (nos Motivos de Perda), modal de criação/edição e toggle ativo/inativo.
  - Disparar `notifyCatalogoUpdate('<chave>')` no `onSuccess` de todas as mutações (criar, editar, ativar/desativar, excluir).

### 2.5. Testes Automatizados & Verificação
- [ ] **T1.8 — Criar testes funcionais Japa (`tests/functional/configuracoes_catalogos_comerciais.spec.ts`):**
  - CRUD completo e toggle ativo/inativo dos 3 catálogos pela Diretoria/Gerente.
  - Bloqueio `403` para perfil `vendedor`.
  - Validação de duplicidade de slug/nome e limites (`probabilidade_fechamento_pct` entre 0 e 100, `prazo_followup_dias >= 1`).
  - Limpeza segura no `teardown`.
- [ ] **T1.9 — Rodar `npm run typecheck`, `npm run build` e `node ace test functional --files=tests/functional/configuracoes_catalogos_comerciais.spec.ts`.**

---

## 3. Critérios de Aceite para Revisão

1. Gestor acessa `/configuracoes?tab=temperaturas`, vê `Quente` (80% / 3d), `Morno` (30% / 10d) e `Frio` (5% / 21d), consegue editar percentuais/prazos ou criar novo nível (ex.: `Muito Frio`).
2. Gestor acessa `/configuracoes?tab=motivos_perda` e `/configuracoes?tab=categorias_produto`, cria/edita/desativa itens sem erros.
3. Aba `Origens` exibe também `WhatsApp`, `E-mail` e `Captação` ativos.
4. Vendedor comum continua recebendo `403` em `/configuracoes`.
5. Zero erros de TypeScript, build limpo e todos os testes Japa passando.
