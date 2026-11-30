/**
 * Lúmen Humor — Configuração Clínica (DSM-5-TR & CID-11)
 * Catálogo nosológico, critérios nucleares, diferenciais prioritários,
 * e recursos oficiais de acolhimento e emergência.
 */

export const RESPONSE_SCALES = {
  likert5: {
    id: 'likert5',
    label: 'Frequência / Intensidade (0 a 4)',
    options: [
      { value: 0, label: 'Nunca / Não se aplica', short: 'Nunca', norm: 0.0 },
      { value: 1, label: 'Raramente / Muito leve', short: 'Raramente', norm: 0.25 },
      { value: 2, label: 'Às vezes / Moderado', short: 'Às vezes', norm: 0.5 },
      { value: 3, label: 'Frequentemente / Intenso', short: 'Frequente', norm: 0.75 },
      { value: 4, label: 'Quase sempre / Muito intenso', short: 'Quase sempre', norm: 1.0 }
    ]
  },
  phq4: {
    id: 'phq4',
    label: 'Últimas 2 semanas (0 a 3 — Padrão PHQ-9 / GAD-7)',
    options: [
      { value: 0, label: 'Nenhuma vez', short: 'Nenhuma', norm: 0.0 },
      { value: 1, label: 'Vários dias', short: 'Vários dias', norm: 0.33 },
      { value: 2, label: 'Mais da metade dos dias', short: '+ metade', norm: 0.67 },
      { value: 3, label: 'Quase todos os dias', short: 'Quase todo dia', norm: 1.0 }
    ]
  },
  binary: {
    id: 'binary',
    label: 'Histórico / Ocorrência (Sim / Não)',
    options: [
      { value: 0, label: 'Não', short: 'Não', norm: 0.0 },
      { value: 1, label: 'Em dúvida / Levemente', short: 'Talvez', norm: 0.4 },
      { value: 2, label: 'Sim, claramente', short: 'Sim', norm: 1.0 }
    ]
  },
  impairment4: {
    id: 'impairment4',
    label: 'Grau de Prejuízo Funcional (Padrão MDQ)',
    options: [
      { value: 0, label: 'Nenhum problema', short: 'Nenhum', norm: 0.0 },
      { value: 1, label: 'Problema pequeno', short: 'Pequeno', norm: 0.33 },
      { value: 2, label: 'Problema moderado', short: 'Moderado', norm: 0.67 },
      { value: 3, label: 'Problema grave', short: 'Grave', norm: 1.0 }
    ]
  }
};

export const CLINICAL_DOMAINS = [
  { id: 'depressao', name: 'Humor Deprimido & Desesperança', short: 'Humor Deprimido', axis: 'depressivo' },
  { id: 'anedonia', name: 'Anedonia, Prazer & Motivação', short: 'Prazer & Motivação', axis: 'depressivo' },
  { id: 'elevacao', name: 'Elevação de Humor, Euforia & Energia', short: 'Ativação & Euforia', axis: 'ativacao' },
  { id: 'irritabilidade', name: 'Irritabilidade, Agitação & Estados Mistos', short: 'Irritabilidade & Misto', axis: 'ativacao' },
  { id: 'sono_energia', name: 'Sono, Ritmo Circadiano & Vitalidade', short: 'Sono & Energia', axis: 'sono' },
  { id: 'cognicao_culpa', name: 'Cognição, Autoestima & Culpa', short: 'Cognição & Culpa', axis: 'depressivo' },
  { id: 'impulsividade', name: 'Impulsividade, Risco & Comportamento', short: 'Impulsividade & Risco', axis: 'ativacao' },
  { id: 'curso_ciclos', name: 'Curso Longitudinal, Duração & Ciclos', short: 'Curso & Ciclos', axis: 'oscilacao' },
  { id: 'ansiedade', name: 'Ansiedade, Tensão & Preocupação', short: 'Ansiedade', axis: 'ansiedade' },
  { id: 'diferencial_contexto', name: 'Trabalho (Burnout), Luto & Relações (TPB)', short: 'Contexto & Relações', axis: 'oscilacao' },
  { id: 'atencao_funcional', name: 'Atenção (TDAH) & Impacto Funcional', short: 'Atenção & Rotina', axis: 'funcional' },
  { id: 'organico_seguranca', name: 'Fatores Orgânicos, Substâncias & Segurança', short: 'Clínico & Segurança', axis: 'funcional' }
];

