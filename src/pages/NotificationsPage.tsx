import { Link } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import { useHub } from '../context/HubContext'

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useHub()

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Inbox</p>
        <h1>Notifiche</h1>
        <p className="auth-lead">
          {unreadCount > 0 ? `${unreadCount} non lette` : 'Nessuna notifica da leggere'}
        </p>

        {notifications.length > 0 ? (
          <button type="button" className="dash-btn" onClick={markAllNotificationsRead}>
            Segna tutte come lette
          </button>
        ) : null}

        {notifications.length === 0 ? (
          <p className="dash-empty" style={{ marginTop: '1rem' }}>
            Niente in arrivo.
          </p>
        ) : (
          <ul className="notify-list">
            {notifications.map((note) => (
              <li key={note.id} className={note.read ? '' : 'is-unread'}>
                <div>
                  <strong>{note.title}</strong>
                  <p>{note.body}</p>
                  <span>{new Date(note.at).toLocaleString('it-IT')}</span>
                </div>
                <div className="notify-actions">
                  {!note.read ? (
                    <button type="button" onClick={() => markNotificationRead(note.id)}>
                      Letta
                    </button>
                  ) : null}
                  {note.href ? <Link to={note.href}>Apri</Link> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      </div>
    </SiteShell>
  )
}
