import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'

/**
 * Regra R3: Cada ambiente deve ter no mínimo 2 caracteres.
 * Se a opção "Outro" for selecionada, exige campo de texto descritivo obrigatório
 * (ex: "Outro: Adega Climatizada"), rejeitando "Outro" isolado ou com descrição em branco.
 */
const ambienteValidoRule = vine.createRule((value: unknown, _options, field: FieldContext) => {
  if (typeof value !== 'string') return
  const val = value.trim()
  if (val.length < 2) {
    field.report('O ambiente selecionado deve ter no mínimo 2 caracteres', 'ambienteValido', field)
    return
  }
  if (val.toLowerCase() === 'outro' || val.toLowerCase() === 'outro:') {
    field.report(
      'A opção "Outro" exige uma descrição obrigatória (ex: "Outro: Adega Climatizada")',
      'ambienteValido',
      field
    )
    return
  }
  if (val.toLowerCase().startsWith('outro:')) {
    const desc = val.slice(6).trim()
    if (desc.length < 2) {
      field.report(
        'A descrição do ambiente "Outro" deve conter no mínimo 2 caracteres',
        'ambienteValido',
        field
      )
      return
    }
  }
})

const telefoneOpcionalRule = vine.createRule((value: unknown, _options, field: FieldContext) => {
  if (value === null || value === undefined) return
  if (typeof value !== 'string') return
  const trimmed = value.trim()
  if (trimmed === '') {
    field.mutate(null, field)
    return
  }
  if (trimmed.length < 8) {
    field.report('O telefone deve ter no mínimo 8 caracteres.', 'telefoneOpcional', field)
    return
  }
  if (trimmed.length > 30) {
    field.report('O telefone deve ter no máximo 30 caracteres.', 'telefoneOpcional', field)
    return
  }
  field.mutate(trimmed, field)
})

const nomeOpcionalNoDescarteRule = vine.createRule(
  (value: unknown, _options, field: FieldContext) => {
    if (value === null || value === undefined) return
    if (typeof value !== 'string') return
    const trimmed = value.trim()
    if (trimmed === '') {
      field.mutate(null, field)
      return
    }
    if (trimmed.length < 2) {
      field.report('O nome deve ter no mínimo 2 caracteres.', 'nomeOpcionalNoDescarte', field)
      return
    }
    if (trimmed.length > 200) {
      field.report('O nome deve ter no máximo 200 caracteres.', 'nomeOpcionalNoDescarte', field)
      return
    }
    field.mutate(trimmed, field)
  }
)

