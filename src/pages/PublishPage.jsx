import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FormField from '../components/FormField'
import Icon from '../components/Icon'
import OptionGroup from '../components/OptionGroup'
import PropertyCard from '../components/PropertyCard'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'
import { useToast } from '../hooks/useToast'
import { getProperties, getProperty, saveProperty } from '../services/propertyService'
import { CATEGORIES, cityOf, formatMoney } from '../utils/format'
import { resizeImage } from '../utils/image'

/** Identificador para un inmueble nuevo (marca de tiempo) */
const newId = () => Date.now()
import { errorProps } from '../utils/a11y'

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }))
const TITLE_MAX = 80
const DESCRIPTION_MAX = 500

/** Valores del formulario a partir de un inmueble existente (al editar) */
function toFormValues(property) {
  if (!property) {
    return { category: 'Casa', title: '', price: '', area: '', rooms: '1', baths: '1', city: '', neighborhood: '', description: '', image: '' }
  }
  const city = cityOf(property)
  let neighborhood = property.neighborhood || ''
  // Inmuebles antiguos: "Barrio, Ciudad" estaba todo en location
  if (!neighborhood && property.location && property.location !== city) {
    neighborhood = property.location.split(',').map((s) => s.trim()).filter((part) => part !== city).join(', ')
  }
  return {
    category: property.category || 'Casa',
    title: property.title || '',
    price: String(property.price || ''),
    area: String(property.area || ''),
    rooms: String(property.rooms ?? 0),
    baths: String(property.baths ?? 0),
    city,
    neighborhood,
    description: property.description || '',
    // Solo los enlaces de internet van al campo de texto
    image: /^https?:\/\//i.test(property.image || '') ? property.image : '',
  }
}

/** Convierte el formulario en los datos del inmueble */
function readForm(values, uploadedImage) {
  const isLot = values.category === 'Lote'
  const city = values.city.trim()
  const neighborhood = values.neighborhood.trim()
  return {
    category: values.category,
    title: values.title.trim(),
    price: Number(values.price),
    area: Number(values.area),
    rooms: isLot ? 0 : Number(values.rooms || 0),
    baths: isLot ? 0 : Number(values.baths || 0),
    city,
    neighborhood,
    location: neighborhood && city ? `${neighborhood}, ${city}` : city || neighborhood,
    description: values.description.trim(),
    image: uploadedImage || values.image.trim(),
  }
}

/** Reglas de validación del inmueble */
function validate(data, uploadedImage) {
  const errors = {}
  if (data.title.length < 5) errors.title = 'Escribe un título de al menos 5 caracteres.'
  if (!Number.isFinite(data.price) || data.price < 1000000) errors.price = 'Escribe un precio de al menos $ 1.000.000, sin puntos.'
  else if (!Number.isInteger(data.price)) errors.price = 'Escribe el precio sin decimales.'
  if (!Number.isFinite(data.area) || data.area <= 0) errors.area = 'Escribe el área en metros cuadrados. Debe ser mayor que cero.'
  if (data.category !== 'Lote') {
    if (!Number.isInteger(data.rooms) || data.rooms < 0 || data.rooms > 50) errors.rooms = 'Escribe un número entero entre 0 y 50.'
    if (!Number.isInteger(data.baths) || data.baths < 0 || data.baths > 50) errors.baths = 'Escribe un número entero entre 0 y 50.'
  }
  if (data.city === '') errors.city = 'Escribe la ciudad o el municipio.'
  if (data.description.length < 20) errors.description = 'Describe el inmueble con al menos 20 caracteres.'
  if (!uploadedImage && data.image && !/^https?:\/\/\S+$/i.test(data.image)) errors.image = 'Pega un enlace completo que empiece por https://'
  return errors
}

