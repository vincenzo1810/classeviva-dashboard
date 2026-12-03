const $ = sel => document.querySelector(sel);
const REMAINING_DEFAULT = 3; // prove attese per materia (non modificabile da UI)

let allGrades = [];

// ---- LOGIN ----
window.addEventListener('DOMContentLoaded', async () => {
  const restored = await window.api.cvRestore();
  if (restored) {
    await loadDashboard();
  }
});

$('#btn-login').addEventListener('click', async () => {
  const uid = $('#uid').value.trim();
  const pass = $('#pass').value;
  if (!uid || !pass) return;
  $('#login-error').textContent = '';
  try {
    await window.api.cvLogin(uid, pass);
    await loadDashboard();
  } catch (e) {
    $('#login-error').textContent = e.message.replace(/^.*?:\s*/, '');
  }
});
$('#pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btn-login').click(); });

// ---- AGGIORNAMENTI ----
const RELEASES_URL = 'https://github.com/vincenzo1810/classeviva-dashboard/releases/latest';
const PLATFORM_ASSET = window.__isMobile ? 'apk' : 'exe';
async function initUpdateButton() {
  const btn = $('#btn-update');
  try {
    const ver = window.__APP_VERSION__ || await window.api.appVersion();
    btn.textContent = `v${ver} Aggiorna (${PLATFORM_ASSET})`;
    btn.title = PLATFORM_ASSET === 'apk'
      ? 'Nella release scarica il file .apk'
      : 'Nella release scarica il file .exe';
  } catch { /* lascia il testo di default */ }
  btn.addEventListener('click', () => {
    if (window.api.openExternal) window.api.openExternal(RELEASES_URL);
    else window.open(RELEASES_URL, '_blank');
  });
}
initUpdateButton();

$('#btn-logout').addEventListener('click', async () => {
  await window.api.cvLogout();
  allGrades = [];
  $('#app-view').classList.add('hidden');
  $('#login-view').classList.remove('hidden');
});

// ---- DASHBOARD ----
async function loadDashboard() {
  try {
    allGrades = normalizeGrades(await window.api.cvGrades());
  } catch (e) {
    alert('Errore nel caricamento voti: ' + e.message);
    return;
  }
  $('#login-view').classList.add('hidden');
  $('#app-view').classList.remove('hidden');

  // Periodi reali dai voti
  const periods = listPeriods(allGrades);
  $('#period').innerHTML = '<option value="all">Tutto l\'anno</option>' +
    periods.map(p => `<option value="${p}">${p}</option>`).join('');

  render();
  ['period'].forEach(id =>
    $('#' + id).addEventListener('change', render));
}

function render() {
  const remaining = REMAINING_DEFAULT;
  const period = $('#period').value;
  const grades = filterPeriod(allGrades, period);

  renderKpis(grades);
  renderProjection(grades, remaining);
  renderSubjects(grades);
}

function renderKpis(grades) {
  const a = weightedAverage(grades);
  $('#kpi-avg').textContent = a == null ? '–' : a.toFixed(2);
  $('#kpi-count').textContent = grades.length;
  const stats = bySubject(grades).filter(s => s.count > 0);
  const best = stats.slice().sort((x, y) => y.average - x.average)[0];
  const worst = stats.slice().sort((x, y) => x.average - y.average)[0];
  $('#kpi-best').textContent = best ? `${best.subject} ${best.average.toFixed(1)}` : '–';
  $('#kpi-worst').textContent = worst ? `${worst.subject} ${worst.average.toFixed(1)}` : '–';
}

function trendBadge(t) {
  const map = { up: ['↗ in crescita', 'good'], down: ['↘ in calo', 'bad'], flat: ['→ stabile', 'done'] };
  const [label, cls] = map[t] || map.flat;
  return `<span class="badge ${cls}">${label}</span>`;
}

function statusBadge(needed, status) {
  const cls = { 'già raggiunto': 'done', 'quasi certo': 'good', 'alla portata': 'good', 'impegnativo': 'mid', 'molto difficile': 'bad', 'irraggiungibile': 'bad' }[status] || 'done';
  const val = needed == null ? 'n/d'
    : needed <= 0 ? '✓'
    : needed > 10 ? '✗' : needed.toFixed(2);
  return `<span class="badge ${cls}">${val} — ${status}</span>`;
}

// Override per materia: { [subjectId]: { target, remaining } }
const overrides = {};

