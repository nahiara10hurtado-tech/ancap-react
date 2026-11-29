import { useCallback } from 'react'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { clearSession, getSession, setSession } from '../services/sessionService'
import { AuthContext } from './contexts'

/**
 * Proveedor de la sesión.
 * La sesión vive en localStorage; este componente la expone a toda la app
 * y ofrece las acciones para iniciar y cerrar sesión.
 */
export function AuthProvider({ children }) {
  // Se vuelve a leer la sesión cada vez que cambian los datos guardados
  useStoreVersion()
  const session = getSession()

  /** Guarda en la sesión solo los datos necesarios del usuario */
  const login = useCallback((user) => {
    setSession({
      email: user.email,
      name: user.name,
      last: user.last,
      phone: user.phone || '',
      type: user.type,
    })
  }, [])

  const logout = useCallback(() => clearSession(), [])

  const updateSession = useCallback((changes) => {
    setSession({ ...getSession(), ...changes })
  }, [])

  const value = { session, login, logout, updateSession }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
