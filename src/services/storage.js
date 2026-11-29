/**
 * Capa de almacenamiento.
 * Esta versión del front-end guarda los datos en localStorage del navegador.
 * Cuando el back-end (API) esté listo, solo se cambian los servicios
 * de esta carpeta y las pantallas siguen igual.
 */

/** Nombre del evento que avisa a la interfaz que los datos cambiaron */
export const CHANGE_EVENT = 'ancap-change'

/** Lee una clave; si los datos están dañados devuelve el valor por defecto */
export function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}

/** Guarda una clave y avisa a los componentes que la información cambió */
export function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Borra una clave */
export function remove(key) {
  localStorage.removeItem(key)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Lee una lista; si lo guardado no es una lista devuelve [] */
export function readList(key) {
  const value = read(key, [])
  return Array.isArray(value) ? value : []
}
