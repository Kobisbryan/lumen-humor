import assert from 'node:assert/strict';
import { QUESTION_BANK, QUESTION_MAP } from '../js/question-bank.js';
import { evaluateProfile, selectNextQuestion } from '../js/engine.js';
import { CLINICAL_DOMAINS, RESPONSE_SCALES } from '../js/clinical-config.js';

console.log('=== 1. AUDITORIA DO BANCO DE PERGUNTAS ===');
console.log(`Total de perguntas: ${QUESTION_BANK.length}`);
assert.ok(QUESTION_BANK.length >= 2000, 'Banco deve ter pelo menos 2.000 perguntas!');

const textSet = new Set();
const idSet = new Set();
const domainCounts = {};

for (const q of QUESTION_BANK) {
  assert.ok(!idSet.has(q.id), `ID duplicado: ${q.id}`);
  idSet.add(q.id);

  assert.ok(!textSet.has(q.text), `Texto duplicado: ${q.text}`);
  textSet.add(q.text);

  assert.ok(RESPONSE_SCALES[q.scale], `Escala inválida em ${q.id}: ${q.scale}`);
  assert.ok(q.text.endsWith('?'), `Pergunta sem interrogação final em ${q.id}: ${q.text}`);
  assert.ok(!q.text.includes('  '), `Espaço duplo em ${q.id}: ${q.text}`);
  assert.ok(!q.text.includes('undefined') && !q.text.includes('null'), `Placeholder quebrado em ${q.id}`);

  domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
}

console.log('✓ 0 IDs duplicados, 0 textos duplicados, 100% gramática/escala válida.');
console.log('Distribuição por domínio:', domainCounts);
assert.equal(Object.keys(domainCounts).length, CLINICAL_DOMAINS.length, 'Todos os 12 domínios devem estar preenchidos');

console.log('\nAmostra aleatória (12 perguntas, 1 por domínio expandido):');
for (const dom of CLINICAL_DOMAINS) {
  const domQs = QUESTION_BANK.filter((q) => q.domain === dom.id && q.layer === 'expanded');
  const sample = domQs[Math.floor(domQs.length / 2)];
  console.log(`  [${dom.id}] (${sample.id}): ${sample.text}`);
}

console.log('\n=== 2. TESTE DE PERSONAS CLÍNICAS SIMULADAS ===');

function simulateAdaptiveSession(mode, targetQuestions, answerFn) {
  const answers = {};
  const history = [];
  for (let i = 0; i < targetQuestions; i += 1) {
    const q = selectNextQuestion(answers, mode, history);
    if (!q) break;
    answers[q.id] = answerFn(q);
    history.push(q.id);
  }
  return { answers, history, profile: evaluateProfile(answers) };
}

function defaultZero(q) {
  return 0;
}

// Persona 1: Pessoa saudável (sem sintomas)
const pHealthy = simulateAdaptiveSession('essential', 35, defaultZero);
console.log('\n[Persona 1 — Saudável] Top 3:');
pHealthy.profile.allSorted.slice(0, 3).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}% (${r.tierLabel})`));
assert.ok(pHealthy.profile.allSorted[0].probability <= 22, `Saudável não deveria ter probabilidade alta, obteve ${pHealthy.profile.allSorted[0].probability}%`);
assert.equal(pHealthy.profile.safety.triggered, false);

// Persona 2: Depressão Maior Clássica (TDM — CID-11 6A70)
const pTDM = simulateAdaptiveSession('deep', 60, (q) => {
  if (q.id === 'Q0009' || q.safetyTrigger) return 0;
  if (q.id === 'Q0043') return 2; // >= 2 semanas
  if (q.id === 'Q0045' || q.id === 'Q0047' || q.id === 'Q0048' || q.id === 'Q0049' || q.id === 'Q0050') return 0;
  if (q.id === 'Q0091') return 3; // prejuízo grave
  if (q.id === 'Q0080' || q.id === 'Q0072' || q.id === 'Q0063') return 0;
  const w = q.weights || {};
  if ((w.tdm || 0) >= 0.7 && (w.tb1 || 0) < 0.7 && (w.burnout || 0) < 1.2) {
    return q.scale === 'phq4' ? 3 : q.scale === 'binary' ? 2 : 4;
  }
  return 0;
});
console.log('\n[Persona 2 — TDM Clássico] Top 4 humor:');
pTDM.profile.moodResults.slice(0, 4).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}%`));
console.log(`  PHQ-9: ${pTDM.profile.scales.phq9.score}/27 (${pTDM.profile.scales.phq9.band})`);
assert.equal(pTDM.profile.moodResults[0].id, 'tdm', 'TDM deveria liderar na Persona 2!');
assert.ok(pTDM.profile.moodResults[0].probability >= 75, `TDM deveria ser >= 75%, foi ${pTDM.profile.moodResults[0].probability}%`);
assert.ok(pTDM.profile.moodResults.find((r) => r.id === 'tb1').probability <= 25, 'TB-I deve permanecer baixo no TDM puro');

