import { test } from '@japa/runner'
import User, { PerfilUsuario } from '#models/user'
import TemperaturaOrcamentoCatalogo from '#models/temperatura_orcamento_catalogo'
import MotivoPerdaCatalogo from '#models/motivo_perda_catalogo'
import CategoriaProdutoCatalogo from '#models/categoria_produto_catalogo'

test.group('Configurações — Catálogos Comerciais (Etapa 01)', (group) => {
  const usuariosCriadosIds: number[] = []
  const temperaturasCriadasIds: number[] = []
  const motivosCriadosIds: number[] = []
  const categoriasCriadasIds: number[] = []

  async function criarUsuario(perfil: PerfilUsuario, prefixo: string): Promise<User> {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 100000)}`
    const user = await User.create({
      nome: `${prefixo} ${suffix}`,
      email: `cfg_com_${perfil}_${suffix}@lidermoveis.com.br`,
      password: 'Password123!',
      perfil,
      isActive: true,
      isSuperuser: false,
    })
    usuariosCriadosIds.push(user.id)
    return user
  }

  group.each.teardown(async () => {
    if (temperaturasCriadasIds.length > 0) {
      await TemperaturaOrcamentoCatalogo.query().whereIn('id', temperaturasCriadasIds).delete()
      temperaturasCriadasIds.length = 0
    }
    if (motivosCriadosIds.length > 0) {
      await MotivoPerdaCatalogo.query().whereIn('id', motivosCriadosIds).delete()
      motivosCriadosIds.length = 0
    }
    if (categoriasCriadasIds.length > 0) {
      await CategoriaProdutoCatalogo.query().whereIn('id', categoriasCriadasIds).delete()
      categoriasCriadasIds.length = 0
    }
    if (usuariosCriadosIds.length > 0) {
      await User.query().whereIn('id', usuariosCriadosIds).delete()
      usuariosCriadosIds.length = 0
    }
  })

  test('carrega catálogos padrão semeados e novas origens em GET /configuracoes?format=json', async ({
    client,
    assert,
  }) => {
    const diretoria = await criarUsuario(PerfilUsuario.DIRETORIA, 'Diretoria Cat')

    const res = await client.get('/configuracoes?format=json').loginAs(diretoria)
    res.assertStatus(200)

    const body = res.body()

    // Temperaturas padrão
    const slugsTemp = body.temperaturasOrcamento.map((t: any) => t.slug)
    assert.includeMembers(slugsTemp, ['quente', 'morno', 'frio'])

    const quente = body.temperaturasOrcamento.find((t: any) => t.slug === 'quente')
    assert.equal(quente.probabilidadeFechamentoPct, 80)
    assert.equal(quente.prazoFollowupDias, 3)

    // Motivos de perda padrão
    const slugsMotivos = body.motivosPerda.map((m: any) => m.slug)
    assert.includeMembers(slugsMotivos, [
      'preco',
      'concorrente_soltos',
      'concorrente_planejados',
      'produto_nao_comercializado',
      'apenas_conhecendo',
    ])

    const concSoltos = body.motivosPerda.find((m: any) => m.slug === 'concorrente_soltos')
    assert.isTrue(concSoltos.exigeConcorrente)

    // Categorias de produto padrão
    const slugsCat = body.categoriasProduto.map((c: any) => c.slug)
    assert.includeMembers(slugsCat, ['sofa', 'mesa_jantar', 'berco_infantil'])

    // Origens enriquecidas preservando slugs críticos
    const slugsOrigens = body.origens.map((o: any) => o.slug)
    assert.includeMembers(slugsOrigens, [
      'whatsapp',
      'email',
      'captacao',
      'arquiteto',
      'showroom',
      'outro',
    ])
  })

  test('bloqueia acesso de vendedor (403) nas rotas dos 3 novos catálogos', async ({ client }) => {
    const vendedor = await criarUsuario(PerfilUsuario.VENDEDOR, 'Vendedor Bloq')

    const resTemp = await client
      .post('/configuracoes/temperaturas-orcamento')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Temp Proibida ${Date.now()}`,
        probabilidadeFechamentoPct: 50,
        prazoFollowupDias: 5,
      })
    resTemp.assertStatus(403)

    const resMotivo = await client
      .post('/configuracoes/motivos-perda')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ nome: `Motivo Proibido ${Date.now()}` })
    resMotivo.assertStatus(403)

    const resCat = await client
      .post('/configuracoes/categorias-produto')
      .loginAs(vendedor)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({ nome: `Cat Proibida ${Date.now()}` })
    resCat.assertStatus(403)
  })

  test('CRUD completo, validações e fluxo Inertia de Temperaturas de Orçamento', async ({
    client,
    assert,
  }) => {
    const gerente = await criarUsuario(PerfilUsuario.GERENTE_COMERCIAL, 'Gerente Temp')
    const suffix = Date.now()

    // Validação de limites: probabilidade > 100 e prazo < 1 devem falhar (422)
    const resProbInvalida = await client
      .post('/configuracoes/temperaturas-orcamento')
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Temp Invalida ${suffix}`,
        probabilidadeFechamentoPct: 120,
        prazoFollowupDias: 5,
      })
    resProbInvalida.assertStatus(422)

    const resPrazoInvalido = await client
      .post('/configuracoes/temperaturas-orcamento')
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Temp Prazo Invalido ${suffix}`,
        probabilidadeFechamentoPct: 20,
        prazoFollowupDias: 0,
      })
    resPrazoInvalido.assertStatus(422)

    // 1. Criar (JSON -> 201)
    const nomeCriado = `Muito Frio ${suffix}`
    const createRes = await client
      .post('/configuracoes/temperaturas-orcamento')
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: nomeCriado,
        cor: '#64748B',
        probabilidadeFechamentoPct: 2,
        prazoFollowupDias: 45,
        ordem: 90,
      })
    createRes.assertStatus(201)
    const tempId = createRes.body().id
    temperaturasCriadasIds.push(tempId)
    assert.equal(createRes.body().probabilidadeFechamentoPct, 2)
    assert.equal(createRes.body().prazoFollowupDias, 45)
    assert.isTrue(createRes.body().isActive)

    // 2. Duplicidade de slug/nome -> 400
    const dupRes = await client
      .post('/configuracoes/temperaturas-orcamento')
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: nomeCriado,
        probabilidadeFechamentoPct: 10,
        prazoFollowupDias: 15,
      })
    dupRes.assertStatus(400)

    // 3. Atualizar
    const updateRes = await client
      .put(`/configuracoes/temperaturas-orcamento/${tempId}`)
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Congelado ${suffix}`,
        probabilidadeFechamentoPct: 1,
        prazoFollowupDias: 60,
      })
    updateRes.assertStatus(200)
    assert.equal(updateRes.body().nome, `Congelado ${suffix}`)
    assert.equal(updateRes.body().probabilidadeFechamentoPct, 1)
    assert.equal(updateRes.body().prazoFollowupDias, 60)

    // 4. Toggle ativo/inativo
    const toggleRes = await client
      .patch(`/configuracoes/temperaturas-orcamento/${tempId}/toggle`)
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
    toggleRes.assertStatus(200)
    assert.isFalse(toggleRes.body().isActive)

    // 5. Fluxo padrão redirect + flash (sem Accept: application/json)
    const redirectToggle = await client
      .patch(`/configuracoes/temperaturas-orcamento/${tempId}/toggle`)
      .loginAs(gerente)
      .withCsrfToken()
      .redirects(0)
    redirectToggle.assertStatus(302)
    const recarregada = await TemperaturaOrcamentoCatalogo.findOrFail(tempId)
    assert.isTrue(recarregada.isActive)

    // 6. Excluir
    const delRes = await client
      .delete(`/configuracoes/temperaturas-orcamento/${tempId}`)
      .loginAs(gerente)
      .withCsrfToken()
      .header('accept', 'application/json')
    delRes.assertStatus(200)
    assert.isNull(await TemperaturaOrcamentoCatalogo.find(tempId))
  })

  test('CRUD completo e validações de Motivos de Perda / Descarte', async ({ client, assert }) => {
    const diretoria = await criarUsuario(PerfilUsuario.DIRETORIA, 'Diretoria Motivos')
    const suffix = Date.now()

    // Família inválida -> 422
    const invRes = await client
      .post('/configuracoes/motivos-perda')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Motivo Familia Invalida ${suffix}`,
        familia: 'invalida',
      })
    invRes.assertStatus(422)

    // 1. Criar
    const createRes = await client
      .post('/configuracoes/motivos-perda')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Concorrente Boutique ${suffix}`,
        familia: 'com_orcamento',
        exigeConcorrente: true,
        ordem: 150,
      })
    createRes.assertStatus(201)
    const motivoId = createRes.body().id
    motivosCriadosIds.push(motivoId)
    assert.equal(createRes.body().familia, 'com_orcamento')
    assert.isTrue(createRes.body().exigeConcorrente)

    // 2. Duplicidade -> 400
    const dupRes = await client
      .post('/configuracoes/motivos-perda')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Concorrente Boutique ${suffix}`,
        familia: 'ambos',
      })
    dupRes.assertStatus(400)

    // 3. Atualizar
    const updateRes = await client
      .put(`/configuracoes/motivos-perda/${motivoId}`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        familia: 'sem_orcamento',
        exigeConcorrente: false,
      })
    updateRes.assertStatus(200)
    assert.equal(updateRes.body().familia, 'sem_orcamento')
    assert.isFalse(updateRes.body().exigeConcorrente)

    // 4. Toggle
    const toggleRes = await client
      .patch(`/configuracoes/motivos-perda/${motivoId}/toggle`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
    toggleRes.assertStatus(200)
    assert.isFalse(toggleRes.body().isActive)

    // 5. Excluir
    const delRes = await client
      .delete(`/configuracoes/motivos-perda/${motivoId}`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
    delRes.assertStatus(200)
    assert.isNull(await MotivoPerdaCatalogo.find(motivoId))
  })

  test('CRUD completo e validações de Categorias de Produto', async ({ client, assert }) => {
    const diretoria = await criarUsuario(PerfilUsuario.DIRETORIA, 'Diretoria CatProd')
    const suffix = Date.now()

    // Segmento inválido -> 422
    const invRes = await client
      .post('/configuracoes/categorias-produto')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Cat Seg Invalido ${suffix}`,
        segmentoPadrao: 'outro_invalido',
      })
    invRes.assertStatus(422)

    // 1. Criar
    const createRes = await client
      .post('/configuracoes/categorias-produto')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Tapete Artesanal ${suffix}`,
        segmentoPadrao: 'moveis_soltos',
        ordem: 120,
      })
    createRes.assertStatus(201)
    const catId = createRes.body().id
    categoriasCriadasIds.push(catId)
    assert.equal(createRes.body().segmentoPadrao, 'moveis_soltos')
    assert.isTrue(createRes.body().isActive)

    // 2. Duplicidade -> 400
    const dupRes = await client
      .post('/configuracoes/categorias-produto')
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Tapete Artesanal ${suffix}`,
        segmentoPadrao: 'ambos',
      })
    dupRes.assertStatus(400)

    // 3. Atualizar
    const updateRes = await client
      .put(`/configuracoes/categorias-produto/${catId}`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
      .json({
        nome: `Tapetes & Cortinas ${suffix}`,
        segmentoPadrao: 'ambos',
      })
    updateRes.assertStatus(200)
    assert.equal(updateRes.body().nome, `Tapetes & Cortinas ${suffix}`)
    assert.equal(updateRes.body().segmentoPadrao, 'ambos')

    // 4. Toggle
    const toggleRes = await client
      .patch(`/configuracoes/categorias-produto/${catId}/toggle`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
    toggleRes.assertStatus(200)
    assert.isFalse(toggleRes.body().isActive)

    // 5. Excluir
    const delRes = await client
      .delete(`/configuracoes/categorias-produto/${catId}`)
      .loginAs(diretoria)
      .withCsrfToken()
      .header('accept', 'application/json')
    delRes.assertStatus(200)
    assert.isNull(await CategoriaProdutoCatalogo.find(catId))
  })
})
