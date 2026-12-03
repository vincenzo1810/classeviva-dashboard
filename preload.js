const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  onNavBack: (cb) => ipcRenderer.on('nav-back', cb),
  cvRestore: () => ipcRenderer.invoke('cv-restore'),
  cvLogin: (uid, pass) => ipcRenderer.invoke('cv-login', { uid, pass }),
  cvGrades: () => ipcRenderer.invoke('cv-grades'),
  cvLogout: () => ipcRenderer.invoke('cv-logout'),
  groqChat: (apiKey, model, messages) => ipcRenderer.invoke('groq-chat', { apiKey, model, messages }),
  groqModels: (apiKey) => ipcRenderer.invoke('groq-models', { apiKey }),
  appVersion: () => ipcRenderer.invoke('app-version'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  updateNow: () => ipcRenderer.invoke('update-download')
});
