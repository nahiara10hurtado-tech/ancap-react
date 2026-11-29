import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useConfirm } from '../hooks/useConfirm'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { countUnreadChats } from '../services/chatService'
import { countUnreadNotifications } from '../services/notificationService'
import Brand from './Brand'
import Icon from './Icon'

/** Clases de un enlace del menú según si está activo */
const menuLinkClass = ({ isActive }) =>
  `shrink-0 rounded-lg px-3 py-2 text-sm font-semibold ${
    isActive ? 'bg-piedra text-tinta' : 'text-gris hover:text-tinta'
  }`

/** Clases de los botones de ícono (mensajes, notificaciones, perfil) */
const iconLinkClass = ({ isActive }) =>
  `relative grid h-10 w-10 place-items-center rounded-lg ${
    isActive ? 'bg-piedra text-tinta' : 'text-gris hover:bg-piedra hover:text-tinta'
  }`

/** Globo con el número de elementos sin leer */
function Badge({ count }) {
  if (!count) return null
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-verde px-1 text-[11px] font-bold text-white">
      {count}
    </span>
  )
}

/**
 * Barra de navegación de las pantallas con sesión.
 * Cambia según el tipo de usuario: el vendedor ve "Mis publicaciones"
 * y el botón "Publicar"; el comprador ve "Favoritos".
 */
export default function Navbar() {
  const { session, logout } = useAuth()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Vuelve a contar los mensajes y avisos cuando cambian los datos
  useStoreVersion()

  const isSeller = session.type === 'Vendedor'
  const unreadChats = countUnreadChats(session.email)
  const unreadNotes = countUnreadNotifications(session)
  const initial = (session.name || '?').trim().charAt(0).toUpperCase()

  const links = [
    { to: '/inicio', label: 'Explorar' },
    isSeller ? { to: '/mis-publicaciones', label: 'Mis publicaciones' } : { to: '/favoritos', label: 'Favoritos' },
  ]

  const menu = links.map((link) => (
    <NavLink key={link.to} to={link.to} className={menuLinkClass}>
      {link.label}
    </NavLink>
  ))

  const handleLogout = async () => {
    const ok = await confirm({
      title: '¿Cerrar sesión?',
      text: 'Tendrás que escribir tu correo y contraseña para volver a entrar.',
      confirmText: 'Cerrar sesión',
    })
    if (ok) {
      logout()
      navigate('/')
    }
  }

  return (
    <header className="border-b border-linea bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        <Brand to="/inicio" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {menu}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isSeller && !pathname.startsWith('/publicar') && (
            <Link to="/publicar" className="btn btn-primario btn-sm" aria-label="Publicar inmueble">
              <Icon name="plus" />
              <span className="hidden sm:inline">Publicar inmueble</span>
            </Link>
          )}

          <NavLink
            to="/mensajes"
            className={iconLinkClass}
            aria-label={`Mensajes${unreadChats ? `, ${unreadChats} sin leer` : ''}`}
          >
            <Icon name="chat" className="h-5 w-5" />
            <Badge count={unreadChats} />
          </NavLink>

          <NavLink
            to="/notificaciones"
            className={iconLinkClass}
            aria-label={`Notificaciones${unreadNotes ? `, ${unreadNotes} sin leer` : ''}`}
          >
            <Icon name="bell" className="h-5 w-5" />
            <Badge count={unreadNotes} />
          </NavLink>

          {/* Perfil: ícono en pantallas pequeñas, nombre en pantallas grandes */}
          <NavLink
            to="/perfil"
            className={(state) => `${iconLinkClass(state)} lg:hidden`}
            aria-label="Mi perfil"
          >
            <Icon name="user" className="h-5 w-5" />
          </NavLink>
          <NavLink
            to="/perfil"
            aria-label="Mi perfil"
            className={({ isActive }) =>
              `hidden items-center gap-2.5 rounded-lg py-1 pl-2 pr-3 hover:bg-piedra lg:flex ${isActive ? 'bg-piedra' : ''}`
            }
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-verde-suave text-sm font-bold text-verde">
              {initial}
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">{session.name}</span>
              <span className="block text-xs text-gris">{session.type}</span>
            </span>
          </NavLink>

          <button type="button" className="btn btn-texto btn-sm" aria-label="Cerrar sesión" onClick={handleLogout}>
            <Icon name="logout" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </div>
      </div>

      {/* Menú horizontal para celulares */}
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden" aria-label="Principal">
        {menu}
      </nav>
    </header>
  )
}