export const RADAR_AXES = [
  { id: 'depressivo', label: 'Polo Depressivo' },
  { id: 'ativacao', label: 'Ativação / Hipomania' },
  { id: 'ansiedade', label: 'Ansiedade' },
  { id: 'sono', label: 'Sono & Ritmo' },
  { id: 'oscilacao', label: 'Oscilação / Reatividade' },
  { id: 'funcional', label: 'Impacto Funcional' }
];

export const CONDITIONS = {
  tdm: {
    id: 'tdm',
    category: 'mood',
    name: 'Transtorno Depressivo Maior (TDM)',
    shortName: 'Depressão Maior',
    cid11: '6A70 / 6A71',
    dsm: 'DSM-5-TR: Transtorno Depressivo Maior',
    minDuration: '≥ 2 semanas consecutivas, na maior parte do dia',
    summary:
      'Caracterizado por episódio persistente de humor deprimido e/ou perda acentuada de interesse ou prazer (anedonia), acompanhado por alterações neurovegetativas (sono, apetite, energia), cognitivas (concentração, culpa, desesperança) e impacto funcional.',
    coreCriteria: [
      'Humor deprimido na maior parte do dia OU anedonia marcante (obrigatório ao menos 1)',
      'Pelo menos 5 de 9 sintomas (DSM-5-TR) / 5 de 10 sintomas incluindo desesperança (CID-11)',
      'Duração mínima de 2 semanas com sofrimento ou prejuízo funcional',
      'Ausência de histórico de episódio maníaco ou hipomaníaco ao longo da vida'
    ],
    keyDifferentials: ['Depressão Bipolar (TB-I / TB-II)', 'Distimia', 'Burnout (QD85)', 'Luto / Adaptação', 'Hipotireoidismo / Deficiência de B12'],
    consultationQuestions: [
      'Meus episódios costumam durar semanas ou já tive fases de energia elevada e pouca necessidade de sono?',
      'Quais exames clínicos (TSH, hemograma, vitamina B12, ferritina) devo fazer para descartar causas médicas?',
      'Qual combinação entre psicoterapia baseada em evidências e avaliação médica faz mais sentido para a minha gravidade atual?'
    ],
    priorLogOdds: -1.45
  },
  distimia: {
    id: 'distimia',
    category: 'mood',
    name: 'Transtorno Depressivo Persistente (Distimia)',
    shortName: 'Distimia',
    cid11: '6A72',
    dsm: 'DSM-5-TR: Transtorno Depressivo Persistente',
    minDuration: '≥ 2 anos em adultos (≥ 1 ano em jovens), sem pausa > 2 meses',
    summary:
      'Quadro depressivo de curso crônico e prolongado (2 anos ou mais), frequentemente percebido pela pessoa como "meu jeito normal de ser", com baixa energia persistente, pessimismo, baixa autoestima e cansaço emocional contínuo.',
    coreCriteria: [
      'Humor deprimido na maior parte dos dias por pelo menos 2 anos',
      'Pelo menos 2 sintomas associados (apetite, sono, fadiga, baixa autoestima, concentração, desesperança)',
      'Nunca ficou livre dos sintomas por mais de 2 meses seguidos nesse período',
      'Exclusão de episódios maníacos ou hipomaníacos prévios'
    ],
    keyDifferentials: ['Transtorno Depressivo Maior Recorrente', 'Ciclotimia', 'Burnout crônico', 'Traços de afetividade negativa'],
    consultationQuestions: [
      'Há quanto tempo considero esse humor rebaixado como meu "padrão normal"?',
      'Tenho períodos de piora aguda sobrepostos a esse fundo crônico (depressão dupla)?',
      'Que estratégias terapêuticas funcionam melhor para sintomas persistentes de longa data?'
    ],
    priorLogOdds: -1.65
  },
  tb1: {
    id: 'tb1',
    category: 'mood',
    name: 'Transtorno Bipolar Tipo I',
    shortName: 'Bipolar Tipo I',
    cid11: '6A60',
    dsm: 'DSM-5-TR: Transtorno Bipolar Tipo I',
    minDuration: '≥ 1 episódio maníaco de ≥ 7 dias (ou hospitalização/psicose)',
    summary:
      'Definido pela ocorrência de ao menos um episódio maníaco ao longo da vida — fase sustentada de humor elevado, expansivo ou intensamente irritável com aumento marcante de energia, necessidade reduzida de sono e prejuízo significativo ou comportamento de alto risco.',
    coreCriteria: [
      'Humor elevado, expansivo ou irritável + aumento anormal e persistente de energia/atividade',
      'Duração ≥ 7 dias (ou qualquer duração se houve hospitalização ou sintomas psicóticos)',
      '≥ 3 sintomas adicionais (≥ 4 se apenas irritável): redução da necessidade de sono, grandiosidade, logorreia, fuga de ideias, distrabilidade, impulsividade/risco',
      'Prejuízo social/ocupacional acentuado durante a fase elevada'
    ],
    keyDifferentials: ['Transtorno Bipolar Tipo II', 'Transtorno Esquizoafetivo', 'Personalidade Borderline', 'Mania induzida por substâncias/corticoides'],
    consultationQuestions: [
      'Já tive episódios em que dormi 2 a 4 horas e acordei com energia excessiva por vários dias seguidos?',
      'Como diferenciar com segurança uma fase maníaca/mista de ansiedade grave ou estresse extremo?',
      'Por que é fundamental avaliar o espectro bipolar antes de iniciar qualquer antidepressivo isolado?'
    ],
    priorLogOdds: -2.05
  },
  tb2: {
    id: 'tb2',
    category: 'mood',
    name: 'Transtorno Bipolar Tipo II',
    shortName: 'Bipolar Tipo II',
    cid11: '6A61',
    dsm: 'DSM-5-TR: Transtorno Bipolar Tipo II',
    minDuration: '≥ 1 episódio hipomaníaco (≥ 4 dias) + ≥ 1 episódio depressivo maior',
    summary:
      'Alternância entre episódios depressivos maiores e períodos de hipomania (≥ 4 dias de energia aumentada, menos sono, aceleração e sociabilidade/produtividade acima do basal, observáveis por outros, mas sem psicose nem hospitalização). Frequentemente confundido inicialmente com depressão unipolar.',
    coreCriteria: [
      'Pelo menos 1 episódio hipomaníaco sustentado (≥ 4 dias consecutivos) com mudança clara observável por terceiros',
      'Pelo menos 1 episódio depressivo maior (≥ 2 semanas)',
      'Nunca apresentou episódio maníaco completo, psicose na fase elevada ou hospitalização por mania',
      'Atenção especial a depressão de início precoce (< 25 anos) ou agitação/virada após antidepressivos'
    ],
    keyDifferentials: ['Depressão Maior Unipolar', 'Ciclotimia', 'Personalidade Borderline (oscilações de horas)', 'TDAH em adultos'],
    consultationQuestions: [
      'Pessoas próximas já perceberam fases de 4 ou mais dias em que eu ficava muito mais falante, acelerado(a) ou produtivo(a) dormindo pouco?',
      'Já senti irritabilidade intensa, agitação ou insônia paradoxal ao usar antidepressivos no passado?',
      'Um diário longitudinal de humor e sono pode ajudar a confirmar o padrão das minhas oscilações?'
    ],
    priorLogOdds: -1.85
  },
  ciclotimia: {
    id: 'ciclotimia',
    category: 'mood',
    name: 'Transtorno Ciclotímico (Ciclotimia)',
    shortName: 'Ciclotimia',
    cid11: '6A62',
    dsm: 'DSM-5-TR: Transtorno Ciclotímico',
    minDuration: '≥ 2 anos de flutuações sub-sindrômicas sem pausa > 2 meses',
    summary:
      'Flutuação crônica do humor por pelo menos 2 anos, alternando numerosos períodos de sintomas hipomaníacos leves e sintomas depressivos leves que não chegam a preencher critérios completos de mania ou depressão maior grave.',
    coreCriteria: [
      'Múltiplos períodos com sintomas hipomaníacos leves e múltiplos períodos com sintomas depressivos por ≥ 2 anos',
      'Sintomas presentes em pelo menos metade do tempo, sem remissão > 2 meses seguidos',
      'Nunca preencheu critérios completos para episódio maníaco, hipomaníaco pleno ou depressivo maior',
      'Impacto perceptível na estabilidade emocional, rotina ou relacionamentos'
    ],
    keyDifferentials: ['Transtorno Bipolar Tipo II', 'Distimia', 'Personalidade Borderline', 'Oscilações induzidas por ritmo circadiano/substâncias'],
    consultationQuestions: [
      'Minhas oscilações têm um ritmo próprio (autônomo) ou acontecem quase sempre em reação imediata a conflitos interpessoais?',
      'A regularização do ciclo sono-vigília pode reduzir a amplitude dessas oscilações?',
      'Como monitorar o risco de evolução para episódios bipolares completos?'
    ],
    priorLogOdds: -1.95
  },
  misto_da: {
    id: 'misto_da',
    category: 'mood',
    name: 'Transtorno Misto Depressivo e de Ansiedade',
    shortName: 'Misto Depressivo-Ansioso',
    cid11: '6A73',
    dsm: 'Categoria oficial da CID-11 (sem código equivalente isolado no DSM-5-TR)',
    minDuration: '≥ 2 semanas com sintomas simultâneos de depressão e ansiedade',
    summary:
      'Quadro reconhecido oficialmente na CID-11 em que sintomas depressivos (desânimo, fadiga, perda de interesse) e ansiosos (preocupação excessiva, tensão, inquietação) coexistem na maioria dos dias com intensidade semelhante.',
    coreCriteria: [
      'Presença simultânea de sintomas depressivos e ansiosos na maioria dos dias por ≥ 2 semanas',
      'Nenhum dos dois polos predomina de forma isolada a ponto de explicar todo o quadro separadamente',
      'Sofrimento clinicamente significativo ou queda na qualidade de vida',
      'Ausência de episódios maníacos ou hipomaníacos'
    ],
    keyDifferentials: ['TDM com ansiedade proeminente', 'TAG com sintomas depressivos secundários', 'Transtorno de Adaptação'],
    consultationQuestions: [
      'Os sintomas de ansiedade começaram antes do desânimo ou ambos surgiram juntos?',
      'Qual eixo (ansiedade ou humor deprimido) traz mais prejuízo ao meu sono e rotina hoje?',
      'Quais intervenções psicoterapêuticas atuam simultaneamente em ruminação depressiva e preocupação ansiosa?'
    ],
    priorLogOdds: -1.55
  },
  tdpm: {
    id: 'tdpm',
    category: 'mood',
    name: 'Transtorno Disfórico Pré-Menstrual (TDPM)',
    shortName: 'TDPM',
    cid11: 'GA34.41',
    dsm: 'DSM-5-TR: Transtorno Disfórico Pré-Menstrual',
    minDuration: 'Padrão recorrente na fase lútea na maioria dos ciclos no último ano',
    summary:
      'Transtorno depressivo ligado à sensibilidade neuroendócrina ao ciclo menstrual: labilidade afetiva intensa, irritabilidade marcante, humor deprimido ou ansiedade na semana anterior à menstruação, com alívio nítido nos dias após o início do fluxo.',
    coreCriteria: [
      'Sintomas afetivos intensos concentrados na fase pré-menstrual (última semana antes do fluxo)',
      'Melhora clara poucos dias após o início da menstruação, ficando mínimos/ausentes na semana seguinte',
      'Prejuízo clinicamente significativo nas relações, trabalho ou bem-estar (muito além de TPM leve)',
      'Confirmação clínica padrão exige diário prospectivo de sintomas por 2 ciclos consecutivos'
    ],
    keyDifferentials: ['Exacerbação pré-menstrual de TDM/TB', 'TPM comum sem prejuízo grave', 'Alterações tireoidianas ou ginecológicas'],
    consultationQuestions: [
      'Posso acompanhar meus sintomas com um diário diário por 2 ciclos para confirmar o padrão pré-menstrual?',
      'Os sintomas desaparecem realmente após a menstruação ou permanecem em menor grau o mês inteiro?',
      'A avaliação conjunta com ginecologia e psiquiatria é indicada no meu caso?'
    ],
    priorLogOdds: -2.25
  },
  sazonal_periparto: {
    id: 'sazonal_periparto',
    category: 'mood',
    name: 'Humor com Padrão Sazonal ou Periparto',
    shortName: 'Padrão Sazonal / Periparto',
    cid11: 'Especificador Clínico (6A80 / 6E20)',
    dsm: 'DSM-5-TR: Especificadores Sazonal / Com Início no Periparto',
    minDuration: 'Recorrência previsível por estação (≥ 2 anos) ou gestação/pós-parto',
    summary:
      'Especificadores importantes de transtornos do humor: o padrão sazonal apresenta queda recorrente em meses de menor luminosidade (com hipersonia e fissura por carboidratos); o início periparto ocorre durante a gestação ou nas semanas/meses após o parto.',
    coreCriteria: [
      'Relação temporal consistente entre episódios de humor e mudança de estação/luz solar OU período gestacional/pós-parto',
      'No padrão sazonal: predomínio de fadiga, hipersonia e aumento de apetite em meses específicos',
      'No periparto: atenção redobrada a depressão pós-parto, ansiedade intensa ou virada de humor/psicose puerperal',
      'Diferenciar tristeza puerperal transitória ("baby blues", até 2 semanas) de episódio depressivo persistente'
    ],
    keyDifferentials: ['Depressão Maior sem padrão sazonal', 'Transtorno Bipolar com sazonalidade', 'Deficiência de vitamina D / ferro / tireoidite pós-parto'],
    consultationQuestions: [
      'Meus episódios seguem um calendário repetitivo ligado à luz solar ou ao período gestacional/pós-parto?',
      'No pós-parto, como diferenciar exaustão por privação de sono de depressão ou quadro bipolar puerperal?',
      'Exposição orientada à luz matinal e exames pós-parto (TSH, ferritina) devem entrar na minha investigação?'
    ],
    priorLogOdds: -2.35
  },

  /* === DIFERENCIAIS PRIORITÁRIOS === */
  burnout: {
    id: 'burnout',
    category: 'differential',
    name: 'Esgotamento Profissional (Burnout)',
    shortName: 'Burnout (Ocupacional)',
    cid11: 'QD85 (Não é transtorno mental)',
    dsm: 'CID-11 Cap. 24: Fenômeno Ocupacional',
    minDuration: 'Estresse ocupacional crônico não gerenciado',
    summary:
      'Na CID-11, Burnout não é classificado como transtorno mental, mas como fenômeno ocupacional com 3 eixos: exaustão de energia, distanciamento mental/cinismo em relação ao trabalho e redução da eficácia profissional. Deve ser diferenciado de TDM e TAG.',
    coreCriteria: [
      'Exaustão emocional e física fortemente vinculada às demandas do trabalho',
      'Distanciamento afetivo, cinismo ou aversão específicos ao ambiente profissional',
      'Alívio perceptível (especialmente nas fases iniciais) em férias, afastamentos ou fora do trabalho',
      'Importante investigar se já houve generalização para TDM ou TAG comórbidos'
    ],
    keyDifferentials: ['Transtorno Depressivo Maior', 'Transtorno de Ansiedade Generalizada', 'Transtorno de Adaptação'],
    consultationQuestions: [
      'Meu esgotamento melhora quando me afasto do trabalho ou a anedonia já invadiu todas as áreas da vida?',
      'Preciso de suporte médico/psicológico para avaliar comorbidade com depressão ou ansiedade?',
      'Quais limites ocupacionais e reorganizações de rotina são urgentes para minha recuperação?'
    ],
    priorLogOdds: -1.65
  },
  tag: {
    id: 'tag',
    category: 'differential',
    name: 'Transtorno de Ansiedade Generalizada (TAG)',
    shortName: 'Ansiedade (TAG)',
    cid11: '6B00',
    dsm: 'DSM-5-TR: Transtorno de Ansiedade Generalizada',
    minDuration: '≥ 6 meses (DSM-5-TR) / vários meses (CID-11), na maioria dos dias',
    summary:
      'Ansiedade e preocupação excessivas, difíceis de controlar, voltadas a múltiplos temas do cotidiano (saúde, trabalho, finanças, família), associadas a tensão muscular, inquietação, fadiga e perturbação do sono. Frequentemente coexiste com transtornos do humor.',
    coreCriteria: [
      'Preocupação antecipatória excessiva sobre diversos assuntos, difícil de interromper',
      '≥ 3 sintomas físicos/cognitivos: inquietação, fadiga, brancos de memória, irritabilidade, tensão muscular, sono agitado',
      'Duração prolongada (vários meses a ≥ 6 meses)',
      'Sintomas autonômicos frequentes (palpitações, aperto no peito, desconforto gástrico)'
    ],
    keyDifferentials: ['Transtorno Misto Depressivo-Ansioso', 'TDM com ansiedade', 'Hipertireoidismo / excesso de cafeína', 'Transtorno de Pânico'],
    consultationQuestions: [
      'Minha falta de concentração e insônia vêm de preocupação constante com o futuro ou de tristeza/aceleração do humor?',
      'Os sintomas físicos (tensão, taquicardia) justificam avaliação clínica de tireoide e rotina de cafeína?',
      'Terapia Cognitivo-Comportamental (TCC) focada em intolerância à incerteza é recomendada para o meu perfil?'
    ],
    priorLogOdds: -1.5
  },
  tpb_reg: {
    id: 'tpb_reg',
    category: 'differential',
    name: 'Desregulação Emocional / Padrão Borderline',
    shortName: 'Desregulação / Padrão Borderline',
    cid11: '6D11.5',
    dsm: 'DSM-5-TR: TP Borderline / CID-11: Padrão Borderline',
    minDuration: 'Padrão persistente desde adolescência / início da vida adulta',
    summary:
      'Diferencial clássico do Transtorno Bipolar! Caracteriza-se por oscilações emocionais muito rápidas (horas a poucos dias) fortemente reativas a gatilhos relacionais (medo de abandono, rejeição, conflito), sentimento crônico de vazio e instabilidade nos vínculos.',
    coreCriteria: [
      'Mudanças intensas de humor durando horas a poucos dias (diferente dos episódios sustentados de ≥ 4–7 dias do TB)',
      'Gatilho predominante interpessoal (medo real/imaginado de abandono, rejeição ou invalidação)',
      'Sentimento crônico de vazio, raiva intensa ou dificuldade de manter imagem estável de si',
      'Pode ser comórbido com Transtorno Bipolar (~20%) — exige avaliação longitudinal cuidadosa'
    ],
    keyDifferentials: ['Transtorno Bipolar Tipo II', 'Ciclotimia', 'TEPT Complexo (6B41)', 'TDAH com desregulação emocional'],
    consultationQuestions: [
      'Minhas mudanças bruscas de humor duram horas em resposta a situações afetivas ou duram dias inteiros mesmo sem gatilho?',
      'Quando durmo pouco nessas fases, acordo exausto(a) ou com energia acima do normal?',
      'Abordagens como Terapia Comportamental Dialética (DBT) podem ajudar na regulação emocional?'
    ],
    priorLogOdds: -1.9
  },
  tdah: {
    id: 'tdah',
    category: 'differential',
    name: 'Transtorno de Déficit de Atenção/Hiperatividade (TDAH)',
    shortName: 'TDAH (Diferencial)',
    cid11: '6A05',
    dsm: 'DSM-5-TR: TDAH',
    minDuration: 'Traço crônico desde a infância (< 12 anos) em ≥ 2 contextos',
    summary:
      'Importante diferencial de sintomas cognitivos e inquietação: no TDAH, desatenção, desorganização, procrastinação e impulsividade estão presentes desde a infância em múltiplos contextos, enquanto na depressão/mania a perda de foco acompanha os episódios de humor.',
    coreCriteria: [
      'Sintomas persistentes de desatenção e/ou hiperatividade-impulsividade (≥ 6 meses)',
      'Evidência de início na infância (antes dos 12 anos — critério crucial!)',
      'Impacto claro em pelo menos 2 ambientes (ex.: trabalho/estudos e casa/relações)',
      'Alta comorbidade com depressão, ansiedade e transtorno bipolar'
    ],
    keyDifferentials: ['Déficit cognitivo secundário à depressão/ansiedade', 'Transtorno Bipolar (distrabilidade/aceleração episódica)', 'Privação crônica de sono / SAOS'],
    consultationQuestions: [
      'Minha dificuldade de concentração existe desde a escola/infância ou começou junto com fases de estresse e tristeza?',
      'Uma entrevista estruturada (como DIVA-5) com histórico escolar ajudaria a diferenciar TDAH de transtorno do humor?',
      'Se houver TDAH e transtorno do humor juntos, qual deve ser estabilizado primeiro?'
    ],
    priorLogOdds: -1.85
  },
  luto_adaptacao: {
    id: 'luto_adaptacao',
    category: 'differential',
    name: 'Reação de Luto ou Adaptação a Estressor',
    shortName: 'Luto / Adaptação',
    cid11: '6B42 / 6B43',
    dsm: 'DSM-5-TR: Transtorno de Adaptação / Luto Prolongado',
    minDuration: 'Início vinculado a perda ou evento estressor identificável',
    summary:
      'Sofrimento emocional compreensível ou desproporcional desencadeado por uma perda significativa (luto) ou estressor concreto (separação, demissão, doença, mudança). No luto comum, a dor vem em ondas ligadas às lembranças e a autoestima global costuma permanecer preservada.',
    coreCriteria: [
      'Relação temporal direta com perda significativa ou estressor identificável recente',
      'Dor emocional, saudade intensa ou preocupação centrada no evento precipitante',
      'Autoestima geralmente preservada (diferente da inutilidade global típica da depressão maior)',
      'Avaliar Luto Prolongado se incapacitante após > 6 meses (CID-11) / > 12 meses (DSM-5-TR) ou TDM sobreposto'
    ],
    keyDifferentials: ['Luto normal esperado', 'Transtorno Depressivo Maior desencadeado por estressor', 'TEPT (se houve trauma ameaçador à vida)'],
    consultationQuestions: [
      'Meu sofrimento está concentrado na elaboração de uma perda/mudança ou evoluiu para um quadro depressivo global?',
      'Qual tipo de apoio psicoterapêutico é mais indicado para atravessar este momento sem patologizar uma dor legítima?',
      'Quais sinais indicariam necessidade de reavaliação médica se os sintomas não melhorarem?'
    ],
    priorLogOdds: -1.75
  }
};

