import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('leads', (table) => {
      table.string('segmento', 30).notNullable().defaultTo('moveis_planejados')
      table.string('telefone', 30).nullable().alter()
      table.string('produto_buscado', 300).nullable()
      table
        .integer('categoria_produto_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('categorias_produto_catalogo')
        .onDelete('SET NULL')

      table.index(['segmento'], 'leads_segmento_idx')
    })

    // Permite criar/vincular cliente espelho a partir de leads sem telefone sem gravar valor fictício
    this.schema.alterTable('clientes', (table) => {
      table.string('telefone', 30).nullable().alter()
    })

    // Garante de forma idempotente o Quadro Kanban nativo "Móveis Soltos" e suas 6 etapas
    this.defer(async (db) => {
      const now = new Date()

      let quadroSoltos = await db
        .from('kanban_quadros_catalogo')
        .where('slug', 'moveis_soltos')
        .first()

      if (!quadroSoltos) {
        // Desloca quadros posteriores (ordem >= 2) para posicionar "Móveis Soltos" logo após "Kanban Comercial"
        await db
          .from('kanban_quadros_catalogo')
          .where('ordem', '>=', 2)
          .increment('ordem', 1)

        const [inserted] = await db
          .table('kanban_quadros_catalogo')
          .insert({
            nome: 'Móveis Soltos',
            slug: 'moveis_soltos',
            descricao:
              'Funil comercial ágil para móveis soltos e showroom (sem trava de qualificação de obra, briefing técnico ou 3D)',
            cor: '#d97706',
            ordem: 2,
            is_active: true,
            is_sistema: true,
            created_at: now,
            updated_at: now,
          })
          .returning('id')

        const quadroId = typeof inserted === 'object' ? inserted.id : inserted
        quadroSoltos = { id: quadroId }
      }

      const etapasSoltos = [
        {
          nome: 'Atendimento Showroom',
          slug: 'soltos_atendimento',
          cor: '#3b82f6',
          ordem: 1,
          exige_qualificacao: false,
          exige_motivo_perda: false,
          tipo_estagio: 'aberta',
          is_sistema: true,
        },
        {
          nome: 'Seleção / Especificação',
          slug: 'soltos_especificacao',
          cor: '#8b5cf6',
          ordem: 2,
          exige_qualificacao: false,
          exige_motivo_perda: false,
          tipo_estagio: 'aberta',
          is_sistema: false,
        },
        {
          nome: 'Orçamento Enviado',
          slug: 'soltos_orcamento',
          cor: '#f59e0b',
          ordem: 3,
          exige_qualificacao: false,
          exige_motivo_perda: false,
          tipo_estagio: 'aberta',
          is_sistema: true,
        },
        {
          nome: 'Em Negociação',
          slug: 'soltos_negociacao',
          cor: '#eab308',
          ordem: 4,
          exige_qualificacao: false,
          exige_motivo_perda: false,
          tipo_estagio: 'aberta',
          is_sistema: false,
        },
        {
          nome: 'Vendido',
          slug: 'soltos_vendido',
          cor: '#16a34a',
          ordem: 5,
          exige_qualificacao: false,
          exige_motivo_perda: false,
          tipo_estagio: 'ganho',
          is_sistema: true,
        },
        {
          nome: 'Perdido',
          slug: 'soltos_perdido',
          cor: '#dc2626',
          ordem: 6,
          exige_qualificacao: false,
          exige_motivo_perda: true,
          tipo_estagio: 'perdido',
          is_sistema: true,
        },
      ]

      for (const etapa of etapasSoltos) {
        const existe = await db
          .from('kanban_etapas_catalogo')
          .where('slug', etapa.slug)
          .first()
        if (!existe) {
          await db.table('kanban_etapas_catalogo').insert({
            quadro_id: quadroSoltos.id,
            ...etapa,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      }
    })
  }

  async down() {
    this.defer(async (db) => {
      const quadro = await db
        .from('kanban_quadros_catalogo')
        .where('slug', 'moveis_soltos')
        .first()
      if (quadro) {
        await db.from('kanban_etapas_catalogo').where('quadro_id', quadro.id).delete()
        await db.from('kanban_quadros_catalogo').where('id', quadro.id).delete()
      }
    })

    this.schema.alterTable('leads', (table) => {
      table.dropIndex(['segmento'], 'leads_segmento_idx')
      table.dropForeign(['categoria_produto_id'])
      table.dropColumn('categoria_produto_id')
      table.dropColumn('produto_buscado')
      table.dropColumn('segmento')
    })
  }
}
