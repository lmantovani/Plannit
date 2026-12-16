import React, { useState, useMemo, useEffect } from 'react'
import { router, useForm } from '@inertiajs/react'
import {
  Flame,
  Plus,
  Pencil,
  Trash2,
  Power,
  Search,
  AlertTriangle,
  X,
  Palette,
  Check,
  Clock,
  Percent,
} from 'lucide-react'
import clsx from 'clsx'
import type { TemperaturaOrcamentoItem } from '../index'

const CORES_TEMPERATURAS = [
  '#DC2626', // Vermelho (Quente)
  '#EA580C', // Laranja Forte
  '#F59E0B', // Âmbar (Morno)
  '#EAB308', // Amarelo
  '#10B981', // Verde Esmeralda
  '#06B6D4', // Ciano
  '#3B82F6', // Azul (Frio)
  '#6366F1', // Índigo
  '#8B5CF6', // Roxo
  '#64748B', // Ardósia (Muito Frio)
]

interface TemperaturasOrcamentoPanelProps {
  temperaturas: TemperaturaOrcamentoItem[]
  podeGerenciar: boolean
  notifyCatalogoUpdate: (catalogo?: string) => void
}

export default function TemperaturasOrcamentoPanel({
  temperaturas = [],
  podeGerenciar,
  notifyCatalogoUpdate,
}: TemperaturasOrcamentoPanelProps) {
  const [busca, setBusca] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState<TemperaturaOrcamentoItem | null>(null)
  const [itemParaExcluir, setItemParaExcluir] = useState<TemperaturaOrcamentoItem | null>(null)
  const [loadingAcaoId, setLoadingAcaoId] = useState<number | null>(null)

  const form = useForm({
    nome: '',
    slug: '',
    cor: '#DC2626',
    probabilidadeFechamentoPct: 30,
    prazoFollowupDias: 7,
    ordem: 0,
    isActive: true,
  })

  useEffect(() => {
    if (itemEmEdicao) {
      form.setData({
        nome: itemEmEdicao.nome,
        slug: itemEmEdicao.slug,
        cor: itemEmEdicao.cor || '#F59E0B',
        probabilidadeFechamentoPct: itemEmEdicao.probabilidadeFechamentoPct,
        prazoFollowupDias: itemEmEdicao.prazoFollowupDias,
        ordem: itemEmEdicao.ordem || 0,
        isActive: itemEmEdicao.isActive,
      })
      form.clearErrors()
    } else if (modalOpen) {
      const proximaOrdem =
        temperaturas.length > 0 ? Math.max(...temperaturas.map((t) => t.ordem)) + 10 : 10
      form.setData({
        nome: '',
        slug: '',
        cor: '#F59E0B',
        probabilidadeFechamentoPct: 30,
        prazoFollowupDias: 7,
        ordem: proximaOrdem,
        isActive: true,
      })
      form.clearErrors()
    }
  }, [itemEmEdicao, modalOpen])

  const itensFiltrados = useMemo(() => {
    if (!busca.trim()) return temperaturas
    const termo = busca.toLowerCase()
    return temperaturas.filter(
      (t) => t.nome.toLowerCase().includes(termo) || t.slug.toLowerCase().includes(termo)
    )
  }, [temperaturas, busca])

  const totalAtivas = useMemo(() => temperaturas.filter((t) => t.isActive).length, [temperaturas])

  const handleNovo = () => {
    setItemEmEdicao(null)
    setModalOpen(true)
  }

  const handleEditar = (item: TemperaturaOrcamentoItem) => {
    setItemEmEdicao(item)
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (itemEmEdicao) {
      form.put(`/configuracoes/temperaturas-orcamento/${itemEmEdicao.id}`, {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('temperaturas')
          setModalOpen(false)
          setItemEmEdicao(null)
        },
      })
    } else {
      form.post('/configuracoes/temperaturas-orcamento', {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('temperaturas')
          form.reset()
          setModalOpen(false)
        },
      })
    }
  }

  const handleToggleStatus = (item: TemperaturaOrcamentoItem) => {
    setLoadingAcaoId(item.id)
    router.patch(
      `/configuracoes/temperaturas-orcamento/${item.id}/toggle`,
      {},
      {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('temperaturas')
          setLoadingAcaoId(null)
        },
        onError: () => {
          setLoadingAcaoId(null)
        },
      }
    )
  }

  const handleConfirmarExclusao = () => {
    if (!itemParaExcluir) return
    setLoadingAcaoId(itemParaExcluir.id)
    router.delete(`/configuracoes/temperaturas-orcamento/${itemParaExcluir.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        notifyCatalogoUpdate('temperaturas')
        setItemParaExcluir(null)
        setLoadingAcaoId(null)
      },
      onError: () => {
        setLoadingAcaoId(null)
      },
    })
  }

  return (
    <div className="space-y-4">
      {/* Cabeçalho Explicativo + Ações */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-stone-900 text-sm">
              Temperaturas de Orçamento (Termômetro Comercial)
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Define os níveis de probabilidade para a projeção ponderada de vendas e o prazo sugerido de follow-up no CRM.
            </p>
          </div>
          {podeGerenciar && (
            <button
              type="button"
              onClick={handleNovo}
              className="btn btn-primary btn-sm text-xs gap-1.5 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <Plus size={14} />
              <span>Nova Temperatura</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar temperatura por nome ou slug..."
              autoComplete="off"
              className="input text-xs pl-9 w-full"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="text-xs text-stone-500">
            <span className="font-semibold text-stone-900">{totalAtivas}</span> ativas de{' '}
            <span className="font-semibold text-stone-900">{temperaturas.length}</span> cadastradas
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-base w-full text-xs">
            <thead className="bg-stone-50 text-stone-600 border-b border-stone-200">
              <tr>
                <th className="py-2.5 px-3 text-center w-14">Ordem</th>
                <th className="py-2.5 px-3 text-left">Temperatura & Badge</th>
                <th className="py-2.5 px-3 text-left">Slug</th>
                <th className="py-2.5 px-3 text-center">Probabilidade (%)</th>
                <th className="py-2.5 px-3 text-center">Prazo Follow-up</th>
                <th className="py-2.5 px-3 text-center w-28">Status</th>
                <th className="py-2.5 px-3 text-right w-28">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {itensFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    <Flame className="w-8 h-8 text-stone-300 mx-auto mb-2 opacity-50" />
                    <p className="font-semibold text-stone-600">Nenhuma temperatura encontrada</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {busca ? 'Tente outros termos de busca.' : 'Cadastre os níveis de temperatura do funil.'}
                    </p>
                  </td>
                </tr>
              ) : (
                itensFiltrados.map((item) => {
                  const isLoading = loadingAcaoId === item.id
                  return (
                    <tr
                      key={item.id}
                      className={clsx(
                        'hover:bg-stone-50/70 transition-colors',
                        !item.isActive && 'bg-stone-50/40 opacity-70'
                      )}
                    >
                      <td className="py-3 px-3 text-center font-mono text-stone-500 font-medium">
                        {item.ordem}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                          style={{
                            backgroundColor: `${item.cor}18`,
                            color: item.cor,
                            borderColor: `${item.cor}40`,
                            borderWidth: 1,
                          }}
                        >
                          <Flame className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.nome}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-stone-500">
                        {item.slug}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 font-semibold">
                          {item.probabilidadeFechamentoPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-stone-700 font-medium">
                          <Clock size={12} className="text-stone-400" />
                          {item.prazoFollowupDias} {item.prazoFollowupDias === 1 ? 'dia' : 'dias'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={clsx(
                            'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shadow-2xs',
                            item.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          )}
                        >
                          <span
                            className={clsx(
                              'w-1.5 h-1.5 rounded-full',
                              item.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                            )}
                          />
                          {item.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {podeGerenciar && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(item)}
                                disabled={isLoading}
                                className={clsx(
                                  'p-1.5 rounded-lg border transition-colors cursor-pointer',
                                  item.isActive
                                    ? 'border-emerald-300 text-emerald-600 bg-emerald-50/70 hover:bg-emerald-100'
                                    : 'border-rose-300 text-rose-600 bg-rose-50/70 hover:bg-rose-100'
                                )}
                                title={
                                  item.isActive
                                    ? 'Ativo (clique para desativar)'
                                    : 'Inativo (clique para ativar)'
                                }
                              >
                                <Power size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditar(item)}
                                className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:text-primary-700 hover:bg-stone-100 transition-colors cursor-pointer"
                                title="Editar temperatura"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemParaExcluir(item)}
                                className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Excluir temperatura"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar/Editar */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200 animate-scale-in">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
              <div>
                <h3 className="font-semibold text-stone-900 text-sm">
                  {itemEmEdicao ? 'Editar Temperatura de Orçamento' : 'Nova Temperatura de Orçamento'}
                </h3>
                <p className="text-[11px] text-stone-500">
                  Parâmetro usado no termômetro de orçamentos, follow-ups e projeção de vendas
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="p-5 space-y-4 text-xs">
              {/* Preview ao vivo */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                <span className="text-[11px] font-medium text-stone-500">Preview no CRM:</span>
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold shadow-2xs"
                  style={{
                    backgroundColor: `${form.data.cor}18`,
                    color: form.data.cor,
                    borderColor: `${form.data.cor}40`,
                    borderWidth: 1,
                  }}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>{form.data.nome || 'Temperatura'}</span>
                  <span className="opacity-75">· {form.data.probabilidadeFechamentoPct}%</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="label">Nome da Temperatura *</label>
                  <input
                    type="text"
                    required
                    value={form.data.nome}
                    onChange={(e) => form.setData('nome', e.target.value)}
                    placeholder="Ex.: Quente, Morno, Frio, Muito Frio..."
                    className="input text-xs"
                  />
                  {form.errors.nome && (
                    <p className="text-[11px] text-rose-600 mt-1">{form.errors.nome}</p>
                  )}
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <Percent size={12} className="text-primary-600" />
                    <span>Probabilidade Fechamento (%) *</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={form.data.probabilidadeFechamentoPct}
                    onChange={(e) =>
                      form.setData('probabilidadeFechamentoPct', Number(e.target.value))
                    }
                    className="input text-xs"
                  />
                  {form.errors.probabilidadeFechamentoPct && (
                    <p className="text-[11px] text-rose-600 mt-1">
                      {form.errors.probabilidadeFechamentoPct}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label flex items-center gap-1">
                    <Clock size={12} className="text-primary-600" />
                    <span>Prazo Sugerido Follow-up (dias) *</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={365}
                    value={form.data.prazoFollowupDias}
                    onChange={(e) => form.setData('prazoFollowupDias', Number(e.target.value))}
                    className="input text-xs"
                  />
                  {form.errors.prazoFollowupDias && (
                    <p className="text-[11px] text-rose-600 mt-1">
                      {form.errors.prazoFollowupDias}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label">Identificador / Slug (Opcional)</label>
                  <input
                    type="text"
                    value={form.data.slug}
                    onChange={(e) => form.setData('slug', e.target.value)}
                    placeholder="Gerado automaticamente"
                    className="input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="label">Ordem de Exibição</label>
                  <input
                    type="number"
                    min={0}
                    value={form.data.ordem}
                    onChange={(e) => form.setData('ordem', Number(e.target.value))}
                    className="input text-xs"
                  />
                </div>
              </div>

              {/* Seletor de Cores */}
              <div className="space-y-1.5">
                <label className="label flex items-center justify-between mb-0">
                  <span className="flex items-center gap-1.5">
                    <Palette size={13} className="text-primary-600" />
                    <span>Cor de Destaque</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-400 uppercase">
                    {form.data.cor}
                  </span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {CORES_TEMPERATURAS.map((corHex) => {
                    const isSelected = form.data.cor.toUpperCase() === corHex.toUpperCase()
                    return (
                      <button
                        key={corHex}
                        type="button"
                        onClick={() => form.setData('cor', corHex)}
                        className="relative w-6 h-6 rounded-full transition-transform hover:scale-110 flex items-center justify-center cursor-pointer shadow-2xs"
                        style={{ backgroundColor: corHex }}
                        title={corHex}
                      >
                        {isSelected && <Check size={12} className="text-white stroke-[3]" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.data.isActive}
                    onChange={(e) => form.setData('isActive', e.target.checked)}
                    className="rounded border-stone-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-xs font-medium text-stone-800">Temperatura Ativa</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-secondary btn-sm text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={form.processing || !form.data.nome.trim()}
                    className="btn btn-primary btn-sm text-xs cursor-pointer"
                  >
                    {form.processing
                      ? 'Salvando...'
                      : itemEmEdicao
                        ? 'Salvar Alterações'
                        : 'Cadastrar Temperatura'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Exclusão */}
      {itemParaExcluir && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 space-y-4 border border-rose-200 animate-scale-in text-xs">
            <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm">
              <AlertTriangle size={18} />
              <span>Confirmar Exclusão</span>
            </div>
            <p className="text-stone-600 leading-relaxed">
              Deseja remover a temperatura <strong>"{itemParaExcluir.nome}"</strong>? Caso já
              esteja em uso em oportunidades, prefira apenas <strong>desativá-la</strong> para
              preservar o histórico.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setItemParaExcluir(null)}
                className="btn btn-secondary btn-sm text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarExclusao}
                className="btn btn-danger btn-sm text-xs cursor-pointer"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
