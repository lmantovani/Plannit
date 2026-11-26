import { MotivosPerdaCatalogoSchema } from '#database/schema'
import { scope } from '@adonisjs/lucid/orm'

export const FAMILIA_MOTIVO_PERDA_LABELS: Record<string, string> = {
  com_orcamento: 'Com Orçamento',
  sem_orcamento: 'Sem Orçamento (Showroom)',
  ambos: 'Ambos',
}

export default class MotivoPerdaCatalogo extends MotivosPerdaCatalogoSchema {
  static table = 'motivos_perda_catalogo'

  static ativos = scope((query) => {
    query.where('isActive', true)
  })

  static ordenados = scope((query) => {
    query.orderBy('ordem', 'asc').orderBy('nome', 'asc')
  })
}
