import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Head, router, useForm, usePage } from '@inertiajs/react'
import AppLayout from '../../layouts/app_layout'
import {
  FUNIL_ETAPAS,
  ORIGEM_LABELS,
  ORIGEM_ESPECIFICADOR,
  ORIGEM_OUTRO,
  SEGMENTO_LABELS,
  timeAgo,
  formatDate,
  formatDateTime,
  type FunilEtapa,
  type KanbanQuadroCatalogoItem,
  type SegmentoLeadTipo,
} from '../../lib/constants'
import {
  Search,
  Plus,
  Kanban as KanbanIcon,
  List as ListIcon,
  Phone,
  Mail,
  Building2,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Calendar,
  X,
  Send,
  Sparkles,
  FileText,
  ExternalLink,
  RotateCw,
  History,
  ChevronDown,
  ChevronUp,
  Armchair,
  Layers,
  Tag,
  Compass,
  ClipboardCheck,
  Ban,
  Eye,
  EyeOff,
} from 'lucide-react'
import clsx from 'clsx'
import { DateTime } from 'luxon'
import { toast } from 'sonner'
import QualificarLeadModal, { ArquitetoOption } from '../../components/crm/QualificarLeadModal'
import ModalNovoParceiroRapido, {
  type EspecificadorItem,
} from '../../components/especificadores/ModalNovoParceiroRapido'
import EspecificadorAutocomplete from '../../components/especificadores/EspecificadorAutocomplete'
import CampanhaAutocomplete from '../../components/crm/CampanhaAutocomplete'
import BuscaAutocomplete from '../../components/ui/BuscaAutocomplete'
import { useSincronizarCatalogos } from '../../lib/catalogos'
import ModalNovoCompromisso from '../agenda/components/ModalNovoCompromisso'
import ModalConcluirCompromisso from '../agenda/components/ModalConcluirCompromisso'
import type { TipoCompromisso, Colaborador, Compromisso } from '../agenda/types'
import TempoColunasPanel from './components/TempoColunasPanel'
import CompromissosLeadPanel from './components/CompromissosLeadPanel'
import { formatarDuracaoDetalhada, calcularTempoPorColuna } from '../../lib/tempo_colunas'

export type LeadInteracao = {
  id: number
  leadId: number
  tipo: string
  resumo: string
  createdAt: string | null
  responsavel: { id: number; nome: string } | null
}

export type LeadHistoricoStatus = {
  id: number
  statusDe: string | null
  statusDeLabel: string | null
  statusPara: string
  statusParaLabel: string
  tempoPermanenciaSegundos: number | null
  observacao: string | null
  createdAt: string | null
  alteradoPor: { id: number; nome: string } | null
}

export type ProximoCompromissoLead = {
  id: number
  titulo: string
  dataHoraInicio: string
  dataHoraFim?: string | null
  local?: string | null
  status?: string
  tipoNome: string
  tipoCor: string
  responsavelNome: string
  isHoje: boolean
  isAtrasado: boolean
  tipo?: { id: number; nome: string; slug?: string; cor: string } | null
  responsavel?: { id: number; nome: string } | null
}

export type CompromissoItemLead = {
  id: number
  titulo: string
  dataHoraInicio: string
  dataHoraFim?: string | null
  local?: string | null
  status: string
  responsavelNome: string
  responsavelId?: number
  tipoNome: string
  tipoCor: string
  tipoId?: number
  desfecho?: string | null
  observacoes?: string | null
  tipo?: { id: number; nome: string; slug?: string; cor: string } | null
  responsavel?: { id: number; nome: string } | null
}

export type LeadProjetoVinculado = {
  id: number
  codigo: string
  status: string
  statusLabel: string
  valorContrato: number | null
  briefingId: number | null
  briefingScore: number | null
  briefingStatus: string | null
}

export type MotivoPerdaOption = {
  id: number
  nome: string
  slug: string
  familia: 'sem_orcamento' | 'com_orcamento' | 'ambos' | string
  exigeConcorrente: boolean
  ordem?: number
}

export type PendenciaPosAtendimentoItem = {
  id: number
  data: string | null
  tipoAtendimento: string
  tipoAtendimentoLabel: string
  clienteNome: string | null
  clienteTelefone: string | null
  segmento: string | null
  categoriaProdutoId: number | null
  produtoBuscado: string | null
  observacao: string | null
  concluidoEm: string | null
  arquiteto: { id: number; nome: string; escritorio: string | null } | null
}

export type CategoriaProdutoOption = {
  id: number
  nome: string
  slug: string
  segmentoPadrao: 'moveis_soltos' | 'moveis_planejados' | 'ambos' | string
  ordem?: number
}

export type LeadItem = {
  id: number
  nome: string
  telefone: string | null
  email: string | null
  cidade: string | null
  estado: string | null
  segmento: SegmentoLeadTipo | string
  segmentoLabel: string
  produtoBuscado: string | null
  categoriaProdutoId: number | null
  categoriaProduto: CategoriaProdutoOption | null
  origem: string
  origemDescricao: string | null
  campanha: string | null
  statusFunil: string
  qualificado: boolean
  orcamentoEstimado: number | null
  faixaOrcamento: string | null
  faixaOrcamentoLabel: string | null
  prazoObra: string | null
  prazoObraLabel: string | null
  tipoImovel: string | null
  tipoImovelLabel: string | null
  ambientesInteresse: string[]
  possuiArquiteto: boolean
  arquitetoId: number | null
  arquiteto: { id: number; nome: string; escritorio: string | null } | null
  decisorPresente: boolean
  qualificadoEm: string | null
  qualificadoPorId: number | null
  qualificadoPor: { id: number; nome: string } | null
  motivoDesqualificacao: string | null
  motivoPerda: string | null
  motivoPerdaId?: number | null
  motivoPerdaCatalogo?: MotivoPerdaOption | null
  descarteShowroom?: boolean
  dataFechamentoPerda?: string | null
  concorrentePerdido: string | null
  convertidoEmCliente: boolean
  clienteId?: number | null
  projeto?: LeadProjetoVinculado | null
  statusAlteradoEm: string | null
  ultimaInteracaoEm: string | null
  createdAt: string | null
  updatedAt: string | null
  vendedorId: number | null
  diasSemInteracao: number
  precisaAtencao: boolean
  vendedor: { id: number; nome: string; email: string } | null
  interacoes: LeadInteracao[]
  historicoStatus: LeadHistoricoStatus[]
  proximoCompromisso?: ProximoCompromissoLead | null
  compromissos?: CompromissoItemLead[]
}

export type Estatisticas = {
  total: number
  ativos: number
  fechados: number
  perdidos: number
  descartesShowroom?: number
  estagnados: number
}

export type VendedorOption = {
  id: number
  nome: string
}

export type ClienteCatalogoOption = {
  id: number
  nome: string
  telefone: string | null
  email: string | null
  arquitetoId: number | null
}

export type PageProps = {
  leads: LeadItem[]
  estatisticas: Estatisticas
  vendedores: VendedorOption[]
  colaboradores?: Colaborador[]
  arquitetos: ArquitetoOption[]
  clientesCatalogo?: ClienteCatalogoOption[]
  ambientesCatalogo?: { id: number; nome: string; categoria: string }[]
  origensCatalogo?: { id: number; nome: string; slug: string }[]
  campanhasCatalogo?: { id: number; nome: string }[]
  tiposCompromissoCatalogo?: TipoCompromisso[]
  categoriasProntuarioCatalogo?: Array<{
    id: number
    nome: string
    slug: string
    cor: string
    icone?: string | null
    ordem?: number
  }>
  categoriasProdutoCatalogo?: CategoriaProdutoOption[]
  motivosPerdaCatalogo?: MotivoPerdaOption[]
  pendenciasPosAtendimento?: PendenciaPosAtendimentoItem[]
  kanbanQuadrosCatalogo?: KanbanQuadroCatalogoItem[]
  filtros: {
    q: string
    statusFunil: string
    origem: string
    segmento?: string
    vendedorId: number | string
  }
  isVendedor: boolean
}

export function getBadgeUrgenciaCompromisso(proximo: ProximoCompromissoLead) {
  let labelHorario = ''
  try {
    const dt = DateTime.fromISO(proximo.dataHoraInicio)
    if (dt.isValid) {
      const hora = dt.minute === 0 ? dt.toFormat('HH') + 'h' : dt.toFormat('HH:mm')
      const data = dt.toFormat('dd/MM')
      labelHorario = `${data} ${hora}`
    } else {
      labelHorario = proximo.dataHoraInicio
    }
  } catch {
    labelHorario = proximo.dataHoraInicio
  }

  const tipoNome = proximo.tipoNome || proximo.titulo

  if (proximo.isAtrasado) {
    return {
      classes: 'bg-rose-50 text-rose-700 border-rose-200',
      iconClass: 'text-rose-600',
      statusText: 'Atrasado',
      labelHorario,
      tipoNome,
    }
  }

  if (proximo.isHoje) {
    return {
      classes: 'bg-blue-50 text-blue-700 border-blue-200 font-semibold',
      iconClass: 'text-blue-600',
      statusText: 'Hoje',
      labelHorario,
      tipoNome,
    }
  }

  return {
    classes: 'bg-stone-50 text-stone-700 border-stone-200',
    iconClass: 'text-stone-500',
    statusText: 'Futuro',
    labelHorario,
    tipoNome,
  }
}

