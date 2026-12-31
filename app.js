'use strict';

const el = id => document.getElementById(id);
const storageKey = 'hk-freelance-tax.language';
const stateKey = 'hk-freelance-tax.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore private mode / quota errors cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtHKD(amount) {
  return 'HK$' + Math.round(amount).toLocaleString('en-US');
}

function fmtNum(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function fmtAxis(val) {
  if (val === 0) return '0';
  if (val >= 1000000) {
    const m = val / 1000000;
    return Number.isInteger(m) ? m + 'M' : m.toFixed(1) + 'M';
  }
  return Math.round(val / 1000) + 'k';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'hk-freelance-tax', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('taxSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 28, right: 20, bottom: 28, left: 58 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { curve, crossover } = result;
  const minP = curve.chartMin;
  const maxP = curve.chartMax;
  const maxT = Math.max(50000, curve.maxTax);

  const xOf = p => pad.left + ((Math.min(maxP, Math.max(minP, p)) - minP) / (maxP - minP)) * plotW;
  const yOf = t => pad.top + (1 - Math.min(maxT, Math.max(0, t)) / maxT) * plotH;

  const nodes = [];

  // Horizontal gridlines (4 steps)
  for (let i = 0; i <= 4; i++) {
    const val = (maxT * i) / 4;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '$' + fmtAxis(val)));
  }

  // X-axis grid & labels (5 steps)
  for (let i = 0; i <= 5; i++) {
    const val = (maxP * i) / 5;
    const x = xOf(val);
    nodes.push(svgEl('line', {
      x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
      stroke: '#eceae0', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, '$' + fmtAxis(val)));
  }

  // Crossover vertical marker if within chart bounds
  if (crossover.type === 'crossover' && crossover.profit >= minP && crossover.profit <= maxP) {
    const cx = xOf(crossover.profit);
    nodes.push(svgEl('line', {
      x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
      stroke: '#9a5b13', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'
    }));
    const anchor = cx > W - 110 ? 'end' : cx < pad.left + 80 ? 'start' : 'middle';
    nodes.push(svgEl('text', {
      x: cx, y: 16, 'text-anchor': anchor,
      fill: '#9a5b13', 'font-size': 11, 'font-weight': 700
    }, '$' + fmtAxis(crossover.profit)));
  }

  // Separate (Profits Tax + Salaries) solid polyline
  const sepPts = curve.points.map(p => `${xOf(p.profit).toFixed(1)},${yOf(p.sepTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: sepPts
  }));

  // Personal Assessment dashed polyline
  const paPts = curve.points.map(p => `${xOf(p.profit).toFixed(1)},${yOf(p.paTax).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2a5d7c', 'stroke-width': 2.4,
    'stroke-dasharray': '6 4', 'stroke-linejoin': 'round', points: paPts
  }));

  // Inspected point vertical cursor + dots
  const inspEval = compareAtProfit(state.inspectProfit, state);
  const ix = xOf(inspEval.config.profit);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(inspEval.separate.totalTax), r: 5,
    fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.5
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(inspEval.pa.totalTax), r: 5,
    fill: '#fffef9', stroke: '#2a5d7c', 'stroke-width': 2.5
  }));

  // Current active profit marker
  if (state.profit >= minP && state.profit <= maxP) {
    const px = xOf(state.profit);
    const winTax = result.winner === 'pa' ? result.pa.totalTax : result.separate.totalTax;
    nodes.push(svgEl('circle', {
      cx: px, cy: yOf(winTax), r: 5.5,
      fill: result.winner === 'pa' ? '#2a5d7c' : '#2f5746',
      stroke: '#fffef9', 'stroke-width': 2
    }));
  }

  svg.replaceChildren(...nodes);
}

