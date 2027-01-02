'use strict';

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.lang;
const legacyStateKey = STORAGE_KEYS.stateV1;
const stateKey = STORAGE_KEYS.stateV2;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 2,
  ya: '2026',
  residency: 'scpr',
  ageGroup: 'under55',
  income: 96000,
  srs: 0,
  cpfTopUp: 0,
  nsman: 'none',
  parentCount: 0,
  parentLiving: 'stay',
  childCount: 0,
  wmcrMode: 'none',
  otherRelief: 0
});

let legacyParentClampedFrom = null;
let preserveLegacyV1 = false;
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
    const rawV2 = localStorage.getItem(stateKey);
    if (rawV2 !== null) {
      const parsedV2 = JSON.parse(rawV2);
      if (isValidStateV2(parsedV2)) {
        if (parsedV2.legacyParentCountClamped) preserveLegacyV1 = true;
        return normalizeConfig(parsedV2.values);
      }
      // Corrupt or future-schema v2 preserved untouched per non-destructive migration rule.
      preserveLegacyV1 = true;
      return normalizeConfig(DEFAULT_STATE);
    }
    const rawV1 = localStorage.getItem(legacyStateKey);
    if (rawV1 === null) return normalizeConfig(DEFAULT_STATE);
    const parsedV1 = JSON.parse(rawV1);
    if (!parsedV1 || typeof parsedV1 !== 'object') return normalizeConfig(DEFAULT_STATE);
    const candidateV2 = migrateStateV1ToV2(parsedV1);
    if (isValidStateV2(candidateV2)) {
      if (candidateV2.legacyParentCountClamped) {
        legacyParentClampedFrom = candidateV2.legacyParentCountClamped;
        preserveLegacyV1 = true;
      }
      try {
        if (localStorage.getItem(stateKey) === null) {
          const serialized = JSON.stringify(candidateV2);
          localStorage.setItem(stateKey, serialized);
          if (localStorage.getItem(stateKey) !== serialized) {
            return normalizeConfig(DEFAULT_STATE);
          }
        }
      } catch {
        // Ignore storage quota or private mode restrictions cleanly.
      }
      return normalizeConfig(candidateV2.values);
    }
    return normalizeConfig(DEFAULT_STATE);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    const v2 = {
      schemaVersion: 2,
      revision: 1,
      values: toEngineInput(state)
    };
    localStorage.setItem(stateKey, JSON.stringify(v2));
    // Maintain lossless v1 mirror so rolling back to legacy release keeps latest edits.
    if (!preserveLegacyV1) {
      const proj = projectStateV2ToV1(v2);
      if (proj.lossless && proj.v1State) {
        localStorage.setItem(legacyStateKey, JSON.stringify(proj.v1State));
      }
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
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

function formatSGD(amount) {
  const n = Math.round(amount * 100) / 100;
  const hasCents = Math.abs(n - Math.round(n)) > 0.001;
  return 'S$' + n.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  });
}

