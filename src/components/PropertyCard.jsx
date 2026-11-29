import { Link } from 'react-router-dom'
import { formatMoney, handleImageError, imageOf, imagesOf } from '../utils/format'
import Icon from './Icon'
import PropertySpecs from './PropertySpecs'

/**
 * Tarjeta de inmueble. Se usa en Explorar, Favoritos, Mis publicaciones
 * y en la vista previa de Publicar.
 *
 * Props:
 * - property: datos del inmueble
 * - preview: true en la vista previa (sin botones)
 * - showFavorite / isFavorite / onToggleFavorite: corazón del comprador
 * - isOwner / onDelete: botones Editar y Eliminar del vendedor
 * - onOpen: abre la ventana de detalle
 */
export default function PropertyCard({
  property,
  preview = false,
  showFavorite = false,
  isFavorite = false,
  onToggleFavorite,
  isOwner = false,
  onDelete,
  onOpen,
}) {
  const price = Number(property.price) > 0 ? formatMoney(property.price) : '$ —'
  const title = property.title || 'Título del inmueble'
  const photoCount = imagesOf(property).length
  const open = preview ? undefined : () => onOpen(property.id)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-linea bg-white transition-colors hover:border-tinta">
      <div className="relative aspect-[4/3] overflow-hidden bg-piedra">
        <img
          src={imageOf(property)}
          alt=""
          loading="lazy"
          onClick={open}
          onError={handleImageError}
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            preview ? '' : 'cursor-pointer'
          }`}
        />

        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">
          {property.category || 'Inmueble'}
        </span>

        {photoCount > 1 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
            {photoCount} fotos
          </span>
        )}

        {showFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(property.id)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 hover:bg-white ${
              isFavorite ? 'text-alerta' : 'text-tinta'
            }`}
          >
            <Icon name="heart" className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="precio text-2xl">{price}</p>

        <h3 className="mt-2 text-lg font-semibold leading-snug">
          {preview ? (
            title
          ) : (
            <button type="button" onClick={open} className="text-left underline-offset-4 hover:underline">
              {title}
            </button>
          )}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-gris">
          <Icon name="pin" className="h-4 w-4 shrink-0" />
          <span className="truncate">{property.location || 'Ubicación'}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-linea pt-4 text-sm text-gris">
            <PropertySpecs property={property} />
          </div>

          {isOwner && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link to={`/publicar/${property.id}`} className="btn btn-secundario btn-sm">
                <Icon name="edit" /> Editar
              </Link>
              <button type="button" className="btn btn-borrar btn-sm" onClick={() => onDelete(property.id)}>
                <Icon name="trash" /> Eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