export const CRISIS_RESOURCES = {
  brasil: [
    {
      name: 'CVV — Centro de Valorização da Vida',
      contact: 'Ligue 188',
      href: 'tel:188',
      extra: 'Chat 24h em cvv.org.br • Gratuito, sigiloso e disponível todos os dias',
      priority: true
    },
    {
      name: 'SAMU — Emergência Médica e Psiquiátrica',
      contact: 'Ligue 192',
      href: 'tel:192',
      extra: 'Atendimento móvel de urgência 24h em todo o Brasil',
      priority: true
    },
    {
      name: 'CAPS III / UPA 24h / Pronto-Socorro Psiquiátrico',
      contact: 'Atendimento presencial SUS',
      href: null,
      extra: 'Procure a UPA 24h ou o Centro de Atenção Psicossocial (CAPS) mais próximo — não precisa de agendamento em crise',
      priority: false
    },
    {
      name: 'Corpo de Bombeiros / Polícia Militar',
      contact: '193 / 190',
      href: 'tel:193',
      extra: 'Em situações de risco físico imediato para você ou terceiros',
      priority: false
    }
  ],
  international: [
    { region: 'Portugal', label: 'SNS 24 (Aconselhamento Psicológico): 808 24 24 24 • Emergência: 112' },
    { region: 'EUA e Canadá', label: 'Suicide & Crisis Lifeline: 988 (ligação ou SMS, 24h)' },
    { region: 'Outros países', label: 'Diretório internacional gratuito: findahelpline.com' }
  ],
  safetyPlanSteps: [
    {
      step: 1,
      title: 'Sinais pessoais de alerta',
      placeholder: 'Ex.: isolamento súbito, noites sem dormir, sensação de desespero intenso...'
    },
    {
      step: 2,
      title: 'Estratégias internas imediatas',
      placeholder: 'Ex.: respiração lenta (4-4-6), banho morno, caminhar em local iluminado, ouvir música calma...'
    },
    {
      step: 3,
      title: 'Pessoas ou ambientes seguros para distração',
      placeholder: 'Ex.: ficar na sala com familiares, ligar para um amigo próximo...'
    },
    {
      step: 4,
      title: 'Contatos de confiança para pedir ajuda direta',
      placeholder: 'Ex.: Nome e telefone de familiar, amigo(a) ou profissional de saúde...'
    },
    {
      step: 5,
      title: 'Tornar o ambiente seguro agora',
      placeholder: 'Ex.: afastar medicamentos em excesso ou objetos perigosos; não ficar sozinho(a)...'
    }
  ]
};
