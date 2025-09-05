const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const notesPath = path.join(app.getPath('userData'), 'notes.json');

function getNotes() {
  try {
    if (!fs.existsSync(notesPath)) {
      fs.writeFileSync(notesPath, JSON.stringify([]));
    }
    const data = fs.readFileSync(notesPath);
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading notes:', error);
    return [];
  }
}

function saveNotes(notes) {
  try {
    fs.writeFileSync(notesPath, JSON.stringify(notes, null, 2));
  } catch (error)
  {
    console.error('Error saving notes:', error);
  }
}


function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 250,
    height: 300,
    transparent: true,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  mainWindow.loadFile('index.html');

  // IPC listener for showing the context menu
  ipcMain.on('show-context-menu', (event) => {
    const template = [
      {
        label: 'Add Note',
        click: () => {
          event.sender.send('context-menu-command', 'add-note');
        },
      },
      { type: 'separator' },
      { role: 'quit' }
    ];
    const menu = Menu.buildFromTemplate(template);
    menu.popup(BrowserWindow.fromWebContents(event.sender));
  });
}


app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// IPC handlers for notes
ipcMain.handle('get-notes', async () => {
  return getNotes();
});

ipcMain.handle('add-note', async (event, note) => {
  const notes = getNotes();
  notes.push({ id: Date.now(), text: note });
  saveNotes(notes);
  return notes;
});

ipcMain.handle('delete-note', async (event, noteId) => {
  let notes = getNotes();
  notes = notes.filter(note => note.id !== noteId);
  saveNotes(notes);
  return notes;
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
