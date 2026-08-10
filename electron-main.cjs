const { app, BrowserWindow } = require('electron');
const path = require('path');
const { fork } = require('child_process');

let mainWindow;
let serverProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    autoHideMenuBar: true,
    title: "Esports Core Store",
    webPreferences: {
      nodeIntegration: true
    }
  });

  // Start the full-stack Express backend + Vite static server from the build output
  const serverPath = path.join(__dirname, 'dist', 'server.cjs');
  serverProcess = fork(serverPath, {
    env: { ...process.env, NODE_ENV: 'production' }
  });

  // Give the background server a moment to start, then load the frontend
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 1500);

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('quit', () => {
  // Gracefully kill the background Express server when closing the Electron app
  if (serverProcess) {
    serverProcess.kill();
  }
});
