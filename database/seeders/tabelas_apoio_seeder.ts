import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'

export default class TabelasApoioSeeder extends BaseSeeder {
  async run() {
    const now = new Date()

    // 1. Ambientes Padrão
    const countAmbientes = await db.from('ambientes_catalogo').count('* as total')
    if (Number(countAmbientes[0]?.total || 0) === 0) {
      const ambientesPadrao = [
        { nome: 'Living', categoria: 'Área Social', ordem: 10, is_active: true, created_at: now, updated_at: now },
        { nome: 'Home Theater', categoria: 'Área Social', ordem: 20, is_active: true, created_at: now, updated_at: now },
        { nome: 'Suíte Master', categoria: 'Área Íntima', ordem: 30, is_active: true, created_at: now, updated_at: now },
        { nome: 'Quarto do Filho', categoria: 'Área Íntima', ordem: 40, is_active: true, created_at: now, updated_at: now },
        { nome: 'Quarto da Filha', categoria: 'Área Íntima', ordem: 50, is_active: true, created_at: now, updated_at: now },
        { nome: 'Quarto de Visita', categoria: 'Área Íntima', ordem: 60, is_active: true, created_at: now, updated_at: now },
        { nome: 'Closet', categoria: 'Área Íntima', ordem: 70, is_active: true, created_at: now, updated_at: now },
        { nome: 'Cozinha', categoria: 'Área Social', ordem: 80, is_active: true, created_at: now, updated_at: now },
        { nome: 'Espaço Gourmet', categoria: 'Área Social', ordem: 90, is_active: true, created_at: now, updated_at: now },
        { nome: 'Varanda', categoria: 'Área Social', ordem: 100, is_active: true, created_at: now, updated_at: now },
        { nome: 'Banheiro', categoria: 'Área Íntima', ordem: 110, is_active: true, created_at: now, updated_at: now },
        { nome: 'Lavabo', categoria: 'Área Social', ordem: 120, is_active: true, created_at: now, updated_at: now },
        { nome: 'Home Office', categoria: 'Área Social', ordem: 130, is_active: true, created_at: now, updated_at: now },
        { nome: 'Área de Serviço', categoria: 'Serviço', ordem: 140, is_active: true, created_at: now, updated_at: now },
      ]
      await db.table('ambientes_catalogo').multiInsert(ambientesPadrao)
    }

    // 2. Origens Padrão (garante cada slug de forma idempotente sem alterar existentes)
    const origensPadrao = [
      { nome: 'Instagram', slug: 'instagram' },
      { nome: 'WhatsApp', slug: 'whatsapp' },
      { nome: 'E-mail', slug: 'email' },
      { nome: 'Captação', slug: 'captacao' },
      { nome: 'Indicação', slug: 'indicacao' },
      { nome: 'Site / Google', slug: 'site_google' },
      { nome: 'Construtora', slug: 'construtora' },
      { nome: 'Showroom', slug: 'showroom' },
      { nome: 'Especificador', slug: 'arquiteto' },
      { nome: 'Outro', slug: 'outro' },
    ]
    for (const orig of origensPadrao) {
      const existe = await db.from('origens_lead_catalogo').where('slug', orig.slug).first()
      if (!existe) {
        await db.table('origens_lead_catalogo').insert({
          nome: orig.nome,
          slug: orig.slug,
          is_active: true,
          created_at: now,
          updated_at: now,
        })
      }
    }

    // 3. Campanhas Padrão
    const countCampanhas = await db.from('campanhas_lead').count('* as total')
    if (Number(countCampanhas[0]?.total || 0) === 0) {
      const dataFim30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      const dataFim60 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)
      const dataFim90 = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000)