function formatInt(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function formatBandLabel(b) {
  if (b.min === 0) return 'S$0 – S$20,000';
  if (b.max === Infinity) return '> S$1,000,000';
  return 'S$' + (b.min + 1).toLocaleString('en-US') + ' – S$' + b.max.toLocaleString('en-US');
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
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-income-tax', v: ver, lang: code });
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
if (legacyParentClampedFrom !== null) {
  showToast(
    messages[currentLang()].parentClampedNotice.replace('{prev}', String(legacyParentClampedFrom)),
    { durationMs: 4200 }
  );
  legacyParentClampedFrom = null;
}
};

window.addEventListener('languagechange', () => { if (!choice) translate();
if (legacyParentClampedFrom !== null) {
  showToast(
    messages[currentLang()].parentClampedNotice.replace('{prev}', String(legacyParentClampedFrom)),
    { durationMs: 4200 }
  );
  legacyParentClampedFrom = null;
} });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function renderBracketTable(breakdown) {
  const tbody = el('bracketBody');
  if (!tbody) return;
  const rows = [];
  for (const b of breakdown) {
    const tr = document.createElement('tr');
    const isZero = b.taxableInBracket <= 0 && b.min > 0;
    tr.className = isZero ? 'is-empty' : 'is-active';

    const tdBand = document.createElement('td');
    tdBand.textContent = formatBandLabel(b);

    const tdRate = document.createElement('td');
    tdRate.className = 'num-col';
    tdRate.textContent = (b.rate * 100).toFixed(b.rate * 100 % 1 === 0 ? 0 : 1) + '%';

    const tdTaxable = document.createElement('td');
    tdTaxable.className = 'num-col';
    tdTaxable.textContent = formatSGD(b.taxableInBracket);

    const tdTax = document.createElement('td');
    tdTax.className = 'num-col';
    tdTax.textContent = formatSGD(b.taxInBracket);

    tr.append(tdBand, tdRate, tdTaxable, tdTax);
    rows.push(tr);
  }
  tbody.replaceChildren(...rows);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateTax(state);
  state = res.config;

  // R130 / R196 reviewDue yellow banner (keeps calculator open)
  const reviewEl = el('reviewNotice');
  if (reviewEl) {
    const notice = res.reviewNotice || getReviewNotice();
    const isPastDue = Boolean(notice && notice.due) ||
      (typeof LAW_META !== 'undefined' && Boolean(LAW_META.reviewDue) &&
        new Date().toISOString().slice(0, 10) > LAW_META.reviewDue);
    reviewEl.hidden = !isPastDue;
    if (isPastDue) {
      reviewEl.textContent = t.reviewNoticeText.replace('{due}', LAW_META.reviewDue);
    }
  }
  const lawMetaEl = el('lawMetaLine');
  if (lawMetaEl && typeof LAW_META !== 'undefined') {
    lawMetaEl.textContent = t.lawMetaTemplate
      .replace('{year}', LAW_META.taxYear)
      .replace('{from}', LAW_META.effectiveFrom)
      .replace('{to}', LAW_META.effectiveTo)
      .replace('{due}', LAW_META.reviewDue)
      .replace('{authority}', LAW_META.authority);
  }

  // Hero card
  el('taxPayableValue').textContent = formatSGD(res.taxPayable);
  const effStr = res.effectiveRate.toFixed(2);
  const margStr = (res.marginalRate * 100).toFixed(res.marginalRate * 100 % 1 === 0 ? 0 : 1);
  el('effectiveSummary').textContent = t.effectiveSummary
    .replace('{eff}', effStr)
    .replace('{marg}', margStr);

  const pill = el('statusPill');
  if (res.reliefs.capHit) {
    pill.dataset.status = 'capped';
    pill.textContent = t.statusCapHit.replace('{rate}', margStr);
  } else if (res.taxPayable <= 0) {
    pill.dataset.status = 'safe';
    pill.textContent = t.statusTaxFree;
  } else {
    pill.dataset.status = 'taxed';
    pill.textContent = t.statusBracket.replace('{rate}', margStr);
  }

  el('chargeableValue').textContent = formatSGD(res.chargeableIncome);
  el('netIncomeValue').textContent = formatSGD(res.netAfterTaxAndCpf);

  const insightEl = el('insightValue');
  if (res.reliefs.capHit || res.reliefs.remainingCap === 0) {
    insightEl.textContent = t.insightCapHit;
  } else if (res.chargeableIncome <= 20000) {
    insightEl.textContent = t.insightTaxFree;
  } else {
    insightEl.textContent = t.insightAmount.replace('{saved}', res.savingsPer1kRelief.toLocaleString('en-US', {
      minimumFractionDigits: res.savingsPer1kRelief % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    }));
  }

  // Cap bar
  el('capUsedText').textContent = t.reliefCapUsed.replace('{used}', formatInt(res.reliefs.allowed));
  const pct = Math.min(100, (res.reliefs.allowed / PERSONAL_RELIEF_CAP) * 100);
  const fill = el('capFill');
  fill.style.width = pct.toFixed(1) + '%';
  fill.dataset.capped = String(res.reliefs.capHit);

  el('autoReliefText').textContent = t.autoReliefNote
    .replace('{earned}', formatInt(res.reliefs.earnedIncome))
    .replace('{cpf}', formatInt(res.reliefs.cpf));
  el('capStatusText').textContent = res.reliefs.capHit
    ? t.reliefCapOverflow.replace('{over}', formatInt(res.reliefs.overflow))
    : t.reliefCapRoom.replace('{room}', formatInt(res.reliefs.remainingCap));

  // Inputs sync
  const incIn = el('incomeInput');
  if (document.activeElement !== incIn) incIn.value = String(state.income);
  syncAmountRange(el('incomeRange'), state.income, 0, 350000, 1000);

  const srsIn = el('srsInput');
  srsIn.max = String(res.srsCap);
  if (document.activeElement !== srsIn) srsIn.value = String(state.srs);
  el('srsLabel').textContent = t.srsLabel.replace('{cap}', formatInt(res.srsCap));

  const isForeigner = state.residency === 'foreigner';
  el('foreignerNote').hidden = !isForeigner;
  const topUpIn = el('topUpInput');
  if (document.activeElement !== topUpIn) topUpIn.value = String(state.cpfTopUp);
  for (const id of ['topUpInput', 'topUpDown', 'topUpUp', 'topUpSelfBtn', 'topUpBothBtn']) {
    const node = el(id);
    if (node) node.disabled = isForeigner;
  }
  for (const btn of document.querySelectorAll('[data-nsman]')) {
    btn.disabled = isForeigner;
  }

  el('parentCountVal').textContent = String(state.parentCount);
  el('childCountVal').textContent = String(state.childCount);
  el('wmcrSelect').value = state.wmcrMode;
  el('wmcrSelect').disabled = state.childCount === 0;

  const otherIn = el('otherReliefInput');
  if (document.activeElement !== otherIn) otherIn.value = String(state.otherRelief);

  el('yaBadge').textContent = 'YA ' + state.ya;

  // Active button states
  for (const btn of document.querySelectorAll('[data-income-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.incomePreset) === state.income));
  }
  for (const btn of document.querySelectorAll('[data-residency]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.residency === state.residency));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === state.ageGroup));
  }
  for (const btn of document.querySelectorAll('[data-nsman]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.nsman === state.nsman));
  }
  for (const btn of document.querySelectorAll('[data-parent-living]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.parentLiving === state.parentLiving));
  }
  for (const btn of document.querySelectorAll('[data-ya]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.ya === state.ya));
  }

  renderBracketTable(res.breakdown);
}

function setState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event wiring
el('incomeDown').onclick = () => setState({ income: Math.max(0, state.income - 5000) });
el('incomeUp').onclick = () => setState({ income: Math.min(5000000, state.income + 5000) });
el('incomeInput').oninput = () => {
  const v = Number(el('incomeInput').value);
  if (Number.isFinite(v) && v >= 0) setState({ income: v });
};
el('incomeInput').onblur = () => { el('incomeInput').value = String(state.income); };
el('incomeRange').oninput = () => setState({ income: Number(el('incomeRange').value) });

for (const btn of document.querySelectorAll('[data-income-preset]')) {
  btn.onclick = () => setState({ income: Number(btn.dataset.incomePreset) });
}
for (const btn of document.querySelectorAll('[data-residency]')) {
  btn.onclick = () => setState({ residency: btn.dataset.residency });
}
for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => setState({ ageGroup: btn.dataset.age });
}
for (const btn of document.querySelectorAll('[data-nsman]')) {
  btn.onclick = () => setState({ nsman: btn.dataset.nsman });
}
for (const btn of document.querySelectorAll('[data-parent-living]')) {
  btn.onclick = () => setState({ parentLiving: btn.dataset.parentLiving });
}
for (const btn of document.querySelectorAll('[data-ya]')) {
  btn.onclick = () => setState({ ya: btn.dataset.ya });
}

el('srsDown').onclick = () => setState({ srs: Math.max(0, state.srs - 1000) });
el('srsUp').onclick = () => setState({ srs: state.srs + 1000 });
el('srsMaxBtn').onclick = () => setState({ srs: state.residency === 'foreigner' ? SRS_CAP_FOREIGNER : SRS_CAP_SCPR });
el('srsInput').oninput = () => {
  const v = Number(el('srsInput').value);
  if (Number.isFinite(v) && v >= 0) setState({ srs: v });
};
el('srsInput').onblur = () => { el('srsInput').value = String(state.srs); };

el('topUpDown').onclick = () => setState({ cpfTopUp: Math.max(0, state.cpfTopUp - 1000) });
el('topUpUp').onclick = () => setState({ cpfTopUp: state.cpfTopUp + 1000 });
el('topUpSelfBtn').onclick = () => setState({ cpfTopUp: 8000 });
el('topUpBothBtn').onclick = () => setState({ cpfTopUp: 16000 });
el('topUpInput').oninput = () => {
  const v = Number(el('topUpInput').value);
  if (Number.isFinite(v) && v >= 0) setState({ cpfTopUp: v });
};
el('topUpInput').onblur = () => { el('topUpInput').value = String(state.cpfTopUp); };

el('parentDown').onclick = () => setState({ parentCount: Math.max(0, state.parentCount - 1) });
el('parentUp').onclick = () => setState({ parentCount: Math.min(PARENT_COUNT_MAX, state.parentCount + 1) });

el('childDown').onclick = () => setState({ childCount: Math.max(0, state.childCount - 1) });
el('childUp').onclick = () => setState({ childCount: Math.min(5, state.childCount + 1) });
el('wmcrSelect').onchange = () => setState({ wmcrMode: el('wmcrSelect').value });

el('otherDown').onclick = () => setState({ otherRelief: Math.max(0, state.otherRelief - 500) });
el('otherUp').onclick = () => setState({ otherRelief: state.otherRelief + 500 });
el('otherReliefInput').oninput = () => {
  const v = Number(el('otherReliefInput').value);
  if (Number.isFinite(v) && v >= 0) setState({ otherRelief: v });
};
el('otherReliefInput').onblur = () => { el('otherReliefInput').value = String(state.otherRelief); };

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateTax(state);
  const text = t.summaryTemplate
    .replace('{ya}', 'YA ' + state.ya)
    .replace('{residency}', state.residency === 'foreigner' ? t.resForeigner : t.resScpr)
    .replace('{income}', formatInt(state.income))
    .replace('{relief}', formatInt(res.reliefs.allowed))
    .replace('{chargeable}', formatInt(res.chargeableIncome))
    .replace('{tax}', res.taxPayable.toLocaleString('en-US', { minimumFractionDigits: res.taxPayable % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 }))
    .replace('{eff}', res.effectiveRate.toFixed(2))
    .replace('{marg}', (res.marginalRate * 100).toFixed(res.marginalRate * 100 % 1 === 0 ? 0 : 1))
    .replace('{net}', formatInt(res.netAfterTaxAndCpf));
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
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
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
if (legacyParentClampedFrom !== null) {
  showToast(
    messages[currentLang()].parentClampedNotice.replace('{prev}', String(legacyParentClampedFrom)),
    { durationMs: 4200 }
  );
  legacyParentClampedFrom = null;
}

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
