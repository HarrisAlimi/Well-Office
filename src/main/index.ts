import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from 'electron'
import { join } from 'path'
import { homedir } from 'os'
import { spawn, type ChildProcess } from 'child_process'
import {
  SUITE_APPS,
  loadPathConfig,
  savePathConfig,
  resolveAppDir,
  npmBin,
  type AppId,
  type AppStatus
} from './apps'

let mainWindow: BrowserWindow | null = null
const running = new Map<AppId, ChildProcess>()

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 980,
    height: 720,
    minWidth: 760,
    minHeight: 560,
    title: 'Well Office',
    backgroundColor: '#e9edf4',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function buildMenu(): void {
  const isMac = process.platform === 'darwin'
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      ...(isMac
        ? [
            {
              label: app.name,
              submenu: [
                { role: 'about' as const },
                { type: 'separator' as const },
                { role: 'quit' as const }
              ]
            }
          ]
        : []),
      {
        label: 'File',
        submenu: [isMac ? { role: 'close' } : { role: 'quit' }]
      },
      {
        label: 'View',
        submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }]
      }
    ])
  )
}

function statusList(): AppStatus[] {
  return SUITE_APPS.map((a) => {
    const path = resolveAppDir(a.id)
    return {
      id: a.id,
      name: a.name,
      blurb: a.blurb,
      accent: a.accent,
      ready: Boolean(path)
    }
  })
}

function broadcastStatus(): void {
  mainWindow?.webContents.send('apps:status', {
    apps: statusList(),
    running: Array.from(running.keys())
  })
}

async function pickAppPath(id: AppId): Promise<boolean> {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: `Locate ${SUITE_APPS.find((a) => a.id === id)?.name ?? id}`,
    properties: ['openDirectory']
  })
  if (result.canceled || !result.filePaths[0]) return false
  const dir = result.filePaths[0]
  const config = loadPathConfig()
  config.paths[id] = dir
  savePathConfig(config)
  broadcastStatus()
  return true
}

function launchApp(id: AppId): { ok: true } | { ok: false; error: string } {
  if (running.has(id)) {
    return { ok: false, error: 'Already running from this launcher.' }
  }
  const dir = resolveAppDir(id)
  if (!dir) {
    return { ok: false, error: 'App folder not found. Locate it first.' }
  }

  const pathSep = process.platform === 'win32' ? ';' : ':'
  const child = spawn(npmBin(), ['run', 'dev'], {
    cwd: dir,
    env: {
      ...process.env,
      PATH: `${join(homedir(), '.local', 'node', 'bin')}${pathSep}${process.env.PATH ?? ''}`
    },
    shell: process.platform === 'win32',
    stdio: 'ignore',
    detached: process.platform !== 'win32'
  })
  if (process.platform !== 'win32') child.unref()

  running.set(id, child)
  broadcastStatus()

  child.on('exit', () => {
    running.delete(id)
    broadcastStatus()
  })
  child.on('error', () => {
    running.delete(id)
    broadcastStatus()
    mainWindow?.webContents.send('apps:error', {
      id,
      error: 'Could not start the app. Check the project folder and npm installation.'
    })
  })

  return { ok: true }
}

function stopApp(id: AppId): void {
  const child = running.get(id)
  if (!child) return
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'])
  } else if (child.pid) {
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  } else {
    child.kill('SIGTERM')
  }
  running.delete(id)
  broadcastStatus()
}

function registerIpc(): void {
  ipcMain.handle('apps:list', () => ({
    apps: statusList(),
    running: Array.from(running.keys())
  }))

  ipcMain.handle('apps:launch', (_e, id: AppId) => launchApp(id))
  ipcMain.handle('apps:stop', (_e, id: AppId) => {
    stopApp(id)
    return { ok: true as const }
  })
  ipcMain.handle('apps:locate', (_e, id: AppId) => pickAppPath(id))
  ipcMain.handle('apps:reveal', (_e, id: AppId) => {
    const dir = resolveAppDir(id)
    if (!dir) return { ok: false as const, error: 'Not found' }
    shell.openPath(dir)
    return { ok: true as const }
  })
}

app.whenReady().then(() => {
  registerIpc()
  buildMenu()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  for (const id of Array.from(running.keys())) stopApp(id)
})
