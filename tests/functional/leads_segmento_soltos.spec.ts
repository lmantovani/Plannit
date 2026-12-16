import { test } from '@japa/runner'
import User, { PerfilUsuario } from '#models/user'
import Lead, { SegmentoLead, StatusFunil } from '#models/lead'
import Cliente from '#models/cliente'
import Arquiteto from '#models/arquiteto'
import CategoriaProdutoCatalogo from '#models/categoria_produto_catalogo'
import OrigemLeadCatalogo from '#models/origem_lead_catalogo'
import KanbanQuadroCatalogo from '#models/kanban_quadro_catalogo'

async function garantirUsuario(email: string, nome: string, perfil: PerfilUsuario) {
  const existente = await User.findBy('email', email)
  if (existente) return existente
  return User.create({
    nome,
    email,
    password: 'Password123!',
    perfil,
    isActive: true,
    isSuperuser: false,
  })
}

test.group('CRM — Etapa 02: Móveis Soltos, Telefone Opcional, Especificador Desacoplado e Múltiplas Oportunidades', (group) => {
  const leadIdsCriados: number[] = []
  const clienteIdsCriados: number[] = []
  const arquitetoIdsCriados: number[] = []
  const categoriaIdsCriadas: number[] = []
  const origemIdsCriadas: number[] = []

  group.each.teardown(async () => {
    if (leadIdsCriados.length) {
      await Lead.query().whereIn('id', leadIdsCriados).delete()
    }
    if (clienteIdsCriados.length) {
      await Cliente.query().whereIn('id', clienteIdsCriados).delete()
    }
    if (arquitetoIdsCriados.length) {
      await Arquiteto.query().whereIn('id', arquitetoIdsCriados).delete()
    }
    if (categoriaIdsCriadas.length) {
      await CategoriaProdutoCatalogo.query().whereIn('id', categoriaIdsCriadas).delete()
    }
    if (origemIdsCriadas.length) {
      await OrigemLeadCatalogo.query().whereIn('id', origemIdsCriadas).delete()
    }
    leadIdsCriados.length = 0
    clienteIdsCriados.length = 0
    arquitetoIdsCriados.length = 0
    categoriaIdsCriadas.length = 0
    origemIdsCriadas.length = 0
  })

  test('quadro Kanban "Móveis Soltos" existe com 6 etapas sem trava de qualificação RN001', async ({
    assert,
  }) => {
    const quadro = await KanbanQuadroCatalogo.query()
      .where('slug', 'moveis_soltos')
      .where('isActive', true)
      .preload('etapas', (q) => q.where('isActive', true).orderBy('ordem', 'asc'))
      .first()

    assert.isNotNull(quadro)
    assert.equal(quadro!.nome, 'Móveis Soltos')
    assert.isAtLeast(quadro!.etapas.length, 6)

    const slugs = quadro!.etapas.map((e) => e.slug)
    assert.includeMembers(slugs, [
      'soltos_atendimento',
      'soltos_especificacao',
      'soltos_orcamento',
      'soltos_negociacao',
      'soltos_vendido',
      'soltos_perdido',
    ])

    for (const etapa of quadro!.etapas) {
      assert.isFalse(
        etapa.exigeQualificacao,
        `Etapa ${etapa.slug} de Móveis Soltos não deve exigir qualificação RN001`
      )
    }

    const etapaPerdido = quadro!.etapas.find((e) => e.slug === 'soltos_perdido')
    assert.isTrue(etapaPerdido!.exigeMotivoPerda)
    assert.equal(etapaPerdido!.tipoEstagio, 'perdido')

    const etapaVendido = quadro!.etapas.find((e) => e.slug === 'soltos_vendido')
    assert.equal(etapaVendido!.tipoEstagio, 'ganho')
  })

  test('cria lead de Móveis Soltos sem telefone, cai em soltos_atendimento e move livremente sem RN001', async ({
    client,
    assert,
  }) => {
    const vendedor = await garantirUsuario(
      'vendedor.soltos.e2@lidermoveis.com.br',
      'Vendedor Soltos E2',
      PerfilUsuario.VENDEDOR
    )
    const categoriaSofa = await CategoriaProdutoCatalogo.query()
      .where('isActive', true)
      .orderBy('ordem', 'asc')
      .firstOrFail()

    const nomeLead = `Lead Soltos Sem Tel ${Date.now()}`

    const res = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: nomeLead,
        telefone: '',
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        origem: 'showroom',
        categoriaProdutoId: categoriaSofa.id,
        produtoBuscado: 'Sofá Retrátil M600 2,90m',
      })

    res.assertStatus(201)
    const leadId = res.body().lead.id
    const clienteId = res.body().lead.clienteId
    leadIdsCriados.push(leadId)
    if (clienteId) clienteIdsCriados.push(clienteId)

    const lead = await Lead.findOrFail(leadId)
    assert.equal(lead.segmento, SegmentoLead.MOVEIS_SOLTOS)
    assert.equal(lead.statusFunil, StatusFunil.SOLTOS_ATENDIMENTO)
    assert.isNull(lead.telefone)
    assert.equal(lead.categoriaProdutoId, categoriaSofa.id)
    assert.equal(lead.produtoBuscado, 'Sofá Retrátil M600 2,90m')
    assert.isFalse(lead.qualificado)

    // Cliente espelho vinculado também não grava telefone fictício
    const cliente = await Cliente.findOrFail(clienteId)
    assert.isNull(cliente.telefone)

    // Move livremente pelas etapas de Móveis Soltos sem passar por qualificação RN001
    for (const etapa of [
      StatusFunil.SOLTOS_ESPECIFICACAO,
      StatusFunil.SOLTOS_ORCAMENTO,
      StatusFunil.SOLTOS_NEGOCIACAO,
      StatusFunil.SOLTOS_VENDIDO,
    ]) {
      const moveRes = await client
        .patch(`/crm/leads/${lead.id}/status`)
        .loginAs(vendedor)
        .withCsrfToken()
        .redirects(0)
        .form({ statusFunil: etapa })

      moveRes.assertStatus(302)
      await lead.refresh()
      assert.equal(lead.statusFunil, etapa)
    }
  })

  test('mantém fluxo de Móveis Planejados em novo_lead com trava RN001 preservada', async ({
    client,
    assert,
  }) => {
    const vendedor = await garantirUsuario(
      'vendedor.soltos.e2@lidermoveis.com.br',
      'Vendedor Soltos E2',
      PerfilUsuario.VENDEDOR
    )

    const nomeLead = `Lead Planejados RN001 ${Date.now()}`
    const res = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: nomeLead,
        segmento: SegmentoLead.MOVEIS_PLANEJADOS,
        origem: 'whatsapp',
        produtoBuscado: 'Cozinha e Área Gourmet sob medida',
      })

    res.assertStatus(201)
    const leadId = res.body().lead.id
    const clienteId = res.body().lead.clienteId
    leadIdsCriados.push(leadId)
    if (clienteId) clienteIdsCriados.push(clienteId)

    const lead = await Lead.findOrFail(leadId)
    assert.equal(lead.segmento, SegmentoLead.MOVEIS_PLANEJADOS)
    assert.equal(lead.statusFunil, StatusFunil.NOVO_LEAD)

    // Tentar avançar para em_briefing sem qualificar deve ser bloqueado pela RN001
    const moveRes = await client
      .patch(`/crm/leads/${lead.id}/status`)
      .loginAs(vendedor)
      .withCsrfToken()
      .redirects(0)
      .form({ statusFunil: StatusFunil.EM_BRIEFING })

    moveRes.assertStatus(302)
    await lead.refresh()
    assert.equal(lead.statusFunil, StatusFunil.NOVO_LEAD)
  })

  test('permite vincular especificador em origem Showroom (desacoplado) e rejeita catálogos inativos', async ({
    client,
    assert,
  }) => {
    const vendedor = await garantirUsuario(
      'vendedor.soltos.e2@lidermoveis.com.br',
      'Vendedor Soltos E2',
      PerfilUsuario.VENDEDOR
    )
    const arquiteta = await Arquiteto.create({
      nome: `Arq. Carolina E2 ${Date.now()}`,
      escritorio: 'Studio E2',
      isActive: true,
    })
    arquitetoIdsCriados.push(arquiteta.id)

    const catInativa = await CategoriaProdutoCatalogo.create({
      nome: `Cat Inativa E2 ${Date.now()}`,
      slug: `cat_inativa_e2_${Date.now()}`,
      segmentoPadrao: 'moveis_soltos',
      ordem: 999,
      isActive: false,
    })
    categoriaIdsCriadas.push(catInativa.id)

    const origemInativa = await OrigemLeadCatalogo.create({
      nome: `Origem Inativa E2 ${Date.now()}`,
      slug: `origem_inativa_e2_${Date.now()}`,
      isActive: false,
    })
    origemIdsCriadas.push(origemInativa.id)

    // 1) Sucesso: origem Showroom + possuiArquiteto true + arquiteto ativo
    const okRes = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Cliente Porta com Arq ${Date.now()}`,
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        origem: 'showroom',
        possuiArquiteto: true,
        arquitetoId: arquiteta.id,
      })

    okRes.assertStatus(201)
    leadIdsCriados.push(okRes.body().lead.id)
    if (okRes.body().lead.clienteId) clienteIdsCriados.push(okRes.body().lead.clienteId)

    const lead = await Lead.findOrFail(okRes.body().lead.id)
    assert.equal(lead.origem, 'showroom')
    assert.isTrue(lead.possuiArquiteto)
    assert.equal(lead.arquitetoId, arquiteta.id)

    // 2) Rejeita categoria de produto inativa (422)
    const badCat = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: 'Lead Categoria Inativa',
        origem: 'showroom',
        categoriaProdutoId: catInativa.id,
      })
    badCat.assertStatus(422)

    // 3) Rejeita origem inativa (422)
    const badOrigem = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: 'Lead Origem Inativa',
        origem: origemInativa.slug,
      })
    badOrigem.assertStatus(422)

    // 4) Rejeita telefone preenchido com menos de 8 caracteres (422)
    const badTel = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: 'Lead Telefone Curto',
        telefone: '1234',
        origem: 'showroom',
      })
    badTel.assertStatus(422)
  })

  test('permite criar 2 oportunidades distintas (Soltos + Planejados) para o mesmo cliente e perder Soltos na etapa soltos_perdido', async ({
    client,
    assert,
  }) => {
    const vendedor = await garantirUsuario(
      'vendedor.soltos.e2@lidermoveis.com.br',
      'Vendedor Soltos E2',
      PerfilUsuario.VENDEDOR
    )

    // 1) Cria primeiro card de Móveis Planejados (ex: Carol e Leo)
    const nomeCliente = `Carol e Leo E2 ${Date.now()}`
    const firstRes = await client
      .post('/crm/leads')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: nomeCliente,
        segmento: SegmentoLead.MOVEIS_PLANEJADOS,
        origem: 'showroom',
        produtoBuscado: 'Cozinha e Living Planejados',
      })

    firstRes.assertStatus(201)
    const leadPlanejadosId = firstRes.body().lead.id
    const clienteId = firstRes.body().lead.clienteId
    leadIdsCriados.push(leadPlanejadosId)
    clienteIdsCriados.push(clienteId)

    // 2) Abre 2ª oportunidade (Móveis Soltos) a partir do card do CRM (/crm/leads/:id/novo-projeto)
    const secondRes = await client
      .post(`/crm/leads/${leadPlanejadosId}/novo-projeto`)
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        produtoBuscado: 'Mesa jantar 180Ø + 6 cadeiras',
      })

    secondRes.assertStatus(201)
    const leadSoltosId = secondRes.body().leadId
    leadIdsCriados.push(leadSoltosId)

    assert.equal(secondRes.body().clienteId, clienteId)
    assert.equal(secondRes.body().segmento, SegmentoLead.MOVEIS_SOLTOS)
    assert.equal(secondRes.body().statusFunil, StatusFunil.SOLTOS_ATENDIMENTO)

    // 3) Abre 3ª oportunidade (Móveis Soltos) direto pela Ficha do Cliente (/clientes/:id/novo-projeto-crm)
    const thirdRes = await client
      .post(`/clientes/${clienteId}/novo-projeto-crm`)
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        segmento: SegmentoLead.MOVEIS_SOLTOS,
        produtoBuscado: 'Poltrona de leitura',
      })

    thirdRes.assertStatus(201)
    const leadFichaSoltosId = thirdRes.body().leadId
    leadIdsCriados.push(leadFichaSoltosId)
    assert.equal(thirdRes.body().clienteId, clienteId)
    assert.equal(thirdRes.body().statusFunil, StatusFunil.SOLTOS_ATENDIMENTO)

    // Verifica ambos os cards vinculados ao mesmo cliente no banco
    const cardsDoCliente = await Lead.query().where('cliente_id', clienteId)
    assert.equal(cardsDoCliente.length, 3)
    assert.isTrue(cardsDoCliente.some((c) => c.segmento === SegmentoLead.MOVEIS_PLANEJADOS))
    assert.isTrue(cardsDoCliente.some((c) => c.segmento === SegmentoLead.MOVEIS_SOLTOS))

    // 4) Marcar card de Móveis Soltos como perdido leva para soltos_perdido
    const perderRes = await client
      .post(`/crm/leads/${leadSoltosId}/perder`)
      .loginAs(vendedor)
      .withCsrfToken()
      .redirects(0)
      .form({
        motivoPerda: 'Prazo de entrega acima da necessidade do cliente',
      })

    perderRes.assertStatus(302)
    const leadSoltos = await Lead.findOrFail(leadSoltosId)
    assert.equal(leadSoltos.statusFunil, StatusFunil.SOLTOS_PERDIDO)

    // 5) Filtro por segmento no GET /crm retorna apenas o segmento pedido + categoriasProdutoCatalogo
    const listRes = await client
      .get('/crm?segmento=moveis_soltos&format=json')
      .loginAs(vendedor)
      .header('accept', 'application/json')

    listRes.assertStatus(200)
    const body = listRes.body()
    assert.isArray(body.categoriasProdutoCatalogo)
    assert.isAbove(body.categoriasProdutoCatalogo.length, 0)
    assert.isTrue(body.leads.every((l: any) => l.segmento === SegmentoLead.MOVEIS_SOLTOS))
    assert.isTrue(body.leads.some((l: any) => l.id === leadSoltosId))
    assert.isFalse(body.leads.some((l: any) => l.id === leadPlanejadosId))
  })
})
