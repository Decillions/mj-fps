const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    resizable: true,
    autoHideMenuBar: true,
    title: 'MJ-FPS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    }
  });

  mainWindow.loadFile('index.html');
  // Uncomment to debug: mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => { mainWindow = null; });
});

ipcMain.on('quit-app', () => app.quit());

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
