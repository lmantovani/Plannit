import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'
import { DateTime } from 'luxon'

const isoDateOuNullRule = vine.createRule((value: unknown, _options, field: FieldContext) => {
  if (value === null || value === undefined || value === '') return
  if (typeof value !== 'string') {
    field.report('Data informada deve ser uma string', 'isoDateOuNull', field)
    return
  }
  const dt = DateTime.fromISO(value)
  if (!dt.isValid) {
    field.report('Data informada é inválida (esperado formato AAAA-MM-DD)', 'isoDateOuNull', field)
  }
})

const slugOpcionalRule = vine.createRule((value: unknown, _options, field: FieldContext) => {
  if (value === null || value === undefined || value === '') {
    field.mutate(null, field)
    return
  }
  if (typeof value !== 'string') {
    field.report('Identificador (slug) deve ser uma string', 'slugOpcional', field)
    return
  }
  const trimmed = value.trim()
  if (trimmed.length < 2) {
    field.report('O identificador (slug) deve conter pelo menos 2 caracteres', 'slugOpcional', field)
    return
  }
  field.mutate(trimmed, field)
})

export const createAmbienteValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100),
  categoria: vine.string().trim().maxLength(100).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const updateAmbienteValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100).optional(),
  categoria: vine.string().trim().maxLength(100).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const createOrigemValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  isActive: vine.boolean().optional(),
})

export const updateOrigemValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  isActive: vine.boolean().optional(),
})

export const createCampanhaValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(150),
  dataInicio: vine.string().trim().use(isoDateOuNullRule()).nullable().optional(),
  dataFim: vine.string().trim().use(isoDateOuNullRule()).nullable().optional(),
  isActive: vine.boolean().optional(),
})

export const updateCampanhaValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(150).optional(),
  dataInicio: vine.string().trim().use(isoDateOuNullRule()).nullable().optional(),
  dataFim: vine.string().trim().use(isoDateOuNullRule()).nullable().optional(),
  isActive: vine.boolean().optional(),
})

export const createTipoCompromissoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const updateTipoCompromissoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const togglePermissaoValidator = vine.create({
  perfil: vine.string().trim().minLength(2).maxLength(50),
  permissaoCodigo: vine.string().trim().minLength(2).maxLength(100),
  concedido: vine.boolean(),
})

export const createPerfilValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  descricao: vine.string().trim().maxLength(255).nullable().optional(),
  copiarDePerfil: vine.string().trim().optional(),
  isActive: vine.boolean().optional(),
  ordem: vine.number().min(0).optional(),
})

export const updatePerfilValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  descricao: vine.string().trim().maxLength(255).nullable().optional(),
  isActive: vine.boolean().optional(),
  ordem: vine.number().min(0).optional(),
})

