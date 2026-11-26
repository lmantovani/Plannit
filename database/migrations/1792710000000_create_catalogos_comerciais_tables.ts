import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // 1. Catálogo de Temperaturas de Orçamento
    this.schema.createTable('temperaturas_orcamento_catalogo', (table) => {
      table.increments('id').primary()
      table.string('nome', 80).notNullable()
      table.string('slug', 80).notNullable().unique()
      table.string('cor', 30).notNullable().defaultTo('#F59E0B')
      table.integer('probabilidade_fechamento_pct').notNullable().defaultTo(30)
      table.integer('prazo_followup_dias').notNullable().defaultTo(7)
      table.integer('ordem').notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()
    })

    // 2. Catálogo de Motivos de Perda / Descarte
    this.schema.createTable('motivos_perda_catalogo', (table) => {
      table.increments('id').primary()
      table.string('nome', 120).notNullable()
      table.string('slug', 120).notNullable().unique()
      table.string('familia', 30).notNullable().defaultTo('ambos')
      table.boolean('exige_concorrente').notNullable().defaultTo(false)
      table.integer('ordem').notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()
    })

    // 3. Catálogo de Categorias de Produto (Showroom / Soltos / Planejados)
    this.schema.createTable('categorias_produto_catalogo', (table) => {
      table.increments('id').primary()
      table.string('nome', 120).notNullable()
      table.string('slug', 120).notNullable().unique()
      table.string('segmento_padrao', 30).notNullable().defaultTo('ambos')
      table.integer('ordem').notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()
    })

    // Carga inicial idempotente para novos ambientes e homologação/produção
    this.defer(async (db) => {
      const now = new Date()

      const temperaturasPadrao = [
        {
          nome: 'Quente',
          slug: 'quente',
          cor: '#DC2626',
          probabilidade_fechamento_pct: 80,
          prazo_followup_dias: 3,
          ordem: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          nome: 'Morno',
          slug: 'morno',
          cor: '#F59E0B',
          probabilidade_fechamento_pct: 30,
          prazo_followup_dias: 10,
          ordem: 20,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          nome: 'Frio',
          slug: 'frio',
          cor: '#3B82F6',
          probabilidade_fechamento_pct: 5,
          prazo_followup_dias: 21,
          ordem: 30,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
      ]

      for (const item of temperaturasPadrao) {
        const existe = await db
          .from('temperaturas_orcamento_catalogo')
          .where('slug', item.slug)
          .first()
        if (!existe) {
          await db.table('temperaturas_orcamento_catalogo').insert(item)
        }
      }

      const motivosPerdaPadrao = [
        { nome: 'Preço', slug: 'preco', familia: 'ambos', exige_concorrente: false, ordem: 10 },
        {
          nome: 'Concorrente (Soltos)',
          slug: 'concorrente_soltos',
          familia: 'com_orcamento',
          exige_concorrente: true,
          ordem: 20,
        },
        {
          nome: 'Concorrente (Planejados)',
          slug: 'concorrente_planejados',
          familia: 'com_orcamento',
          exige_concorrente: true,
          ordem: 30,
        },
        { nome: 'Prazo', slug: 'prazo', familia: 'ambos', exige_concorrente: false, ordem: 40 },
        {
          nome: 'Influência do Arquiteto',
          slug: 'influencia_arquiteto',
          familia: 'com_orcamento',
          exige_concorrente: false,
          ordem: 50,
        },
        {
          nome: 'Condição de Pagamento',
          slug: 'condicao_pagamento',
          familia: 'com_orcamento',
          exige_concorrente: false,
          ordem: 60,
        },
        {
          nome: 'Desistência / Sem retorno',
          slug: 'desistencia_sem_retorno',
          familia: 'ambos',
          exige_concorrente: false,
          ordem: 70,
        },
        {
          nome: 'Produto não comercializado',
          slug: 'produto_nao_comercializado',
          familia: 'sem_orcamento',
          exige_concorrente: false,
          ordem: 80,
        },
        {
          nome: 'Apenas conhecendo a loja',
          slug: 'apenas_conhecendo',
          familia: 'sem_orcamento',
          exige_concorrente: false,
          ordem: 90,
        },
        { nome: 'Outro', slug: 'outro', familia: 'ambos', exige_concorrente: false, ordem: 100 },
      ]

      for (const item of motivosPerdaPadrao) {
        const existe = await db.from('motivos_perda_catalogo').where('slug', item.slug).first()
        if (!existe) {
          await db.table('motivos_perda_catalogo').insert({
            ...item,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      }

      const categoriasProdutoPadrao = [
        { nome: 'Sofá', slug: 'sofa', segmento_padrao: 'moveis_soltos', ordem: 10 },
        { nome: 'Mesa de Jantar', slug: 'mesa_jantar', segmento_padrao: 'moveis_soltos', ordem: 20 },
        {
          nome: 'Cadeira / Poltrona',
          slug: 'cadeira_poltrona',
          segmento_padrao: 'moveis_soltos',
          ordem: 30,
        },
        {
          nome: 'Aparador / Buffet',
          slug: 'aparador_buffet',
          segmento_padrao: 'moveis_soltos',
          ordem: 40,
        },
        {
          nome: 'Cama / Cabeceira',
          slug: 'cama_cabeceira',
          segmento_padrao: 'moveis_soltos',
          ordem: 50,
        },
        {
          nome: 'Berço / Infantil',
          slug: 'berco_infantil',
          segmento_padrao: 'moveis_soltos',
          ordem: 60,
        },
        { nome: 'Área Externa', slug: 'area_externa', segmento_padrao: 'moveis_soltos', ordem: 70 },
        {
          nome: 'Decoração / Complementos',
          slug: 'decoracao_complementos',
          segmento_padrao: 'moveis_soltos',
          ordem: 80,
        },
        {
          nome: 'Móveis Planejados (Sob Medida)',
          slug: 'moveis_planejados_sob_medida',
          segmento_padrao: 'moveis_planejados',
          ordem: 90,
        },
        { nome: 'Outro', slug: 'outro', segmento_padrao: 'ambos', ordem: 100 },
      ]

      for (const item of categoriasProdutoPadrao) {
        const existe = await db.from('categorias_produto_catalogo').where('slug', item.slug).first()
        if (!existe) {
          await db.table('categorias_produto_catalogo').insert({
            ...item,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      }

      // Enriquecimento idempotente das Origens de Lead (sem alterar slugs existentes)
      const novasOrigens = [
        { nome: 'WhatsApp', slug: 'whatsapp' },
        { nome: 'E-mail', slug: 'email' },
        { nome: 'Captação', slug: 'captacao' },
      ]

      for (const item of novasOrigens) {
        const existe = await db.from('origens_lead_catalogo').where('slug', item.slug).first()
        if (!existe) {
          await db.table('origens_lead_catalogo').insert({
            ...item,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      }
    })
  }

  async down() {
    this.schema.dropTableIfExists('categorias_produto_catalogo')
    this.schema.dropTableIfExists('motivos_perda_catalogo')
    this.schema.dropTableIfExists('temperaturas_orcamento_catalogo')
  }
}
