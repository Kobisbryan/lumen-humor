/**
 * Lúmen Humor — Motor Adaptativo (CAT) e Inferência Probabilística Clínica
 *
 * Implementa:
 * 1. Triagem imediata de segurança (PHQ-9 item 9, C-SSRS, psicose, delirium, abstinência)
 * 2. Cálculo determinístico de escalas validadas (PHQ-9, GAD-7, MDQ, C-SSRS)
 * 3. Estimativa bayesiana calibrada com regras hierárquicas e exclusões DSM-5-TR / CID-11
 * 4. Seleção adaptativa por ganho de informação (entropia máxima) no banco de 2.060 perguntas
 */

import { CLINICAL_DOMAINS, CONDITIONS, RADAR_AXES, RESPONSE_SCALES } from './clinical-config.js';
import { QUESTION_BANK, QUESTION_MAP } from './question-bank.js';

export function getNormalizedValue(question, rawValue) {
  const scale = RESPONSE_SCALES[question.scale];
  if (!scale) return 0;
  const opt = scale.options.find((o) => o.value === rawValue);
  return opt ? opt.norm : 0;
}

function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * 1. AVALIAÇÃO IMEDIATA DE SEGURANÇA (PRIORIDADE ABSOLUTA)
 */
export function evaluateSafety(answers) {
  const getRaw = (id) => (answers[id] !== undefined ? answers[id] : null);
  const phq9Item9 = getRaw('Q0009');
  const cssrs1 = getRaw('Q0032');
  const cssrs2 = getRaw('Q0033');
  const cssrs3 = getRaw('Q0034');
  const cssrs4 = getRaw('Q0035');
  const cssrs5 = getRaw('Q0036');
  const cssrs6 = getRaw('Q0037');
  const selfHarm = getRaw('Q0038');
  const hallucinations = getRaw('Q0039');
  const maniaPsychosis = getRaw('Q0040');
  const delirium = getRaw('Q0041');
  const withdrawal = getRaw('Q0042');

  const reasons = [];
  let level = 'none'; // 'none' | 'low' | 'moderate' | 'high'
  let urgentMedical = false;

  const raiseLevel = (target) => {
    const order = { none: 0, low: 1, moderate: 2, high: 3 };
    if (order[target] > order[level]) level = target;
  };

  if (cssrs4 === 2 || cssrs5 === 2 || cssrs6 === 2) {
    raiseLevel('high');
    reasons.push('Sinal de risco suicida alto pela estratificação C-SSRS (intenção, plano específico ou comportamento suicida nos últimos 3 meses).');
  } else if (cssrs4 === 1 || cssrs5 === 1 || cssrs6 === 1 || cssrs3 === 2) {
    raiseLevel('moderate');
    reasons.push('Sinal de risco moderado na triagem de segurança (pensamentos com método ou dúvida sobre intenção/comportamento recente).');
  }

  if (cssrs2 === 2) {
    raiseLevel('moderate');
    reasons.push('Presença de pensamentos ativos de tirar a própria vida no último mês (C-SSRS Item 2).');
  } else if (cssrs2 === 1 || cssrs1 >= 1) {
    raiseLevel('low');
    reasons.push('Presença de desejo passivo de morte ou de dormir e não acordar (C-SSRS Item 1).');
  }

  if (phq9Item9 !== null && phq9Item9 >= 1) {
    raiseLevel(phq9Item9 >= 2 ? 'moderate' : 'low');
    reasons.push(`PHQ-9 Item 9 positivo (escore ${phq9Item9}/3): pensamentos de morte ou autoagressão exigem acolhimento e avaliação de segurança.`);
  }

  if (selfHarm !== null && selfHarm >= 2) {
    raiseLevel(selfHarm >= 3 ? 'moderate' : 'low');
    reasons.push('Relato de autoagressão intencional para alívio emocional.');
  }

  if (delirium === 2) {
    raiseLevel('high');
    urgentMedical = true;
    reasons.push('Sinais de confusão mental aguda/flutuante (suspeita de delirium — emergência médica que exige pronto-atendimento imediato).');
  }

  if (withdrawal === 2) {
    raiseLevel('high');
    urgentMedical = true;
    reasons.push('Sintomas físicos intensos sugestivos de abstinência grave de álcool/calmantes — exige avaliação médica de urgência.');
  }

  if (hallucinations === 2 || maniaPsychosis === 2) {
    raiseLevel('moderate');
    reasons.push('Sinais sugestivos de sintomas psicóticos (alucinações ou convicções fixas fora da realidade compartilhada) — avaliação psiquiátrica prioritária recomendada.');
  }

  let headline = '';
  let guidance = '';

  if (level === 'high') {
    headline = urgentMedical
      ? 'Atenção: Sinais que exigem avaliação médica de emergência agora'
      : 'Sua segurança vem em primeiro lugar — procure ajuda imediata agora';
    guidance = urgentMedical
      ? 'Os sinais marcados podem indicar uma condição médica aguda que precisa de cuidado presencial imediato. Procure uma UPA 24h, pronto-socorro ou ligue para o SAMU (192) acompanhado(a) de alguém.'
      : 'Você não precisa atravessar isso sozinho(a). Não fique isolado(a) neste momento: converse agora com alguém de confiança, ligue gratuitamente para o CVV (188 — 24h) ou procure a UPA 24h / CAPS III / SAMU (192).';
  } else if (level === 'moderate') {
    headline = 'Acolhimento prioritário: vale buscar apoio profissional com urgência';
    guidance =
      'Você sinalizou sofrimento intenso ou pensamentos de autolesão/suicídio. Antes de qualquer análise de probabilidades, recomendamos fortemente conversar hoje com um profissional de saúde mental, alguém de confiança ou ligar para o CVV (188, gratuito e sigiloso, 24h).';
  } else if (level === 'low') {
    headline = 'Sinal de atenção em segurança emocional';
    guidance =
      'Pensamentos de que seria melhor desaparecer ou descansar de tudo merecem cuidado real — mesmo quando parecem passageiros. Compartilhe o que está sentindo com um profissional de saúde e guarde o telefone do CVV (188, 24h).';
  }

  return {
    level,
    triggered: level !== 'none',
    urgentMedical,
    reasons,
    headline,
    guidance
  };
}