/** Pantallas 7 y 8 · Publicar inmueble y Editar publicación (solo vendedores) */
export default function PublishPage() {
  const { id } = useParams()
  const { session } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Si viene un id, se edita ese inmueble (debe ser del vendedor)
  const editing = useMemo(() => (id ? getProperty(id) : null), [id])
  const notMine = Boolean(id) && (!editing || editing.sellerEmail !== session.email)

  const { values, setField, errors, handleChange, showErrors } = useForm(toFormValues(editing))
  const [uploadedImage, setUploadedImage] = useState(
    editing && editing.image && !/^https?:\/\//i.test(editing.image) ? editing.image : '',
  )
  const [fileName, setFileName] = useState('')

  useEffect(() => {
    if (notMine) {
      showToast('No encontramos esa publicación entre las tuyas.', 'error')
      navigate('/mis-publicaciones', { replace: true })
    }
  }, [notMine, navigate, showToast])

  // Ciudades ya usadas, para sugerirlas mientras escribe
  const citySuggestions = useMemo(
    () => [...new Set(getProperties().map(cityOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')),
    [],
  )

  const data = readForm(values, uploadedImage)
  const isLot = values.category === 'Lote'

  const handleFile = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showErrors({ image: 'El archivo debe ser una imagen (JPG o PNG).' })
      return
    }
    try {
      setUploadedImage(await resizeImage(file))
      setFileName(file.name)
      setField('image', '')
    } catch {
      showErrors({ image: 'No pudimos leer esa imagen. Prueba con otra.' })
    }
  }

  const removeImage = () => {
    setUploadedImage('')
    setFileName('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!showErrors(validate(data, uploadedImage))) return

    const property = {
      ...(editing || {}),
      ...data,
      id: editing ? editing.id : newId(),
      sellerEmail: session.email,
      sellerName: `${session.name} ${session.last || ''}`.trim(),
      sellerPhone: session.phone || '',
      createdAt: editing ? editing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Si cambió la foto principal, la galería anterior ya no aplica
    if (editing && editing.image !== property.image) property.images = []

    try {
      saveProperty(property)
    } catch {
      showErrors({ image: 'La foto es demasiado pesada para guardarla. Prueba con otra más liviana.' })
      return
    }

    showToast(editing ? 'Cambios guardados' : 'Inmueble publicado')
    navigate('/mis-publicaciones')
  }

  if (notMine) return null

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:pt-12">
      <Link to="/mis-publicaciones" className="inline-flex items-center gap-1 text-sm font-semibold text-gris hover:text-tinta">
        <Icon name="back" /> Mis publicaciones
      </Link>

      <h1 className="display mt-4 text-4xl sm:text-5xl">{editing ? 'Editar publicación' : 'Publicar inmueble'}</h1>
      <p className="mt-4 max-w-xl text-lg text-gris">Los compradores verán tu inmueble tal como aparece en la vista previa.</p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* FORMULARIO */}
        <form className="max-w-2xl space-y-7" onSubmit={handleSubmit} noValidate>
          <fieldset>
            <legend className="etiqueta">Tipo de inmueble</legend>
            <OptionGroup name="category" label="Tipo de inmueble" options={CATEGORY_OPTIONS} value={values.category} onChange={(value) => setField('category', value)} />
          </fieldset>

          <FormField
            id="title"
            label="Título del anuncio"
            error={errors.title}
            extra={<span className="text-xs text-gris">{values.title.length}/{TITLE_MAX}</span>}
          >
            <input {...errorProps('title', errors.title)} maxLength={TITLE_MAX} className="campo" placeholder="Ej: Casa con patio en el barrio Modelo" value={values.title} onChange={handleChange('title')} />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="price"
              label="Precio en pesos"
              help={data.price > 0 ? `Se mostrará como ${formatMoney(data.price)}` : 'Escríbelo sin puntos ni comas.'}
              error={errors.price}
            >
              <input {...errorProps('price', errors.price)} type="number" min="0" step="1" inputMode="numeric" className="campo" placeholder="350000000" value={values.price} onChange={handleChange('price')} />
            </FormField>
            <FormField id="area" label="Área en m²" error={errors.area}>
              <input {...errorProps('area', errors.area)} type="number" min="0" step="1" inputMode="numeric" className="campo" placeholder="120" value={values.area} onChange={handleChange('area')} />
            </FormField>
          </div>

          {/* Los lotes no tienen habitaciones ni baños */}
          {!isLot && (
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="rooms" label="Habitaciones" error={errors.rooms}>
                <input {...errorProps('rooms', errors.rooms)} type="number" min="0" max="50" step="1" className="campo" value={values.rooms} onChange={handleChange('rooms')} />
              </FormField>
              <FormField id="baths" label="Baños" error={errors.baths}>
                <input {...errorProps('baths', errors.baths)} type="number" min="0" max="50" step="1" className="campo" value={values.baths} onChange={handleChange('baths')} />
              </FormField>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="city" label="Ciudad o municipio" error={errors.city}>
              <input {...errorProps('city', errors.city)} list="cityList" className="campo" placeholder="Popayán" value={values.city} onChange={handleChange('city')} />
              <datalist id="cityList">
                {citySuggestions.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </FormField>
            <FormField id="neighborhood" label="Barrio o sector" optional>
              <input id="neighborhood" className="campo" placeholder="Centro histórico" value={values.neighborhood} onChange={handleChange('neighborhood')} />
            </FormField>
          </div>

          <FormField
            id="description"
            label="Descripción"
            error={errors.description}
            extra={<span className="text-xs text-gris">{values.description.length}/{DESCRIPTION_MAX}</span>}
          >
            <textarea
              {...errorProps('description', errors.description)}
              maxLength={DESCRIPTION_MAX}
              className="campo"
              placeholder="Cuenta qué tiene de especial: estado, acabados, parqueadero, cercanía a colegios o transporte…"
              value={values.description}
              onChange={handleChange('description')}
            />
          </FormField>

          {/* FOTO: subir desde el equipo o pegar un enlace */}
          <div>
            <p className="etiqueta">
              Foto del inmueble <span className="opcional">(opcional)</span>
            </p>
            <label htmlFor="imageFile" className="subir-foto">
              <input id="imageFile" type="file" accept="image/*" className="sr-only" onChange={handleFile} />
              <Icon name="image" className="h-6 w-6 shrink-0 text-verde" />
              <span>
                <span className="block font-semibold">
                  {uploadedImage ? (fileName ? `Foto cargada: ${fileName}` : 'Foto actual cargada') : 'Subir foto desde tu equipo'}
                </span>
                <span className="block text-sm text-gris">JPG o PNG. La ajustamos al tamaño ideal.</span>
              </span>
            </label>
            {uploadedImage && (
              <button type="button" className="btn btn-texto btn-sm mt-2" onClick={removeImage}>
                Quitar foto
              </button>
            )}

            <label htmlFor="image" className="etiqueta mt-4">
              O pega el enlace de una foto
            </label>
            <input
              {...errorProps('image', errors.image)}
              type="url"
              className="campo"
              placeholder="https://ejemplo.com/foto.jpg"
              value={values.image}
              onChange={(event) => {
                // Si escribe un enlace, se usa el enlace en vez de la foto subida
                if (event.target.value.trim()) removeImage()
                setField('image', event.target.value)
              }}
            />
            <p className="ayuda">Si no agregas foto, mostraremos una imagen de referencia según el tipo de inmueble.</p>
            <p id="image-error" className="error-campo">
              {errors.image}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-linea pt-7 sm:flex-row">
            <Link to="/mis-publicaciones" className="btn btn-secundario">
              Cancelar
            </Link>
            <button type="submit" className="btn btn-primario sm:min-w-[220px]">
              {editing ? 'Guardar cambios' : 'Publicar inmueble'}
            </button>
          </div>
        </form>

        {/* VISTA PREVIA EN VIVO */}
        <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Vista previa">
          <p className="etiqueta text-gris">Vista previa</p>
          <PropertyCard property={{ ...data, id: 'preview' }} preview />
        </aside>
      </div>
    </main>
  )
}
