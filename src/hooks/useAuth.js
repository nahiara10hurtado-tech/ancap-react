import { useContext } from 'react'
import { AuthContext } from '../context/contexts'

/** Acceso a la sesión desde cualquier componente */
export function useAuth() {
  return useContext(AuthContext)
}
