import { contextBridge, ipcRenderer } from 'electron'

export type AppId = 'wellread' | 'wellwrite' | 'wellshow' | 'wellsheet'

export interface AppStatus {
  id: AppId
  name: string
  blurb: string
  accent: string
  ready: boolean
}

export interface StatusPayload {
  apps: AppStatus[]
  running: AppId[]
}

const api = {
  listApps: (): Promise<StatusPayload> => ipcRenderer.invoke('apps:list'),
  launch: (id: AppId): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('apps:launch', id),
  stop: (id: AppId): Promise<{ ok: true }> => ipcRenderer.invoke('apps:stop', id),
  locate: (id: AppId): Promise<boolean> => ipcRenderer.invoke('apps:locate', id),
  reveal: (id: AppId): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('apps:reveal', id),
  onStatus: (cb: (payload: StatusPayload) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, payload: StatusPayload): void => cb(payload)
    ipcRenderer.on('apps:status', listener)
    return () => ipcRenderer.removeListener('apps:status', listener)
  },
  onError: (cb: (payload: { id: AppId; error: string }) => void): (() => void) => {
    const listener = (
      _e: Electron.IpcRendererEvent,
      payload: { id: AppId; error: string }
    ): void => cb(payload)
    ipcRenderer.on('apps:error', listener)
    return () => ipcRenderer.removeListener('apps:error', listener)
  }
}

contextBridge.exposeInMainWorld('welloffice', api)

export type WellOfficeApi = typeof api
