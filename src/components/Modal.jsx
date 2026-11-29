import { useEffect, useRef } from 'react'

/**
 * Ventana emergente basada en el elemento <dialog> nativo.
 * - open: muestra u oculta la ventana
 * - onClose: se llama con Escape, clic afuera o al cerrar
 * - small: ventana angosta (confirmaciones)
 */
export default function Modal({ open, onClose, small = false, labelledBy, children }) {
  const dialogRef = useRef(null)

  // Sincroniza el estado de React con el <dialog>
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Clic en el fondo oscuro: cerrar
  const handleClick = (event) => {
    if (event.target === dialogRef.current) onClose()
  }

  // Tecla Escape: el navegador dispara "cancel"
  const handleCancel = (event) => {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={small ? 'dialogo-pequeno' : ''}
      aria-labelledby={labelledBy}
      onClick={handleClick}
      onCancel={handleCancel}
    >
      {open && children}
    </dialog>
  )
}
