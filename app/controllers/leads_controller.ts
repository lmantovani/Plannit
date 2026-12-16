import type { HttpContext } from '@adonisjs/core/http'
import Lead, {
  OrigemLead,
  SegmentoLead,
  SEGMENTO_LEAD_LABELS,
  StatusFunil,
  STATUS_FUNIL_LABELS,
  FAIXA_ORCAMENTO_LABELS,
  PRAZO_OBRA_LABELS,
  TIPO_IMOVEL_LABELS,
} from '#models/lead'
import InteracaoLead from '#models/interacao_lead'
import Arquiteto from '#models/arquiteto'
import User, { PerfilUsuario } from '#models/user'
import HistoricoStatusLead from '#models/historico_status_lead'
import AmbienteCatalogo from '#models/ambiente_catalogo'
import OrigemLeadCatalogo from '#models/origem_lead_catalogo'
import CampanhaLead from '#models/campanha_lead'
import TipoCompromissoCatalogo from '#models/tipo_compromisso_catalogo'
import CategoriaProntuarioCatalogo from '#models/categoria_prontuario_catalogo'
import CategoriaProdutoCatalogo from '#models/categoria_produto_catalogo'
import MotivoPerdaCatalogo from '#models/motivo_perda_catalogo'
import AtendimentoRegistro, {
  StatusAtendimentoRegistro,
  TIPO_ATENDIMENTO_LABELS,
} from '#models/atendimento_registro'
import KanbanQuadroCatalogo from '#models/kanban_quadro_catalogo'
import KanbanEtapaCatalogo from '#models/kanban_etapa_catalogo'
import { StatusCompromisso } from '#models/compromisso_agenda'
import Cliente from '#models/cliente'
import ProntuarioCliente from '#models/prontuario_cliente'
import Projeto, { STATUS_PROJETO_LABELS, type StatusProjeto } from '#models/projeto'
import {
  createLeadValidator,
  criarNovaOportunidadeValidator,
  interacaoValidator,
  perderLeadValidator,
  updateStatusValidator,
  qualificarLeadValidator,
  desqualificarLeadValidator,
} from '#validators/lead'
import { DateTime } from 'luxon'

export default class LeadsController {
  private wantsJson(request: HttpContext['request']): boolean {
    const isInertia = Boolean(request.header('x-inertia'))
    if (isInertia) return false
    const accept = request.header('accept') || ''
    return accept.includes('application/json') || request.ajax() || request.qs().format === 'json'
  }

  private async resolverEtapaInicialPorSegmento(segmento: string): Promise<string> {
    if (segmento === SegmentoLead.MOVEIS_SOLTOS) {
      const primeiraEtapaSoltos = await KanbanEtapaCatalogo.query()
        .where('isActive', true)
        .whereHas('quadro', (q) => q.where('slug', 'moveis_soltos').where('isActive', true))
        .orderBy('ordem', 'asc')
        .first()
      return primeiraEtapaSoltos?.slug || StatusFunil.SOLTOS_ATENDIMENTO
    }
    return StatusFunil.NOVO_LEAD
  }

  private async resolverEtapaPerdidoPorSegmento(segmento: string): Promise<string> {
    if (segmento === SegmentoLead.MOVEIS_SOLTOS) {
      const etapaPerdidoSoltos = await KanbanEtapaCatalogo.query()
        .where('isActive', true)
        .where('tipoEstagio', 'perdido')
        .whereHas('quadro', (q) => q.where('slug', 'moveis_soltos').where('isActive', true))
        .orderBy('ordem', 'asc')
        .first()
      return etapaPerdidoSoltos?.slug || StatusFunil.SOLTOS_PERDIDO
    }
    return StatusFunil.PERDIDO
  }

  private async registrarHistoricoStatus(lead: Lead, statusDe: string | null, statusPara: string, user: User) {
    if (statusDe === statusPara) return

    const refDate = lead.statusAlteradoEm || lead.createdAt
    const tempoPermanencia = refDate ? Math.max(0, Math.floor(DateTime.now().diff(refDate, 'seconds').seconds)) : 0

    await HistoricoStatusLead.create({
      leadId: lead.id,
      alteradoPorId: user.id,
      statusDe: statusDe,
      statusPara: statusPara,
      tempoPermanenciaSegundos: statusDe ? tempoPermanencia : null,
    })

    lead.statusAlteradoEm = DateTime.now()
  }