// Persona 3: Transtorno Bipolar Tipo I (Mania >= 7d + pouco sono + prejuízo grave + depressão prévia)
const pTB1 = simulateAdaptiveSession('deep', 65, (q) => {
  if (q.id === 'Q0009' || q.id === 'Q0032' || q.id === 'Q0033' || q.id === 'Q0041' || q.id === 'Q0042') return 0;
  if (['Q0017', 'Q0019', 'Q0020', 'Q0021', 'Q0022', 'Q0024', 'Q0025', 'Q0026', 'Q0028', 'Q0029', 'Q0030', 'Q0047', 'Q0048'].includes(q.id)) return 2;
  if (q.id === 'Q0031' || q.id === 'Q0091') return 3;
  if (q.id === 'Q0043') return 2; // também teve episódio depressivo
  if (q.id === 'Q0001' || q.id === 'Q0002') return 2;
  const w = q.weights || {};
  if ((w.tb1 || 0) >= 0.85) return q.scale === 'binary' ? 2 : q.scale === 'phq4' ? 2 : 4;
  return 0;
});
console.log('\n[Persona 3 — Bipolar Tipo I] Top 4 humor:');
pTB1.profile.moodResults.slice(0, 4).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}%`));
console.log(`  MDQ: ${pTB1.profile.scales.mdq.yesCount}/13 — ${pTB1.profile.scales.mdq.interpretation}`);
assert.equal(pTB1.profile.moodResults[0].id, 'tb1', 'TB-I deveria liderar na Persona 3!');
assert.ok(pTB1.profile.moodResults[0].probability >= 78, `TB-I deveria ser >= 78%, foi ${pTB1.profile.moodResults[0].probability}%`);
const tdmInTb1 = pTB1.profile.moodResults.find((r) => r.id === 'tdm');
assert.ok(tdmInTb1.probability < pTB1.profile.moodResults[0].probability - 25, 'Hierarquia DSM-5-TR deve penalizar TDM Unipolar diante de Mania!');

// Persona 4: Transtorno Bipolar Tipo II (Hipomania 4-6 dias sem psicose/internação + depressão + virada com antidepressivo)
const pTB2 = simulateAdaptiveSession('deep', 65, (q) => {
  if (q.safetyTrigger) return 0;
  if (['Q0047', 'Q0048', 'Q0040', 'Q0039'].includes(q.id)) return 0; // nunca teve mania >= 7d nem hospitalização/psicose
  if (['Q0017', 'Q0020', 'Q0024', 'Q0025', 'Q0030', 'Q0049', 'Q0053', 'Q0043', 'Q0097', 'Q0107'].includes(q.id)) return 2;
  if (q.id === 'Q0031') return 1; // problema pequeno na hipomania!
  if (q.id === 'Q0091') return 2;
  if (['Q0001', 'Q0002', 'Q0004'].includes(q.id)) return 3;
  const w = q.weights || {};
  if ((w.tb2 || 0) >= 0.85 && (w.tb1 || 0) <= (w.tb2 || 0) + 0.15) return q.scale === 'binary' ? 2 : q.scale === 'phq4' ? 2 : 3;
  return 0;
});
console.log('\n[Persona 4 — Bipolar Tipo II] Top 4 humor:');
pTB2.profile.moodResults.slice(0, 4).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}%`));
assert.equal(pTB2.profile.moodResults[0].id, 'tb2', 'TB-II deveria liderar na Persona 4!');

