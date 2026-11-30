/**
 * Lúmen Humor — Controlador da Interface Web
 * Gerencia navegação, estado local persistente, questionário adaptativo (CAT),
 * relatório de probabilidades com gráfico radar SVG, explorador de 2.060 perguntas
 * e protocolo imediato de acolhimento/crise.
 */

import { CLINICAL_DOMAINS, CONDITIONS, CRISIS_RESOURCES, RESPONSE_SCALES } from './clinical-config.js';
import { QUESTION_BANK, QUESTION_MAP } from './question-bank.js';
import { evaluateProfile, evaluateSafety, generateClinicalSummaryText, selectNextQuestion } from './engine.js';

const STORAGE_KEY = 'lumen_humor_state_v1';
const SAFETY_PLAN_KEY = 'lumen_humor_safety_plan_v1';

const MODE_TARGETS = {
  essential: 30,
  deep: 75,
  continuous: 2060
};

const state = {
  view: 'home', // 'home' | 'quiz' | 'report' | 'bank'
  mode: 'essential',
  answers: {}, // { Q0001: 2, ... }
  history: [], // ordem de IDs apresentados
  skipped: new Set(),
  currentIndex: 0, // índice em history
  targetCount: 30,
  crisisModalShownForLevel: 'none',
  bankPage: 1,
  bankFilters: {
    search: '',
    domain: 'all',
    condition: 'all',
    layer: 'all'
  }
};

/* =========================================================================
   Persistência Local (100% privada no navegador)
   ========================================================================= */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.answers === 'object') {
      state.answers = parsed.answers || {};
      state.history = Array.isArray(parsed.history) ? parsed.history.filter((id) => QUESTION_MAP.has(id)) : [];
      state.mode = parsed.mode || 'essential';
      state.targetCount = parsed.targetCount || MODE_TARGETS[state.mode] || 30;
      state.currentIndex = Math.min(parsed.currentIndex || 0, Math.max(0, state.history.length - 1));
    }
  } catch {
    // Ignora erro de storage indisponível
  }
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        answers: state.answers,
        history: state.history,
        mode: state.mode,
        targetCount: state.targetCount,
        currentIndex: state.currentIndex
      })
    );
  } catch {
    // Ignora quota/storage indisponível
  }
}

function clearSession() {
  state.answers = {};
  state.history = [];
  state.skipped.clear();
  state.currentIndex = 0;
  state.crisisModalShownForLevel = 'none';
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  updateHeaderBadges();
  renderHome();
  showToast('Sessão reiniciada com privacidade.');
}

/* =========================================================================
   Utilitários de UI
   ========================================================================= */
function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

function updateHeaderBadges() {
  const count = Object.keys(state.answers).length;
  const badge = document.getElementById('nav-answered-badge');
  if (badge) badge.textContent = String(count);

  const bankTotal = document.getElementById('nav-bank-total');
  if (bankTotal) bankTotal.textContent = QUESTION_BANK.length.toLocaleString('pt-BR');
}