  /**
   * Lista leads no CRM — renderiza a visão Kanban/Lista via Inertia.
   * Vendedor vê apenas seus próprios leads; Gestão vê todos e pode filtrar.
   */
  async index({ request, inertia, auth, response }: HttpContext) {
    const user = auth.user!
    const query = request.qs()
    const search = (query.q || '').trim()
    const statusFilter = query.statusFunil
    const origemFilter = query.origem
    const segmentoFilter = query.segmento
    const vendedorFilter = query.vendedorId ? Number(query.vendedorId) : null

    // Base query
    const leadsQuery = Lead.query().where('convertido_em_cliente', false)

    // Isolamento por perfil (SRS Seção 2)
    if (user.perfil === PerfilUsuario.VENDEDOR) {
      leadsQuery.where('vendedor_id', user.id)
    } else if (vendedorFilter) {
      leadsQuery.where('vendedor_id', vendedorFilter)
    }

    if (statusFilter) {
      leadsQuery.where('status_funil', statusFilter)
    }

    if (origemFilter) {
      leadsQuery.where('origem', origemFilter)
    }

    if (segmentoFilter === SegmentoLead.MOVEIS_SOLTOS || segmentoFilter === SegmentoLead.MOVEIS_PLANEJADOS) {
      leadsQuery.where('segmento', segmentoFilter)
    }

    if (search) {
      leadsQuery.where((builder) => {
        builder
          .whereILike('nome', `%${search}%`)
          .orWhereILike('telefone', `%${search}%`)
          .orWhereILike('email', `%${search}%`)
          .orWhereILike('cidade', `%${search}%`)
          .orWhereILike('produto_buscado', `%${search}%`)
      })
    }

    leadsQuery
      .preload('vendedor', (vQuery) => vQuery.select('id', 'nome', 'email'))
      .preload('qualificadoPor', (qQuery) => qQuery.select('id', 'nome', 'email'))
      .preload('arquiteto', (aQuery) => aQuery.select('id', 'nome', 'escritorio'))
      .preload('categoriaProduto', (cpQuery) => cpQuery.select('id', 'nome', 'slug', 'segmentoPadrao'))
      .preload('motivoPerdaCatalogo', (mpQuery) =>
        mpQuery.select('id', 'nome', 'slug', 'familia', 'exigeConcorrente')
      )
      .preload('projeto', (pQuery) => {
        pQuery.where('arquivado', false).preload('briefing')
      })
      .preload('compromissos', (cQuery) => {
        cQuery
          .orderBy('data_hora_inicio', 'asc')
          .preload('tipo')
          .preload('responsavel', (rQuery) => rQuery.select('id', 'nome'))
      })
      .preload('interacoes', (iQuery) => {
        iQuery.preload('responsavel', (rQuery) => rQuery.select('id', 'nome')).orderBy('createdAt', 'desc')
      })
      .preload('historicoStatus', (hQuery) => {
        hQuery.preload('alteradoPor', (rQuery) => rQuery.select('id', 'nome')).orderBy('createdAt', 'desc')
      })
      .orderBy('createdAt', 'desc')

    const rawLeads = await leadsQuery

    // Catálogo de Quadros e Etapas do Kanban
    const kanbanQuadrosCatalogo = await KanbanQuadroCatalogo.query()
      .where('isActive', true)
      .preload('etapas', (q) => {
        q.where('isActive', true).orderBy('ordem', 'asc').orderBy('nome', 'asc')
      })
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    const todasEtapasCatalogo = await KanbanEtapaCatalogo.query()
    const etapasLabelsMap: Record<string, string> = { ...STATUS_FUNIL_LABELS }
    const etapasTipoMap: Record<string, string> = {}

    for (const et of todasEtapasCatalogo) {
      etapasLabelsMap[et.slug] = et.nome
      etapasTipoMap[et.slug] = et.tipoEstagio
    }

    // Métricas para a barra superior calculadas direto dos models + catálogo de etapas
    const estatisticas = {
      total: rawLeads.length,
      ativos: rawLeads.filter((l) => {
        const tipo = etapasTipoMap[l.statusFunil]
        if (tipo) return tipo === 'aberta'
        return (
          l.statusFunil !== StatusFunil.FECHADO &&
          l.statusFunil !== StatusFunil.PERDIDO &&
          l.statusFunil !== StatusFunil.DESQUALIFICADO &&
          l.statusFunil !== StatusFunil.SOLTOS_VENDIDO &&
          l.statusFunil !== StatusFunil.SOLTOS_PERDIDO
        )
      }).length,
      fechados: rawLeads.filter(
        (l) =>
          etapasTipoMap[l.statusFunil] === 'ganho' ||
          l.statusFunil === StatusFunil.FECHADO ||
          l.statusFunil === StatusFunil.SOLTOS_VENDIDO
      ).length,
      perdidos: rawLeads.filter(
        (l) =>
          etapasTipoMap[l.statusFunil] === 'perdido' ||
          l.statusFunil === StatusFunil.PERDIDO ||
          l.statusFunil === StatusFunil.SOLTOS_PERDIDO
      ).length,
      descartesShowroom: rawLeads.filter((l) => Boolean(l.descarteShowroom)).length,
      estagnados: rawLeads.filter((l) => l.precisaAtencao).length,
    }

    const agora = DateTime.now().toUTC()

    // Formata leads para o frontend com getters computados e relações seguras
    const leads = rawLeads.map((lead) => {
      const compromissosAbertos = (lead.compromissos || []).filter(
        (c) => c.status === StatusCompromisso.AGENDADO || c.status === StatusCompromisso.REAGENDADO
      )
      const proximo = compromissosAbertos[0] || null

      let proximoCompromisso: any = null
      if (proximo) {
        const dtInicio = proximo.dataHoraInicio ? proximo.dataHoraInicio.toUTC() : null
        const dtFim = proximo.dataHoraFim ? proximo.dataHoraFim.toUTC() : null
        const isHoje = dtInicio ? dtInicio.hasSame(agora, 'day') : false
        const isAtrasado = Boolean(
          (dtFim && dtFim < agora) || (dtInicio && dtInicio < agora.minus({ hours: 1 }))
        )

        proximoCompromisso = {
          id: proximo.id,
          titulo: proximo.titulo,
          dataHoraInicio: dtInicio ? dtInicio.toISO() : null,
          dataHoraFim: dtFim ? dtFim.toISO() : null,
          local: proximo.local,
          status: proximo.status,
          tipoNome: proximo.tipo?.nome || 'Geral',
          tipoCor: proximo.tipo?.cor || '#64748B',
          responsavelNome: proximo.responsavel?.nome || 'Não definido',
          isHoje,
          isAtrasado,
          tipo: proximo.tipo
            ? {
                id: proximo.tipo.id,
                nome: proximo.tipo.nome,
                slug: proximo.tipo.slug,
                cor: proximo.tipo.cor,
              }
            : null,
          responsavel: proximo.responsavel
            ? {
                id: proximo.responsavel.id,
                nome: proximo.responsavel.nome,
              }
            : null,
        }
      }

      const compromissos = (lead.compromissos || []).map((c) => ({
        id: c.id,
        titulo: c.titulo,
        dataHoraInicio: c.dataHoraInicio ? c.dataHoraInicio.toISO() : null,
        dataHoraFim: c.dataHoraFim ? c.dataHoraFim.toISO() : null,
        local: c.local,
        status: c.status,
        responsavelNome: c.responsavel?.nome || 'Não definido',
        responsavelId: c.responsavelId,
        tipoNome: c.tipo?.nome || 'Geral',
        tipoCor: c.tipo?.cor || '#64748B',
        tipoId: c.tipoId,
        desfecho: c.desfecho,
        observacoes: c.observacoes,
        tipo: c.tipo
          ? {
              id: c.tipo.id,
              nome: c.tipo.nome,
              slug: c.tipo.slug,
              cor: c.tipo.cor,
            }
          : null,
        responsavel: c.responsavel
          ? {
              id: c.responsavel.id,
              nome: c.responsavel.nome,
            }
          : null,
      }))

      const segmentoAtual = lead.segmento || SegmentoLead.MOVEIS_PLANEJADOS

      return {
        id: lead.id,
        nome: lead.nome,
        telefone: lead.telefone || null,
        email: lead.email,
        cidade: lead.cidade,
        estado: lead.estado,
        segmento: segmentoAtual,
        segmentoLabel: SEGMENTO_LEAD_LABELS[segmentoAtual] || 'Móveis Planejados',
        produtoBuscado: lead.produtoBuscado || null,
        categoriaProdutoId: lead.categoriaProdutoId || null,
        categoriaProduto: lead.categoriaProduto
          ? {
              id: lead.categoriaProduto.id,
              nome: lead.categoriaProduto.nome,
              slug: lead.categoriaProduto.slug,
              segmentoPadrao: lead.categoriaProduto.segmentoPadrao,
            }
          : null,
        origem: lead.origem,
        origemDescricao: lead.origemDescricao,
        campanha: lead.campanha,
        statusFunil: lead.statusFunil,
        qualificado: lead.qualificado,
        orcamentoEstimado: lead.orcamentoEstimado ? Number(lead.orcamentoEstimado) : null,
        faixaOrcamento: lead.faixaOrcamento,
        faixaOrcamentoLabel: lead.faixaOrcamento ? FAIXA_ORCAMENTO_LABELS[lead.faixaOrcamento] || lead.faixaOrcamento : null,
        prazoObra: lead.prazoObra,
        prazoObraLabel: lead.prazoObra ? PRAZO_OBRA_LABELS[lead.prazoObra] || lead.prazoObra : null,
        tipoImovel: lead.tipoImovel,
        tipoImovelLabel: lead.tipoImovel ? TIPO_IMOVEL_LABELS[lead.tipoImovel] || lead.tipoImovel : null,
        ambientesInteresse: (lead.ambientesInteresse as string[]) || [],
        possuiArquiteto: lead.possuiArquiteto,
        arquitetoId: lead.arquitetoId,
        arquiteto: lead.arquiteto ? { id: lead.arquiteto.id, nome: lead.arquiteto.nome, escritorio: lead.arquiteto.escritorio } : null,
        decisorPresente: lead.decisorPresente,
        qualificadoEm: lead.qualificadoEm ? lead.qualificadoEm.toISO() : null,
        qualificadoPorId: lead.qualificadoPorId,
        qualificadoPor: lead.qualificadoPor ? { id: lead.qualificadoPor.id, nome: lead.qualificadoPor.nome } : null,
        motivoDesqualificacao: lead.motivoDesqualificacao,
        motivoPerda: lead.motivoPerda,
        motivoPerdaId: lead.motivoPerdaId || null,
        motivoPerdaCatalogo: lead.motivoPerdaCatalogo
          ? {
              id: lead.motivoPerdaCatalogo.id,
              nome: lead.motivoPerdaCatalogo.nome,
              slug: lead.motivoPerdaCatalogo.slug,
              familia: lead.motivoPerdaCatalogo.familia,
              exigeConcorrente: Boolean(lead.motivoPerdaCatalogo.exigeConcorrente),
            }
          : null,
        descarteShowroom: Boolean(lead.descarteShowroom),
        dataFechamentoPerda: lead.dataFechamentoPerda ? lead.dataFechamentoPerda.toISODate() : null,
        concorrentePerdido: lead.concorrentePerdido,
        convertidoEmCliente: lead.convertidoEmCliente,
        clienteId: lead.clienteId || null,
        projeto: lead.projeto
          ? {
              id: lead.projeto.id,
              codigo: lead.projeto.codigo,
              status: lead.projeto.status,
              statusLabel:
                STATUS_PROJETO_LABELS[lead.projeto.status as StatusProjeto] || lead.projeto.status,
              valorContrato: lead.projeto.valorContrato ? Number(lead.projeto.valorContrato) : null,
              briefingId: lead.projeto.briefing ? lead.projeto.briefing.id : null,
              briefingScore: lead.projeto.briefing ? Number(lead.projeto.briefing.score || 0) : null,
              briefingStatus: lead.projeto.briefing ? lead.projeto.briefing.status : null,
            }
          : null,
        statusAlteradoEm: lead.statusAlteradoEm ? lead.statusAlteradoEm.toISO() : null,
        ultimaInteracaoEm: lead.ultimaInteracaoEm ? lead.ultimaInteracaoEm.toISO() : null,
        createdAt: lead.createdAt ? lead.createdAt.toISO() : null,
        updatedAt: lead.updatedAt ? lead.updatedAt.toISO() : null,
        vendedorId: lead.vendedorId,
        diasSemInteracao: lead.diasSemInteracao,
        precisaAtencao: lead.precisaAtencao,
        vendedor: lead.vendedor
          ? { id: lead.vendedor.id, nome: lead.vendedor.nome, email: lead.vendedor.email }
          : null,
        interacoes: (lead.interacoes || []).map((i) => ({
          id: i.id,
          leadId: i.leadId,
          tipo: i.tipo,
          resumo: i.resumo,
          createdAt: i.createdAt ? i.createdAt.toISO() : null,
          responsavel: i.responsavel
            ? { id: i.responsavel.id, nome: i.responsavel.nome }
            : null,
        })),
        historicoStatus: (lead.historicoStatus || []).map((h) => ({
          id: h.id,
          leadId: h.leadId,
          statusDe: h.statusDe,
          statusDeLabel: h.statusDe ? etapasLabelsMap[h.statusDe] || h.statusDe : null,
          statusPara: h.statusPara,
          statusParaLabel: etapasLabelsMap[h.statusPara] || h.statusPara,
          tempoPermanenciaSegundos: h.tempoPermanenciaSegundos,
          observacao: h.observacao,
          createdAt: h.createdAt ? h.createdAt.toISO() : null,
          alteradoPor: h.alteradoPor ? { id: h.alteradoPor.id, nome: h.alteradoPor.nome } : null,
        })),
        proximoCompromisso,
        compromissos,
      }
    })

    // Lista de vendedores para o seletor de gestores
    let vendedores: Array<{ id: number; nome: string }> = []
    if (user.isGestor || user.isSuperuser) {
      const sellers = await User.query()
        .whereIn('perfil', [PerfilUsuario.VENDEDOR, PerfilUsuario.GERENTE_COMERCIAL, PerfilUsuario.DIRETORIA])
        .where('is_active', true)
        .orderBy('nome', 'asc')
      vendedores = sellers.map((s) => ({ id: s.id, nome: s.nome }))
    }

    // Lista de arquitetos ativos para a modal de qualificação
    const arquitetos = await Arquiteto.query()
      .where('is_active', true)
      .select('id', 'nome', 'escritorio')
      .orderBy('nome', 'asc')

    // Tabelas de apoio ativas
    const ambientesCatalogo = await AmbienteCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    const origensCatalogo = await OrigemLeadCatalogo.query()
      .where('isActive', true)
      .orderBy('nome', 'asc')

    const campanhasCatalogo = await CampanhaLead.query()
      .where('isActive', true)
      .orderBy('nome', 'asc')

    const tiposCompromissoCatalogo = await TipoCompromissoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    const categoriasProntuarioCatalogo = await CategoriaProntuarioCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    const categoriasProdutoCatalogo = await CategoriaProdutoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    const motivosPerdaCatalogo = await MotivoPerdaCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .orderBy('nome', 'asc')

    // Pendências de cadastro pós-atendimento do vendedor logado (quando terceiro concluiu na Fila)
    const pendenciasPosAtendimentoRows = await AtendimentoRegistro.query()
      .where('status', StatusAtendimentoRegistro.CONCLUIDO)
      .where('cadastro_pendente_vendedor', true)
      .where('vendedor_id', user.id)
      .preload('vendedor', (q) => q.select('id', 'nome'))
      .preload('arquiteto', (q) => q.select('id', 'nome', 'escritorio'))
      .orderBy('concluido_em', 'desc')
      .limit(20)

    const clientesCatalogo = await Cliente.query()
      .where('isActive', true)
      .select('id', 'nome', 'telefone', 'email', 'arquitetoId')
      .orderBy('nome', 'asc')

    const colaboradores = (user.isGestor || user.isSuperuser)
      ? await User.query()
          .where('is_active', true)
          .orderBy('nome', 'asc')
          .select('id', 'nome', 'email', 'perfil')
      : [{ id: user.id, nome: user.nome, email: user.email, perfil: user.perfil }]

    const props = {
      leads,
      estatisticas,
      vendedores,
      colaboradores: colaboradores.map((c) => ({
        id: c.id,
        nome: c.nome,
        email: c.email,
        perfil: c.perfil,
      })),
      arquitetos: arquitetos.map((a) => ({ id: a.id, nome: a.nome, escritorio: a.escritorio })),
      clientesCatalogo: clientesCatalogo.map((cl) => ({
        id: cl.id,
        nome: cl.nome,
        telefone: cl.telefone,
        email: cl.email,
        arquitetoId: cl.arquitetoId,
      })),
      ambientesCatalogo: ambientesCatalogo.map((a) => ({ id: a.id, nome: a.nome, categoria: a.categoria })),
      origensCatalogo: origensCatalogo.map((o) => ({ id: o.id, nome: o.nome, slug: o.slug })),
      campanhasCatalogo: campanhasCatalogo.map((c) => ({ id: c.id, nome: c.nome })),
      tiposCompromissoCatalogo: tiposCompromissoCatalogo.map((t) => ({
        id: t.id,
        nome: t.nome,
        slug: t.slug,
        cor: t.cor,
        ordem: t.ordem,
      })),
      categoriasProntuarioCatalogo: categoriasProntuarioCatalogo.map((cp) => ({
        id: cp.id,
        nome: cp.nome,
        slug: cp.slug,
        cor: cp.cor,
        icone: cp.icone,
        ordem: cp.ordem,
      })),
      categoriasProdutoCatalogo: categoriasProdutoCatalogo.map((cat) => ({
        id: cat.id,
        nome: cat.nome,
        slug: cat.slug,
        segmentoPadrao: cat.segmentoPadrao,
        ordem: cat.ordem,
      })),
      motivosPerdaCatalogo: motivosPerdaCatalogo.map((mp) => ({
        id: mp.id,
        nome: mp.nome,
        slug: mp.slug,
        familia: mp.familia,
        exigeConcorrente: Boolean(mp.exigeConcorrente),
        ordem: mp.ordem,
      })),
      pendenciasPosAtendimento: pendenciasPosAtendimentoRows.map((reg) => ({
        id: reg.id,
        data: reg.data ? reg.data.toISODate() : null,
        tipoAtendimento: reg.tipoAtendimento,
        tipoAtendimentoLabel: TIPO_ATENDIMENTO_LABELS[reg.tipoAtendimento] || reg.tipoAtendimento,
        clienteNome: reg.clienteNome,
        clienteTelefone: reg.clienteTelefone,
        segmento: reg.segmento || null,
        categoriaProdutoId: reg.categoriaProdutoId || null,
        produtoBuscado: reg.produtoBuscado || null,
        observacao: reg.observacao || null,
        concluidoEm: reg.concluidoEm ? reg.concluidoEm.toISO() : null,
        arquiteto: reg.arquiteto
          ? { id: reg.arquiteto.id, nome: reg.arquiteto.nome, escritorio: reg.arquiteto.escritorio }
          : null,
      })),
      kanbanQuadrosCatalogo: kanbanQuadrosCatalogo.map((q) => ({
        id: q.id,
        nome: q.nome,
        slug: q.slug,
        descricao: q.descricao,
        cor: q.cor,
        ordem: q.ordem,
        etapas: (q.etapas || []).map((e) => ({
          id: e.id,
          quadroId: e.quadroId,
          nome: e.nome,
          slug: e.slug,
          cor: e.cor,
          ordem: e.ordem,
          exigeQualificacao: e.exigeQualificacao,
          exigeMotivoPerda: e.exigeMotivoPerda,
          tipoEstagio: e.tipoEstagio,
        })),
      })),
      filtros: {
        q: search,
        statusFunil: statusFilter || '',
        origem: origemFilter || '',
        segmento: segmentoFilter || '',
        vendedorId: vendedorFilter || '',
      },
      isVendedor: user.perfil === PerfilUsuario.VENDEDOR,
    }

    if (this.wantsJson(request)) {
      return response.json(props)
    }

    return inertia.render('crm/index', props)
  }

