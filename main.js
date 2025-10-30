const { app, BrowserWindow, Notification, ipcMain } = require('electron');
const path = require('node:path');
const { spawn } = require('child_process');
const waitOn = require('wait-on');

let serverProcess;
let astroProcess;

const isDev = !app.isPackaged;

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1680,
    height: 1080,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // 🟡 Mostrar pantalla de carga primero
  win.loadFile(path.join(__dirname, 'loading.html'));

  win.setMenuBarVisibility(false);

  // 🟢 Esperar a que Astro esté listo y redirigir
  waitOn({ resources: ['http://localhost:4321'], timeout: 15000 }, (err) => {
    if (!err) {
      win.loadURL('http://localhost:4321');
    } else {
      win.webContents.executeJavaScript(`
        document.body.innerHTML = '<h1 style="color:red;">❌ Error al iniciar Astro</h1>';
      `);
    }
  });
};

app.whenReady().then(() => {
  createWindow();

  // 🟢 Paso 1: Iniciar server.js
  serverProcess = spawn('node', ['server.js'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
  });

  // 🟡 Paso 2: Esperar a que el puerto 3001 esté disponible
  waitOn({ resources: ['http://localhost:3001/api/tasks/'], timeout: 10000 }, (err) => {
    if (err) {
      console.error('❌ El servidor no respondió en el puerto 3001:', err);
      return;
    }

    // 🟢 Paso 3: Iniciar Astro dev server
    astroProcess = spawn('npm', ['run', 'dev'], {
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'inherit',
      shell: true
    });
  });

  ipcMain.on('show-notification', (event, { title, body }) => {
    new Notification({ title, body }).show();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // 🔴 Matar procesos al cerrar
    if (serverProcess) serverProcess.kill();
    if (astroProcess) astroProcess.kill();
    app.quit();
  }
});