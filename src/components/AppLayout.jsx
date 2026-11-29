import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'

/** Estructura de las pantallas con sesión: barra, contenido y pie */
export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
