import { useContext } from 'react'
import { ConfirmContext } from '../context/contexts'

/** Pide confirmación antes de una acción: await confirm({...}) */
export function useConfirm() {
  return useContext(ConfirmContext).confirm
}