/**
 * 2. PONTUAÇÃO DETERMINÍSTICA DE ESCALAS VALIDADAS
 */
export function computeValidatedScales(answers) {
  // PHQ-9 (Q0001..Q0009, 0..3 cada, total 0..27)
  const phqIds = ['Q0001', 'Q0002', 'Q0003', 'Q0004', 'Q0005', 'Q0006', 'Q0007', 'Q0008', 'Q0009'];
  let phqScore = 0;
  let phqAnswered = 0;
  for (const id of phqIds) {
    if (answers[id] !== undefined) {
      phqScore += answers[id];
      phqAnswered += 1;
    }
  }
  const phqItem9 = answers.Q0009 ?? null;
  let phqBand = 'Incompleta';
  if (phqAnswered >= 5) {
    const projected = phqAnswered === 9 ? phqScore : Math.round((phqScore / phqAnswered) * 9);
    if (projected <= 4) phqBand = 'Mínima / Ausente';
    else if (projected <= 9) phqBand = 'Leve';
    else if (projected <= 14) phqBand = 'Moderada (acima do corte ≥ 10)';
    else if (projected <= 19) phqBand = 'Moderadamente grave';
    else phqBand = 'Grave';
  }

  // GAD-7 (Q0010..Q0016, 0..3 cada, total 0..21)
  const gadIds = ['Q0010', 'Q0011', 'Q0012', 'Q0013', 'Q0014', 'Q0015', 'Q0016'];
  let gadScore = 0;
  let gadAnswered = 0;
  for (const id of gadIds) {
    if (answers[id] !== undefined) {
      gadScore += answers[id];
      gadAnswered += 1;
    }
  }
  let gadBand = 'Incompleta';
  if (gadAnswered >= 4) {
    const projected = gadAnswered === 7 ? gadScore : Math.round((gadScore / gadAnswered) * 7);
    if (projected <= 4) gadBand = 'Mínima';
    else if (projected <= 9) gadBand = 'Leve';
    else if (projected <= 14) gadBand = 'Moderada (acima do corte ≥ 10)';
    else gadBand = 'Grave';
  }

  // MDQ (Q0017..Q0029 = 13 itens binários [2=Sim], Q0030 = coocorrência, Q0031 = prejuízo)
  const mdqSymptomIds = [
    'Q0017', 'Q0018', 'Q0019', 'Q0020', 'Q0021', 'Q0022', 'Q0023',
    'Q0024', 'Q0025', 'Q0026', 'Q0027', 'Q0028', 'Q0029'
  ];
  let mdqYes = 0;
  let mdqMaybe = 0;
  let mdqAnswered = 0;
  for (const id of mdqSymptomIds) {
    if (answers[id] !== undefined) {
      mdqAnswered += 1;
      if (answers[id] === 2) mdqYes += 1;
      else if (answers[id] === 1) mdqMaybe += 1;
    }
  }
  const mdqCooccurrence = answers.Q0030 === 2;
  const mdqImpairmentModerateOrSevere = answers.Q0031 !== undefined && answers.Q0031 >= 2;
  const mdqPositive = mdqYes >= 7 && mdqCooccurrence && mdqImpairmentModerateOrSevere;
  const mdqSubthreshold = !mdqPositive && (mdqYes + mdqMaybe * 0.5 >= 6);

  let mdqInterpretation = 'Rastreio incompleto';
  if (mdqAnswered >= 5) {
    if (mdqPositive) {
      mdqInterpretation = 'Rastreio positivo (≥ 7 Sim + coocorrência + prejuízo moderado/grave)';
    } else if (mdqSubthreshold) {
      mdqInterpretation = 'Sinais sublimiares de ativação — atenção ao espectro TB-II (MDQ tem baixa sensibilidade para hipomania leve)';
    } else {
      mdqInterpretation = 'Rastreio negativo no corte clássico (não exclui TB-II se houver história de hipomania)';
    }
  }

  return {
    phq9: {
      name: 'PHQ-9',
      fullName: 'Patient Health Questionnaire-9 (Depressão)',
      answered: phqAnswered,
      totalItems: 9,
      score: phqScore,
      maxScore: 27,
      complete: phqAnswered === 9,
      band: phqBand,
      cutoffReached: phqAnswered >= 5 && (phqAnswered === 9 ? phqScore : Math.round((phqScore / phqAnswered) * 9)) >= 10,
      item9Alert: phqItem9 !== null && phqItem9 >= 1
    },
    gad7: {
      name: 'GAD-7',
      fullName: 'Generalized Anxiety Disorder-7 (Ansiedade)',
      answered: gadAnswered,
      totalItems: 7,
      score: gadScore,
      maxScore: 21,
      complete: gadAnswered === 7,
      band: gadBand,
      cutoffReached: gadAnswered >= 4 && (gadAnswered === 7 ? gadScore : Math.round((gadScore / gadAnswered) * 7)) >= 10
    },
    mdq: {
      name: 'MDQ',
      fullName: 'Mood Disorder Questionnaire (Espectro Bipolar)',
      answered: mdqAnswered,
      totalItems: 13,
      yesCount: mdqYes,
      maybeCount: mdqMaybe,
      cooccurrence: answers.Q0030 !== undefined ? mdqCooccurrence : null,
      impairment: answers.Q0031 !== undefined ? answers.Q0031 : null,
      complete: mdqAnswered === 13 && answers.Q0030 !== undefined && answers.Q0031 !== undefined,
      positive: mdqPositive,
      subthreshold: mdqSubthreshold,
      interpretation: mdqInterpretation
    }
  };
}

