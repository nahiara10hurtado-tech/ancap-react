import { formatNumber } from '../utils/format'
import Icon from './Icon'

/** Habitaciones, baños y área de un inmueble */
export default function PropertySpecs({ property }) {
  const rooms = Number(property.rooms) || 0
  const baths = Number(property.baths) || 0
  const area = Number(property.area) || 0

  return (
    <>
      {rooms > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <Icon name="bed" /> {rooms} {rooms === 1 ? 'habitación' : 'habitaciones'}
        </span>
      )}
      {baths > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <Icon name="bath" /> {baths} {baths === 1 ? 'baño' : 'baños'}
        </span>
      )}
      <span className="inline-flex items-center gap-1.5">
        <Icon name="area" /> {area > 0 ? formatNumber(area) : '—'} m²
      </span>
    </>
  )
}
