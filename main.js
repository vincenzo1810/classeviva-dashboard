const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { ClasseVivaClient } = require('classevivapi.js');

const fs = require('fs');
const os = require('os');
const https = require('https');
const { spawn } = require('child_process');

const REPO = 'vincenzo1810/classeviva-dashboard';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'CVdash' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const get = u => https.get(u, { headers: { 'User-Agent': 'CVdash' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) { res.resume(); return get(res.headers.location); }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
      file.on('error', reject);
    }).on('error', reject);
    get(url);
  });
}

// aggiornamento automatico desktop: scarica il nuovo exe e lo sostituisce al riavvio
ipcMain.handle('update-download', async () => {
  if (!app.isPackaged) throw new Error('Aggiornamento automatico disponibile solo nell\'app installata');
  const rel = await fetchJson(`https://api.github.com/repos/${REPO}/releases/latest`);
  const asset = (rel.assets || []).find(a => a.name.toLowerCase().endsWith('.exe'));
  if (!asset) throw new Error('Nessun eseguibile nell\'ultima release');
  const dest = path.join(os.tmpdir(), asset.name);
  await downloadFile(asset.browser_download_url, dest);
  const cur = process.execPath;
  const bat = path.join(os.tmpdir(), 'cvdash-update.bat');
  fs.writeFileSync(bat, [
    '@echo off',
    ':loop',
    `tasklist /FI "PID eq ${process.pid}" | find "${process.pid}" >nul && (timeout /t 1 >nul & goto loop)`,
    `move /y "${dest}" "${cur}"`,
    `start "" "${cur}"`,
    'del "%~f0"'
  ].join('\r\n'));
  spawn('cmd.exe', ['/c', bat], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  app.quit();
  return true;
});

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

ipcMain.handle('app-version', () => app.getVersion());

ipcMain.handle('open-external', (_e, url) => {
  if (typeof url === 'string' && /^https:\/\/(github\.com|api\.github\.com)\//.test(url)) return shell.openExternal(url);
  throw new Error('URL non consentito');
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
