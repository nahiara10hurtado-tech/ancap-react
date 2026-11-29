/**
 * Mensajes entre comprador y vendedor.
 * Cada conversación pertenece a un inmueble y a un comprador.
 */
import { getProperty } from './propertyService'
import { readList, write } from './storage'

const CHATS_KEY = 'ancap_chats'

export function getChats() {
  return readList(CHATS_KEY)
}

export function saveChats(chats) {
  write(CHATS_KEY, chats)
}

/** Fecha del último mensaje (o de creación si está vacía) */
export function lastAt(chat) {
  const last = chat.messages[chat.messages.length - 1]
  return last ? last.at : chat.createdAt
}

/** Conversaciones del usuario, la más reciente primero */
export function getMyChats(email) {
  return getChats()
    .filter((chat) => chat.buyerEmail === email || chat.sellerEmail === email)
    .sort((a, b) => lastAt(b).localeCompare(lastAt(a)))
}

/** true si la otra persona escribió después de la última lectura */
export function isChatUnread(chat, email) {
  const seen = (chat.seen || {})[email] || ''
  return chat.messages.some((message) => message.from !== email && message.at > seen)
}

export function countUnreadChats(email) {
  return getMyChats(email).filter((chat) => isChatUnread(chat, email)).length
}

/** Abre (o crea) la conversación del comprador sobre un inmueble */
export function openChat(session, propertyId) {
  const property = getProperty(propertyId)
  if (!session || !property) return null

  const chats = getChats()
  let chat = chats.find(
    (item) => String(item.propertyId) === String(property.id) && item.buyerEmail === session.email,
  )

  if (!chat) {
    chat = {
      id: `c${Date.now()}`,
      propertyId: property.id,
      buyerEmail: session.email,
      buyerName: `${session.name} ${session.last || ''}`.trim(),
      sellerEmail: property.sellerEmail || '',
      sellerName: property.sellerName || 'Vendedor',
      sellerPhone: property.sellerPhone || '',
      createdAt: new Date().toISOString(),
      messages: [],
      seen: {},
    }
    saveChats([...chats, chat])
  }

  return chat.id
}

/** Agrega un mensaje a la conversación */
export function sendMessage(chatId, from, text) {
  const chats = getChats().map((chat) =>
    chat.id === chatId
      ? { ...chat, messages: [...chat.messages, { from, text, at: new Date().toISOString() }] }
      : chat,
  )
  saveChats(chats)
}

/** Marca la conversación como leída por el usuario */
export function markChatSeen(chatId, email) {
  const chats = getChats()
  const chat = chats.find((item) => item.id === chatId)
  if (!chat || !isChatUnread(chat, email)) return

  saveChats(
    chats.map((item) =>
      item.id === chatId ? { ...item, seen: { ...(item.seen || {}), [email]: new Date().toISOString() } } : item,
    ),
  )
}
