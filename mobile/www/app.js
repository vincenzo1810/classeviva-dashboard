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
// sl-input (Shoelace): l'evento keydown arriva dalla shadow DOM, usa la delega
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.closest('#pass')) $('#btn-login').click();
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.closest('#focus-ia-question')) $('#focus-ia-send').click();
});

// ---- AGGIORNAMENTI ----
const PLATFORM_ASSET = window.__isMobile ? 'apk' : 'exe';
async function initUpdateButton() {
  const btn = $('#btn-update');
  try {
    const ver = window.__APP_VERSION__ || await window.api.appVersion();
    btn.textContent = `v${ver} Aggiorna`;
    btn.title = "Cerca ultimo aggiornamento e installalo";
  } catch { /* lascia il testo di default */ }
  btn.addEventListener('click', async () => {
    const old = btn.textContent;
    btn.textContent = 'Cerco aggiornamenti…';
    try {
      if (window.api.updateNow) {
        await window.api.updateNow();
        // desktop: scarica, sostituisce l'exe e riavvia da solo
      } else {
        window.open('https://github.com/vincenzo1810/classeviva-dashboard/releases/latest', '_blank');
      }
    } catch (e) {
      btn.textContent = old;
      alert('Aggiornamento non riuscito: ' + (e.message || e));
    }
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
  const p = $('#period');
  if (!p.dataset.bound) { p.addEventListener('change', render); p.dataset.bound = '1'; }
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

  if (window.gsap) gsap.from('#subjects .subject-tile', { opacity: 0, y: 18, duration: .4, stagger: .04, ease: 'power2.out', clearProps: 'all' });
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.subject-tile').forEach(tile => {
      tile.addEventListener('pointermove', e => {
        const r = tile.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -8;
        const ry = ((e.clientX - r.left) / r.width - .5) * 8;
        tile.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      });
      tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
    });
  }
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
  // vista: solo il focus
  document.querySelectorAll('main > section:not(#focus-view)').forEach(el => el.classList.add('hidden'));
  const fv = $('#focus-view');
  fv.classList.remove('hidden');
  requestAnimationFrame(() => {
    drawFocus();
    if (window.gsap) gsap.fromTo(fv, { opacity: 0, y: 26, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'power3.out' });
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // back gesture / tasto indietro: chiude il focus via history
  try { history.pushState({ focus: true }, ''); } catch {}
}
window.addEventListener('popstate', () => {
  if (!$('#focus-view').classList.contains('hidden')) closeFocus();
});

function closeFocus() {
  const fv = $('#focus-view');
  const hide = () => {
    fv.classList.add('hidden');
    document.querySelectorAll('main > section').forEach(el => el.classList.remove('hidden'));
    focusGrades = null;
    render();
  };
  if (window.gsap) gsap.to(fv, { opacity: 0, y: 18, duration: .22, ease: 'power2.in', onComplete: () => { fv.style.opacity = ''; fv.style.transform = ''; hide(); } });
  else hide();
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

let focusChart = null;

function drawChart(el, grades, target, currentAvg) {
  const curW = grades.reduce((sum, g) => sum + g.weight, 0);
  const minKeep = minKeepGrade(currentAvg, curW, target, grades.length);
  const showHyp = $('#focus-showmin')?.checked && minKeep != null;

  const labelStyle = {
    show: true, position: 'bottom', color: '#dfe6f3',
    backgroundColor: 'rgba(10,14,24,.82)', borderRadius: 4, padding: [3, 6]
  };
  const data = grades.map(g => ({
    value: g.value,
    itemStyle: { color: g.value < 5 ? '#f0625d' : g.value < 6.5 ? '#f5c451' : '#3ecf8e' },
    label: { ...labelStyle, formatter: String(g.date) }
  }));
  if (showHyp) {
    data.push({
      value: minKeep,
      itemStyle: { color: '#3ecf8e', borderColor: '#3ecf8e', borderWidth: 2 },
      symbol: 'circle', symbolSize: 12,
      label: { ...labelStyle, position: 'top', color: '#3ecf8e',
        formatter: 'voto ipotetico: ' + minKeep.toFixed(2) }
    });
  }

  if (focusChart) focusChart.dispose();
  focusChart = echarts.init(el, null, { renderer: 'canvas' });
  focusChart.setOption({
    backgroundColor: 'transparent',
    animationDuration: 700,
    animationEasing: 'cubicOut',
    grid: { left: 44, right: 26, top: 34, bottom: 30, containLabel: true },
    xAxis: {
      type: 'category',
      data: grades.map((g, i) => 'v' + (i + 1)) + (showHyp ? ['voto ipotetico'] : []),
      axisLine: { lineStyle: { color: '#2b3550' } },
      axisTick: { show: false },
      axisLabel: { color: '#8b96ab' }
    },
    yAxis: {
      type: 'value', min: 2, max: 10, interval: 2,
      splitLine: { lineStyle: { color: '#232c44' } },
      axisLabel: { color: '#8b96ab' }
    },
    series: [{
      type: 'line', data, smooth: true, symbolSize: 9,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#a78bfa' }, { offset: 1, color: '#3ecf8e' }
        ])
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(167,139,250,.22)' },
          { offset: 1, color: 'rgba(62,207,142,.02)' }
        ])
      },
      markLine: {
        silent: true, symbol: 'none',
        data: [
          { yAxis: currentAvg, lineStyle: { color: '#22d3ee', type: 'dashed', width: 2 },
            label: { position: 'insideEndTop', distance: [6, 10], formatter: 'media ' + currentAvg.toFixed(2), color: '#22d3ee',
              backgroundColor: 'rgba(10,14,24,.82)', borderRadius: 4, padding: [3, 6] } },
          { yAxis: target, lineStyle: { color: '#f5c451', type: 'dashed', width: 2 },
            label: { position: 'insideEndBottom', distance: [6, 10], formatter: 'obiettivo ' + target, color: '#f5c451',
              backgroundColor: 'rgba(10,14,24,.82)', borderRadius: 4, padding: [3, 6] } }
        ]
      }
    }],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10,14,24,.92)', borderColor: '#2b3550',
      textStyle: { color: '#dfe6f3' },
      formatter: (params) => {
        const p0 = params[0];
        const g = grades[p0.dataIndex];
        return g ? (g.display || g.value) + ' — ' + fmtDate(g.date) + (g.comment ? '<br>' + g.comment : '')
                 : 'Voto ipotetico aggiuntivo: ' + minKeep.toFixed(2);
      }
    }
  });
}

