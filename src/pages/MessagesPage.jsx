import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../hooks/useAuth'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { useToast } from '../hooks/useToast'
import { getChats, getMyChats, isChatUnread, lastAt, markChatSeen, openChat, sendMessage } from '../services/chatService'
import { getProperty } from '../services/propertyService'
import { cityOf, formatMoney, timeAgo } from '../utils/format'

/** Datos de la otra persona de la conversación */
function otherPerson(chat, email) {
  return chat.buyerEmail === email
    ? { name: chat.sellerName, phone: chat.sellerPhone, role: 'Vendedor' }
    : { name: chat.buyerName, phone: '', role: 'Comprador' }
}

/**
 * Pantalla 9 · Mensajes entre comprador y vendedor.
 * /mensajes?inmueble=ID abre (o crea) la conversación sobre ese inmueble.
 * /mensajes?chat=ID abre una conversación existente.
 */
export default function MessagesPage() {
  const { session } = useAuth()
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState('')
  const bubblesRef = useRef(null)
  useStoreVersion()

  const propertyParam = searchParams.get('inmueble')
  const chatParam = searchParams.get('chat')

  // Llega desde el detalle de un inmueble: abrir o crear la conversación
  useEffect(() => {
    if (!propertyParam) return
    const property = getProperty(propertyParam)
    if (property && property.sellerEmail === session.email) {
      showToast('Este inmueble es tuyo. Aquí ves los mensajes que te envían.', 'error')
      setSearchParams({}, { replace: true })
      return
    }
    const chatId = openChat(session, propertyParam)
    setSearchParams(chatId ? { chat: chatId } : {}, { replace: true })
  }, [propertyParam, session, setSearchParams, showToast])

  const chats = getMyChats(session.email)
  const currentId = chatParam || chats[0]?.id || null
  const current = getChats().find((chat) => chat.id === currentId) || null

  // Al abrir la conversación se marca como leída
  useEffect(() => {
    if (currentId) markChatSeen(currentId, session.email)
  }, [currentId, current?.messages.length, session.email])

  // Bajar al último mensaje
  useEffect(() => {
    if (bubblesRef.current) bubblesRef.current.scrollTop = bubblesRef.current.scrollHeight
  }, [currentId, current?.messages.length])

  const handleSend = (event) => {
    event.preventDefault()
    const message = text.trim()
    if (!message || !current) return
    sendMessage(current.id, session.email, message)
    setText('')
  }

  const property = current ? getProperty(current.propertyId) : null
  const other = current ? otherPerson(current, session.email) : null

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="display text-4xl">Mensajes</h1>
      <p className="mt-3 text-gris">Conversaciones entre compradores y vendedores sobre cada inmueble.</p>

      <div className="mt-8 grid min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border border-linea md:grid-cols-[320px_1fr]">
        {/* LISTA DE CONVERSACIONES */}
        <aside className="min-w-0 border-b border-linea md:border-b-0 md:border-r" aria-label="Conversaciones">
          {chats.length === 0 ? (
            <p className="p-6 text-sm text-gris">Todavía no tienes conversaciones. Abre un inmueble y usa “Enviar mensaje”.</p>
          ) : (
            chats.map((chat) => {
              const chatProperty = getProperty(chat.propertyId)
              const last = chat.messages[chat.messages.length - 1]
              const unread = isChatUnread(chat, session.email)
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setSearchParams({ chat: chat.id })}
                  aria-current={chat.id === currentId ? 'true' : undefined}
                  className={`block w-full border-b border-linea p-4 text-left ${chat.id === currentId ? 'bg-verde-suave' : 'hover:bg-piedra'}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-bold">{otherPerson(chat, session.email).name}</span>
                    {unread && <span className="h-2.5 w-2.5 rounded-full bg-verde" aria-label="Sin leer" />}
                  </span>
                  <span className="block text-sm text-gris">{chatProperty ? chatProperty.title : 'Inmueble eliminado'}</span>
                  <span className={`mt-1 block truncate text-xs ${unread ? 'font-semibold text-verde' : 'text-gris'}`}>
                    {last ? last.text : 'Sin mensajes todavía'} · {timeAgo(lastAt(chat))}
                  </span>
                </button>
              )
            })
          )}
        </aside>

        {/* CONVERSACIÓN ABIERTA */}
        <section className="flex min-w-0 flex-col">
          {!current ? (
            <div className="grid flex-1 place-items-center p-10 text-center text-gris">
              <p>
                <Icon name="chat" className="mx-auto mb-3 h-8 w-8" />
                Elige una conversación para leerla.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-linea p-5">
                <p className="font-bold">
                  {other.name}
                  {other.phone ? ` · ${other.phone}` : ''}
                </p>
                <p className="text-sm text-gris">
                  {other.role} · Sobre:{' '}
                  {property ? (
                    <>
                      <Link to={`/inicio?ver=${property.id}`} className="underline underline-offset-4">
                        {property.title}
                      </Link>
                      , {cityOf(property)} · {formatMoney(property.price)}
                    </>
                  ) : (
                    'inmueble eliminado'
                  )}
                </p>
              </div>

              <div ref={bubblesRef} className="max-h-[420px] flex-1 space-y-3 overflow-y-auto p-5">
                {current.messages.length === 0 ? (
                  <p className="text-center text-sm text-gris">Escribe el primer mensaje para {other.name}.</p>
                ) : (
                  current.messages.map((message) => {
                    const mine = message.from === session.email
                    return (
                      <div key={message.at} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'bg-verde text-white' : 'bg-piedra'}`}>
                          <p>{message.text}</p>
                          <p className={`mt-1 text-[11px] ${mine ? 'text-white/70' : 'text-gris'}`}>{timeAgo(message.at)}</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <form className="flex gap-2 border-t border-linea p-4" onSubmit={handleSend}>
                <label htmlFor="msg" className="sr-only">
                  Escribe tu mensaje
                </label>
                <input
                  id="msg"
                  className="campo flex-1"
                  placeholder="Escribe tu mensaje…"
                  autoComplete="off"
                  maxLength={500}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
                <button type="submit" className="btn btn-primario">
                  Enviar
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
