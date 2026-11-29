import { useState } from 'react'
import Modal from './Modal'

/**
 * Ventana para reportar una publicación.
 * El motivo es obligatorio (mínimo 10 caracteres).
 */
export default function ReportDialog({ open, onClose, onSubmit }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const close = () => {
    setReason('')
    setError('')
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (reason.trim().length < 10) {
      setError('Cuéntanos el motivo con al menos 10 caracteres.')
      return
    }
    onSubmit(reason.trim())
    close()
  }

  return (
    <Modal open={open} onClose={close} small labelledBy="reportTitle">
      <form className="p-6" onSubmit={handleSubmit} noValidate>
        <h2 id="reportTitle" className="text-xl font-bold">
          Reportar publicación
        </h2>
        <p className="mt-2 text-gris">El administrador revisará el inmueble y podrá retirarlo.</p>
        <label htmlFor="reportReason" className="etiqueta mt-5">
          Motivo
        </label>
        <textarea
          id="reportReason"
          className="campo"
          maxLength={300}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setError('')
          }}
          placeholder="Ej: el precio no corresponde o las fotos no son del inmueble"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby="reportReason-error"
        />
        <p id="reportReason-error" className="error-campo">
          {error}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn btn-secundario" onClick={close}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-peligro">
            Enviar reporte
          </button>
        </div>
      </form>
    </Modal>
  )
}
