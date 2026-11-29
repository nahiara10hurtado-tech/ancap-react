import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/** Pantallas de acceso: si ya hay sesión, ir directo al inicio */
export default function GuestRoute() {
  const { session } = useAuth()
  return session ? <Navigate to="/inicio" replace /> : <Outlet />
}
