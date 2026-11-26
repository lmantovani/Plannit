import { TemperaturasOrcamentoCatalogoSchema } from '#database/schema'
import { scope } from '@adonisjs/lucid/orm'

export default class TemperaturaOrcamentoCatalogo extends TemperaturasOrcamentoCatalogoSchema {
  static table = 'temperaturas_orcamento_catalogo'

  static ativos = scope((query) => {
    query.where('isActive', true)
  })

  static ordenados = scope((query) => {
    query.orderBy('ordem', 'asc').orderBy('nome', 'asc')
  })
}