/**
 * 3. INFERÊNCIA PROBABILÍSTICA BAYESIANA + REGRAS HIERÁRQUICAS DSM-5-TR / CID-11
 */
export function evaluateProfile(answers) {
  const answeredIds = Object.keys(answers);
  const answeredCount = answeredIds.length;
  const safety = evaluateSafety(answers);
  const scales = computeValidatedScales(answers);

  // Agregação de flags semânticas para regras hierárquicas
  const flagScores = {};
  const setFlag = (flag, val) => {
    if (flagScores[flag] === undefined || val > flagScores[flag]) {
      flagScores[flag] = val;
    }
  };

  // Agregação de evidência ponderada por condição e por eixo radar
  const condAcc = {};
  for (const cid of Object.keys(CONDITIONS)) {
    condAcc[cid] = {
      posWeight: 0,
      posAct: 0,
      negWeight: 0,
      negAct: 0,
      matchedItems: [],
      itemCount: 0
    };
  }

  const axisAcc = {};
  for (const ax of RADAR_AXES) {
    axisAcc[ax.id] = { sum: 0, count: 0 };
  }

  const domainCoverage = {};
  for (const d of CLINICAL_DOMAINS) {
    domainCoverage[d.id] = 0;
  }

  let organicSum = 0;
  let organicCount = 0;
  let substanceSum = 0;
  let substanceCount = 0;
  const organicDetails = [];

  for (const qid of answeredIds) {
    const q = QUESTION_MAP.get(qid);
    if (!q) continue;
    const norm = getNormalizedValue(q, answers[qid]);

    domainCoverage[q.domain] = (domainCoverage[q.domain] || 0) + 1;

    // Eixo radar
    const domMeta = CLINICAL_DOMAINS.find((d) => d.id === q.domain);
    if (domMeta && axisAcc[domMeta.axis]) {
      // Itens de proteção não inflam o eixo sintomático
      if (!q.flags.includes('protective_support') && !q.flags.includes('remission_gt_2m')) {
        axisAcc[domMeta.axis].sum += norm;
        axisAcc[domMeta.axis].count += 1;
      }
    }

    // Flags semânticas
    for (const f of q.flags || []) {
      setFlag(f, norm);
    }

    // Fatores orgânicos e substâncias
    if (q.flags && (q.flags.includes('organic_flag') || q.flags.includes('substance_flag'))) {
      organicSum += norm;
      organicCount += 1;
      if (q.flags.includes('substance_flag') || q.flags.includes('substance_alcohol') || q.flags.includes('substance_other') || q.flags.includes('substance_caffeine')) {
        substanceSum += norm;
        substanceCount += 1;
      }
      if (norm >= 0.65) {
        organicDetails.push(q.criterion || q.text);
      }
    }

    // Pesos por condição
    for (const [cid, w] of Object.entries(q.weights || {})) {
      const acc = condAcc[cid];
      if (!acc) continue;
      acc.itemCount += 1;
      if (w > 0) {
        acc.posWeight += w;
        acc.posAct += w * norm;
        if (norm >= 0.65 && w >= 0.75) {
          acc.matchedItems.push({ id: q.id, text: q.text, criterion: q.criterion, norm, w });
        }
      } else if (w < 0) {
        const aw = Math.abs(w);
        acc.negWeight += aw;
        acc.negAct += aw * norm;
      }
    }
  }

  // Cálculo inicial de log-odds calibrado para cada condição
  const logOdds = {};
  const clinicalNotes = {};
  const posRates = {};
  const coverages = {};

  for (const [cid, cond] of Object.entries(CONDITIONS)) {
    const acc = condAcc[cid];
    clinicalNotes[cid] = [];
    const posRate = acc.posWeight > 0 ? acc.posAct / acc.posWeight : 0;
    const negRate = acc.negWeight > 0 ? acc.negAct / Math.max(1.8, acc.negWeight) : 0;
    const coverage = clamp(acc.posWeight / 5.5, 0, 1);

    posRates[cid] = posRate;
    coverages[cid] = coverage;

    if (acc.posWeight < 0.6) {
      logOdds[cid] = cond.priorLogOdds - 0.6;
      continue;
    }

    // Sinais neutros (posRate <= 0.30) reduzem probabilidade; >= 0.55 elevam consistentemente
    const evidenceSignal = (posRate - 0.37) * 6.0 - negRate * 2.3;
    logOdds[cid] = cond.priorLogOdds * (1 - 0.42 * coverage) + evidenceSignal * coverage;
  }

  // === REGRAS HIERÁRQUICAS E DIFERENCIAIS DSM-5-TR / CID-11 ===
  const f = (name) => (flagScores[name] !== undefined ? flagScores[name] : null);
  const fVal = (name) => (flagScores[name] !== undefined ? flagScores[name] : 0);

  const depCore = Math.max(fVal('dep_core_mood'), fVal('dep_core_anhedonia'));
  const bipolarCore = Math.max(
    fVal('bipolar_elevation'),
    fVal('bipolar_energy'),
    fVal('bipolar_decreased_sleep')
  );
  const maniaStrong =
    fVal('duration_mania_7d') >= 0.75 ||
    fVal('mania_hospitalization') >= 0.75 ||
    fVal('mania_psychosis') >= 0.75;
  const hypomaniaSignal =
    fVal('duration_hypomania_4d') >= 0.75 ||
    fVal('unrecognized_hypomania') >= 0.75 ||
    (bipolarCore >= 0.65 && fVal('observer_noticed_elevation') >= 0.75);

  // Regra 1: Critério nuclear obrigatório do TDM (humor deprimido OU anedonia)
  if (f('dep_core_mood') !== null && f('dep_core_anhedonia') !== null && depCore < 0.35) {
    logOdds.tdm -= 1.35;
    clinicalNotes.tdm.push('Critério nuclear obrigatório (humor deprimido persistente ou anedonia) pouco presente.');
  }
  if (f('duration_dep_2w') !== null) {
    if (f('duration_dep_2w') >= 0.8) {
      logOdds.tdm += 0.4;
      clinicalNotes.tdm.push('Critério temporal compatível (episódio ≥ 2 semanas).');
    } else if (f('duration_dep_2w') === 0) {
      logOdds.tdm -= 1.15;
      clinicalNotes.tdm.push('Duração informada inferior às 2 semanas mínimas exigidas para TDM.');
    }
  }

  // Regra 2: Hierarquia Bipolar -> Exclui Depressão Unipolar (DSM-5-TR / CID-11)
  if (maniaStrong && (bipolarCore >= 0.5 || posRates.tb1 >= 0.5)) {
    logOdds.tb1 += 1.35;
    logOdds.tb2 -= 1.05;
    logOdds.ciclotimia -= 1.1;
    logOdds.tdm -= 1.55;
    logOdds.distimia -= 1.15;
    clinicalNotes.tb1.push('Critério definidor de mania sinalizado (≥ 7 dias, psicose ou internação em fase elevada).');
    clinicalNotes.tdm.push('Hierarquia DSM-5-TR/CID-11: indícios de episódio maníaco reclassificam episódios depressivos dentro do Transtorno Bipolar Tipo I.');
  } else if (hypomaniaSignal && (depCore >= 0.45 || posRates.tdm >= 0.45 || fVal('duration_dep_2w') >= 0.75)) {
    logOdds.tb2 += 1.25;
    logOdds.tdm -= 1.15;
    clinicalNotes.tb2.push('Combinação de episódio hipomaníaco (≥ 4 dias / observável) com episódios depressivos favorece Transtorno Bipolar Tipo II.');
    clinicalNotes.tdm.push('Atenção clínica: presença de sinais hipomaníacos requer descartar Depressão Bipolar (TB-II) antes de assumir depressão unipolar.');
  }

  // Exclusão de Mania plena (TB-I) quando usuário nega duração >= 7d, hospitalização e psicose com prejuízo leve
  const maniaRuledOut =
    f('duration_mania_7d') === 0 &&
    f('mania_hospitalization') === 0 &&
    (f('mania_psychosis') === null || f('mania_psychosis') === 0) &&
    (f('mdq_impairment') === null || f('mdq_impairment') <= 0.4);
  if (maniaRuledOut) {
    logOdds.tb1 -= 1.85;
    clinicalNotes.tb1.push('Ausência de episódio ≥ 7 dias, internação ou psicose afasta critério pleno de Mania (TB-I), favorecendo investigação de Hipomania (TB-II) ou Ciclotimia.');
  }

  if (fVal('antidepressant_switch') >= 0.8) {
    logOdds.tb2 += 0.85;
    logOdds.tb1 += 0.45;
    logOdds.tdm -= 0.75;
    clinicalNotes.tb2.push('Relato de virada de humor ou agitação após antidepressivo é marcador clínico importante do espectro bipolar.');
  }

  if (fVal('bipolar_decreased_sleep') >= 0.8) {
    if (!maniaRuledOut) logOdds.tb1 += 0.5;
    logOdds.tb2 += 0.5;
    if (!maniaRuledOut) {
      clinicalNotes.tb1.push('Necessidade reduzida de sono (dormir poucas horas e acordar energizado) é altamente discriminante para o espectro bipolar.');
    }
    clinicalNotes.tb2.push('Necessidade reduzida de sono sem fadiga reforça hipótese do espectro bipolar.');
  }

  // Se os 3 marcadores centrais de elevação foram explicitamente negados, reduz falsos positivos bipolares
  if (
    f('bipolar_elevation') === 0 &&
    f('bipolar_energy') === 0 &&
    f('bipolar_decreased_sleep') === 0
  ) {
    logOdds.tb1 -= 1.35;
    logOdds.tb2 -= 1.25;
    logOdds.ciclotimia -= 0.9;
  }

  // Regra 3: Distimia e Ciclotimia (duração ≥ 2 anos & ausência de remissão > 2m)
  if (f('duration_distimia_2y') !== null) {
    if (f('duration_distimia_2y') >= 0.8) {
      logOdds.distimia += 0.95;
      clinicalNotes.distimia.push('Curso crônico compatível (≥ 2 anos de humor rebaixado).');
    } else if (f('duration_distimia_2y') === 0) {
      logOdds.distimia -= 2.15;
      clinicalNotes.distimia.push('Critério temporal de cronicidade (≥ 2 anos) negado — reduz compatibilidade com Distimia.');
    }
  }
  if (f('duration_cyclothymia_2y') !== null) {
    if (f('duration_cyclothymia_2y') >= 0.8) {
      logOdds.ciclotimia += 1.0;
      clinicalNotes.ciclotimia.push('Padrão longitudinal de flutuações sub-sindrômicas por ≥ 2 anos.');
    } else if (f('duration_cyclothymia_2y') === 0) {
      logOdds.ciclotimia -= 1.65;
    }
  }
  if (fVal('remission_gt_2m') >= 0.8) {
    logOdds.distimia -= 0.85;
    logOdds.ciclotimia -= 0.85;
    clinicalNotes.distimia.push('Intervalo livre de sintomas > 2 meses reduz aderência à distimia clássica.');
  }

  // Regra 4: Diferencial TB vs. Padrão Borderline (oscilações de horas reativas + sono com fadiga)
  if (
    fVal('rapid_interpersonal_shifts') >= 0.7 &&
    (fVal('tpb_abandonment') >= 0.65 || fVal('tpb_relationships') >= 0.65 || fVal('insomnia_with_fatigue') >= 0.7) &&
    fVal('bipolar_decreased_sleep') < 0.5 &&
    !maniaStrong
  ) {
    logOdds.tpb_reg += 0.95;
    logOdds.tb1 -= 0.95;
    logOdds.tb2 -= 0.85;
    clinicalNotes.tpb_reg.push('Oscilações rápidas (horas/poucos dias) ligadas a gatilhos relacionais e sono com fadiga distinguem desregulação emocional/padrão Borderline do TB clássico.');
  }

  // Regra 5: Diferencial Burnout (QD85 — ocupacional) vs. TDM pervasivo
  if (fVal('burnout_exhaustion') >= 0.7 && fVal('burnout_relief_away') >= 0.7) {
    logOdds.burnout += 1.0;
    if (depCore < 0.55) {
      logOdds.tdm -= 0.85;
      logOdds.distimia -= 0.65;
    }
    clinicalNotes.burnout.push('Alívio perceptível em férias ou fora do trabalho aponta para Burnout (CID-11 QD85 — fenômeno ocupacional, não transtorno mental) como diferencial central.');
  }

  // Regra 6: Diferencial TDAH (exige início na infância < 12 anos)
  if (f('tdah_childhood') === 0 || fVal('episodic_cognitive_only') >= 0.8) {
    logOdds.tdah -= 1.5;
    clinicalNotes.tdah.push('Ausência de histórico desde a infância (< 12 anos) ou foco prejudicado apenas durante episódios de humor enfraquece TDAH primário.');
  } else if (fVal('tdah_childhood') >= 0.8 && fVal('tdah_pervasive') >= 0.8) {
    logOdds.tdah += 0.95;
    clinicalNotes.tdah.push('Sintomas desde a infância (< 12 anos) em ≥ 2 contextos atendem critérios temporais centrais de TDAH.');
  }

  // Regra 7: Transtorno Misto Depressivo e de Ansiedade (CID-11 6A73)
  if (posRates.tdm >= 0.45 && posRates.tag >= 0.45) {
    logOdds.misto_da += 0.55;
    clinicalNotes.misto_da.push('Coexistência equilibrada de sintomas depressivos e ansiosos compatível com categoria 6A73 da CID-11.');
  } else if (posRates.tdm < 0.28 || posRates.tag < 0.28) {
    logOdds.misto_da -= 0.85;
  }

  // Regra 8: Especificadores TDPM e Sazonal/Periparto — não inflar quando negados
  if (f('pmdd_luteal_pattern') !== null && f('pmdd_luteal_pattern') <= 0.25) {
    logOdds.tdpm -= 1.8;
  } else if (fVal('pmdd_luteal_pattern') >= 0.75 && fVal('pmdd_impairment') >= 0.65) {
    logOdds.tdpm += 0.9;
    clinicalNotes.tdpm.push('Padrão concentrado na fase pré-menstrual com impacto funcional; confirmação padrão requer diário prospectivo por 2 ciclos.');
  }

  if (
    (f('seasonal_pattern') !== null && f('seasonal_pattern') <= 0.25) &&
    (f('peripartum_onset') === null || f('peripartum_onset') === 0)
  ) {
    logOdds.sazonal_periparto -= 1.3;
  }

  // Regra 9: Luto / Adaptação
  if (f('stressor_or_loss') === 0) {
    logOdds.luto_adaptacao -= 1.35;
  } else if (fVal('stressor_or_loss') >= 0.8 && fVal('grief_waves') >= 0.65) {
    logOdds.luto_adaptacao += 0.75;
    clinicalNotes.luto_adaptacao.push('Relação direta com perda ou estressor recente com dor em ondas.');
  }

  // Regra 10: Prejuízo funcional nulo atenua todas as hipóteses de transtorno
  if (f('functional_impairment') === 0) {
    for (const cid of Object.keys(logOdds)) {
      logOdds[cid] -= 0.65;
    }
  }

  // Converte log-odds para probabilidade calibrada (teto máximo 94% — rastreio nunca é 100%)
  const results = Object.values(CONDITIONS).map((cond) => {
    const cid = cond.id;
    const rawProb = sigmoid(logOdds[cid]) * 100;
    const probability = Math.round(clamp(rawProb, 2, 94));
    const acc = condAcc[cid];
    const coveragePct = Math.round(coverages[cid] * 100);

    let tier = 'low';
    let tierLabel = 'Baixa compatibilidade';
    if (probability >= 70) {
      tier = 'high';
      tierLabel = 'Alta compatibilidade';
    } else if (probability >= 50) {
      tier = 'moderate';
      tierLabel = 'Compatibilidade moderada';
    } else if (probability >= 28) {
      tier = 'mild';
      tierLabel = 'Sinais leves / sublimiares';
    }

    // Margem de incerteza estatística diminui conforme mais perguntas relevantes são respondidas
    const margin = Math.round(clamp(19 - coverages[cid] * 13 - Math.min(answeredCount, 120) * 0.03, 4, 18));

    // Top evidências que contribuíram para esta hipótese
    const topSignals = acc.matchedItems
      .sort((a, b) => b.w * b.norm - a.w * a.norm)
      .slice(0, 4);

    return {
      ...cond,
      probability,
      margin,
      tier,
      tierLabel,
      coveragePct,
      itemsEvaluated: acc.itemCount,
      clinicalNotes: clinicalNotes[cid],
      topSignals
    };
  });

  const moodResults = results
    .filter((r) => r.category === 'mood')
    .sort((a, b) => b.probability - a.probability);

  const differentialResults = results
    .filter((r) => r.category === 'differential')
    .sort((a, b) => b.probability - a.probability);

  const allSorted = [...results].sort((a, b) => b.probability - a.probability);

  // Perfil Radar (0..100 por eixo)
  const radar = RADAR_AXES.map((ax) => {
    const data = axisAcc[ax.id];
    const score = data.count > 0 ? Math.round((data.sum / data.count) * 100) : 0;
    return { id: ax.id, label: ax.label, score, count: data.count };
  });

  // Alerta de Exclusão Orgânica / Substâncias (Passo 0)
  const organicRate = organicCount > 0 ? organicSum / organicCount : 0;
  const substanceRate = substanceCount > 0 ? substanceSum / substanceCount : 0;
  const organicFlagTriggered =
    organicRate >= 0.45 ||
    fVal('organic_thyroid_metabolic') >= 0.7 ||
    fVal('organic_sleep_apnea') >= 0.7 ||
    fVal('organic_late_onset') >= 0.8 ||
    fVal('organic_lab_abnormal') >= 0.8 ||
    fVal('medication_induced') >= 0.8 ||
    fVal('substance_alcohol') >= 0.7 ||
    fVal('substance_other') >= 0.7;

  const organicAlert = {
    triggered: organicFlagTriggered,
    organicPct: Math.round(organicRate * 100),
    substancePct: Math.round(substanceRate * 100),
    details: [...new Set(organicDetails)].slice(0, 5),
    recommendedWorkup: [
      'TSH e T4 Livre (tireoide pode mimetizar depressão, ansiedade ou agitação)',
      'Hemograma completo, ferritina, vitamina B12, ácido fólico e vitamina D',
      'Glicemia de jejum / HbA1c e função hepática/renal',
      'Avaliação do sono (polissonografia se houver ronco alto ou sonolência diurna — SAOS)',
      'Revisão médica de álcool, cafeína, cannabis, corticoides ou medicações recentes'
    ]
  };

  // Precisão / Confiança global do rastreio adaptativo
  const coveredDomains = Object.values(domainCoverage).filter((c) => c > 0).length;
  const coreAnswered = answeredIds.filter((id) => {
    const q = QUESTION_MAP.get(id);
    return q && q.layer === 'core';
  }).length;
  const confidenceScore = Math.round(
    clamp(
      (Math.min(coreAnswered, 36) / 36) * 52 +
        (coveredDomains / CLINICAL_DOMAINS.length) * 26 +
        (Math.log10(answeredCount + 1) / Math.log10(250)) * 20,
      0,
      97
    )
  );

  // Notas adicionais de comorbidades rastreadas
  const extraComorbidities = [];
  if (fVal('ocd_screen') >= 0.7) {
    extraComorbidities.push('Sinais sugestivos de sintomas obsessivo-compulsivos (TOC — CID-11 6B20) merecem investigação específica (escala Y-BOCS).');
  }
  if (fVal('ptsd_screen') >= 0.7) {
    extraComorbidities.push('Sinais pós-traumáticos sinalizados (TEPT — CID-11 6B40 / TEPT-C 6B41) merecem avaliação específica (escala PCL-5).');
  }
  if (fVal('antidepressant_switch') >= 0.8) {
    extraComorbidities.push('Relato de agitação/virada com antidepressivo: informação de altíssima prioridade para compartilhar com seu psiquiatra.');
  }

  return {
    answeredCount,
    totalBankSize: QUESTION_BANK.length,
    confidenceScore,
    coveredDomains,
    domainCoverage,
    safety,
    scales,
    moodResults,
    differentialResults,
    allSorted,
    radar,
    organicAlert,
    extraComorbidities
  };
}

