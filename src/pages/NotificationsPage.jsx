import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { useToast } from '../hooks/useToast'
import { getNotifications, markNotificationsRead } from '../services/notificationService'
import { timeAgo } from '../utils/format'

/** Pantalla 10 · Notificaciones */
export default function NotificationsPage() {
  const { session } = useAuth()
  const { showToast } = useToast()
  useStoreVersion()

  const notes = getNotifications(session)

  const markAll = () => {
    markNotificationsRead(session.email, notes.map((note) => note.id))
    showToast('Todas las notificaciones quedaron leídas.')
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-4xl">Notificaciones</h1>
        <button type="button" className="btn btn-texto btn-sm" onClick={markAll}>
          Marcar todas como leídas
        </button>
      </div>

      <ul className="mt-8 overflow-hidden rounded-2xl border border-linea">
        {notes.map((note) => (
          <li key={note.id} className="border-b border-linea last:border-b-0">
            <Link
              to={note.to}
              onClick={() => markNotificationsRead(session.email, [note.id])}
              className={`flex gap-4 p-5 ${note.read ? 'hover:bg-piedra' : 'bg-verde-suave hover:brightness-[0.98]'}`}
            >
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${note.read ? 'bg-linea' : 'bg-verde'}`} aria-hidden="true" />
              <span>
                <span className="block font-semibold">
                  {note.title}
                  {!note.read && <span className="sr-only"> (sin leer)</span>}
                </span>
                <span className="block text-sm text-gris">{note.text}</span>
                <span className="mt-1 block text-xs text-gris">{timeAgo(note.at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