function renderProjection(grades, remaining) {
  const a = weightedAverage(grades);
  const w = grades.reduce((s, g) => s + g.weight, 0);
  const scenarios = remaining > 0
    ? [4, 6, 8, 9].map(exp => ({
        label: `Se prendi ~${exp} di media nelle prossime ${remaining} prove`,
        value: projectedAverage(a, w, remaining, exp)
      }))
    : [{ label: 'Nessuna prova rimasta: media finale del periodo', value: a }];
  $('#projection').innerHTML = scenarios.map(s => `
    <div class="proj-box">
      <div class="num">${s.value == null ? '–' : s.value.toFixed(2)}</div>
      <div class="muted">${s.label}</div>
    </div>`).join('');
}

function donut(avg) {
  const r = 34, c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, (avg || 0) / 10));
  const col = avg == null ? '#8b96ab' : avg < 5 ? '#f0625d' : avg < 6.5 ? '#f5c451' : '#3ecf8e';
  return `<svg width="84" height="84" viewBox="0 0 84 84">
    <circle cx="42" cy="42" r="${r}" fill="none" stroke="#26304a" stroke-width="7"/>
    <circle cx="42" cy="42" r="${r}" fill="none" stroke="${col}" stroke-width="7"
      stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" stroke-linecap="round"
      transform="rotate(-90 42 42)"/>
    <text x="42" y="47" text-anchor="middle" fill="${col}" font-size="17" font-weight="700">${avg == null ? '–' : pageRound(avg)}</text>
  </svg>`;
}

function renderSubjects(grades) {
  const stats = bySubject(grades);
  const remaining = REMAINING_DEFAULT;
  $('#subjects').innerHTML = '<div class="subject-grid">' + stats.map(s => {
    const sid = String(s.grades[0].subjectId);
    const ov = overrides[sid] || {};
    const t = ov.target ?? 6;
    const r = remaining;
    const curW = s.grades.reduce((sum, g) => sum + g.weight, 0);
    // voto da prendere nella prossima singola verifica per mantenere/raggiungere l'obiettivo
    const needed = minKeepGrade(s.average, curW, t, s.count);
    const rEff = 1;
    const { plausible, max } = plausibleTargets(s.average, curW, r);
    let status, cls;
    if (needed == null) { status = 'n/d'; cls = 'done'; }
    else if (needed <= 0.09) { status = needed <= 0 ? 'già raggiunto' : 'quasi certo'; cls = 'good'; }
    else if (needed > 10) { status = 'serve più verifiche'; cls = 'mid'; }
    else if (needed <= 6) { status = 'alla portata'; cls = 'good'; }
    else if (needed <= 8) { status = 'impegnativo'; cls = 'mid'; }
    else { status = 'molto difficile'; cls = 'bad'; }
    const badgeTxt = needed == null ? '– — n/d'
      : needed < 0 ? `${needed.toFixed(2)} — raggiunto`
      : needed > 10 ? `${needed.toFixed(2)} — credici`
      : `${needed.toFixed(2)} — ${status}`;
    const minKeep = minKeepGrade(s.average, curW, t, s.count);
    const keepTxt = (minKeep != null)
      ? `<span class="small keep">voto ipotetico aggiuntivo ≥ ${minKeep.toFixed(2)}</span>` : '';
    return `
    <div class="subject-tile" data-sid="${sid}">
      <div class="tile-click subject-click" title="Apri il focus">
        ${donut(s.average)}
        <div class="tile-name">${s.subject}</div>
        <div class="tile-sub muted">${s.count} voti ${ {up:'↗', down:'↘', flat:'→'}[s.trend] }</div>
        <div class="tile-forecast">
          <span class="badge ${cls}">${badgeTxt}</span>
          <span class="muted small">plaus. ${pageRound(plausible)} · max ${pageRound(max)}</span>
          ${keepTxt}
        </div>
      </div>
      <div class="quick-target" title="Obiettivo rapido">
        <span>🎯</span><input type="number" class="qt-input" data-sid="${sid}" value="${t}" min="1" max="10" step="0.5" />
      </div>
    </div>`;
  }).join('') + '</div>' || '<p class="muted">Nessun voto nel periodo selezionato</p>';

  document.querySelectorAll('.subject-click').forEach(h =>
    h.addEventListener('click', () => openFocus(h.closest('.subject-tile').dataset.sid)));
  document.querySelectorAll('.qt-input').forEach(inp =>
    inp.addEventListener('change', () => {
      setOverride(inp.dataset.sid, 'target', parseFloat(inp.value));
    }));
}

