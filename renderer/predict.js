// Algoritmi di previsione — nessuna IA, matematica pura.

/**
 * Normalizza i voti di ClasseViva in oggetti semplici.
 * weightFactor: "1.00" = voto normale, "0.50" = mezzo voto, "2.00" = doppio.
 */
function normalizeGrades(rawGrades) {
  return rawGrades
    .filter(g => g.decimalValue != null && Number(g.decimalValue) > 0)
    .map(g => ({
      subject: g.subjectDesc || 'Sconosciuta',
      subjectId: g.subjectId,
      date: g.evtDate,
      value: Number(g.decimalValue),
      display: g.displayValue,
      weight: parseFloat(g.weightFactor || '1') || 1,
      period: g.periodDesc || g.periodLabel || '',
      periodPos: g.periodPos ?? 1,
      comment: g.notesForFamily || ''
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

/** Media pesata complessiva */
function weightedAverage(grades) {
  if (!grades.length) return null;
  const wSum = grades.reduce((s, g) => s + g.weight, 0);
  const vSum = grades.reduce((s, g) => s + g.value * g.weight, 0);
  return wSum ? vSum / wSum : null;
}

/** Statistiche per materia */
function bySubject(grades) {
  const map = new Map();
  for (const g of grades) {
    if (!map.has(g.subjectId)) {
      map.set(g.subjectId, { subject: g.subject, grades: [] });
    }
    map.get(g.subjectId).grades.push(g);
  }
  const out = [];
  for (const { subject, grades: gs } of map.values()) {
    out.push({
      subject,
      average: weightedAverage(gs),
      latest: gs[gs.length - 1].value,
      count: gs.length,
      trend: trend(gs.map(g => g.value)),
      grades: gs
    });
  }
  return out.sort((a, b) => a.subject.localeCompare(b.subject));
}

/**
 * Trend semplice: confronta la media della prima metà dei voti con quella della seconda.
 * Restituisce 'up' | 'down' | 'flat'.
 */
function trend(values) {
  if (values.length < 3) return 'flat';
  const mid = Math.floor(values.length / 2);
  const first = avg(values.slice(0, mid)) || 0;
  const second = avg(values.slice(mid)) || 0;
  if (second - first > 0.4) return 'up';
  if (first - second > 0.4) return 'down';
  return 'flat';
}

function avg(arr) {
  return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;
}

/**
 * Arrotondamento "da pagella":
 * - da .50 in su → voto successivo
 * - sotto .50 → voto precedente
 */
function pageRound(v) {
  if (v == null) return null;
  return Math.min(10, Math.round(v));
}

/** true se la media è .6+ sopra il voto intero precedente (pressoché certo) */
function isNearlyCertain(v) {
  if (v == null) return false;
  return (v - Math.floor(v)) >= 0.6 || v >= 10;
}

/**
 * Media necessaria nelle prove rimanenti per avere in pagella (arrotondato) >= target.
 * Con l'arrotondamento da .50 basta arrivare a target - 0.5 + epsilon.
 */
function requiredAverage(currentAvg, currentW, target, remaining) {
  if (remaining <= 0 || currentAvg == null) return null;
  const effTarget = target - 0.5 + 0.01;
  const totalW = currentW + remaining;
  const needed = (effTarget * totalW - currentAvg * currentW) / remaining;
  return needed;
}

/**
 * "Voto ipotetico aggiuntivo": voto minimo da prendere in un'ipotetica
 * verifica successiva per mantenere il voto in pagella arrotondato >= target.
 * La nuova verifica pesa come la media dei pesi dei voti precedenti.
 */
function minKeepGrade(currentAvg, curW, target, count) {
  if (currentAvg == null || !curW || !count) return null;
  const wNew = curW / count;
  const effTarget = target - 0.49;
  const v = (effTarget * (curW + wNew) - currentAvg * curW) / wNew;
  return Math.min(10, v); // può essere negativo: ironico ma corretto
}

/**
 * Obiettivi realistici per una materia.
 * - plausible: media di fine periodo se nelle prove rimanenti prendi ~2 punti
 *   sopra la tua media attuale (con sfondato a 10) — obiettivo "plausibile".
 * - max: media di fine periodo se prendi 10 in tutte le prove rimanenti — "plausibile massimo".
 */
function plausibleTargets(currentAvg, curW, remaining) {
  if (currentAvg == null || remaining < 0) return { plausible: null, max: null };
  const expected = Math.min(10, currentAvg + 2);
  const plausible = remaining > 0 ? projectedAverage(currentAvg, curW, remaining, expected) : currentAvg;
  const max = remaining > 0 ? projectedAverage(currentAvg, curW, remaining, 10) : currentAvg;
  return { plausible, max };
}

/** Prospetto per ogni materia verso il target */
function subjectForecast(subjectStats, target, remainingPerSubject) {
  return subjectStats.map(s => {
    const curW = s.grades.reduce((sum, g) => sum + g.weight, 0);
    const needed = requiredAverage(s.average, curW, target, remainingPerSubject);
    const { plausible, max } = plausibleTargets(s.average, curW, remainingPerSubject);
    let status;
    if (needed == null) status = 'n/d';
    else if (needed <= 0) status = 'già raggiunto';
    else if (needed <= 0.09) status = 'quasi certo';
    else if (needed > 10) status = 'irraggiungibile';
    else if (needed <= 6) status = 'alla portata';
    else if (needed <= 8) status = 'impegnativo';
    else status = 'molto difficile';
    return { subject: s.subject, subjectId: s.grades[0].subjectId, average: s.average, trend: s.trend, needed, status, count: s.count, plausible, max, curW };
  });
}

/** Proiezione sulla media generale: se prendi X in media nelle prossime N prove, dove arrivi */
function projectedAverage(currentAvg, currentW, remaining, expectedGrade) {
  if (currentAvg == null || remaining <= 0) return currentAvg;
  return (currentAvg * currentW + expectedGrade * remaining) / (currentW + remaining);
}

/** Filtra per periodo reale di ClasseViva (periodDesc) */
function filterPeriod(grades, period) {
  if (!period || period === 'all') return grades;
  return grades.filter(g => String(g.period) === period);
}

/** Elenco dei periodi presenti nei voti (es. 1° trimestre, 2° pentamestre) */
function listPeriods(grades) {
  const seen = new Map();
  for (const g of grades) if (g.period) seen.set(g.period, g.periodPos ?? 0);
  return [...seen.entries()].sort((a, b) => a[1] - b[1]).map(([name]) => name);
}

const MONTH_IT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
function fmtDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return `${d.getDate()} ${MONTH_IT[d.getMonth()]} ${d.getFullYear()}`;
}

if (typeof module !== 'undefined') module.exports = {
  normalizeGrades, weightedAverage, bySubject, requiredAverage,
  subjectForecast, projectedAverage, filterPeriod, trend, avg, fmtDate,
  plausibleTargets, pageRound, isNearlyCertain, listPeriods, minKeepGrade
};
