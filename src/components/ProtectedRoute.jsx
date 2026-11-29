import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'

/**
 * Protege las rutas que necesitan sesión.
 * - Sin sesión: envía al inicio de sesión.
 * - requiredType: si el tipo de usuario no coincide, envía al inicio.
 */
export default function ProtectedRoute({ requiredType }) {
  const { session } = useAuth()
  const { showToast } = useToast()
  const wrongType = Boolean(session && requiredType && session.type !== requiredType)

  useEffect(() => {
    if (wrongType) showToast('Solo las cuentas de vendedor pueden publicar inmuebles.', 'error')
  }, [wrongType, showToast])

  if (!session) return <Navigate to="/" replace />
  if (wrongType) return <Navigate to="/inicio" replace />
  return <Outlet />
}
