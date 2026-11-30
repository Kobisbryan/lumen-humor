/**
 * Lúmen Humor — Banco Clínico Estruturado com 2.060 Perguntas Únicas
 *
 * Camada 1 (CORE_QUESTIONS): 140 itens clínicos artesanais de alta precisão
 *   - Escalas validadas integradas: PHQ-9 (9), GAD-7 (7), MDQ (15)
 *   - Protocolo de Segurança & C-SSRS / Red Flags (11)
 *   - Critérios nucleares DSM-5-TR / CID-11, curso longitudinal, especificadores
 *     e diferenciais críticos (98)
 *
 * Camada 2 (DOMAIN_EXPANSION): 12 domínios semiológicos × 16 manifestações × 10 lentes
 *   contextuais verificadas gramatical e clinicamente = 1.920 perguntas únicas
 *
 * Total determinístico: 2.060 perguntas únicas (IDs Q0001 a Q2060).
 */

/**
 * Helper para criar item core de forma limpa e consistente.
 */
function core(
  id,
  domain,
  text,
  scale,
  weights,
  meta = {}
) {
  return {
    id,
    layer: 'core',
    domain,
    text,
    scale,
    weights,
    phase: meta.phase ?? 2, // 1 = triagem universal, 2 = discriminação/critério, 3 = aprofundamento
    discrimination: meta.discrimination ?? 1.25,
    criterion: meta.criterion ?? null,
    instrument: meta.instrument ?? null,
    safetyTrigger: meta.safetyTrigger ?? null, // 'moderate' | 'high' | 'psychosis' | 'delirium' | 'somatic'
    flags: meta.flags ?? [], // tags semânticas usadas pelas regras hierárquicas DSM/CID
    temporalWindow: meta.temporalWindow ?? 'Recente / Geral',
    stemId: id,
    lensId: 'core'
  };
}