export const createRoteiroValidator = vine.create({
  titulo: vine.string().trim().minLength(2).maxLength(150),
  subtitulo: vine.string().trim().maxLength(255).nullable().optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  ambientes: vine.array(vine.string().trim()).optional(),
  secoes: vine.array(vine.any()).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const updateRoteiroValidator = vine.create({
  titulo: vine.string().trim().minLength(2).maxLength(150).optional(),
  subtitulo: vine.string().trim().maxLength(255).nullable().optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  ambientes: vine.array(vine.string().trim()).optional(),
  secoes: vine.array(vine.any()).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const createCategoriaProntuarioValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  icone: vine.string().trim().maxLength(50).nullable().optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const updateCategoriaProntuarioValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(100).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  icone: vine.string().trim().maxLength(50).nullable().optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const createKanbanQuadroValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  descricao: vine.string().trim().maxLength(255).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const updateKanbanQuadroValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  descricao: vine.string().trim().maxLength(255).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})

export const createKanbanEtapaValidator = vine.create({
  quadroId: vine.number().positive(),
  nome: vine.string().trim().minLength(2).maxLength(120),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  ordem: vine.number().min(0).optional(),
  exigeQualificacao: vine.boolean().optional(),
  exigeMotivoPerda: vine.boolean().optional(),
  tipoEstagio: vine.enum(['aberta', 'ganho', 'perdido', 'desqualificado']).optional(),
  isActive: vine.boolean().optional(),
})

export const updateKanbanEtapaValidator = vine.create({
  quadroId: vine.number().positive().optional(),
  nome: vine.string().trim().minLength(2).maxLength(120).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().maxLength(50).optional(),
  ordem: vine.number().min(0).optional(),
  exigeQualificacao: vine.boolean().optional(),
  exigeMotivoPerda: vine.boolean().optional(),
  tipoEstagio: vine.enum(['aberta', 'ganho', 'perdido', 'desqualificado']).optional(),
  isActive: vine.boolean().optional(),
})

const comercialMessagesProvider = new SimpleMessagesProvider({
  'nome.required': 'Informe o nome do item.',
  'nome.minLength': 'O nome deve ter no mínimo 2 caracteres.',
  'cor.regex': 'Informe uma cor hexadecimal válida (ex.: #DC2626).',
  'probabilidadeFechamentoPct.min': 'A probabilidade de fechamento deve estar entre 0% e 100%.',
  'probabilidadeFechamentoPct.max': 'A probabilidade de fechamento deve estar entre 0% e 100%.',
  'probabilidadeFechamentoPct.withoutDecimals': 'Informe um percentual inteiro de probabilidade.',
  'prazoFollowupDias.min': 'O prazo padrão de follow-up deve ser de pelo menos 1 dia.',
  'prazoFollowupDias.max': 'O prazo padrão de follow-up deve ser no máximo 365 dias.',
  'prazoFollowupDias.withoutDecimals': 'Informe um número inteiro de dias para o follow-up.',
  'familia.enum': 'Selecione uma família válida (Com Orçamento, Sem Orçamento ou Ambos).',
  'segmentoPadrao.enum': 'Selecione um segmento padrão válido (Móveis Soltos, Móveis Planejados ou Ambos).',
})

export const createTemperaturaOrcamentoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(80),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).optional(),
  probabilidadeFechamentoPct: vine.number().withoutDecimals().min(0).max(100),
  prazoFollowupDias: vine.number().withoutDecimals().min(1).max(365),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
createTemperaturaOrcamentoValidator.messagesProvider = comercialMessagesProvider

export const updateTemperaturaOrcamentoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(80).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  cor: vine.string().trim().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).optional(),
  probabilidadeFechamentoPct: vine.number().withoutDecimals().min(0).max(100).optional(),
  prazoFollowupDias: vine.number().withoutDecimals().min(1).max(365).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
updateTemperaturaOrcamentoValidator.messagesProvider = comercialMessagesProvider

export const createMotivoPerdaValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  familia: vine.enum(['com_orcamento', 'sem_orcamento', 'ambos']).optional(),
  exigeConcorrente: vine.boolean().optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
createMotivoPerdaValidator.messagesProvider = comercialMessagesProvider

export const updateMotivoPerdaValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  familia: vine.enum(['com_orcamento', 'sem_orcamento', 'ambos']).optional(),
  exigeConcorrente: vine.boolean().optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
updateMotivoPerdaValidator.messagesProvider = comercialMessagesProvider

export const createCategoriaProdutoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  segmentoPadrao: vine.enum(['moveis_soltos', 'moveis_planejados', 'ambos']).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
createCategoriaProdutoValidator.messagesProvider = comercialMessagesProvider

export const updateCategoriaProdutoValidator = vine.create({
  nome: vine.string().trim().minLength(2).maxLength(120).optional(),
  slug: vine.string().trim().use(slugOpcionalRule()).nullable().optional(),
  segmentoPadrao: vine.enum(['moveis_soltos', 'moveis_planejados', 'ambos']).optional(),
  ordem: vine.number().min(0).optional(),
  isActive: vine.boolean().optional(),
})
updateCategoriaProdutoValidator.messagesProvider = comercialMessagesProvider




