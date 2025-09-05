const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Renderer to Main (one-way)
  showContextMenu: () => ipcRenderer.send('show-context-menu'),

  // Renderer to Main (two-way)
  getNotes: () => ipcRenderer.invoke('get-notes'),
  addNote: (note) => ipcRenderer.invoke('add-note', note),
  deleteNote: (noteId) => ipcRenderer.invoke('delete-note', noteId),

  // Main to Renderer
  onContextMenuCommand: (callback) => ipcRenderer.on('context-menu-command', (event, ...args) => callback(...args))
});
