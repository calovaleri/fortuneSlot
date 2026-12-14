import { FortuneNav } from '../components/fortune/FortuneNav'
import { useHub } from '../context/HubContext'

export function SettingsPage() {
  const { settings, updateSettings } = useHub()

  return (
    <div className="page-shell">
      <FortuneNav />
      <main className="page-main rise-in">
        <p className="auth-kicker">Preferenze</p>
        <h1>Impostazioni</h1>
        <p className="auth-lead">Lingua, audio e opzioni di interfaccia.</p>

        <div className="settings-list">
          <label className="settings-row">
            <span>
              <strong>Lingua</strong>
              <em>Testi dell’interfaccia</em>
            </span>
            <select
              value={settings.language}
              onChange={(e) =>
                updateSettings({ language: e.target.value === 'en' ? 'en' : 'it' })
              }
            >
              <option value="it">Italiano</option>
              <option value="en">English</option>
            </select>
          </label>

          <label className="settings-row">
            <span>
              <strong>Suoni</strong>
              <em>Effetti di gioco (demo)</em>
            </span>
            <input
              type="checkbox"
              checked={settings.sound}
              onChange={(e) => updateSettings({ sound: e.target.checked })}
            />
          </label>

          <label className="settings-row">
            <span>
              <strong>Riduci animazioni</strong>
              <em>Meno movimento sullo schermo</em>
            </span>
            <input
              type="checkbox"
              checked={settings.reduceMotion}
              onChange={(e) => updateSettings({ reduceMotion: e.target.checked })}
            />
          </label>

          <label className="settings-row">
            <span>
              <strong>Alert email</strong>
              <em>Promemoria account (demo)</em>
            </span>
            <input
              type="checkbox"
              checked={settings.emailAlerts}
              onChange={(e) => updateSettings({ emailAlerts: e.target.checked })}
            />
          </label>
        </div>

        <p className="wizard-legal" style={{ marginTop: '1rem' }}>
          Lingua EN: preferenza salvata; i testi restano in italiano in questa demo.
        </p>
      </main>
    </div>
  )
}
