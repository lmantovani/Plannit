import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'session.simular_perfil': { paramsTuple?: []; params?: {} }
    'crm.index': { paramsTuple?: []; params?: {} }
    'crm.leads.store': { paramsTuple?: []; params?: {} }
    'crm.leads.ficha_cliente': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.novo_projeto': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.update_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.qualificar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.desqualificar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.marcar_perdido': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.registrar_interacao': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.index': { paramsTuple?: []; params?: {} }
    'atendimentos.fila.entrar': { paramsTuple?: []; params?: {} }
    'atendimentos.fila.iniciar': { paramsTuple?: []; params?: {} }
    'atendimentos.fila.concluir': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.reordenar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'briefings.index': { paramsTuple?: []; params?: {} }
    'briefings.store': { paramsTuple?: []; params?: {} }
    'briefings.calcular_score': { paramsTuple?: []; params?: {} }
    'briefings.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'briefings.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'briefings.enviar_para_fila': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.index': { paramsTuple?: []; params?: {} }
    'wip.configurar': { paramsTuple?: []; params?: {} }
    'fila.alocar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.desalocar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.iniciar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.index': { paramsTuple?: []; params?: {} }
    'especificadores.store': { paramsTuple?: []; params?: {} }
    'especificadores.kpis': { paramsTuple?: []; params?: {} }
    'especificadores.metas.index': { paramsTuple?: []; params?: {} }
    'especificadores.metas.update': { paramsTuple?: []; params?: {} }
    'especificadores.metas.me': { paramsTuple?: []; params?: {} }
    'especificadores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.reatribuir_dono': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.historico_dono': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'decisorId': ParamValue} }
    'especificadores.decisores.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'decisorId': ParamValue} }
    'especificadores.concorrentes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.concorrentes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.concorrentes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'concorrenteId': ParamValue} }
    'especificadores.concorrentes.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'concorrenteId': ParamValue} }
    'especificadores.interacoes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.interacoes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.departamentos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.departamentos.store': { paramsTuple?: []; params?: {} }
    'colaboradores.departamentos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.cargos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.cargos.store': { paramsTuple?: []; params?: {} }
    'colaboradores.cargos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.index': { paramsTuple?: []; params?: {} }
    'colaboradores.store': { paramsTuple?: []; params?: {} }
    'colaboradores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.historico_salarial.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.historico_cargo.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.desligar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.documentos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.documentos.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentoId': ParamValue} }
    'clientes.index': { paramsTuple?: []; params?: {} }
    'clientes.store': { paramsTuple?: []; params?: {} }
    'clientes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.aprovar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.novo_projeto_crm': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.prontuario.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.prontuario.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'prontuarioId': ParamValue} }
    'clientes.enderecos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.enderecos.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'enderecoId': ParamValue} }
    'clientes.converter_lead': { paramsTuple: [ParamValue]; params: {'leadId': ParamValue} }
    'projetos.index': { paramsTuple?: []; params?: {} }
    'projetos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.mudar_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.arquivar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.versoes_3d.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.versoes_3d.avaliar': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versaoId': ParamValue} }
    'projetos.versoes_3d.concluir_render': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versaoId': ParamValue} }
    'projetos.fechamento.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.fechamento.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.fechamento.parcelas.pagar': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'parcelaId': ParamValue} }
    'projetos.handoff.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.index': { paramsTuple?: []; params?: {} }
    'agenda.compromissos.store': { paramsTuple?: []; params?: {} }
    'agenda.compromissos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.reagendar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.cancelar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.concluir': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.index': { paramsTuple?: []; params?: {} }
    'configuracoes.ambientes.store': { paramsTuple?: []; params?: {} }
    'configuracoes.ambientes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.ambientes.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.ambientes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.store': { paramsTuple?: []; params?: {} }
    'configuracoes.origens.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.store': { paramsTuple?: []; params?: {} }
    'configuracoes.campanhas.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.store': { paramsTuple?: []; params?: {} }
    'configuracoes.tipos_compromisso.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.store': { paramsTuple?: []; params?: {} }
    'configuracoes.categorias_prontuario.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.store': { paramsTuple?: []; params?: {} }
    'configuracoes.temperaturas_orcamento.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.store': { paramsTuple?: []; params?: {} }
    'configuracoes.motivos_perda.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.store': { paramsTuple?: []; params?: {} }
    'configuracoes.categorias_produto.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.store': { paramsTuple?: []; params?: {} }
    'configuracoes.kanban_quadros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.reorder': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.store': { paramsTuple?: []; params?: {} }
    'configuracoes.kanban_etapas.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.reorder': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.store': { paramsTuple?: []; params?: {} }
    'configuracoes.roteiros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.permissoes.toggle': { paramsTuple?: []; params?: {} }
    'configuracoes.perfis.store': { paramsTuple?: []; params?: {} }
    'configuracoes.perfis.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.perfis.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'session.create': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'crm.index': { paramsTuple?: []; params?: {} }
    'crm.leads.ficha_cliente': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.index': { paramsTuple?: []; params?: {} }
    'briefings.index': { paramsTuple?: []; params?: {} }
    'briefings.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.index': { paramsTuple?: []; params?: {} }
    'especificadores.index': { paramsTuple?: []; params?: {} }
    'especificadores.kpis': { paramsTuple?: []; params?: {} }
    'especificadores.metas.index': { paramsTuple?: []; params?: {} }
    'especificadores.metas.me': { paramsTuple?: []; params?: {} }
    'especificadores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.historico_dono': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.concorrentes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.interacoes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.departamentos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.cargos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.index': { paramsTuple?: []; params?: {} }
    'colaboradores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.index': { paramsTuple?: []; params?: {} }
    'clientes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.index': { paramsTuple?: []; params?: {} }
    'projetos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.fechamento.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.index': { paramsTuple?: []; params?: {} }
    'configuracoes.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'session.create': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'crm.index': { paramsTuple?: []; params?: {} }
    'crm.leads.ficha_cliente': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.index': { paramsTuple?: []; params?: {} }
    'briefings.index': { paramsTuple?: []; params?: {} }
    'briefings.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.index': { paramsTuple?: []; params?: {} }
    'especificadores.index': { paramsTuple?: []; params?: {} }
    'especificadores.kpis': { paramsTuple?: []; params?: {} }
    'especificadores.metas.index': { paramsTuple?: []; params?: {} }
    'especificadores.metas.me': { paramsTuple?: []; params?: {} }
    'especificadores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.historico_dono': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.concorrentes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.interacoes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.departamentos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.cargos.index': { paramsTuple?: []; params?: {} }
    'colaboradores.index': { paramsTuple?: []; params?: {} }
    'colaboradores.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.index': { paramsTuple?: []; params?: {} }
    'clientes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.index': { paramsTuple?: []; params?: {} }
    'projetos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.fechamento.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.index': { paramsTuple?: []; params?: {} }
    'configuracoes.index': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'session.store': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'session.simular_perfil': { paramsTuple?: []; params?: {} }
    'crm.leads.store': { paramsTuple?: []; params?: {} }
    'crm.leads.novo_projeto': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.qualificar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.desqualificar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.marcar_perdido': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crm.leads.registrar_interacao': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.entrar': { paramsTuple?: []; params?: {} }
    'atendimentos.fila.iniciar': { paramsTuple?: []; params?: {} }
    'atendimentos.fila.concluir': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'briefings.store': { paramsTuple?: []; params?: {} }
    'briefings.calcular_score': { paramsTuple?: []; params?: {} }
    'briefings.enviar_para_fila': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'wip.configurar': { paramsTuple?: []; params?: {} }
    'fila.alocar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.desalocar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fila.iniciar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.store': { paramsTuple?: []; params?: {} }
    'especificadores.decisores.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.concorrentes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.interacoes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.departamentos.store': { paramsTuple?: []; params?: {} }
    'colaboradores.cargos.store': { paramsTuple?: []; params?: {} }
    'colaboradores.store': { paramsTuple?: []; params?: {} }
    'colaboradores.historico_salarial.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.historico_cargo.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.desligar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.documentos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.store': { paramsTuple?: []; params?: {} }
    'clientes.aprovar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.novo_projeto_crm': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.prontuario.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.enderecos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.converter_lead': { paramsTuple: [ParamValue]; params: {'leadId': ParamValue} }
    'projetos.mudar_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.arquivar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.versoes_3d.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.versoes_3d.avaliar': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versaoId': ParamValue} }
    'projetos.versoes_3d.concluir_render': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versaoId': ParamValue} }
    'projetos.fechamento.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'projetos.fechamento.parcelas.pagar': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'parcelaId': ParamValue} }
    'projetos.handoff.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.store': { paramsTuple?: []; params?: {} }
    'configuracoes.ambientes.store': { paramsTuple?: []; params?: {} }
    'configuracoes.origens.store': { paramsTuple?: []; params?: {} }
    'configuracoes.campanhas.store': { paramsTuple?: []; params?: {} }
    'configuracoes.tipos_compromisso.store': { paramsTuple?: []; params?: {} }
    'configuracoes.categorias_prontuario.store': { paramsTuple?: []; params?: {} }
    'configuracoes.temperaturas_orcamento.store': { paramsTuple?: []; params?: {} }
    'configuracoes.motivos_perda.store': { paramsTuple?: []; params?: {} }
    'configuracoes.categorias_produto.store': { paramsTuple?: []; params?: {} }
    'configuracoes.kanban_quadros.store': { paramsTuple?: []; params?: {} }
    'configuracoes.kanban_etapas.store': { paramsTuple?: []; params?: {} }
    'configuracoes.roteiros.store': { paramsTuple?: []; params?: {} }
    'configuracoes.perfis.store': { paramsTuple?: []; params?: {} }
  }
  PATCH: {
    'crm.leads.update_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'atendimentos.fila.reordenar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.reatribuir_dono': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'decisorId': ParamValue} }
    'especificadores.concorrentes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'concorrenteId': ParamValue} }
    'colaboradores.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.patch': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.reagendar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.cancelar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.concluir': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.ambientes.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.reorder': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.reorder': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.permissoes.toggle': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'atendimentos.fila.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.decisores.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'decisorId': ParamValue} }
    'especificadores.concorrentes.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'concorrenteId': ParamValue} }
    'colaboradores.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.documentos.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentoId': ParamValue} }
    'clientes.prontuario.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'prontuarioId': ParamValue} }
    'clientes.enderecos.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'enderecoId': ParamValue} }
    'configuracoes.ambientes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.perfis.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'briefings.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'especificadores.metas.update': { paramsTuple?: []; params?: {} }
    'colaboradores.departamentos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.cargos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'colaboradores.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clientes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'agenda.compromissos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.ambientes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.origens.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.campanhas.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.tipos_compromisso.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_prontuario.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.temperaturas_orcamento.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.motivos_perda.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.categorias_produto.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_quadros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.kanban_etapas.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.roteiros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'configuracoes.perfis.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}