/**
 * Favoritos: cada comprador tiene su propia lista de inmuebles guardados.
 */
import { readList, write } from './storage'

const favoritesKey = (email) => `ancap_favs_${email}`

export function getFavorites(email) {
  if (!email) return []
  return readList(favoritesKey(email)).map(String)
}

/** Agrega o quita un favorito. Devuelve true si quedó guardado. */
export function toggleFavorite(email, id) {
  const favorites = getFavorites(email)
  const key = String(id)
  const isFavorite = favorites.includes(key)

  write(favoritesKey(email), isFavorite ? favorites.filter((f) => f !== key) : [...favorites, key])
  return !isFavorite
}