function setView(viewName) {
  state.view = viewName;
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  if (viewName === 'home') renderHome();
  if (viewName === 'quiz') {
    ensureCurrentQuestion();
    renderQuiz();
  }
  if (viewName === 'report') renderReport();
  if (viewName === 'bank') renderBank();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================================================
   VIEW 1: INÍCIO
   ========================================================================= */
function renderHome() {
  const count = Object.keys(state.answers).length;
  const heroTotal = document.getElementById('hero-total-questions');
  if (heroTotal) heroTotal.textContent = QUESTION_BANK.length.toLocaleString('pt-BR');

  const resumeSlot = document.getElementById('resume-banner-slot');
  if (resumeSlot) {
    if (count > 0) {
      const profile = evaluateProfile(state.answers);
      resumeSlot.innerHTML = `
        <div class="resume-banner">
          <div>
            <strong>Você tem uma avaliação em andamento</strong>
            <div style="font-size: 0.88rem; color: var(--text-secondary);">
              <span class="mono">${count}</span> perguntas respondidas • Precisão estimada: <strong class="mono">${profile.confidenceScore}%</strong>
            </div>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button id="resume-continue-btn" class="btn btn-primary btn-sm" type="button">Continuar Avaliação</button>
            <button id="resume-report-btn" class="btn btn-secondary btn-sm" type="button">Ver Probabilidades</button>
            <button id="resume-reset-btn" class="btn btn-ghost btn-sm" type="button">Apagar e Recomeçar</button>
          </div>
        </div>
      `;
      document.getElementById('resume-continue-btn')?.addEventListener('click', () => setView('quiz'));
      document.getElementById('resume-report-btn')?.addEventListener('click', () => setView('report'));
      document.getElementById('resume-reset-btn')?.addEventListener('click', () => clearSession());
    } else {
      resumeSlot.innerHTML = '';
    }
  }

  const pillsEl = document.getElementById('home-condition-pills');
  if (pillsEl && !pillsEl.hasChildNodes()) {
    pillsEl.innerHTML = Object.values(CONDITIONS)
      .map(
        (c) =>
          `<span class="condition-pill">${escapeHtml(c.shortName)} <span class="mono" style="opacity:0.75;">(${escapeHtml(c.cid11.split(' ')[0])})</span></span>`
      )
      .join('');
  }
}

function startMode(mode) {
  state.mode = mode;
  const answeredCount = Object.keys(state.answers).length;
  const baseTarget = MODE_TARGETS[mode] || 30;
  state.targetCount = answeredCount >= baseTarget && mode !== 'continuous' ? answeredCount + 15 : baseTarget;
  saveState();
  setView('quiz');
}

/* =========================================================================
   VIEW 2: QUESTIONÁRIO ADAPTATIVO (CAT)
   ========================================================================= */
function pickNextUnanswered() {
  // Usa answers + skipped para não devolver imediatamente uma pergunta pulada
  const virtualAnswers = { ...state.answers };
  for (const skippedId of state.skipped) {
    if (virtualAnswers[skippedId] === undefined) {
      virtualAnswers[skippedId] = 0;
    }
  }
  const next = selectNextQuestion(virtualAnswers, state.mode, state.history);
  return next;
}

function ensureCurrentQuestion() {
  if (state.history.length === 0) {
    const first = pickNextUnanswered();
    if (first) {
      state.history.push(first.id);
      state.currentIndex = 0;
    }
    return;
  }

  // Se o item atual já não existe ou foi removido
  if (!state.history[state.currentIndex]) {
    state.currentIndex = Math.max(0, state.history.length - 1);
  }
}

function renderQuiz() {
  const answeredCount = Object.keys(state.answers).length;
  const profile = evaluateProfile(state.answers);
  const currentId = state.history[state.currentIndex];
  const q = currentId ? QUESTION_MAP.get(currentId) : null;

  document.getElementById('quiz-answered-count').textContent = String(answeredCount);
  const targetLabel = document.getElementById('quiz-target-label');
  if (state.mode === 'continuous') {
    targetLabel.textContent = ` / ${QUESTION_BANK.length.toLocaleString('pt-BR')}`;
  } else {
    targetLabel.textContent = ` / ${state.targetCount}`;
  }
  document.getElementById('quiz-confidence-pct').textContent = `${profile.confidenceScore}%`;

  const pct =
    state.mode === 'continuous'
      ? Math.min(100, Math.round((answeredCount / 150) * 100))
      : Math.min(100, Math.round((answeredCount / state.targetCount) * 100));
  document.getElementById('quiz-progress-fill').style.width = `${pct}%`;
  document.getElementById('quiz-progress-bar').setAttribute('aria-valuenow', String(pct));

  // Milestone Banner quando atinge a meta do modo (mas permite continuar nas 2.060!)
  const milestoneSlot = document.getElementById('quiz-milestone-slot');
  if (answeredCount >= state.targetCount && state.mode !== 'continuous') {
    milestoneSlot.innerHTML = `
      <div class="milestone-card">
        <div>
          <h3>Meta de ${state.targetCount} perguntas concluída — Precisão atual: ${profile.confidenceScore}%</h3>
          <p>Você já tem um relatório detalhado pronto, ou pode responder +15 perguntas adaptativas do banco de 2.060 para estreitar ainda mais a margem de confiança.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button id="milestone-report-btn" class="btn btn-primary btn-sm" type="button">Ver Relatório Completo</button>
          <button id="milestone-more-btn" class="btn btn-secondary btn-sm" type="button">+15 Perguntas Adaptativas</button>
        </div>
      </div>
    `;
    document.getElementById('milestone-report-btn')?.addEventListener('click', () => setView('report'));
    document.getElementById('milestone-more-btn')?.addEventListener('click', () => {
      state.targetCount += 15;
      saveState();
      renderQuiz();
      showToast('Meta ampliada em +15 perguntas adaptativas.');
    });
  } else {
    milestoneSlot.innerHTML = '';
  }

  if (!q) {
    document.getElementById('quiz-question-text').textContent =
      'Você concluiu todas as 2.060 perguntas do banco clínico!';
    document.getElementById('quiz-options-stack').innerHTML = `
      <button class="btn btn-primary" type="button" id="all-done-report-btn">Abrir Relatório Completo</button>
    `;
    document.getElementById('all-done-report-btn')?.addEventListener('click', () => setView('report'));
    return;
  }

  const dom = CLINICAL_DOMAINS.find((d) => d.id === q.domain);
  document.getElementById('quiz-domain-chip').textContent = dom ? dom.name : q.domain;
  const instTag = q.instrument ? `${q.instrument.name} • ` : '';
  document.getElementById('quiz-meta-right').textContent = `${instTag}${q.id} • ${q.temporalWindow}`;
  document.getElementById('quiz-question-text').textContent = q.text;

  const scale = RESPONSE_SCALES[q.scale];
  const selectedVal = state.answers[q.id];
  const stack = document.getElementById('quiz-options-stack');
  stack.innerHTML = scale.options
    .map(
      (opt, idx) => `
      <button
        type="button"
        class="option-btn ${selectedVal === opt.value ? 'selected' : ''}"
        data-opt-value="${opt.value}"
        role="radio"
        aria-checked="${selectedVal === opt.value ? 'true' : 'false'}"
      >
        <span>${escapeHtml(opt.label)}</span>
        <span class="option-key">${idx + 1}</span>
      </button>
    `
    )
    .join('');

  stack.querySelectorAll('.option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.optValue);
      handleAnswerQuestion(q, val);
    });
  });

  const critText = document.getElementById('quiz-criterion-text');
  const targetConds = Object.entries(q.weights || {})
    .filter(([, w]) => w > 0.35)
    .map(([cid]) => CONDITIONS[cid]?.shortName)
    .filter(Boolean);
  critText.textContent = `${q.criterion || 'Investigação semiológica detalhada.'}${
    targetConds.length ? ` Eixos relacionados: ${targetConds.join(', ')}.` : ''
  }`;
  document.getElementById('quiz-criterion-details').open = false;

  const prevBtn = document.getElementById('quiz-prev-btn');
  prevBtn.disabled = state.currentIndex <= 0;
  prevBtn.style.opacity = state.currentIndex <= 0 ? '0.45' : '1';
}

