import { CategoriasProdutoCatalogoSchema } from '#database/schema'
import { scope } from '@adonisjs/lucid/orm'

export const SEGMENTO_PADRAO_LABELS: Record<string, string> = {
  moveis_soltos: 'Móveis Soltos',
  moveis_planejados: 'Móveis Planejados',
  ambos: 'Ambos',
}

export default class CategoriaProdutoCatalogo extends CategoriasProdutoCatalogoSchema {
  static table = 'categorias_produto_catalogo'

  static ativos = scope((query) => {
    query.where('isActive', true)
  })

  static ordenados = scope((query) => {
    query.orderBy('ordem', 'asc').orderBy('nome', 'asc')
  })
}
