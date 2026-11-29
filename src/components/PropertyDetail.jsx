import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate, formatMoney, handleImageError, imagesOf } from '../utils/format'
import Icon from './Icon'
import PropertySpecs from './PropertySpecs'

/**
 * Contenido de la ventana de detalle de un inmueble:
 * galería de fotos, datos, descripción y contacto con el vendedor.
 * El dueño del inmueble ve los botones Editar y Eliminar.
 */
export default function PropertyDetail({ property, isOwner, onClose, onDelete, onReport }) {
  const [photoIndex, setPhotoIndex] = useState(0)
  const photos = imagesOf(property)
  const phone = String(property.sellerPhone || '').replace(/\D/g, '')
  const published = formatDate(property.createdAt)
  const whatsappText = encodeURIComponent(`Hola, me interesa el inmueble "${property.title}" que publicaste en AnCap.`)
  const mailSubject = encodeURIComponent(`Interés en: ${property.title}`)

  return (
    <div className="grid md:grid-cols-2">
      {/* GALERÍA */}
      <div className="flex flex-col bg-piedra">
        <div className="relative aspect-[4/3] flex-1 md:aspect-auto md:min-h-[440px]">
          <img
            src={photos[photoIndex]}
            alt={property.title}
            onError={handleImageError}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {photos.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
              {photoIndex + 1} / {photos.length}
            </span>
          )}
        </div>

        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3" role="group" aria-label="Fotos del inmueble">
            {photos.map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`Ver foto ${index + 1}`}
                onClick={() => setPhotoIndex(index)}
                className={`miniatura h-16 w-20 shrink-0 overflow-hidden rounded-lg ${index === photoIndex ? 'activa' : ''}`}
              >
                <img src={src} alt="" onError={handleImageError} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* DATOS */}
      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <span className="rounded-full bg-piedra px-3 py-1 text-xs font-semibold">{property.category || 'Inmueble'}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            autoFocus
            className="-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-lg hover:bg-piedra"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <p className="precio mt-4 text-3xl sm:text-4xl">{formatMoney(property.price)}</p>
        <h2 id="detailTitle" className="mt-3 text-2xl font-bold leading-tight">
          {property.title}
        </h2>
        <p className="mt-2 flex items-center gap-1.5 text-gris">
          <Icon name="pin" className="h-4 w-4 shrink-0" /> {property.location}
        </p>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-y border-linea py-4 text-sm">
          <PropertySpecs property={property} />
        </div>

        <p className="mt-5 whitespace-pre-line leading-relaxed">{property.description}</p>
        {published && <p className="mt-4 text-sm text-gris">Publicado el {published}</p>}

        {isOwner ? (
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Link to={`/publicar/${property.id}`} className="btn btn-secundario">
              <Icon name="edit" /> Editar
            </Link>
            <button type="button" className="btn btn-borrar" onClick={() => onDelete(property.id)}>
              <Icon name="trash" /> Eliminar
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 rounded-xl bg-piedra p-4">
              <p className="text-sm text-gris">Publicado por</p>
              <p className="font-semibold">{property.sellerName || 'Vendedor'}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/mensajes?inmueble=${property.id}`} className="btn btn-primario">
                  <Icon name="chat" /> Enviar mensaje
                </Link>
                {phone && (
                  <a
                    href={`https://wa.me/57${phone}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secundario"
                  >
                    <Icon name="phone" /> WhatsApp
                  </a>
                )}
                {property.sellerEmail && (
                  <a href={`mailto:${property.sellerEmail}?subject=${mailSubject}`} className="btn btn-secundario">
                    <Icon name="mail" /> Enviar correo
                  </a>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onReport(property.id)}
              className="mt-3 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-alerta hover:underline"
            >
              <Icon name="flag" /> Reportar publicación
            </button>
          </>
        )}
      </div>
    </div>
  )
}
