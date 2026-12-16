/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
    simularPerfil: typeof routes['session.simular_perfil']
  }
  dashboard: typeof routes['dashboard']
  crm: {
    index: typeof routes['crm.index']
    leads: {
      store: typeof routes['crm.leads.store']
      fichaCliente: typeof routes['crm.leads.ficha_cliente']
      novoProjeto: typeof routes['crm.leads.novo_projeto']
      updateStatus: typeof routes['crm.leads.update_status']
      qualificar: typeof routes['crm.leads.qualificar']
      desqualificar: typeof routes['crm.leads.desqualificar']
      marcarPerdido: typeof routes['crm.leads.marcar_perdido']
      registrarInteracao: typeof routes['crm.leads.registrar_interacao']
    }
  }
  atendimentos: {
    fila: {
      index: typeof routes['atendimentos.fila.index']
      entrar: typeof routes['atendimentos.fila.entrar']
      iniciar: typeof routes['atendimentos.fila.iniciar']
      concluir: typeof routes['atendimentos.fila.concluir']
      status: typeof routes['atendimentos.fila.status']
      reordenar: typeof routes['atendimentos.fila.reordenar']
      destroy: typeof routes['atendimentos.fila.destroy']
    }
  }
  briefings: {
    index: typeof routes['briefings.index']
    store: typeof routes['briefings.store']
    calcularScore: typeof routes['briefings.calcular_score']
    edit: typeof routes['briefings.edit']
    update: typeof routes['briefings.update']
    enviarParaFila: typeof routes['briefings.enviar_para_fila']
  }
  fila: {
    index: typeof routes['fila.index']
    alocar: typeof routes['fila.alocar']
    desalocar: typeof routes['fila.desalocar']
    iniciar: typeof routes['fila.iniciar']
  }
  wip: {
    configurar: typeof routes['wip.configurar']
  }
  especificadores: {
    index: typeof routes['especificadores.index']
    store: typeof routes['especificadores.store']
    kpis: typeof routes['especificadores.kpis']
    metas: {
      index: typeof routes['especificadores.metas.index']
      update: typeof routes['especificadores.metas.update']
      me: typeof routes['especificadores.metas.me']
    }
    show: typeof routes['especificadores.show']
    update: typeof routes['especificadores.update']
    destroy: typeof routes['especificadores.destroy']
    reatribuirDono: typeof routes['especificadores.reatribuir_dono']
    historicoDono: typeof routes['especificadores.historico_dono']
    score: typeof routes['especificadores.score']
    decisores: {
      index: typeof routes['especificadores.decisores.index']
      store: typeof routes['especificadores.decisores.store']
      update: typeof routes['especificadores.decisores.update']
      destroy: typeof routes['especificadores.decisores.destroy']
    }
    concorrentes: {
      index: typeof routes['especificadores.concorrentes.index']
      store: typeof routes['especificadores.concorrentes.store']
      update: typeof routes['especificadores.concorrentes.update']
      destroy: typeof routes['especificadores.concorrentes.destroy']
    }
    interacoes: {
      index: typeof routes['especificadores.interacoes.index']
      store: typeof routes['especificadores.interacoes.store']
    }
  }
  colaboradores: {
    departamentos: {
      index: typeof routes['colaboradores.departamentos.index']
      store: typeof routes['colaboradores.departamentos.store']
      update: typeof routes['colaboradores.departamentos.update']
    }
    cargos: {
      index: typeof routes['colaboradores.cargos.index']
      store: typeof routes['colaboradores.cargos.store']
      update: typeof routes['colaboradores.cargos.update']
    }
    index: typeof routes['colaboradores.index']
    store: typeof routes['colaboradores.store']
    show: typeof routes['colaboradores.show']
    update: typeof routes['colaboradores.update']
    patch: typeof routes['colaboradores.patch']
    destroy: typeof routes['colaboradores.destroy']
    historicoSalarial: {
      store: typeof routes['colaboradores.historico_salarial.store']
    }
    historicoCargo: {
      store: typeof routes['colaboradores.historico_cargo.store']
    }
    desligar: typeof routes['colaboradores.desligar']
    documentos: {
      store: typeof routes['colaboradores.documentos.store']
      destroy: typeof routes['colaboradores.documentos.destroy']
    }
  }
  clientes: {
    index: typeof routes['clientes.index']
    store: typeof routes['clientes.store']
    show: typeof routes['clientes.show']
    update: typeof routes['clientes.update']
    patch: typeof routes['clientes.patch']
    aprovar: typeof routes['clientes.aprovar']
    novoProjetoCrm: typeof routes['clientes.novo_projeto_crm']
    prontuario: {
      store: typeof routes['clientes.prontuario.store']
      destroy: typeof routes['clientes.prontuario.destroy']
    }
    enderecos: {
      store: typeof routes['clientes.enderecos.store']
      destroy: typeof routes['clientes.enderecos.destroy']
    }
    converterLead: typeof routes['clientes.converter_lead']
  }
  projetos: {
    index: typeof routes['projetos.index']
    show: typeof routes['projetos.show']
    mudarStatus: typeof routes['projetos.mudar_status']
    arquivar: typeof routes['projetos.arquivar']
    versoes3D: {
      store: typeof routes['projetos.versoes_3d.store']
      avaliar: typeof routes['projetos.versoes_3d.avaliar']
      concluirRender: typeof routes['projetos.versoes_3d.concluir_render']
    }
    fechamento: {
      show: typeof routes['projetos.fechamento.show']
      store: typeof routes['projetos.fechamento.store']
      parcelas: {
        pagar: typeof routes['projetos.fechamento.parcelas.pagar']
      }
    }
    handoff: {
      store: typeof routes['projetos.handoff.store']
    }
  }
  agenda: {
    index: typeof routes['agenda.index']
    compromissos: {
      store: typeof routes['agenda.compromissos.store']
      update: typeof routes['agenda.compromissos.update']
      patch: typeof routes['agenda.compromissos.patch']
      reagendar: typeof routes['agenda.compromissos.reagendar']
      cancelar: typeof routes['agenda.compromissos.cancelar']
      concluir: typeof routes['agenda.compromissos.concluir']
    }
  }
  configuracoes: {
    index: typeof routes['configuracoes.index']
    ambientes: {
      store: typeof routes['configuracoes.ambientes.store']
      update: typeof routes['configuracoes.ambientes.update']
      toggle: typeof routes['configuracoes.ambientes.toggle']
      destroy: typeof routes['configuracoes.ambientes.destroy']
    }
    origens: {
      store: typeof routes['configuracoes.origens.store']
      update: typeof routes['configuracoes.origens.update']
      toggle: typeof routes['configuracoes.origens.toggle']
      destroy: typeof routes['configuracoes.origens.destroy']
    }
    campanhas: {
      store: typeof routes['configuracoes.campanhas.store']
      update: typeof routes['configuracoes.campanhas.update']
      toggle: typeof routes['configuracoes.campanhas.toggle']
      destroy: typeof routes['configuracoes.campanhas.destroy']
    }
    tiposCompromisso: {
      store: typeof routes['configuracoes.tipos_compromisso.store']
      update: typeof routes['configuracoes.tipos_compromisso.update']
      toggle: typeof routes['configuracoes.tipos_compromisso.toggle']
      destroy: typeof routes['configuracoes.tipos_compromisso.destroy']
    }
    categoriasProntuario: {
      store: typeof routes['configuracoes.categorias_prontuario.store']
      update: typeof routes['configuracoes.categorias_prontuario.update']
      toggle: typeof routes['configuracoes.categorias_prontuario.toggle']
      destroy: typeof routes['configuracoes.categorias_prontuario.destroy']
    }
    temperaturasOrcamento: {
      store: typeof routes['configuracoes.temperaturas_orcamento.store']
      update: typeof routes['configuracoes.temperaturas_orcamento.update']
      toggle: typeof routes['configuracoes.temperaturas_orcamento.toggle']
      destroy: typeof routes['configuracoes.temperaturas_orcamento.destroy']
    }
    motivosPerda: {
      store: typeof routes['configuracoes.motivos_perda.store']
      update: typeof routes['configuracoes.motivos_perda.update']
      toggle: typeof routes['configuracoes.motivos_perda.toggle']
      destroy: typeof routes['configuracoes.motivos_perda.destroy']
    }
    categoriasProduto: {
      store: typeof routes['configuracoes.categorias_produto.store']
      update: typeof routes['configuracoes.categorias_produto.update']
      toggle: typeof routes['configuracoes.categorias_produto.toggle']
      destroy: typeof routes['configuracoes.categorias_produto.destroy']
    }
    kanbanQuadros: {
      store: typeof routes['configuracoes.kanban_quadros.store']
      update: typeof routes['configuracoes.kanban_quadros.update']
      toggle: typeof routes['configuracoes.kanban_quadros.toggle']
      reorder: typeof routes['configuracoes.kanban_quadros.reorder']
      destroy: typeof routes['configuracoes.kanban_quadros.destroy']
    }
    kanbanEtapas: {
      store: typeof routes['configuracoes.kanban_etapas.store']
      update: typeof routes['configuracoes.kanban_etapas.update']
      toggle: typeof routes['configuracoes.kanban_etapas.toggle']
      reorder: typeof routes['configuracoes.kanban_etapas.reorder']
      destroy: typeof routes['configuracoes.kanban_etapas.destroy']
    }
    roteiros: {
      store: typeof routes['configuracoes.roteiros.store']
      update: typeof routes['configuracoes.roteiros.update']
      toggle: typeof routes['configuracoes.roteiros.toggle']
      destroy: typeof routes['configuracoes.roteiros.destroy']
    }
    permissoes: {
      toggle: typeof routes['configuracoes.permissoes.toggle']
    }
    perfis: {
      store: typeof routes['configuracoes.perfis.store']
      update: typeof routes['configuracoes.perfis.update']
      destroy: typeof routes['configuracoes.perfis.destroy']
    }
  }
}
