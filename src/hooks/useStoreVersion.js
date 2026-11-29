import { useEffect, useState } from 'react'
import { CHANGE_EVENT } from '../services/storage'

/**
 * Devuelve un número que aumenta cada vez que cambian los datos guardados.
 * Los componentes que lo usan se vuelven a dibujar con la información nueva
 * (por ejemplo, los contadores de mensajes de la barra de navegación).
 * También escucha el evento "storage" para enterarse de cambios hechos
 * en otra pestaña del navegador.
 */
export function useStoreVersion() {
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const update = () => setVersion((value) => value + 1)
    window.addEventListener(CHANGE_EVENT, update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener(CHANGE_EVENT, update)
      window.removeEventListener('storage', update)
    }
  }, [])

  return version
}
