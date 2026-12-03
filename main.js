const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { ClasseVivaClient } = require('classevivapi.js');

const fs = require('fs');

let client = null;
const sessionFile = () => path.join(app.getPath('userData'), 'session.json');

function saveSession() {
  try {
    const cookies = client.getSessionCookies();
    fs.writeFileSync(sessionFile(), JSON.stringify({
      sessionId: cookies.PHPSESSID || cookies.phpsessid || '',
      extra: Object.fromEntries(Object.entries(cookies).filter(([k]) => k.toUpperCase() !== 'PHPSESSID')),
      studentId: client.studentId || null,
      savedAt: Date.now()
    }));
  } catch {}
}

function loadSavedSession() {
  try { return JSON.parse(fs.readFileSync(sessionFile(), 'utf8')); } catch { return null; }
}

ipcMain.handle('cv-restore', async () => {
  const s = loadSavedSession();
  if (!s || !s.sessionId) return false;
  try {
    const c = new ClasseVivaClient({ autoLoadEnv: false, sessionId: s.sessionId, studentId: s.studentId || undefined });
    c.setSession(s.sessionId, s.extra || {});
    const who = await c.getWhoAmI();
    client = c;
    return { name: who ? `${who.nome || ''} ${who.cognome || ''}`.trim() : '' };
  } catch { return false; }
});

ipcMain.handle('cv-login', async (_e, { uid, pass }) => {
  const attempts = [String(uid).trim(), 'S' + String(uid).trim()];
  const errors = [];
  for (const username of attempts) {
    try {
      const c = new ClasseVivaClient({ autoLoadEnv: false });
      await c.login({ username, password: pass });
      client = c;
      saveSession();
      const who = await c.getWhoAmI().catch(() => null);
      return { personId: who?.id || who?.codice || username, name: who ? `${who.nome || ''} ${who.cognome || ''}`.trim() : '' };
    } catch (e) {
      errors.push(`${username}: ${String(e.message || e).slice(0, 200)}`);
    }
  }
  throw new Error('Login fallito:\n' + errors.join('\n'));
});

ipcMain.handle('cv-grades', async () => {
  const res = await client.getGrades();
  return res.grades || res || [];
});

ipcMain.handle('cv-agenda', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const res = await client.getAgenda(today, today);
  return res.agenda || res || [];
});

ipcMain.handle('cv-absences', async () => {
  const res = await client.getAbsences();
  return res.events || res || [];
});

ipcMain.handle('cv-whoami', async () => {
  try { return await client.getWhoAmI(); } catch { return null; }
});

ipcMain.handle('cv-logout', async () => {
  if (client) client.logout();
  client = null;
  try { fs.unlinkSync(sessionFile()); } catch {}
  return true;
});

// ---- Groq (IA) ----
ipcMain.handle('groq-models', async (_e, { apiKey }) => {
  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const data = await res.json();
  // solo modelli chat (esclude whisper/tts/guard)
  return (data.data || [])
    .map(m => m.id)
    .filter(id => !/whisper|tts|guard|embed/i.test(id))
    .sort();
});

ipcMain.handle('groq-chat', async (_e, { apiKey, model, messages }) => {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.4 })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Groq ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  // tasti laterali del mouse (indietro/avanti) -> chiudi il focus
  win.on('app-command', (_e, cmd) => {
    if (cmd === 'browser-backward') win.webContents.send('nav-back');
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
