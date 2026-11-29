/**
 * Punto de entrada de la aplicación AnCap (React + Vite).
 * Carga las tipografías, los estilos globales, los datos de ejemplo
 * y monta los proveedores de sesión, avisos y confirmaciones.
 */
import '@fontsource/archivo-black/400.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthProvider'
import { ConfirmProvider } from './context/ConfirmProvider'
import { ToastProvider } from './context/ToastProvider'
import { seedProperties } from './services/propertyService'

// Inmuebles de ejemplo (solo la primera vez)
seedProperties()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <ToastProvider>
          <ConfirmProvider>
            <App />
          </ConfirmProvider>
        </ToastProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