function formatVerdictText(result, t) {
  if (result.winner === 'tie') return t.pillTie;
  const label = result.winner === 'separate' ? t.pillSeparate : t.pillPa;
  return `${label} (${t.savingsPrefix}${fmtHKD(result.savings)})`;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeComparison(state);
  state = result.config;

  // Hero recommendation
  const pill = el('recPill');
  pill.dataset.winner = result.winner;
  pill.textContent = result.winner === 'separate'
    ? t.pillSeparate
    : result.winner === 'pa'
      ? t.pillPa
      : t.pillTie;

  if (result.winner === 'tie') {
    el('savingsValue').textContent = fmtHKD(0);
    el('savingsSub').textContent = t.savingsTieSub.replace('{tax}', fmtNum(result.separate.totalTax));
  } else {
    el('savingsValue').textContent = t.savingsPrefix + fmtHKD(result.savings);
    const winRate = result.winner === 'separate' ? result.separate.effectiveRate : result.pa.effectiveRate;
    const loseRate = result.winner === 'separate' ? result.pa.effectiveRate : result.separate.effectiveRate;
    el('savingsSub').textContent = t.savingsSubTpl
      .replace('{pct}', result.savingsPct.toFixed(1))
      .replace('{winRate}', winRate.toFixed(1))
      .replace('{loseRate}', loseRate.toFixed(1));
  }

  // Side-by-side comparison cards
  el('cardSeparate').dataset.winner = String(result.winner === 'separate');
  el('cardPa').dataset.winner = String(result.winner === 'pa');
  el('sepTax').textContent = fmtHKD(result.separate.totalTax);
  el('sepDetail').textContent = t.sepDetailTpl
    .replace('{prof}', fmtNum(result.separate.profitsTax))
    .replace('{sal}', fmtNum(result.separate.salariesTax))
    .replace('{rate}', result.separate.effectiveRate.toFixed(1));

  el('paTax').textContent = fmtHKD(result.pa.totalTax);
  el('paDetail').textContent = result.pa.usedStandardRate
    ? t.paDetailStdTpl.replace('{rate}', result.pa.effectiveRate.toFixed(1))
    : t.paDetailProgTpl
        .replace('{allow}', fmtNum(result.totalAllowances))
        .replace('{rate}', result.pa.effectiveRate.toFixed(1));

  // Crossover line
  const cxEl = el('crossoverValue');
  if (result.crossover.type === 'crossover') {
    cxEl.textContent = t.crossoverProfitTpl.replace('{profit}', fmtNum(result.crossover.profit));
  } else if (result.crossover.type === 'paAlways') {
    cxEl.textContent = t.crossoverPaAlways;
  } else {
    cxEl.textContent = t.crossoverSepAlways;
  }

  // Input sync
  const profitInput = el('profit');
  if (document.activeElement !== profitInput) profitInput.value = String(state.profit);
  const profitRange = el('profitRange');
  profitRange.max = String(result.curve.chartMax);
  profitRange.value = String(state.profit);
  el('profitMpfNote').textContent = result.sepMpf > 0
    ? t.mpfDeductedNote.replace('{mpf}', fmtNum(result.sepMpf))
    : t.mpfNoNote.replace('{prof}', fmtNum(result.assessableProfit));

  const salInput = el('salary');
  if (document.activeElement !== salInput) salInput.value = String(state.salary);
  const extraInput = el('extraAllowance');
  if (document.activeElement !== extraInput) extraInput.value = String(state.extraAllowance);

  // Active button states
  for (const btn of document.querySelectorAll('[data-salary]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.salary) === state.salary));
  }
  for (const btn of document.querySelectorAll('[data-status]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.status === state.status));
  }
  for (const btn of document.querySelectorAll('[data-children]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.children) === state.children));
  }
  for (const btn of document.querySelectorAll('[data-mpf]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.mpf === 'auto') === state.autoMpf));
  }
  for (const btn of document.querySelectorAll('[data-tier]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.tier === state.profitsTierMode));
  }
  for (const btn of document.querySelectorAll('[data-waiver]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.waiver) === state.waiverCap));
  }

  // Inspector & breakdown
  const inspSlider = el('inspectProfit');
  inspSlider.max = String(result.curve.chartMax);
  inspSlider.value = String(state.inspectProfit);
  el('inspectVal').textContent = fmtHKD(state.inspectProfit);

  const insp = compareAtProfit(state.inspectProfit, state);
  el('bdProfit').textContent = fmtHKD(insp.assessableProfit);
  el('bdSep').textContent = fmtHKD(insp.separate.totalTax);
  el('bdPa').textContent = fmtHKD(insp.pa.totalTax);
  el('bdDiff').textContent = insp.winner === 'separate'
    ? t.bdDiffSep.replace('{amt}', fmtNum(insp.savings))
    : insp.winner === 'pa'
      ? t.bdDiffPa.replace('{amt}', fmtNum(insp.savings))
      : t.bdDiffTie;

  renderChart(result);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event wiring
el('profitDown').onclick = () => updateState({ profit: Math.max(0, state.profit - 20000), inspectProfit: Math.max(0, state.profit - 20000) });
el('profitUp').onclick = () => updateState({ profit: state.profit + 20000, inspectProfit: state.profit + 20000 });
el('profit').oninput = () => {
  const v = Number(el('profit').value);
  if (Number.isFinite(v) && v >= 0) updateState({ profit: v, inspectProfit: v });
};
el('profit').onblur = () => { el('profit').value = String(state.profit); };
el('profitRange').oninput = () => {
  const v = Number(el('profitRange').value);
  updateState({ profit: v, inspectProfit: v });
};

el('salaryDown').onclick = () => updateState({ salary: Math.max(0, state.salary - 20000) });
el('salaryUp').onclick = () => updateState({ salary: state.salary + 20000 });
el('salary').oninput = () => {
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 0) updateState({ salary: v });
};
el('salary').onblur = () => { el('salary').value = String(state.salary); };

for (const btn of document.querySelectorAll('[data-salary]')) {
  btn.onclick = () => updateState({ salary: Number(btn.dataset.salary) });
}

el('extraDown').onclick = () => updateState({ extraAllowance: Math.max(0, state.extraAllowance - 10000) });
el('extraUp').onclick = () => updateState({ extraAllowance: state.extraAllowance + 10000 });
el('extraAllowance').oninput = () => {
  const v = Number(el('extraAllowance').value);
  if (Number.isFinite(v) && v >= 0) updateState({ extraAllowance: v });
};
el('extraAllowance').onblur = () => { el('extraAllowance').value = String(state.extraAllowance); };

for (const btn of document.querySelectorAll('[data-status]')) {
  btn.onclick = () => updateState({ status: btn.dataset.status });
}
for (const btn of document.querySelectorAll('[data-children]')) {
  btn.onclick = () => updateState({ children: Number(btn.dataset.children) });
}
for (const btn of document.querySelectorAll('[data-mpf]')) {
  btn.onclick = () => updateState({ autoMpf: btn.dataset.mpf === 'auto' });
}
for (const btn of document.querySelectorAll('[data-tier]')) {
  btn.onclick = () => updateState({ profitsTierMode: btn.dataset.tier });
}
for (const btn of document.querySelectorAll('[data-waiver]')) {
  btn.onclick = () => updateState({ waiverCap: Number(btn.dataset.waiver) });
}

el('inspectProfit').oninput = () => {
  updateState({ inspectProfit: Number(el('inspectProfit').value) });
};

el('taxSvg').addEventListener('pointerdown', e => {
  const svg = el('taxSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((e.clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 58) / (640 - 58 - 20)));
  const maxP = Number(el('inspectProfit').max) || 2500000;
  const snapped = Math.round((ratio * maxP) / 10000) * 10000;
  updateState({ inspectProfit: snapped });
});

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = computeComparison(state);
  return t.summaryTemplate
    .replace('{profit}', fmtNum(res.config.profit))
    .replace('{salary}', fmtNum(res.config.salary))
    .replace('{sepTax}', fmtNum(res.separate.totalTax))
    .replace('{paTax}', fmtNum(res.pa.totalTax))
    .replace('{verdict}', formatVerdictText(res, t));
}

async function copyTextSafe(text, t) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
}

el('copySummary').onclick = () => copyTextSafe(buildSummaryText(), messages[currentLang()]);

el('shareResult').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text });
      showToast(t.shared);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyTextSafe(text, t);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
