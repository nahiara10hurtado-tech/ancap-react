import { useCallback, useMemo, useRef, useState } from 'react'
import Modal from '../components/Modal'
import { ConfirmContext } from './contexts'

/**
 * Proveedor de la ventana de confirmación.
 * Uso: const ok = await confirm({ title, text, confirmText, danger })
 */
export function ConfirmProvider({ children }) {
  const [options, setOptions] = useState(null)
  const resolver = useRef(null)

  const confirm = useCallback(
    (newOptions) =>
      new Promise((resolve) => {
        resolver.current = resolve
        setOptions(newOptions)
      }),
    [],
  )

  /** Cierra la ventana y entrega la respuesta a quien la pidió */
  const answer = (result) => {
    resolver.current?.(result)
    resolver.current = null
    setOptions(null)
  }

  const value = useMemo(() => ({ confirm }), [confirm])

  return (
    <ConfirmContext.Provider value={value}>
      {children}

      <Modal open={Boolean(options)} onClose={() => answer(false)} small labelledBy="confirmTitle">
        {options && (
          <div className="p-6">
            <h2 id="confirmTitle" className="text-xl font-bold">
              {options.title}
            </h2>
            <p className="mt-2 text-gris">{options.text}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn btn-secundario" onClick={() => answer(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className={`btn ${options.danger ? 'btn-peligro' : 'btn-primario'}`}
                onClick={() => answer(true)}
              >
                {options.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </ConfirmContext.Provider>
  )
}
