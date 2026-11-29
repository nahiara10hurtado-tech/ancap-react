import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuración de Vite
// base './' permite abrir la carpeta dist desde cualquier ruta del servidor.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
})
