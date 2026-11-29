/**
 * Contextos globales de la aplicación.
 * Se crean aquí y cada uno tiene su proveedor en un archivo aparte.
 */
import { createContext } from 'react'

/** Sesión del usuario: { session, login, logout, updateSession } */
export const AuthContext = createContext(null)

/** Avisos flotantes: { showToast } */
export const ToastContext = createContext(null)

/** Ventana de confirmación: { confirm } */
export const ConfirmContext = createContext(null)