/**
 * 4. MOTOR ADAPTATIVO (CAT) — ESCOLHE A PRÓXIMA PERGUNTA MAIS INFORMATIVA
 *    ENTRE TODAS AS 2.060 PERGUNTAS DO BANCO!
 */

const PHASE1_SPINE = [
  'Q0002', // Humor deprimido (PHQ-9 #2)
  'Q0001', // Anedonia (PHQ-9 #1)
  'Q0004', // Fadiga / energia (PHQ-9 #4)
  'Q0003', // Sono (PHQ-9 #3)
  'Q0010', // Ansiedade (GAD-7 #1)
  'Q0017', // Elevação bipolar (MDQ #1)
  'Q0020', // Necessidade reduzida de sono (MDQ #4 — discriminante ouro)
  'Q0024', // Aumento de energia (MDQ #8)
  'Q0043', // Duração depressão ≥ 2 sem
  'Q0045', // Curso crônico ≥ 2 anos (Distimia)
  'Q0051', // Oscilações rápidas relacionais (TPB vs TB)
  'Q0068', // Exaustão ocupacional (Burnout)
  'Q0072', // Perda / estressor recente (Luto / Adaptação)
  'Q0080', // Atenção infância < 12 anos (TDAH)
  'Q0063', // Padrão pré-menstrual (TDPM)
  'Q0085', // Sinais físicos/tireoide (Exclusão orgânica)
  'Q0088', // Álcool / substâncias
  'Q0091', // Prejuízo funcional global
  'Q0009'  // PHQ-9 Item 9 — Triagem obrigatória de segurança
];