  /**
   * RF001 — Cadastra novo lead (ou novo card de projeto para um cliente já existente).
   */
  async store({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(createLeadValidator)

    // Auto-atribuição para vendedor caso não tenha sido especificado
    let vendedorId = payload.vendedorId
    if (!vendedorId && user.perfil === PerfilUsuario.VENDEDOR) {
      vendedorId = user.id
    }

    const segmento = payload.segmento || SegmentoLead.MOVEIS_PLANEJADOS
    const descarteShowroom = Boolean(payload.descarteShowroom)
    const origemFinal = payload.origem || (descarteShowroom ? OrigemLead.SHOWROOM : OrigemLead.OUTRO)
    const telefoneNormalizado = payload.telefone || null

    if (!descarteShowroom && (!payload.nome || payload.nome.trim().length < 2)) {
      if (this.wantsJson(request)) {
        return response.unprocessableEntity({
          errors: [
            {
              field: 'nome',
              rule: 'required',
              message: 'Informe o nome completo do lead (mínimo 2 caracteres).',
            },
          ],
        })
      }
      session.flash('error', 'Informe o nome completo do lead (mínimo 2 caracteres).')
      return response.redirect().back()
    }

    // Especificador desacoplado da origem: aceito em qualquer origem quando possuiArquiteto está ativo
    // ou quando origem === 'arquiteto'. Se o usuário desmarcar possuiArquiteto (false), descarta arquitetoId.
    const possuiArquitetoFinal =
      origemFinal === OrigemLead.ARQUITETO
        ? true
        : payload.possuiArquiteto !== undefined
          ? Boolean(payload.possuiArquiteto)
          : Boolean(payload.arquitetoId)
    const arquitetoId = possuiArquitetoFinal ? payload.arquitetoId || null : null

    // Fluxo de Descarte Rápido de Showroom (Etapa 03): registra demanda não atendida sem poluir carteira/funil ativo
    if (descarteShowroom) {
      const motivoCatalogo = payload.motivoPerdaId
        ? await MotivoPerdaCatalogo.query()
            .where('id', payload.motivoPerdaId)
            .where('isActive', true)
            .first()
        : null

      if (!motivoCatalogo) {
        if (this.wantsJson(request)) {
          return response.unprocessableEntity({
            errors: [
              {
                field: 'motivoPerdaId',
                rule: 'required',
                message: 'Selecione um motivo de descarte ativo do catálogo.',
              },
            ],
          })
        }
        session.flash('error', 'Selecione um motivo de descarte ativo do catálogo.')
        return response.redirect().back()
      }

      const categoriaSelecionada = payload.categoriaProdutoId
        ? await CategoriaProdutoCatalogo.find(payload.categoriaProdutoId)
        : null

      const nomeDescarte =
        payload.nome?.trim() ||
        (payload.produtoBuscado?.trim()
          ? `Visitante Showroom — ${payload.produtoBuscado.trim().slice(0, 120)}`
          : categoriaSelecionada
            ? `Visitante Showroom — ${categoriaSelecionada.nome}`
            : 'Visitante Showroom')

      const statusPerdido = await this.resolverEtapaPerdidoPorSegmento(segmento)
      const dataHoje = DateTime.now().setZone('America/Sao_Paulo')

      const leadDescarte = await Lead.create({
        nome: nomeDescarte,
        telefone: telefoneNormalizado,
        email: payload.email || null,
        cidade: payload.cidade || null,
        estado: payload.estado || null,
        segmento,
        produtoBuscado: payload.produtoBuscado || null,
        categoriaProdutoId: payload.categoriaProdutoId || null,
        origem: origemFinal,
        origemDescricao: origemFinal === OrigemLead.OUTRO ? payload.origemDescricao || null : null,
        campanha: payload.campanha || null,
        vendedorId: vendedorId || null,
        arquitetoId,
        possuiArquiteto: possuiArquitetoFinal,
        clienteId: payload.clienteId || null,
        statusFunil: statusPerdido,
        qualificado: false,
        descarteShowroom: true,
        motivoPerdaId: motivoCatalogo.id,
        motivoPerda: motivoCatalogo.nome,
        dataFechamentoPerda: dataHoje,
      })

      await this.registrarHistoricoStatus(leadDescarte, null, statusPerdido, user)
      await leadDescarte.save()

      if (payload.observacao?.trim()) {
        await InteracaoLead.create({
          leadId: leadDescarte.id,
          responsavelId: user.id,
          tipo: 'visita',
          resumo: `Descarte rápido de showroom (${motivoCatalogo.nome}): ${payload.observacao.trim()}`,
        })
      }

      if (this.wantsJson(request)) {
        return response.created({
          message: `Descarte rápido de showroom registrado (${motivoCatalogo.nome}).`,
          lead: {
            id: leadDescarte.id,
            nome: leadDescarte.nome,
            telefone: leadDescarte.telefone,
            segmento: leadDescarte.segmento,
            statusFunil: leadDescarte.statusFunil,
            origem: leadDescarte.origem,
            produtoBuscado: leadDescarte.produtoBuscado,
            categoriaProdutoId: leadDescarte.categoriaProdutoId,
            descarteShowroom: true,
            motivoPerdaId: leadDescarte.motivoPerdaId,
            motivoPerda: leadDescarte.motivoPerda,
            dataFechamentoPerda: leadDescarte.dataFechamentoPerda?.toISODate() || null,
            clienteId: leadDescarte.clienteId,
          },
        })
      }

      session.flash('success', `Descarte rápido de showroom registrado (${motivoCatalogo.nome}).`)
      return response.redirect().back()
    }

    const nomeLeadFinal = payload.nome!.trim()

    // Garante vínculo imediato com a Ficha do Cliente (reaproveita clienteId se informado ou busca por telefone/nome)
    let cliente: Cliente | null = null
    if (payload.clienteId) {
      cliente = await Cliente.find(payload.clienteId)
    }

    if (!cliente) {
      cliente = await Cliente.query()
        .where('isActive', true)
        .where((q) => {
          if (telefoneNormalizado) {
            q.where('telefone', telefoneNormalizado).orWhereILike('nome', nomeLeadFinal)
          } else {
            q.whereILike('nome', nomeLeadFinal)
          }
        })
        .first()
    }

    if (!cliente) {
      cliente = await Cliente.create({
        nome: nomeLeadFinal,
        telefone: telefoneNormalizado,
        email: payload.email || null,
        arquitetoId,
        tipo: 'pessoa_fisica',
        isActive: true,
        cadastroAprovado: false,
      })
    }

    const statusInicial = await this.resolverEtapaInicialPorSegmento(segmento)

    const lead = await Lead.create({
      nome: nomeLeadFinal,
      telefone: telefoneNormalizado,
      email: payload.email || null,
      cidade: payload.cidade || null,
      estado: payload.estado || null,
      segmento,
      produtoBuscado: payload.produtoBuscado || null,
      categoriaProdutoId: payload.categoriaProdutoId || null,
      origem: origemFinal,
      origemDescricao: origemFinal === OrigemLead.OUTRO ? payload.origemDescricao || null : null,
      campanha: payload.campanha || null,
      vendedorId: vendedorId || null,
      arquitetoId,
      possuiArquiteto: possuiArquitetoFinal,
      clienteId: cliente.id,
      statusFunil: statusInicial,
      qualificado: false,
      descarteShowroom: false,
    })

    await this.registrarHistoricoStatus(lead, null, statusInicial, user)
    await lead.save()

    const segmentoDesc = SEGMENTO_LEAD_LABELS[segmento] || 'Móveis Planejados'

    if (this.wantsJson(request)) {
      return response.created({
        message: `Lead "${nomeLeadFinal}" (${segmentoDesc}) cadastrado com sucesso!`,
        lead: {
          id: lead.id,
          nome: lead.nome,
          telefone: lead.telefone,
          segmento: lead.segmento,
          statusFunil: lead.statusFunil,
          origem: lead.origem,
          produtoBuscado: lead.produtoBuscado,
          categoriaProdutoId: lead.categoriaProdutoId,
          possuiArquiteto: lead.possuiArquiteto,
          arquitetoId: lead.arquitetoId,
          clienteId: lead.clienteId,
        },
      })
    }

    session.flash('success', `Lead "${nomeLeadFinal}" (${segmentoDesc}) cadastrado com sucesso!`)
    return response.redirect().back()
  }

  /**
   * Abre a Ficha Cadastral do Cliente (/clientes/:id) a partir de um Lead do CRM.
   * Caso o lead ainda não possua clienteId vinculado, cria/vincula automaticamente a ficha.
   */
  async abrirFichaCliente({ params, request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const lead = await Lead.find(params.id)

    if (!lead) {
      session.flash('error', 'Lead não encontrado.')
      if (this.wantsJson(request)) {
        return response.notFound({ message: 'Lead não encontrado.' })
      }
      return response.redirect().back()
    }

    // Isolamento por perfil: vendedor só acessa a ficha dos seus próprios leads
    if (user.perfil === PerfilUsuario.VENDEDOR && lead.vendedorId !== user.id) {
      session.flash('error', 'Você não tem permissão para acessar a ficha deste lead.')
      if (this.wantsJson(request)) {
        return response.forbidden({ message: 'Você não tem permissão para acessar a ficha deste lead.' })
      }
      return response.redirect().back()
    }

    let cliente: Cliente | null = null
    if (lead.clienteId) {
      cliente = await Cliente.find(lead.clienteId)
    }

    if (!cliente) {
      cliente = await Cliente.query()
        .where('isActive', true)
        .where((q) => {
          if (lead.telefone) {
            q.where('telefone', lead.telefone).orWhereILike('nome', lead.nome.trim())
          } else {
            q.whereILike('nome', lead.nome.trim())
          }
        })
        .first()

      if (!cliente) {
        cliente = await Cliente.create({
          nome: lead.nome.trim(),
          telefone: lead.telefone || null,
          email: lead.email || null,
          arquitetoId: lead.arquitetoId || null,
          tipo: 'pessoa_fisica',
          isActive: true,
          cadastroAprovado: false,
        })
      }

      lead.clienteId = cliente.id
      await lead.save()

      // Sincroniza projetos do lead que estivessem sem cliente_id
      await Projeto.query()
        .where('lead_id', lead.id)
        .whereNull('cliente_id')
        .update({ cliente_id: cliente.id })
    }

    if (this.wantsJson(request)) {
      return response.json({
        clienteId: cliente.id,
        redirectUrl: `/clientes/${cliente.id}`,
      })
    }

    return response.redirect().toRoute('clientes.show', { id: cliente.id })
  }

  /**
   * Cria um novo card no Kanban do CRM para o mesmo cliente a partir de um card existente,
   * permitindo iniciar um novo projeto (com seu próprio briefing exclusivo) sem duplicar o cliente.
   */
  async criarNovoProjetoCard({ params, request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const leadOriginal = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(criarNovaOportunidadeValidator)
    const segmento = payload.segmento || SegmentoLead.MOVEIS_PLANEJADOS

    let cliente: Cliente | null = null
    if (leadOriginal.clienteId) {
      cliente = await Cliente.find(leadOriginal.clienteId)
    }

    if (!cliente) {
      cliente = await Cliente.query()
        .where('isActive', true)
        .where((q) => {
          if (leadOriginal.telefone) {
            q.where('telefone', leadOriginal.telefone).orWhereILike('nome', leadOriginal.nome.trim())
          } else {
            q.whereILike('nome', leadOriginal.nome.trim())
          }
        })
        .first()

      if (!cliente) {
        cliente = await Cliente.create({
          nome: leadOriginal.nome.trim(),
          telefone: leadOriginal.telefone || null,
          email: leadOriginal.email || null,
          arquitetoId: leadOriginal.arquitetoId || null,
          tipo: 'pessoa_fisica',
          isActive: true,
          cadastroAprovado: false,
        })
      }

      leadOriginal.clienteId = cliente.id
      await leadOriginal.save()
    }

    const statusInicial = await this.resolverEtapaInicialPorSegmento(segmento)
    const segmentoDesc = SEGMENTO_LEAD_LABELS[segmento] || 'Móveis Planejados'

    const novoLead = await Lead.create({
      nome: cliente.nome,
      telefone: cliente.telefone || leadOriginal.telefone || null,
      email: cliente.email || leadOriginal.email,
      cidade: leadOriginal.cidade,
      estado: leadOriginal.estado || 'SP',
      segmento,
      produtoBuscado: payload.produtoBuscado || null,
      categoriaProdutoId: payload.categoriaProdutoId || null,
      origem: leadOriginal.origem || OrigemLead.INDICACAO,
      origemDescricao: leadOriginal.origemDescricao,
      vendedorId: leadOriginal.vendedorId || user.id,
      arquitetoId: cliente.arquitetoId || leadOriginal.arquitetoId,
      possuiArquiteto: Boolean(cliente.arquitetoId || leadOriginal.arquitetoId),
      clienteId: cliente.id,
      convertidoEmCliente: false,
      statusFunil: statusInicial,
      qualificado: false,
      ultimaInteracaoEm: DateTime.now(),
    })

    await this.registrarHistoricoStatus(novoLead, null, statusInicial, user)
    await novoLead.save()

    await InteracaoLead.create({
      leadId: novoLead.id,
      responsavelId: user.id,
      tipo: 'reuniao',
      resumo:
        segmento === SegmentoLead.MOVEIS_SOLTOS
          ? `Nova oportunidade de Móveis Soltos aberta no CRM para o cliente ${cliente.nome} (a partir do card #${leadOriginal.id}).${payload.produtoBuscado ? ` Produto buscado: ${payload.produtoBuscado}.` : ''}`
          : `Novo card de Móveis Planejados aberto no CRM para o cliente ${cliente.nome} (a partir do card #${leadOriginal.id}). Qualifique os ambientes deste novo projeto para iniciar seu briefing exclusivo.`,
    })

    if (this.wantsJson(request)) {
      return response.created({
        message: `Nova oportunidade (${segmentoDesc}) criada no CRM.`,
        leadId: novoLead.id,
        clienteId: cliente.id,
        segmento: novoLead.segmento,
        statusFunil: novoLead.statusFunil,
      })
    }

    session.flash(
      'success',
      segmento === SegmentoLead.MOVEIS_SOLTOS
        ? `Nova oportunidade de Móveis Soltos criada no quadro "Móveis Soltos" para "${cliente.nome}"!`
        : `Novo card de Móveis Planejados criado na coluna "Novo Lead" para "${cliente.nome}"! Qualifique os ambientes para iniciar o novo briefing.`
    )
    return response.redirect().back()
  }

  /**
   * Atualização de status no Kanban (Drag and Drop) com guardrails RN001 e RF004.
   */
  async updateStatus({ params, request, response, auth, session }: HttpContext) {
    const lead = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(updateStatusValidator)
    const user = auth.user!

    const etapaDestino = await KanbanEtapaCatalogo.findBy('slug', payload.statusFunil)

    const etapasPosVisitaFallback: string[] = [
      StatusFunil.EM_BRIEFING,
      StatusFunil.FILA_PROJETO,
      StatusFunil.EM_PROJETO,
      StatusFunil.EM_FECHAMENTO,
    ]

    const exigeQualificacao = etapaDestino
      ? etapaDestino.exigeQualificacao
      : etapasPosVisitaFallback.includes(payload.statusFunil)

    // RN001: Bloqueia avanço para briefing/projeto/pós-venda sem qualificação prévia
    if (exigeQualificacao && !lead.qualificado) {
      session.flash(
        'error',
        'RN001 — Bloqueio de Funil: O lead precisa ser qualificado antes de avançar para esta etapa.'
      )
      return response.redirect().back()
    }

    const exigeMotivoPerda = etapaDestino
      ? etapaDestino.exigeMotivoPerda || etapaDestino.tipoEstagio === 'perdido'
      : payload.statusFunil === StatusFunil.PERDIDO

    // RF004: Exige motivo ao marcar como Perdido
    if (exigeMotivoPerda && !payload.motivoPerda) {
      session.flash(
        'error',
        'RF004: É obrigatório informar o motivo da perda ao arquivar um lead como perdido.'
      )
      return response.redirect().back()
    }

    const statusAnterior = lead.statusFunil
    lead.statusFunil = payload.statusFunil
    if (exigeMotivoPerda) {
      lead.motivoPerda = payload.motivoPerda || null
      lead.concorrentePerdido = payload.concorrentePerdido || null
    }

    await this.registrarHistoricoStatus(lead, statusAnterior, payload.statusFunil, user)
    await lead.save()

    const labelDestino =
      etapaDestino?.nome || STATUS_FUNIL_LABELS[payload.statusFunil] || payload.statusFunil
    session.flash('success', `Status de "${lead.nome}" atualizado para "${labelDestino}".`)
    return response.redirect().back()
  }

  /**
   * RN001 — Registra qualificação estruturada do lead com validação dos 5 critérios.
   */
  async qualificar({ params, request, auth, response, session }: HttpContext) {
    const user = auth.user!
    const lead = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(qualificarLeadValidator)

    lead.qualificado = true
    lead.faixaOrcamento = payload.faixaOrcamento
    lead.prazoObra = payload.prazoObra
    lead.tipoImovel = payload.tipoImovel
    lead.ambientesInteresse = payload.ambientesInteresse
    lead.orcamentoEstimado = payload.orcamentoEstimado ? String(payload.orcamentoEstimado) : null
    lead.possuiArquiteto = Boolean(payload.possuiArquiteto || payload.arquitetoId)
    lead.arquitetoId = payload.arquitetoId || null
    lead.decisorPresente = payload.decisorPresente !== undefined ? payload.decisorPresente : true
    lead.qualificadoEm = DateTime.now()
    lead.qualificadoPorId = user.id

    const statusAnterior = lead.statusFunil

    // Se estiver em etapas preliminares, avança para Em Visita
    if (
      lead.statusFunil === StatusFunil.NOVO_LEAD ||
      lead.statusFunil === StatusFunil.QUALIFICANDO
    ) {
      lead.statusFunil = StatusFunil.EM_VISITA
    }

    await this.registrarHistoricoStatus(lead, statusAnterior, lead.statusFunil, user)
    await lead.save()

    // Registra interação automática de auditoria na timeline
    const orcamentoDesc = FAIXA_ORCAMENTO_LABELS[payload.faixaOrcamento] || payload.faixaOrcamento
    const prazoDesc = PRAZO_OBRA_LABELS[payload.prazoObra] || payload.prazoObra
    const tipoDesc = TIPO_IMOVEL_LABELS[payload.tipoImovel] || payload.tipoImovel
    const ambientesDesc = (payload.ambientesInteresse || []).join(', ')

    await InteracaoLead.create({
      leadId: lead.id,
      responsavelId: user.id,
      tipo: 'reuniao',
      resumo: `Qualificação RN001 Concluída: [${tipoDesc}] • Orçamento: ${orcamentoDesc} • Prazo: ${prazoDesc} • Ambientes: ${ambientesDesc}.${payload.observacoes ? ` Detalhes: ${payload.observacoes}` : ''}`,
    })

    lead.ultimaInteracaoEm = DateTime.now()
    await lead.save()

    session.flash('success', `Lead "${lead.nome}" qualificado com sucesso! Etapa de briefing liberada.`)
    return response.redirect().back()
  }

  /**
   * RN001 — Desqualifica o lead caso não atenda aos critérios da Líder Móveis.
   */
  async desqualificar({ params, request, auth, response, session }: HttpContext) {
    const user = auth.user!
    const lead = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(desqualificarLeadValidator)

    const statusAnterior = lead.statusFunil
    lead.statusFunil = StatusFunil.DESQUALIFICADO
    lead.qualificado = false
    lead.motivoDesqualificacao = payload.motivoDesqualificacao

    await this.registrarHistoricoStatus(lead, statusAnterior, lead.statusFunil, user)
    await lead.save()

    await InteracaoLead.create({
      leadId: lead.id,
      responsavelId: user.id,
      tipo: 'ligacao',
      resumo: `Lead Desqualificado (RN001): ${payload.motivoDesqualificacao}`,
    })

    lead.ultimaInteracaoEm = DateTime.now()
    await lead.save()

    session.flash('success', `Lead "${lead.nome}" desqualificado.`)
    return response.redirect().back()
  }

  /**
   * RF004 — Marca o lead como Perdido exigindo motivo da perda.
   */
  async marcarPerdido({ params, request, auth, response, session }: HttpContext) {
    const user = auth.user!
    const lead = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(perderLeadValidator)

    const statusAnterior = lead.statusFunil
    const statusPerdido = await this.resolverEtapaPerdidoPorSegmento(
      lead.segmento || SegmentoLead.MOVEIS_PLANEJADOS
    )
    lead.statusFunil = statusPerdido
    lead.motivoPerda = payload.motivoPerda
    lead.concorrentePerdido = payload.concorrentePerdido || null

    await this.registrarHistoricoStatus(lead, statusAnterior, lead.statusFunil, user)
    await lead.save()
    session.flash('success', `Lead "${lead.nome}" marcado como perdido.`)
    return response.redirect().back()
  }

  /**
   * RF003 & RF005 — Registra interação na timeline e atualiza última_interacao_em.
   */
  async registrarInteracao({ params, request, response, auth, session }: HttpContext) {
    const lead = await Lead.findOrFail(params.id)
    const payload = await request.validateUsing(interacaoValidator)
    const user = auth.user!

    await InteracaoLead.create({
      leadId: lead.id,
      responsavelId: user.id,
      tipo: payload.tipo,
      resumo: payload.resumo,
    })

    let salvoNoProntuario = false
    if (payload.adicionarAoProntuario) {
      if (!lead.clienteId) {
        let cliente = await Cliente.query()
          .where('isActive', true)
          .where((q) => {
            if (lead.telefone) {
              q.where('telefone', lead.telefone).orWhereILike('nome', lead.nome.trim())
            } else {
              q.whereILike('nome', lead.nome.trim())
            }
          })
          .first()

        if (!cliente) {
          cliente = await Cliente.create({
            nome: lead.nome.trim(),
            telefone: lead.telefone || null,
            email: lead.email || null,
            arquitetoId: lead.arquitetoId || null,
            tipo: 'pessoa_fisica',
            isActive: true,
            cadastroAprovado: false,
          })
        }

        lead.clienteId = cliente.id
      }

      await ProntuarioCliente.create({
        clienteId: lead.clienteId,
        autorId: user.id,
        leadId: lead.id,
        categoria: payload.categoriaProntuario || 'pessoal',
        titulo: `Anotação via CRM (${payload.tipo})`,
        descricao: payload.resumo,
      })

      salvoNoProntuario = true
    }

    lead.ultimaInteracaoEm = DateTime.now()
    await lead.save()

    session.flash(
      'success',
      salvoNoProntuario
        ? 'Interação registrada e adicionada ao prontuário do cliente!'
        : 'Interação registrada com sucesso!'
    )
    return response.redirect().back()
  }
}