$('#focus-back').addEventListener('click', closeFocus);
// tasto "indietro" del mouse
window.api.onNavBack(() => {
  if (!$('#focus-view').classList.contains('hidden')) closeFocus();
});
$('#focus-target').addEventListener('sl-change', drawFocus);
$('#focus-showmin').addEventListener('sl-change', drawFocus);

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

function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

function renderIaOutput(pending) {
  const out = $('#focus-ia-output');
  out.innerHTML = iaHistory
    .filter(m => m.role !== 'system')
    .map(m => {
      const err = m.content.startsWith('⚠️');
      return `<div class="ia-bubble ${m.role === 'user' ? 'ia-user' : 'ia-assistant'} ${err ? 'ia-error' : ''}">${esc(m.content)}</div>`;
    })
    .join('') + (pending ? '<div class="ia-bubble ia-assistant ia-typing">IA in attesa di risposta…</div>' : '');
  out.scrollTop = out.scrollHeight;
}

async function iaSend(question) {
  const km = iaKeyAndModel();
  if (!km || !focusGrades) return;
  if (!iaHistory) {
    iaHistory = [{
      role: 'system',
      content: `Sei il tutor analitico di CVdash, un'app che mostra a uno studente italiano l'andamento dei suoi voti presi dal registro ClasseViva. Contesto da conoscere:
- I voti sono in decimi (da 1 a 10) e su ClasseViva pesano 2 ciascuno; la media che vedi e' la media ponderata, non la media semplice.
- Il "voto in pagella" e' la media arrotondata al mezzo punto piu' vicino (da .50 in su si arrotonda per eccesso, cap a 10).
- Lo studente ha un "voto obiettivo": la pagella minima che vuole ottenere in ogni materia.
- Il "voto ipotetico aggiuntivo" e' il minimo che servirebbe in un'unica eventuale prossima verifica, con lo stesso peso degli attuali, per far restare la pagella sopra l'obiettivo. Puo' essere negativo (significa che anche un voto basso non danneggia l'obiettivo) o sopra il 10 (significa che in una sola verifica non si puo' compensare).
- I valori "plausibile" e "max" sono proiezioni: plausibile assume valori intorno a +2 sopra la media nelle prossime prove, max assume tutti 10.

Compito tuo: rispondi SEMPRE in italiano, in modo concreto, onesto e incoraggiante, usando solo i dati che ti vengono passati (JSON dei voti): analizza la media, il trend temporale (miglioramento, peggioramento, costanza), i voti fuori l'ordinaria e cosa servirebbe per raggiungere o mantenere l'obiettivo. Massimo 200 parole. Non inventare voti, date o dati assenti. Se un dato manca, dillo. Non dare consigli medici o psicologici; se emerge un disagio serio, suggerisci di parlarne con docenti o famiglia.`
    }, {
      role: 'user',
      content: `Fai un resoconto dell'andamento di questa materia e della sua media. Dati (JSON): ${JSON.stringify(iaSubjectData(focusGrades))}. Voto obiettivo dello studente: ${$('#focus-target').value}.`
    }];
  } else if (question) {
    iaHistory.push({ role: 'user', content: question });
  }
  renderIaOutput(true);
  $('#focus-ia-btn').disabled = true;
  try {
    const res = await window.api.groqChat(km.key, km.model, iaHistory);
    iaHistory.push({ role: 'assistant', content: res.choices[0].message.content });
  } catch (e) {
    iaHistory.push({ role: 'assistant', content: '⚠️ Errore Groq: ' + (e.message || e) });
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
$('#groq-key').addEventListener('sl-change', async () => {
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
    { role: 'system', content: `Sei il tutor analitico di CVdash: aiuti uno studente italiano a capire l'andamento dei suoi voti ClasseViva (voti in decimi, ciascuno pesa 2; la media e' ponderata e la pagella si arrotonda al mezzo punto da .50 in su, cap 10). Rispondi SOLO con i dati forniti, in italiano, concreto e onesto, max 250 parole, con elenchi puntati. Non inventare voti o date; se manca un dato, dillo.` },
    { role: 'user', content:
      `Voto obiettivo dello studente: ${target}.\nDati voti (JSON):\n${JSON.stringify(data)}\n\n` +
      `Analizza: 1) materie a rischio e perché (date e trend); 2) cosa fare concretamente per ogni materia debole per arrivare a ${target}; ` +
      `3) una previsione onesta della media di fine periodo se lo studente continua così.` }
  ];
  try {
    const res = await window.api.groqChat(key, model, messages);
    out.innerHTML = `<div class="ia-bubble ia-assistant">${esc(res.choices[0].message.content)}</div>`;
  } catch (e) {
    out.innerHTML = `<div class="ia-bubble ia-error">Errore Groq: ${esc(String(e.message || e))}</div>`;
  }
});
