import vine, { SimpleMessagesProvider } from '@vinejs/vine'

export const entrarFilaValidator = vine.create({
  vendedorId: vine.number().positive().optional(),
})

export const mudarDisponibilidadeValidator = vine.create({
  status: vine.enum(['disponivel', 'ocupado_interno', 'pausa', 'ausente'] as const),
  motivoIndisponibilidade: vine.string().trim().maxLength(255).nullable().optional(),
})

export const reordenarFilaValidator = vine.create({
  direcao: vine.enum(['up', 'down', 'top', 'bottom'] as const).optional(),
  novaPosicao: vine.number().positive().optional(),
  motivo: vine.string().trim().maxLength(255).nullable().optional(),
})

export const iniciarAtendimentoValidator = vine.create({
  vendedorId: vine.number().positive(),
  tipoAtendimento: vine.enum([
    'porta_novo',
    'retorno_carteira',
    'indicacao_especificador',
    'agendado',
    'outro',
  ] as const),
  clienteId: vine.number().positive().nullable().optional(),
  clienteNome: vine.string().trim().maxLength(180).nullable().optional(),
  clienteTelefone: vine.string().trim().maxLength(40).nullable().optional(),
  arquitetoId: vine.number().positive().nullable().optional(),
  motivoPulo: vine
    .enum([
      'cliente_procurou_vendedor',
      'parceiro_especificador',
      'vendedor_recusou',
      'vendedor_ocupado_briefing',
      'outro',
    ] as const)
    .nullable()
    .optional(),
  justificativaPulo: vine.string().trim().maxLength(1000).nullable().optional(),
  observacao: vine.string().trim().maxLength(1000).nullable().optional(),
})

const catalogoMessages = new SimpleMessagesProvider({
  'categoriaProdutoId.database.exists': 'Selecione uma categoria de produto ativa do catálogo.',
  'motivoPerdaId.database.exists': 'Selecione um motivo de perda/descarte ativo do catálogo.',
})

export const concluirAtendimentoValidator = vine.create({
  gerarPendenciaVendedor: vine.boolean().optional(),
  desfecho: vine
    .enum([
      'gerou_orcamento',
      'gerou_lead',
      'retorno_agendado',
      'nao_evoluiu',
      'outro',
    ] as const)
    .nullable()
    .optional(),
  segmento: vine.enum(['moveis_soltos', 'moveis_planejados'] as const).nullable().optional(),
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
  produtoBuscado: vine.string().trim().maxLength(300).nullable().optional(),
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
    .nullable()
    .optional(),
  observacao: vine.string().trim().maxLength(1000).nullable().optional(),
  criarLeadNoCrm: vine.boolean().optional(),
  clienteId: vine.number().positive().nullable().optional(),
  clienteNome: vine.string().trim().maxLength(180).nullable().optional(),
  clienteTelefone: vine.string().trim().maxLength(40).nullable().optional(),
})

concluirAtendimentoValidator.messagesProvider = catalogoMessages

export const completarCadastroAtendimentoValidator = vine.create({
  desfecho: vine.enum([
    'gerou_orcamento',
    'gerou_lead',
    'retorno_agendado',
    'nao_evoluiu',
    'outro',
  ] as const),
  segmento: vine.enum(['moveis_soltos', 'moveis_planejados'] as const).nullable().optional(),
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
  produtoBuscado: vine.string().trim().maxLength(300).nullable().optional(),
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
    .nullable()
    .optional(),
  observacao: vine.string().trim().maxLength(1000).nullable().optional(),
  criarLeadNoCrm: vine.boolean().optional(),
  clienteNome: vine.string().trim().maxLength(180).nullable().optional(),
  clienteTelefone: vine.string().trim().maxLength(40).nullable().optional(),
})

completarCadastroAtendimentoValidator.messagesProvider = catalogoMessages
