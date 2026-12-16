import React, { useState, useMemo, useEffect } from 'react'
import { router, useForm } from '@inertiajs/react'
import {
  XCircle,
  Plus,
  Pencil,
  Trash2,
  Power,
  Search,
  AlertTriangle,
  X,
  Building2,
} from 'lucide-react'
import clsx from 'clsx'
import type { MotivoPerdaItem } from '../index'

type FamiliaMotivo = 'com_orcamento' | 'sem_orcamento' | 'ambos'

const OPCOES_FAMILIA: Array<{ value: FamiliaMotivo; label: string; desc: string }> = [
  { value: 'ambos', label: 'Ambos', desc: 'Com ou sem orçamento' },
  { value: 'com_orcamento', label: 'Com Orçamento', desc: 'Perda após proposta' },
  { value: 'sem_orcamento', label: 'Sem Orçamento', desc: 'Descarte rápido showroom' },
]

const FAMILIA_BADGE: Record<string, { label: string; cls: string }> = {
  com_orcamento: {
    label: 'Com Orçamento',
    cls: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  sem_orcamento: {
    label: 'Sem Orçamento (Showroom)',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ambos: {
    label: 'Ambos',
    cls: 'bg-stone-100 text-stone-700 border-stone-200',
  },
}

interface MotivosPerdaPanelProps {
  motivos: MotivoPerdaItem[]
  podeGerenciar: boolean
  notifyCatalogoUpdate: (catalogo?: string) => void
}

export default function MotivosPerdaPanel({
  motivos = [],
  podeGerenciar,
  notifyCatalogoUpdate,
}: MotivosPerdaPanelProps) {
  const [busca, setBusca] = useState('')
  const [filtroFamilia, setFiltroFamilia] = useState<'todos' | FamiliaMotivo>('todos')
  const [modalOpen, setModalOpen] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState<MotivoPerdaItem | null>(null)
  const [itemParaExcluir, setItemParaExcluir] = useState<MotivoPerdaItem | null>(null)
  const [loadingAcaoId, setLoadingAcaoId] = useState<number | null>(null)

  const form = useForm({
    nome: '',
    slug: '',
    familia: 'ambos' as FamiliaMotivo,
    exigeConcorrente: false,
    ordem: 0,
    isActive: true,
  })

  useEffect(() => {
    if (itemEmEdicao) {
      form.setData({
        nome: itemEmEdicao.nome,
        slug: itemEmEdicao.slug,
        familia: (itemEmEdicao.familia as FamiliaMotivo) || 'ambos',
        exigeConcorrente: Boolean(itemEmEdicao.exigeConcorrente),
        ordem: itemEmEdicao.ordem || 0,
        isActive: itemEmEdicao.isActive,
      })
      form.clearErrors()
    } else if (modalOpen) {
      const proximaOrdem =
        motivos.length > 0 ? Math.max(...motivos.map((m) => m.ordem)) + 10 : 10
      form.setData({
        nome: '',
        slug: '',
        familia: 'ambos',
        exigeConcorrente: false,
        ordem: proximaOrdem,
        isActive: true,
      })
      form.clearErrors()
    }
  }, [itemEmEdicao, modalOpen])

  const itensFiltrados = useMemo(() => {
    return motivos.filter((m) => {
      if (filtroFamilia !== 'todos' && m.familia !== filtroFamilia) return false
      if (!busca.trim()) return true
      const termo = busca.toLowerCase()
      return m.nome.toLowerCase().includes(termo) || m.slug.toLowerCase().includes(termo)
    })
  }, [motivos, busca, filtroFamilia])

  const totalAtivos = useMemo(() => motivos.filter((m) => m.isActive).length, [motivos])

  const handleNovo = () => {
    setItemEmEdicao(null)
    setModalOpen(true)
  }

  const handleEditar = (item: MotivoPerdaItem) => {
    setItemEmEdicao(item)
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (itemEmEdicao) {
      form.put(`/configuracoes/motivos-perda/${itemEmEdicao.id}`, {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('motivos_perda')
          setModalOpen(false)
          setItemEmEdicao(null)
        },
      })
    } else {
      form.post('/configuracoes/motivos-perda', {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('motivos_perda')
          form.reset()
          setModalOpen(false)
        },
      })
    }
  }

  const handleToggleStatus = (item: MotivoPerdaItem) => {
    setLoadingAcaoId(item.id)
    router.patch(
      `/configuracoes/motivos-perda/${item.id}/toggle`,
      {},
      {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('motivos_perda')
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
    router.delete(`/configuracoes/motivos-perda/${itemParaExcluir.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        notifyCatalogoUpdate('motivos_perda')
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
      {/* Cabeçalho + Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-stone-900 text-sm">
              Catálogo de Motivos de Perda e Descarte
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Padroniza as razões de perda no funil comercial e os descartes rápidos de showroom para relatórios gerenciais.
            </p>
          </div>
          {podeGerenciar && (
            <button
              type="button"
              onClick={handleNovo}
              className="btn btn-primary btn-sm text-xs gap-1.5 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <Plus size={14} />
              <span>Novo Motivo de Perda</span>
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar motivo..."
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

            <div className="inline-flex items-center rounded-lg bg-stone-100 p-0.5 border border-stone-200">
              {(
                [
                  { value: 'todos', label: 'Todos' },
                  { value: 'com_orcamento', label: 'Com Orçamento' },
                  { value: 'sem_orcamento', label: 'Sem Orçamento' },
                  { value: 'ambos', label: 'Ambos' },
                ] as const
              ).map((op) => (
                <button
                  key={op.value}
                  type="button"
                  onClick={() => setFiltroFamilia(op.value)}
                  className={clsx(
                    'px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer',
                    filtroFamilia === op.value
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  )}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-stone-500">
            <span className="font-semibold text-stone-900">{totalAtivos}</span> ativos de{' '}
            <span className="font-semibold text-stone-900">{motivos.length}</span> cadastrados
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
                <th className="py-2.5 px-3 text-left">Motivo</th>
                <th className="py-2.5 px-3 text-left">Slug</th>
                <th className="py-2.5 px-3 text-left">Aplicação / Família</th>
                <th className="py-2.5 px-3 text-center">Concorrente</th>
                <th className="py-2.5 px-3 text-center w-28">Status</th>
                <th className="py-2.5 px-3 text-right w-28">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {itensFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    <XCircle className="w-8 h-8 text-stone-300 mx-auto mb-2 opacity-50" />
                    <p className="font-semibold text-stone-600">Nenhum motivo de perda encontrado</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {busca || filtroFamilia !== 'todos'
                        ? 'Ajuste os filtros de busca.'
                        : 'Cadastre os motivos de perda padronizados da loja.'}
                    </p>
                  </td>
                </tr>
              ) : (
                itensFiltrados.map((item) => {
                  const isLoading = loadingAcaoId === item.id
                  const badgeFam = FAMILIA_BADGE[item.familia] || FAMILIA_BADGE.ambos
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
                      <td className="py-3 px-3 font-semibold text-stone-900">{item.nome}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-stone-500">
                        {item.slug}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={clsx(
                            'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border',
                            badgeFam.cls
                          )}
                        >
                          {badgeFam.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {item.exigeConcorrente ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-semibold">
                            <Building2 size={11} />
                            Obrigatório
                          </span>
                        ) : (
                          <span className="text-stone-400 text-[11px]">Opcional</span>
                        )}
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
                                title="Editar motivo"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemParaExcluir(item)}
                                className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Excluir motivo"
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
                  {itemEmEdicao ? 'Editar Motivo de Perda' : 'Novo Motivo de Perda'}
                </h3>
                <p className="text-[11px] text-stone-500">
                  Usado ao marcar leads como perdidos no CRM ou em descartes rápidos de showroom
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
              <div>
                <label className="label">Nome do Motivo *</label>
                <input
                  type="text"
                  required
                  value={form.data.nome}
                  onChange={(e) => form.setData('nome', e.target.value)}
                  placeholder="Ex.: Preço, Concorrente (Soltos), Produto não comercializado..."
                  className="input text-xs"
                />
                {form.errors.nome && (
                  <p className="text-[11px] text-rose-600 mt-1">{form.errors.nome}</p>
                )}
              </div>

              <div>
                <label className="label">Aplicação / Família *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {OPCOES_FAMILIA.map((op) => {
                    const ativo = form.data.familia === op.value
                    return (
                      <button
                        key={op.value}
                        type="button"
                        onClick={() => form.setData('familia', op.value)}
                        className={clsx(
                          'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
                          ativo
                            ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500/20'
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                        )}
                      >
                        <div className="font-semibold text-stone-900 text-xs">{op.label}</div>
                        <div className="text-[10px] text-stone-500 mt-0.5">{op.desc}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.data.exigeConcorrente}
                    onChange={(e) => form.setData('exigeConcorrente', e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div>
                    <span className="font-semibold text-stone-800 block">
                      Exigir informar o nome do concorrente
                    </span>
                    <span className="text-[11px] text-stone-500">
                      Quando marcado, o CRM obrigará preencher qual concorrente ganhou o negócio.
                    </span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.data.isActive}
                    onChange={(e) => form.setData('isActive', e.target.checked)}
                    className="rounded border-stone-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-xs font-medium text-stone-800">Motivo Ativo</span>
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
                        : 'Cadastrar Motivo'}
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
              Deseja remover o motivo <strong>"{itemParaExcluir.nome}"</strong>? Caso já tenha sido
              utilizado em perdas ou descartes, recomendamos apenas <strong>desativá-lo</strong>.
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