function handleAnswerQuestion(question, rawValue) {
  state.answers[question.id] = rawValue;
  state.skipped.delete(question.id);
  updateHeaderBadges();
  saveState();

  // Verificação imediata de segurança (Prioridade Absoluta)
  const safety = evaluateSafety(state.answers);
  const order = { none: 0, low: 1, moderate: 2, high: 3 };
  if (safety.triggered && order[safety.level] > order[state.crisisModalShownForLevel]) {
    state.crisisModalShownForLevel = safety.level;
    openCrisisModal(safety);
  }

  // Avança para próxima pergunta na história ou seleciona via CAT
  if (state.currentIndex < state.history.length - 1) {
    state.currentIndex += 1;
  } else {
    const next = pickNextUnanswered();
    if (next) {
      state.history.push(next.id);
      state.currentIndex = state.history.length - 1;
    }
  }

  saveState();
  renderQuiz();
}

/* =========================================================================
   VIEW 3: RELATÓRIO DE PROBABILIDADES & APOIO CLÍNICO
   ========================================================================= */
function buildRadarSvg(radarData) {
  const cx = 180;
  const cy = 165;
  const maxR = 108;
  const n = radarData.length;

  const pointAt = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1.0].map((r) => {
    const pts = radarData.map((_, i) => pointAt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#dcd5c8" stroke-width="1" />`;
  });

  const spokes = radarData.map((_, i) => {
    const [x, y] = pointAt(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e3ddd1" stroke-width="1" />`;
  });

  const dataPts = radarData
    .map((d, i) => pointAt(i, Math.max(0.06, d.score / 100)).map((v) => v.toFixed(1)).join(','))
    .join(' ');

  const dots = radarData.map((d, i) => {
    const [x, y] = pointAt(i, Math.max(0.06, d.score / 100));
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#1c5954" stroke="#ffffff" stroke-width="1.5" />`;
  });

  const labels = radarData.map((d, i) => {
    const [x, y] = pointAt(i, 1.24);
    const anchor = Math.abs(x - cx) < 12 ? 'middle' : x > cx ? 'start' : 'end';
    return `
      <text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="${anchor}" fill="#1a2424" font-size="11.5" font-weight="600">${escapeHtml(d.label)}</text>
      <text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="${anchor}" fill="#768382" font-size="10.5" font-family="JetBrains Mono, monospace">${d.score}%</text>
    `;
  });

  return `
    <svg class="radar-svg" viewBox="0 0 360 330" role="img" aria-label="Gráfico radar dos 6 eixos sintomáticos">
      ${rings.join('')}
      ${spokes.join('')}
      <polygon points="${dataPts}" fill="rgba(28, 89, 84, 0.2)" stroke="#1c5954" stroke-width="2.2" />
      ${dots.join('')}
      ${labels.join('')}
    </svg>
  `;
}

function renderConditionCard(item, openByDefault = false) {
  const notesHtml = item.clinicalNotes.length
    ? `<ul class="condition-notes">${item.clinicalNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`
    : '';

  const signalsHtml = item.topSignals.length
    ? `
      <div>
        <strong style="color: var(--text-primary);">Sinais que mais elevaram este índice nas suas respostas:</strong>
        <ul style="margin: 6px 0 0; padding-left: 18px;">
          ${item.topSignals.map((s) => `<li>${escapeHtml(s.text)}</li>`).join('')}
        </ul>
      </div>
    `
    : '';

  return `
    <article class="condition-card">
      <div class="condition-top">
        <div class="condition-title-wrap">
          <h3>${escapeHtml(item.name)}</h3>
          <div>
            <span class="cid-tag">CID-11: ${escapeHtml(item.cid11)}</span>
            <span class="tier-badge tier-${item.tier}">${escapeHtml(item.tierLabel)}</span>
          </div>
        </div>
        <div class="prob-display">
          <div class="prob-number">${item.probability}%</div>
          <span class="prob-margin">±${item.margin}% • ${item.itemsEvaluated} itens</span>
        </div>
      </div>

      <div class="prob-bar-track" aria-hidden="true">
        <div class="prob-bar-fill fill-${item.tier}" style="width: ${item.probability}%;"></div>
      </div>

      <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 4px;">
        ${escapeHtml(item.summary)}
      </p>

      ${notesHtml}

      <details class="condition-details" ${openByDefault ? 'open' : ''}>
        <summary>Ver critérios DSM-5-TR / CID-11, diferenciais e perguntas para levar à consulta</summary>
        <div class="detail-inner">
          <div>
            <strong style="color: var(--text-primary);">Duração / Curso de referência:</strong> ${escapeHtml(item.minDuration)}
          </div>
          <div>
            <strong style="color: var(--text-primary);">Critérios nucleares:</strong>
            <ul style="margin: 6px 0 0; padding-left: 18px;">
              ${item.coreCriteria.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
          ${signalsHtml}
          <div>
            <strong style="color: var(--text-primary);">Principais diferenciais a investigar:</strong> ${escapeHtml(item.keyDifferentials.join(' • '))}
          </div>
          <div>
            <strong style="color: var(--text-primary);">Perguntas úteis para sua consulta:</strong>
            <ul style="margin: 6px 0 0; padding-left: 18px;">
              ${item.consultationQuestions.map((cq) => `<li>${escapeHtml(cq)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </details>
    </article>
  `;
}

function renderReport() {
  const container = document.getElementById('report-content');
  const answeredCount = Object.keys(state.answers).length;

  if (answeredCount < 5) {
    container.innerHTML = `
      <div class="editorial-panel" style="max-width: 680px; margin: 20px auto; text-align: center; padding: 44px 32px;">
        <h1 id="report-main-title" style="font-size: 1.9rem; margin-bottom: 12px;">Responda ao menos 5 perguntas para gerar suas probabilidades</h1>
        <p style="margin-bottom: 24px;">
          Você respondeu <strong>${answeredCount}</strong> pergunta(s) até agora. Nosso motor bayesiano precisa de uma base mínima de sinais para estimar compatibilidade no espectro do humor e diferenciais.
        </p>
        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button id="empty-report-start" class="btn btn-primary" type="button">Iniciar Rastreio Adaptativo</button>
          <button id="empty-report-bank" class="btn btn-secondary" type="button">Explorar Banco de 2.060 Perguntas</button>
        </div>
      </div>
    `;
    document.getElementById('empty-report-start')?.addEventListener('click', () => startMode('essential'));
    document.getElementById('empty-report-bank')?.addEventListener('click', () => setView('bank'));
    return;
  }

  const profile = evaluateProfile(state.answers);
  const topMood = profile.moodResults[0];
  const topOverall = profile.allSorted[0];

  const safetyBannerHtml = profile.safety.triggered
    ? `
      <div class="safety-banner" role="alert">
        <h2>${escapeHtml(profile.safety.headline)}</h2>
        <p>${escapeHtml(profile.safety.guidance)}</p>
        <ul style="margin: 0 0 12px; padding-left: 20px; font-size: 0.88rem; color: #5b1d1d;">
          ${profile.safety.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
        <div class="crisis-contacts-inline">
          <a href="tel:188" class="btn btn-crisis btn-sm">Ligar CVV — 188 (24h gratuito)</a>
          <a href="tel:192" class="btn btn-secondary btn-sm">SAMU — 192</a>
          <button id="report-open-safety-plan" class="btn btn-secondary btn-sm" type="button">Abrir Plano de Segurança</button>
        </div>
      </div>
    `
    : '';

  const extraComorbHtml = profile.extraComorbidities.length
    ? `
      <div class="editorial-panel" style="margin-bottom: 28px; border-left: 4px solid var(--accent-primary);">
        <h3>Notas Adicionais de Rastreio</h3>
        <ul style="margin: 8px 0 0; padding-left: 20px; font-size: 0.9rem; color: var(--text-secondary);">
          ${profile.extraComorbidities.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
        </ul>
      </div>
    `
    : '';

  const { phq9, gad7, mdq } = profile.scales;

  const organicSectionHtml = profile.organicAlert.triggered
    ? `
      <section class="organic-panel" aria-labelledby="organic-heading">
        <h3 id="organic-heading">Passo 0 (Prioritário): Sinais Físicos, Sono ou Substâncias a Investigar</h3>
        <p style="font-size: 0.92rem; color: var(--text-primary); margin-bottom: 8px;">
          Antes de atribuir sintomas apenas a um transtorno psiquiátrico primário, diretrizes clínicas (DSM-5-TR / CID-11) exigem descartar causas orgânicas e efeitos de substâncias ou medicações. Você sinalizou fatores relevantes nesta área.
        </p>
        <ul class="workup-list">
          ${profile.organicAlert.recommendedWorkup.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </section>
    `
    : `
      <section class="organic-panel quiet" aria-labelledby="organic-heading">
        <h3 id="organic-heading">Passo 0: Lembrete de Exclusão Clínica Geral</h3>
        <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
          Embora seus marcadores orgânicos/substâncias estejam baixos neste rastreio, exames simples (TSH/T4L, hemograma, vitamina B12, ferritina e avaliação da qualidade do sono) fazem parte de toda boa investigação inicial de sintomas do humor.
        </p>
      </section>
    `;

  container.innerHTML = `
    ${safetyBannerHtml}

    <header class="report-header">
      <div>
        <p class="hero-kicker" style="margin-bottom: 8px;">Relatório de Compatibilidade Sintomática (Não-Diagnóstico)</p>
        <h1 id="report-main-title">Seu Perfil de Rastreio do Humor</h1>
        <p style="color: var(--text-secondary); max-width: 60ch; margin-bottom: 0;">
          ${
            topOverall.probability >= 50
              ? `Padrão de maior aderência neste momento: <strong>${escapeHtml(topOverall.name)} (${topOverall.probability}%)</strong>. Lembre-se: apenas uma avaliação presencial com psiquiatra ou psicólogo pode confirmar ou descartar diagnósticos.`
              : `Nenhuma hipótese atingiu compatibilidade moderada/alta (≥ 50%). O maior índice observado foi <strong>${escapeHtml(topMood.shortName)} (${topMood.probability}%)</strong> — caso sinta sofrimento emocional, conversar com um profissional continua sendo sempre bem-vindo.`
          }
        </p>
        <div class="report-kpis">
          <div class="kpi-item">
            <span class="kpi-num">${profile.answeredCount} / ${profile.totalBankSize.toLocaleString('pt-BR')}</span>
            <span class="kpi-lbl">Perguntas respondidas</span>
          </div>
          <div class="kpi-item">
            <span class="kpi-num">${profile.confidenceScore}%</span>
            <span class="kpi-lbl">Precisão estatística</span>
          </div>
          <div class="kpi-item">
            <span class="kpi-num">${profile.coveredDomains} / ${CLINICAL_DOMAINS.length}</span>
            <span class="kpi-lbl">Domínios cobertos</span>
          </div>
        </div>
      </div>

      <div class="report-actions">
        <button id="report-deepen-btn" class="btn btn-primary btn-sm" type="button">+15 Perguntas Adaptativas</button>
        <button id="report-copy-btn" class="btn btn-secondary btn-sm" type="button">Copiar Resumo Clínico</button>
        <button id="report-print-btn" class="btn btn-secondary btn-sm" type="button">Imprimir / Salvar PDF</button>
        <button id="report-reset-btn" class="btn btn-ghost btn-sm" type="button">Nova Avaliação</button>
      </div>
    </header>

    ${extraComorbHtml}

    <section aria-labelledby="mood-results-title">
      <div class="section-heading">
        <div>
          <h2 id="mood-results-title">1. Espectro dos Transtornos do Humor — Probabilidade de Compatibilidade</h2>
          <p class="section-subtitle">Ordenado por probabilidade bayesiana calibrada com regras hierárquicas DSM-5-TR / CID-11 (teto de 94%).</p>
        </div>
      </div>
      <div class="results-grid">
        ${profile.moodResults.map((item, idx) => renderConditionCard(item, idx === 0 && item.probability >= 45)).join('')}
      </div>
    </section>

    <section class="split-panels" aria-label="Perfil dimensional e escalas validadas">
      <article class="editorial-panel radar-wrap">
        <h3 style="align-self: flex-start;">Perfil Sintomático em 6 Eixos</h3>
        <p style="align-self: flex-start; font-size: 0.86rem; margin-bottom: 10px;">
          Intensidade média observada em cada grande dimensão semiológica avaliada.
        </p>
        ${buildRadarSvg(profile.radar)}
      </article>

      <article class="editorial-panel">
        <h3>Escalas Validadas Integradas</h3>
        <p style="font-size: 0.86rem; margin-bottom: 14px;">
          Sub-escores determinísticos extraídos das perguntas validadas respondidas até agora.
        </p>

        <div class="scale-card">
          <div class="scale-head">
            <strong>PHQ-9 — Depressão (${phq9.answered}/9 itens)</strong>
            <span class="scale-score">${phq9.score} / ${phq9.maxScore}</span>
          </div>
          <p class="scale-meta">${escapeHtml(phq9.band)}${phq9.item9Alert ? ' • <strong style="color:var(--crisis-red);">Alerta Item 9 positivo</strong>' : ''}</p>
        </div>

        <div class="scale-card">
          <div class="scale-head">
            <strong>GAD-7 — Ansiedade (${gad7.answered}/7 itens)</strong>
            <span class="scale-score">${gad7.score} / ${gad7.maxScore}</span>
          </div>
          <p class="scale-meta">${escapeHtml(gad7.band)}</p>
        </div>

        <div class="scale-card">
          <div class="scale-head">
            <strong>MDQ — Espectro Bipolar (${mdq.answered}/13 sintomas)</strong>
            <span class="scale-score">${mdq.yesCount} "Sim"</span>
          </div>
          <p class="scale-meta">${escapeHtml(mdq.interpretation)}</p>
        </div>

        ${
          !phq9.complete || !gad7.complete
            ? `<div style="margin-top: 14px;">
                <button id="complete-scales-btn" class="btn btn-secondary btn-sm" type="button">Completar escalas no modo Aprofundado →</button>
               </div>`
            : ''
        }
      </article>
    </section>

    <section aria-labelledby="diff-results-title">
      <div class="section-heading">
        <div>
          <h2 id="diff-results-title">2. Diagnósticos Diferenciais e Contextos que Mimetizam Transtornos do Humor</h2>
          <p class="section-subtitle">Diferenciar Burnout, Luto, Ansiedade, TDAH e Regulação Emocional evita conclusões equivocadas.</p>
        </div>
      </div>
      <div class="results-grid">
        ${profile.differentialResults.map((item) => renderConditionCard(item, false)).join('')}
      </div>
    </section>

    ${organicSectionHtml}

    <section class="editorial-panel" aria-labelledby="next-steps-title">
      <h3 id="next-steps-title">Próximos Passos Recomendados</h3>
      <p>
        Use o botão <strong>"Imprimir / Salvar PDF"</strong> ou <strong>"Copiar Resumo Clínico"</strong> acima para levar este mapa estruturado
        a uma consulta com <strong>psiquiatra</strong> ou <strong>psicólogo(a)</strong> — ou procure uma Unidade Básica de Saúde (UBS) / CAPS pelo SUS.
        Nunca inicie, altere ou suspenda medicações por conta própria com base em questionários online.
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top: 14px;">
        <button id="report-explore-bank-btn" class="btn btn-secondary btn-sm" type="button">Explorar banco de 2.060 perguntas</button>
        <button id="report-crisis-btn" class="btn btn-ghost btn-sm" type="button">Ver canais de acolhimento e Plano de Segurança</button>
      </div>
    </section>
  `;

  document.getElementById('report-deepen-btn')?.addEventListener('click', () => {
    state.targetCount = answeredCount + 15;
    if (state.mode === 'essential') state.mode = 'deep';
    // Garante que a próxima pergunta ainda não foi respondida
    const next = pickNextUnanswered();
    if (next) {
      state.history.push(next.id);
      state.currentIndex = state.history.length - 1;
    }
    saveState();
    setView('quiz');
  });

  document.getElementById('report-copy-btn')?.addEventListener('click', async () => {
    const text = generateClinicalSummaryText(profile);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Resumo clínico anonimizado copiado!');
    } catch {
      showToast('Não foi possível copiar automaticamente — use Imprimir/Salvar PDF.');
    }
  });

  document.getElementById('report-print-btn')?.addEventListener('click', () => window.print());
  document.getElementById('report-reset-btn')?.addEventListener('click', () => {
    if (confirm('Deseja apagar todas as respostas salvas neste navegador e começar uma nova avaliação?')) {
      clearSession();
      setView('home');
    }
  });
  document.getElementById('report-open-safety-plan')?.addEventListener('click', () => openCrisisModal(profile.safety));
  document.getElementById('report-crisis-btn')?.addEventListener('click', () => openCrisisModal(profile.safety));
  document.getElementById('report-explore-bank-btn')?.addEventListener('click', () => setView('bank'));
  document.getElementById('complete-scales-btn')?.addEventListener('click', () => startMode('deep'));
}

/* =========================================================================
   VIEW 4: EXPLORADOR DO BANCO DE 2.060 PERGUNTAS
   ========================================================================= */
function initBankFilters() {
  const domSelect = document.getElementById('bank-domain-filter');
  if (domSelect && domSelect.options.length <= 1) {
    for (const d of CLINICAL_DOMAINS) {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = d.name;
      domSelect.appendChild(opt);
    }
  }

  const condSelect = document.getElementById('bank-condition-filter');
  if (condSelect && condSelect.options.length <= 1) {
    for (const c of Object.values(CONDITIONS)) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.shortName} (${c.cid11.split(' ')[0]})`;
      condSelect.appendChild(opt);
    }
  }
}

function getFilteredBankQuestions() {
  const { search, domain, condition, layer } = state.bankFilters;
  const term = search.trim().toLowerCase();

  return QUESTION_BANK.filter((q) => {
    if (domain !== 'all' && q.domain !== domain) return false;
    if (condition !== 'all' && !(q.weights && (q.weights[condition] || 0) > 0.25)) return false;
    if (layer === 'core' && q.layer !== 'core') return false;
    if (layer === 'expanded' && q.layer !== 'expanded') return false;
    if (layer === 'answered' && state.answers[q.id] === undefined) return false;
    if (layer === 'unanswered' && state.answers[q.id] !== undefined) return false;
    if (term) {
      const hay = `${q.id} ${q.text} ${q.criterion || ''} ${q.temporalWindow || ''}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });
}

function renderBank() {
  initBankFilters();
  const filtered = getFilteredBankQuestions();
  const perPage = 25;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  state.bankPage = Math.min(state.bankPage, totalPages);

  const start = (state.bankPage - 1) * perPage;
  const slice = filtered.slice(start, start + perPage);

  document.getElementById('bank-results-count').textContent =
    `Exibindo ${filtered.length.toLocaleString('pt-BR')} de ${QUESTION_BANK.length.toLocaleString('pt-BR')} perguntas (página ${state.bankPage} de ${totalPages})`;
  document.getElementById('bank-answered-summary').textContent =
    `${Object.keys(state.answers).length} perguntas respondidas na sua sessão`;

  const listEl = document.getElementById('bank-list');
  if (slice.length === 0) {
    listEl.innerHTML = `<div class="editorial-panel" style="text-align:center;">Nenhuma pergunta encontrada com esses filtros. Tente limpar a busca.</div>`;
  } else {
    listEl.innerHTML = slice
      .map((q) => {
        const dom = CLINICAL_DOMAINS.find((d) => d.id === q.domain);
        const scale = RESPONSE_SCALES[q.scale];
        const currentVal = state.answers[q.id];
        const isAnswered = currentVal !== undefined;
        return `
          <article class="bank-item ${isAnswered ? 'answered' : ''}" data-qid="${q.id}">
            <div class="bank-item-head">
              <div>
                <span class="cid-tag">${q.id}</span>
                <span class="domain-chip">${escapeHtml(dom ? dom.short : q.domain)}</span>
                ${q.instrument ? `<span class="cid-tag" style="margin-left:6px;">${escapeHtml(q.instrument.name)}</span>` : ''}
              </div>
              <span class="window-chip">${escapeHtml(q.temporalWindow)}</span>
            </div>
            <div class="bank-item-text">${escapeHtml(q.text)}</div>
            <div class="inline-options">
              ${scale.options
                .map(
                  (opt) => `
                  <button
                    type="button"
                    class="inline-opt-btn ${currentVal === opt.value ? 'selected' : ''}"
                    data-qid="${q.id}"
                    data-val="${opt.value}"
                  >${escapeHtml(opt.short)}</button>
                `
                )
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('.inline-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.qid;
        const val = Number(btn.dataset.val);
        state.answers[qid] = val;
        if (!state.history.includes(qid)) state.history.push(qid);
        saveState();
        updateHeaderBadges();

        const safety = evaluateSafety(state.answers);
        const order = { none: 0, low: 1, moderate: 2, high: 3 };
        if (safety.triggered && order[safety.level] > order[state.crisisModalShownForLevel]) {
          state.crisisModalShownForLevel = safety.level;
          openCrisisModal(safety);
        }

        renderBank();
      });
    });
  }

  const pagEl = document.getElementById('bank-pagination');
  pagEl.innerHTML = `
    <button id="bank-prev-page" class="btn btn-secondary btn-sm" type="button" ${state.bankPage <= 1 ? 'disabled' : ''}>← Anterior</button>
    <span class="mono" style="font-size: 0.85rem;">Página ${state.bankPage} / ${totalPages}</span>
    <button id="bank-next-page" class="btn btn-secondary btn-sm" type="button" ${state.bankPage >= totalPages ? 'disabled' : ''}>Próxima →</button>
  `;
  document.getElementById('bank-prev-page')?.addEventListener('click', () => {
    if (state.bankPage > 1) {
      state.bankPage -= 1;
      renderBank();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  document.getElementById('bank-next-page')?.addEventListener('click', () => {
    if (state.bankPage < totalPages) {
      state.bankPage += 1;
      renderBank();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

/* =========================================================================
   MODAL DE CRISE & PLANO DE SEGURANÇA (STANLEY & BROWN)
   ========================================================================= */
function openCrisisModal(safety = null) {
  const modal = document.getElementById('crisis-modal');
  const titleEl = document.getElementById('crisis-modal-title');
  const subEl = document.getElementById('crisis-modal-subtitle');
  const reasonsSlot = document.getElementById('crisis-reasons-slot');

  if (safety && safety.triggered) {
    titleEl.textContent = safety.headline;
    subEl.textContent = safety.guidance;
    reasonsSlot.innerHTML = `
      <ul style="margin: 0 0 14px; padding-left: 20px; font-size: 0.86rem; color: var(--crisis-red);">
        ${safety.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
      </ul>
    `;
  } else {
    titleEl.textContent = 'Acolhimento e Canais de Apoio 24 horas';
    subEl.textContent =
      'Se você estiver em sofrimento intenso, angústia aguda ou com pensamentos de se ferir, peça ajuda agora. Atendimento gratuito e sigiloso.';
    reasonsSlot.innerHTML = '';
  }

  document.getElementById('crisis-cards-slot').innerHTML = CRISIS_RESOURCES.brasil
    .map(
      (c) => `
      <div class="crisis-card ${c.priority ? 'priority' : ''}">
        <div>
          <strong>${escapeHtml(c.name)}</strong>
          <div style="font-size: 0.82rem; color: var(--text-secondary);">${escapeHtml(c.extra)}</div>
        </div>
        ${
          c.href
            ? `<a href="${c.href}" class="btn ${c.priority ? 'btn-crisis' : 'btn-secondary'} btn-sm">${escapeHtml(c.contact)}</a>`
            : `<span class="cid-tag">${escapeHtml(c.contact)}</span>`
        }
      </div>
    `
    )
    .join('');

  document.getElementById('crisis-intl-slot').innerHTML =
    '<strong>Fora do Brasil:</strong> ' +
    CRISIS_RESOURCES.international.map((i) => `${escapeHtml(i.region)}: ${escapeHtml(i.label)}`).join(' • ');

  let savedPlan = {};
  try {
    savedPlan = JSON.parse(localStorage.getItem(SAFETY_PLAN_KEY) || '{}');
  } catch {
    savedPlan = {};
  }

  document.getElementById('safety-plan-fields').innerHTML = CRISIS_RESOURCES.safetyPlanSteps
    .map(
      (s) => `
      <div class="safety-step">
        <label for="sp-step-${s.step}">${s.step}. ${escapeHtml(s.title)}</label>
        <input
          id="sp-step-${s.step}"
          class="input-field"
          type="text"
          value="${escapeHtml(savedPlan[s.step] || '')}"
          placeholder="${escapeHtml(s.placeholder)}"
        />
      </div>
    `
    )
    .join('');

  modal.classList.add('open');
}

function closeCrisisModal() {
  document.getElementById('crisis-modal').classList.remove('open');
}

/* =========================================================================
   INICIALIZAÇÃO E EVENTOS GLOBAIS
   ========================================================================= */
function bindEvents() {
  document.getElementById('brand-home-btn')?.addEventListener('click', () => setView('home'));

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  document.getElementById('start-essential-hero')?.addEventListener('click', () => startMode('essential'));
  document.getElementById('start-deep-hero')?.addEventListener('click', () => startMode('deep'));
  document.getElementById('explore-bank-hero')?.addEventListener('click', () => setView('bank'));

  document.querySelectorAll('[data-start-mode]').forEach((btn) => {
    btn.addEventListener('click', () => startMode(btn.dataset.startMode));
  });

  document.getElementById('quiz-prev-btn')?.addEventListener('click', () => {
    if (state.currentIndex > 0) {
      state.currentIndex -= 1;
      saveState();
      renderQuiz();
    }
  });

  document.getElementById('quiz-skip-btn')?.addEventListener('click', () => {
    const currId = state.history[state.currentIndex];
    if (currId && state.answers[currId] === undefined) {
      state.skipped.add(currId);
    }
    const next = pickNextUnanswered();
    if (next) {
      state.history.push(next.id);
      state.currentIndex = state.history.length - 1;
      saveState();
      renderQuiz();
    }
  });

  document.getElementById('quiz-view-report-btn')?.addEventListener('click', () => setView('report'));
  document.getElementById('bank-go-report-btn')?.addEventListener('click', () => setView('report'));

  // Filtros do Banco de 2.060 perguntas
  document.getElementById('bank-search')?.addEventListener('input', (e) => {
    state.bankFilters.search = e.target.value;
    state.bankPage = 1;
    renderBank();
  });
  document.getElementById('bank-domain-filter')?.addEventListener('change', (e) => {
    state.bankFilters.domain = e.target.value;
    state.bankPage = 1;
    renderBank();
  });
  document.getElementById('bank-condition-filter')?.addEventListener('change', (e) => {
    state.bankFilters.condition = e.target.value;
    state.bankPage = 1;
    renderBank();
  });
  document.getElementById('bank-layer-filter')?.addEventListener('change', (e) => {
    state.bankFilters.layer = e.target.value;
    state.bankPage = 1;
    renderBank();
  });

  // Modal de crise
  document.getElementById('open-crisis-btn')?.addEventListener('click', () => openCrisisModal(evaluateSafety(state.answers)));
  document.getElementById('close-crisis-modal')?.addEventListener('click', closeCrisisModal);
  document.getElementById('resume-after-crisis-btn')?.addEventListener('click', closeCrisisModal);
  document.getElementById('crisis-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'crisis-modal') closeCrisisModal();
  });

  document.getElementById('save-safety-plan-btn')?.addEventListener('click', () => {
    const plan = {};
    for (const s of CRISIS_RESOURCES.safetyPlanSteps) {
      const input = document.getElementById(`sp-step-${s.step}`);
      if (input) plan[s.step] = input.value.trim();
    }
    try {
      localStorage.setItem(SAFETY_PLAN_KEY, JSON.stringify(plan));
      showToast('Plano de segurança salvo localmente no navegador.');
    } catch {
      showToast('Não foi possível salvar no navegador.');
    }
  });

  // Atalhos de teclado 1–5 no questionário
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'quiz') return;
    if (document.getElementById('crisis-modal').classList.contains('open')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const num = Number(e.key);
    if (num >= 1 && num <= 5) {
      const buttons = document.querySelectorAll('#quiz-options-stack .option-btn');
      const targetBtn = buttons[num - 1];
      if (targetBtn) {
        e.preventDefault();
        targetBtn.click();
      }
    } else if (e.key === 'ArrowLeft') {
      document.getElementById('quiz-prev-btn')?.click();
    }
  });
}

// Boot
loadState();
bindEvents();
updateHeaderBadges();
renderHome();
