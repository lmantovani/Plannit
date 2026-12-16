import React, { useState, useMemo, useEffect } from 'react'
import { router, useForm } from '@inertiajs/react'
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Power,
  Search,
  AlertTriangle,
  X,
} from 'lucide-react'
import clsx from 'clsx'
import type { CategoriaProdutoItem } from '../index'

type SegmentoPadrao = 'moveis_soltos' | 'moveis_planejados' | 'ambos'

const OPCOES_SEGMENTO: Array<{ value: SegmentoPadrao; label: string; desc: string }> = [
  { value: 'moveis_soltos', label: 'Móveis Soltos', desc: 'Sofás, mesas, cadeiras...' },
  { value: 'moveis_planejados', label: 'Móveis Planejados', desc: 'Projetos sob medida' },
  { value: 'ambos', label: 'Ambos', desc: 'Aplica-se aos dois segmentos' },
]

const SEGMENTO_BADGE: Record<string, { label: string; cls: string }> = {
  moveis_soltos: {
    label: 'Móveis Soltos',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  moveis_planejados: {
    label: 'Móveis Planejados',
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  ambos: {
    label: 'Ambos',
    cls: 'bg-stone-100 text-stone-700 border-stone-200',
  },
}

interface CategoriasProdutoPanelProps {
  categorias: CategoriaProdutoItem[]
  podeGerenciar: boolean
  notifyCatalogoUpdate: (catalogo?: string) => void
}

export default function CategoriasProdutoPanel({
  categorias = [],
  podeGerenciar,
  notifyCatalogoUpdate,
}: CategoriasProdutoPanelProps) {
  const [busca, setBusca] = useState('')
  const [filtroSegmento, setFiltroSegmento] = useState<'todos' | SegmentoPadrao>('todos')
  const [modalOpen, setModalOpen] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState<CategoriaProdutoItem | null>(null)
  const [itemParaExcluir, setItemParaExcluir] = useState<CategoriaProdutoItem | null>(null)
  const [loadingAcaoId, setLoadingAcaoId] = useState<number | null>(null)

  const form = useForm({
    nome: '',
    slug: '',
    segmentoPadrao: 'moveis_soltos' as SegmentoPadrao,
    ordem: 0,
    isActive: true,
  })

  useEffect(() => {
    if (itemEmEdicao) {
      form.setData({
        nome: itemEmEdicao.nome,
        slug: itemEmEdicao.slug,
        segmentoPadrao: (itemEmEdicao.segmentoPadrao as SegmentoPadrao) || 'ambos',
        ordem: itemEmEdicao.ordem || 0,
        isActive: itemEmEdicao.isActive,
      })
      form.clearErrors()
    } else if (modalOpen) {
      const proximaOrdem =
        categorias.length > 0 ? Math.max(...categorias.map((c) => c.ordem)) + 10 : 10
      form.setData({
        nome: '',
        slug: '',
        segmentoPadrao: 'moveis_soltos',
        ordem: proximaOrdem,
        isActive: true,
      })
      form.clearErrors()
    }
  }, [itemEmEdicao, modalOpen])

  const itensFiltrados = useMemo(() => {
    return categorias.filter((c) => {
      if (filtroSegmento !== 'todos' && c.segmentoPadrao !== filtroSegmento) return false
      if (!busca.trim()) return true
      const termo = busca.toLowerCase()
      return c.nome.toLowerCase().includes(termo) || c.slug.toLowerCase().includes(termo)
    })
  }, [categorias, busca, filtroSegmento])

  const totalAtivas = useMemo(() => categorias.filter((c) => c.isActive).length, [categorias])

  const handleNovo = () => {
    setItemEmEdicao(null)
    setModalOpen(true)
  }

  const handleEditar = (item: CategoriaProdutoItem) => {
    setItemEmEdicao(item)
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (itemEmEdicao) {
      form.put(`/configuracoes/categorias-produto/${itemEmEdicao.id}`, {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('categorias_produto')
          setModalOpen(false)
          setItemEmEdicao(null)
        },
      })
    } else {
      form.post('/configuracoes/categorias-produto', {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('categorias_produto')
          form.reset()
          setModalOpen(false)
        },
      })
    }
  }

  const handleToggleStatus = (item: CategoriaProdutoItem) => {
    setLoadingAcaoId(item.id)
    router.patch(
      `/configuracoes/categorias-produto/${item.id}/toggle`,
      {},
      {
        preserveScroll: true,
        onSuccess: () => {
          notifyCatalogoUpdate('categorias_produto')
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
    router.delete(`/configuracoes/categorias-produto/${itemParaExcluir.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        notifyCatalogoUpdate('categorias_produto')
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
              Catálogo de Categorias de Produto (Showroom)
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Classifica os itens procurados pelos clientes no showroom, nos lançamentos de Móveis Soltos e nos descartes rápidos.
            </p>
          </div>
          {podeGerenciar && (
            <button
              type="button"
              onClick={handleNovo}
              className="btn btn-primary btn-sm text-xs gap-1.5 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <Plus size={14} />
              <span>Nova Categoria de Produto</span>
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
                placeholder="Buscar categoria de produto..."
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
                  { value: 'moveis_soltos', label: 'Soltos' },
                  { value: 'moveis_planejados', label: 'Planejados' },
                  { value: 'ambos', label: 'Ambos' },
                ] as const
              ).map((op) => (
                <button
                  key={op.value}
                  type="button"
                  onClick={() => setFiltroSegmento(op.value)}
                  className={clsx(
                    'px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer',
                    filtroSegmento === op.value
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
            <span className="font-semibold text-stone-900">{totalAtivas}</span> ativas de{' '}
            <span className="font-semibold text-stone-900">{categorias.length}</span> cadastradas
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
                <th className="py-2.5 px-3 text-left">Categoria de Produto</th>
                <th className="py-2.5 px-3 text-left">Slug</th>
                <th className="py-2.5 px-3 text-left">Segmento Padrão</th>
                <th className="py-2.5 px-3 text-center w-28">Status</th>
                <th className="py-2.5 px-3 text-right w-28">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {itensFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    <Package className="w-8 h-8 text-stone-300 mx-auto mb-2 opacity-50" />
                    <p className="font-semibold text-stone-600">
                      Nenhuma categoria de produto encontrada
                    </p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {busca || filtroSegmento !== 'todos'
                        ? 'Ajuste os filtros de busca.'
                        : 'Cadastre as categorias procuradas no showroom.'}
                    </p>
                  </td>
                </tr>
              ) : (
                itensFiltrados.map((item) => {
                  const isLoading = loadingAcaoId === item.id
                  const badgeSeg = SEGMENTO_BADGE[item.segmentoPadrao] || SEGMENTO_BADGE.ambos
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
                            badgeSeg.cls
                          )}
                        >
                          {badgeSeg.label}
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
                                title="Editar categoria"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemParaExcluir(item)}
                                className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Excluir categoria"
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
                  {itemEmEdicao ? 'Editar Categoria de Produto' : 'Nova Categoria de Produto'}
                </h3>
                <p className="text-[11px] text-stone-500">
                  Lista editável de produtos procurados no showroom e no CRM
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
                <label className="label">Nome da Categoria *</label>
                <input
                  type="text"
                  required
                  value={form.data.nome}
                  onChange={(e) => form.setData('nome', e.target.value)}
                  placeholder="Ex.: Sofá, Mesa de Jantar, Berço / Infantil, Tapete..."
                  className="input text-xs"
                />
                {form.errors.nome && (
                  <p className="text-[11px] text-rose-600 mt-1">{form.errors.nome}</p>
                )}
              </div>

              <div>
                <label className="label">Segmento Padrão *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {OPCOES_SEGMENTO.map((op) => {
                    const ativo = form.data.segmentoPadrao === op.value
                    return (
                      <button
                        key={op.value}
                        type="button"
                        onClick={() => form.setData('segmentoPadrao', op.value)}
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
                  <span className="text-xs font-medium text-stone-800">Categoria Ativa</span>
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
                        : 'Cadastrar Categoria'}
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
              Deseja remover a categoria <strong>"{itemParaExcluir.nome}"</strong>? Caso já esteja
              vinculada a leads ou atendimentos, recomendamos apenas <strong>desativá-la</strong>.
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