export const createLeadValidator = vine.create({
  descarteShowroom: vine.boolean().optional(),
  nome: vine.string().use(nomeOpcionalNoDescarteRule()).nullable().optional(),
  telefone: vine.string().use(telefoneOpcionalRule()).nullable().optional(),
  email: vine.string().email().nullable().optional(),
  cidade: vine.string().trim().maxLength(100).nullable().optional(),
  estado: vine.string().trim().maxLength(2).nullable().optional(),
  segmento: vine.enum(['moveis_soltos', 'moveis_planejados']).optional(),
  produtoBuscado: vine.string().trim().maxLength(300).nullable().optional(),
  categoriaProdutoId: vine
    .number()
    .positive()
    .exists({
      table: 'categorias_produto_catalogo',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .nullable()
    .optional(),
  motivoPerdaId: vine
    .number()
    .positive()
    .exists({
      table: 'motivos_perda_catalogo',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .optional()
    .requiredWhen('descarteShowroom', '=', true),
  observacao: vine.string().trim().maxLength(1000).nullable().optional(),
  origem: vine
    .string()
    .trim()
    .maxLength(100)
    .exists({
      table: 'origens_lead_catalogo',
      column: 'slug',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .optional(),
  // Texto livre obrigatório quando a origem é "Outro" (base para padronizar novas origens no futuro)
  origemDescricao: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(200)
    .optional()
    .requiredWhen('origem', '=', 'outro'),
  // Campanha só do catálogo ativo (Configurações → Campanhas), para os KPIs não dependerem de texto livre
  campanha: vine
    .string()
    .trim()
    .maxLength(200)
    .exists({
      table: 'campanhas_lead',
      column: 'nome',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .optional(),
  vendedorId: vine.number().positive().optional(),
  clienteId: vine.number().positive().optional(),
  // Especificador desacoplado da origem: pode ser vinculado em qualquer origem (Showroom, WhatsApp, etc.)
  possuiArquiteto: vine.boolean().optional(),
  arquitetoId: vine
    .number()
    .positive()
    .exists({
      table: 'arquitetos',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .nullable()
    .optional(),
})

createLeadValidator.messagesProvider = new SimpleMessagesProvider({
  'arquitetoId.database.exists': 'Especificador não encontrado ou inativo.',
  'campanha.database.exists': 'Selecione uma campanha ativa do catálogo.',
  'origem.database.exists': 'Selecione uma origem ativa do catálogo.',
  'categoriaProdutoId.database.exists': 'Selecione uma categoria de produto ativa do catálogo.',
  'motivoPerdaId.required': 'Selecione o motivo do descarte de showroom.',
  'motivoPerdaId.database.exists': 'Selecione um motivo de perda/descarte ativo do catálogo.',
  'origemDescricao.required': 'Informe qual é a origem do lead.',
  'origemDescricao.minLength': 'Descreva a origem com no mínimo 2 caracteres.',
})

export const updateLeadValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(200).optional(),
  telefone: vine.string().use(telefoneOpcionalRule()).nullable().optional(),
  email: vine.string().email().nullable().optional(),
  cidade: vine.string().trim().maxLength(100).nullable().optional(),
  estado: vine.string().trim().maxLength(2).nullable().optional(),
  segmento: vine.enum(['moveis_soltos', 'moveis_planejados']).optional(),
  produtoBuscado: vine.string().trim().maxLength(300).nullable().optional(),
  categoriaProdutoId: vine
    .number()
    .positive()
    .exists({
      table: 'categorias_produto_catalogo',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .nullable()
    .optional(),
  origem: vine
    .string()
    .trim()
    .maxLength(100)
    .exists({
      table: 'origens_lead_catalogo',
      column: 'slug',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .optional(),
  campanha: vine.string().trim().maxLength(200).nullable().optional(),
  vendedorId: vine.number().positive().nullable().optional(),
  possuiArquiteto: vine.boolean().optional(),
  arquitetoId: vine
    .number()
    .positive()
    .exists({
      table: 'arquitetos',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .nullable()
    .optional(),
})

updateLeadValidator.messagesProvider = new SimpleMessagesProvider({
  'arquitetoId.database.exists': 'Especificador não encontrado ou inativo.',
  'origem.database.exists': 'Selecione uma origem ativa do catálogo.',
  'categoriaProdutoId.database.exists': 'Selecione uma categoria de produto ativa do catálogo.',
})

export const criarNovaOportunidadeValidator = vine.create({
  segmento: vine.enum(['moveis_soltos', 'moveis_planejados']).optional(),
  produtoBuscado: vine.string().trim().maxLength(300).nullable().optional(),
  categoriaProdutoId: vine
    .number()
    .positive()
    .exists({
      table: 'categorias_produto_catalogo',
      column: 'id',
      filter: (db) => {
        db.where('is_active', true)
      },
    })
    .nullable()
    .optional(),
})

criarNovaOportunidadeValidator.messagesProvider = new SimpleMessagesProvider({
  'categoriaProdutoId.database.exists': 'Selecione uma categoria de produto ativa do catálogo.',
})

const etapaKanbanAtivaRule = vine.createRule(async (value: unknown, _options, field: FieldContext) => {
  if (typeof value !== 'string') return
  const slug = value.trim()
  if (slug === 'em_visita' || slug === 'desqualificado') return

  const { default: KanbanEtapaCatalogo } = await import('#models/kanban_etapa_catalogo')
  const etapa = await KanbanEtapaCatalogo.query()
    .where('slug', slug)
    .where('isActive', true)
    .whereHas('quadro', (q) => q.where('isActive', true))
    .first()

  if (!etapa) {
    field.report(
      'Selecione uma etapa ativa nos Quadros do Kanban.',
      'etapaKanbanAtiva',
      field
    )
  }
})

export const updateStatusValidator = vine.create({
  statusFunil: vine.string().trim().minLength(2).maxLength(100).use(etapaKanbanAtivaRule()),
  motivoPerda: vine.string().trim().minLength(3).maxLength(1000).optional(),
  concorrentePerdido: vine.string().trim().maxLength(200).optional(),
})

export const perderLeadValidator = vine.create({
  motivoPerda: vine.string().trim().minLength(3).maxLength(1000),
  concorrentePerdido: vine.string().trim().maxLength(200).optional(),
})

export const interacaoValidator = vine.create({
  tipo: vine.enum(['whatsapp', 'ligacao', 'email', 'visita', 'reuniao']),
  resumo: vine.string().trim().minLength(2).maxLength(2000),
  adicionarAoProntuario: vine.boolean().optional(),
  categoriaProntuario: vine.string().trim().maxLength(50).optional(),
})

export const qualificarLeadValidator = vine.create({
  faixaOrcamento: vine.enum([
    'ate_80k',
    '80k_150k',
    '150k_300k',
    '300k_500k',
    'acima_500k',
    'ate_40k',
    '40k_80k',
    'acima_300k',
  ]),
  prazoObra: vine.enum([
    'pronto_imediato',
    'ate_3_meses',
    'ate_6_meses',
    'mais_12_meses',
    'venda_futura_18m',
  ]),
  tipoImovel: vine.enum(['apartamento', 'casa_condominio', 'casa_rua', 'comercial']),
  ambientesInteresse: vine
    .array(vine.string().trim().minLength(2).maxLength(100).use(ambienteValidoRule()))
    .minLength(1),
  orcamentoEstimado: vine.number().positive().nullable().optional(),
  possuiArquiteto: vine.boolean().optional(),
  arquitetoId: vine.number().positive().nullable().optional(),
  decisorPresente: vine.boolean().optional(),
  observacoes: vine.string().trim().maxLength(2000).nullable().optional(),
})

export const desqualificarLeadValidator = vine.create({
  motivoDesqualificacao: vine.string().trim().minLength(5).maxLength(1000),
})