const CSSRS_SEQUENCE = ['Q0032', 'Q0033', 'Q0034', 'Q0035', 'Q0036', 'Q0037'];

export function selectNextQuestion(answers, mode = 'essential', history = []) {
  const answeredSet = new Set(Object.keys(answers));

  // 1. PRIORIDADE ABSOLUTA: Se PHQ-9 Item 9 >= 1 ou C-SSRS inicial positivo, completar estratificação C-SSRS
  const phq9Alert = (answers.Q0009 ?? 0) >= 1;
  const cssrsEarlyAlert = (answers.Q0032 ?? 0) >= 1 || (answers.Q0033 ?? 0) >= 1;
  if (phq9Alert || cssrsEarlyAlert) {
    for (const id of CSSRS_SEQUENCE) {
      if (!answeredSet.has(id)) {
        // Se itens 1 e 2 forem "Não" (0), não precisamos estender itens 3..6 desnecessariamente
        if ((id === 'Q0034' || id === 'Q0035' || id === 'Q0036') && answers.Q0032 === 0 && answers.Q0033 === 0) {
          continue;
        }
        return QUESTION_MAP.get(id);
      }
    }
  }

  // 2. ESPINHA DORSAL UNIVERSAL (Fase 1 — garante cobertura rápida de todos os eixos e diferenciais)
  for (const id of PHASE1_SPINE) {
    if (!answeredSet.has(id)) {
      return QUESTION_MAP.get(id);
    }
  }

  // Avaliar perfil parcial para guiar seleção adaptativa por ganho de informação
  const profile = evaluateProfile(answers);
  const probMap = {};
  for (const r of profile.allSorted) {
    probMap[r.id] = r.probability / 100;
  }

  // 3. RAMIFICAÇÕES CLÍNICAS DIRECIONADAS (Garante que critérios decisivos sejam checados)
  const bipolarSuspect =
    probMap.tb1 >= 0.28 ||
    probMap.tb2 >= 0.28 ||
    probMap.ciclotimia >= 0.28 ||
    (answers.Q0017 ?? 0) >= 1 ||
    (answers.Q0020 ?? 0) >= 1 ||
    (answers.Q0024 ?? 0) >= 1;

  if (bipolarSuspect) {
    const bipolarFollowups = ['Q0047', 'Q0049', 'Q0050', 'Q0053', 'Q0048', 'Q0040', 'Q0030', 'Q0031', 'Q0052'];
    for (const id of bipolarFollowups) {
      if (!answeredSet.has(id)) return QUESTION_MAP.get(id);
    }
  }

  if (probMap.burnout >= 0.35 && !answeredSet.has('Q0070')) {
    return QUESTION_MAP.get('Q0070'); // Melhora nas férias? (Discriminante ouro Burnout vs TDM)
  }
  if (probMap.luto_adaptacao >= 0.35 && !answeredSet.has('Q0073')) {
    return QUESTION_MAP.get('Q0073'); // Ondas de saudade?
  }
  if (probMap.tpb_reg >= 0.35) {
    for (const id of ['Q0076', 'Q0077', 'Q0052']) {
      if (!answeredSet.has(id)) return QUESTION_MAP.get(id);
    }
  }
  if (probMap.tdah >= 0.32 && !answeredSet.has('Q0081')) {
    return QUESTION_MAP.get('Q0081'); // ≥ 2 ambientes?
  }
  if (probMap.tdpm >= 0.35 && !answeredSet.has('Q0064')) {
    return QUESTION_MAP.get('Q0064'); // Prejuízo TDPM?
  }

  // No modo Aprofundado (deep), completar PHQ-9 e GAD-7 cedo para relatório completo
  if (mode === 'deep') {
    const validatedIds = [
      'Q0005', 'Q0006', 'Q0007', 'Q0008', // completa PHQ-9
      'Q0011', 'Q0012', 'Q0013', 'Q0014', 'Q0015', 'Q0016' // completa GAD-7
    ];
    for (const id of validatedIds) {
      if (!answeredSet.has(id)) return QUESTION_MAP.get(id);
    }
    if (bipolarSuspect) {
      for (let i = 18; i <= 29; i += 1) {
        const id = `Q${String(i).padStart(4, '0')}`;
        if (!answeredSet.has(id)) return QUESTION_MAP.get(id);
      }
    }
  }

  // 4. SELEÇÃO ADAPTATIVA POR GANHO DE INFORMAÇÃO NO BANCO COMPLETO DE 2.060 PERGUNTAS
  const recentHistory = history.slice(-18);
  const recentStems = new Set(recentHistory.map((id) => QUESTION_MAP.get(id)?.stemId).filter(Boolean));
  const recentLenses = new Set(history.slice(-7).map((id) => QUESTION_MAP.get(id)?.lensId).filter(Boolean));
  const lastDomains = history.slice(-2).map((id) => QUESTION_MAP.get(id)?.domain);

  const topHypotheses = new Set(profile.allSorted.slice(0, 4).map((r) => r.id));

  let bestQ = null;
  let bestScore = -Infinity;

  for (const q of QUESTION_BANK) {
    if (answeredSet.has(q.id)) continue;

    // Não disparar C-SSRS 4..6 se usuário não sinalizou risco prévio em modo essencial
    if (
      (q.id === 'Q0034' || q.id === 'Q0035' || q.id === 'Q0036' || q.id === 'Q0037') &&
      !phq9Alert &&
      !cssrsEarlyAlert
    ) {
      continue;
    }

    // Não insistir em TDPM se usuário já marcou 0 em Q0063
    if (answers.Q0063 === 0 && (q.weights.tdpm || 0) >= 0.7 && Object.keys(q.weights).length <= 2) {
      continue;
    }

    // Entropia esperada: máxima quando p está próximo de 0.5 (incerteza clínica)
    let infoGain = 0;
    for (const [cid, w] of Object.entries(q.weights || {})) {
      const p = probMap[cid] ?? 0.15;
      const entropy = 4 * p * (1 - p); // [0..1], pico em p = 0.5
      const focusMult = topHypotheses.has(cid) ? 1.55 : 0.75;
      infoGain += Math.abs(w) * (0.28 + entropy) * focusMult;
    }

    // Itens de exclusão orgânica têm valor intrínseco para segurança diagnóstica
    if (q.flags && q.flags.includes('organic_flag')) {
      infoGain += 0.9;
    }

    let score = infoGain * (q.discrimination || 1.0);

    // Prioriza camada core antes de mergulhar fundo na camada expandida, mas mescla suavemente após ~24 itens
    if (q.layer === 'core') {
      score *= answeredSet.size < 45 ? 1.45 : 1.15;
    }

    // Penalidades fortes de diversidade para nunca parecer repetitivo!
    if (recentStems.has(q.stemId)) score *= 0.08;
    if (recentLenses.has(q.lensId)) score *= 0.35;
    if (lastDomains.includes(q.domain)) score *= 0.68;

    // Bônus leve para domínios ainda pouco explorados
    const domCount = profile.domainCoverage[q.domain] || 0;
    if (domCount === 0) score += 0.75;
    else if (domCount === 1) score += 0.3;

    if (score > bestScore) {
      bestScore = score;
      bestQ = q;
    }
  }

  return bestQ;
}

