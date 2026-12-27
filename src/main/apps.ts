import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { homedir, platform } from 'os'
import { join } from 'path'
import { app } from 'electron'

export type AppId = 'wellread' | 'wellwrite' | 'wellshow' | 'wellsheet'

export interface SuiteApp {
  id: AppId
  name: string
  blurb: string
  accent: string
  /** Candidate project folders (first existing wins). */
  candidates: string[]
}

export const SUITE_APPS: SuiteApp[] = [
  {
    id: 'wellread',
    name: 'WellRead',
    blurb: 'PDFs — view, annotate, fill forms, and sign',
    accent: '#a4383c',
    candidates: [
      join(homedir(), 'WellRead'),
      join(homedir(), 'FreeReader'),
      join(homedir(), 'freereader')
    ]
  },
  {
    id: 'wellwrite',
    name: 'WellWrite',
    blurb: 'Documents — write, format, and export',
    accent: '#2854bd',
    candidates: [
      join(homedir(), 'WellWrite'),
      join(homedir(), 'FreeWriter'),
      join(homedir(), 'freewriter')
    ]
  },
  {
    id: 'wellshow',
    name: 'WellShow',
    blurb: 'Slides — build and present decks',
    accent: '#c45c14',
    candidates: [join(homedir(), 'WellShow'), join(homedir(), 'wellshow')]
  },
  {
    id: 'wellsheet',
    name: 'WellSheet',
    blurb: 'Spreadsheets — calculate and analyze',
    accent: '#1f7a4c',
    candidates: [join(homedir(), 'WellSheet'), join(homedir(), 'wellsheet')]
  }
]

export interface AppPathConfig {
  paths: Partial<Record<AppId, string>>
}

function configPath(): string {
  return join(app.getPath('userData'), 'app-paths.json')
}

export function loadPathConfig(): AppPathConfig {
  try {
    const raw = readFileSync(configPath(), 'utf8')
    return JSON.parse(raw) as AppPathConfig
  } catch {
    return { paths: {} }
  }
}

export function savePathConfig(config: AppPathConfig): void {
  const dir = app.getPath('userData')
  mkdirSync(dir, { recursive: true })
  writeFileSync(configPath(), JSON.stringify(config, null, 2), { mode: 0o600 })
}

export function resolveAppDir(id: AppId, config = loadPathConfig()): string | null {
  const override = config.paths[id]
  if (override && existsSync(join(override, 'package.json'))) return override
  const appDef = SUITE_APPS.find((a) => a.id === id)
  if (!appDef) return null
  for (const candidate of appDef.candidates) {
    if (existsSync(join(candidate, 'package.json'))) return candidate
  }
  return null
}

export function npmBin(): string {
  const local = join(homedir(), '.local', 'node', 'bin', 'npm')
  if (existsSync(local)) return local
  return platform() === 'win32' ? 'npm.cmd' : 'npm'
}

export function nodeBin(): string {
  const local = join(homedir(), '.local', 'node', 'bin', 'node')
  if (existsSync(local)) return local
  return 'node'
}

export interface AppStatus {
  id: AppId
  name: string
  blurb: string
  accent: string
  ready: boolean
}
