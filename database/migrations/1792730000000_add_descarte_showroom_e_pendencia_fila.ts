import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('leads', (table) => {
      table.boolean('descarte_showroom').notNullable().defaultTo(false)
      table
        .integer('motivo_perda_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('motivos_perda_catalogo')
        .onDelete('SET NULL')
      table.date('data_fechamento_perda').nullable()

      table.index(['descarte_showroom'], 'leads_descarte_showroom_idx')
    })

    this.schema.alterTable('atendimento_registros', (table) => {
      table.string('segmento', 30).nullable()
      table
        .integer('categoria_produto_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('categorias_produto_catalogo')
        .onDelete('SET NULL')
      table.string('produto_buscado', 300).nullable()
      table
        .integer('motivo_perda_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('motivos_perda_catalogo')
        .onDelete('SET NULL')
      table.boolean('cadastro_pendente_vendedor').notNullable().defaultTo(false)
      table.timestamp('pendencia_resolvida_em', { useTz: true }).nullable()
      table
        .integer('pendencia_resolvida_por_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')

      table.index(
        ['vendedor_id', 'cadastro_pendente_vendedor'],
        'atend_reg_vendedor_pendencia_idx'
      )
    })
  }

  async down() {
    this.schema.alterTable('atendimento_registros', (table) => {
      table.dropIndex(['vendedor_id', 'cadastro_pendente_vendedor'], 'atend_reg_vendedor_pendencia_idx')
      table.dropForeign(['pendencia_resolvida_por_id'])
      table.dropForeign(['motivo_perda_id'])
      table.dropForeign(['categoria_produto_id'])
      table.dropColumn('pendencia_resolvida_por_id')
      table.dropColumn('pendencia_resolvida_em')
      table.dropColumn('cadastro_pendente_vendedor')
      table.dropColumn('motivo_perda_id')
      table.dropColumn('produto_buscado')
      table.dropColumn('categoria_produto_id')
      table.dropColumn('segmento')
    })

    this.schema.alterTable('leads', (table) => {
      table.dropIndex(['descarte_showroom'], 'leads_descarte_showroom_idx')
      table.dropForeign(['motivo_perda_id'])
      table.dropColumn('data_fechamento_perda')
      table.dropColumn('motivo_perda_id')
      table.dropColumn('descarte_showroom')
    })
  }
}