const CRMIndex: React.FC<PageProps> = ({
  leads,
  estatisticas,
  vendedores,
  colaboradores = [],
  arquitetos,
  clientesCatalogo = [],
  ambientesCatalogo = [],
  origensCatalogo = [],
  campanhasCatalogo = [],
  tiposCompromissoCatalogo = [],
  categoriasProntuarioCatalogo = [],
  categoriasProdutoCatalogo = [],
  motivosPerdaCatalogo = [],
  pendenciasPosAtendimento = [],
  kanbanQuadrosCatalogo = [],
  filtros,
  isVendedor,
}) => {
  useSincronizarCatalogos([
    'kanbanQuadrosCatalogo',
    'categoriasProntuarioCatalogo',
    'categoriasProdutoCatalogo',
    'motivosPerdaCatalogo',
    'origensCatalogo',
    'campanhasCatalogo',
    'tiposCompromissoCatalogo',
    'ambientesCatalogo',
  ])
  const [view, setView] = useState<'kanban' | 'lista'>('kanban')
  const [search, setSearch] = useState(filtros.q || '')
  const [origemFiltro, setOrigemFiltro] = useState(filtros.origem || '')
  const [segmentoFiltro, setSegmentoFiltro] = useState(filtros.segmento || '')
  const [mostrarDescartesShowroom, setMostrarDescartesShowroom] = useState(false)
  const [pendenciaParaCompletar, setPendenciaParaCompletar] =
    useState<PendenciaPosAtendimentoItem | null>(null)
  const [vendedorFiltro, setVendedorFiltro] = useState<string>(
    filtros.vendedorId ? String(filtros.vendedorId) : ''
  )

  // Constrói a lista de quadros ativos do catálogo (com fallback para os 5 quadros padrão)
  const quadrosKanban = useMemo<KanbanQuadroCatalogoItem[]>(() => {
    if (kanbanQuadrosCatalogo && kanbanQuadrosCatalogo.length > 0) {
      return kanbanQuadrosCatalogo
    }
    const defs = [
      { id: 1, nome: 'Kanban Comercial', slug: 'comercial', descricao: null, cor: '#b45309', ordem: 1 },
      { id: 2, nome: 'Móveis Soltos', slug: 'moveis_soltos', descricao: null, cor: '#d97706', ordem: 2 },
      { id: 3, nome: 'Pós-venda (Conferência)', slug: 'pos_venda_conferencia', descricao: null, cor: '#0284c7', ordem: 3 },
      { id: 4, nome: 'Pós-venda - Entrega e Montagem', slug: 'pos_venda_entrega_montagem', descricao: null, cor: '#059669', ordem: 4 },
      { id: 5, nome: 'Pós-venda - Assistência Técnica', slug: 'pos_venda_assistencia_tecnica', descricao: null, cor: '#7c3aed', ordem: 5 },
    ]
    return defs.map((q) => ({
      ...q,
      etapas: FUNIL_ETAPAS.filter((e) => e.quadroSlug === q.slug && e.key !== 'em_visita').map(
        (e, idx) => ({
          id: idx + 1,
          quadroId: q.id,
          nome: e.label,
          slug: e.key,
          cor: e.cor,
          ordem: idx + 1,
          exigeQualificacao: Boolean(e.exigeQualificacao),
          exigeMotivoPerda: Boolean(e.exigeMotivoPerda),
          tipoEstagio: e.tipoEstagio || 'aberta',
        })
      ),
    }))
  }, [kanbanQuadrosCatalogo])

  const [quadroSelecionadoSlug, setQuadroSelecionadoSlug] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const quadroQs = new URLSearchParams(window.location.search).get('quadro')
      if (quadroQs && quadrosKanban.some((q) => q.slug === quadroQs)) {
        return quadroQs
      }
    }
    return quadrosKanban[0]?.slug || 'comercial'
  })
  const [isRefreshingKanban, setIsRefreshingKanban] = useState(false)
  const [dragOverQuadroSlug, setDragOverQuadroSlug] = useState<string | null>(null)

  const quadroAtivo = useMemo(() => {
    return (
      quadrosKanban.find((q) => q.slug === quadroSelecionadoSlug) ||
      quadrosKanban[0] ||
      null
    )
  }, [quadrosKanban, quadroSelecionadoSlug])

  // Mapa completo de todas as etapas de todos os quadros (para labels, cores e regras RN001/RF004)
  const mapaTodasEtapas = useMemo(() => {
    const map: Record<
      string,
      {
        key: string
        label: string
        cor: string
        quadroSlug: string
        quadroNome: string
        exigeQualificacao: boolean
        exigeMotivoPerda: boolean
        tipoEstagio: string
      }
    > = {}

    for (const f of FUNIL_ETAPAS) {
      map[f.key] = {
        key: f.key,
        label: f.label,
        cor: f.cor,
        quadroSlug: f.quadroSlug || 'comercial',
        quadroNome: 'Kanban Comercial',
        exigeQualificacao: Boolean(f.exigeQualificacao),
        exigeMotivoPerda: Boolean(f.exigeMotivoPerda),
        tipoEstagio: f.tipoEstagio || 'aberta',
      }
    }

    for (const q of quadrosKanban) {
      for (const e of q.etapas || []) {
        map[e.slug] = {
          key: e.slug,
          label: e.nome,
          cor: e.cor,
          quadroSlug: q.slug,
          quadroNome: q.nome,
          exigeQualificacao: e.exigeQualificacao,
          exigeMotivoPerda: e.exigeMotivoPerda,
          tipoEstagio: e.tipoEstagio,
        }
      }
    }

    return map
  }, [quadrosKanban])

  const etapasAtivasDoQuadro = useMemo<FunilEtapa[]>(() => {
    if (!quadroAtivo) return FUNIL_ETAPAS
    return (quadroAtivo.etapas || []).map((e) => ({
      key: e.slug,
      label: e.nome,
      cor: e.cor,
      bg: 'bg-stone-50',
      border: 'border-stone-200',
      text: 'text-stone-700',
      quadroSlug: quadroAtivo.slug,
      quadroNome: quadroAtivo.nome,
      exigeQualificacao: e.exigeQualificacao,
      exigeMotivoPerda: e.exigeMotivoPerda,
      tipoEstagio: e.tipoEstagio,
    }))
  }, [quadroAtivo])

  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null)
  const [showNovoModal, setShowNovoModal] = useState(false)
  const [leadParaPerder, setLeadParaPerder] = useState<LeadItem | null>(null)
  const [leadParaQualificar, setLeadParaQualificar] = useState<LeadItem | null>(null)
  const [agendamentoLead, setAgendamentoLead] = useState<LeadItem | null>(null)
  const [compromissoParaConcluir, setCompromissoParaConcluir] = useState<Compromisso | null>(null)
  const [dragOverCol, setDragOverCol] = useState<string | null>(null)
  const draggedLeadId = useRef<number | null>(null)

  const origensMap = React.useMemo(() => {
    const map: Record<string, string> = { ...ORIGEM_LABELS }
    if (origensCatalogo) {
      for (const o of origensCatalogo) {
        map[o.slug] = o.nome
      }
    }
    return map
  }, [origensCatalogo])

  // Encontra lead selecionado sempre atualizado
  const selectedLead = leads.find((l) => l.id === selectedLeadId) || null

  // Filtro local em tempo real (descartes rápidos de showroom ficam ocultos no Kanban por padrão para não poluir)
  const filteredLeads = leads.filter((l) => {
    if (l.descarteShowroom && !mostrarDescartesShowroom) {
      return false
    }

    const termo = search.toLowerCase()
    const matchSearch =
      !search ||
      l.nome.toLowerCase().includes(termo) ||
      (l.telefone && l.telefone.includes(search)) ||
      (l.email && l.email.toLowerCase().includes(termo)) ||
      (l.cidade && l.cidade.toLowerCase().includes(termo)) ||
      (l.produtoBuscado && l.produtoBuscado.toLowerCase().includes(termo)) ||
      (l.categoriaProduto?.nome && l.categoriaProduto.nome.toLowerCase().includes(termo))

    const matchOrigem = !origemFiltro || l.origem === origemFiltro
    const matchSegmento = !segmentoFiltro || l.segmento === segmentoFiltro
    const matchVendedor = !vendedorFiltro || String(l.vendedorId) === vendedorFiltro

    return matchSearch && matchOrigem && matchSegmento && matchVendedor
  })

  // Normaliza status legado 'em_visita' para 'qualificando' caso 'em_visita' não seja uma coluna ativa
  const temColunaEmVisita = useMemo(
    () => quadrosKanban.some((q) => (q.etapas || []).some((e) => e.slug === 'em_visita')),
    [quadrosKanban]
  )

  const getStatusEfetivoNoKanban = (statusFunil: string) => {
    if (statusFunil === 'em_visita' && !temColunaEmVisita) {
      return 'qualificando'
    }
    return statusFunil
  }

  // Contagem de leads por quadro (para exibir nos badges do seletor de quadros)
  const contagemPorQuadro = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const q of quadrosKanban) {
      const slugsDoQuadro = new Set((q.etapas || []).map((e) => e.slug))
      counts[q.slug] = filteredLeads.filter((l) =>
        slugsDoQuadro.has(getStatusEfetivoNoKanban(l.statusFunil))
      ).length
    }
    return counts
  }, [quadrosKanban, filteredLeads, temColunaEmVisita])

  // Agrupa leads por coluna para o Quadro Ativo do Kanban
  const leadsPorStatus = useMemo(() => {
    return etapasAtivasDoQuadro.reduce(
      (acc, etapa) => {
        acc[etapa.key] = filteredLeads.filter(
          (l) => getStatusEfetivoNoKanban(l.statusFunil) === etapa.key
        )
        return acc
      },
      {} as Record<string, LeadItem[]>
    )
  }, [etapasAtivasDoQuadro, filteredLeads, temColunaEmVisita])

  // Handlers de Drag and Drop e mudança de etapa
  const handleDragStart = (leadId: number) => {
    draggedLeadId.current = leadId
  }

  const moverLeadParaEtapa = (lead: LeadItem, targetStatus: string) => {
    if (!lead || lead.statusFunil === targetStatus) return

    const infoDestino = mapaTodasEtapas[targetStatus]
    const exigePerda =
      targetStatus === 'perdido' ||
      infoDestino?.exigeMotivoPerda ||
      infoDestino?.tipoEstagio === 'perdido'

    // Se estiver movendo para 'perdido', abre o modal com motivo obrigatório (RF004)
    if (exigePerda) {
      setLeadParaPerder(lead)
      return
    }

    // RN001: Bloqueio de avanço para etapas que exigem qualificação
    const exigeQualif =
      infoDestino !== undefined
        ? infoDestino.exigeQualificacao
        : ['em_briefing', 'fila_projeto', 'em_projeto', 'em_fechamento'].includes(targetStatus)

    if (exigeQualif && !lead.qualificado) {
      toast.error(
        'RN001 — O lead precisa ser qualificado antes de avançar para esta etapa.'
      )
      setSelectedLeadId(lead.id)
      setLeadParaQualificar(lead)
      return
    }

    // Envia atualização de status para o backend
    router.patch(
      `/crm/leads/${lead.id}/status`,
      { statusFunil: targetStatus },
      {
        preserveScroll: true,
        onError: (errors) => {
          toast.error(errors.statusFunil || 'Erro ao atualizar status do lead')
        },
      }
    )
  }

  const handleDrop = (targetStatus: string) => {
    const leadId = draggedLeadId.current
    setDragOverCol(null)
    setDragOverQuadroSlug(null)
    draggedLeadId.current = null

    if (!leadId) return
    const lead = leads.find((l) => l.id === leadId)
    if (!lead) return
    moverLeadParaEtapa(lead, targetStatus)
  }

  const handleDropOnQuadroTab = (quadroAlvo: KanbanQuadroCatalogoItem) => {
    const leadId = draggedLeadId.current
    setDragOverCol(null)
    setDragOverQuadroSlug(null)
    draggedLeadId.current = null

    if (!leadId) return
    const lead = leads.find((l) => l.id === leadId)
    const primeiraEtapa = quadroAlvo.etapas?.[0]
    if (!lead || !primeiraEtapa) return

    setQuadroSelecionadoSlug(quadroAlvo.slug)
    moverLeadParaEtapa(lead, primeiraEtapa.slug)
  }

  // Qualificar lead (RN001) - Abre o modal com critérios estruturados
  const handleAbrirQualificacao = (lead: LeadItem) => {
    setLeadParaQualificar(lead)
  }

  // Iniciar Briefing Técnico para o Lead Qualificado
  const [iniciandoBriefing, setIniciandoBriefing] = useState(false)

  const handleIniciarBriefing = (leadId: number) => {
    if (iniciandoBriefing) return
    setIniciandoBriefing(true)
    router.post(
      '/briefings',
      { leadId },
      {
        onError: (err) => {
          toast.error(err.erro || 'Erro ao iniciar briefing para este lead')
        },
        onFinish: () => setIniciandoBriefing(false),
      }
    )
  }

  return (
    <AppLayout
      title="CRM & Pipeline Comercial"
      subtitle="Acompanhamento do funil de vendas, qualificação e histórico de interações"
    >
      <Head title="CRM & Pipeline Comercial — Líder Móveis Planejados" />

      <div className="flex flex-col flex-1 gap-4 max-w-full">
        {/* Banner de Pendências Pós-Atendimento da Fila (Reunião 26/11) */}
        {pendenciasPosAtendimento.length > 0 && (
          <div className="card p-3.5 bg-amber-50/90 border border-amber-300/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                <ClipboardCheck size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-950">
                  Você tem {pendenciasPosAtendimento.length}{' '}
                  {pendenciasPosAtendimento.length === 1
                    ? 'atendimento da Fila aguardando conclusão de cadastro'
                    : 'atendimentos da Fila aguardando conclusão de cadastro'}
                </p>
                <p className="text-[11px] text-amber-900/90 mt-0.5">
                  Encerrado pela recepção/gestão para liberar a fila. Complete os dados para abrir o card no CRM ou registrar descarte rápido.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => setPendenciaParaCompletar(pendenciasPosAtendimento[0])}
                className="btn btn-primary btn-sm text-xs gap-1.5"
              >
                <ClipboardCheck size={13} />
                <span>Completar 1ª Pendência</span>
              </button>
              <a
                href="/atendimentos/fila"
                className="btn btn-secondary btn-sm text-xs bg-white"
              >
                Ver na Fila ↗
              </a>
            </div>
          </div>
        )}

        {/* Painel de Métricas */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="card p-3 sm:p-4 border-l-4 border-l-stone-600 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Total Leads</p>
              <p className="text-xl font-bold text-stone-800 mt-0.5">{estatisticas.total}</p>
            </div>
            <User className="text-stone-300" size={24} />
          </div>

          <div className="card p-3 sm:p-4 border-l-4 border-l-primary-500 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Em Andamento</p>
              <p className="text-xl font-bold text-primary-700 mt-0.5">{estatisticas.ativos}</p>
            </div>
            <Clock className="text-primary-300" size={24} />
          </div>

          <div className="card p-3 sm:p-4 border-l-4 border-l-amber-500 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">
                Estagnados (&gt;3d)
              </p>
              <p className="text-xl font-bold text-amber-600 mt-0.5">{estatisticas.estagnados}</p>
            </div>
            <AlertTriangle className="text-amber-400" size={24} />
          </div>

          <div className="card p-3 sm:p-4 border-l-4 border-l-emerald-500 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Fechados</p>
              <p className="text-xl font-bold text-emerald-600 mt-0.5">{estatisticas.fechados}</p>
            </div>
            <CheckCircle2 className="text-emerald-300" size={24} />
          </div>

          <div className="card p-3 sm:p-4 border-l-4 border-l-rose-500 flex items-center justify-between col-span-2 sm:col-span-1">
            <div>
              <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">Perdidos</p>
              <p className="text-xl font-bold text-rose-600 mt-0.5">{estatisticas.perdidos}</p>
            </div>
            <XCircle className="text-rose-300" size={24} />
          </div>
        </div>

        {/* Toolbar de Ações & Filtros */}
        <div className="card p-3 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            {/* Input de Busca */}
            <div className="relative flex-1 max-w-xs">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, telefone, produto..."
                className="input pl-9 py-1.5 text-xs w-full"
              />
            </div>

            {/* Filtro de Segmento */}
            <select
              value={segmentoFiltro}
              onChange={(e) => setSegmentoFiltro(e.target.value)}
              className="input py-1.5 text-xs w-40"
              aria-label="Filtrar por segmento"
            >
              <option value="">Todos Segmentos</option>
              <option value="moveis_soltos">Móveis Soltos</option>
              <option value="moveis_planejados">Móveis Planejados</option>
            </select>

            {/* Filtro de Origem */}
            <select
              value={origemFiltro}
              onChange={(e) => setOrigemFiltro(e.target.value)}
              className="input py-1.5 text-xs w-36"
            >
              <option value="">Todas Origens</option>
              {Object.entries(origensMap).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            {/* Filtro de Vendedor (Gestores) */}
            {vendedores && vendedores.length > 0 && (
              <select
                value={vendedorFiltro}
                onChange={(e) => setVendedorFiltro(e.target.value)}
                className="input py-1.5 text-xs w-44"
              >
                <option value="">Todos os Vendedores</option>
                {vendedores.map((v) => (
                  <option key={v.id} value={String(v.id)}>
                    {v.nome}
                  </option>
                ))}
              </select>
            )}

            {/* Toggle Descartes Rápidos de Showroom (desligado por padrão para não poluir) */}
            {(estatisticas.descartesShowroom || 0) > 0 && (
              <button
                type="button"
                onClick={() => setMostrarDescartesShowroom((v) => !v)}
                className={clsx(
                  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                  mostrarDescartesShowroom
                    ? 'bg-rose-50 text-rose-800 border-rose-300'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                )}
                title="Por padrão, descartes rápidos de showroom não poluem o Kanban mas continuam contabilizados nas métricas"
              >
                {mostrarDescartesShowroom ? <Eye size={13} /> : <EyeOff size={13} />}
                <span>
                  Descartes Showroom ({estatisticas.descartesShowroom})
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Alternador de Visualização */}
            <div className="bg-stone-100 p-0.5 rounded-lg flex items-center border border-stone-200">
              <button
                type="button"
                onClick={() => setView('kanban')}
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                  view === 'kanban'
                    ? 'bg-white text-stone-800 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                )}
                title="Visualização em Kanban"
              >
                <KanbanIcon size={14} />
                <span className="hidden sm:inline">Kanban</span>
              </button>

              <button
                type="button"
                onClick={() => setView('lista')}
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                  view === 'lista'
                    ? 'bg-white text-stone-800 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                )}
                title="Visualização em Lista"
              >
                <ListIcon size={14} />
                <span className="hidden sm:inline">Lista</span>
              </button>
            </div>

            {/* Botão Novo Lead */}
            <button
              type="button"
              onClick={() => setShowNovoModal(true)}
              className="btn btn-primary btn-sm gap-1.5 text-xs shadow-sm"
            >
              <Plus size={15} />
              <span>Novo Lead</span>
            </button>
          </div>
        </div>

        {/* Barra Seletora de Quadros (Pipelines) do Kanban */}
        <div className="card p-2.5 bg-white flex flex-wrap items-center justify-between gap-2.5 border border-stone-200/90">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider px-2 shrink-0">
              Quadros:
            </span>
            {quadrosKanban.map((q) => {
              const isSelected = quadroAtivo?.slug === q.slug
              const isDragTarget = dragOverQuadroSlug === q.slug
              const count = contagemPorQuadro[q.slug] || 0

              return (
                <button
                  key={q.slug}
                  type="button"
                  onClick={() => setQuadroSelecionadoSlug(q.slug)}
                  onDragOver={(e) => {
                    e.preventDefault()
                    if (dragOverQuadroSlug !== q.slug) setDragOverQuadroSlug(q.slug)
                  }}
                  onDragLeave={() => {
                    if (dragOverQuadroSlug === q.slug) setDragOverQuadroSlug(null)
                  }}
                  onDrop={() => handleDropOnQuadroTab(q)}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border',
                    isDragTarget
                      ? 'ring-2 ring-primary-400 bg-primary-50 border-primary-300 text-primary-900 scale-105'
                      : isSelected
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100 hover:text-stone-900'
                  )}
                  title={
                    q.descricao ||
                    `Visualizar quadro "${q.nome}" (${(q.etapas || []).length} colunas). Você também pode arrastar um card e soltar aqui para movê-lo para a 1ª coluna deste quadro.`
                  }
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: q.cor }}
                  />
                  <span>{q.nome}</span>
                  <span
                    className={clsx(
                      'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-200/80 text-stone-700'
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {!isVendedor && (
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <button
                type="button"
                onClick={() => {
                  setIsRefreshingKanban(true)
                  router.reload({
                    only: ['kanbanQuadrosCatalogo'],
                    onFinish: () => {
                      setIsRefreshingKanban(false)
                      toast.info('Quadros e etapas sincronizados com sucesso.')
                    },
                  })
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 hover:text-stone-800 px-2 py-1 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
                title="Sincronizar quadros e colunas do Kanban"
              >
                <RotateCw size={12} className={clsx(isRefreshingKanban && 'animate-spin')} />
                <span>Sincronizar</span>
              </button>

              <a
                href="/configuracoes?tab=kanban"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:text-primary-900 bg-primary-50/70 hover:bg-primary-100 px-2.5 py-1 rounded-md border border-primary-200/70 transition-colors"
                title="Personalizar quadros e colunas do Kanban em Configurações"
              >
                <span>Configurar Quadros</span>
                <ExternalLink size={11} />
              </a>
            </div>
          )}
        </div>

        {/* Visualização: Kanban vs Lista */}
        {view === 'kanban' ? (
          <div className="flex-1 overflow-x-auto pb-4">
            <div
              className="flex gap-3 h-[calc(100vh-320px)]"
              style={{
                minWidth: `${Math.max(etapasAtivasDoQuadro.length * 225, 900)}px`,
              }}
            >
              {etapasAtivasDoQuadro.map((etapa) => {
                const columnLeads = leadsPorStatus[etapa.key] || []
                const isOver = dragOverCol === etapa.key

                return (
                  <div
                    key={etapa.key}
                    onDragOver={(e) => {
                      e.preventDefault()
                      if (dragOverCol !== etapa.key) setDragOverCol(etapa.key)
                    }}
                    onDragLeave={() => {
                      if (dragOverCol === etapa.key) setDragOverCol(null)
                    }}
                    onDrop={() => handleDrop(etapa.key)}
                    className={clsx(
                      'flex-1 flex flex-col rounded-xl bg-stone-50/80 border transition-all min-w-[215px]',
                      isOver
                        ? 'border-primary-400 bg-primary-50/30 ring-2 ring-primary-300 ring-inset'
                        : 'border-stone-200/90'
                    )}
                  >
                    {/* Cabeçalho da Coluna */}
                    <div className="p-3 border-b border-stone-200/80 flex items-center justify-between bg-white rounded-t-xl gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: etapa.cor }}
                        />
                        <span
                          className="text-xs font-bold text-stone-700 tracking-tight truncate"
                          title={etapa.label}
                        >
                          {etapa.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full shrink-0">
                        {columnLeads.length}
                      </span>
                    </div>

                    {/* Lista de Cards da Coluna */}
                    <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                      {columnLeads.length === 0 ? (
                        <div
                          className={clsx(
                            'h-28 flex flex-col items-center justify-center border-2 border-dashed rounded-lg text-xs transition-colors',
                            isOver
                              ? 'border-primary-300 text-primary-600 bg-primary-50/50'
                              : 'border-stone-200 text-stone-400'
                          )}
                        >
                          <span>{isOver ? 'Solte para mover' : 'Nenhum lead nesta etapa'}</span>
                        </div>
                      ) : (
                        columnLeads.map((lead) => (
                          <LeadCard
                            key={lead.id}
                            lead={lead}
                            onClick={() => setSelectedLeadId(lead.id)}
                            onDragStart={() => handleDragStart(lead.id)}
                            origensMap={origensMap}
                          />
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="card overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="table-base w-full text-xs">
                <thead className="bg-stone-50 text-stone-600 border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Nome do Lead</th>
                    <th className="py-2.5 px-3 text-left">Contato</th>
                    <th className="py-2.5 px-3 text-left">Cidade</th>
                    <th className="py-2.5 px-3 text-left">Origem</th>
                    <th className="py-2.5 px-3 text-left">Quadro / Etapa</th>
                    <th className="py-2.5 px-3 text-left">Qualificação</th>
                    <th className="py-2.5 px-3 text-left">Vendedor</th>
                    <th className="py-2.5 px-3 text-left">Último Contato</th>
                    <th className="py-2.5 px-3 text-right">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-stone-400">
                        Nenhum lead encontrado com os filtros selecionados.
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((l) => {
                      const infoEtapa = mapaTodasEtapas[getStatusEfetivoNoKanban(l.statusFunil)]
                      return (
                        <tr
                          key={l.id}
                          onClick={() => setSelectedLeadId(l.id)}
                          className="hover:bg-stone-50/80 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-3 font-semibold text-stone-800">
                            <div className="flex items-center gap-2">
                              {l.precisaAtencao && (
                                <span
                                  className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"
                                  title="Mais de 3 dias sem contato!"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span>{l.nome}</span>
                                  <span
                                    className={clsx(
                                      'inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold border',
                                      l.segmento === 'moveis_soltos'
                                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                                        : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    )}
                                  >
                                    {l.segmento === 'moveis_soltos' ? 'Soltos' : 'Planejados'}
                                  </span>
                                </div>
                                {(l.categoriaProduto?.nome || l.produtoBuscado) && (
                                  <p className="text-[10px] font-normal text-stone-500 truncate max-w-[220px] mt-0.5">
                                    {[l.categoriaProduto?.nome, l.produtoBuscado].filter(Boolean).join(' • ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-stone-600">
                            <div>
                              {l.telefone || (
                                <span className="text-stone-400 italic text-[11px]">Sem telefone</span>
                              )}
                            </div>
                            {l.email && (
                              <div className="text-[11px] text-stone-400 truncate max-w-[160px]">
                                {l.email}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-stone-600">{l.cidade || '—'}</td>
                          <td className="py-3 px-3">
                            <span
                              className="badge badge-neutro text-[10px]"
                              title={l.origemDescricao || undefined}
                            >
                              {origensMap[l.origem] || l.origem}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex flex-col gap-0.5">
                              {infoEtapa?.quadroNome && (
                                <span className="text-[10px] text-stone-400 font-medium">
                                  {infoEtapa.quadroNome}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 text-stone-700 w-fit">
                                {infoEtapa?.cor && (
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: infoEtapa.cor }}
                                  />
                                )}
                                {infoEtapa?.label || l.statusFunil}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            {l.segmento === 'moveis_soltos' ? (
                              <span className="text-[11px] font-medium text-amber-700 inline-flex items-center gap-1">
                                <Armchair size={12} />
                                Fluxo Ágil (Soltos)
                              </span>
                            ) : l.qualificado ? (
                              <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 size={13} />
                                Qualificado
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-stone-400">
                                Não qualificado
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-stone-600">
                            {l.vendedor?.nome || 'Não atribuído'}
                          </td>
                          <td className="py-3 px-3 text-stone-400">
                            {timeAgo(l.ultimaInteracaoEm)}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <a
                              href={l.clienteId ? `/clientes/${l.clienteId}` : `/crm/leads/${l.id}/ficha-cliente`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-primary-800 bg-primary-50 hover:bg-primary-100 border border-primary-200/70 transition-colors"
                              title="Abrir Ficha Completa do Cliente"
                            >
                              <User size={11} />
                              <span>Ver Ficha</span>
                              <ExternalLink size={10} />
                            </a>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Lateral de Detalhes & Interações */}
      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          onClose={() => setSelectedLeadId(null)}
          onQualificar={() => handleAbrirQualificacao(selectedLead)}
          onIniciarBriefing={() => handleIniciarBriefing(selectedLead.id)}
          iniciandoBriefing={iniciandoBriefing}
          onMarcarPerdido={() => {
            setLeadParaPerder(selectedLead)
          }}
          onAgendarCompromisso={(leadAlvo) => setAgendamentoLead(leadAlvo)}
          onConcluirCompromisso={(compAlvo) => setCompromissoParaConcluir(compAlvo)}
          origensMap={origensMap}
          categoriasProntuarioCatalogo={categoriasProntuarioCatalogo}
          categoriasProdutoCatalogo={categoriasProdutoCatalogo}
          quadrosKanban={quadrosKanban}
          onMoverParaEtapa={(novoSlug) => moverLeadParaEtapa(selectedLead, novoSlug)}
          onNovaOportunidadeCriada={(seg) => {
            if (seg === 'moveis_soltos' && quadrosKanban.some((q) => q.slug === 'moveis_soltos')) {
              setQuadroSelecionadoSlug('moveis_soltos')
            } else if (seg === 'moveis_planejados' && quadrosKanban.some((q) => q.slug === 'comercial')) {
              setQuadroSelecionadoSlug('comercial')
            }
          }}
        />
      )}

      {/* Modal de Qualificação Estruturada de Lead (RN001) */}
      {leadParaQualificar && (
        <QualificarLeadModal
          lead={leadParaQualificar}
          arquitetos={arquitetos || []}
          ambientesDisponiveis={ambientesCatalogo?.map((a) => a.nome)}
          onClose={() => setLeadParaQualificar(null)}
        />
      )}

      {/* Modal Novo Lead */}
      {showNovoModal && (
        <NovoLeadModal
          onClose={() => setShowNovoModal(false)}
          vendedores={vendedores}
          isVendedor={isVendedor}
          arquitetos={arquitetos}
          clientesCatalogo={clientesCatalogo}
          origensCatalogo={origensCatalogo}
          campanhasCatalogo={campanhasCatalogo}
          categoriasProdutoCatalogo={categoriasProdutoCatalogo}
          motivosPerdaCatalogo={motivosPerdaCatalogo}
          segmentoInicial={
            quadroAtivo?.slug === 'moveis_soltos' ? 'moveis_soltos' : 'moveis_planejados'
          }
          onLeadCriado={(seg, isDescarte) => {
            if (isDescarte) return
            if (seg === 'moveis_soltos' && quadrosKanban.some((q) => q.slug === 'moveis_soltos')) {
              setQuadroSelecionadoSlug('moveis_soltos')
            } else if (seg === 'moveis_planejados' && quadrosKanban.some((q) => q.slug === 'comercial')) {
              setQuadroSelecionadoSlug('comercial')
            }
          }}
        />
      )}

      {/* Modal Completar Pendência Pós-Atendimento direto do CRM */}
      {pendenciaParaCompletar && (
        <CompletarPendenciaCrmModal
          pendencia={pendenciaParaCompletar}
          categoriasProdutoCatalogo={categoriasProdutoCatalogo}
          motivosPerdaCatalogo={motivosPerdaCatalogo}
          onClose={() => setPendenciaParaCompletar(null)}
        />
      )}

      {/* Modal Perda de Lead (RF004) */}
      {leadParaPerder && (
        <PerderLeadModal
          lead={leadParaPerder}
          onClose={() => setLeadParaPerder(null)}
        />
      )}

      {/* Modal Agendar Encontro da Agenda (R4) */}
      {agendamentoLead && (
        <ModalNovoCompromisso
          isOpen={Boolean(agendamentoLead)}
          onClose={() => setAgendamentoLead(null)}
          tipos={tiposCompromissoCatalogo}
          colaboradores={colaboradores}
          leads={leads.map((l) => ({
            id: l.id,
            nome: l.nome,
            telefone: l.telefone || '',
            cidade: l.cidade,
          }))}
          podeVerEquipe={!isVendedor}
          defaultLeadId={agendamentoLead.id}
          travarLead={true}
        />
      )}

      {/* Modal Concluir Compromisso da Agenda (R4) */}
      {compromissoParaConcluir && (
        <ModalConcluirCompromisso
          isOpen={Boolean(compromissoParaConcluir)}
          onClose={() => setCompromissoParaConcluir(null)}
          compromisso={compromissoParaConcluir}
        />
      )}
    </AppLayout>
  )
}

export default CRMIndex

// === Componente: Card do Lead no Kanban ===
function LeadCard({
  lead,
  onClick,
  onDragStart,
  origensMap,
}: {
  lead: LeadItem
  onClick: () => void
  onDragStart: () => void
  origensMap?: Record<string, string>
}) {
  return (
    <div
      draggable
      onDragStart={() => {
        onDragStart()
      }}
      onClick={onClick}
      className={clsx(
        'card p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group bg-white border relative',
        lead.precisaAtencao
          ? 'border-amber-400/90 bg-amber-50/10'
          : 'border-stone-200/90 hover:border-primary-300'
      )}
    >
      {/* Alerta de Estagnação (RF005) */}
      {lead.precisaAtencao && (
        <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded mb-2 border border-amber-200/60">
          <AlertTriangle size={11} className="text-amber-600 flex-shrink-0" />
          <span>{lead.diasSemInteracao} dias sem interação!</span>
        </div>
      )}

      {/* Nome, Segmento e Indicador de Qualificação */}
      <div className="flex items-start justify-between gap-1.5 mb-1.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="font-semibold text-xs text-stone-900 group-hover:text-primary-700 leading-snug">
              {lead.nome}
            </h4>
          </div>
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            <span
              className={clsx(
                'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold border',
                lead.segmento === 'moveis_soltos'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200'
              )}
              title={SEGMENTO_LABELS[lead.segmento] || lead.segmentoLabel}
            >
              {lead.segmento === 'moveis_soltos' ? <Armchair size={9} /> : <Layers size={9} />}
              <span>{lead.segmento === 'moveis_soltos' ? 'Soltos' : 'Planejados'}</span>
            </span>
            {lead.projeto && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-stone-900 text-amber-300 font-mono font-bold text-[9px]">
                <FileText size={9} />
                {lead.projeto.codigo}
              </span>
            )}
          </div>
        </div>
        {lead.segmento !== 'moveis_soltos' && lead.qualificado ? (
          <span
            title="Lead com critérios de qualificação validados (RN001)"
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold flex-shrink-0"
          >
            <CheckCircle2 size={9} /> Qualificado
          </span>
        ) : lead.statusFunil === 'desqualificado' ? (
          <span
            title="Lead desqualificado"
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[9px] font-bold flex-shrink-0"
          >
            Desqualificado
          </span>
        ) : null}
      </div>

      {/* Informações Rápidas */}
      <div className="space-y-1 text-[11px] text-stone-500">
        {(lead.categoriaProduto?.nome || lead.produtoBuscado) && (
          <div
            className="flex items-center gap-1.5 text-[10px] text-stone-700 bg-stone-50 border border-stone-200/70 rounded px-1.5 py-0.5 truncate"
            title={[lead.categoriaProduto?.nome, lead.produtoBuscado].filter(Boolean).join(' — ')}
          >
            <Tag size={10} className="text-amber-600 shrink-0" />
            <span className="truncate font-medium">
              {[lead.categoriaProduto?.nome, lead.produtoBuscado].filter(Boolean).join(' • ')}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <Phone size={11} className="text-stone-400 shrink-0" />
          <span className={clsx('truncate', !lead.telefone && 'italic text-stone-400')}>
            {lead.telefone || 'Sem telefone'}
          </span>
        </div>

        {lead.cidade && (
          <div className="flex items-center gap-1.5">
            <Building2 size={11} className="text-stone-400 shrink-0" />
            <span className="truncate">{lead.cidade}</span>
          </div>
        )}

        {lead.arquiteto && (
          <div className="flex items-center gap-1.5 text-[10px] text-primary-800 font-medium">
            <Compass size={10} className="text-primary-600 shrink-0" />
            <span className="truncate" title={`Especificador: ${lead.arquiteto.nome}`}>
              {lead.arquiteto.nome}
            </span>
          </div>
        )}

        {lead.qualificado && lead.ambientesInteresse && lead.ambientesInteresse.length > 0 && (
          <div className="text-[10px] text-amber-900 bg-amber-50/70 border border-amber-200/50 rounded px-1.5 py-0.5 truncate mt-1">
            ✨ {lead.ambientesInteresse.slice(0, 2).join(', ')}
            {lead.ambientesInteresse.length > 2 && ` +${lead.ambientesInteresse.length - 2}`}
          </div>
        )}
      </div>

      {/* Badge de Próximo Compromisso (R4) */}
      {lead.proximoCompromisso && (() => {
        const badgeInfo = getBadgeUrgenciaCompromisso(lead.proximoCompromisso)
        return (
          <div
            className={clsx(
              'flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] mt-2 transition-all truncate shadow-3xs',
              badgeInfo.classes
            )}
            title={`Próximo Compromisso (${badgeInfo.statusText}): ${lead.proximoCompromisso.titulo} (${badgeInfo.tipoNome})\nData: ${lead.proximoCompromisso.dataHoraInicio}\nResponsável: ${lead.proximoCompromisso.responsavelNome}`}
          >
            <Calendar size={11} className={clsx('shrink-0', badgeInfo.iconClass)} />
            <span className="font-semibold shrink-0">{badgeInfo.labelHorario}</span>
            <span className="opacity-40">·</span>
            <span className="truncate">{badgeInfo.tipoNome}</span>
          </div>
        )
      })()}

      {/* Rodapé do Card com Atalho Direto para a Ficha do Cliente */}
      <div className="flex items-center justify-between gap-1.5 mt-3 pt-2 border-t border-stone-100 text-[10px]">
        <div className="flex items-center gap-1 min-w-0">
          <span
            className="badge badge-neutro text-[9px] py-0 px-1.5 truncate"
            title={lead.origemDescricao || undefined}
          >
            {(origensMap && origensMap[lead.origem]) || ORIGEM_LABELS[lead.origem] || lead.origem}
          </span>

          <a
            href={lead.clienteId ? `/clientes/${lead.clienteId}` : `/crm/leads/${lead.id}/ficha-cliente`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-primary-50/90 hover:bg-primary-100 text-primary-800 border border-primary-200/70 font-semibold text-[9px] transition-colors shrink-0"
            title="Abrir Ficha Completa do Cliente"
          >
            <User size={9} />
            <span>Ficha</span>
            <ExternalLink size={8} />
          </a>
        </div>

        <span
          className={clsx(
            'flex items-center gap-1 font-medium shrink-0',
            lead.precisaAtencao ? 'text-amber-600' : 'text-stone-400'
          )}
          title="Última interação registrada"
        >
          <Clock size={10} />
          {timeAgo(lead.ultimaInteracaoEm)}
        </span>
      </div>
    </div>
  )
}

// === Componente: Drawer Lateral de Detalhes e Interações ===
function LeadDrawer({
  lead,
  onClose,
  onQualificar,
  onIniciarBriefing,
  iniciandoBriefing,
  onMarcarPerdido,
  onAgendarCompromisso,
  onConcluirCompromisso,
  origensMap,
  categoriasProntuarioCatalogo = [],
  categoriasProdutoCatalogo = [],
  quadrosKanban = [],
  onMoverParaEtapa,
  onNovaOportunidadeCriada,
}: {
  lead: LeadItem
  onClose: () => void
  onQualificar: () => void
  onIniciarBriefing: () => void
  iniciandoBriefing: boolean
  onMarcarPerdido: () => void
  onAgendarCompromisso: (lead: LeadItem) => void
  onConcluirCompromisso: (compromisso: any) => void
  origensMap?: Record<string, string>
  categoriasProntuarioCatalogo?: Array<{
    id: number
    nome: string
    slug: string
    cor: string
    icone?: string | null
  }>
  categoriasProdutoCatalogo?: CategoriaProdutoOption[]
  quadrosKanban?: KanbanQuadroCatalogoItem[]
  onMoverParaEtapa?: (novoSlug: string) => void
  onNovaOportunidadeCriada?: (segmento: SegmentoLeadTipo) => void
}) {
  const isSoltos = lead.segmento === 'moveis_soltos'
  const isPerdido = lead.statusFunil === 'perdido' || lead.statusFunil === 'soltos_perdido'
  const [mostrarNovaOportunidade, setMostrarNovaOportunidade] = useState(false)
  const [novoSegOportunidade, setNovoSegOportunidade] = useState<SegmentoLeadTipo>(
    isSoltos ? 'moveis_planejados' : 'moveis_soltos'
  )
  const [novaCatOportunidadeId, setNovaCatOportunidadeId] = useState('')
  const [novoProdOportunidade, setNovoProdOportunidade] = useState('')
  const [criandoOportunidade, setCriandoOportunidade] = useState(false)

  useEffect(() => {
    setMostrarNovaOportunidade(false)
    setNovoSegOportunidade(lead.segmento === 'moveis_soltos' ? 'moveis_planejados' : 'moveis_soltos')
    setNovaCatOportunidadeId('')
    setNovoProdOportunidade('')
  }, [lead.id, lead.segmento])

  const handleConfirmarNovaOportunidade = (e: React.FormEvent) => {
    e.preventDefault()
    if (criandoOportunidade) return
    setCriandoOportunidade(true)
    router.post(
      `/crm/leads/${lead.id}/novo-projeto`,
      {
        segmento: novoSegOportunidade,
        produtoBuscado: novoProdOportunidade.trim() || null,
        categoriaProdutoId: novaCatOportunidadeId ? Number(novaCatOportunidadeId) : null,
      },
      {
        onSuccess: () => {
          onNovaOportunidadeCriada?.(novoSegOportunidade)
          onClose()
        },
        onFinish: () => setCriandoOportunidade(false),
      }
    )
  }
  const listaCategorias: Array<{ id?: number; slug: string; nome: string; cor?: string; icone?: string | null }> = useMemo(() => {
    if (categoriasProntuarioCatalogo && categoriasProntuarioCatalogo.length > 0) {
      return categoriasProntuarioCatalogo
    }
    return [
      { id: 1, slug: 'pessoal', nome: 'Pessoal & Hábitos', cor: '#3B82F6' },
      { id: 2, slug: 'familia', nome: 'Família & Filhos', cor: '#8B5CF6' },
      { id: 3, slug: 'pet', nome: 'Pets & Animais', cor: '#F59E0B' },
      { id: 4, slug: 'hobby', nome: 'Hobbies & Lazer', cor: '#10B981' },
      { id: 5, slug: 'preferencia', nome: 'Preferências & Estilo', cor: '#EC4899' },
      { id: 6, slug: 'atendimento', nome: 'Atendimento & CRM', cor: '#6B7280' },
    ]
  }, [categoriasProntuarioCatalogo])

  const [tipo, setTipo] = useState('whatsapp')
  const [resumo, setResumo] = useState('')
  const [salvarNoProntuario, setSalvarNoProntuario] = useState(false)
  const [categoriaProntuario, setCategoriaProntuario] = useState(
    listaCategorias[0]?.slug || 'pessoal'
  )
  const [loading, setLoading] = useState(false)
  const [isRefreshingCategorias, setIsRefreshingCategorias] = useState(false)
  const [expandirCadastro, setExpandirCadastro] = useState(false)
  const [expandirQualificacao, setExpandirQualificacao] = useState(false)

  const handleSincronizarCategorias = () => {
    setIsRefreshingCategorias(true)
    router.reload({
      only: ['categoriasProntuarioCatalogo'],
      onFinish: () => {
        setIsRefreshingCategorias(false)
        toast.info('Categorias sincronizadas com sucesso.')
      },
    })
  }

  // A partir de "Em Briefing" o lead já tem projeto e briefing: o botão abre o existente
  const briefingJaIniciado = ['em_briefing', 'em_projeto', 'em_fechamento', 'fechado'].includes(
    lead.statusFunil
  )

  const eventosTimeline = [
    ...(lead.interacoes || []).map((i) => ({
      id: `int_${i.id}`,
      type: 'interacao' as const,
      date: new Date(i.createdAt || 0),
      dataInt: i,
    })),
    ...(lead.historicoStatus || []).map((h) => ({
      id: `hist_${h.id}`,
      type: 'historico_status' as const,
      date: new Date(h.createdAt || 0),
      dataHist: h,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  // Cálculo consolidado de permanência por coluna do funil (com somas de retorno)
  const resumoColunas = React.useMemo(() => {
    return calcularTempoPorColuna(
      lead.statusFunil,
      lead.historicoStatus,
      lead.statusAlteradoEm,
      lead.createdAt
    )
  }, [lead.statusFunil, lead.historicoStatus, lead.statusAlteradoEm, lead.createdAt])

  const mapaTempoPorStatus = React.useMemo(() => {
    const mapa: Record<string, typeof resumoColunas.colunas[0]> = {}
    resumoColunas.colunas.forEach((c) => {
      mapa[c.status] = c
    })
    return mapa
  }, [resumoColunas])

  const handleEnviarInteracao = (e: React.FormEvent) => {
    e.preventDefault()
    if (!resumo.trim()) return

    setLoading(true)
    router.post(
      `/crm/leads/${lead.id}/interacoes`,
      {
        tipo,
        resumo,
        adicionarAoProntuario: salvarNoProntuario,
        categoriaProntuario: salvarNoProntuario ? categoriaProntuario : undefined,
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          setResumo('')
          setSalvarNoProntuario(false)
          setLoading(false)
          toast.success(
            salvarNoProntuario
              ? 'Interação registrada e adicionada ao prontuário!'
              : 'Interação adicionada com sucesso!'
          )
        },
        onError: () => setLoading(false),
      }
    )
  }

  const getTipoIcon = (t: string) => {
    switch (t) {
      case 'whatsapp':
        return <MessageSquare size={13} className="text-emerald-500" />
      case 'ligacao':
        return <Phone size={13} className="text-blue-500" />
      case 'email':
        return <Mail size={13} className="text-purple-500" />
      case 'visita':
        return <Building2 size={13} className="text-amber-500" />
      case 'reuniao':
        return <Calendar size={13} className="text-indigo-500" />
      default:
        return <Clock size={13} className="text-stone-400" />
    }
  }

  const urlFichaCliente = lead.clienteId
    ? `/clientes/${lead.clienteId}`
    : `/crm/leads/${lead.id}/ficha-cliente`

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[520px] bg-white shadow-2xl border-l border-stone-200 z-50 flex flex-col animate-slide-in-right">
      {/* Header Compacto do Drawer */}
      <div className="px-4 py-3 border-b border-stone-200/80 bg-stone-50/70 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-semibold text-stone-900 text-base leading-snug">
                {lead.nome}
              </h3>
              <span
                className={clsx(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border',
                  isSoltos
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                )}
              >
                {isSoltos ? <Armchair size={10} /> : <Layers size={10} />}
                <span>{SEGMENTO_LABELS[lead.segmento] || lead.segmentoLabel || 'Móveis Planejados'}</span>
              </span>
              {!isSoltos &&
                (lead.qualificado ? (
                  <span className="badge badge-sucesso text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={10} /> Qualificado
                  </span>
                ) : (
                  <span className="badge badge-neutro text-[10px]">Não Qualificado</span>
                ))}
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
              <span
                className={clsx(
                  'font-medium',
                  lead.telefone ? 'text-stone-600' : 'text-stone-400 italic'
                )}
              >
                {lead.telefone || 'Sem telefone'}
              </span>
              <span className="text-stone-300">•</span>
              <a
                href={urlFichaCliente}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:text-primary-900 hover:underline"
                title="Abrir Ficha Cadastral Completa do Cliente (/clientes)"
              >
                <User size={11} />
                <span>Ficha do Cliente</span>
                <ExternalLink size={10} />
              </a>
            </div>
            {(lead.categoriaProduto?.nome || lead.produtoBuscado || lead.arquiteto) && (
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap text-[11px]">
                {(lead.categoriaProduto?.nome || lead.produtoBuscado) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-stone-200 text-stone-700 font-medium">
                    <Tag size={10} className="text-amber-600 shrink-0" />
                    <span>
                      {[lead.categoriaProduto?.nome, lead.produtoBuscado].filter(Boolean).join(' • ')}
                    </span>
                  </span>
                )}
                {lead.arquiteto && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-50 border border-primary-200/80 text-primary-800 font-medium">
                    <Compass size={10} className="text-primary-600 shrink-0" />
                    <span>
                      {lead.arquiteto.nome}
                      {lead.arquiteto.escritorio ? ` (${lead.arquiteto.escritorio})` : ''}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-md transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Barra Compacta de Ações Rápidas */}
        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
          {!isSoltos && !lead.qualificado && !isPerdido && (
            <button
              onClick={onQualificar}
              className="btn btn-primary py-1 px-2.5 gap-1 text-[11px] shadow-2xs"
            >
              <Sparkles size={12} />
              <span>Qualificar (RN001)</span>
            </button>
          )}

          {!isSoltos && lead.qualificado && !isPerdido && (
            <button
              onClick={onIniciarBriefing}
              disabled={iniciandoBriefing}
              className="btn py-1 px-2.5 gap-1 text-[11px] shadow-2xs bg-stone-900 hover:bg-stone-800 text-white font-semibold transition-all disabled:opacity-60"
              title={
                briefingJaIniciado
                  ? 'Abre o Briefing Inteligente já existente deste lead'
                  : 'Cria o projeto no sistema e abre o Briefing Inteligente'
              }
            >
              <FileText size={12} className="text-primary-400" />
              <span>
                {iniciandoBriefing
                  ? 'Abrindo...'
                  : briefingJaIniciado
                    ? 'Briefing Técnico'
                    : 'Iniciar Briefing'}
              </span>
            </button>
          )}

          {!isPerdido && (
            <button
              type="button"
              onClick={() => onAgendarCompromisso(lead)}
              className="btn btn-secondary py-1 px-2.5 gap-1 text-[11px] text-stone-700 hover:text-stone-900 shadow-2xs"
              title="Agendar novo encontro, reunião ou visita com este lead"
            >
              <Calendar size={12} className="text-primary-600 shrink-0" />
              <span>Agendar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMostrarNovaOportunidade((v) => !v)}
            className={clsx(
              'btn btn-secondary py-1 px-2.5 gap-1 text-[11px] shadow-2xs',
              mostrarNovaOportunidade
                ? 'bg-primary-50 text-primary-900 border-primary-300'
                : 'text-stone-800 bg-white hover:bg-stone-50 border-stone-300'
            )}
            title="Abre outro card independente no CRM (Móveis Soltos ou Planejados) para este mesmo cliente"
          >
            <Plus size={12} className="text-primary-600 shrink-0" />
            <span>Nova Oportunidade</span>
          </button>

          {!isPerdido && (
            <button
              onClick={onMarcarPerdido}
              className="btn btn-secondary py-1 px-2 text-[11px] text-rose-600 hover:bg-rose-50 hover:border-rose-300 ml-auto"
              title="Marcar lead como perdido"
            >
              <XCircle size={12} />
              <span>Perdido</span>
            </button>
          )}
        </div>

        {/* Mini-formulário inline para abrir outra oportunidade (Soltos vs Planejados) para o mesmo cliente */}
        {mostrarNovaOportunidade && (
          <form
            onSubmit={handleConfirmarNovaOportunidade}
            className="p-3 rounded-xl bg-white border border-primary-200 shadow-xs space-y-2.5 text-xs animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-stone-800">
                Nova Oportunidade para {lead.nome}
              </span>
              <button
                type="button"
                onClick={() => setMostrarNovaOportunidade(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={13} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNovoSegOportunidade('moveis_soltos')}
                className={clsx(
                  'px-2.5 py-2 rounded-lg border text-left transition-all cursor-pointer',
                  novoSegOportunidade === 'moveis_soltos'
                    ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                )}
              >
                <span className="flex items-center gap-1.5 text-[11px]">
                  <Armchair size={12} className="text-amber-600" />
                  Móveis Soltos
                </span>
              </button>
              <button
                type="button"
                onClick={() => setNovoSegOportunidade('moveis_planejados')}
                className={clsx(
                  'px-2.5 py-2 rounded-lg border text-left transition-all cursor-pointer',
                  novoSegOportunidade === 'moveis_planejados'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                )}
              >
                <span className="flex items-center gap-1.5 text-[11px]">
                  <Layers size={12} className="text-indigo-600" />
                  Móveis Planejados
                </span>
              </button>
            </div>
            {categoriasProdutoCatalogo.length > 0 && (
              <BuscaAutocomplete
                opcoes={categoriasProdutoCatalogo.map((c) => ({
                  value: String(c.id),
                  label: c.nome,
                }))}
                value={novaCatOportunidadeId}
                onChange={setNovaCatOportunidadeId}
                placeholder="Categoria do produto (opcional)..."
                textoVazio={(b) => `Nenhuma categoria para "${b}"`}
                tituloLimpar="Limpar categoria"
              />
            )}
            <input
              type="text"
              maxLength={300}
              value={novoProdOportunidade}
              onChange={(e) => setNovoProdOportunidade(e.target.value)}
              placeholder={
                novoSegOportunidade === 'moveis_soltos'
                  ? 'Produto buscado (ex: Mesa jantar 180Ø)...'
                  : 'Ambientes / interesse (ex: Cozinha + Closet)...'
              }
              className="input py-1.5 text-xs w-full"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setMostrarNovaOportunidade(false)}
                className="btn btn-secondary py-1 px-2.5 text-[11px]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={criandoOportunidade}
                className="btn btn-primary py-1 px-2.5 text-[11px]"
              >
                {criandoOportunidade ? 'Criando...' : 'Criar Card'}
              </button>
            </div>
          </form>
        )}

        {/* Seletor Rápido de Quadro & Etapa do Kanban */}
        {quadrosKanban.length > 0 && onMoverParaEtapa && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-200/60 text-xs">
            <span className="text-[10px] font-semibold text-stone-500 uppercase shrink-0">
              Quadro / Etapa:
            </span>
            <select
              value={lead.statusFunil === 'em_visita' ? 'qualificando' : lead.statusFunil}
              onChange={(e) => onMoverParaEtapa(e.target.value)}
              className="input py-1 px-2 text-xs font-medium text-stone-800 flex-1 bg-white"
            >
              {quadrosKanban.map((q) => (
                <optgroup key={q.id} label={`📋 ${q.nome}`}>
                  {(q.etapas || []).map((et) => (
                    <option key={et.slug} value={et.slug}>
                      {et.nome}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Área Central Unificada com Rolagem Ampla */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Projeto & Briefing Único deste Card */}
        {lead.projeto && (
          <div className="px-3.5 py-2.5 rounded-xl bg-stone-900 text-white flex items-center justify-between gap-2 text-xs shadow-2xs">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-amber-300">{lead.projeto.codigo}</span>
                <span className="px-2 py-0.5 rounded-full bg-stone-800 text-stone-200 text-[10px] font-medium">
                  {lead.projeto.statusLabel}
                </span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">
                {lead.projeto.briefingScore !== null
                  ? `Briefing único vinculado • Score: ${lead.projeto.briefingScore} pts`
                  : 'Projeto vinculado a este card'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {lead.projeto.briefingId && (
                <a
                  href={`/briefings/${lead.projeto.briefingId}/edit`}
                  className="px-2 py-1 rounded bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-[10px] transition-colors"
                >
                  Briefing ↗
                </a>
              )}
              <a
                href={`/projetos/${lead.projeto.id}`}
                className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-[10px] border border-stone-700 transition-colors"
              >
                Projeto ↗
              </a>
            </div>
          </div>
        )}

        {/* Alertas de Perda ou Desqualificação */}
        {lead.motivoPerda && (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl">
            <p className="text-[10px] font-semibold text-rose-700 uppercase">Motivo da Perda</p>
            <p className="text-xs text-rose-800 mt-0.5">{lead.motivoPerda}</p>
            {lead.concorrentePerdido && (
              <p className="text-[11px] text-rose-600 mt-1">
                Concorrente: <strong>{lead.concorrentePerdido}</strong>
              </p>
            )}
          </div>
        )}

        {lead.statusFunil === 'desqualificado' && lead.motivoDesqualificacao && (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-rose-800 font-semibold text-[11px]">
              <XCircle size={13} className="text-rose-600" />
              <span>Lead Desqualificado (RN001)</span>
            </div>
            <p className="text-xs text-rose-900 leading-relaxed">{lead.motivoDesqualificacao}</p>
          </div>
        )}

        {/* Bloco Retrátil: Dados Cadastrais (Origem, Cidade, E-mail, Campanha) */}
        <div className="rounded-xl border border-stone-200/80 bg-stone-50/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setExpandirCadastro((v) => !v)}
            className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-stone-100/70 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider shrink-0">
                Dados Cadastrais
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-stone-700 font-medium truncate">
                {(origensMap && origensMap[lead.origem]) || ORIGEM_LABELS[lead.origem] || lead.origem}
                {lead.cidade ? ` (${lead.cidade}${lead.estado ? ` - ${lead.estado}` : ''})` : ''}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-500 shrink-0">
              {expandirCadastro ? 'Recolher' : 'Expandir'}
              {expandirCadastro ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </span>
          </button>

          {expandirCadastro && (
            <div className="px-3 pb-3 pt-2 border-t border-stone-200/60 grid grid-cols-2 gap-2.5 text-xs bg-white animate-fade-in">
              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Segmento</p>
                <p className="font-medium text-stone-700 mt-0.5">
                  {SEGMENTO_LABELS[lead.segmento] || lead.segmentoLabel || 'Móveis Planejados'}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Origem</p>
                <p className="font-medium text-stone-700 mt-0.5">
                  {(origensMap && origensMap[lead.origem]) || ORIGEM_LABELS[lead.origem] || lead.origem}
                </p>
                {lead.origemDescricao && (
                  <p className="text-[11px] text-stone-500 mt-0.5">{lead.origemDescricao}</p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-semibold text-stone-400 uppercase">Cidade / Estado</p>
                <p className="font-medium text-stone-700 mt-0.5">
                  {lead.cidade ? `${lead.cidade}${lead.estado ? ` - ${lead.estado}` : ''}` : '—'}
                </p>
              </div>

              {(lead.categoriaProduto?.nome || lead.produtoBuscado) && (
                <div>
                  <p className="text-[10px] font-semibold text-stone-400 uppercase">
                    Categoria / Produto
                  </p>
                  <p className="font-medium text-stone-700 mt-0.5">
                    {[lead.categoriaProduto?.nome, lead.produtoBuscado].filter(Boolean).join(' • ')}
                  </p>
                </div>
              )}

              {(lead.possuiArquiteto || lead.arquiteto) && (
                <div className="col-span-2">
                  <p className="text-[10px] font-semibold text-stone-400 uppercase">
                    Especificador / Arquiteto
                  </p>
                  <p className="font-medium text-primary-800 mt-0.5">
                    {lead.arquiteto
                      ? `${lead.arquiteto.nome}${lead.arquiteto.escritorio ? ` (${lead.arquiteto.escritorio})` : ''}`
                      : 'Sim (especificador ainda não informado)'}
                  </p>
                </div>
              )}

              {lead.email && (
                <div className="col-span-2">
                  <p className="text-[10px] font-semibold text-stone-400 uppercase">E-mail</p>
                  <p className="font-medium text-stone-700 mt-0.5 truncate">{lead.email}</p>
                </div>
              )}

              {lead.campanha && (
                <div className="col-span-2">
                  <p className="text-[10px] font-semibold text-stone-400 uppercase">Campanha</p>
                  <p className="font-medium text-stone-600 mt-0.5 text-[11px]">{lead.campanha}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bloco Retrátil: Ficha de Qualificação Estruturada (RN001) */}
        {lead.qualificado && (
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-stone-50 border border-amber-200/80 rounded-xl overflow-hidden shadow-2xs">
            <div
              onClick={() => setExpandirQualificacao((v) => !v)}
              className="px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-950 hover:bg-amber-100/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                <span>Qualificação (RN001)</span>
                <span className="text-amber-400">•</span>
                <span className="font-medium text-stone-700 truncate">
                  {lead.faixaOrcamentoLabel ||
                    (lead.orcamentoEstimado
                      ? `R$ ${lead.orcamentoEstimado.toLocaleString('pt-BR')}`
                      : 'Orçamento validado')}
                </span>
                {lead.ambientesInteresse && lead.ambientesInteresse.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-white/80 border border-amber-200 text-[10px] text-amber-900">
                    {lead.ambientesInteresse.length} amb.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onQualificar()
                  }}
                  className="text-[10px] text-amber-800 hover:text-amber-950 underline font-medium cursor-pointer"
                >
                  Revisar
                </button>
                <span className="text-amber-800">
                  {expandirQualificacao ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </span>
              </div>
            </div>

            {expandirQualificacao && (
              <div className="px-3 pb-3 pt-2 grid grid-cols-2 gap-2 text-[11px] border-t border-amber-200/50 animate-fade-in">
                <div>
                  <span className="text-[10px] text-stone-500 block uppercase font-medium">
                    Orçamento / Imóvel
                  </span>
                  <span className="font-semibold text-stone-800 leading-tight block">
                    {lead.faixaOrcamentoLabel ||
                      (lead.orcamentoEstimado
                        ? `R$ ${lead.orcamentoEstimado.toLocaleString('pt-BR')}`
                        : 'A definir')}
                  </span>
                  <span className="text-[10px] text-stone-600">{lead.tipoImovelLabel || 'Imóvel'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-500 block uppercase font-medium">
                    Previsão da Obra
                  </span>
                  <span className="font-semibold text-stone-800 leading-tight block">
                    {lead.prazoObraLabel || 'Prazo padrão'}
                  </span>
                </div>

                {lead.ambientesInteresse && lead.ambientesInteresse.length > 0 && (
                  <div className="col-span-2 pt-1 border-t border-amber-200/30">
                    <span className="text-[10px] text-stone-500 block uppercase font-medium mb-1">
                      Ambientes Pretendidos ({lead.ambientesInteresse.length})
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {lead.ambientesInteresse.map((amb) => (
                        <span
                          key={amb}
                          className="px-2 py-0.5 bg-white text-stone-800 border border-stone-200/80 rounded-md text-[10px] font-medium shadow-3xs"
                        >
                          {amb}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {lead.arquiteto && (
                  <div className="col-span-2 pt-1 border-t border-amber-200/30">
                    <span className="text-[10px] text-stone-500 block uppercase font-medium">
                      Especificador Parceiro
                    </span>
                    <span className="font-semibold text-primary-800 text-[11px]">
                      {lead.arquiteto.nome} {lead.arquiteto.escritorio ? `(${lead.arquiteto.escritorio})` : ''}
                    </span>
                  </div>
                )}

                <div className="col-span-2 text-[10px] text-stone-400 pt-1 border-t border-amber-200/30 flex items-center justify-between">
                  <span>Por: {lead.qualificadoPor?.nome || 'Vendedor'}</span>
                  <span>{lead.qualificadoEm ? formatDate(lead.qualificadoEm) : 'Auditado'}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Seção Compacta de Compromissos Agendados (com Modal de Detalhes) */}
        <CompromissosLeadPanel
          lead={lead}
          onAgendarCompromisso={onAgendarCompromisso}
          onConcluirCompromisso={onConcluirCompromisso}
        />

        {/* Detalhamento Acumulado de Tempo por Coluna do Funil */}
        <TempoColunasPanel
          statusAtual={lead.statusFunil}
          historicoStatus={lead.historicoStatus}
          statusAlteradoEm={lead.statusAlteradoEm}
          leadCreatedAt={lead.createdAt}
          leadNome={lead.nome}
        />

        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
            Linha do Tempo ({eventosTimeline.length})
          </p>
          <span className="text-[10px] text-stone-400">
            Último: {timeAgo(lead.ultimaInteracaoEm)}
          </span>
        </div>

        {eventosTimeline.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-400">
            Nenhuma interação ou movimentação registrada ainda.
          </div>
        ) : (
          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-200">
            {eventosTimeline.map((evento) => (
              <div key={evento.id} className="relative group">
                {evento.type === 'interacao' ? (
                  <>
                    <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-white border-2 border-primary-500 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-600" />
                    </div>

                    <div className="bg-stone-50 border border-stone-200/80 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5 font-medium text-stone-700 capitalize">
                          {getTipoIcon(evento.dataInt.tipo)}
                          <span>{evento.dataInt.tipo}</span>
                        </div>
                        <span className="text-stone-400 text-[10px]">
                          {timeAgo(evento.dataInt.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">{evento.dataInt.resumo}</p>

                      <div className="text-[10px] text-stone-400 pt-1 border-t border-stone-200/50 flex items-center justify-between">
                        <span>Por: {evento.dataInt.responsavel?.nome || 'Sistema'}</span>
                        <span>{formatDateTime(evento.dataInt.createdAt)}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-white border-2 border-stone-400 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
                    </div>

                    <div className="bg-white border border-stone-200/80 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5 font-medium text-stone-700">
                          <KanbanIcon size={12} className="text-stone-500" />
                          <span>Mudança de Fase</span>
                        </div>
                        <span className="text-stone-400 text-[10px]">
                          {timeAgo(evento.dataHist.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        Movido de <span className="font-medium text-stone-800">{evento.dataHist.statusDeLabel || 'Novo'}</span> para <span className="font-medium text-stone-800">{evento.dataHist.statusParaLabel}</span>
                        {evento.dataHist.tempoPermanenciaSegundos !== null && (
                          <span className="ml-1 text-[10px] text-stone-500 font-medium tabular-nums">
                            (Ficou {formatarDuracaoDetalhada(evento.dataHist.tempoPermanenciaSegundos)} nesta saída)
                          </span>
                        )}
                      </p>

                      {/* Aviso se a coluna de origem teve retorno com tempo acumulado */}
                      {evento.dataHist.statusDe && mapaTempoPorStatus[evento.dataHist.statusDe] && mapaTempoPorStatus[evento.dataHist.statusDe].passagens > 1 && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200/70 rounded px-1.5 py-0.5 mt-0.5 w-fit">
                          <History size={10} className="shrink-0 text-amber-600" />
                          <span>
                            Total acumulado nesta coluna: <strong className="tabular-nums font-semibold">{formatarDuracaoDetalhada(mapaTempoPorStatus[evento.dataHist.statusDe].tempoTotalSegundos)}</strong> ({mapaTempoPorStatus[evento.dataHist.statusDe].passagens} passagens)
                          </span>
                        </div>
                      )}

                      <div className="text-[10px] text-stone-400 pt-1 border-t border-stone-200/50 flex items-center justify-between">
                        <span>Por: {evento.dataHist.alteradoPor?.nome || 'Sistema'}</span>
                        <span>{formatDateTime(evento.dataHist.createdAt)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Formulário de Nova Interação */}
      <form onSubmit={handleEnviarInteracao} className="p-3 border-t border-stone-200 bg-white space-y-2">
        <div className="flex items-center gap-2">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="input py-1 text-xs w-32"
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="ligacao">Ligação</option>
            <option value="email">E-mail</option>
            <option value="visita">Visita</option>
            <option value="reuniao">Reunião</option>
          </select>
          <span className="text-[11px] text-stone-400">Nova Interação</span>
        </div>

        <textarea
          rows={2}
          value={resumo}
          onChange={(e) => setResumo(e.target.value)}
          placeholder="Descreva o que foi conversado com o cliente..."
          className="input py-1.5 text-xs resize-none w-full"
          required
        />

        {/* Opção para registrar no Prontuário do Cliente */}
        <div className="pt-0.5 space-y-1.5">
          <label className="flex items-center gap-1.5 text-[11px] text-stone-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={salvarNoProntuario}
              onChange={(e) => setSalvarNoProntuario(e.target.checked)}
              className="rounded border-stone-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="font-medium text-stone-800">
              📌 Salvar também no Prontuário do Cliente
            </span>
          </label>

          {salvarNoProntuario && (
            <div className="flex items-center justify-between pl-4 text-[11px] animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-stone-500 font-medium">Categoria:</span>
                <select
                  value={categoriaProntuario}
                  onChange={(e) => setCategoriaProntuario(e.target.value)}
                  className="input py-0.5 px-2 text-xs h-7"
                >
                  {listaCategorias.map((cat: any) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSincronizarCategorias}
                  disabled={isRefreshingCategorias}
                  className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded transition-colors cursor-pointer"
                  title="Sincronizar categorias com o catálogo"
                >
                  <RotateCw size={11} className={isRefreshingCategorias ? 'animate-spin' : ''} />
                </button>
                <a
                  href="/configuracoes?tab=prontuario"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline bg-primary-50/90 hover:bg-primary-100 px-1.5 py-0.5 rounded border border-primary-200/80 transition-colors"
                  title="Configurar categorias do prontuário em nova aba"
                >
                  <span>Configurar</span>
                  <ExternalLink size={9} />
                </a>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !resumo.trim()}
          className="btn btn-primary btn-sm w-full gap-1.5 justify-center text-xs"
        >
          <Send size={13} />
          <span>{loading ? 'Salvando...' : 'Registrar Interação'}</span>
        </button>
      </form>
    </div>
  )
}

// === Componente: Modal Novo Lead (com Descarte Rápido de Showroom) ===
function NovoLeadModal({
  onClose,
  vendedores,
  isVendedor,
  arquitetos,
  clientesCatalogo = [],
  origensCatalogo,
  campanhasCatalogo,
  categoriasProdutoCatalogo = [],
  motivosPerdaCatalogo = [],
  segmentoInicial = 'moveis_planejados',
  onLeadCriado,
}: {
  onClose: () => void
  vendedores: VendedorOption[]
  isVendedor: boolean
  arquitetos: ArquitetoOption[]
  clientesCatalogo?: ClienteCatalogoOption[]
  origensCatalogo?: { id: number; nome: string; slug: string }[]
  campanhasCatalogo?: { id: number; nome: string }[]
  categoriasProdutoCatalogo?: CategoriaProdutoOption[]
  motivosPerdaCatalogo?: MotivoPerdaOption[]
  segmentoInicial?: SegmentoLeadTipo
  onLeadCriado?: (segmento: SegmentoLeadTipo, isDescarte?: boolean) => void
}) {
  const pageProps = usePage<{ user?: { perfil?: string; isSuperuser?: boolean } }>().props
  const user = pageProps.user
  const canManageConfig = Boolean(
    user?.isSuperuser ||
    user?.perfil === 'diretoria' ||
    user?.perfil === 'gerente_comercial'
  )

  useSincronizarCatalogos([
    'origensCatalogo',
    'campanhasCatalogo',
    'categoriasProdutoCatalogo',
    'motivosPerdaCatalogo',
  ])

  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefreshCatalogs = (e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    setIsRefreshing(true)
    router.reload({
      only: ['origensCatalogo', 'campanhasCatalogo', 'categoriasProdutoCatalogo', 'motivosPerdaCatalogo'],
      onFinish: () => {
        setIsRefreshing(false)
        toast.success('Catálogos sincronizados!')
      },
    })
  }

  const origemPadraoInicial = useMemo(() => {
    if (origensCatalogo && origensCatalogo.length > 0) {
      const showroom = origensCatalogo.find((o) => o.slug === 'showroom')
      return showroom ? showroom.slug : origensCatalogo[0].slug
    }
    return 'showroom'
  }, [origensCatalogo])

  // Motivos de descarte de showroom (prioriza sem_orcamento e ambos)
  const motivosDescarteOrdenados = useMemo(() => {
    return [...motivosPerdaCatalogo]
      .filter((m) => m.familia === 'sem_orcamento' || m.familia === 'ambos')
      .sort((a, b) => {
        const aPrio = a.familia === 'sem_orcamento' ? 0 : 1
        const bPrio = b.familia === 'sem_orcamento' ? 0 : 1
        if (aPrio !== bPrio) return aPrio - bPrio
        return (a.ordem ?? 0) - (b.ordem ?? 0) || a.nome.localeCompare(b.nome)
      })
  }, [motivosPerdaCatalogo])

  const { data, setData, post, transform, processing, errors, reset } = useForm({
    descarteShowroom: false,
    motivoPerdaId: '',
    observacao: '',
    clienteId: '',
    segmento: segmentoInicial as SegmentoLeadTipo,
    nome: '',
    telefone: '',
    email: '',
    cidade: '',
    estado: 'SP',
    origem: origemPadraoInicial,
    origemDescricao: '',
    categoriaProdutoId: '',
    produtoBuscado: '',
    campanha: '',
    vendedorId: '',
    possuiArquiteto: origemPadraoInicial === ORIGEM_ESPECIFICADOR,
    arquitetoId: '',
  })

  // Lista local de especificadores para incluir o recém-cadastrado sem recarregar a tela
  const [listaArquitetos, setListaArquitetos] = useState<ArquitetoOption[]>(arquitetos)
  useEffect(() => {
    setListaArquitetos(arquitetos)
  }, [arquitetos])

  const [showNovoParceiro, setShowNovoParceiro] = useState(false)
  const [nomeNovoParceiro, setNomeNovoParceiro] = useState('')
  const origemEspecificador = data.origem === ORIGEM_ESPECIFICADOR
  const origemOutro = data.origem === ORIGEM_OUTRO
  const exibirEspecificador = origemEspecificador || data.possuiArquiteto

  // Prioriza categorias do segmento selecionado na lista do autocomplete
  const categoriasOrdenadas = useMemo(() => {
    return [...categoriasProdutoCatalogo].sort((a, b) => {
      const aMatch = a.segmentoPadrao === data.segmento ? 0 : a.segmentoPadrao === 'ambos' ? 1 : 2
      const bMatch = b.segmentoPadrao === data.segmento ? 0 : b.segmentoPadrao === 'ambos' ? 1 : 2
      if (aMatch !== bMatch) return aMatch - bMatch
      return (a.ordem ?? 0) - (b.ordem ?? 0) || a.nome.localeCompare(b.nome)
    })
  }, [categoriasProdutoCatalogo, data.segmento])

  const handleSelectClienteExistente = (idStr: string) => {
    if (!idStr) {
      setData((prev) => ({
        ...prev,
        clienteId: '',
      }))
      return
    }
    const cli = clientesCatalogo.find((c) => String(c.id) === idStr)
    if (cli) {
      setData((prev) => ({
        ...prev,
        clienteId: String(cli.id),
        nome: cli.nome,
        telefone: cli.telefone || prev.telefone,
        email: cli.email || prev.email,
        possuiArquiteto: cli.arquitetoId ? true : prev.possuiArquiteto,
        arquitetoId: cli.arquitetoId ? String(cli.arquitetoId) : prev.arquitetoId,
      }))
    }
  }

  const abrirNovoParceiro = (nomeDigitado: string) => {
    setNomeNovoParceiro(nomeDigitado)
    setShowNovoParceiro(true)
  }

  const handleOrigemChange = (origem: string) => {
    setData((prev) => ({
      ...prev,
      origem,
      possuiArquiteto: origem === ORIGEM_ESPECIFICADOR ? true : prev.possuiArquiteto,
      origemDescricao: origem === ORIGEM_OUTRO ? prev.origemDescricao : '',
    }))
  }

  const handleTogglePossuiArquiteto = (checked: boolean) => {
    setData((prev) => ({
      ...prev,
      possuiArquiteto: checked,
      arquitetoId: checked ? prev.arquitetoId : '',
    }))
  }

  const handleParceiroCriado = (novo: EspecificadorItem) => {
    setListaArquitetos((prev) =>
      [...prev, { id: novo.id, nome: novo.nome, escritorio: novo.escritorio ?? null }].sort(
        (a, b) => a.nome.localeCompare(b.nome)
      )
    )
    setData((prev) => ({
      ...prev,
      possuiArquiteto: true,
      arquitetoId: String(novo.id),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const segmentoEnviado = data.segmento
    const isDescarte = data.descarteShowroom
    transform((formData) => {
      const temArq = formData.origem === ORIGEM_ESPECIFICADOR || formData.possuiArquiteto
      return {
        ...formData,
        descarteShowroom: formData.descarteShowroom,
        motivoPerdaId:
          formData.descarteShowroom && formData.motivoPerdaId
            ? Number(formData.motivoPerdaId)
            : undefined,
        observacao: formData.observacao.trim() || null,
        nome: formData.nome.trim() || null,
        clienteId: formData.clienteId ? Number(formData.clienteId) : undefined,
        telefone: formData.telefone.trim() || null,
        email: formData.email.trim() || undefined,
        cidade: formData.cidade.trim() || undefined,
        campanha: formData.campanha.trim() || undefined,
        vendedorId: formData.vendedorId ? Number(formData.vendedorId) : undefined,
        categoriaProdutoId: formData.categoriaProdutoId ? Number(formData.categoriaProdutoId) : null,
        produtoBuscado: formData.produtoBuscado.trim() || null,
        possuiArquiteto: temArq,
        arquitetoId: temArq && formData.arquitetoId ? Number(formData.arquitetoId) : null,
      }
    })
    post('/crm/leads', {
      onSuccess: () => {
        onLeadCriado?.(segmentoEnviado, isDescarte)
        reset()
        onClose()
      },
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200 animate-scale-in max-h-[92vh] flex flex-col">
        <div
          className={clsx(
            'p-4 border-b flex items-center justify-between',
            data.descarteShowroom ? 'bg-rose-50/70 border-rose-200' : 'border-stone-100'
          )}
        >
          <div>
            <h3 className="font-display font-semibold text-stone-900 text-base">
              {data.descarteShowroom
                ? 'Descarte Rápido de Showroom'
                : 'Cadastrar Novo Card no CRM'}
            </h3>
            <p className="text-[11px] text-stone-500">
              {data.descarteShowroom
                ? 'Registre demanda não atendida em poucos segundos sem poluir o funil ativo'
                : 'Escolha o segmento (Móveis Soltos ou Planejados) para direcionar ao funil correto'}
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto">
          {/* Toggle Descarte Rápido de Showroom (Etapa 03) */}
          <label
            className={clsx(
              'flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none',
              data.descarteShowroom
                ? 'bg-rose-50 border-rose-300 text-rose-950'
                : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100/70'
            )}
          >
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={data.descarteShowroom}
                onChange={(e) => {
                  const checked = e.target.checked
                  setData((prev) => ({
                    ...prev,
                    descarteShowroom: checked,
                    origem: checked ? 'showroom' : prev.origem,
                    motivoPerdaId:
                      checked && !prev.motivoPerdaId && motivosDescarteOrdenados.length > 0
                        ? String(motivosDescarteOrdenados[0].id)
                        : checked
                          ? prev.motivoPerdaId
                          : '',
                  }))
                }}
                className="rounded border-stone-300 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <span className="font-semibold text-xs flex items-center gap-1.5">
                  <Ban size={13} className={data.descarteShowroom ? 'text-rose-600' : 'text-stone-400'} />
                  Atendimento não evoluiu (Descarte rápido de showroom)
                </span>
                <p className="text-[10px] text-stone-500 mt-0.5">
                  Visitante só conhecendo a loja ou buscando produto não comercializado — nome e telefone opcionais.
                </p>
              </div>
            </span>
          </label>

          {/* Seletor Visual de Segmento no Topo */}
          <div>
            <label className="label">Segmento *</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setData('segmento', 'moveis_soltos')}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all cursor-pointer',
                  data.segmento === 'moveis_soltos'
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200 text-amber-950'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs">
                  <Armchair size={15} className="text-amber-600 shrink-0" />
                  <span>Móveis Soltos</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-1 leading-snug">
                  Showroom / peças soltas (sem briefing ou projeto 3D).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setData('segmento', 'moveis_planejados')}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all cursor-pointer',
                  data.segmento === 'moveis_planejados'
                    ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200 text-indigo-950'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs">
                  <Layers size={15} className="text-indigo-600 shrink-0" />
                  <span>Móveis Planejados</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-1 leading-snug">
                  Sob medida com qualificação (RN001), Briefing e Fila 3D.
                </p>
              </button>
            </div>
          </div>

          {/* MODO ULTRARRÁPIDO: DESCARTE DE SHOWROOM */}
          {data.descarteShowroom ? (
            <div className="space-y-3.5 animate-fade-in">
              {/* Motivo do Descarte (Catálogo Configurações) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Motivo do Descarte *</label>
                  {canManageConfig && (
                    <a
                      href="/configuracoes?tab=motivos_perda"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline"
                      title="Gerenciar motivos de perda/descarte em Configurações"
                    >
                      <span>Configurar</span>
                      <ExternalLink size={9} />
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-2">
                  {motivosDescarteOrdenados.slice(0, 6).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setData('motivoPerdaId', String(m.id))}
                      className={clsx(
                        'px-2.5 py-2 rounded-lg border text-left text-[11px] font-medium transition-all cursor-pointer',
                        data.motivoPerdaId === String(m.id)
                          ? 'bg-rose-50 border-rose-500 text-rose-950 ring-1 ring-rose-300 font-semibold'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                      )}
                    >
                      {m.nome}
                    </button>
                  ))}
                </div>
                {motivosDescarteOrdenados.length > 6 && (
                  <select
                    value={data.motivoPerdaId}
                    onChange={(e) => setData('motivoPerdaId', e.target.value)}
                    required
                    className="input text-xs"
                  >
                    <option value="">Outros motivos do catálogo...</option>
                    {motivosDescarteOrdenados.map((m) => (
                      <option key={m.id} value={String(m.id)}>
                        {m.nome}
                      </option>
                    ))}
                  </select>
                )}
                {errors.motivoPerdaId && (
                  <p className="text-red-500 text-[11px] mt-1">{errors.motivoPerdaId}</p>
                )}
              </div>

              {/* Categoria e Produto Procurado */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-stone-50/90 border border-stone-200/70">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="label mb-0">Categoria Procurada</label>
                    {canManageConfig && (
                      <a
                        href="/configuracoes?tab=categorias_produto"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:underline"
                      >
                        <span>Configurar</span>
                        <ExternalLink size={9} />
                      </a>
                    )}
                  </div>
                  <BuscaAutocomplete
                    opcoes={categoriasOrdenadas.map((c) => ({
                      value: String(c.id),
                      label: c.nome,
                    }))}
                    value={data.categoriaProdutoId}
                    onChange={(val) => setData('categoriaProdutoId', val)}
                    placeholder="Ex: Berço, Sofá, Mesa..."
                    textoVazio={(b) => `Nenhuma categoria para "${b}"`}
                    tituloLimpar="Limpar categoria"
                  />
                </div>
                <div>
                  <label className="label">Produto Procurado</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={data.produtoBuscado}
                    onChange={(e) => setData('produtoBuscado', e.target.value)}
                    placeholder="Ex: Berço infantil, Poltrona giratória..."
                    className="input text-xs"
                  />
                </div>
              </div>

              {/* Nome e Telefone opcionais */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">
                    Nome do Visitante <span className="text-stone-400 font-normal">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={data.nome}
                    onChange={(e) => setData('nome', e.target.value)}
                    placeholder="Padrão: Visitante Showroom"
                    className="input text-xs"
                  />
                </div>
                <div>
                  <label className="label">
                    Telefone <span className="text-stone-400 font-normal">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={data.telefone}
                    onChange={(e) => setData('telefone', e.target.value)}
                    placeholder="(11) 99999-8888"
                    className="input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="label">Observação Rápida (opcional)</label>
                <input
                  type="text"
                  maxLength={1000}
                  value={data.observacao}
                  onChange={(e) => setData('observacao', e.target.value)}
                  placeholder="Ex: Procurava linha infantil que não trabalhamos..."
                  className="input text-xs"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-secondary btn-sm text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={processing || !data.motivoPerdaId}
                  className="btn btn-danger btn-sm text-xs gap-1.5"
                >
                  <Ban size={13} />
                  <span>{processing ? 'Registrando...' : 'Registrar Descarte Rápido'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {clientesCatalogo.length > 0 && (
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                  <label className="label mb-0 text-stone-700">
                    Cliente já cadastrado? (Opcional — cria outra oportunidade para o cliente)
                  </label>
                  <BuscaAutocomplete
                    opcoes={clientesCatalogo.map((c) => ({
                      value: String(c.id),
                      label: c.nome,
                      descricao: c.telefone || 'Sem telefone',
                    }))}
                    value={data.clienteId}
                    onChange={handleSelectClienteExistente}
                    placeholder="Buscar cliente existente por nome ou telefone..."
                    textoVazio={(busca) => `Nenhum cliente encontrado para "${busca}"`}
                    tituloLimpar="Desvincular cliente existente"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={data.nome}
                    onChange={(e) => setData('nome', e.target.value)}
                    placeholder="Ex: Dra. Juliana Silveira"
                    className="input text-xs"
                  />
                  {errors.nome && <p className="text-red-500 text-[11px] mt-1">{errors.nome}</p>}
                </div>

            <div>
              <label className="label">
                Telefone / WhatsApp <span className="text-stone-400 font-normal">(opcional)</span>
              </label>
              <input
                type="text"
                value={data.telefone}
                onChange={(e) => setData('telefone', e.target.value)}
                placeholder="(11) 99999-8888"
                className="input text-xs"
              />
              {errors.telefone && (
                <p className="text-red-500 text-[11px] mt-1">{errors.telefone}</p>
              )}
            </div>

            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                placeholder="juliana@exemplo.com.br"
                className="input text-xs"
              />
              {errors.email && (
                <p className="text-red-500 text-[11px] mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="label">Cidade</label>
              <input
                type="text"
                value={data.cidade}
                onChange={(e) => setData('cidade', e.target.value)}
                placeholder="São Paulo"
                className="input text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">Origem do Lead</label>
                {canManageConfig && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRefreshCatalogs}
                      disabled={isRefreshing}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-500 hover:text-stone-700"
                      title="Sincronizar catálogos"
                    >
                      <RotateCw size={9} className={isRefreshing ? 'animate-spin' : ''} />
                      <span>Sincronizar</span>
                    </button>
                    <a
                      href="/configuracoes?tab=origens"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline"
                      title="Configurar origens em nova aba"
                    >
                      <span>Configurar</span>
                      <ExternalLink size={9} />
                    </a>
                  </div>
                )}
              </div>
              <select
                value={data.origem}
                onChange={(e) => handleOrigemChange(e.target.value)}
                className="input text-xs"
              >
                {origensCatalogo && origensCatalogo.length > 0
                  ? origensCatalogo.map((o) => (
                      <option key={o.id} value={o.slug}>
                        {o.nome}
                      </option>
                    ))
                  : Object.entries(ORIGEM_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
              </select>
              {errors.origem && <p className="text-red-500 text-[11px] mt-1">{errors.origem}</p>}
            </div>

            {origemOutro && (
              <div className="col-span-2 animate-fade-in">
                <label className="label">Qual é a origem? *</label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={data.origemDescricao}
                  onChange={(e) => setData('origemDescricao', e.target.value)}
                  placeholder="Ex: Feira de decoração, panfleto, indicação do síndico..."
                  className="input text-xs"
                />
                {errors.origemDescricao ? (
                  <p className="text-red-500 text-[11px] mt-1">{errors.origemDescricao}</p>
                ) : (
                  <p className="text-[10px] text-stone-400 mt-1">
                    Ajuda a avaliar se vale criar uma nova origem no catálogo.
                  </p>
                )}
              </div>
            )}

            {/* Categoria e Produto Buscado */}
            <div className="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-stone-50/90 border border-stone-200/70">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="label mb-0">Categoria de Produto</label>
                  {canManageConfig && (
                    <a
                      href="/configuracoes?tab=categorias_produto"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline"
                      title="Configurar categorias de produto em nova aba"
                    >
                      <span>Configurar</span>
                      <ExternalLink size={9} />
                    </a>
                  )}
                </div>
                <BuscaAutocomplete
                  opcoes={categoriasOrdenadas.map((c) => ({
                    value: String(c.id),
                    label: c.nome,
                    descricao:
                      c.segmentoPadrao === 'moveis_soltos'
                        ? 'Móveis Soltos'
                        : c.segmentoPadrao === 'moveis_planejados'
                          ? 'Móveis Planejados'
                          : 'Ambos',
                  }))}
                  value={data.categoriaProdutoId}
                  onChange={(val) => setData('categoriaProdutoId', val)}
                  placeholder="Ex: Sofá, Mesa de Jantar..."
                  textoVazio={(b) => `Nenhuma categoria para "${b}"`}
                  tituloLimpar="Limpar categoria"
                />
                {errors.categoriaProdutoId && (
                  <p className="text-red-500 text-[11px] mt-1">{errors.categoriaProdutoId}</p>
                )}
              </div>

              <div>
                <label className="label">Produto buscado / Interesse</label>
                <input
                  type="text"
                  maxLength={300}
                  value={data.produtoBuscado}
                  onChange={(e) => setData('produtoBuscado', e.target.value)}
                  placeholder={
                    data.segmento === 'moveis_soltos'
                      ? 'Ex: Sofá Retrátil M600, Mesa 180Ø'
                      : 'Ex: Cozinha + Closet Suíte Master'
                  }
                  className="input text-xs"
                />
                {errors.produtoBuscado && (
                  <p className="text-red-500 text-[11px] mt-1">{errors.produtoBuscado}</p>
                )}
              </div>
            </div>

            {/* Especificador Desacoplado da Origem */}
            <div className="col-span-2 p-3 rounded-xl bg-stone-50/90 border border-stone-200/70 space-y-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer select-none">
                <span className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={exibirEspecificador}
                    disabled={origemEspecificador}
                    onChange={(e) => handleTogglePossuiArquiteto(e.target.checked)}
                    className="rounded border-stone-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span>Possui Especificador / Arquiteto vinculado?</span>
                </span>
                {origemEspecificador && (
                  <span className="text-[10px] font-medium text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
                    Origem Especificador
                  </span>
                )}
              </label>

              {exibirEspecificador && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-1">
                    <label className="label mb-0">Especificador / Arquiteto</label>
                    <button
                      type="button"
                      onClick={() => abrirNovoParceiro('')}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline"
                      title="Cadastrar especificador que ainda não está na carteira"
                    >
                      <Plus size={9} />
                      <span>Novo especificador</span>
                    </button>
                  </div>
                  <EspecificadorAutocomplete
                    especificadores={listaArquitetos}
                    value={data.arquitetoId}
                    onChange={(id) => setData('arquitetoId', id)}
                    onCadastrarNovo={abrirNovoParceiro}
                  />
                  {errors.arquitetoId && (
                    <p className="text-red-500 text-[11px] mt-1">{errors.arquitetoId}</p>
                  )}
                </div>
              )}
            </div>

            <div className="col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">Campanha</label>
                {canManageConfig && (
                  <a
                    href="/configuracoes?tab=campanhas"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-700 hover:text-primary-800 hover:underline"
                    title="Configurar campanhas em nova aba"
                  >
                    <span>Configurar</span>
                    <ExternalLink size={9} />
                  </a>
                )}
              </div>
              <CampanhaAutocomplete
                campanhas={campanhasCatalogo || []}
                value={data.campanha}
                onChange={(nome) => setData('campanha', nome)}
                podeCadastrar={canManageConfig}
              />
              {errors.campanha && (
                <p className="text-red-500 text-[11px] mt-1">{errors.campanha}</p>
              )}
            </div>

            {!isVendedor && vendedores && vendedores.length > 0 && (
              <div className="col-span-2">
                <label className="label">Atribuir Vendedor Responsável</label>
                <select
                  value={data.vendedorId}
                  onChange={(e) => setData('vendedorId', e.target.value)}
                  className="input text-xs"
                >
                  <option value="">Auto-atribuir ao criador</option>
                  {vendedores.map((v) => (
                    <option key={v.id} value={String(v.id)}>
                      {v.nome}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary btn-sm text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={processing}
              className="btn btn-primary btn-sm text-xs gap-1.5"
            >
              <span>{processing ? 'Salvando...' : 'Cadastrar Lead'}</span>
            </button>
          </div>
            </>
          )}
        </form>
      </div>

      {/* Cadastro rápido de especificador — fora do <form> do lead para não aninhar formulários */}
      <ModalNovoParceiroRapido
        open={showNovoParceiro}
        onClose={() => setShowNovoParceiro(false)}
        onSuccess={handleParceiroCriado}
        nomeInicial={nomeNovoParceiro}
        subtitulo="Cadastre só o essencial agora e complete o perfil depois em Especificadores."
      />
    </div>
  )
}

// === Componente: Modal Completar Pendência Pós-Atendimento (via Banner do CRM) ===
function CompletarPendenciaCrmModal({
  pendencia,
  categoriasProdutoCatalogo = [],
  motivosPerdaCatalogo = [],
  onClose,
}: {
  pendencia: PendenciaPosAtendimentoItem
  categoriasProdutoCatalogo?: CategoriaProdutoOption[]
  motivosPerdaCatalogo?: MotivoPerdaOption[]
  onClose: () => void
}) {
  const [segmento, setSegmento] = useState<SegmentoLeadTipo>(
    pendencia.segmento === 'moveis_planejados' ? 'moveis_planejados' : 'moveis_soltos'
  )
  const [desfecho, setDesfecho] = useState('gerou_lead')
  const [criarLeadNoCrm, setCriarLeadNoCrm] = useState(true)
  const [clienteNome, setClienteNome] = useState(pendencia.clienteNome || '')
  const [clienteTelefone, setClienteTelefone] = useState(pendencia.clienteTelefone || '')
  const [categoriaProdutoId, setCategoriaProdutoId] = useState(
    pendencia.categoriaProdutoId ? String(pendencia.categoriaProdutoId) : ''
  )
  const [produtoBuscado, setProdutoBuscado] = useState(pendencia.produtoBuscado || '')
  const [motivoPerdaId, setMotivoPerdaId] = useState('')
  const [observacao, setObservacao] = useState(pendencia.observacao || '')
  const [salvando, setSalvando] = useState(false)

  const motivosDescarte = useMemo(
    () =>
      [...motivosPerdaCatalogo].sort((a, b) => {
        const aPrio = a.familia === 'sem_orcamento' ? 0 : a.familia === 'ambos' ? 1 : 2
        const bPrio = b.familia === 'sem_orcamento' ? 0 : b.familia === 'ambos' ? 1 : 2
        if (aPrio !== bPrio) return aPrio - bPrio
        return (a.ordem ?? 0) - (b.ordem ?? 0)
      }),
    [motivosPerdaCatalogo]
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (salvando) return
    setSalvando(true)
    router.post(
      `/atendimentos/fila/${pendencia.id}/completar-cadastro`,
      {
        desfecho,
        segmento,
        categoriaProdutoId: categoriaProdutoId ? Number(categoriaProdutoId) : null,
        produtoBuscado: produtoBuscado.trim() || null,
        motivoPerdaId: desfecho === 'nao_evoluiu' && motivoPerdaId ? Number(motivoPerdaId) : null,
        observacao: observacao.trim() || null,
        criarLeadNoCrm: desfecho === 'nao_evoluiu' ? false : criarLeadNoCrm,
        clienteNome: clienteNome.trim() || null,
        clienteTelefone: clienteTelefone.trim() || null,
      },
      {
        preserveScroll: true,
        onSuccess: () => onClose(),
        onFinish: () => setSalvando(false),
      }
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-amber-200 animate-scale-in max-h-[92vh] flex flex-col">
        <div className="p-4 border-b border-amber-200/80 bg-amber-50/70 flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-stone-900 text-base">
              Completar Cadastro Pós-Atendimento
            </h3>
            <p className="text-[11px] text-stone-600">
              {pendencia.tipoAtendimentoLabel}
              {pendencia.clienteNome ? ` • ${pendencia.clienteNome}` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs overflow-y-auto">
          <div>
            <label className="label">Segmento *</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSegmento('moveis_soltos')}
                className={clsx(
                  'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
                  segmento === 'moveis_soltos'
                    ? 'bg-amber-50 border-amber-500 text-amber-950 font-semibold'
                    : 'bg-white border-stone-200 text-stone-600'
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Armchair size={14} className="text-amber-600" /> Móveis Soltos
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSegmento('moveis_planejados')}
                className={clsx(
                  'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
                  segmento === 'moveis_planejados'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold'
                    : 'bg-white border-stone-200 text-stone-600'
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Layers size={14} className="text-indigo-600" /> Móveis Planejados
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="label">Desfecho *</label>
            <select
              value={desfecho}
              onChange={(e) => {
                setDesfecho(e.target.value)
                if (e.target.value === 'nao_evoluiu') {
                  setCriarLeadNoCrm(false)
                  if (!motivoPerdaId && motivosDescarte.length > 0) {
                    setMotivoPerdaId(String(motivosDescarte[0].id))
                  }
                }
              }}
              className="input text-xs"
            >
              <option value="gerou_lead">Novo Lead no CRM</option>
              <option value="gerou_orcamento">Gerou Orçamento</option>
              <option value="retorno_agendado">Retorno Agendado</option>
              <option value="nao_evoluiu">Não Evoluiu (Descarte de Showroom)</option>
              <option value="outro">Outro Desfecho</option>
            </select>
          </div>

          {desfecho === 'nao_evoluiu' ? (
            <div>
              <label className="label">Motivo do Descarte *</label>
              <select
                required
                value={motivoPerdaId}
                onChange={(e) => setMotivoPerdaId(e.target.value)}
                className="input text-xs"
              >
                <option value="">Selecione um motivo...</option>
                {motivosDescarte.map((m) => (
                  <option key={m.id} value={String(m.id)}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
              <label className="flex items-center gap-2 font-semibold text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={criarLeadNoCrm}
                  onChange={(e) => setCriarLeadNoCrm(e.target.checked)}
                  className="rounded border-stone-300 text-primary-600"
                />
                <span>
                  Criar card no quadro{' '}
                  <strong>
                    {segmento === 'moveis_soltos' ? 'Móveis Soltos' : 'Kanban Comercial (Planejados)'}
                  </strong>
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label">Nome do Cliente {criarLeadNoCrm ? '*' : ''}</label>
                  <input
                    type="text"
                    required={criarLeadNoCrm}
                    value={clienteNome}
                    onChange={(e) => setClienteNome(e.target.value)}
                    placeholder="Nome do cliente"
                    className="input text-xs"
                  />
                </div>
                <div>
                  <label className="label">Telefone (opcional)</label>
                  <input
                    type="text"
                    value={clienteTelefone}
                    onChange={(e) => setClienteTelefone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="input text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="label">Categoria</label>
              <BuscaAutocomplete
                opcoes={categoriasProdutoCatalogo.map((c) => ({
                  value: String(c.id),
                  label: c.nome,
                }))}
                value={categoriaProdutoId}
                onChange={setCategoriaProdutoId}
                placeholder="Ex: Sofá, Mesa..."
                textoVazio={(b) => `Nenhuma categoria para "${b}"`}
                tituloLimpar="Limpar"
              />
            </div>
            <div>
              <label className="label">Produto Buscado</label>
              <input
                type="text"
                maxLength={300}
                value={produtoBuscado}
                onChange={(e) => setProdutoBuscado(e.target.value)}
                placeholder="Ex: Sofá retrátil 2,90m"
                className="input text-xs"
              />
            </div>
          </div>

          <div>
            <label className="label">Observações</label>
            <textarea
              rows={2}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              className="input text-xs w-full resize-none"
              placeholder="Detalhes do atendimento..."
            />
          </div>

          <div className="pt-2 border-t border-stone-100 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn btn-secondary btn-sm text-xs">
              Depois
            </button>
            <button
              type="submit"
              disabled={salvando || (desfecho === 'nao_evoluiu' && !motivoPerdaId)}
              className="btn btn-primary btn-sm text-xs"
            >
              {salvando ? 'Salvando...' : 'Concluir Cadastro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// === Componente: Modal Perda Justificada (RF004) ===
function PerderLeadModal({
  lead,
  onClose,
}: {
  lead: LeadItem
  onClose: () => void
}) {
  const { data, setData, post, processing, errors } = useForm({
    motivoPerda: '',
    concorrentePerdido: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post(`/crm/leads/${lead.id}/perder`, {
      onSuccess: () => {
        toast.success(`Lead "${lead.nome}" arquivado como perdido.`)
        onClose()
      },
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-rose-200 animate-scale-in">
        <div className="p-4 border-b border-stone-100 bg-rose-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-700">
            <XCircle size={18} />
            <h3 className="font-semibold text-stone-900 text-sm">
              Marcar Lead como Perdido (RF004)
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <p className="text-stone-600 leading-relaxed">
            Conforme regra <strong>RF004 / RN001</strong>, é obrigatório registrar o motivo
            pelo qual o lead <strong>{lead.nome}</strong> não prosseguiu na compra.
          </p>

          <div>
            <label className="label">Motivo da Perda *</label>
            <textarea
              required
              rows={3}
              value={data.motivoPerda}
              onChange={(e) => setData('motivoPerda', e.target.value)}
              placeholder="Ex: Optou por marcenaria por questão de prazo emergencial / Orçamento acima do limite..."
              className="input text-xs resize-none w-full"
            />
            {errors.motivoPerda && (
              <p className="text-red-500 text-[11px] mt-1">{errors.motivoPerda}</p>
            )}
          </div>

          <div>
            <label className="label">Concorrente Escolhido (Opcional)</label>
            <input
              type="text"
              value={data.concorrentePerdido}
              onChange={(e) => setData('concorrentePerdido', e.target.value)}
              placeholder="Ex: Florense, Dell Anno, Marcenaria de bairro..."
              className="input text-xs"
            />
          </div>

          <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary btn-sm text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={processing || !data.motivoPerda.trim()}
              className="btn btn-danger btn-sm text-xs gap-1.5"
            >
              <span>{processing ? 'Salvando...' : 'Confirmar Perda'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
