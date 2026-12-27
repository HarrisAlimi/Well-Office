import { useCallback, useEffect, useState } from 'react'
import type { AppId, AppStatus, StatusPayload } from './types'

export default function App() {
  const [apps, setApps] = useState<AppStatus[]>([])
  const [running, setRunning] = useState<AppId[]>([])
  const [busyId, setBusyId] = useState<AppId | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const applyStatus = useCallback((payload: StatusPayload) => {
    setApps(payload.apps)
    setRunning(payload.running)
  }, [])

  useEffect(() => {
    void window.welloffice.listApps().then(applyStatus)
    const offStatus = window.welloffice.onStatus(applyStatus)
    const offError = window.welloffice.onError(({ id, error }) => {
      setMessage(`${id}: ${error}`)
    })
    return () => {
      offStatus()
      offError()
    }
  }, [applyStatus])

  async function launch(id: AppId): Promise<void> {
    setBusyId(id)
    setMessage(null)
    try {
      const result = await window.welloffice.launch(id)
      if (!result.ok) setMessage(result.error)
    } finally {
      setBusyId(null)
    }
  }

  async function stop(id: AppId): Promise<void> {
    setBusyId(id)
    try {
      await window.welloffice.stop(id)
    } finally {
      setBusyId(null)
    }
  }

  async function locate(id: AppId): Promise<void> {
    setBusyId(id)
    setMessage(null)
    try {
      const linked = await window.welloffice.locate(id)
      if (!linked) return
      setMessage(`Linked ${id}`)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <img src="./app-icon.png" alt="" />
          </span>
          <span className="brand-name">
            <small>Well Office</small>
            <strong>Launcher</strong>
          </span>
        </div>
        <div className="file-meta">
          <span className="file-name">Open any suite app from here</span>
        </div>
      </header>

      <main className="hub">
        <div className="hub-intro">
          <h1>Well Office</h1>
          <p>
            Launch WellRead, WellWrite, WellShow, and WellSheet. If a project lives somewhere
            unexpected, use Locate to point this hub at the folder.
          </p>
        </div>

        <div className="grid">
          {apps.map((app) => {
            const isRunning = running.includes(app.id)
            return (
              <article className="card" key={app.id}>
                <div className="card-top">
                  <div className="swatch" style={{ background: app.accent }} />
                  <div>
                    <h2>{app.name}</h2>
                    <p className="blurb">{app.blurb}</p>
                  </div>
                </div>

                <div
                  className={`pill ${app.ready ? (isRunning ? 'on' : '') : 'warn'}`}
                >
                  {!app.ready
                    ? 'Not found'
                    : isRunning
                      ? 'Running'
                      : 'Ready'}
                </div>

                <div className="meta">{app.ready ? 'Local folder linked' : 'No local folder detected'}</div>

                <div className="card-actions">
                  {isRunning ? (
                    <button
                      type="button"
                      className="primary"
                      disabled={busyId === app.id}
                      onClick={() => void stop(app.id)}
                    >
                      Stop
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="primary"
                      disabled={!app.ready || busyId === app.id}
                      onClick={() => void launch(app.id)}
                    >
                      Open
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === app.id}
                    onClick={() => void locate(app.id)}
                  >
                    Locate…
                  </button>
                  <button
                    type="button"
                    disabled={!app.ready}
                    onClick={() => void window.welloffice.reveal(app.id)}
                  >
                    Reveal
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        {message && <div className="toast">{message}</div>}
      </main>

      <footer className="status">
        <span>Well Office suite hub</span>
        <span>{running.length} running</span>
      </footer>
    </div>
  )
}
