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
