/**
 * Servicio de usuarios: registro, inicio de sesión, perfil y bloqueo.
 */
import { readList, write } from './storage'

const USERS_KEY = 'ancap_users'

export function getUsers() {
  return readList(USERS_KEY)
}

export function saveUsers(users) {
  write(USERS_KEY, users)
}

export function findUserByEmail(email) {
  return getUsers().find((user) => user.email === email) || null
}

/** Crea una cuenta nueva y la devuelve */
export function createUser(data) {
  const user = { ...data, createdAt: new Date().toISOString(), blocked: false }
  saveUsers([...getUsers(), user])
  return user
}

/** Busca la cuenta que coincide con el correo y la contraseña */
export function authenticate(email, password) {
  return getUsers().find((user) => user.email === email && user.password === password) || null
}

/** Actualiza algunos campos de un usuario */
export function updateUser(email, changes) {
  saveUsers(getUsers().map((user) => (user.email === email ? { ...user, ...changes } : user)))
}

/** Bloquea o desbloquea una cuenta (panel del administrador) */
export function toggleBlocked(email) {
  saveUsers(getUsers().map((user) => (user.email === email ? { ...user, blocked: !user.blocked } : user)))
}
