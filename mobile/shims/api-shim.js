// Shim mobile: implementa window.api senza Electron, usando CapacitorHttp
// per bypassare CORS e localStorage per la sessione.
// I plugin Capacitor si usano dal bridge nativo globale (niente bare import).
const Plugins = globalThis.Capacitor?.Plugins || {};
const CapacitorHttp = Plugins.CapacitorHttp;
const AppPlugin = Plugins.App;
const BrowserPlugin = Plugins.Browser;
const StatusBarPlugin = Plugins.StatusBar;

// classe css per il fallback delle safe-area nel CSS
document.documentElement.classList.add('is-mobile');
// barra di stato scura, senza sovrapposizione al contenuto
if (StatusBarPlugin) {
  try {
    StatusBarPlugin.setStyle({ style: 'DARK' });
    StatusBarPlugin.setBackgroundColor({ color: '#070a12' });
    StatusBarPlugin.setOverlaysWebView({ overlay: false });
  } catch {}
}
import { ClasseVivaClient } from './vendor/classevivapi.js';

function splitSetCookie(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  return String(raw).split(/,(?=\s*[^;=]+=[^;]+)/g);
}

function capResponse(res) {
  const headers = res.headers || {};
  const lc = {};
  for (const k in headers) lc[k.toLowerCase()] = headers[k];
  const setCookies = splitSetCookie(lc['set-cookie']);
  const raw = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
  return {
    ok: res.status >= 200 && res.status < 300,
    status: res.status,
    statusText: '',
    headers: {
      get: (n) => {
        n = String(n).toLowerCase();
        if (n === 'set-cookie') return setCookies.join(', ');
        return lc[n] != null ? String(lc[n]) : null;
      },
      getSetCookie: () => setCookies
    },
    json: async () => JSON.parse(raw),
    text: async () => raw
  };
}

async function capFetch(url, opts = {}) {
  const res = await CapacitorHttp.request({
    url,
    method: (opts.method || 'GET').toUpperCase(),
    headers: opts.headers || {},
    data: opts.data ?? opts.body
  });
  return capResponse(res);
}

const SESSION_KEY = 'cv-session';

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function saveSession(client) {
  const cookies = client.getSessionCookies();
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    sessionId: cookies.PHPSESSID || cookies.phpsessid || '',
    extra: Object.fromEntries(Object.entries(cookies).filter(([k]) => k.toUpperCase() !== 'PHPSESSID')),
    studentId: client.studentId || null,
    savedAt: Date.now()
  }));
}

let client = null;

async function groqFetch(url, opts) {
  const res = await capFetch(url, opts);
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  return res.json();
}

window.api = {
  onNavBack: (cb) => {
    AppPlugin?.addListener('backButton', () => cb());
  },
  cvRestore: async () => {
    const s = loadSaved();
    if (!s || !s.sessionId) return false;
    try {
      const c = new ClasseVivaClient({ autoLoadEnv: false, sessionId: s.sessionId, studentId: s.studentId || undefined, fetch: capFetch });
      c.setSession(s.sessionId, s.extra || {});
      const who = await c.getWhoAmI();
      client = c;
      return { name: who ? `${who.nome || ''} ${who.cognome || ''}`.trim() : '' };
    } catch { return false; }
  },
  cvLogin: async (uid, pass) => {
    const attempts = [String(uid).trim(), 'S' + String(uid).trim()];
    const errors = [];
    for (const username of attempts) {
      try {
        const c = new ClasseVivaClient({ autoLoadEnv: false, fetch: capFetch });
        await c.login({ username, password: pass });
        client = c;
        saveSession(client);
        const who = await c.getWhoAmI().catch(() => null);
        return { personId: who?.id || who?.codice || username, name: who ? `${who.nome || ''} ${who.cognome || ''}`.trim() : '' };
      } catch (e) {
        errors.push(`${username}: ${String(e.message || e).slice(0, 200)}`);
      }
    }
    throw new Error('Login fallito:\n' + errors.join('\n'));
  },
  cvGrades: async () => {
    const res = await client.getGrades();
    const g = res?.grades ?? res?.data ?? res;
    return Array.isArray(g) ? g : [];
  },
  cvWhoAmI: async () => {
    try { return await client.getWhoAmI(); } catch { return null; }
  },
  cvLogout: async () => {
    if (client) client.logout();
    client = null;
    localStorage.removeItem(SESSION_KEY);
    return true;
  },
  groqChat: async (apiKey, model, messages) => {
    // CapacitorHttp: con content-type json il body va passato come oggetto, non stringa
    const res = await capFetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      data: { model, messages, temperature: 0.4 }
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`Groq ${res.status}: ${text.slice(0, 300)}`);
    return JSON.parse(text);
  },
  groqModels: async (apiKey) => {
    const data = await groqFetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    return (data.data || [])
      .map(m => m.id)
      .filter(id => !/whisper|tts|guard|embed/i.test(id))
      .sort();
  },
  appVersion: async () => window['__APP_VERSION__'] || '',
  openExternal: async (url) => {
    if (BrowserPlugin) await BrowserPlugin.open({ url });
    else window.open(url, '_blank');
  },
  updateNow: async () => {
    // su Android il sistema richiede il passaggio dall'installer: scarica l'apk e apri
    const res = await capFetch('https://api.github.com/repos/vincenzo1810/classeviva-dashboard/releases/latest', {});
    const rel = await res.json();
    const asset = (rel.assets || []).find(a => a.name.toLowerCase().endsWith('.apk'));
    if (!asset) throw new Error('Nessun APK nell\'ultima release');
    if (BrowserPlugin) await BrowserPlugin.open({ url: asset.browser_download_url });
    else window.open(asset.browser_download_url, '_blank');
    return true;
  }
};

window.__isMobile = true;