      const campanhasPadrao = [
        { nome: 'Campanha Cozinhas & Gourmet', data_inicio: now, data_fim: dataFim60, is_active: true, created_at: now, updated_at: now },
        { nome: 'Parceria Mostra Casa Decor', data_inicio: now, data_fim: dataFim90, is_active: true, created_at: now, updated_at: now },
        { nome: 'Ação Venda Futura / Na Planta', data_inicio: now, data_fim: dataFim30, is_active: true, created_at: now, updated_at: now },
      ]
      await db.table('campanhas_lead').multiInsert(campanhasPadrao)
    }

    // 4. Tipos de Compromisso Padrão (Agenda)
    const countTipos = await db.from('tipos_compromisso_catalogo').count('* as total')
    if (Number(countTipos[0]?.total || 0) === 0) {
      const tiposPadrao = [
        { nome: 'Briefing Técnico', slug: 'briefing_tecnico', cor: '#3B82F6', ordem: 10, is_active: true, created_at: now, updated_at: now },
        { nome: 'Visita e Medição no Local', slug: 'visita_medicao', cor: '#10B981', ordem: 20, is_active: true, created_at: now, updated_at: now },
        { nome: 'Apresentação de Projeto 3D', slug: 'apresentacao_3d', cor: '#8B5CF6', ordem: 30, is_active: true, created_at: now, updated_at: now },
        { nome: 'Visita à Obra', slug: 'visita_obra', cor: '#F59E0B', ordem: 40, is_active: true, created_at: now, updated_at: now },
        { nome: 'Reunião de Alinhamento na Loja', slug: 'reuniao_loja', cor: '#EC4899', ordem: 50, is_active: true, created_at: now, updated_at: now },
        { nome: 'Alinhamento com Especificador / Arquiteto', slug: 'alinhamento_especificador', cor: '#6366F1', ordem: 60, is_active: true, created_at: now, updated_at: now },
        { nome: 'Outro', slug: 'outro', cor: '#6B7280', ordem: 70, is_active: true, created_at: now, updated_at: now },
      ]
      await db.table('tipos_compromisso_catalogo').multiInsert(tiposPadrao)
    }

    // 5. Categorias Padrão do Prontuário do Cliente
    const countProntuario = await db.from('categorias_prontuario_catalogo').count('* as total')
    if (Number(countProntuario[0]?.total || 0) === 0) {
      const categoriasProntuarioPadrao = [
        { nome: 'Pessoal & Hábitos', slug: 'pessoal', cor: '#3B82F6', icone: 'User', ordem: 10, is_active: true, created_at: now, updated_at: now },
        { nome: 'Família & Filhos', slug: 'familia', cor: '#8B5CF6', icone: 'Users', ordem: 20, is_active: true, created_at: now, updated_at: now },
        { nome: 'Pets & Animais', slug: 'pet', cor: '#F59E0B', icone: 'Dog', ordem: 30, is_active: true, created_at: now, updated_at: now },
        { nome: 'Hobbies & Lazer', slug: 'hobby', cor: '#10B981', icone: 'Smile', ordem: 40, is_active: true, created_at: now, updated_at: now },
        { nome: 'Preferências & Estilo', slug: 'preferencia', cor: '#EC4899', icone: 'Heart', ordem: 50, is_active: true, created_at: now, updated_at: now },
        { nome: 'Atendimento & CRM', slug: 'atendimento', cor: '#6B7280', icone: 'MessageSquare', ordem: 60, is_active: true, created_at: now, updated_at: now },
      ]
      await db.table('categorias_prontuario_catalogo').multiInsert(categoriasProntuarioPadrao)
    }

    // 6. Quadros & Etapas Padrão do Kanban (Funil Comercial + Pós-venda)
    const countQuadros = await db.from('kanban_quadros_catalogo').count('* as total')
    if (Number(countQuadros[0]?.total || 0) === 0) {
      const quadrosPadrao = [
        {
          nome: 'Kanban Comercial',
          slug: 'comercial',
          descricao: 'Funil comercial de qualificação, briefing, projeto 3D, apresentação e fechamento',
          cor: '#b45309',
          ordem: 1,
          is_active: true,
          is_sistema: true,
          etapas: [
            { nome: 'Novo Lead', slug: 'novo_lead', cor: '#3b82f6', ordem: 1, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Qualificação', slug: 'qualificando', cor: '#8b5cf6', ordem: 2, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Briefing', slug: 'em_briefing', cor: '#a66a12', ordem: 3, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Fila de Projeto', slug: 'fila_projeto', cor: '#f59e0b', ordem: 4, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Em Projeto', slug: 'em_projeto', cor: '#6366f1', ordem: 5, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Pronto para Renderizar', slug: 'pronto_para_renderizar', cor: '#06b6d4', ordem: 6, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Finalização / Renderizado', slug: 'finalizacao_renderizado', cor: '#0ea5e9', ordem: 7, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Confirmar Apresentação', slug: 'confirmar_apresentacao', cor: '#ec4899', ordem: 8, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Apresentação Agendada', slug: 'apresentacao_agendada', cor: '#d946ef', ordem: 9, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Em Aberto / Em Negociação / Apresentado', slug: 'em_fechamento', cor: '#eab308', ordem: 10, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Stand-by', slug: 'stand_by', cor: '#64748b', ordem: 11, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Alteração / Modificação / Ajuste', slug: 'alteracao_ajuste', cor: '#f97316', ordem: 12, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Fechado / Vendido', slug: 'fechado', cor: '#16a34a', ordem: 13, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'ganho', is_sistema: true },
            { nome: 'Perdido', slug: 'perdido', cor: '#dc2626', ordem: 14, exige_qualificacao: false, exige_motivo_perda: true, tipo_estagio: 'perdido', is_sistema: true },
          ],
        },
        {
          nome: 'Móveis Soltos',
          slug: 'moveis_soltos',
          descricao:
            'Funil comercial ágil para móveis soltos e showroom (sem trava de qualificação de obra, briefing técnico ou 3D)',
          cor: '#d97706',
          ordem: 2,
          is_active: true,
          is_sistema: true,
          etapas: [
            { nome: 'Atendimento Showroom', slug: 'soltos_atendimento', cor: '#3b82f6', ordem: 1, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Seleção / Especificação', slug: 'soltos_especificacao', cor: '#8b5cf6', ordem: 2, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Orçamento Enviado', slug: 'soltos_orcamento', cor: '#f59e0b', ordem: 3, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
            { nome: 'Em Negociação', slug: 'soltos_negociacao', cor: '#eab308', ordem: 4, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Vendido', slug: 'soltos_vendido', cor: '#16a34a', ordem: 5, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'ganho', is_sistema: true },
            { nome: 'Perdido', slug: 'soltos_perdido', cor: '#dc2626', ordem: 6, exige_qualificacao: false, exige_motivo_perda: true, tipo_estagio: 'perdido', is_sistema: true },
          ],
        },
        {
          nome: 'Pós-venda (Conferência)',
          slug: 'pos_venda_conferencia',
          descricao: 'Acompanhamento de caderno comercial, obra, medição técnica, pré-executivo e codificação',
          cor: '#0284c7',
          ordem: 3,
          is_active: true,
          is_sistema: false,
          etapas: [
            { nome: 'Caderno Comercial', slug: 'caderno_comercial', cor: '#0284c7', ordem: 1, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Aguardando Obra', slug: 'aguardando_obra', cor: '#64748b', ordem: 2, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Fila Medição Técnica', slug: 'fila_medicao_tecnica', cor: '#f59e0b', ordem: 3, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Fila Pasta Técnica', slug: 'fila_pasta_tecnica', cor: '#eab308', ordem: 4, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Em Adequação de Obra', slug: 'em_adequacao_obra', cor: '#f97316', ordem: 5, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Medição Técnica', slug: 'medicao_tecnica', cor: '#06b6d4', ordem: 6, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Fila Medição Final', slug: 'fila_medicao_final', cor: '#3b82f6', ordem: 7, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Medição Final', slug: 'medicao_final', cor: '#6366f1', ordem: 8, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Pré-executivo', slug: 'pre_executivo', cor: '#8b5cf6', ordem: 9, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Fila Projeto Executivo', slug: 'fila_projeto_executivo', cor: '#a855f7', ordem: 10, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Adequação', slug: 'adequacao', cor: '#ec4899', ordem: 11, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Auditoria Projeto', slug: 'auditoria_projeto', cor: '#14b8a6', ordem: 12, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Assinatura Executiva', slug: 'assinatura_executiva', cor: '#10b981', ordem: 13, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Em Codificação', slug: 'em_codificacao', cor: '#0ea5e9', ordem: 14, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Postagem', slug: 'postagem', cor: '#16a34a', ordem: 15, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
          ],
        },
        {
          nome: 'Pós-venda - Entrega e Montagem',
          slug: 'pos_venda_entrega_montagem',
          descricao: 'Produção industrial, vistoria, entrega, montagem e relatório final de obra',
          cor: '#059669',
          ordem: 4,
          is_active: true,
          is_sistema: false,
          etapas: [
            { nome: 'Aguardando Produção', slug: 'aguardando_producao', cor: '#f59e0b', ordem: 1, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Pronto pra Indústria', slug: 'pronto_industria', cor: '#0284c7', ordem: 2, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Vistoria para Montagem', slug: 'vistoria_montagem', cor: '#6366f1', ordem: 3, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Entrega Agendada', slug: 'entrega_agendada', cor: '#8b5cf6', ordem: 4, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Em Montagem', slug: 'em_montagem', cor: '#06b6d4', ordem: 5, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Checklist Final', slug: 'checklist_final', cor: '#14b8a6', ordem: 6, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Montagem Finalizada', slug: 'montagem_finalizada', cor: '#10b981', ordem: 7, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Finalizada com Pendência', slug: 'finalizada_com_pendencia', cor: '#f97316', ordem: 8, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Relatório de Obra', slug: 'relatorio_obra', cor: '#16a34a', ordem: 9, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
          ],
        },
        {
          nome: 'Pós-venda - Assistência Técnica',
          slug: 'pos_venda_assistencia_tecnica',
          descricao: 'Acompanhamento de solicitações de Assistência Técnica (AT) e pós-venda concluído',
          cor: '#7c3aed',
          ordem: 5,
          is_active: true,
          is_sistema: false,
          etapas: [
            { nome: 'Aguardando Abertura de AT', slug: 'aguardando_abertura_at', cor: '#f59e0b', ordem: 1, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'AT Aberta', slug: 'at_aberta', cor: '#ef4444', ordem: 2, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Finalizada', slug: 'at_finalizada', cor: '#10b981', ordem: 3, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
            { nome: 'Pós-venda', slug: 'pos_venda_concluido', cor: '#16a34a', ordem: 4, exige_qualificacao: true, exige_motivo_perda: false, tipo_estagio: 'ganho', is_sistema: false },
          ],
        },
      ]

      for (const q of quadrosPadrao) {
        const [insertedQuadro] = await db
          .table('kanban_quadros_catalogo')
          .insert({
            nome: q.nome,
            slug: q.slug,
            descricao: q.descricao,
            cor: q.cor,
            ordem: q.ordem,
            is_active: q.is_active,
            is_sistema: q.is_sistema,
            created_at: now,
            updated_at: now,
          })
          .returning('id')

        const quadroId = typeof insertedQuadro === 'object' ? insertedQuadro.id : insertedQuadro

        for (const e of q.etapas) {
          await db.table('kanban_etapas_catalogo').insert({
            quadro_id: quadroId,
            nome: e.nome,
            slug: e.slug,
            cor: e.cor,
            ordem: e.ordem,
            exige_qualificacao: e.exige_qualificacao,
            exige_motivo_perda: e.exige_motivo_perda,
            tipo_estagio: e.tipo_estagio,
            is_active: true,
            is_sistema: e.is_sistema,
            created_at: now,
            updated_at: now,
          })
        }
      }
    } else {
      // Garante de forma idempotente o quadro "Móveis Soltos" em bancos já populados anteriormente
      let quadroSoltos = await db
        .from('kanban_quadros_catalogo')
        .where('slug', 'moveis_soltos')
        .first()

      if (!quadroSoltos) {
        await db.from('kanban_quadros_catalogo').where('ordem', '>=', 2).increment('ordem', 1)
        const [insertedQuadro] = await db
          .table('kanban_quadros_catalogo')
          .insert({
            nome: 'Móveis Soltos',
            slug: 'moveis_soltos',
            descricao:
              'Funil comercial ágil para móveis soltos e showroom (sem trava de qualificação de obra, briefing técnico ou 3D)',
            cor: '#d97706',
            ordem: 2,
            is_active: true,
            is_sistema: true,
            created_at: now,
            updated_at: now,
          })
          .returning('id')
        const quadroId = typeof insertedQuadro === 'object' ? insertedQuadro.id : insertedQuadro
        quadroSoltos = { id: quadroId }
      }

      const etapasSoltosPadrao = [
        { nome: 'Atendimento Showroom', slug: 'soltos_atendimento', cor: '#3b82f6', ordem: 1, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
        { nome: 'Seleção / Especificação', slug: 'soltos_especificacao', cor: '#8b5cf6', ordem: 2, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
        { nome: 'Orçamento Enviado', slug: 'soltos_orcamento', cor: '#f59e0b', ordem: 3, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: true },
        { nome: 'Em Negociação', slug: 'soltos_negociacao', cor: '#eab308', ordem: 4, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'aberta', is_sistema: false },
        { nome: 'Vendido', slug: 'soltos_vendido', cor: '#16a34a', ordem: 5, exige_qualificacao: false, exige_motivo_perda: false, tipo_estagio: 'ganho', is_sistema: true },
        { nome: 'Perdido', slug: 'soltos_perdido', cor: '#dc2626', ordem: 6, exige_qualificacao: false, exige_motivo_perda: true, tipo_estagio: 'perdido', is_sistema: true },
      ]

      for (const e of etapasSoltosPadrao) {
        const existeEtapa = await db.from('kanban_etapas_catalogo').where('slug', e.slug).first()
        if (!existeEtapa) {
          await db.table('kanban_etapas_catalogo').insert({
            quadro_id: quadroSoltos.id,
            ...e,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      }
    }

    // 7. Temperaturas de Orçamento Padrão
    const temperaturasPadrao = [
      {
        nome: 'Quente',
        slug: 'quente',
        cor: '#DC2626',
        probabilidade_fechamento_pct: 80,
        prazo_followup_dias: 3,
        ordem: 10,
      },
      {
        nome: 'Morno',
        slug: 'morno',
        cor: '#F59E0B',
        probabilidade_fechamento_pct: 30,
        prazo_followup_dias: 10,
        ordem: 20,
      },
      {
        nome: 'Frio',
        slug: 'frio',
        cor: '#3B82F6',
        probabilidade_fechamento_pct: 5,
        prazo_followup_dias: 21,
        ordem: 30,
      },
    ]
    for (const item of temperaturasPadrao) {
      const existe = await db
        .from('temperaturas_orcamento_catalogo')
        .where('slug', item.slug)
        .first()
      if (!existe) {
        await db.table('temperaturas_orcamento_catalogo').insert({
          ...item,
          is_active: true,
          created_at: now,
          updated_at: now,
        })
      }
    }

    // 8. Motivos de Perda / Descarte Padrão
    const motivosPerdaPadrao = [
      { nome: 'Preço', slug: 'preco', familia: 'ambos', exige_concorrente: false, ordem: 10 },
      {
        nome: 'Concorrente (Soltos)',
        slug: 'concorrente_soltos',
        familia: 'com_orcamento',
        exige_concorrente: true,
        ordem: 20,
      },
      {
        nome: 'Concorrente (Planejados)',
        slug: 'concorrente_planejados',
        familia: 'com_orcamento',
        exige_concorrente: true,
        ordem: 30,
      },
      { nome: 'Prazo', slug: 'prazo', familia: 'ambos', exige_concorrente: false, ordem: 40 },
      {
        nome: 'Influência do Arquiteto',
        slug: 'influencia_arquiteto',
        familia: 'com_orcamento',
        exige_concorrente: false,
        ordem: 50,
      },
      {
        nome: 'Condição de Pagamento',
        slug: 'condicao_pagamento',
        familia: 'com_orcamento',
        exige_concorrente: false,
        ordem: 60,
      },
      {
        nome: 'Desistência / Sem retorno',
        slug: 'desistencia_sem_retorno',
        familia: 'ambos',
        exige_concorrente: false,
        ordem: 70,
      },
      {
        nome: 'Produto não comercializado',
        slug: 'produto_nao_comercializado',
        familia: 'sem_orcamento',
        exige_concorrente: false,
        ordem: 80,
      },
      {
        nome: 'Apenas conhecendo a loja',
        slug: 'apenas_conhecendo',
        familia: 'sem_orcamento',
        exige_concorrente: false,
        ordem: 90,
      },
      { nome: 'Outro', slug: 'outro', familia: 'ambos', exige_concorrente: false, ordem: 100 },
    ]
    for (const item of motivosPerdaPadrao) {
      const existe = await db.from('motivos_perda_catalogo').where('slug', item.slug).first()
      if (!existe) {
        await db.table('motivos_perda_catalogo').insert({
          ...item,
          is_active: true,
          created_at: now,
          updated_at: now,
        })
      }
    }

    // 9. Categorias de Produto Padrão (Showroom / Soltos / Planejados)
    const categoriasProdutoPadrao = [
      { nome: 'Sofá', slug: 'sofa', segmento_padrao: 'moveis_soltos', ordem: 10 },
      { nome: 'Mesa de Jantar', slug: 'mesa_jantar', segmento_padrao: 'moveis_soltos', ordem: 20 },
      {
        nome: 'Cadeira / Poltrona',
        slug: 'cadeira_poltrona',
        segmento_padrao: 'moveis_soltos',
        ordem: 30,
      },
      {
        nome: 'Aparador / Buffet',
        slug: 'aparador_buffet',
        segmento_padrao: 'moveis_soltos',
        ordem: 40,
      },
      {
        nome: 'Cama / Cabeceira',
        slug: 'cama_cabeceira',
        segmento_padrao: 'moveis_soltos',
        ordem: 50,
      },
      {
        nome: 'Berço / Infantil',
        slug: 'berco_infantil',
        segmento_padrao: 'moveis_soltos',
        ordem: 60,
      },
      { nome: 'Área Externa', slug: 'area_externa', segmento_padrao: 'moveis_soltos', ordem: 70 },
      {
        nome: 'Decoração / Complementos',
        slug: 'decoracao_complementos',
        segmento_padrao: 'moveis_soltos',
        ordem: 80,
      },
      {
        nome: 'Móveis Planejados (Sob Medida)',
        slug: 'moveis_planejados_sob_medida',
        segmento_padrao: 'moveis_planejados',
        ordem: 90,
      },
      { nome: 'Outro', slug: 'outro', segmento_padrao: 'ambos', ordem: 100 },
    ]
    for (const item of categoriasProdutoPadrao) {
      const existe = await db.from('categorias_produto_catalogo').where('slug', item.slug).first()
      if (!existe) {
        await db.table('categorias_produto_catalogo').insert({
          ...item,
          is_active: true,
          created_at: now,
          updated_at: now,
        })
      }
    }
  }
}