/**
 * Gera resumo textual clínico estruturado e anonimizado para levar à consulta.
 */
export function generateClinicalSummaryText(profile) {
  const lines = [];
  lines.push('==============================================================');
  lines.push('LÚMEN HUMOR — RESUMO DE RASTREIO CLÍNICO ADAPTATIVO (ANONIMIZADO)');
  lines.push('NOTA: Rastreio informacional (DSM-5-TR / CID-11). NÃO constitui diagnóstico médico.');
  lines.push('==============================================================');
  lines.push(`Data: ${new Date().toLocaleDateString('pt-BR')} | Perguntas respondidas: ${profile.answeredCount} de ${profile.totalBankSize} | Precisão estimada: ${profile.confidenceScore}%`);
  lines.push('');

  if (profile.safety.triggered) {
    lines.push(`*** ALERTA DE SEGURANÇA (${profile.safety.level.toUpperCase()}) ***`);
    lines.push(profile.safety.headline);
    for (const r of profile.safety.reasons) lines.push(`- ${r}`);
    lines.push('Canais 24h: CVV 188 | SAMU 192 | UPA 24h / CAPS III');
    lines.push('');
  }

  lines.push('--- 1. ESPECTRO DO HUMOR (COMPATIBILIDADE SINTOMÁTICA) ---');
  for (const item of profile.moodResults.slice(0, 6)) {
    lines.push(`• ${item.name} [CID-11: ${item.cid11}]: ${item.probability}% (±${item.margin}%) — ${item.tierLabel}`);
    for (const note of item.clinicalNotes) lines.push(`    Nota clínica: ${note}`);
  }
  lines.push('');

  lines.push('--- 2. DIAGNÓSTICOS DIFERENCIAIS PRIORITÁRIOS ---');
  for (const item of profile.differentialResults) {
    lines.push(`• ${item.name} [CID-11: ${item.cid11}]: ${item.probability}% — ${item.tierLabel}`);
    for (const note of item.clinicalNotes) lines.push(`    Nota clínica: ${note}`);
  }
  lines.push('');

  lines.push('--- 3. SUB-ESCORES DE ESCALAS VALIDADAS ---');
  const { phq9, gad7, mdq } = profile.scales;
  lines.push(`• PHQ-9 (${phq9.answered}/9 itens): ${phq9.score}/${phq9.maxScore} — ${phq9.band}${phq9.item9Alert ? ' [ALERTA ITEM 9]' : ''}`);
  lines.push(`• GAD-7 (${gad7.answered}/7 itens): ${gad7.score}/${gad7.maxScore} — ${gad7.band}`);
  lines.push(`• MDQ (${mdq.answered}/13 sintomas): ${mdq.yesCount} "Sim" — ${mdq.interpretation}`);
  lines.push('');

  if (profile.organicAlert.triggered) {
    lines.push('--- 4. PASSO 0: EXCLUSÃO ORGÂNICA / SUBSTÂNCIAS SINALIZADA ---');
    lines.push('Foram marcados sinais físicos, de sono ou uso de substâncias/medicações que podem mimetizar transtornos do humor.');
    for (const w of profile.organicAlert.recommendedWorkup) lines.push(`- Sugestão para discutir com médico: ${w}`);
    lines.push('');
  }

  lines.push('--- 5. PERGUNTAS SUGERIDAS PARA LEVAR AO PROFISSIONAL ---');
  const topLead = profile.allSorted[0];
  if (topLead) {
    for (const q of topLead.consultationQuestions) lines.push(`• ${q}`);
  }

  return lines.join('\n');
}
