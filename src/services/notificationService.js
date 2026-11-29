/**
 * Notificaciones del usuario.
 * Se arman con los datos guardados: mensajes nuevos, inmuebles
 * publicados en los últimos 3 días (compradores) y bienvenida.
 */
import { formatMoney, cityOf } from '../utils/format'
import { getMyChats } from './chatService'
import { getProperties, getProperty } from './propertyService'
import { readList, write } from './storage'
import { findUserByEmail } from './userService'

const readKey = (email) => `ancap_notif_read_${email}`
const THREE_DAYS = 3 * 24 * 60 * 60 * 1000

export function getNotifications(session) {
  if (!session) return []

  const alreadyRead = readList(readKey(session.email))
  const items = []

  // Último mensaje recibido en cada conversación
  getMyChats(session.email).forEach((chat) => {
    const property = getProperty(chat.propertyId)
    const received = chat.messages.filter((message) => message.from !== session.email)
    const last = received[received.length - 1]
    if (!last) return

    const who = last.from === chat.buyerEmail ? chat.buyerName : chat.sellerName
    items.push({
      id: `msg-${chat.id}-${last.at}`,
      kind: 'mensaje',
      title: `${who} te escribió`,
      text: `«${last.text.slice(0, 90)}»${property ? ` · ${property.title}` : ''}`,
      at: last.at,
      to: `/mensajes?chat=${chat.id}`,
    })
  })

  // Inmuebles recientes (solo compradores)
  if (session.type === 'Comprador') {
    const limit = Date.now() - THREE_DAYS
    getProperties()
      .filter((property) => new Date(property.createdAt).getTime() > limit)
      .forEach((property) =>
        items.push({
          id: `prop-${property.id}`,
          kind: 'inmueble',
          title: 'Nuevo inmueble publicado',
          text: `«${property.title}», ${cityOf(property)}, por ${formatMoney(property.price)}.`,
          at: property.createdAt,
          to: `/inicio?ver=${property.id}`,
        }),
      )
  }

  // Bienvenida
  const user = findUserByEmail(session.email)
  items.push({
    id: 'welcome',
    kind: 'cuenta',
    title: 'Tu cuenta está lista',
    text:
      session.type === 'Vendedor'
        ? 'Ya puedes publicar tus inmuebles y responder a los compradores.'
        : 'Ya puedes guardar favoritos y escribir a los vendedores.',
    at: (user && user.createdAt) || new Date(0).toISOString(),
    to: '/perfil',
  })

  return items
    .map((item) => ({ ...item, read: alreadyRead.includes(item.id) }))
    .sort((a, b) => b.at.localeCompare(a.at))
}

export function countUnreadNotifications(session) {
  return getNotifications(session).filter((item) => !item.read).length
}

export function markNotificationsRead(email, ids) {
  const set = new Set(readList(readKey(email)))
  ids.forEach((id) => set.add(id))
  write(readKey(email), [...set])
}
