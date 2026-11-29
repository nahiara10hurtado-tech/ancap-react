import { Link } from 'react-router-dom'
import Brand from '../components/Brand'

/** Ruta que no existe */
export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-piedra px-4 text-center">
      <div>
        <Brand />
        <h1 className="display mt-10 text-5xl">Página no encontrada</h1>
        <p className="mt-4 text-gris">La dirección que buscas no existe o cambió.</p>
        <Link to="/inicio" className="btn btn-primario mt-8">
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
