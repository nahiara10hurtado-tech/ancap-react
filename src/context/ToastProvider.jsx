import { useCallback, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { ToastContext } from './contexts'

/** Tiempo que permanece visible cada aviso */
const TOAST_DURATION = 4000

/**
 * Proveedor de avisos flotantes (parte inferior de la pantalla).
 * Uso: const { showToast } = useToast(); showToast('Guardado')
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((text, kind = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((list) => [...list, { id, text, kind }])
    setTimeout(() => setToasts((list) => list.filter((toast) => toast.id !== id)), TOAST_DURATION)
  }, [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
              toast.kind === 'error' ? 'bg-alerta' : 'bg-tinta'
            }`}
          >
            <Icon name={toast.kind === 'error' ? 'alert' : 'check'} />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