function setOverride(subjectId, key, value) {
  if (isNaN(value)) return;
  if (!overrides[subjectId]) overrides[subjectId] = {};
  overrides[subjectId][key] = value;
  render();
}

// ---- FOCUS MATERIA ----
let focusGrades = null;

function openFocus(subjectId) {
  const stats = bySubject(filterPeriod(allGrades, $('#period').value));
  const s = stats.find(x => String(x.grades[0].subjectId) === String(subjectId));
  if (!s) return;
  focusGrades = s;
  iaHistory = null; // nuova materia, nuova conversazione
  $('#focus-ia-output').classList.add('hidden');
  $('#focus-ia-ask').classList.add('hidden');
  const ov = overrides[subjectId] || {};
  $('#focus-title').textContent = `Focus su ${s.subject}`;
  $('#focus-target').value = ov.target ?? 6;
  $('#focus-grades').innerHTML = s.grades.map(g => `
    <span class="grade-pill ${g.value < 5 ? 'g-low' : g.value < 6.5 ? 'g-mid' : 'g-high'}" title="${(g.comment || '').replace(/"/g, '&quot;')}">
      <span class="v">${g.display || g.value}</span>
      <span class="d">${fmtDate(g.date)}</span>
    </span>`).join('');
  drawFocus();
  // vista: solo il focus
  document.querySelectorAll('main > section:not(#focus-view)').forEach(el => el.classList.add('hidden'));
  const fv = $('#focus-view');
  fv.classList.remove('hidden');
  fv.classList.remove('fade-in'); void fv.offsetWidth; fv.classList.add('fade-in');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeFocus() {
  $('#focus-view').classList.add('hidden');
  document.querySelectorAll('main > section').forEach(el => el.classList.remove('hidden'));
  focusGrades = null;
  render();
}

function drawFocus() {
  const s = focusGrades;
  if (!s) return;
  const target = parseFloat($('#focus-target').value) || 6;
  const remaining = REMAINING_DEFAULT;
  const curW = s.grades.reduce((sum, g) => sum + g.weight, 0);
  const needed = requiredAverage(s.average, curW, target, remaining);
  const { plausible, max } = plausibleTargets(s.average, curW, remaining);
  const minKeep = minKeepGrade(s.average, curW, target, s.count);
  $('#focus-summary').innerHTML =
    `Media ${s.average.toFixed(2)} → pagella <b>${pageRound(s.average)}</b>. ` +
    (needed == null ? '' : needed <= 0
      ? 'Obiettivo già raggiunto ✓'
      : `Ti serve <b>${needed.toFixed(2)}</b> di media nelle prossime ${remaining} prove ` +
        (needed <= 0.09 ? '(quasi certo)' : needed <= 6 ? '(alla portata)' : needed <= 8 ? '(impegnativo)' : '(irraggiungibile)')) +
    `<br>Plausibile: ${pageRound(plausible)} · Plausibile max: ${pageRound(max)}` +
    (minKeep != null ? `<br><span class="keep">Voto ipotetico aggiuntivo: ${minKeep >= 10 ? '10' : minKeep.toFixed(2)} — il minimo in una prossima verifica per mantenere il voto in pagella ≥ ${pageRound(target)}</span>` : '');
  const sid = String(s.grades[0].subjectId);
  if (!overrides[sid]) overrides[sid] = {};
  overrides[sid].target = target;
  drawChart($('#focus-chart'), s.grades, target, s.average);
}

function drawLabel(ctx, text, x, y, color) {
  const w = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(15,20,32,.85)';
  ctx.fillRect(x - 3, y - 10, w + 6, 14);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawChart(canvas, grades, target, currentAvg) {
  const curW = grades.reduce((sum, g) => sum + g.weight, 0);
  const minKeep = minKeepGrade(currentAvg, curW, target, grades.length);
  const showHyp = $('#focus-showmin')?.checked && minKeep != null;
  // larghezza adattiva: più voti -> più largo, così il punto ipotetico non esce
  const n = grades.length + (showHyp ? 1 : 0);
  canvas.width = Math.max(640, Math.min(1600, 340 + n * 95));
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, pad = 40;
  ctx.clearRect(0, 0, W, H);
  ctx.font = '11px Segoe UI';
  const xs = i => pad + i * ((W - 2 * pad) / Math.max(1, n - 1));
  const ys = v => H - pad - ((v - 2) / 8) * (H - 2 * pad);
  for (let v = 2; v <= 10; v += 2) {
    ctx.strokeStyle = '#26304a'; ctx.beginPath();
    ctx.moveTo(pad, ys(v)); ctx.lineTo(W - pad, ys(v)); ctx.stroke();
    drawLabel(ctx, String(v), 8, ys(v) + 4, '#8b96ab');
  }
  // linea media attuale (tratteggiata ciano)
  ctx.strokeStyle = '#22d3ee'; ctx.setLineDash([7, 5]); ctx.beginPath();
  ctx.moveTo(pad, ys(currentAvg)); ctx.lineTo(W - pad, ys(currentAvg)); ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(ctx, 'media ' + currentAvg.toFixed(2), W - 140, ys(currentAvg) - 5, '#22d3ee');
  // obiettivo (tratteggiata gialla)
  ctx.strokeStyle = '#f5c451'; ctx.setLineDash([5, 4]); ctx.beginPath();
  ctx.moveTo(pad, ys(target)); ctx.lineTo(W - pad, ys(target)); ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(ctx, 'obiettivo ' + target, W - 100, ys(target) - 5, '#f5c451');
  // linea voti (gradiente viola→verde)
  const grad = ctx.createLinearGradient(pad, 0, W - pad, 0);
  grad.addColorStop(0, '#a78bfa'); grad.addColorStop(1, '#3ecf8e');
  ctx.strokeStyle = grad; ctx.lineWidth = 2.5; ctx.beginPath();
  grades.forEach((g, i) => i ? ctx.lineTo(xs(i), ys(g.value)) : ctx.moveTo(xs(i), ys(g.value)));
  ctx.stroke(); ctx.lineWidth = 1;
  grades.forEach((g, i) => {
    ctx.fillStyle = g.value < 5 ? '#f0625d' : g.value < 6.5 ? '#f5c451' : '#3ecf8e';
    ctx.beginPath(); ctx.arc(xs(i), ys(g.value), 4, 0, 7); ctx.fill();
    drawLabel(ctx, String(g.value), xs(i) - 8, H - 12, '#8b96ab');
  });
  // voto ipotetico aggiuntivo (punto verde tratteggiato dopo l'ultimo voto)
  if (showHyp) {
    const xi = xs(grades.length);
    ctx.strokeStyle = '#3ecf8e'; ctx.setLineDash([4, 4]); ctx.beginPath();
    ctx.moveTo(xs(grades.length - 1), ys(grades[grades.length - 1].value)); ctx.lineTo(xi, Math.min(H - pad + 8, ys(minKeep))); ctx.stroke();
    ctx.setLineDash([]);
    const yHyp = Math.min(H - pad + 8, ys(minKeep));
    ctx.beginPath(); ctx.arc(xi, yHyp, 6, 0, 7);
    ctx.fillStyle = 'rgba(62,207,142,.25)'; ctx.fill();
    ctx.strokeStyle = '#3ecf8e'; ctx.stroke();
    ctx.beginPath(); ctx.arc(xi, yHyp, 3, 0, 7);
    ctx.fillStyle = '#3ecf8e'; ctx.fill();
    ctx.fillStyle = '#3ecf8e';
    const label = 'voto ipotetico: ' + (minKeep >= 10 ? '10' : minKeep.toFixed(2));
    const lx = Math.min(xi - 30, W - pad - ctx.measureText(label).width);
    drawLabel(ctx, label, Math.max(pad, lx), yHyp - 10, '#3ecf8e');
  }
}

$('#focus-back').addEventListener('click', closeFocus);
// tasto "indietro" del mouse
window.api.onNavBack(() => {
  if (!$('#focus-view').classList.contains('hidden')) closeFocus();
});
$('#focus-target').addEventListener('change', drawFocus);
$('#focus-showmin').addEventListener('change', drawFocus);

// ---- IA nel focus: resoconto + domande aggiuntive ----
let iaHistory = null; // messages[] per la materia in focus

function iaKeyAndModel() {
  const key = $('#groq-key').value.trim();
  const model = $('#groq-model').value;
  if (!key) { alert('Inserisci la API key Groq nella sezione IA qui sopra'); return null; }
  return { key, model };
}

function iaSubjectData(s) {
  return {
    materia: s.subject,
    media: Number(s.average.toFixed(2)),
    trend: s.trend,
    voti: s.grades.map(g => ({ data: g.date, voto: g.value, peso: g.weight }))
  };
}

function renderIaOutput() {
  const out = $('#focus-ia-output');
  out.innerHTML = iaHistory
    .filter(m => m.role !== 'system')
    .map(m => `<div class="ia-block">${m.role === 'user' ? '<span class="ia-you">Tu:</span> ' : ''}${m.content.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`)
    .join('');
  out.scrollTop = out.scrollHeight;
}

async function iaSend(question) {
  const km = iaKeyAndModel();
  if (!km || !focusGrades) return;
  if (!iaHistory) {
    iaHistory = [{
      role: 'system',
      content: 'Sei un tutor scolastico italiano. Fai resoconti sull\'andamento scolastico basati sui voti: analizza media pesata, trend (miglioramento/peggioramento nel tempo), costanza e materie collegate. Rispondi SEMPRE in italiano, tono concreto ma incoraggiante, max 200 parole per il resoconto. Non inventare voti che non ci sono.'
    }, {
      role: 'user',
      content: `Fai un resoconto dell'andamento di questa materia e della sua media. Dati (JSON): ${JSON.stringify(iaSubjectData(focusGrades))}. Voto obiettivo dello studente: ${$('#focus-target').value}.`
    }];
  } else if (question) {
    iaHistory.push({ role: 'user', content: question });
  }
  renderIaOutput();
  $('#focus-ia-btn').disabled = true;
  try {
    const res = await window.api.groqChat(km.key, km.model, iaHistory);
    iaHistory.push({ role: 'assistant', content: res.choices[0].message.content });
  } catch (e) {
    iaHistory.push({ role: 'assistant', content: '⚠️ Errore: ' + e.message });
  }
  $('#focus-ia-btn').disabled = false;
  $('#focus-ia-ask').classList.remove('hidden');
  renderIaOutput();
}

$('#focus-ia-btn').addEventListener('click', () => {
  iaHistory = null;
  $('#focus-ia-output').classList.remove('hidden');
  $('#focus-ia-output').textContent = 'Resoconto in corso…';
  iaSend(null);
});
$('#focus-ia-send').addEventListener('click', () => {
  const q = $('#focus-ia-question').value.trim();
  if (!q) return;
  $('#focus-ia-question').value = '';
  iaSend(q);
});
$('#focus-ia-question').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('#focus-ia-send').click();
});