export const CORE_QUESTIONS = [
  /* =====================================================================
     1. PHQ-9 COMPLETO (Últimas 2 semanas — escala 0 a 3)
     ===================================================================== */
  core('Q0001', 'anedonia',
    'Nas últimas 2 semanas, com que frequência você teve pouco interesse ou pouco prazer em fazer as coisas?',
    'phq4',
    { tdm: 1.5, distimia: 0.9, tb2: 0.55, misto_da: 0.65, burnout: 0.4 },
    { phase: 1, discrimination: 1.6, criterion: 'DSM-5-TR TDM Critério A2 (Anedonia)', instrument: { name: 'PHQ-9', item: 1 }, flags: ['dep_core_anhedonia'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0002', 'depressao',
    'Nas últimas 2 semanas, com que frequência você se sentiu para baixo, deprimido(a) ou sem perspectiva?',
    'phq4',
    { tdm: 1.55, distimia: 1.0, tb2: 0.55, misto_da: 0.7, luto_adaptacao: 0.35 },
    { phase: 1, discrimination: 1.65, criterion: 'DSM-5-TR TDM Critério A1 (Humor deprimido)', instrument: { name: 'PHQ-9', item: 2 }, flags: ['dep_core_mood'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0003', 'sono_energia',
    'Nas últimas 2 semanas, com que frequência teve dificuldade para pegar no sono, manter o sono ou dormiu demais?',
    'phq4',
    { tdm: 0.9, distimia: 0.65, tag: 0.6, misto_da: 0.55, tb2: 0.45 },
    { phase: 1, discrimination: 1.2, criterion: 'DSM-5-TR TDM Critério A4 (Sono)', instrument: { name: 'PHQ-9', item: 3 }, flags: ['dep_symptom_sleep'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0004', 'sono_energia',
    'Nas últimas 2 semanas, com que frequência você se sentiu cansado(a) ou com pouca energia?',
    'phq4',
    { tdm: 1.0, distimia: 0.85, burnout: 0.75, misto_da: 0.55, sazonal_periparto: 0.4 },
    { phase: 1, discrimination: 1.2, criterion: 'DSM-5-TR TDM Critério A6 (Fadiga)', instrument: { name: 'PHQ-9', item: 4 }, flags: ['dep_symptom_fatigue'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0005', 'sono_energia',
    'Nas últimas 2 semanas, com que frequência você teve falta de apetite ou comeu demais?',
    'phq4',
    { tdm: 0.85, distimia: 0.6, sazonal_periparto: 0.45, tdpm: 0.35 },
    { phase: 2, discrimination: 1.1, criterion: 'DSM-5-TR TDM Critério A3 (Apetite)', instrument: { name: 'PHQ-9', item: 5 }, flags: ['dep_symptom_appetite'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0006', 'cognicao_culpa',
    'Nas últimas 2 semanas, com que frequência se sentiu mal consigo mesmo(a), achando que é um fracasso ou que decepcionou a si ou à sua família?',
    'phq4',
    { tdm: 1.25, distimia: 1.0, tpb_reg: 0.55, tb2: 0.45, luto_adaptacao: -0.35 },
    { phase: 2, discrimination: 1.4, criterion: 'DSM-5-TR TDM Critério A7 (Culpa/Inutilidade)', instrument: { name: 'PHQ-9', item: 6 }, flags: ['dep_symptom_guilt'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0007', 'cognicao_culpa',
    'Nas últimas 2 semanas, com que frequência teve dificuldade para se concentrar nas coisas, como ler ou assistir a algo?',
    'phq4',
    { tdm: 0.9, distimia: 0.7, tag: 0.6, tdah: 0.65, burnout: 0.55 },
    { phase: 2, discrimination: 1.1, criterion: 'DSM-5-TR TDM Critério A8 (Concentração)', instrument: { name: 'PHQ-9', item: 7 }, flags: ['dep_symptom_concentration'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0008', 'cognicao_culpa',
    'Nas últimas 2 semanas, você se movimentou ou falou tão devagar que outras pessoas puderam notar — ou o oposto, ficou tão agitado(a) que andava de um lado para o outro?',
    'phq4',
    { tdm: 1.0, tb2: 0.55, tb1: 0.5, tag: 0.4, misto_da: 0.45 },
    { phase: 2, discrimination: 1.25, criterion: 'DSM-5-TR TDM Critério A5 (Psicomotricidade)', instrument: { name: 'PHQ-9', item: 8 }, flags: ['dep_symptom_psychomotor'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0009', 'organico_seguranca',
    'Nas últimas 2 semanas, com que frequência teve pensamentos de que seria melhor estar morto(a) ou de se ferir de alguma maneira?',
    'phq4',
    { tdm: 1.25, tb2: 0.65, tb1: 0.5, tpb_reg: 0.7 },
    { phase: 1, discrimination: 1.7, criterion: 'PHQ-9 Item 9 — Gatilho Obrigatório de Segurança', instrument: { name: 'PHQ-9', item: 9 }, safetyTrigger: 'moderate', flags: ['dep_symptom_suicidality', 'safety_phq9_9'], temporalWindow: 'Últimas 2 semanas' }
  ),

  /* =====================================================================
     2. GAD-7 COMPLETO (Últimas 2 semanas — escala 0 a 3)
     ===================================================================== */
  core('Q0010', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência você se sentiu nervoso(a), ansioso(a) ou muito tenso(a)?',
    'phq4',
    { tag: 1.35, misto_da: 1.0, burnout: 0.45 },
    { phase: 1, discrimination: 1.45, criterion: 'GAD-7 Item 1 (Ansiedade)', instrument: { name: 'GAD-7', item: 1 }, flags: ['anx_core'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0011', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência não conseguiu impedir ou controlar as preocupações?',
    'phq4',
    { tag: 1.5, misto_da: 0.95 },
    { phase: 2, discrimination: 1.5, criterion: 'GAD-7 Item 2 (Preocupação incontrolável)', instrument: { name: 'GAD-7', item: 2 }, flags: ['anx_core'], temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0012', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência se preocupou muito com diversas coisas diferentes?',
    'phq4',
    { tag: 1.4, misto_da: 0.85 },
    { phase: 2, discrimination: 1.4, criterion: 'GAD-7 Item 3 (Preocupação generalizada)', instrument: { name: 'GAD-7', item: 3 }, temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0013', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência teve dificuldade para relaxar?',
    'phq4',
    { tag: 1.15, misto_da: 0.75, burnout: 0.55 },
    { phase: 2, discrimination: 1.2, criterion: 'GAD-7 Item 4 (Dificuldade de relaxar)', instrument: { name: 'GAD-7', item: 4 }, temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0014', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência ficou tão agitado(a) que se tornou difícil permanecer sentado(a)?',
    'phq4',
    { tag: 1.0, tb1: 0.45, tb2: 0.4, tdah: 0.55, misto_da: 0.6 },
    { phase: 2, discrimination: 1.2, criterion: 'GAD-7 Item 5 (Inquietação)', instrument: { name: 'GAD-7', item: 5 }, temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0015', 'irritabilidade',
    'Nas últimas 2 semanas, com que frequência ficou facilmente aborrecido(a) ou irritado(a)?',
    'phq4',
    { tag: 0.85, misto_da: 0.75, tdpm: 0.55, burnout: 0.55, tb2: 0.45, ciclotimia: 0.45 },
    { phase: 2, discrimination: 1.1, criterion: 'GAD-7 Item 6 (Irritabilidade)', instrument: { name: 'GAD-7', item: 6 }, temporalWindow: 'Últimas 2 semanas' }
  ),
  core('Q0016', 'ansiedade',
    'Nas últimas 2 semanas, com que frequência sentiu medo como se algo horrível fosse acontecer?',
    'phq4',
    { tag: 1.25, misto_da: 0.8 },
    { phase: 2, discrimination: 1.35, criterion: 'GAD-7 Item 7 (Apreensão catastrófica)', instrument: { name: 'GAD-7', item: 7 }, temporalWindow: 'Últimas 2 semanas' }
  ),

  /* =====================================================================
     3. MDQ COMPLETO — Mood Disorder Questionnaire (13 + 2 itens)
     ===================================================================== */
  core('Q0017', 'elevacao',
    'Já houve algum período na sua vida em que você não era o(a) mesmo(a) de sempre e se sentiu tão bem ou tão animado(a) que outras pessoas acharam que você estava diferente do normal, ou que isso lhe trouxe problemas?',
    'binary',
    { tb1: 1.45, tb2: 1.35, ciclotimia: 0.85, tdm: -0.45 },
    { phase: 1, discrimination: 1.65, criterion: 'MDQ Item 1a (Humor elevado/expansivo)', instrument: { name: 'MDQ', item: 1 }, flags: ['bipolar_elevation'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0018', 'irritabilidade',
    'Já houve um período em que você ficou tão irritável que gritou com pessoas, iniciou discussões ou brigas de maneira incomum para você?',
    'binary',
    { tb1: 1.0, tb2: 0.85, ciclotimia: 0.65, tpb_reg: 0.65 },
    { phase: 2, discrimination: 1.25, criterion: 'MDQ Item 1b (Irritabilidade episódica)', instrument: { name: 'MDQ', item: 2 }, temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0019', 'elevacao',
    'Já passou por fases em que se sentiu muito mais autoconfiante ou capaz do que o habitual?',
    'binary',
    { tb1: 1.25, tb2: 1.15, ciclotimia: 0.8, tdm: -0.3 },
    { phase: 2, discrimination: 1.4, criterion: 'MDQ Item 1c (Grandiosidade/Autoestima inflada)', instrument: { name: 'MDQ', item: 3 }, flags: ['bipolar_grandiosity'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0020', 'sono_energia',
    'Já houve períodos em que você dormiu muito menos do que o normal (ex.: 2 a 4 horas) e ainda assim não sentiu falta de sono nem cansaço no dia seguinte?',
    'binary',
    { tb1: 1.75, tb2: 1.55, ciclotimia: 0.9, tdm: -0.65, tpb_reg: -0.45 },
    { phase: 1, discrimination: 1.85, criterion: 'MDQ Item 1d — Discriminante Chave: Necessidade Reduzida de Sono', instrument: { name: 'MDQ', item: 4 }, flags: ['bipolar_decreased_sleep'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0021', 'elevacao',
    'Já houve fases em que você ficou muito mais falante ou falou muito mais rápido do que o habitual?',
    'binary',
    { tb1: 1.3, tb2: 1.25, ciclotimia: 0.8 },
    { phase: 2, discrimination: 1.45, criterion: 'MDQ Item 1e (Pressão de fala / Logorreia)', instrument: { name: 'MDQ', item: 5 }, flags: ['bipolar_speech'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0022', 'elevacao',
    'Já teve fases em que seus pensamentos passavam tão rápido pela mente que você não conseguia desacelerá-los?',
    'binary',
    { tb1: 1.25, tb2: 1.2, ciclotimia: 0.75, tdah: 0.4, tag: 0.35 },
    { phase: 2, discrimination: 1.35, criterion: 'MDQ Item 1f (Fuga de ideias / Pensamento acelerado)', instrument: { name: 'MDQ', item: 6 }, flags: ['bipolar_racing'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0023', 'atencao_funcional',
    'Já houve períodos em que você se distraía tão facilmente com estímulos ao redor que tinha dificuldade para manter o foco em uma linha de raciocínio?',
    'binary',
    { tb1: 0.85, tb2: 0.85, ciclotimia: 0.6, tdah: 0.75 },
    { phase: 2, discrimination: 1.05, criterion: 'MDQ Item 1g (Distrabilidade episódica)', instrument: { name: 'MDQ', item: 7 }, temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0024', 'elevacao',
    'Já passou por fases em que tinha muito mais energia do que o seu normal, sentindo-se "ligado(a) na tomada"?',
    'binary',
    { tb1: 1.45, tb2: 1.4, ciclotimia: 0.9, tdm: -0.4 },
    { phase: 1, discrimination: 1.6, criterion: 'MDQ Item 1h (Aumento de energia)', instrument: { name: 'MDQ', item: 8 }, flags: ['bipolar_energy'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0025', 'elevacao',
    'Já houve fases em que você ficou muito mais ativo(a) ou fez muito mais projetos e tarefas do que costumava fazer?',
    'binary',
    { tb1: 1.2, tb2: 1.3, ciclotimia: 0.85 },
    { phase: 2, discrimination: 1.35, criterion: 'MDQ Item 1i (Aumento de atividade dirigida a metas)', instrument: { name: 'MDQ', item: 9 }, temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0026', 'elevacao',
    'Já teve períodos em que ficou muito mais sociável ou expansivo(a) do que o comum — por exemplo, procurando pessoas fora de hora ou puxando conversa com desconhecidos sem filtro?',
    'binary',
    { tb1: 1.2, tb2: 1.15, ciclotimia: 0.75 },
    { phase: 2, discrimination: 1.3, criterion: 'MDQ Item 1j (Sociabilidade expansiva)', instrument: { name: 'MDQ', item: 10 }, temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0027', 'impulsividade',
    'Já passou por fases em que teve interesse sexual muito maior do que o habitual para você?',
    'binary',
    { tb1: 1.15, tb2: 1.05, ciclotimia: 0.65 },
    { phase: 2, discrimination: 1.25, criterion: 'MDQ Item 1k (Hipersexualidade episódica)', instrument: { name: 'MDQ', item: 11 }, temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0028', 'impulsividade',
    'Já houve fases em que fez coisas incomuns para você ou que outras pessoas consideraram exageradas, imprudentes ou arriscadas?',
    'binary',
    { tb1: 1.45, tb2: 1.0, ciclotimia: 0.6, tpb_reg: 0.65 },
    { phase: 2, discrimination: 1.5, criterion: 'MDQ Item 1l (Comportamento de alto risco)', instrument: { name: 'MDQ', item: 12 }, flags: ['bipolar_risk'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0029', 'impulsividade',
    'Já houve períodos em que gastar dinheiro sem controle trouxe problemas para você ou sua família?',
    'binary',
    { tb1: 1.35, tb2: 0.95, ciclotimia: 0.55, tpb_reg: 0.5 },
    { phase: 2, discrimination: 1.4, criterion: 'MDQ Item 1m (Gastos impulsivos)', instrument: { name: 'MDQ', item: 13 }, flags: ['bipolar_spending'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0030', 'curso_ciclos',
    'Se você marcou "Sim" em mais de um desses comportamentos de energia/aceleração, vários deles aconteceram juntos durante o mesmo período de tempo?',
    'binary',
    { tb1: 1.4, tb2: 1.35, ciclotimia: 0.8 },
    { phase: 2, discrimination: 1.6, criterion: 'MDQ Item 2 (Coocorrência temporal)', instrument: { name: 'MDQ', item: 14 }, flags: ['mdq_cooccurrence'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0031', 'curso_ciclos',
    'Qual foi o tamanho do problema que essas fases de energia elevada ou irritabilidade causaram (trabalho, família, dinheiro, conflitos ou brigas)?',
    'impairment4',
    { tb1: 1.65, tb2: 0.75, ciclotimia: 0.35 },
    { phase: 2, discrimination: 1.6, criterion: 'MDQ Item 3 (Prejuízo funcional na fase elevada)', instrument: { name: 'MDQ', item: 15 }, flags: ['mdq_impairment'], temporalWindow: 'Ao longo da vida' }
  ),

  /* =====================================================================
     4. PROTOCOLO DE SEGURANÇA, C-SSRS E RED FLAGS AGUDOS (11 itens)
     ===================================================================== */
  core('Q0032', 'organico_seguranca',
    'No último mês, você desejou estar morto(a) ou desejou poder dormir e não acordar mais?',
    'binary',
    { tdm: 0.85, tb2: 0.5, tpb_reg: 0.6 },
    { phase: 2, discrimination: 1.6, criterion: 'C-SSRS Item 1 (Desejo passivo de morte)', instrument: { name: 'C-SSRS', item: 1 }, safetyTrigger: 'moderate', flags: ['cssrs_1'], temporalWindow: 'Último mês' }
  ),
  core('Q0033', 'organico_seguranca',
    'No último mês, você teve pensamentos concretos de tirar a própria vida?',
    'binary',
    { tdm: 0.9, tb2: 0.55, tpb_reg: 0.7 },
    { phase: 2, discrimination: 1.7, criterion: 'C-SSRS Item 2 (Ideação suicida ativa)', instrument: { name: 'C-SSRS', item: 2 }, safetyTrigger: 'moderate', flags: ['cssrs_2'], temporalWindow: 'Último mês' }
  ),
  core('Q0034', 'organico_seguranca',
    'No último mês, você chegou a pensar em como ou qual método usaria para tirar a própria vida?',
    'binary',
    { tdm: 0.8, tb2: 0.5, tpb_reg: 0.65 },
    { phase: 3, discrimination: 1.7, criterion: 'C-SSRS Item 3 (Ideação com método)', instrument: { name: 'C-SSRS', item: 3 }, safetyTrigger: 'moderate', flags: ['cssrs_3'], temporalWindow: 'Último mês' }
  ),
  core('Q0035', 'organico_seguranca',
    'No último mês, você teve esses pensamentos acompanhados de alguma intenção real de colocá-los em prática?',
    'binary',
    { tdm: 0.8, tb2: 0.5, tpb_reg: 0.65 },
    { phase: 3, discrimination: 1.8, criterion: 'C-SSRS Item 4 — RISCO ALTO (Intenção suicida)', instrument: { name: 'C-SSRS', item: 4 }, safetyTrigger: 'high', flags: ['cssrs_4'], temporalWindow: 'Último mês' }
  ),
  core('Q0036', 'organico_seguranca',
    'No último mês, você chegou a elaborar detalhes ou um plano específico para tirar a própria vida?',
    'binary',
    { tdm: 0.8, tb2: 0.5, tpb_reg: 0.65 },
    { phase: 3, discrimination: 1.85, criterion: 'C-SSRS Item 5 — RISCO ALTO (Plano específico)', instrument: { name: 'C-SSRS', item: 5 }, safetyTrigger: 'high', flags: ['cssrs_5'], temporalWindow: 'Último mês' }
  ),
  core('Q0037', 'organico_seguranca',
    'Nos últimos 3 meses, você chegou a fazer alguma preparação, tentativa ou gesto concreto para encerrar a própria vida?',
    'binary',
    { tdm: 0.75, tb2: 0.5, tpb_reg: 0.75 },
    { phase: 3, discrimination: 1.85, criterion: 'C-SSRS Item 6 — RISCO ALTO (Comportamento recente ≤ 3m)', instrument: { name: 'C-SSRS', item: 6 }, safetyTrigger: 'high', flags: ['cssrs_6'], temporalWindow: 'Últimos 3 meses' }
  ),
  core('Q0038', 'organico_seguranca',
    'Você já se machucou intencionalmente (como cortes ou queimaduras) para tentar aliviar uma dor emocional intensa?',
    'likert5',
    { tpb_reg: 1.35, tdm: 0.55, tb2: 0.45 },
    { phase: 2, discrimination: 1.5, criterion: 'Triagem de Autoagressão', safetyTrigger: 'moderate', flags: ['self_harm'], temporalWindow: 'Histórico / Recente' }
  ),
  core('Q0039', 'organico_seguranca',
    'Você já ouviu vozes, viu coisas que outras pessoas não percebiam ou sentiu que havia comandos para fazer algo perigoso?',
    'binary',
    { tb1: 1.15, tdm: 0.45 },
    { phase: 2, discrimination: 1.65, criterion: 'Red Flag: Sintomas Psicóticos / Alucinações', safetyTrigger: 'psychosis', flags: ['psychosis_flag'], temporalWindow: 'Histórico / Recente' }
  ),
  core('Q0040', 'organico_seguranca',
    'Durante uma fase de humor muito alterado, você chegou a ter convicção absoluta de possuir poderes especiais, missão grandiosa ou estar sendo perseguido(a) sem evidência real?',
    'binary',
    { tb1: 1.6, tb2: -0.6 },
    { phase: 2, discrimination: 1.7, criterion: 'DSM-5-TR: Psicose em fase elevada define Mania (TB-I)', safetyTrigger: 'psychosis', flags: ['mania_psychosis'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0041', 'organico_seguranca',
    'Nos últimos dias, você teve episódios súbitos de confusão mental, desorientação sobre onde está ou oscilação abrupta da lucidez ao longo do dia?',
    'binary',
    {},
    { phase: 2, discrimination: 1.75, criterion: 'Red Flag: Suspeita de Delirium (Emergência Médica)', safetyTrigger: 'delirium', flags: ['delirium_flag', 'organic_flag'], temporalWindow: 'Últimos dias' }
  ),
  core('Q0042', 'organico_seguranca',
    'Você está enfrentando sintomas físicos intensos ao reduzir álcool ou calmantes (como tremores fortes, suor excessivo, confusão ou coração muito acelerado)?',
    'binary',
    {},
    { phase: 3, discrimination: 1.75, criterion: 'Red Flag: Risco de Abstinência Grave', safetyTrigger: 'somatic', flags: ['withdrawal_flag', 'organic_flag'], temporalWindow: 'Atual' }
  ),

  /* =====================================================================
     5. CRITÉRIOS TEMPORAIS, HIERÁRQUICOS E ESPECIFICADORES (54 itens)
     ===================================================================== */
  core('Q0043', 'curso_ciclos',
    'O seu período atual (ou mais marcante) de tristeza, vazio ou falta de prazer durou pelo menos 2 semanas seguidas, quase todos os dias?',
    'binary',
    { tdm: 1.6, tb2: 0.9, distimia: 0.55, misto_da: 0.65, tpb_reg: -0.3 },
    { phase: 1, discrimination: 1.7, criterion: 'DSM-5-TR TDM: Duração mínima ≥ 2 semanas', flags: ['duration_dep_2w'], temporalWindow: 'Curso longitudinal' }
  ),
  core('Q0044', 'curso_ciclos',
    'Você já teve 2 ou mais episódios depressivos distintos ao longo da vida, separados por meses em que voltou a se sentir bem?',
    'binary',
    { tdm: 1.2, tb2: 1.05, tb1: 0.6, distimia: -0.4 },
    { phase: 2, discrimination: 1.4, criterion: 'CID-11 6A71 (Recorrência episódica)', flags: ['dep_recurrent'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0045', 'curso_ciclos',
    'Você sente um humor rebaixado, cinzento ou desanimado na maior parte dos dias há 2 anos ou mais, quase sem períodos longos de alívio?',
    'binary',
    { distimia: 2.0, ciclotimia: 0.45, tdm: 0.3 },
    { phase: 1, discrimination: 1.75, criterion: 'DSM-5-TR / CID-11 Distimia: Duração ≥ 2 anos', flags: ['duration_distimia_2y'], temporalWindow: 'Últimos 2+ anos' }
  ),
  core('Q0046', 'curso_ciclos',
    'Nos últimos 2 anos, você já chegou a ficar mais de 2 meses seguidos sentindo-se totalmente livre de desânimo ou oscilações de humor?',
    'binary',
    { distimia: -1.15, ciclotimia: -1.1, tdm: 0.35 },
    { phase: 2, discrimination: 1.5, criterion: 'Exclusão temporal: remissão > 2 meses contraria Distimia/Ciclotimia', flags: ['remission_gt_2m'], temporalWindow: 'Últimos 2 anos' }
  ),
  core('Q0047', 'curso_ciclos',
    'As fases de energia muito elevada, euforia ou irritabilidade acelerada que você já viveu duraram 7 dias seguidos ou mais?',
    'binary',
    { tb1: 2.0, tb2: -0.5, ciclotimia: -0.5, tpb_reg: -0.7, tdm: -0.75 },
    { phase: 2, discrimination: 1.85, criterion: 'DSM-5-TR Mania: Duração ≥ 7 dias (TB-I)', flags: ['duration_mania_7d'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0048', 'curso_ciclos',
    'Você já precisou ser internado(a) em hospital ou emergência psiquiátrica por causa de uma fase de extrema agitação, euforia ou descontrole?',
    'binary',
    { tb1: 2.2, tb2: -0.9, ciclotimia: -0.9, tdm: -0.6 },
    { phase: 2, discrimination: 1.9, criterion: 'DSM-5-TR TB-I: Hospitalização em fase elevada define Mania', flags: ['mania_hospitalization'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0049', 'curso_ciclos',
    'Você já teve fases claramente diferentes do seu normal, durando entre 4 e 6 dias consecutivos, com energia aumentada, mais fala e menos sono — sem chegar a perder o controle grave ou precisar de internação?',
    'binary',
    { tb2: 1.95, ciclotimia: 0.65, tb1: 0.35, tdm: -0.7, tpb_reg: -0.5 },
    { phase: 2, discrimination: 1.85, criterion: 'DSM-5-TR Hipomania: Duração ≥ 4 dias observável sem hospitalização (TB-II)', flags: ['duration_hypomania_4d'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0050', 'curso_ciclos',
    'Há pelo menos 2 anos, você alterna frequentemente entre períodos leves de "alto astral/agitação" e períodos leves de "baixo astral/desânimo", sem atingir crises extremas de mania ou depressão incapacitante?',
    'binary',
    { ciclotimia: 2.1, tb2: 0.4, tb1: -0.45, distimia: 0.2 },
    { phase: 2, discrimination: 1.75, criterion: 'DSM-5-TR / CID-11 Ciclotimia: Flutuações sub-sindrômicas ≥ 2 anos', flags: ['duration_cyclothymia_2y'], temporalWindow: 'Últimos 2+ anos' }
  ),
  core('Q0051', 'curso_ciclos',
    'Suas mudanças bruscas de humor costumam durar apenas algumas horas (ou no máximo 1 a 2 dias) e acontecem quase sempre logo após um conflito, rejeição, crítica ou medo de ser abandonado(a)?',
    'likert5',
    { tpb_reg: 1.9, tb1: -0.7, tb2: -0.65, ciclotimia: -0.25 },
    { phase: 1, discrimination: 1.8, criterion: 'Diferencial Chave: Oscilação rápida reativa (TPB) vs. episódica autônoma (TB)', flags: ['rapid_interpersonal_shifts'], temporalWindow: 'Padrão habitual' }
  ),
  core('Q0052', 'curso_ciclos',
    'Mesmo quando você dorme mal durante momentos de crise emocional ou agitação, você acorda cansado(a) e esgotado(a) no dia seguinte (em vez de se sentir cheio(a) de energia)?',
    'likert5',
    { tpb_reg: 0.9, tag: 0.7, tdm: 0.65, tb1: -0.75, tb2: -0.65 },
    { phase: 2, discrimination: 1.55, criterion: 'Diferencial Chave: Insônia com fadiga (TPB/TAG/TDM) vs. necessidade reduzida de sono (TB)', flags: ['insomnia_with_fatigue'], temporalWindow: 'Padrão habitual' }
  ),
  core('Q0053', 'curso_ciclos',
    'Você já notou piora marcante do humor, agitação intensa, insônia abrupta ou euforia poucos dias ou semanas depois de iniciar um medicamento antidepressivo?',
    'binary',
    { tb2: 1.7, tb1: 1.5, ciclotimia: 0.7, tdm: -0.65 },
    { phase: 2, discrimination: 1.75, criterion: 'Sinal de Alerta Bipolar: Virada ou agitação induzida por antidepressivo', flags: ['antidepressant_switch'], temporalWindow: 'Histórico clínico' }
  ),
  core('Q0054', 'curso_ciclos',
    'Seu primeiro episódio marcante de depressão ou alteração de humor aconteceu ainda jovem (antes dos 25 anos)?',
    'binary',
    { tb2: 0.85, tb1: 0.75, ciclotimia: 0.65, distimia: 0.5, tpb_reg: 0.55 },
    { phase: 2, discrimination: 1.1, criterion: 'Marcador de espectro bipolar: início precoce (< 25 anos)', flags: ['early_onset'], temporalWindow: 'Histórico clínico' }
  ),
  core('Q0055', 'curso_ciclos',
    'Existe histórico de Transtorno Bipolar em familiares de primeiro grau (pais, irmãos ou filhos)?',
    'binary',
    { tb1: 1.0, tb2: 1.0, ciclotimia: 0.75 },
    { phase: 2, discrimination: 1.25, criterion: 'Fator de risco familiar para espectro bipolar', flags: ['family_history_bipolar'], temporalWindow: 'Histórico familiar' }
  ),
  core('Q0056', 'depressao',
    'Você sente uma desesperança persistente quanto ao futuro, como se nada pudesse melhorar mesmo com esforço?',
    'likert5',
    { tdm: 1.35, distimia: 1.2, tb2: 0.65, misto_da: 0.55 },
    { phase: 2, discrimination: 1.45, criterion: 'CID-11 Episódio Depressivo (Desesperança como sintoma distinto)', flags: ['dep_hopelessness'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0057', 'depressao',
    'Seu humor depressivo costuma ser nitidamente pior pela manhã e você acorda de madrugada (2 horas ou mais antes do horário) sem conseguir voltar a dormir?',
    'likert5',
    { tdm: 1.2, tb2: 0.55, distimia: 0.45 },
    { phase: 3, discrimination: 1.3, criterion: 'DSM-5-TR Especificador: Características Melancólicas', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0058', 'sono_energia',
    'Nos períodos depressivos, você tende a dormir demais (hipersonia), sentir os braços e pernas muito pesados e ter aumento de apetite por doces ou carboidratos?',
    'likert5',
    { tb2: 1.15, sazonal_periparto: 1.25, tdm: 0.85, tdpm: 0.55 },
    { phase: 2, discrimination: 1.35, criterion: 'Características Atípicas (frequentes na Depressão Bipolar e Padrão Sazonal)', flags: ['atypical_features'], temporalWindow: 'Episódios depressivos' }
  ),
  core('Q0059', 'irritabilidade',
    'Você já viveu momentos em que sentia tristeza profunda e desespero AO MESMO TEMPO em que a mente estava acelerada, o corpo inquieto e uma irritação explosiva?',
    'likert5',
    { tb2: 1.35, tb1: 1.3, misto_da: 0.8, tdm: 0.5, tpb_reg: 0.65 },
    { phase: 2, discrimination: 1.45, criterion: 'DSM-5-TR / CID-11: Características Mistas (agitação + depressão)', flags: ['mixed_features'], temporalWindow: 'Episódios recentes' }
  ),
  core('Q0060', 'ansiedade',
    'Nas últimas semanas, tristeza/desânimo e ansiedade/preocupação estiveram presentes juntos com intensidade parecida na maioria dos dias?',
    'likert5',
    { misto_da: 1.75, tdm: 0.65, tag: 0.7 },
    { phase: 2, discrimination: 1.5, criterion: 'CID-11 6A73: Coexistência equilibrada depressão-ansiedade', flags: ['mixed_dep_anx'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0061', 'ansiedade',
    'Suas preocupações excessivas e dificuldade de relaxar vêm acontecendo na maioria dos dias há 6 meses ou mais?',
    'binary',
    { tag: 1.85, misto_da: 0.65 },
    { phase: 2, discrimination: 1.6, criterion: 'DSM-5-TR TAG: Duração ≥ 6 meses', flags: ['duration_tag_6m'], temporalWindow: 'Últimos 6+ meses' }
  ),
  core('Q0062', 'ansiedade',
    'Quando fica ansioso(a), você sente sintomas físicos marcantes como coração disparado, tensão muscular intensa, nó na garganta, suor frio ou desconforto no estômago?',
    'likert5',
    { tag: 1.3, misto_da: 0.85, burnout: 0.45 },
    { phase: 2, discrimination: 1.3, criterion: 'CID-11 6B00: Hiperatividade autonômica e tensão motora', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0063', 'curso_ciclos',
    'Se você menstrua: nota mudanças bruscas de humor, irritabilidade extrema, tristeza ou ansiedade concentradas na semana anterior à menstruação, com alívio claro poucos dias depois que o fluxo começa?',
    'likert5',
    { tdpm: 2.35 },
    { phase: 1, discrimination: 1.85, criterion: 'DSM-5-TR / CID-11 TDPM (GA34.41): Padrão da fase lútea', flags: ['pmdd_luteal_pattern'], temporalWindow: 'Ciclos menstruais' }
  ),
  core('Q0064', 'curso_ciclos',
    'Esses sintomas pré-menstruais de humor acontecem na maioria dos ciclos no último ano e prejudicam seriamente seus relacionamentos, trabalho ou rotina (muito além de um incômodo leve)?',
    'likert5',
    { tdpm: 2.0 },
    { phase: 2, discrimination: 1.75, criterion: 'TDPM: Recorrência anual e prejuízo clinicamente significativo', flags: ['pmdd_impairment'], temporalWindow: 'Último ano' }
  ),
  core('Q0065', 'curso_ciclos',
    'Na semana logo após o término da menstruação, os sintomas de irritabilidade, tristeza e tensão praticamente desaparecem?',
    'binary',
    { tdpm: 1.75, tdm: -0.35, distimia: -0.4 },
    { phase: 3, discrimination: 1.65, criterion: 'TDPM: Remissão pós-menstrual (diferencial com TDM)', flags: ['pmdd_remission'], temporalWindow: 'Ciclos menstruais' }
  ),
  core('Q0066', 'curso_ciclos',
    'Você percebe que seu humor cai de forma previsível quase todos os anos nos meses mais frios, nublados ou com menos luz solar, melhorando na primavera/verão?',
    'likert5',
    { sazonal_periparto: 2.15, tdm: 0.4, tb2: 0.45 },
    { phase: 2, discrimination: 1.65, criterion: 'DSM-5-TR: Especificador de Padrão Sazonal', flags: ['seasonal_pattern'], temporalWindow: 'Últimos anos' }
  ),
  core('Q0067', 'curso_ciclos',
    'Seus sintomas atuais de tristeza profunda, ansiedade intensa, choro fácil ou alteração brusca de humor começaram durante uma gravidez ou nos meses seguintes ao parto?',
    'binary',
    { sazonal_periparto: 2.35, tdm: 0.7, tb2: 0.55 },
    { phase: 2, discrimination: 1.8, criterion: 'DSM-5-TR / CID-11: Início no Periparto (atenção também a risco bipolar puerperal)', flags: ['peripartum_onset'], temporalWindow: 'Período periparto' }
  ),

  /* =====================================================================
     6. DIFERENCIAIS PRIORITÁRIOS: BURNOUT, LUTO, TPB, TDAH, ORGÂNICO (44 itens)
     ===================================================================== */
  core('Q0068', 'diferencial_contexto',
    'Seu esgotamento emocional e cansaço extremo estão fortemente concentrados nas demandas do trabalho, com sensação de "não ter mais nada para dar" profissionalmente?',
    'likert5',
    { burnout: 1.8, tdm: 0.35, tag: 0.3 },
    { phase: 1, discrimination: 1.65, criterion: 'CID-11 QD85 Burnout: Exaustão ocupacional', flags: ['burnout_exhaustion'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0069', 'diferencial_contexto',
    'Você desenvolveu distanciamento afetivo, cinismo, irritação ou aversão especificamente ao ambiente de trabalho, colegas ou tarefas profissionais?',
    'likert5',
    { burnout: 1.75 },
    { phase: 2, discrimination: 1.6, criterion: 'CID-11 QD85 Burnout: Cinismo / Distanciamento mental', flags: ['burnout_cynicism'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0070', 'diferencial_contexto',
    'Quando consegue tirar férias, feriados prolongados ou se desconectar totalmente do trabalho, você nota melhora nítida do humor e volta a sentir prazer em lazer e família?',
    'likert5',
    { burnout: 1.85, tdm: -0.75, distimia: -0.65 },
    { phase: 2, discrimination: 1.8, criterion: 'Discriminante Chave: Melhora em afastamentos favorece Burnout sobre TDM pervasivo', flags: ['burnout_relief_away'], temporalWindow: 'Padrão recente' }
  ),
  core('Q0071', 'diferencial_contexto',
    'Mesmo sentindo-se incapaz ou ineficaz no trabalho, sua autoestima como pessoa fora do contexto profissional permanece relativamente preservada?',
    'likert5',
    { burnout: 1.3, tdm: -0.55, distimia: -0.5 },
    { phase: 2, discrimination: 1.5, criterion: 'Diferencial Burnout vs. TDM (autoestima preservada fora do trabalho)', temporalWindow: 'Padrão recente' }
  ),
  core('Q0072', 'diferencial_contexto',
    'Os sintomas atuais começaram logo após uma perda significativa (falecimento de alguém querido) ou um grande estressor concreto (separação, demissão, doença, mudança brusca)?',
    'binary',
    { luto_adaptacao: 2.0, tdm: 0.3 },
    { phase: 1, discrimination: 1.65, criterion: 'CID-11 6B42 / 6B43: Evento precipitante identificável', flags: ['stressor_or_loss'], temporalWindow: 'Evento recente' }
  ),
  core('Q0073', 'diferencial_contexto',
    'Sua dor emocional vem principalmente em ondas de saudade ou sofrimento ligadas às lembranças dessa perda/mudança, enquanto em outros momentos você ainda consegue sorrir ou sentir afeto?',
    'likert5',
    { luto_adaptacao: 1.85, tdm: -0.55 },
    { phase: 2, discrimination: 1.65, criterion: 'Diferencial Luto Normal vs. TDM (ondas ligadas à perda + reatividade)', flags: ['grief_waves'], temporalWindow: 'Padrão recente' }
  ),
  core('Q0074', 'diferencial_contexto',
    'Apesar da dor pela perda ou mudança difícil, você mantém preservado o seu valor próprio (sem sentir desprezo global por si mesmo(a))?',
    'likert5',
    { luto_adaptacao: 1.35, tdm: -0.6, distimia: -0.45 },
    { phase: 2, discrimination: 1.5, criterion: 'Diferencial Luto vs. TDM (autoestima preservada)', temporalWindow: 'Padrão recente' }
  ),
  core('Q0075', 'diferencial_contexto',
    'Caso esteja vivendo um luto: já se passaram mais de 6 a 12 meses desde a perda e a saudade intensa continua impedindo você de retomar a vida cotidiana?',
    'binary',
    { luto_adaptacao: 1.75, tdm: 0.6 },
    { phase: 3, discrimination: 1.5, criterion: 'CID-11 6B42 (> 6m) / DSM-5-TR (> 12m): Transtorno do Luto Prolongado', temporalWindow: 'Curso do luto' }
  ),
  core('Q0076', 'diferencial_contexto',
    'Você sente um medo muito intenso de ser abandonado(a) ou rejeitado(a) por pessoas importantes, reagindo com desespero, raiva intensa ou esforços urgentes para evitar o afastamento?',
    'likert5',
    { tpb_reg: 1.95, tb2: -0.25 },
    { phase: 2, discrimination: 1.75, criterion: 'DSM-5-TR / CID-11 6D11.5: Sensibilidade extrema ao abandono', flags: ['tpb_abandonment'], temporalWindow: 'Padrão longitudinal' }
  ),
  core('Q0077', 'diferencial_contexto',
    'Seus relacionamentos próximos tendem a ser muito intensos e instáveis, alternando rapidamente entre idealizar demais alguém e sentir profunda decepção ou raiva?',
    'likert5',
    { tpb_reg: 1.85 },
    { phase: 2, discrimination: 1.65, criterion: 'Padrão Borderline: Alternância idealização/desvalorização', flags: ['tpb_relationships'], temporalWindow: 'Desde adolescência/adulto jovem' }
  ),
  core('Q0078', 'diferencial_contexto',
    'Você convive com um sentimento crônico de vazio interior e dificuldade persistente de saber claramente quem você é ou quais são seus objetivos estáveis?',
    'likert5',
    { tpb_reg: 1.7, distimia: 0.55, tdm: 0.35 },
    { phase: 2, discrimination: 1.5, criterion: 'Padrão Borderline: Vazio crônico e instabilidade identitária', flags: ['tpb_emptiness'], temporalWindow: 'Desde adolescência/adulto jovem' }
  ),
  core('Q0079', 'diferencial_contexto',
    'Sob estresse relacional intenso, você tende a agir impulsivamente (explosões de raiva, gastos, compulsão, rompimentos bruscos ou comportamentos arriscados) e se arrepender logo depois?',
    'likert5',
    { tpb_reg: 1.55, tb2: 0.4, tb1: 0.45, tdah: 0.45 },
    { phase: 2, discrimination: 1.4, criterion: 'Impulsividade reativa a estresse interpessoal', temporalWindow: 'Padrão habitual' }
  ),
  core('Q0080', 'atencao_funcional',
    'Desde a infância (antes dos 12 anos, já na época da escola), você apresentava dificuldade marcante para manter atenção, organização ou concluir tarefas sem se distrair?',
    'binary',
    { tdah: 2.25, tdm: -0.25, tag: -0.2 },
    { phase: 1, discrimination: 1.85, criterion: 'DSM-5-TR / CID-11 TDAH: Critério obrigatório de início na infância (< 12 anos)', flags: ['tdah_childhood'], temporalWindow: 'Desde a infância (< 12 anos)' }
  ),
  core('Q0081', 'atencao_funcional',
    'Essas dificuldades de atenção, esquecimento ou inquietação prejudicam sua rotina em pelo menos DOIS ambientes diferentes (por exemplo, trabalho/estudos E casa/relações)?',
    'binary',
    { tdah: 1.85 },
    { phase: 2, discrimination: 1.65, criterion: 'DSM-5-TR TDAH: Pervasividade em ≥ 2 contextos', flags: ['tdah_pervasive'], temporalWindow: 'Últimos 6+ meses' }
  ),
  core('Q0082', 'atencao_funcional',
    'Nos últimos 6 meses, com que frequência você teve dificuldade para finalizar detalhes de um projeto depois de fazer as partes mais interessantes?',
    'likert5',
    { tdah: 1.35, burnout: 0.35 },
    { phase: 2, discrimination: 1.3, criterion: 'ASRS-v1.1 Parte A (Organização/Finalização)', temporalWindow: 'Últimos 6 meses' }
  ),
  core('Q0083', 'atencao_funcional',
    'Nos últimos 6 meses, com que frequência você se sentiu excessivamente ativo(a) ou compelido(a) a fazer coisas, como se tivesse um "motor ligado por dentro" continuamente?',
    'likert5',
    { tdah: 1.45, tb2: 0.45, tag: 0.4 },
    { phase: 2, discrimination: 1.35, criterion: 'ASRS-v1.1 Parte A (Hiperatividade crônica)', temporalWindow: 'Últimos 6 meses' }
  ),
  core('Q0084', 'atencao_funcional',
    'Sua dificuldade de concentração só começou junto com uma fase recente de tristeza, ansiedade ou insônia (antes disso sua atenção funcionava bem)?',
    'binary',
    { tdah: -1.45, tdm: 0.75, tag: 0.65, burnout: 0.55 },
    { phase: 2, discrimination: 1.7, criterion: 'Discriminante Chave: Déficit cognitivo episódico contraria TDAH primário', flags: ['episodic_cognitive_only'], temporalWindow: 'Comparação longitudinal' }
  ),

  /* Exclusão Orgânica e Substâncias (CID-11 6E60–6E6Z) */
  core('Q0085', 'organico_seguranca',
    'Você tem apresentado sinais físicos persistentes como frio excessivo, queda de cabelo, pele seca, ganho ou perda de peso sem explicação ou palpitações constantes (possível alteração tireoidiana/clínica)?',
    'likert5',
    {},
    { phase: 1, discrimination: 1.5, criterion: 'Passo 0: Rastreio de causas médicas mimetizadoras (TSH/T4L, anemia, B12)', flags: ['organic_thyroid_metabolic', 'organic_flag'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0086', 'organico_seguranca',
    'Você ronca alto, acorda com sensação de sufocamento/boca seca ou sente sonolência extrema de dia mesmo passando horas suficientes na cama (sinais de apneia do sono)?',
    'likert5',
    {},
    { phase: 2, discrimination: 1.45, criterion: 'Passo 0: Rastreio de SAOS (mimetiza depressão resistente e TDAH)', flags: ['organic_sleep_apnea', 'organic_flag'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0087', 'organico_seguranca',
    'Estes são seus primeiros sintomas intensos de humor/psiquiatria e eles começaram de forma inédita após os 45 anos de idade?',
    'binary',
    {},
    { phase: 2, discrimination: 1.5, criterion: 'Passo 0: Início tardio (> 45 anos) exige investigação médica/neurológica rigorosa', flags: ['organic_late_onset', 'organic_flag'], temporalWindow: 'Histórico clínico' }
  ),
  core('Q0088', 'organico_seguranca',
    'Você faz uso frequente de álcool (ex.: várias vezes por semana ou em grandes quantidades) ou percebe que bebe para tentar aliviar ansiedade, insônia ou tristeza?',
    'likert5',
    {},
    { phase: 1, discrimination: 1.55, criterion: 'Passo 0: Álcool como depressor do SNC e fator confundidor (AUDIT)', flags: ['substance_alcohol', 'organic_flag'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0089', 'organico_seguranca',
    'Você tem usado cannabis (maconha/THC), cocaína, estimulantes, energéticos em excesso ou muita cafeína no período em que os sintomas de humor/sono pioraram?',
    'likert5',
    {},
    { phase: 2, discrimination: 1.55, criterion: 'Passo 0: Substâncias psicoativas mimetizadoras de mania, ansiedade ou apatia', flags: ['substance_other', 'organic_flag'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0090', 'organico_seguranca',
    'Você iniciou recentemente corticoides sistêmicos (ex.: prednisona), isotretinoína, hormônios ou algum medicamento novo cuja mudança coincidiu com a alteração do seu humor?',
    'binary',
    {},
    { phase: 2, discrimination: 1.55, criterion: 'Passo 0: Alteração de humor induzida por medicamento', flags: ['medication_induced', 'organic_flag'], temporalWindow: 'Últimos meses' }
  ),

  /* =====================================================================
     7. IMPACTO FUNCIONAL, SEMIOLOGIA COMPLEMENTAR E PROTEÇÃO (50 itens)
     ===================================================================== */
  core('Q0091', 'atencao_funcional',
    'No geral, o quanto esses sintomas emocionais dificultaram o seu trabalho, estudos, tarefas de casa ou convivência com outras pessoas?',
    'impairment4',
    { tdm: 1.0, distimia: 0.75, tb1: 0.85, tb2: 0.85, tag: 0.75, misto_da: 0.75, burnout: 0.65, tpb_reg: 0.75 },
    { phase: 1, discrimination: 1.5, criterion: 'Critério Universal DSM-5-TR/CID-11: Prejuízo Funcional Clinicamente Significativo', flags: ['functional_impairment'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0092', 'anedonia',
    'Atividades que antes davam prazer genuíno (música, hobbies, encontros, filmes, comida) passaram a parecer sem graça ou sem sentido?',
    'likert5',
    { tdm: 1.4, distimia: 0.95, tb2: 0.6, misto_da: 0.6 },
    { phase: 2, discrimination: 1.45, criterion: 'Semiologia: Anedonia consumatória e antecipatória', flags: ['dep_core_anhedonia'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0093', 'anedonia',
    'Você tem se afastado de amigos, familiares ou mensagens porque interagir parece exigir uma energia emocional que você não tem?',
    'likert5',
    { tdm: 1.15, distimia: 0.9, burnout: 0.7, tb2: 0.55, luto_adaptacao: 0.45 },
    { phase: 2, discrimination: 1.25, criterion: 'Semiologia: Retraimento social', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0094', 'depressao',
    'Mesmo quando recebe uma boa notícia ou conquista algo importante, seu humor permanece pesado e quase não reage positivamente?',
    'likert5',
    { tdm: 1.35, distimia: 0.85, burnout: -0.35, luto_adaptacao: -0.35 },
    { phase: 2, discrimination: 1.45, criterion: 'Reatividade do humor diminuída (melancolia / TDM)', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0095', 'depressao',
    'Você sente que está sempre "arrastando" um humor cinzento desde a adolescência ou início da vida adulta, como se alegria leve fosse algo raro na sua história?',
    'likert5',
    { distimia: 1.75, ciclotimia: 0.4, tdm: 0.35 },
    { phase: 2, discrimination: 1.55, criterion: 'Distimia: Curso crônico egossintônico basal', temporalWindow: 'Histórico longitudinal' }
  ),
  core('Q0096', 'elevacao',
    'Durante fases de energia alta, você já começou vários projetos ambiciosos ao mesmo tempo achando que conseguiria fazer tudo sem limites?',
    'likert5',
    { tb1: 1.35, tb2: 1.3, ciclotimia: 0.85, tdah: 0.35 },
    { phase: 2, discrimination: 1.4, criterion: 'Aumento de atividade dirigida a metas (Mania/Hipomania)', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0097', 'elevacao',
    'Pessoas que convivem com você já disseram, em certas fases, que você parecia "acelerado(a) demais", "diferente do normal" ou "difícil de acompanhar"?',
    'binary',
    { tb1: 1.45, tb2: 1.45, ciclotimia: 0.75, tdm: -0.45 },
    { phase: 2, discrimination: 1.6, criterion: 'DSM-5-TR Hipomania/Mania: Mudança observável por terceiros', flags: ['observer_noticed_elevation'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0098', 'elevacao',
    'Você já teve períodos em que as cores, sons ou ideias pareciam anormalmente intensos, brilhantes e cheios de conexões rápidas, com sensação de poder ou invencibilidade?',
    'likert5',
    { tb1: 1.6, tb2: 1.15, ciclotimia: 0.55 },
    { phase: 3, discrimination: 1.5, criterion: 'Elevação expansiva / Hiperestesia afetiva (TB)', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0099', 'irritabilidade',
    'Durante fases agitadas, pequenas contrariedades ou pessoas "lentas demais" desencadeiam em você uma impaciência intensa e explosiva que dura vários dias?',
    'likert5',
    { tb1: 1.15, tb2: 1.1, ciclotimia: 0.75, tag: 0.45, burnout: 0.45 },
    { phase: 2, discrimination: 1.3, criterion: 'Irritabilidade sustentada em fases de ativação', temporalWindow: 'Episódios passados ou atuais' }
  ),
  core('Q0100', 'impulsividade',
    'Em fases de humor alterado, você já tomou decisões financeiras, profissionais ou afetivas abruptas (demissões súbitas, empréstimos, viagens ou envolvimentos de risco) que não tomaria normalmente?',
    'binary',
    { tb1: 1.65, tb2: 1.05, tpb_reg: 0.75, ciclotimia: 0.5 },
    { phase: 2, discrimination: 1.55, criterion: 'DSM-5-TR Mania: Envolvimento em atividades com alto potencial de consequências dolorosas', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0101', 'sono_energia',
    'Mudanças no horário de dormir (como virar a noite, viagens ou turnos irregulares) costumam disparar rapidamente uma virada de humor ou agitação em você?',
    'likert5',
    { tb1: 1.25, tb2: 1.3, ciclotimia: 0.95 },
    { phase: 2, discrimination: 1.4, criterion: 'Sensibilidade circadiana (marcador do espectro bipolar)', temporalWindow: 'Padrão habitual' }
  ),
  core('Q0102', 'sono_energia',
    'Você tem dificuldade persistente para pegar no sono ou acorda várias vezes à noite porque sua mente não para de repassar preocupações e tarefas?',
    'likert5',
    { tag: 1.25, misto_da: 0.9, burnout: 0.75, tdm: 0.6 },
    { phase: 2, discrimination: 1.25, criterion: 'Insônia por hiperalerta cognitivo', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0103', 'cognicao_culpa',
    'Você tem ruminado repetidamente sobre erros passados, sentindo culpa desproporcional por situações que nem estavam totalmente sob seu controle?',
    'likert5',
    { tdm: 1.25, distimia: 0.95, misto_da: 0.7, tag: 0.45 },
    { phase: 2, discrimination: 1.35, criterion: 'Culpa excessiva / Ruminação depressiva', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0104', 'cognicao_culpa',
    'Mesmo decisões cotidianas simples (o que comer, responder uma mensagem, escolher uma roupa) têm parecido exaustivas e difíceis de tomar?',
    'likert5',
    { tdm: 1.2, distimia: 0.85, burnout: 0.65, misto_da: 0.65 },
    { phase: 2, discrimination: 1.3, criterion: 'Indecisão marcante (Critério A8 TDM)', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0105', 'cognicao_culpa',
    'Você sente que seu raciocínio ficou mais lento, com sensação de "névoa mental" ou esforço dobrado para lembrar informações simples?',
    'likert5',
    { tdm: 1.15, burnout: 0.85, distimia: 0.75, tb2: 0.55 },
    { phase: 2, discrimination: 1.25, criterion: 'Lentificação cognitiva / Bradipsiquismo subjetivo', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0106', 'curso_ciclos',
    'Ao olhar para os últimos anos, você sente que alterna de tempos em tempos entre fases de "bateria 200%" e fases de "bateria zerada", sem um motivo externo proporcional?',
    'likert5',
    { tb2: 1.5, ciclotimia: 1.45, tb1: 1.2, tpb_reg: -0.25 },
    { phase: 1, discrimination: 1.6, criterion: 'Curso bifásico autônomo (Espectro Bipolar)', flags: ['biphasic_course'], temporalWindow: 'Últimos anos' }
  ),
  core('Q0107', 'curso_ciclos',
    'Você já percebeu fases curtas (alguns dias) em que parecia "finalmente curado(a) da depressão", sentindo-se muito produtivo(a), falante e otimista, seguidas semanas depois por nova queda?',
    'binary',
    { tb2: 1.75, ciclotimia: 1.25, tb1: 0.75, tdm: -0.45 },
    { phase: 2, discrimination: 1.65, criterion: 'Hipomania sub-reconhecida percebida como "fase produtiva" (armadilha clássica no TB-II)', flags: ['unrecognized_hypomania'], temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0108', 'ansiedade',
    'Você costuma antecipar o pior cenário possível em assuntos cotidianos (saúde, trabalho, finanças, família), mesmo quando racionalmente sabe que o risco é pequeno?',
    'likert5',
    { tag: 1.45, misto_da: 0.85 },
    { phase: 2, discrimination: 1.4, criterion: 'Catastrofização antecipatória (TAG)', temporalWindow: 'Últimos meses' }
  ),
  core('Q0109', 'ansiedade',
    'Você sente uma tensão física quase constante nos ombros, mandíbula ou pescoço, acompanhada de sensação de estar sempre "no limite"?',
    'likert5',
    { tag: 1.35, burnout: 0.75, misto_da: 0.75 },
    { phase: 2, discrimination: 1.3, criterion: 'Tensão motora (DSM-5-TR TAG)', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0110', 'diferencial_contexto',
    'No domingo à noite ou ao pensar em abrir e-mails/mensagens de trabalho, você sente um mal-estar imediato de angústia ou exaustão que diminui em ambientes fora do emprego?',
    'likert5',
    { burnout: 1.75, tag: 0.4, tdm: -0.2 },
    { phase: 2, discrimination: 1.5, criterion: 'Especificidade ocupacional do Burnout (QD85)', temporalWindow: 'Rotina atual' }
  ),
  core('Q0111', 'diferencial_contexto',
    'A sua autocrítica intensa aparece principalmente quando você teme desagradar, ser rejeitado(a) ou perder o vínculo com alguém específico?',
    'likert5',
    { tpb_reg: 1.55, tag: 0.45 },
    { phase: 2, discrimination: 1.45, criterion: 'Reatividade afetiva à rejeição interpessoal', temporalWindow: 'Padrão relacional' }
  ),
  core('Q0112', 'diferencial_contexto',
    'Você sente emoções tão intensas e abruptas durante desentendimentos que parece perder totalmente o chão, voltando ao normal horas depois ou no dia seguinte?',
    'likert5',
    { tpb_reg: 1.75, tb1: -0.5, tb2: -0.45 },
    { phase: 2, discrimination: 1.6, criterion: 'Labilidade afetiva de curta duração (horas) — Diferencial TPB vs. TB', temporalWindow: 'Padrão relacional' }
  ),
  core('Q0113', 'atencao_funcional',
    'Você adia tarefas que exigem esforço mental contínuo até o último segundo, perde objetos com frequência e se distrai no meio de conversas desde jovem?',
    'likert5',
    { tdah: 1.65 },
    { phase: 2, discrimination: 1.45, criterion: 'Disfunção executiva longitudinal (TDAH)', temporalWindow: 'Padrão de vida' }
  ),
  core('Q0114', 'atencao_funcional',
    'Você interrompe pessoas com frequência, fala sem pensar ou sente impaciência física extrema em filas e reuniões desde a adolescência?',
    'likert5',
    { tdah: 1.55, tb2: 0.35, ciclotimia: 0.35 },
    { phase: 3, discrimination: 1.4, criterion: 'Impulsividade-hiperatividade traço (TDAH)', temporalWindow: 'Padrão de vida' }
  ),
  core('Q0115', 'atencao_funcional',
    'Tarefas básicas de autocuidado (tomar banho, preparar refeições, organizar o ambiente ou responder mensagens importantes) têm exigido um esforço enorme nas últimas semanas?',
    'likert5',
    { tdm: 1.35, distimia: 0.85, tb2: 0.65, burnout: 0.55 },
    { phase: 2, discrimination: 1.35, criterion: 'Impacto funcional em atividades de vida diária', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0116', 'atencao_funcional',
    'Seu rendimento no trabalho ou nos estudos caiu de forma perceptível em comparação ao seu desempenho habitual antes desta fase?',
    'likert5',
    { tdm: 1.1, burnout: 1.1, tb1: 0.7, tb2: 0.7, misto_da: 0.65, luto_adaptacao: 0.55 },
    { phase: 2, discrimination: 1.2, criterion: 'Declínio funcional ocupacional/acadêmico', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0117', 'depressao',
    'Você sente que chora com muito mais facilidade do que costumava — ou, ao contrário, sente vontade de chorar mas parece "travado(a)" emocionalmente?',
    'likert5',
    { tdm: 1.1, distimia: 0.75, tdpm: 0.6, luto_adaptacao: 0.7, misto_da: 0.65 },
    { phase: 2, discrimination: 1.2, criterion: 'Expressão afetiva depressiva / embotamento subjetivo', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0118', 'depressao',
    'Você tem a sensação de ser um peso ou estorvo para as pessoas que convivem com você?',
    'likert5',
    { tdm: 1.3, distimia: 0.9, tpb_reg: 0.65, tb2: 0.55 },
    { phase: 2, discrimination: 1.45, criterion: 'Perceived burdensomeness (fator modulador de risco e culpa)', flags: ['perceived_burden'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0119', 'anedonia',
    'Você deixou de fazer planos para os próximos meses porque não consegue imaginar nada que lhe dê vontade de esperar pelo futuro?',
    'likert5',
    { tdm: 1.35, distimia: 1.1, tb2: 0.55, misto_da: 0.5 },
    { phase: 2, discrimination: 1.4, criterion: 'Anedonia antecipatória e desesperança', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0120', 'sono_energia',
    'Mesmo dormindo 8 horas ou mais, você acorda com a sensação de cansaço profundo, como se o sono não tivesse restaurado sua energia?',
    'likert5',
    { tdm: 1.05, distimia: 0.9, burnout: 0.95, sazonal_periparto: 0.65 },
    { phase: 2, discrimination: 1.2, criterion: 'Sono não restaurador (considerar também SAOS/tireoide)', flags: ['non_restorative_sleep'], temporalWindow: 'Últimas semanas' }
  ),
  core('Q0121', 'irritabilidade',
    'Pequenos ruídos, perguntas comuns ou imprevistos do dia a dia têm despertado uma irritação desproporcional que depois traz sensação de esgotamento ou culpa?',
    'likert5',
    { misto_da: 0.9, burnout: 0.9, tdpm: 0.75, tag: 0.7, tdm: 0.65, ciclotimia: 0.65 },
    { phase: 2, discrimination: 1.15, criterion: 'Irritabilidade disfórica', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0122', 'elevacao',
    'Em certos períodos, você sente que sua criatividade, senso de humor e disposição social disparam de maneira tão intensa que depois você se pergunta de onde veio tanta energia?',
    'likert5',
    { tb2: 1.4, ciclotimia: 1.25, tb1: 1.1 },
    { phase: 2, discrimination: 1.4, criterion: 'Hipomania / Ativação criativa e social episódica', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0123', 'impulsividade',
    'Você já entrou em discussões intensas, dirigiu de forma arriscada ou assumiu compromissos impossíveis durante fases em que estava se sentindo eufórico(a) ou muito agitado(a)?',
    'likert5',
    { tb1: 1.55, tb2: 0.95, ciclotimia: 0.55 },
    { phase: 3, discrimination: 1.45, criterion: 'Impulsividade episódica ligada à ativação do humor', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0124', 'curso_ciclos',
    'Na semana antes da menstruação, além da oscilação emocional, você nota sintomas físicos intensos como inchaço, sensibilidade mamária, dores articulares ou mudança acentuada de sono/apetite?',
    'likert5',
    { tdpm: 1.65 },
    { phase: 3, discrimination: 1.45, criterion: 'DSM-5-TR TDPM Critério C (Sintomas físicos somáticos lúteos)', temporalWindow: 'Ciclos menstruais' }
  ),
  core('Q0125', 'curso_ciclos',
    'Nos meses de outono/inverno, além do desânimo, você sente aumento fora do comum de sono, vontade de se isolar e desejo intenso por doces ou massas?',
    'likert5',
    { sazonal_periparto: 1.95 },
    { phase: 3, discrimination: 1.55, criterion: 'Sintomas neurovegetativos atípicos do Padrão Sazonal', temporalWindow: 'Últimos anos' }
  ),
  core('Q0126', 'curso_ciclos',
    'No período gestacional ou pós-parto, você sentiu tristeza persistente por mais de 2 semanas, culpa intensa sobre a maternidade ou medo paralisante de não conseguir cuidar do bebê?',
    'likert5',
    { sazonal_periparto: 2.1, tdm: 0.85, tag: 0.5 },
    { phase: 3, discrimination: 1.7, criterion: 'Diferenciação de Depressão Pós-Parto vs. Baby Blues (< 2 semanas)', temporalWindow: 'Período periparto' }
  ),
  core('Q0127', 'diferencial_contexto',
    'Você sente que a sobrecarga constante de metas, cobranças ou ambiente tóxico no trabalho é a principal raiz do seu estado emocional atual?',
    'likert5',
    { burnout: 1.65, luto_adaptacao: 0.45 },
    { phase: 2, discrimination: 1.45, criterion: 'Atribuição ocupacional crônica (Burnout QD85)', temporalWindow: 'Últimos meses' }
  ),
  core('Q0128', 'diferencial_contexto',
    'Você teve recentemente uma mudança brusca na vida (término, mudança de cidade, perda financeira ou diagnóstico médico) e sente que ainda não conseguiu se adaptar emocionalmente?',
    'likert5',
    { luto_adaptacao: 1.75, misto_da: 0.45 },
    { phase: 2, discrimination: 1.45, criterion: 'CID-11 6B43: Transtorno de Adaptação', temporalWindow: 'Últimos 3 meses' }
  ),
  core('Q0129', 'organico_seguranca',
    'Você já realizou exames laboratoriais de rotina no último ano (como TSH, hemograma, vitamina B12, vitamina D e ferritina) que apresentaram alterações não tratadas?',
    'binary',
    {},
    { phase: 2, discrimination: 1.35, criterion: 'Passo 0: Alterações laboratoriais com impacto neuropsiquiátrico', flags: ['organic_lab_abnormal', 'organic_flag'], temporalWindow: 'Último ano' }
  ),
  core('Q0130', 'organico_seguranca',
    'Você tem crises de pânico súbitas (pico de medo intenso em poucos minutos, falta de ar, coração disparado, sensação de desmaio ou medo de morrer)?',
    'likert5',
    { tag: 1.15, misto_da: 0.75, tb2: 0.35 },
    { phase: 2, discrimination: 1.35, criterion: 'Comorbidade / Especificador com ataques de pânico', temporalWindow: 'Últimos meses' }
  ),
  core('Q0131', 'organico_seguranca',
    'Você convive com pensamentos intrusivos indesejados e repetitivos acompanhados de rituais mentais ou comportamentais (checagens, limpeza, contagens) que consomem mais de 1 hora por dia?',
    'likert5',
    { tag: 0.6, misto_da: 0.5 },
    { phase: 3, discrimination: 1.35, criterion: 'Rastreio de comorbidade obsessivo-compulsiva (TOC 6B20)', flags: ['ocd_screen'], temporalWindow: 'Últimos meses' }
  ),
  core('Q0132', 'organico_seguranca',
    'Você passou por um evento traumático marcante e hoje sofre com flashbacks vívidos, pesadelos recorrentes, evitação intensa ou sensação constante de alerta/perigo?',
    'likert5',
    { misto_da: 0.55, tag: 0.65, tpb_reg: 0.55, luto_adaptacao: 0.5 },
    { phase: 3, discrimination: 1.4, criterion: 'Rastreio de comorbidade pós-traumática (TEPT 6B40 / TEPT-C 6B41)', flags: ['ptsd_screen'], temporalWindow: 'Último mês' }
  ),
  core('Q0133', 'atencao_funcional',
    'Você sente que conta hoje com ao menos uma pessoa de confiança (familiar, amigo ou parceiro) com quem pode conversar honestamente quando não está bem?',
    'binary',
    { tdm: -0.15, distimia: -0.15 },
    { phase: 3, discrimination: 0.9, criterion: 'Fator Protetivo: Rede de apoio social', flags: ['protective_support'], temporalWindow: 'Atual' }
  ),
  core('Q0134', 'atencao_funcional',
    'Você já faz ou já fez acompanhamento com psicólogo(a) ou psiquiatra anteriormente para sintomas parecidos com os atuais?',
    'binary',
    { tdm: 0.25, tb2: 0.25, tb1: 0.2, distimia: 0.25, tag: 0.2 },
    { phase: 3, discrimination: 0.85, criterion: 'Histórico de cuidado em saúde mental', flags: ['prior_care'], temporalWindow: 'Histórico clínico' }
  ),
  core('Q0135', 'cognicao_culpa',
    'Você sente que sua autoestima oscila drasticamente — em certas fases se achando extraordinário(a) e imbatível, e em outras se sentindo completamente inútil?',
    'likert5',
    { tb2: 1.35, tb1: 1.35, ciclotimia: 1.25, tpb_reg: 0.85 },
    { phase: 2, discrimination: 1.45, criterion: 'Polaridade da autoestima (Espectro Bipolar vs. TPB)', temporalWindow: 'Últimos anos' }
  ),
  core('Q0136', 'depressao',
    'Você acorda com a sensação de que o dia será longo demais e conta as horas para poder voltar para a cama e se desligar do mundo?',
    'likert5',
    { tdm: 1.35, distimia: 1.0, burnout: 0.75, tb2: 0.55 },
    { phase: 2, discrimination: 1.35, criterion: 'Fadiga existencial e evitação depressiva', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0137', 'elevacao',
    'Em períodos de ativação, você já falou ou enviou dezenas de mensagens seguidas no meio da madrugada com ideias que pareciam geniais na hora?',
    'likert5',
    { tb1: 1.5, tb2: 1.4, ciclotimia: 0.85 },
    { phase: 3, discrimination: 1.45, criterion: 'Pressão de fala/comunicação e redução do sono (Mania/Hipomania)', temporalWindow: 'Ao longo da vida' }
  ),
  core('Q0138', 'irritabilidade',
    'Você sente uma inquietação interna dolorosa — uma mistura de exaustão física com sensação de estar prestes a explodir por dentro?',
    'likert5',
    { tb2: 1.15, tb1: 1.0, misto_da: 1.05, burnout: 0.7, tag: 0.65 },
    { phase: 2, discrimination: 1.3, criterion: 'Disforia agitada / Estado misto', temporalWindow: 'Últimas semanas' }
  ),
  core('Q0139', 'curso_ciclos',
    'Você já teve períodos em que seu humor ficou estável e funcional por meses, seguidos sem aviso por uma mudança clara de energia, sono e visão de mundo?',
    'likert5',
    { tb2: 1.35, tb1: 1.25, tdm: 0.75, distimia: -0.65, tpb_reg: -0.45 },
    { phase: 2, discrimination: 1.45, criterion: 'Curso episódico com eutimia interepisódica', temporalWindow: 'Últimos anos' }
  ),
  core('Q0140', 'organico_seguranca',
    'O seu consumo de cafeína (café, energéticos, pré-treinos) ultrapassa 4 xícaras/doses por dia ou acontece no fim da tarde e à noite?',
    'likert5',
    {},
    { phase: 3, discrimination: 1.2, criterion: 'Passo 0: Cafeína excessiva mimetizando ansiedade, insônia e agitação', flags: ['substance_caffeine', 'organic_flag'], temporalWindow: 'Rotina atual' }
  )
];

/* =========================================================================
   CAMADA 2 — BANCO SEMIOLÓGICO EXPANDIDO (12 Domínios × 16 × 10 = 1.920)
   Cada domínio possui 10 lentes contextuais clinicamente distintas e
   16 manifestações sintomáticas ricas com pesos calibrados individualmente.
   Total: 140 + 1.920 = 2.060 perguntas únicas!
   ========================================================================= */

const DOMAIN_EXPANSION = [
  /* 1. HUMOR DEPRIMIDO & DESESPERANÇA (160 perguntas) */
  {
    domain: 'depressao',
    scale: 'likert5',
    lenses: [
      { id: 'd1_l1', prefix: 'Logo ao acordar, antes mesmo de iniciar as atividades do dia, você percebe', window: 'Ritmo matinal', bonus: { tdm: 0.18 } },
      { id: 'd1_l2', prefix: 'Quando o dia termina e o ritmo desacelera à noite, você costuma sentir', window: 'Período noturno', bonus: { misto_da: 0.12 } },
      { id: 'd1_l3', prefix: 'Mesmo tentando manter a aparência normal diante de outras pessoas, você carrega por dentro', window: 'Vivência interna', bonus: { distimia: 0.18 } },
      { id: 'd1_l4', prefix: 'Mesmo em dias em que algo positivo acontece, você continua sentindo no fundo', window: 'Persistência afetiva', bonus: { tdm: 0.2, luto_adaptacao: -0.1 } },
      { id: 'd1_l5', prefix: 'Durante sua rotina de trabalho ou estudos, você percebe continuamente', window: 'Contexto ocupacional', bonus: { burnout: 0.18 } },
      { id: 'd1_l6', prefix: 'Mesmo na companhia de amigos ou familiares queridos, você experimenta', window: 'Convívio social', bonus: { tdm: 0.15 } },
      { id: 'd1_l7', prefix: 'Nos fins de semana ou momentos livres sem obrigações urgentes, você nota', window: 'Tempo livre', bonus: { tdm: 0.15, burnout: -0.1 } },
      { id: 'd1_l8', prefix: 'Ao imaginar os próximos meses e o seu futuro pessoal, você sente predominar', window: 'Perspectiva futura', bonus: { tdm: 0.18, distimia: 0.18 } },
      { id: 'd1_l9', prefix: 'Ao longo dos últimos 2 anos ou mais, de maneira quase habitual, você reconhece em si', window: 'Curso crônico (≥ 2 anos)', bonus: { distimia: 0.35, ciclotimia: 0.1 } },
      { id: 'd1_l10', prefix: 'Em comparação com fases em que você estava emocionalmente bem, você identifica agora', window: 'Mudança vs. basal', bonus: { tdm: 0.22, tb2: 0.15 } }
    ],
    manifestations: [
      { id: 'd1_m1', text: 'uma tristeza densa e difícil de atribuir a um único motivo concreto', weights: { tdm: 1.0, distimia: 0.75, tb2: 0.45, misto_da: 0.45 } },
      { id: 'd1_m2', text: 'um sentimento de vazio emocional, como se as emoções estivessem anestesiadas', weights: { tdm: 0.95, distimia: 0.75, tpb_reg: 0.6, tb2: 0.4 } },
      { id: 'd1_m3', text: 'um desânimo persistente que retira a leveza até das pequenas conquistas', weights: { tdm: 0.95, distimia: 0.85, misto_da: 0.5, burnout: 0.35 } },
      { id: 'd1_m4', text: 'uma vontade frequente de chorar sem um gatilho proporcional', weights: { tdm: 0.9, tdpm: 0.45, sazonal_periparto: 0.4, luto_adaptacao: 0.45 } },
      { id: 'd1_m5', text: 'a sensação de estar emocionalmente esgotado(a) antes mesmo de encarar as tarefas', weights: { burnout: 0.85, tdm: 0.8, distimia: 0.7 } },
      { id: 'd1_m6', text: 'um pessimismo silencioso de que os problemas atuais nunca vão melhorar', weights: { tdm: 1.0, distimia: 0.95, misto_da: 0.5 } },
      { id: 'd1_m7', text: 'uma dor emocional difusa no peito acompanhada de sensação de desamparo', weights: { tdm: 0.9, luto_adaptacao: 0.55, misto_da: 0.6, tpb_reg: 0.45 } },
      { id: 'd1_m8', text: 'a impressão de estar apenas cumprindo a rotina no piloto automático, sem presença real', weights: { tdm: 0.85, distimia: 0.85, burnout: 0.65 } },
      { id: 'd1_m9', text: 'uma sensação de desconexão interna, como se observasse a própria vida de longe', weights: { tdm: 0.8, distimia: 0.65, tpb_reg: 0.5, misto_da: 0.45 } },
      { id: 'd1_m10', text: 'uma dificuldade persistente de sentir conforto, alívio ou paz interior', weights: { tdm: 0.85, misto_da: 0.75, tag: 0.55, distimia: 0.75 } },
      { id: 'd1_m11', text: 'o peso de carregar um fardo invisível que deixa cada passo mais lento', weights: { tdm: 1.0, distimia: 0.8, tb2: 0.5 } },
      { id: 'd1_m12', text: 'um abatimento profundo que não cede mesmo após horas de descanso', weights: { tdm: 0.95, distimia: 0.8, burnout: 0.7, sazonal_periparto: 0.4 } },
      { id: 'd1_m13', text: 'uma sensação recorrente de derrota pessoal ou inadequação frente à vida', weights: { tdm: 0.95, distimia: 0.95, tpb_reg: 0.45 } },
      { id: 'd1_m14', text: 'uma melancolia constante que transforma pequenos obstáculos em tarefas impossíveis', weights: { tdm: 1.0, distimia: 0.8, tb2: 0.45 } },
      { id: 'd1_m15', text: 'uma sensação de solidão profunda mesmo quando há pessoas disponíveis por perto', weights: { tdm: 0.85, distimia: 0.75, tpb_reg: 0.65, luto_adaptacao: 0.5 } },
      { id: 'd1_m16', text: 'uma fragilidade emocional constante em que qualquer contrariedade parece derrubar seu ânimo', weights: { misto_da: 0.8, tdpm: 0.55, tdm: 0.75, tpb_reg: 0.6 } }
    ]
  },

  /* 2. ANEDONIA, PRAZER & MOTIVAÇÃO (160 perguntas) */
  {
    domain: 'anedonia',
    scale: 'likert5',
    lenses: [
      { id: 'd2_l1', prefix: 'Nas últimas duas semanas, você tem percebido com frequência', window: 'Últimas 2 semanas', bonus: { tdm: 0.2 } },
      { id: 'd2_l2', prefix: 'Em relação aos seus hobbies e passatempos favoritos de antes, hoje você nota', window: 'Lazer e hobbies', bonus: { tdm: 0.22, burnout: -0.1 } },
      { id: 'd2_l3', prefix: 'Quando amigos ou familiares convidam você para sair ou conversar, você sente logo', window: 'Vida social', bonus: { tdm: 0.15 } },
      { id: 'd2_l4', prefix: 'Ao pensar em projetos pessoais ou metas que antes animavam você, você percebe', window: 'Projetos pessoais', bonus: { distimia: 0.18 } },
      { id: 'd2_l5', prefix: 'Mesmo quando finalmente consegue ter tempo livre para descansar, você enfrenta', window: 'Tempo livre', bonus: { tdm: 0.2, burnout: -0.05 } },
      { id: 'd2_l6', prefix: 'Na rotina cotidiana dentro de casa e nas pequenas escolhas do dia, você nota', window: 'Cotidiano', bonus: { tdm: 0.2 } },
      { id: 'd2_l7', prefix: 'Em comparação com a disposição que você costumava ter no passado, hoje você sente', window: 'Comparação basal', bonus: { tdm: 0.2, tb2: 0.15 } },
      { id: 'd2_l8', prefix: 'No ambiente de trabalho ou nos estudos, você tem enfrentado cada vez mais', window: 'Trabalho/Estudos', bonus: { burnout: 0.25 } },
      { id: 'd2_l9', prefix: 'Durante os meses frios ou em fases prolongadas de queda de humor, você percebe', window: 'Fases de queda', bonus: { sazonal_periparto: 0.22, tb2: 0.15 } },
      { id: 'd2_l10', prefix: 'Ao longo de vários meses seguidos sem melhora duradoura, você reconhece em si', window: 'Curso prolongado', bonus: { distimia: 0.3 } }
    ],
    manifestations: [
      { id: 'd2_m1', text: 'uma perda marcante de prazer em atividades que antes traziam satisfação real', weights: { tdm: 1.05, distimia: 0.85, tb2: 0.55 } },
      { id: 'd2_m2', text: 'uma falta de impulso interno para começar tarefas, mesmo sabendo que são importantes', weights: { tdm: 0.9, distimia: 0.8, tdah: 0.55, burnout: 0.65 } },
      { id: 'd2_m3', text: 'a sensação de que comemorar conquistas ou momentos bons perdeu o brilho emocional', weights: { tdm: 1.0, distimia: 0.85, tb2: 0.5 } },
      { id: 'd2_m4', text: 'uma vontade persistente de cancelar compromissos para permanecer isolado(a)', weights: { tdm: 0.95, distimia: 0.75, misto_da: 0.55, burnout: 0.5 } },
      { id: 'd2_m5', text: 'uma dificuldade real de antecipar qualquer coisa boa no restante da semana', weights: { tdm: 1.0, distimia: 0.9, misto_da: 0.5 } },
      { id: 'd2_m6', text: 'uma indiferença afetiva em relação a assuntos que costumavam despertar curiosidade', weights: { tdm: 0.95, distimia: 0.85, burnout: 0.5 } },
      { id: 'd2_m7', text: 'a sensação de precisar se forçar artificialmente para sorrir ou demonstrar entusiasmo', weights: { tdm: 0.9, distimia: 0.85, burnout: 0.6 } },
      { id: 'd2_m8', text: 'um abandono gradual de músicas, leituras, esportes ou encontros que faziam parte de você', weights: { tdm: 1.0, distimia: 0.8, tb2: 0.5, luto_adaptacao: 0.4 } },
      { id: 'd2_m9', text: 'uma redução perceptível do interesse afetivo ou sexual em comparação ao seu normal', weights: { tdm: 0.95, distimia: 0.75, burnout: 0.55, tb2: 0.45 } },
      { id: 'd2_m10', text: 'a sensação de que tudo exige esforço excessivo para gerar quase nenhuma recompensa', weights: { tdm: 1.0, distimia: 0.85, burnout: 0.7 } },
      { id: 'd2_m11', text: 'uma tendência a passar horas rolando telas ou deitado(a) sem sentir descanso nem prazer', weights: { tdm: 0.85, distimia: 0.75, burnout: 0.6, tdah: 0.35 } },
      { id: 'd2_m12', text: 'uma dificuldade de se envolver emocionalmente em conversas que antes eram prazerosas', weights: { tdm: 0.9, distimia: 0.8, luto_adaptacao: 0.45 } },
      { id: 'd2_m13', text: 'uma sensação de apatia diante de metas financeiras, profissionais ou pessoais', weights: { tdm: 0.9, distimia: 0.85, burnout: 0.75 } },
      { id: 'd2_m14', text: 'a impressão de que o prazer pela comida e pelos pequenos rituais diários desapareceu', weights: { tdm: 0.95, luto_adaptacao: 0.45, distimia: 0.65 } },
      { id: 'd2_m15', text: 'uma procrastinação causada por esgotamento afetivo e falta de sentido, não por preguiça', weights: { tdm: 0.85, burnout: 0.8, distimia: 0.75 } },
      { id: 'd2_m16', text: 'uma sensação de distanciamento das pessoas que você ama, mesmo querendo se importar', weights: { tdm: 0.9, distimia: 0.75, burnout: 0.55, sazonal_periparto: 0.45 } }
    ]
  },

  /* 3. ELEVAÇÃO DE HUMOR, EUFORIA & ENERGIA (160 perguntas) */
  {
    domain: 'elevacao',
    scale: 'likert5',
    lenses: [
      { id: 'd3_l1', prefix: 'Ao longo da sua vida, já houve fases de vários dias seguidos em que você experimentou', window: 'Episódios ≥ 4 dias', bonus: { tb2: 0.25, tb1: 0.2 } },
      { id: 'd3_l2', prefix: 'Em episódios marcantes que duraram uma semana ou mais, você chegou a vivenciar', window: 'Episódios ≥ 7 dias', bonus: { tb1: 0.35, tb2: -0.05 } },
      { id: 'd3_l3', prefix: 'Pessoas próximas já comentaram que, em determinados períodos, perceberam em você', window: 'Observação de terceiros', bonus: { tb2: 0.25, tb1: 0.25 } },
      { id: 'd3_l4', prefix: 'Logo após sair de semanas de desânimo, você já viveu uma virada repentina trazendo', window: 'Virada de polaridade', bonus: { tb2: 0.3, tb1: 0.2, ciclotimia: 0.2 } },
      { id: 'd3_l5', prefix: 'Mesmo dormindo muito menos horas do que o habitual, você já passou por fases sentindo', window: 'Menos sono + energia', bonus: { tb1: 0.3, tb2: 0.3 } },
      { id: 'd3_l6', prefix: 'Em momentos de grande empolgação fora do seu padrão costumeiro, você sentiu', window: 'Mudança do basal', bonus: { tb2: 0.2, ciclotimia: 0.2 } },
      { id: 'd3_l7', prefix: 'No trabalho, nos estudos ou em projetos criativos, você já viveu picos passageiros com', window: 'Produtividade atípica', bonus: { tb2: 0.25, ciclotimia: 0.2 } },
      { id: 'd3_l8', prefix: 'No convívio social e nas conversas em grupo, você já passou por períodos com', window: 'Expansividade social', bonus: { tb1: 0.2, tb2: 0.2 } },
      { id: 'd3_l9', prefix: 'Nos últimos 2 anos, em ondas recorrentes de duração moderada, você tem notado', window: 'Flutuações recorrentes', bonus: { ciclotimia: 0.35, tb2: 0.15 } },
      { id: 'd3_l10', prefix: 'Mesmo sem uso de estimulantes ou cafeína em excesso, você já sentiu surgir espontaneamente', window: 'Elevação autônoma', bonus: { tb1: 0.25, tb2: 0.25, tdm: -0.15 } }
    ],
    manifestations: [
      { id: 'd3_m1', text: 'uma euforia expansiva e sensação de que nada poderia dar errado', weights: { tb1: 1.15, tb2: 0.95, ciclotimia: 0.65, tdm: -0.25 } },
      { id: 'd3_m2', text: 'um salto abrupto de energia física que fazia o dia parecer curto demais para tantas ideias', weights: { tb1: 1.1, tb2: 1.1, ciclotimia: 0.75, tdm: -0.2 } },
      { id: 'd3_m3', text: 'uma fala tão acelerada e intensa que outras pessoas tinham dificuldade para interromper', weights: { tb1: 1.15, tb2: 1.0, ciclotimia: 0.6 } },
      { id: 'd3_m4', text: 'uma autoconfiança inflada muito acima do seu jeito habitual de se enxergar', weights: { tb1: 1.15, tb2: 0.95, ciclotimia: 0.65 } },
      { id: 'd3_m5', text: 'uma enxurrada de pensamentos velozes saltando de um assunto para outro sem pausa', weights: { tb1: 1.1, tb2: 1.05, ciclotimia: 0.65, tdah: 0.25 } },
      { id: 'd3_m6', text: 'uma necessidade irresistível de iniciar vários projetos ambiciosos simultaneamente', weights: { tb1: 1.05, tb2: 1.1, ciclotimia: 0.75 } },
      { id: 'd3_m7', text: 'uma disposição social sem filtros, aproximando-se de pessoas ou fazendo convites impulsivos', weights: { tb1: 1.1, tb2: 0.95, ciclotimia: 0.65 } },
      { id: 'd3_m8', text: 'uma sensação de clareza mental exacerbada e brilho criativo fora do comum', weights: { tb2: 1.1, ciclotimia: 0.85, tb1: 0.95 } },
      { id: 'd3_m9', text: 'uma agitação prazerosa no corpo que tornava difícil ficar parado(a) ou descansar', weights: { tb1: 1.05, tb2: 1.05, ciclotimia: 0.7 } },
      { id: 'd3_m10', text: 'uma sensação de invencibilidade que fazia você minimizar riscos reais ou limites financeiros', weights: { tb1: 1.25, tb2: 0.85, ciclotimia: 0.45 } },
      { id: 'd3_m11', text: 'uma vontade intensa de passar a madrugada planejando, escrevendo, reorganizando ou produzindo', weights: { tb1: 1.15, tb2: 1.15, ciclotimia: 0.75 } },
      { id: 'd3_m12', text: 'um humor contagiosamente exaltado, com piadas constantes e riso muito fácil fora do usual', weights: { tb1: 1.05, tb2: 0.95, ciclotimia: 0.7 } },
      { id: 'd3_m13', text: 'uma convicção passageira de ter talentos especiais ou soluções brilhantes que outros não entendiam', weights: { tb1: 1.25, tb2: 0.8, ciclotimia: 0.4 } },
      { id: 'd3_m14', text: 'um aumento acentuado do desejo sexual e busca por novidades intensas', weights: { tb1: 1.1, tb2: 0.95, ciclotimia: 0.6 } },
      { id: 'd3_m15', text: 'uma sensibilidade sensorial ampliada, sentindo músicas, cores e conversas com intensidade extrema', weights: { tb1: 1.05, tb2: 0.95, ciclotimia: 0.65 } },
      { id: 'd3_m16', text: 'uma impaciência com o ritmo lento das outras pessoas por sentir sua mente muito à frente', weights: { tb1: 1.05, tb2: 1.05, ciclotimia: 0.7 } }
    ]
  },

  /* 4. IRRITABILIDADE, AGITAÇÃO & ESTADOS MISTOS (160 perguntas) */
  {
    domain: 'irritabilidade',
    scale: 'likert5',
    lenses: [
      { id: 'd4_l1', prefix: 'Durante fases de humor alterado que duram vários dias seguidos, você costuma sentir', window: 'Episódio sustentado', bonus: { tb1: 0.2, tb2: 0.2 } },
      { id: 'd4_l2', prefix: 'Em momentos em que está triste ou desanimado(a), você sente ao mesmo tempo', window: 'Características mistas', bonus: { tb2: 0.25, misto_da: 0.2 } },
      { id: 'd4_l3', prefix: 'Na semana que antecede a menstruação (caso se aplique), você percebe intensificar-se', window: 'Fase pré-menstrual', bonus: { tdpm: 0.55 } },
      { id: 'd4_l4', prefix: 'No ambiente de trabalho sob cobrança contínua, você sente com frequência', window: 'Estresse laboral', bonus: { burnout: 0.3 } },
      { id: 'd4_l5', prefix: 'Em situações de frustração afetiva, crítica ou medo de rejeição, você sente explodir', window: 'Gatilho relacional', bonus: { tpb_reg: 0.35 } },
      { id: 'd4_l6', prefix: 'Mesmo diante de contrariedades pequenas e rotineiras em casa, você percebe', window: 'Cotidiano doméstico', bonus: { misto_da: 0.15, tag: 0.15 } },
      { id: 'd4_l7', prefix: 'Quando a mente está sobrecarregada por preocupações constantes, você sente', window: 'Sobrecarga ansiosa', bonus: { tag: 0.25, misto_da: 0.2 } },
      { id: 'd4_l8', prefix: 'No período noturno, quando tenta descansar mas o corpo não desliga, você experimenta', window: 'Hiperalerta noturno', bonus: { tb2: 0.15, tag: 0.15 } },
      { id: 'd4_l9', prefix: 'Em ciclos alternados ao longo dos últimos anos, sem causa externa proporcional, você vivencia', window: 'Ciclicidade autônoma', bonus: { ciclotimia: 0.3, tb2: 0.2 } },
      { id: 'd4_l10', prefix: 'Na percepção de familiares ou pessoas íntimas, eles costumam notar em você', window: 'Impacto interpessoal', bonus: { tb2: 0.15, tpb_reg: 0.15 } }
    ],
    manifestations: [
      { id: 'd4_m1', text: 'uma irritabilidade à flor da pele que transforma pequenos ruídos ou perguntas em gatilhos', weights: { misto_da: 0.75, burnout: 0.65, tag: 0.65, tdpm: 0.55, tb2: 0.55 } },
      { id: 'd4_m2', text: 'uma agitação interna desconfortável, como se houvesse eletricidade presa sob a pele', weights: { tb2: 0.9, tb1: 0.85, misto_da: 0.7, tag: 0.55 } },
      { id: 'd4_m3', text: 'uma mistura angustiante de choro fácil com pensamentos acelerados e inquietação motora', weights: { tb2: 0.95, tb1: 0.85, misto_da: 0.75, tpb_reg: 0.55 } },
      { id: 'd4_m4', text: 'uma impaciência explosiva que leva a respostas ríspidas seguidas de arrependimento', weights: { tpb_reg: 0.75, tb2: 0.7, burnout: 0.6, tdpm: 0.6, ciclotimia: 0.55 } },
      { id: 'd4_m5', text: 'uma raiva desproporcional difícil de frear no momento em que surge', weights: { tpb_reg: 0.9, tb1: 0.85, tb2: 0.65, tdpm: 0.55 } },
      { id: 'd4_m6', text: 'uma sensação constante de estar no limite da paciência, prestes a estourar', weights: { burnout: 0.8, tag: 0.75, misto_da: 0.75, tdpm: 0.55 } },
      { id: 'd4_m7', text: 'uma intolerância súbita à lentidão, erros simples ou opiniões contrárias das pessoas', weights: { tb1: 0.85, tb2: 0.8, burnout: 0.65, ciclotimia: 0.6 } },
      { id: 'd4_m8', text: 'uma tensão agitada em que você sente exaustão profunda mas não consegue relaxar o corpo', weights: { misto_da: 0.85, tb2: 0.75, tag: 0.75, burnout: 0.7 } },
      { id: 'd4_m9', text: 'um humor ácido, defensivo ou combativo muito diferente da sua calma habitual', weights: { tb1: 0.85, tb2: 0.8, tdpm: 0.6, burnout: 0.55 } },
      { id: 'd4_m10', text: 'uma necessidade física de andar de um lado para o outro ou mexer mãos e pernas sem parar', weights: { tb1: 0.75, tb2: 0.7, tag: 0.7, tdah: 0.65, tdm: 0.45 } },
      { id: 'd4_m11', text: 'uma sensação de sufocamento emocional misturada com vontade de romper tudo ao redor', weights: { tpb_reg: 0.85, tb2: 0.7, burnout: 0.6, misto_da: 0.6 } },
      { id: 'd4_m12', text: 'uma facilidade incomum para entrar em discussões acaloradas por detalhes pequenos', weights: { tb1: 0.85, tb2: 0.75, tpb_reg: 0.7, ciclotimia: 0.6 } },
      { id: 'd4_m13', text: 'uma disforia intensa — sensação de mal-estar interno agitado sem alegria nem paz', weights: { tb2: 0.9, misto_da: 0.85, tpb_reg: 0.75, tdm: 0.65 } },
      { id: 'd4_m14', text: 'um cansaço nervoso que piora quanto mais você tenta se forçar a ficar calmo(a)', weights: { tag: 0.8, misto_da: 0.8, burnout: 0.7, tb2: 0.55 } },
      { id: 'd4_m15', text: 'uma sobrecarga sensorial em que barulhos, luzes ou conversas simultâneas causam irritação aguda', weights: { burnout: 0.75, tag: 0.7, tdpm: 0.6, misto_da: 0.65, tb2: 0.5 } },
      { id: 'd4_m16', text: 'uma alternância rápida no mesmo dia entre irritação afiada e sensação de esvaziamento', weights: { tpb_reg: 0.85, ciclotimia: 0.75, tdpm: 0.6, misto_da: 0.55 } }
    ]
  },

  /* 5. SONO, RITMO CIRCADIANO & VITALIDADE (160 perguntas) */
  {
    domain: 'sono_energia',
    scale: 'likert5',
    lenses: [
      { id: 'd5_l1', prefix: 'Nas últimas semanas, durante a maioria das noites e dias, você tem enfrentado', window: 'Últimas semanas', bonus: { tdm: 0.15, tag: 0.15 } },
      { id: 'd5_l2', prefix: 'Em períodos em que seu humor cai ou fica mais pesado, você costuma apresentar', window: 'Fase depressiva', bonus: { tdm: 0.2, tb2: 0.15 } },
      { id: 'd5_l3', prefix: 'Em períodos de aceleração, empolgação ou irritabilidade intensa, você já experimentou', window: 'Fase de ativação', bonus: { tb1: 0.25, tb2: 0.25 } },
      { id: 'd5_l4', prefix: 'Quando sua rotina de horários muda (viagens, feriados ou trabalho até tarde), você nota rapidamente', window: 'Sensibilidade circadiana', bonus: { tb2: 0.2, ciclotimia: 0.2 } },
      { id: 'd5_l5', prefix: 'Durante os meses de outono/inverno ou dias mais escuros, você percebe com mais força', window: 'Sazonalidade', bonus: { sazonal_periparto: 0.45 } },
      { id: 'd5_l6', prefix: 'Nos dias que antecedem a menstruação (caso se aplique), você costuma vivenciar', window: 'Ciclo menstrual', bonus: { tdpm: 0.45 } },
      { id: 'd5_l7', prefix: 'Mesmo quando tem tempo livre e ambiente silencioso para descansar, você continua enfrentando', window: 'Oportunidade adequada', bonus: { tdm: 0.15, tag: 0.15 } },
      { id: 'd5_l8', prefix: 'Nos períodos de alta pressão profissional ou sobrecarga de metas, você passa a ter', window: 'Estresse ocupacional', bonus: { burnout: 0.25 } },
      { id: 'd5_l9', prefix: 'Há meses ou anos, de maneira recorrente na sua rotina, você convive com', window: 'Curso crônico', bonus: { distimia: 0.2, ciclotimia: 0.15 } },
      { id: 'd5_l10', prefix: 'Afetando diretamente sua disposição e estabilidade emocional, você tem percebido', window: 'Repercussão diurna', bonus: { tdm: 0.12, burnout: 0.12 } }
    ],
    manifestations: [
      { id: 'd5_m1', text: 'dificuldade prolongada para iniciar o sono devido à mente agitada por preocupações', weights: { tag: 0.9, misto_da: 0.8, burnout: 0.7, tdm: 0.6 } },
      { id: 'd5_m2', text: 'despertar precoce de madrugada com angústia e incapacidade de voltar a dormir', weights: { tdm: 1.0, misto_da: 0.65, burnout: 0.55 } },
      { id: 'd5_m3', text: 'necessidade excessiva de dormir 10 ou mais horas por dia e ainda sentir peso no corpo', weights: { tb2: 0.85, sazonal_periparto: 0.9, tdm: 0.8, distimia: 0.6 } },
      { id: 'd5_m4', text: 'noites de apenas 2 a 4 horas de sono seguidas de sensação de energia plena ao acordar', weights: { tb1: 1.35, tb2: 1.25, ciclotimia: 0.75, tdm: -0.35, tpb_reg: -0.3 } },
      { id: 'd5_m5', text: 'sono fragmentado com múltiplos despertares e sensação de exaustão ao amanhecer', weights: { tag: 0.75, tdm: 0.75, burnout: 0.75, misto_da: 0.7 } },
      { id: 'd5_m6', text: 'um cansaço físico intenso desde a manhã, como se os braços e pernas pesassem chumbo', weights: { tdm: 0.95, tb2: 0.8, sazonal_periparto: 0.8, distimia: 0.7 } },
      { id: 'd5_m7', text: 'troca espontânea do dia pela noite, ficando hiperativo(a) de madrugada sem sentir sono', weights: { tb1: 1.0, tb2: 1.0, ciclotimia: 0.8, tdah: 0.45 } },
      { id: 'd5_m8', text: 'perda evidente do apetite e do interesse em se alimentar regularmente', weights: { tdm: 0.9, luto_adaptacao: 0.6, tag: 0.45, misto_da: 0.5 } },
      { id: 'd5_m9', text: 'aumento abrupto de apetite, especialmente por carboidratos e doces para buscar alívio', weights: { sazonal_periparto: 0.85, tdpm: 0.8, tb2: 0.65, tdm: 0.6 } },
      { id: 'd5_m10', text: 'oscilação brusca de energia entre dias de total letargia e dias de hiperatividade intensa', weights: { tb2: 1.1, ciclotimia: 1.05, tb1: 0.95 } },
      { id: 'd5_m11', text: 'sonolência diurna persistente que prejudica a concentração mesmo após dormir várias horas', weights: { tdm: 0.7, sazonal_periparto: 0.7, distimia: 0.65, burnout: 0.6 } },
      { id: 'd5_m12', text: 'dificuldade extrema de sair da cama pela manhã por falta de energia física e emocional', weights: { tdm: 1.0, distimia: 0.85, tb2: 0.65, burnout: 0.6 } },
      { id: 'd5_m13', text: 'sensação de corpo exausto enquanto o cérebro continua acelerado em alta rotação', weights: { tb2: 0.85, misto_da: 0.85, tag: 0.8, burnout: 0.7 } },
      { id: 'd5_m14', text: 'irregularidade marcante nos horários de sono acompanhada de instabilidade no humor', weights: { ciclotimia: 0.9, tb2: 0.85, tb1: 0.75, tdah: 0.45 } },
      { id: 'd5_m15', text: 'fadiga persistente que reduz até a disposição para conversar ou cuidar da própria higiene', weights: { tdm: 1.05, tb2: 0.65, distimia: 0.75 } },
      { id: 'd5_m16', text: 'redução brusca da necessidade de descanso seguida, dias depois, por queda profunda de vigor', weights: { tb2: 1.15, tb1: 1.1, ciclotimia: 0.85 } }
    ]
  },

  /* 6. COGNIÇÃO, AUTOESTIMA & CULPA (160 perguntas) */
  {
    domain: 'cognicao_culpa',
    scale: 'likert5',
    lenses: [
      { id: 'd6_l1', prefix: 'Nas últimas semanas, ao avaliar a si mesmo(a) e suas escolhas, você tem sentido', window: 'Autoavaliação recente', bonus: { tdm: 0.2 } },
      { id: 'd6_l2', prefix: 'Quando comete um erro pequeno ou recebe uma crítica comum, você enfrenta logo', window: 'Reação a críticas', bonus: { tpb_reg: 0.2, distimia: 0.15 } },
      { id: 'd6_l3', prefix: 'Durante tarefas que exigem leitura, planejamento ou foco sustentado, você percebe', window: 'Demanda cognitiva', bonus: { tdah: 0.18, burnout: 0.15 } },
      { id: 'd6_l4', prefix: 'Ao tentar tomar decisões cotidianas ou profissionais, você sente rapidamente', window: 'Tomada de decisão', bonus: { tdm: 0.15, tag: 0.15 } },
      { id: 'd6_l5', prefix: 'No silêncio da noite, quando os pensamentos ficam sem distração, você enfrenta', window: 'Ruminação noturna', bonus: { tdm: 0.18, tag: 0.18 } },
      { id: 'd6_l6', prefix: 'Há anos, como uma voz crítica de fundo na sua vida, você carrega', window: 'Padrão crônico', bonus: { distimia: 0.35, tpb_reg: 0.15 } },
      { id: 'd6_l7', prefix: 'Diante das expectativas da família ou das pessoas próximas, você percebe em si', window: 'Relações familiares', bonus: { tdm: 0.15, misto_da: 0.12 } },
      { id: 'd6_l8', prefix: 'Em períodos em que o humor desce abruptamente, você passa a vivenciar', window: 'Queda de humor', bonus: { tb2: 0.2, tdm: 0.18 } },
      { id: 'd6_l9', prefix: 'No contexto de trabalho ou estudos, afetando sua confiança profissional, você nota', window: 'Desempenho', bonus: { burnout: 0.25 } },
      { id: 'd6_l10', prefix: 'Comparando sua clareza mental atual com períodos de bem-estar, você reconhece', window: 'Mudança cognitiva', bonus: { tdm: 0.2, burnout: 0.15 } }
    ],
    manifestations: [
      { id: 'd6_m1', text: 'sentimentos intensos de inutilidade ou de não estar à altura das exigências da vida', weights: { tdm: 1.05, distimia: 0.95, tb2: 0.5, luto_adaptacao: -0.25 } },
      { id: 'd6_m2', text: 'culpa desproporcional e ruminativa por acontecimentos passados ou falhas mínimas', weights: { tdm: 1.05, distimia: 0.85, misto_da: 0.65 } },
      { id: 'd6_m3', text: 'uma indecisão paralisante até em escolhas simples do dia a dia', weights: { tdm: 0.95, misto_da: 0.75, tag: 0.65, distimia: 0.75 } },
      { id: 'd6_m4', text: 'sensação de mente lenta ou nebulosa, exigindo releitura constante para entender textos', weights: { tdm: 0.95, burnout: 0.85, distimia: 0.75, tb2: 0.5 } },
      { id: 'd6_m5', text: 'autocrítica severa e implacável que desqualifica qualquer conquista pessoal', weights: { distimia: 1.0, tdm: 0.95, tpb_reg: 0.6 } },
      { id: 'd6_m6', text: 'esquecimentos frequentes de compromissos, palavras simples ou tarefas recém-combinadas', weights: { tdah: 0.8, burnout: 0.75, tdm: 0.7, tag: 0.6 } },
      { id: 'd6_m7', text: 'ciclos repetitivos de pensamentos negativos dos quais parece impossível escapar', weights: { tdm: 0.95, misto_da: 0.85, tag: 0.8, distimia: 0.8 } },
      { id: 'd6_m8', text: 'baixa autoestima crônica acompanhada da crença de ser inferior aos demais', weights: { distimia: 1.05, tdm: 0.9, tpb_reg: 0.6 } },
      { id: 'd6_m9', text: 'dificuldade de manter o fio do pensamento durante reuniões, aulas ou conversas longas', weights: { tdah: 0.85, tdm: 0.75, burnout: 0.75, tag: 0.65 } },
      { id: 'd6_m10', text: 'percepção distorcida de que as pessoas estariam melhor sem a sua presença ou ajuda', weights: { tdm: 1.1, tpb_reg: 0.65, tb2: 0.55, distimia: 0.8 } },
      { id: 'd6_m11', text: 'sensação de "branco mental" súbito quando precisa responder ou resolver algo sob pressão', weights: { tag: 0.85, burnout: 0.8, misto_da: 0.7, tdm: 0.55 } },
      { id: 'd6_m12', text: 'oscilação extrema entre se sentir extremamente capaz e logo depois se sentir um fracasso', weights: { tb2: 0.95, ciclotimia: 0.9, tpb_reg: 0.85, tb1: 0.8 } },
      { id: 'd6_m13', text: 'foco quase exclusivo nos aspectos negativos de qualquer situação, ignorando avanços', weights: { tdm: 0.95, distimia: 0.95, misto_da: 0.7 } },
      { id: 'd6_m14', text: 'cansaço mental acelerado após poucos minutos de concentração em tarefas intelectuais', weights: { burnout: 0.9, tdm: 0.85, distimia: 0.75, tdah: 0.55 } },
      { id: 'd6_m15', text: 'dúvida persistente sobre o próprio valor e sobre a própria identidade pessoal', weights: { tpb_reg: 1.0, distimia: 0.75, tdm: 0.65 } },
      { id: 'd6_m16', text: 'sensação de incapacidade profissional mesmo diante de tarefas que antes dominava bem', weights: { burnout: 1.0, tdm: 0.8, distimia: 0.6 } }
    ]
  },

  /* 7. IMPULSIVIDADE, RISCO & MUDANÇA COMPORTAMENTAL (160 perguntas) */
  {
    domain: 'impulsividade',
    scale: 'likert5',
    lenses: [
      { id: 'd7_l1', prefix: 'Durante fases de humor muito elevado, euforia ou excesso de energia, você já vivenciou', window: 'Fase elevada (TB)', bonus: { tb1: 0.3, tb2: 0.2 } },
      { id: 'd7_l2', prefix: 'Em momentos de angústia aguda, vazio ou medo de abandono, você já teve episódios de', window: 'Reatividade afetiva (TPB)', bonus: { tpb_reg: 0.4, tb1: -0.1 } },
      { id: 'd7_l3', prefix: 'Ao longo da vida, em momentos passageiros que depois geraram arrependimento, você já apresentou', window: 'Episódios passados', bonus: { tb1: 0.2, tb2: 0.2 } },
      { id: 'd7_l4', prefix: 'De forma recorrente desde a adolescência ou início da vida adulta, você reconhece em si', window: 'Padrão de traço', bonus: { tdah: 0.25, tpb_reg: 0.25 } },
      { id: 'd7_l5', prefix: 'Em situações de estresse financeiro, conflito ou sobrecarga emocional, você já recorreu a', window: 'Sob estresse', bonus: { tpb_reg: 0.18, ciclotimia: 0.15 } },
      { id: 'd7_l6', prefix: 'Pessoas próximas já demonstraram preocupação quando observaram em você', window: 'Observação externa', bonus: { tb1: 0.25, tb2: 0.15 } },
      { id: 'd7_l7', prefix: 'Em fases em que o sono diminuiu drasticamente e a mente acelerou, você já apresentou', window: 'Ativação + pouco sono', bonus: { tb1: 0.35, tb2: 0.25 } },
      { id: 'd7_l8', prefix: 'Sem avaliar adequadamente as consequências futuras naquele momento, você já viveu', window: 'Baixa inibição', bonus: { tb1: 0.2, tdah: 0.2 } },
      { id: 'd7_l9', prefix: 'Em ciclos alternados de altos e baixos nos últimos anos, você já percebeu em si', window: 'Oscilação cíclica', bonus: { ciclotimia: 0.3, tb2: 0.2 } },
      { id: 'd7_l10', prefix: 'Contrastando fortemente com sua prudência em fases tranquilas, você já protagonizou', window: 'Contraste com basal', bonus: { tb1: 0.3, tb2: 0.25, tdah: -0.15 } }
    ],
    manifestations: [
      { id: 'd7_m1', text: 'gastos compulsivos, compras desnecessárias ou dívidas assumidas por impulso', weights: { tb1: 1.1, tb2: 0.85, tpb_reg: 0.7, tdah: 0.55, ciclotimia: 0.55 } },
      { id: 'd7_m2', text: 'investimentos arriscados, apostas ou negócios precipitados sem análise prévia', weights: { tb1: 1.2, tb2: 0.9, ciclotimia: 0.5 } },
      { id: 'd7_m3', text: 'envolvimentos sexuais ou afetivos impulsivos com exposição a riscos evitáveis', weights: { tb1: 1.15, tb2: 0.85, tpb_reg: 0.85, ciclotimia: 0.5 } },
      { id: 'd7_m4', text: 'decisões profissionais drásticas tomadas de repente, como pedir demissão sem planejamento', weights: { tb1: 1.1, tb2: 0.85, tpb_reg: 0.75, burnout: 0.4 } },
      { id: 'd7_m5', text: 'direção imprudente, excesso de velocidade ou busca por adrenalina sem medir perigo', weights: { tb1: 1.15, tpb_reg: 0.75, tdah: 0.65, tb2: 0.7 } },
      { id: 'd7_m6', text: 'rompimentos bruscos de amizades ou relacionamentos no calor da emoção', weights: { tpb_reg: 1.1, tb1: 0.75, tb2: 0.65, ciclotimia: 0.55 } },
      { id: 'd7_m7', text: 'comentários duros, segredos ou opiniões sem filtro que depois geraram conflitos sérios', weights: { tb1: 1.0, tb2: 0.9, tdah: 0.65, tpb_reg: 0.6 } },
      { id: 'd7_m8', text: 'consumo exagerado e repentino de álcool ou outras substâncias para acompanhar o ritmo emocional', weights: { tb1: 0.95, tpb_reg: 0.85, tb2: 0.75 } },
      { id: 'd7_m9', text: 'compulsão alimentar súbita em momentos de vazio ou agitação emocional intensa', weights: { tpb_reg: 0.8, tdpm: 0.6, tb2: 0.55, tdm: 0.45 } },
      { id: 'd7_m10', text: 'compromissos grandiosos, viagens repentinas ou promessas difíceis de cumprir', weights: { tb1: 1.15, tb2: 1.0, ciclotimia: 0.7 } },
      { id: 'd7_m11', text: 'interrupção abrupta de tratamentos ou rotinas importantes por achar que já não precisava', weights: { tb1: 1.05, tb2: 0.95, ciclotimia: 0.65 } },
      { id: 'd7_m12', text: 'trocas súbitas e radicais de planos de vida, aparência ou círculo social em poucos dias', weights: { tpb_reg: 0.95, tb1: 0.95, tb2: 0.8, ciclotimia: 0.7 } },
      { id: 'd7_m13', text: 'mensagens, ligações ou confrontos impulsivos enviados de madrugada sem pensar nas consequências', weights: { tb1: 1.05, tpb_reg: 0.95, tb2: 0.85 } },
      { id: 'd7_m14', text: 'dificuldade acentuada de esperar, adiar recompensas ou tolerar tédio momentâneo', weights: { tdah: 0.95, tpb_reg: 0.7, ciclotimia: 0.65, tb2: 0.55 } },
      { id: 'd7_m15', text: 'exposição a discussões públicas ou conflitos intensos por se sentir invencível ou injustiçado(a)', weights: { tb1: 1.15, tpb_reg: 0.8, tb2: 0.7 } },
      { id: 'd7_m16', text: 'comportamentos excessivos de busca por prazer imediato que trouxeram prejuízo nos dias seguintes', weights: { tb1: 1.1, tb2: 0.85, tpb_reg: 0.8, ciclotimia: 0.6 } }
    ]
  },

  /* 8. CURSO LONGITUDINAL, DURAÇÃO & CICLOS (160 perguntas — lentes longitudinalmente universais!) */
  {
    domain: 'curso_ciclos',
    scale: 'likert5',
    lenses: [
      { id: 'd8_l1', prefix: 'Observando sua trajetória emocional nos últimos 2 anos ou mais, você reconhece', window: 'Últimos 2+ anos', bonus: { distimia: 0.12, ciclotimia: 0.12 } },
      { id: 'd8_l2', prefix: 'Quando relembra diferentes fases da sua vida adulta ou juventude, você identifica', window: 'Histórico de vida', bonus: { tb2: 0.12, tb1: 0.1 } },
      { id: 'd8_l3', prefix: 'Ao comparar como seus sintomas evoluem ao longo das semanas e meses, você percebe', window: 'Evolução temporal', bonus: { ciclotimia: 0.1, misto_da: 0.1 } },
      { id: 'd8_l4', prefix: 'Pensando na relação entre seu humor e os acontecimentos externos da rotina, você nota', window: 'Autonomia vs. gatilho', bonus: {} },
      { id: 'd8_l5', prefix: 'Ao analisar quanto tempo dura cada fase emocional antes de mudar, você observa', window: 'Duração episódica', bonus: { tb1: 0.1, tb2: 0.1 } },
      { id: 'd8_l6', prefix: 'Se fosse desenhar uma linha do tempo das suas oscilações recentes, você marcaria', window: 'Linha do tempo', bonus: {} },
      { id: 'd8_l7', prefix: 'Olhando para os padrões que mais se repetem na sua história emocional, você identifica', window: 'Recorrência', bonus: { tb2: 0.1, tdm: 0.1 } },
      { id: 'd8_l8', prefix: 'Ao refletir sobre o que precede ou acompanha suas mudanças de humor, você percebe', window: 'Fatores de curso', bonus: {} },
      { id: 'd8_l9', prefix: 'Pelo relato de pessoas que acompanham sua trajetória há bastante tempo, você reconhece', window: 'Visão longitudinal', bonus: { tb2: 0.12, distimia: 0.1 } },
      { id: 'd8_l10', prefix: 'Considerando como seu humor se comporta entre fases difíceis e tranquilas, você nota', window: 'Interepisódico', bonus: { tdm: 0.1, tb2: 0.1 } }
    ],
    manifestations: [
      { id: 'd8_m1', text: 'episódios bem delimitados de tristeza intensa que duram semanas ou meses e depois aliviam', weights: { tdm: 1.05, tb2: 0.8, distimia: -0.25 } },
      { id: 'd8_m2', text: 'um fundo contínuo de humor cinzento e cansaço que quase nunca some por mais de dois meses', weights: { distimia: 1.25, tdm: 0.25 } },
      { id: 'd8_m3', text: 'alternância recorrente entre fases produtivas/aceleradas de vários dias e fases depressivas prolongadas', weights: { tb2: 1.25, tb1: 0.85, ciclotimia: 0.75, tdm: -0.35 } },
      { id: 'd8_m4', text: 'crises intensas de elevação ou agitação que chegaram a durar mais de uma semana com grande impacto', weights: { tb1: 1.35, tb2: -0.3, tdm: -0.4 } },
      { id: 'd8_m5', text: 'uma montanha-russa contínua de altos e baixos moderados há anos, sem longos períodos totalmente estáveis', weights: { ciclotimia: 1.3, tb2: 0.5 } },
      { id: 'd8_m6', text: 'mudanças de humor que sobem e descem várias vezes no mesmo dia conforme eventos relacionais', weights: { tpb_reg: 1.2, tb1: -0.45, tb2: -0.35 } },
      { id: 'd8_m7', text: 'quedas emocionais previsíveis todos os anos nos meses mais frios ou com menos sol', weights: { sazonal_periparto: 1.35, tdm: 0.35, tb2: 0.35 } },
      { id: 'd8_m8', text: 'piora intensa e previsível na semana anterior à menstruação seguida de alívio claro após o início do fluxo', weights: { tdpm: 1.45 } },
      { id: 'd8_m9', text: 'início ou agravamento marcante de sintomas emocionais durante a gestação ou após o nascimento de um filho', weights: { sazonal_periparto: 1.4, tdm: 0.5, tb2: 0.4 } },
      { id: 'd8_m10', text: 'sintomas de esgotamento que surgem em sincronia direta com o ritmo de trabalho e recuam no afastamento', weights: { burnout: 1.25, tdm: -0.35 } },
      { id: 'd8_m11', text: 'sintomas que começaram claramente após um luto ou estressor específico e seguem ligados a esse evento', weights: { luto_adaptacao: 1.25, tdm: 0.2 } },
      { id: 'd8_m12', text: 'episódios de piora que surgem de repente mesmo quando tudo na vida externa estava organizado', weights: { tb1: 0.95, tb2: 1.0, tdm: 0.8, tpb_reg: -0.3, burnout: -0.3 } },
      { id: 'd8_m13', text: 'coexistência contínua de tristeza e preocupação ansiosa oscilando juntas ao longo das semanas', weights: { misto_da: 1.15, tag: 0.6, tdm: 0.55 } },
      { id: 'd8_m14', text: 'um padrão de inquietação e desatenção constante desde a infância, independente de estar triste ou alegre', weights: { tdah: 1.25, tdm: -0.2 } },
      { id: 'd8_m15', text: 'fases de hipomania leve que antes você interpretava apenas como "semanas de ótima produtividade"', weights: { tb2: 1.25, ciclotimia: 0.9, tdm: -0.3 } },
      { id: 'd8_m16', text: 'sobreposição de episódios depressivos mais graves em cima de um desânimo crônico que já existia há anos', weights: { distimia: 1.15, tdm: 0.95 } }
    ]
  },

  /* 9. ANSIEDADE, TENSÃO & PREOCUPAÇÃO (160 perguntas) */
  {
    domain: 'ansiedade',
    scale: 'likert5',
    lenses: [
      { id: 'd9_l1', prefix: 'Na maior parte dos dias nos últimos 6 meses, você tem convivido com', window: 'Curso ≥ 6 meses', bonus: { tag: 0.3 } },
      { id: 'd9_l2', prefix: 'Ao mesmo tempo em que sente desânimo ou cansaço emocional, você percebe', window: 'Coocorrência depressiva', bonus: { misto_da: 0.3 } },
      { id: 'd9_l3', prefix: 'Ao pensar em assuntos do cotidiano como finanças, saúde ou família, você sente', window: 'Temas cotidianos', bonus: { tag: 0.25 } },
      { id: 'd9_l4', prefix: 'Na hora de tentar relaxar no fim do dia ou antes de dormir, você experimenta', window: 'Horário de repouso', bonus: { tag: 0.2, misto_da: 0.15 } },
      { id: 'd9_l5', prefix: 'Diante de prazos, e-mails ou responsabilidades no trabalho, você nota', window: 'Pressão laboral', bonus: { burnout: 0.25, tag: 0.15 } },
      { id: 'd9_l6', prefix: 'Em situações incertas nas quais você não tem controle total do resultado, você enfrenta', window: 'Incerteza', bonus: { tag: 0.25 } },
      { id: 'd9_l7', prefix: 'Mesmo quando não existe nenhuma ameaça imediata acontecendo, você sente', window: 'Hiperalerta basal', bonus: { tag: 0.25, misto_da: 0.15 } },
      { id: 'd9_l8', prefix: 'Na semana pré-menstrual ou em fases de alteração hormonal (se aplicável), você percebe agravar-se', window: 'Oscilação hormonal', bonus: { tdpm: 0.4 } },
      { id: 'd9_l9', prefix: 'Quando teme conflito, avaliação negativa ou distanciamento afetivo, você sente intensificar-se', window: 'Contexto interpessoal', bonus: { tpb_reg: 0.2, tag: 0.15 } },
      { id: 'd9_l10', prefix: 'Nas últimas semanas, interferindo diretamente no seu bem-estar físico e foco, você observa', window: 'Impacto recente', bonus: { misto_da: 0.2, tag: 0.15 } }
    ],
    manifestations: [
      { id: 'd9_m1', text: 'preocupações excessivas que saltam de um problema para outro sem dar trégua', weights: { tag: 1.15, misto_da: 0.8 } },
      { id: 'd9_m2', text: 'uma sensação constante de apreensão, como se uma notícia ruim fosse chegar a qualquer instante', weights: { tag: 1.15, misto_da: 0.8 } },
      { id: 'd9_m3', text: 'tensão muscular persistente na nuca, ombros, costas ou mandíbula cerrada', weights: { tag: 1.05, burnout: 0.65, misto_da: 0.7 } },
      { id: 'd9_m4', text: 'sintomas autonômicos frequentes como palpitações, aperto no peito, falta de ar ou nó no estômago', weights: { tag: 1.1, misto_da: 0.75 } },
      { id: 'd9_m5', text: 'uma inquietação interna constante que impede você de aproveitar momentos tranquilos', weights: { tag: 1.05, misto_da: 0.8, tb2: 0.4, tdah: 0.4 } },
      { id: 'd9_m6', text: 'necessidade repetitiva de checar informações ou pedir garantias para tentar acalmar a mente', weights: { tag: 1.05, misto_da: 0.65 } },
      { id: 'd9_m7', text: 'dificuldade de desligar pensamentos sobre "e se algo der errado?" mesmo estando exausto(a)', weights: { tag: 1.15, misto_da: 0.85, burnout: 0.55 } },
      { id: 'd9_m8', text: 'fatigabilidade rápida provocada pelo esforço mental contínuo de ficar em estado de alerta', weights: { tag: 0.95, burnout: 0.75, misto_da: 0.8, tdm: 0.5 } },
      { id: 'd9_m9', text: 'desconforto gastrointestinal recorrente (gastrite nervosa, enjoo ou alteração intestinal) ligado ao nervosismo', weights: { tag: 1.0, misto_da: 0.7, burnout: 0.5 } },
      { id: 'd9_m10', text: 'dificuldade de concentração porque a mente fica ocupada antecipando cenários catastróficos', weights: { tag: 1.1, misto_da: 0.8, tdah: -0.15 } },
      { id: 'd9_m11', text: 'sensação de estar sempre "ligado(a) no 220" por medo de esquecer algo ou falhar', weights: { tag: 1.0, burnout: 0.8, misto_da: 0.7 } },
      { id: 'd9_m12', text: 'evitação de tarefas, telefonemas ou conversas por receio exagerado do que pode acontecer', weights: { tag: 0.95, misto_da: 0.8, tdm: 0.55 } },
      { id: 'd9_m13', text: 'ondas súbitas de calor, suor frio, tontura leve ou formigamento durante picos de nervosismo', weights: { tag: 1.05, misto_da: 0.7 } },
      { id: 'd9_m14', text: 'irritabilidade provocada pela sensação constante de sobrecarga mental e urgência', weights: { tag: 0.9, burnout: 0.8, misto_da: 0.8 } },
      { id: 'd9_m15', text: 'desgaste emocional simultâneo em que ansiedade intensa acaba puxando desânimo e tristeza juntos', weights: { misto_da: 1.15, tag: 0.8, tdm: 0.65 } },
      { id: 'd9_m16', text: 'vigilância exagerada diante de pequenos sintomas físicos ou mudanças mínimas na rotina', weights: { tag: 1.05, misto_da: 0.65 } }
    ]
  },

  /* 10A. SUB-BLOCO DIFERENCIAL: BURNOUT OCUPACIONAL (60 perguntas) */
  {
    domain: 'diferencial_contexto',
    scale: 'likert5',
    lenses: [
      { id: 'd10a_l1', prefix: 'No seu ambiente profissional e nas entregas de trabalho atuais, você percebe', window: 'Contexto ocupacional', bonus: { burnout: 0.25 } },
      { id: 'd10a_l2', prefix: 'Nos últimos meses de sobrecarga de metas sem descanso adequado, você sente', window: 'Desgaste laboral', bonus: { burnout: 0.25 } },
      { id: 'd10a_l3', prefix: 'Ao pensar na manhã de segunda-feira ou nas demandas do seu emprego, você nota', window: 'Gatilho laboral', bonus: { burnout: 0.2 } },
      { id: 'd10a_l4', prefix: 'Ao comparar sua disposição durante o expediente com seu humor fora dele, você identifica', window: 'Contraste laboral', bonus: { burnout: 0.25, tdm: -0.1 } },
      { id: 'd10a_l5', prefix: 'Na relação cotidiana com chefias, colegas, prazos ou clientes, você enfrenta', window: 'Relações no trabalho', bonus: { burnout: 0.2 } },
      { id: 'd10a_l6', prefix: 'Quando observa a principal fonte do seu cansaço emocional atual, você reconhece', window: 'Origem ocupacional', bonus: { burnout: 0.2 } },
      { id: 'd10a_l7', prefix: 'Mesmo mantendo valores e afetos intactos na vida pessoal, no trabalho você percebe', window: 'Especificidade laboral', bonus: { burnout: 0.3, tdm: -0.15 } },
      { id: 'd10a_l8', prefix: 'Após semanas intensas de cobrança excessiva ou falta de reconhecimento, você sente', window: 'Sobrecarga crônica', bonus: { burnout: 0.25 } },
      { id: 'd10a_l9', prefix: 'No fim do expediente, ao tentar desligar a mente das pendências profissionais, você nota', window: 'Recuperação pós-trabalho', bonus: { burnout: 0.2 } },
      { id: 'd10a_l10', prefix: 'Em comparação com o início da sua trajetória nesse emprego ou função, você observa agora', window: 'Evolução profissional', bonus: { burnout: 0.2 } }
    ],
    manifestations: [
      { id: 'd10a_m1', text: 'exaustão física e emocional direcionada especificamente às exigências do emprego', weights: { burnout: 1.25, tdm: -0.1 } },
      { id: 'd10a_m2', text: 'cinismo crescente, frieza ou vontade de se distanciar de clientes, colegas ou chefias', weights: { burnout: 1.3 } },
      { id: 'd10a_m3', text: 'alívio perceptível do humor assim que consegue tirar férias ou se desligar do trabalho', weights: { burnout: 1.3, tdm: -0.45, distimia: -0.4 } },
      { id: 'd10a_m4', text: 'sensação de ineficácia profissional acompanhada de preservação do afeto fora do trabalho', weights: { burnout: 1.2, tdm: -0.3 } },
      { id: 'd10a_m5', text: 'aversão imediata ao tocar o celular do trabalho ou abrir planilhas e mensagens profissionais', weights: { burnout: 1.25 } },
      { id: 'd10a_m6', text: 'desgaste extremo por trabalhar além dos limites sem autonomia ou descanso reparador', weights: { burnout: 1.2 } }
    ]
  },

  /* 10B. SUB-BLOCO DIFERENCIAL: REGULAÇÃO EMOCIONAL / PADRÃO BORDERLINE (60 perguntas) */
  {
    domain: 'diferencial_contexto',
    scale: 'likert5',
    lenses: [
      { id: 'd10b_l1', prefix: 'Nos seus relacionamentos afetivos, amizades ou vínculos próximos, você enfrenta', window: 'Vínculos afetivos', bonus: { tpb_reg: 0.25 } },
      { id: 'd10b_l2', prefix: 'Diante de críticas, distanciamento ou silêncio de alguém importante, você sente', window: 'Sensibilidade relacional', bonus: { tpb_reg: 0.3 } },
      { id: 'd10b_l3', prefix: 'Ao analisar a rapidez com que suas emoções viram em questão de horas, você nota', window: 'Oscilações rápidas', bonus: { tpb_reg: 0.3, tb1: -0.15 } },
      { id: 'd10b_l4', prefix: 'Desde o final da adolescência ou início da vida adulta, você reconhece em sua história', window: 'Traço longitudinal', bonus: { tpb_reg: 0.3 } },
      { id: 'd10b_l5', prefix: 'Quando sente que um vínculo significativo pode estar ameaçado, você experimenta', window: 'Medo de abandono', bonus: { tpb_reg: 0.3 } },
      { id: 'd10b_l6', prefix: 'No calor de um desentendimento ou frustração interpessoal, você percebe', window: 'Conflitos', bonus: { tpb_reg: 0.25 } },
      { id: 'd10b_l7', prefix: 'Mesmo em períodos sem episódios longos de mania ou depressão de semanas, você vive', window: 'Diferencial TPB vs TB', bonus: { tpb_reg: 0.3, tb2: -0.15 } },
      { id: 'd10b_l8', prefix: 'Quando fica sozinho(a) sem validação emocional de pessoas próximas, você sente', window: 'Tolerância à solidão', bonus: { tpb_reg: 0.25 } },
      { id: 'd10b_l9', prefix: 'Ao observar a intensidade das suas reações emocionais no cotidiano, você identifica', window: 'Intensidade afetiva', bonus: { tpb_reg: 0.2 } },
      { id: 'd10b_l10', prefix: 'Na maneira como enxerga a si mesmo(a) e às pessoas ao seu redor, você percebe', window: 'Identidade e vínculos', bonus: { tpb_reg: 0.25 } }
    ],
    manifestations: [
      { id: 'd10b_m1', text: 'pânico ou angústia intensa diante da possibilidade de ser deixado(a) ou rejeitado(a)', weights: { tpb_reg: 1.35, tb2: -0.15 } },
      { id: 'd10b_m2', text: 'oscilações emocionais bruscas que duram horas após uma demora de mensagem, crítica ou conflito', weights: { tpb_reg: 1.35, tb1: -0.4, tb2: -0.35 } },
      { id: 'd10b_m3', text: 'alternância abrupta entre idealizar alguém como perfeito(a) e sentir profunda decepção ou raiva', weights: { tpb_reg: 1.3 } },
      { id: 'd10b_m4', text: 'sensação persistente de vazio afetivo acompanhada de busca urgente por validação externa', weights: { tpb_reg: 1.2, distimia: 0.35 } },
      { id: 'd10b_m5', text: 'explosões emocionais reativas seguidas de vergonha e medo de ter afastado quem você ama', weights: { tpb_reg: 1.25, ciclotimia: 0.3 } },
      { id: 'd10b_m6', text: 'instabilidade nos objetivos, valores ou imagem de si mesmo(a) dependendo de com quem convive', weights: { tpb_reg: 1.25 } }
    ]
  },

  /* 10C. SUB-BLOCO DIFERENCIAL: LUTO & ADAPTAÇÃO A ESTRESSORES (40 perguntas) */
  {
    domain: 'diferencial_contexto',
    scale: 'likert5',
    lenses: [
      { id: 'd10c_l1', prefix: 'Diante de uma perda significativa ou mudança brusca recente na sua vida, você tem sentido', window: 'Perda / Estressor', bonus: { luto_adaptacao: 0.3 } },
      { id: 'd10c_l2', prefix: 'Quando lembranças, datas ou lugares trazem à mente esse acontecimento difícil, você percebe', window: 'Gatilhos de lembrança', bonus: { luto_adaptacao: 0.3 } },
      { id: 'd10c_l3', prefix: 'Ao comparar sua dor atual com o valor que você ainda reconhece em si mesmo(a), você nota', window: 'Autoestima preservada', bonus: { luto_adaptacao: 0.25, tdm: -0.15 } },
      { id: 'd10c_l4', prefix: 'Nos meses seguintes a essa ruptura, falecimento ou mudança inesperada, você enfrenta', window: 'Adaptação temporal', bonus: { luto_adaptacao: 0.25 } },
      { id: 'd10c_l5', prefix: 'Mesmo conseguindo sorrir ou sentir afeto em alguns breves momentos, você continua vivendo', window: 'Reatividade preservada', bonus: { luto_adaptacao: 0.3, tdm: -0.15 } },
      { id: 'd10c_l6', prefix: 'Ao tentar reorganizar sua rotina após esse evento marcante, você sente', window: 'Reorganização', bonus: { luto_adaptacao: 0.25 } },
      { id: 'd10c_l7', prefix: 'Quando conversa sobre o motivo principal do seu sofrimento hoje, você identifica', window: 'Foco no evento', bonus: { luto_adaptacao: 0.25 } },
      { id: 'd10c_l8', prefix: 'Nos momentos de silêncio em que pensa naquilo que mudou ou foi perdido, você experimenta', window: 'Elaboração emocional', bonus: { luto_adaptacao: 0.25 } },
      { id: 'd10c_l9', prefix: 'Ao observar como seu humor oscila em ondas ligadas a essa experiência, você percebe', window: 'Ondas de dor', bonus: { luto_adaptacao: 0.3 } },
      { id: 'd10c_l10', prefix: 'Refletindo sobre o impacto dessa perda ou transição difícil no seu cotidiano, você sente', window: 'Impacto adaptativo', bonus: { luto_adaptacao: 0.25 } }
    ],
    manifestations: [
      { id: 'd10c_m1', text: 'saudade dolorosa e ondas de choro concentradas nas lembranças de uma pessoa ou fase perdida', weights: { luto_adaptacao: 1.35, tdm: -0.15 } },
      { id: 'd10c_m2', text: 'dificuldade de aceitar uma mudança brusca ou ruptura recente, mantendo o foco mental no evento', weights: { luto_adaptacao: 1.3 } },
      { id: 'd10c_m3', text: 'sofrimento intenso ligado a um estressor concreto, mas com sensação preservada de valor próprio', weights: { luto_adaptacao: 1.25, tdm: -0.35 } },
      { id: 'd10c_m4', text: 'sensação de congelamento emocional após uma perda marcante, com dificuldade de imaginar a rotina sem aquilo', weights: { luto_adaptacao: 1.3, tdm: 0.3 } }
    ]
  },

  /* 11. ATENÇÃO (TDAH) & IMPACTO FUNCIONAL (160 perguntas) */
  {
    domain: 'atencao_funcional',
    scale: 'likert5',
    lenses: [
      { id: 'd11_l1', prefix: 'Desde a infância ou época escolar (antes dos 12 anos), você convive com', window: 'Desde a infância', bonus: { tdah: 0.45, tdm: -0.15 } },
      { id: 'd11_l2', prefix: 'Simultaneamente no trabalho/estudos E na organização de casa, você enfrenta', window: '≥ 2 ambientes', bonus: { tdah: 0.3 } },
      { id: 'd11_l3', prefix: 'Especificamente nas últimas semanas, durante esta fase emocional mais difícil, você passou a enfrentar', window: 'Início episódico recente', bonus: { tdm: 0.25, burnout: 0.2, tdah: -0.25 } },
      { id: 'd11_l4', prefix: 'Na administração de tarefas, prazos e rotinas diárias, você enfrenta com prejuízo claro', window: 'Gestão da rotina', bonus: { tdah: 0.15, burnout: 0.15 } },
      { id: 'd11_l5', prefix: 'Em reuniões, aulas ou conversas mais longas, você percebe com frequência', window: 'Foco sustentado', bonus: { tdah: 0.2 } },
      { id: 'd11_l6', prefix: 'Mesmo em dias em que seu humor está tranquilo e sem tristeza, você continua enfrentando', window: 'Independente do humor', bonus: { tdah: 0.4, tdm: -0.2 } },
      { id: 'd11_l7', prefix: 'Na sua vida doméstica, financeira e de autocuidado básico, você tem lidado com', window: 'Vida cotidiana', bonus: { tdm: 0.18, tdah: 0.15 } },
      { id: 'd11_l8', prefix: 'Na produtividade profissional ou rendimento acadêmico atual, você sente o impacto de', window: 'Rendimento', bonus: { burnout: 0.2, tdm: 0.18 } },
      { id: 'd11_l9', prefix: 'Na convivência com família, parceiro(a) ou amigos próximos, você tem enfrentado', window: 'Relações próximas', bonus: { tpb_reg: 0.15, tb2: 0.12 } },
      { id: 'd11_l10', prefix: 'Quando precisa organizar projetos de múltiplas etapas do início ao fim, você percebe', window: 'Funções executivas', bonus: { tdah: 0.25 } }
    ],
    manifestations: [
      { id: 'd11_m1', text: 'esquecimentos frequentes de compromissos, prazos, chaves ou recados importantes', weights: { tdah: 1.05, burnout: 0.5, tdm: 0.45, tag: 0.4 } },
      { id: 'd11_m2', text: 'dificuldade persistente para organizar etapas, priorizar tarefas e calcular o tempo necessário', weights: { tdah: 1.15, burnout: 0.45, tdm: 0.4 } },
      { id: 'd11_m3', text: 'distrabilidade fácil com barulhos externos ou pensamentos paralelos no meio de uma tarefa', weights: { tdah: 1.1, tag: 0.5, tb2: 0.45 } },
      { id: 'd11_m4', text: 'procrastinação crônica de tarefas chatas ou burocráticas seguida de correria de última hora', weights: { tdah: 1.15, burnout: 0.45, distimia: 0.4 } },
      { id: 'd11_m5', text: 'inquietação física ou mental constante, como se precisasse estar sempre fazendo algo', weights: { tdah: 1.05, tag: 0.55, tb2: 0.55, ciclotimia: 0.45 } },
      { id: 'd11_m6', text: 'tendência a interromper falas, terminar frases dos outros ou responder antes de ouvir tudo', weights: { tdah: 1.1, tb1: 0.5, tb2: 0.5 } },
      { id: 'd11_m7', text: 'erros frequentes por descuido em detalhes simples, mesmo dominando o conteúdo', weights: { tdah: 1.05, burnout: 0.55, tdm: 0.45 } },
      { id: 'd11_m8', text: 'queda clara na capacidade de cumprir demandas de trabalho que antes eram tranquilas', weights: { tdm: 0.95, burnout: 0.95, tb2: 0.6, misto_da: 0.6 } },
      { id: 'd11_m9', text: 'acúmulo de tarefas domésticas, contas ou mensagens não respondidas por exaustão emocional', weights: { tdm: 1.0, distimia: 0.85, burnout: 0.7, tdah: 0.55 } },
      { id: 'd11_m10', text: 'hiperfoco intenso em temas de interesse imediato enquanto tarefas essenciais ficam paradas', weights: { tdah: 1.15, tb2: 0.35 } },
      { id: 'd11_m11', text: 'dificuldade de manter rotinas estáveis de alimentação, horários e exercícios', weights: { tdm: 0.75, tdah: 0.75, ciclotimia: 0.7, distimia: 0.65 } },
      { id: 'd11_m12', text: 'necessidade de gastar o dobro do tempo habitual para entregar a mesma tarefa', weights: { tdm: 0.9, burnout: 0.9, distimia: 0.7, misto_da: 0.6 } },
      { id: 'd11_m13', text: 'abandono frequente de cursos, livros ou projetos pela metade após perder o estímulo inicial', weights: { tdah: 1.1, ciclotimia: 0.65, tb2: 0.55 } },
      { id: 'd11_m14', text: 'prejuízo perceptível na qualidade das relações por distanciamento, atrasos ou impulsividade', weights: { tdah: 0.75, tpb_reg: 0.75, tdm: 0.65, tb2: 0.6 } },
      { id: 'd11_m15', text: 'sensação de estar sempre "apagando incêndios" e atrasado(a) com a própria vida', weights: { tdah: 0.95, burnout: 0.8, tag: 0.65 } },
      { id: 'd11_m16', text: 'esforço extremo para manter a aparência de funcionalidade enquanto se sente esgotado(a) por dentro', weights: { tdm: 0.9, distimia: 0.85, burnout: 0.85, misto_da: 0.75 } }
    ]
  },

  /* 12A. SUB-BLOCO CLÍNICO: CONDIÇÕES ORGÂNICAS MIMETIZADORAS (80 perguntas) */
  {
    domain: 'organico_seguranca',
    scale: 'likert5',
    lenses: [
      { id: 'd12a_l1', prefix: 'Nos últimos meses, acompanhando as alterações do seu humor ou cansaço, você tem notado', window: 'Sinais clínicos', bonus: {} },
      { id: 'd12a_l2', prefix: 'Ao observar sinais físicos do seu corpo que merecem investigação médica, você identifica', window: 'Exclusão médica', bonus: {} },
      { id: 'd12a_l3', prefix: 'Ao acordar ou durante atividades físicas simples do cotidiano, você tem percebido', window: 'Sinais somáticos', bonus: {} },
      { id: 'd12a_l4', prefix: 'Mesmo em dias sem estresse emocional aparente, seu corpo tem apresentado', window: 'Base orgânica', bonus: {} },
      { id: 'd12a_l5', prefix: 'Pensando na sua saúde clínica geral e exames do último ano, você reconhece', window: 'Saúde clínica', bonus: {} },
      { id: 'd12a_l6', prefix: 'Como sinal físico que pode estar agravando sua fadiga ou irritabilidade, você nota', window: 'Fator somático', bonus: {} },
      { id: 'd12a_l7', prefix: 'Na comparação com sua saúde física de anos anteriores, você tem percebido agora', window: 'Mudança física', bonus: {} },
      { id: 'd12a_l8', prefix: 'Antes de atribuir tudo apenas a fatores psicológicos, você observa em si', window: 'Passo 0 clínico', bonus: {} },
      { id: 'd12a_l9', prefix: 'De forma persistente há várias semanas, interferindo na sua energia diária, você apresenta', window: 'Persistência somática', bonus: {} },
      { id: 'd12a_l10', prefix: 'Em paralelo às oscilações emocionais recentes, você também tem enfrentado', window: 'Coexistência clínica', bonus: {} }
    ],
    manifestations: [
      { id: 'd12a_m1', text: 'intolerância incomum ao frio, pele ressecada, queda de cabelo ou constipação junto com fadiga (sinais de hipotireoidismo)', weights: { _organic: 1.15 } },
      { id: 'd12a_m2', text: 'calor excessivo, tremores finos nas mãos, perda de peso involuntária ou pulso acelerado em repouso (sinais de hipertireoidismo)', weights: { _organic: 1.15, tag: 0.2 } },
      { id: 'd12a_m3', text: 'palidez, tontura ao levantar, falta de ar aos pequenos esforços ou cansaço físico extremo (sinais de anemia/ferritina baixa)', weights: { _organic: 1.05 } },
      { id: 'd12a_m4', text: 'formigamentos em mãos ou pés, esquecimento recente e fadiga persistente (possível deficiência de vitamina B12)', weights: { _organic: 1.05 } },
      { id: 'd12a_m5', text: 'ronco frequente, engasgos noturnos, dor de cabeça matinal ou sonolência pesada durante o dia (sinais de apneia do sono)', weights: { _organic: 1.15 } },
      { id: 'd12a_m6', text: 'dores crônicas (enxaqueca, fibromialgia, coluna ou dor pélvica) que drenam continuamente seu ânimo e sono', weights: { _organic: 0.85, tdm: 0.35, distimia: 0.35 } },
      { id: 'd12a_m7', text: 'oscilações de energia e irritabilidade ligadas a longos períodos de jejum ou alterações glicêmicas', weights: { _organic: 0.85 } },
      { id: 'd12a_m8', text: 'fadiga profunda e névoa mental iniciadas após uma infecção viral importante ou quadro inflamatório', weights: { _organic: 1.05 } }
    ]
  },

  /* 12B. SUB-BLOCO CLÍNICO: SUBSTÂNCIAS, MEDICAÇÕES & HÁBITOS BIOLÓGICOS (80 perguntas) */
  {
    domain: 'organico_seguranca',
    scale: 'likert5',
    lenses: [
      { id: 'd12b_l1', prefix: 'Na sua rotina semanal atual, influenciando diretamente sono e estabilidade emocional, você reconhece', window: 'Hábitos semanais', bonus: {} },
      { id: 'd12b_l2', prefix: 'Antes ou durante os períodos em que seu humor oscila mais fortemente, você nota', window: 'Fatores precipitantes', bonus: {} },
      { id: 'd12b_l3', prefix: 'Em momentos de grande tensão, insônia ou desânimo, você percebe acontecer', window: 'Uso para alívio', bonus: {} },
      { id: 'd12b_l4', prefix: 'Ao revisar fatores externos que podem estar mimetizando ou piorando seus sintomas, você identifica', window: 'Fatores confundidores', bonus: {} },
      { id: 'd12b_l5', prefix: 'Nos últimos meses, coincidindo com o agravamento da ansiedade ou instabilidade do humor, você vivencia', window: 'Coincidência temporal', bonus: {} },
      { id: 'd12b_l6', prefix: 'Na avaliação honesta do seu estilo de vida e consumos habituais, você observa', window: 'Estilo de vida', bonus: {} },
      { id: 'd12b_l7', prefix: 'Nos dias seguintes a excessos ou mudanças na rotina biológica, você costuma enfrentar', window: 'Rebote biológico', bonus: {} },
      { id: 'd12b_l8', prefix: 'Como fator modificável que merece atenção junto ao profissional de saúde, você identifica', window: 'Fatores moduladores', bonus: {} },
      { id: 'd12b_l9', prefix: 'Nos últimos 6 meses, interferindo na qualidade do seu descanso e humor, você percebe', window: 'Últimos 6 meses', bonus: {} },
      { id: 'd12b_l10', prefix: 'Ao observar o que mais desestabiliza seu equilíbrio emocional de um dia para o outro, você nota', window: 'Gatilhos biológicos', bonus: {} }
    ],
    manifestations: [
      { id: 'd12b_m1', text: 'uso de bebidas alcoólicas mais de duas vezes por semana ou para induzir sono e aliviar tensão', weights: { _organic: 1.1, _substance: 1.1 } },
      { id: 'd12b_m2', text: 'consumo recorrente de cannabis (maconha/THC) acompanhado de desmotivação, ansiedade ou oscilação de humor', weights: { _organic: 1.1, _substance: 1.1 } },
      { id: 'd12b_m3', text: 'uso elevado de cafeína, energéticos, termogênicos ou estimulantes que perturbam o sono e aumentam a inquietação', weights: { _organic: 0.95, _substance: 0.95, tag: 0.2 } },
      { id: 'd12b_m4', text: 'piora súbita da agitação, insônia ou irritabilidade após início ou aumento de corticoides ou antidepressivos', weights: { _organic: 1.0, tb2: 0.65, tb1: 0.6 } },
      { id: 'd12b_m5', text: 'falta quase total de exposição à luz solar natural durante a manhã e sedentarismo prolongado', weights: { sazonal_periparto: 0.55, tdm: 0.35, distimia: 0.3 } },
      { id: 'd12b_m6', text: 'uso prolongado e frequente de calmantes (benzodiazepínicos) com piora progressiva da memória ou do ânimo', weights: { _organic: 1.0, _substance: 1.0 } },
      { id: 'd12b_m7', text: 'variações hormonais marcantes (pós-parto, perimenopausa ou troca de anticoncepcional) coincidindo com os sintomas', weights: { _organic: 0.9, sazonal_periparto: 0.6, tdpm: 0.55 } },
      { id: 'd12b_m8', text: 'privação crônica de sono (menos de 6 horas por obrigação de trabalho/estudos) agravando irritabilidade e humor', weights: { _organic: 0.8, burnout: 0.55, ciclotimia: 0.35 } }
    ]
  }
];

/**
 * Constrói deterministicamente o banco completo de 2.060 perguntas únicas.
 */
export function buildQuestionBank() {
  const bank = [...CORE_QUESTIONS];
  let seq = bank.length + 1;

  for (const spec of DOMAIN_EXPANSION) {
    for (const lens of spec.lenses) {
      for (const m of spec.manifestations) {
        const id = `Q${String(seq).padStart(4, '0')}`;
        seq += 1;

        const combinedWeights = {};
        for (const [k, v] of Object.entries(m.weights)) {
          if (!k.startsWith('_')) {
            combinedWeights[k] = Number(v.toFixed(2));
          }
        }
        if (lens.bonus) {
          for (const [k, v] of Object.entries(lens.bonus)) {
            combinedWeights[k] = Number(((combinedWeights[k] || 0) + v).toFixed(2));
          }
        }

        const flags = [];
        if (m.weights._organic) flags.push('organic_flag');
        if (m.weights._substance) flags.push('substance_flag');

        bank.push({
          id,
          layer: 'expanded',
          domain: spec.domain,
          text: `${lens.prefix} ${m.text}?`,
          scale: spec.scale,
          weights: combinedWeights,
          phase: 3,
          discrimination: 1.0,
          criterion: `Semiologia — ${lens.window}`,
          instrument: null,
          safetyTrigger: null,
          flags,
          temporalWindow: lens.window,
          stemId: m.id,
          lensId: lens.id
        });
      }
    }
  }

  return bank;
}

export const QUESTION_BANK = buildQuestionBank();
export const QUESTION_MAP = new Map(QUESTION_BANK.map((q) => [q.id, q]));
