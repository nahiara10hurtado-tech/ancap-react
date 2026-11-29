/**
 * Sesión del usuario que inició sesión.
 * Datos guardados: email, name, last, phone, type (Comprador | Vendedor).
 */
import { read, remove, write } from './storage'

const SESSION_KEY = 'ancap_session'

export function getSession() {
  return read(SESSION_KEY, null)
}

export function setSession(session) {
  write(SESSION_KEY, session)
}

export function clearSession() {
  remove(SESSION_KEY)
}