// ---- GROQ ----
$('#groq-key').addEventListener('change', async () => {
  const key = $('#groq-key').value.trim();
  if (!key) return;
  try {
    const models = await window.api.groqModels(key);
    if (models && models.length) {
      $('#groq-model').innerHTML = models.map(m => `<option value="${m}">${m}</option>`).join('');
    }
  } catch { /* chiave non valida: resta il fallback */ }
});

$('#btn-groq').addEventListener('click', async () => {
  const key = $('#groq-key').value.trim();
  const model = $('#groq-model').value;
  if (!key) { alert('Inserisci la API key Groq'); return; }
  const out = $('#groq-output');
  out.classList.remove('hidden');
  out.textContent = 'Analisi in corso…';
  const stats = bySubject(filterPeriod(allGrades, $('#period').value));
  const data = stats.map(s => ({
    materia: s.subject,
    media: Number(s.average.toFixed(2)),
    trend: s.trend,
    voti: s.grades.map(g => ({ data: g.date, voto: g.value, peso: g.weight }))
  }));
  const target = $('#target').value;
  const messages = [
    { role: 'system', content: 'Sei un tutor scolastico italiano. Analizza i voti e rispondi in italiano, in modo concreto e incoraggiante, max 250 parole. Usa elenchi puntati.' },
    { role: 'user', content:
      `Voto obiettivo dello studente: ${target}.\nDati voti (JSON):\n${JSON.stringify(data)}\n\n` +
      `Analizza: 1) materie a rischio e perché (date e trend); 2) cosa fare concretamente per ogni materia debole per arrivare a ${target}; ` +
      `3) una previsione onesta della media di fine periodo se lo studente continua così.` }
  ];
  try {
    const res = await window.api.groqChat(key, model, messages);
    out.textContent = res.choices[0].message.content;
  } catch (e) {
    out.textContent = 'Errore Groq: ' + e.message;
  }
});