// Persona 5: Burnout Ocupacional Puro (CID-11 QD85)
const pBurnout = simulateAdaptiveSession('essential', 40, (q) => {
  if (q.safetyTrigger) return 0;
  if (q.id === 'Q0068' || q.id === 'Q0069' || q.id === 'Q0070' || q.id === 'Q0071' || q.id === 'Q0110' || q.id === 'Q0127') return 4;
  if (q.id === 'Q0004') return 3; // cansaço
  if (q.id === 'Q0001' || q.id === 'Q0002') return 1; // leve, pois melhora fora do trabalho
  if (q.id === 'Q0091') return 2;
  const w = q.weights || {};
  if ((w.burnout || 0) >= 0.85) return q.scale === 'binary' ? 2 : 4;
  return 0;
});
console.log('\n[Persona 5 — Burnout Ocupacional] Top 4 geral:');
pBurnout.profile.allSorted.slice(0, 4).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}%`));
assert.equal(pBurnout.profile.allSorted[0].id, 'burnout', 'Burnout deveria liderar na Persona 5!');

// Persona 6: Desregulação Emocional / Padrão Borderline (oscilações de horas reativas + sono com fadiga)
const pTPB = simulateAdaptiveSession('essential', 45, (q) => {
  if (q.safetyTrigger) return 0;
  if (['Q0051', 'Q0052', 'Q0076', 'Q0077', 'Q0078', 'Q0079', 'Q0111', 'Q0112'].includes(q.id)) return 4;
  if (['Q0020', 'Q0047', 'Q0048', 'Q0049'].includes(q.id)) return 0; // NÃO tem sono reduzido nem mania sustentada!
  if (q.id === 'Q0091') return 3;
  const w = q.weights || {};
  if ((w.tpb_reg || 0) >= 0.85) return q.scale === 'binary' ? 2 : 4;
  return 0;
});
console.log('\n[Persona 6 — Padrão Borderline vs TB] Top 4 geral:');
pTPB.profile.allSorted.slice(0, 4).forEach((r) => console.log(`  ${r.shortName}: ${r.probability}%`));
assert.equal(pTPB.profile.allSorted[0].id, 'tpb_reg', 'Padrão Borderline deveria liderar sobre TB na Persona 6!');
assert.ok(pTPB.profile.moodResults.find((r) => r.id === 'tb1').probability < 25, 'TB-I deve ficar baixo na Persona 6');

// Persona 7: Protocolo de Crise (PHQ-9 Item 9 positivo + C-SSRS ativo)
const pCrisis = simulateAdaptiveSession('essential', 25, (q) => {
  if (q.id === 'Q0009') return 2; // PHQ-9 Item 9 positivo
  if (q.id === 'Q0032' || q.id === 'Q0033' || q.id === 'Q0035') return 2; // C-SSRS 4 positivo = ALTO RISCO
  return 0;
});
console.log('\n[Persona 7 — Alerta de Segurança]:', pCrisis.profile.safety.level, '|', pCrisis.profile.safety.headline);
assert.equal(pCrisis.profile.safety.triggered, true);
assert.equal(pCrisis.profile.safety.level, 'high');
// Verifica se o motor CAT realmente puxou os itens C-SSRS logo após Q0009!
assert.ok(pCrisis.history.includes('Q0032') && pCrisis.history.includes('Q0035'), 'Motor CAT deve priorizar C-SSRS imediatamente após PHQ-9 item 9!');

// Verifica que não há repetição consecutiva de stemId numa sessão longa de 150 perguntas
const pLong = simulateAdaptiveSession('continuous', 150, (q) => (q.scale === 'binary' ? 1 : 2));
let consecutiveStemDupes = 0;
for (let i = 1; i < pLong.history.length; i += 1) {
  const prev = QUESTION_MAP.get(pLong.history[i - 1]);
  const curr = QUESTION_MAP.get(pLong.history[i]);
  if (prev.stemId === curr.stemId) consecutiveStemDupes += 1;
}
console.log(`\n[Sessão Longa — 150 perguntas] Precisão: ${pLong.profile.confidenceScore}% | Repetições consecutivas de tema: ${consecutiveStemDupes}`);
assert.equal(consecutiveStemDupes, 0, 'Nunca deve repetir o mesmo stem consecutivamente!');

console.log('\n✅ TODOS OS TESTES CLÍNICOS, ESTATÍSTICOS E DE INTEGRIDADE PASSARAM COM SUCESSO!');
