import { useContext } from 'react'
import { ToastContext } from '../context/contexts'

/** Muestra avisos flotantes: showToast(texto, 'ok' | 'error') */
export function useToast() {
  return useContext(ToastContext)
}
