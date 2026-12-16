import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import User, { PerfilUsuario } from '#models/user'
import Lead, { SegmentoLead, StatusFunil } from '#models/lead'
import Cliente from '#models/cliente'
import Arquiteto from '#models/arquiteto'
import CategoriaProdutoCatalogo from '#models/categoria_produto_catalogo'
import MotivoPerdaCatalogo from '#models/motivo_perda_catalogo'
import AtendimentoFilaVendedor from '#models/atendimento_fila_vendedor'
import AtendimentoRegistro, { TipoAtendimentoPorta } from '#models/atendimento_registro'
import AtendimentoHistoricoEvento, { TipoEventoFila } from '#models/atendimento_historico_evento'

function getDataHojeLoja(): string {
  return DateTime.now().setZone('America/Sao_Paulo').toISODate()!
}

test.group('Etapa 03 — Descarte Rápido de Showroom, Integração Fila → CRM e Pendência Pós-Atendimento', (group) => {
  const usuariosIds: number[] = []
  const leadsIds: number[] = []
  const clientesIds: number[] = []
  const arquitetosIds: number[] = []
  const motivosIds: number[] = []

  async function criarUsuario(perfil: PerfilUsuario, prefixo: string): Promise<User> {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 100000)}`
    const user = await User.create({
      nome: `${prefixo} ${suffix}`,
      email: `e3_${perfil}_${suffix}@lidermoveis.com.br`,
      password: 'Password123!',
      perfil,
      isActive: true,
      isSuperuser: false,
    })
    usuariosIds.push(user.id)
    return user
  }

  group.each.teardown(async () => {
    if (leadsIds.length) {
      await Lead.query().whereIn('id', leadsIds).delete()
      leadsIds.length = 0
    }
    if (clientesIds.length) {
      await Cliente.query().whereIn('id', clientesIds).delete()
      clientesIds.length = 0
    }
    if (arquitetosIds.length) {
      await Arquiteto.query().whereIn('id', arquitetosIds).delete()
      arquitetosIds.length = 0
    }
    if (motivosIds.length) {
      await MotivoPerdaCatalogo.query().whereIn('id', motivosIds).delete()
      motivosIds.length = 0
    }
    if (usuariosIds.length) {
      await AtendimentoHistoricoEvento.query().whereIn('vendedor_id', usuariosIds).delete()
      await AtendimentoRegistro.query().whereIn('vendedor_id', usuariosIds).delete()
      await AtendimentoFilaVendedor.query().whereIn('vendedor_id', usuariosIds).delete()
      await User.query().whereIn('id', usuariosIds).delete()
      usuariosIds.length = 0

      const remanescentes = await AtendimentoFilaVendedor.query()
        .where('data', getDataHojeLoja())
        .orderBy('posicao', 'asc')
      for (let i = 0; i < remanescentes.length; i++) {
        if (remanescentes[i].posicao !== i + 1) {
          remanescentes[i].posicao = i + 1
          await remanescentes[i].save()
        }
      }
    }
  })

  test('cria descarte rápido de showroom no CRM sem nome/telefone exigindo motivo ativo e sem poluir clientes', async ({
    client,
    assert,
  }) => {
    const vendedor = await criarUsuario(PerfilUsuario.VENDEDOR, 'Vendedor Descarte CRM')
    const motivoAtivo = await MotivoPerdaCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()
    const categoria = await CategoriaProdutoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()

    const motivoInativo = await MotivoPerdaCatalogo.create({
      nome: `Motivo Inativo E3 ${Date.now()}`,
      slug: `motivo_inativo_e3_${Date.now()}`,
      familia: 'sem_orcamento',
      exigeConcorrente: false,
      ordem: 999,
      isActive: false,
    })
    motivosIds.push(motivoInativo.id)

    // 1. Sem motivoPerdaId -> 422
    const resSemMotivo = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        descarteShowroom: true,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        produtoBuscado: 'Berço infantil',
      })
    resSemMotivo.assertStatus(422)

    // 2. Motivo inativo -> 422
    const resInativo = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        descarteShowroom: true,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        motivoPerdaId: motivoInativo.id,
      })
    resInativo.assertStatus(422)

    // 3. Lead normal (descarteShowroom: false) sem nome -> 422
    const resSemNome = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        descarteShowroom: false,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        origem: 'showroom',
      })
    resSemNome.assertStatus(422)

    // 4. Descarte rápido válido sem nome e sem telefone -> 201
    const resOk = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        descarteShowroom: true,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        motivoPerdaId: motivoAtivo.id,
        categoriaProdutoId: categoria.id,
        produtoBuscado: 'Berço montessoriano',
        observacao: 'Visitante procurava linha bebê não comercializada.',
      })

    resOk.assertStatus(201)
    const leadId = resOk.body().lead.id
    leadsIds.push(leadId)

    const lead = await Lead.findOrFail(leadId)
    assert.isTrue(lead.descarteShowroom)
    assert.equal(lead.statusFunil, StatusFunil.SOLTOS_PERDIDO)
    assert.equal(lead.motivoPerdaId, motivoAtivo.id)
    assert.equal(lead.motivoPerda, motivoAtivo.nome)
    assert.isNotNull(lead.dataFechamentoPerda)
    assert.isNull(lead.telefone)
    assert.isNull(lead.clienteId, 'Descarte rápido anônimo não deve poluir a tabela clientes')
    assert.include(lead.nome, 'Visitante Showroom')

    // 5. GET /crm?format=json expõe motivosPerdaCatalogo e contabiliza descartesShowroom
    const resCrm = await client.get('/crm?format=json').loginAs(vendedor)
    resCrm.assertStatus(200)
    assert.isAbove(resCrm.body().motivosPerdaCatalogo.length, 0)
    assert.isAtLeast(resCrm.body().estatisticas.descartesShowroom, 1)
  })

  test('concluir atendimento na Fila exige motivo ativo em nao_evoluiu e integra lead de Móveis Soltos no quadro correto', async ({
    client,
    assert,
  }) => {
    const recepcao = await criarUsuario(PerfilUsuario.RECEPCAO, 'Recepcao E3')
    const vendedor = await criarUsuario(PerfilUsuario.VENDEDOR, 'Vendedor E3')
    const arquiteta = await Arquiteto.create({
      nome: `Arq. Fila E3 ${Date.now()}`,
      escritorio: 'Studio Fila E3',
      isActive: true,
    })
    arquitetosIds.push(arquiteta.id)

    const categoria = await CategoriaProdutoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()
    const motivoAtivo = await MotivoPerdaCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()

    const rEntrar = await client
      .post('/atendimentos/fila/entrar')
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ vendedorId: vendedor.id })
    const itemId = rEntrar.body().item.id

    await client
      .patch(`/atendimentos/fila/${itemId}/reordenar`)
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ direcao: 'top' })

    // Caso A: nao_evoluiu exige motivoPerdaId
    const resIni1 = await client
      .post('/atendimentos/fila/iniciar-atendimento')
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        vendedorId: vendedor.id,
        tipoAtendimento: TipoAtendimentoPorta.PORTA_NOVO,
        clienteNome: `Visitante Sem Interesse ${Date.now()}`,
      })
    resIni1.assertStatus(201)
    const reg1Id = resIni1.body().registro.id
    if (resIni1.body().registro.clienteId) clientesIds.push(resIni1.body().registro.clienteId)

    const resSemMotivo = await client
      .post(`/atendimentos/fila/atendimentos/${reg1Id}/concluir`)
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'nao_evoluiu',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
      })
    resSemMotivo.assertStatus(422)

    const resDescarteOk = await client
      .post(`/atendimentos/fila/atendimentos/${reg1Id}/concluir`)
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'nao_evoluiu',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        categoriaProdutoId: categoria.id,
        produtoBuscado: 'Cadeira infantil',
        motivoPerdaId: motivoAtivo.id,
      })
    resDescarteOk.assertStatus(200)

    const reg1Db = await AtendimentoRegistro.findOrFail(reg1Id)
    assert.equal(reg1Db.segmento, SegmentoLead.MOVEIS_SOLTOS)
    assert.equal(reg1Db.motivoPerdaId, motivoAtivo.id)
    assert.equal(reg1Db.categoriaProdutoId, categoria.id)
    assert.equal(reg1Db.produtoBuscado, 'Cadeira infantil')
    assert.isFalse(reg1Db.cadastroPendenteVendedor)

    // Caso B: criar lead de Móveis Soltos a partir da Fila cai em soltos_atendimento com produto e arquiteto
    await client
      .patch(`/atendimentos/fila/${itemId}/reordenar`)
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ direcao: 'top' })

    const resIni2 = await client
      .post('/atendimentos/fila/iniciar-atendimento')
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        vendedorId: vendedor.id,
        tipoAtendimento: TipoAtendimentoPorta.INDICACAO_ESPECIFICADOR,
        clienteNome: `Cliente Soltos Fila ${Date.now()}`,
        arquitetoId: arquiteta.id,
      })
    resIni2.assertStatus(201)
    const reg2Id = resIni2.body().registro.id
    if (resIni2.body().registro.clienteId) clientesIds.push(resIni2.body().registro.clienteId)

    const resSoltosOk = await client
      .post(`/atendimentos/fila/atendimentos/${reg2Id}/concluir`)
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'gerou_lead',
        criarLeadNoCrm: true,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        categoriaProdutoId: categoria.id,
        produtoBuscado: 'Sofá Retrátil 3,10m',
      })
    resSoltosOk.assertStatus(200)
    assert.equal(resSoltosOk.body().leadCriado.segmento, SegmentoLead.MOVEIS_SOLTOS)
    assert.equal(resSoltosOk.body().leadCriado.statusFunil, StatusFunil.SOLTOS_ATENDIMENTO)

    const leadCriado = await Lead.findOrFail(resSoltosOk.body().leadCriado.id)
    leadsIds.push(leadCriado.id)
    assert.equal(leadCriado.categoriaProdutoId, categoria.id)
    assert.equal(leadCriado.produtoBuscado, 'Sofá Retrátil 3,10m')
    assert.equal(leadCriado.arquitetoId, arquiteta.id)
    assert.isTrue(leadCriado.possuiArquiteto)
    assert.isNull(leadCriado.telefone)
  })

  test('encerramento rápido por terceiro gera pendência para o vendedor completar depois (Reunião 26/11)', async ({
    client,
    assert,
  }) => {
    const recepcao = await criarUsuario(PerfilUsuario.RECEPCAO, 'Recepcao Pendencia')
    const vendedor1 = await criarUsuario(PerfilUsuario.VENDEDOR, 'Vendedor Pendencia 1')
    const vendedor2 = await criarUsuario(PerfilUsuario.VENDEDOR, 'Vendedor Pendencia 2')
    const categoria = await CategoriaProdutoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()

    const rEntrar = await client
      .post('/atendimentos/fila/entrar')
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ vendedorId: vendedor1.id })
    const itemId = rEntrar.body().item.id

    await client
      .patch(`/atendimentos/fila/${itemId}/reordenar`)
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ direcao: 'top' })

    const resIni = await client
      .post('/atendimentos/fila/iniciar-atendimento')
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        vendedorId: vendedor1.id,
        tipoAtendimento: TipoAtendimentoPorta.PORTA_NOVO,
        clienteNome: `Cliente Pendencia ${Date.now()}`,
      })
    resIni.assertStatus(201)
    const regId = resIni.body().registro.id
    if (resIni.body().registro.clienteId) clientesIds.push(resIni.body().registro.clienteId)

    // 1. O próprio vendedor não pode gerar pendência para si mesmo -> 400
    const resSelfPend = await client
      .post(`/atendimentos/fila/atendimentos/${regId}/concluir`)
      .loginAs(vendedor1)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ gerarPendenciaVendedor: true })
    resSelfPend.assertStatus(400)
    assert.equal(resSelfPend.body().code, 'RN_PENDENCIA_APENAS_TERCEIRO')

    // 2. Recepção encerra rápido gerando pendência para vendedor1 -> 200
    const resTerceiro = await client
      .post(`/atendimentos/fila/atendimentos/${regId}/concluir`)
      .loginAs(recepcao)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        gerarPendenciaVendedor: true,
        observacao: 'Encerrado pela recepção para liberar a fila.',
      })
    resTerceiro.assertStatus(200)

    const regPendente = await AtendimentoRegistro.findOrFail(regId)
    assert.isTrue(regPendente.cadastroPendenteVendedor)
    assert.isNull(regPendente.desfecho)

    // 3. Aparece nas pendências da Fila e do CRM para vendedor1, mas NÃO para vendedor2
    const resFilaV1 = await client.get('/atendimentos/fila?format=json').loginAs(vendedor1)
    assert.isTrue(resFilaV1.body().pendenciasCadastro.some((p: any) => p.id === regId))

    const resCrmV1 = await client.get('/crm?format=json').loginAs(vendedor1)
    assert.isTrue(resCrmV1.body().pendenciasPosAtendimento.some((p: any) => p.id === regId))

    const resFilaV2 = await client.get('/atendimentos/fila?format=json').loginAs(vendedor2)
    assert.isFalse(resFilaV2.body().pendenciasCadastro.some((p: any) => p.id === regId))

    // 4. Vendedor 2 não pode resolver a pendência de Vendedor 1 -> 403
    const resForbidden = await client
      .post(`/atendimentos/fila/${regId}/completar-cadastro`)
      .loginAs(vendedor2)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'gerou_lead',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        criarLeadNoCrm: true,
      })
    resForbidden.assertStatus(403)
    assert.equal(resForbidden.body().code, 'FORBIDDEN_COMPLETAR_CADASTRO')

    // 5. Vendedor 1 completa o cadastro criando lead em Móveis Soltos -> 200
    const resCompletar = await client
      .post(`/atendimentos/fila/${regId}/completar-cadastro`)
      .loginAs(vendedor1)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'gerou_lead',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        categoriaProdutoId: categoria.id,
        produtoBuscado: 'Mesa de Jantar 2,20m',
        criarLeadNoCrm: true,
      })
    resCompletar.assertStatus(200)
    assert.equal(resCompletar.body().leadCriado.segmento, SegmentoLead.MOVEIS_SOLTOS)
    assert.equal(resCompletar.body().leadCriado.statusFunil, StatusFunil.SOLTOS_ATENDIMENTO)
    leadsIds.push(resCompletar.body().leadCriado.id)

    const regResolvido = await AtendimentoRegistro.findOrFail(regId)
    assert.isFalse(regResolvido.cadastroPendenteVendedor)
    assert.isNotNull(regResolvido.pendenciaResolvidaEm)
    assert.equal(regResolvido.pendenciaResolvidaPorId, vendedor1.id)
    assert.equal(regResolvido.leadId, resCompletar.body().leadCriado.id)

    const eventoResolvido = await AtendimentoHistoricoEvento.query()
      .where('atendimento_registro_id', regId)
      .where('tipo_evento', TipoEventoFila.PENDENCIA_CADASTRO_RESOLVIDA)
      .first()
    assert.isNotNull(eventoResolvido)

    // 6. Tentar resolver novamente -> 400 RN_PENDENCIA_JA_RESOLVIDA
    const resRepetido = await client
      .post(`/atendimentos/fila/${regId}/completar-cadastro`)
      .loginAs(vendedor1)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        desfecho: 'outro',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
      })
    resRepetido.assertStatus(400)
    assert.equal(resRepetido.body().code, 'RN_PENDENCIA_JA_RESOLVIDA')
  })
})
