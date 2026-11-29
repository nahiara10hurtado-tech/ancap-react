import { Link } from 'react-router-dom'

/**
 * Logo de AnCap con el nombre.
 * size: 'md' (barra de navegación) | 'lg' (pantallas de acceso)
 */
export default function Brand({ to = '/', size = 'md', label = 'AnCap Inmobiliaria, ir al inicio' }) {
  const isLarge = size === 'lg'

  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label={label}>
      <img src="img/logo.svg" alt="" className={`${isLarge ? 'h-11 w-11' : 'h-10 w-10'} shrink-0 rounded-xl`} />
      <span className="leading-none">
        <span className={`display block ${isLarge ? 'text-2xl' : 'text-xl'}`}>AnCap</span>
        <span className="mt-0.5 block text-xs text-gris">Inmobiliaria</span>
      </span>
    </Link>
  )
}
