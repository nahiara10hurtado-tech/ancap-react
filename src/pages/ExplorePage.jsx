import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import OptionGroup from '../components/OptionGroup'
import PropertyCard from '../components/PropertyCard'
import PropertyDetail from '../components/PropertyDetail'
import ReportDialog from '../components/ReportDialog'
import { useAuth } from '../hooks/useAuth'
import { useConfirm } from '../hooks/useConfirm'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { useToast } from '../hooks/useToast'
import { getFavorites, toggleFavorite } from '../services/favoriteService'
import { deleteProperty, getProperties, getProperty } from '../services/propertyService'
import { addReport } from '../services/reportService'
import { CATEGORIES, cityOf, normalize } from '../utils/format'

/** Opciones de los filtros */
const CATEGORY_OPTIONS = [{ value: '', label: 'Todos' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]
const PRICE_OPTIONS = [100, 200, 300, 500, 1000]
const ROOM_OPTIONS = [1, 2, 3, 4]
const EMPTY_FILTERS = { text: '', category: '', city: '', maxPrice: '', minRooms: '', sort: 'recientes' }

/** Textos de cada vista */
const VIEWS = {
  todas: {
    emptyTitle: 'Todavía no hay inmuebles publicados.',
    emptyText: 'Vuelve más tarde para ver nuevas publicaciones.',
  },
  mias: {
    title: 'Mis publicaciones',
    text: 'Los inmuebles que publicaste. Puedes editarlos o eliminarlos cuando quieras.',
    emptyTitle: 'Aún no has publicado inmuebles.',
    emptyText: 'Cuando publiques uno, aparecerá aquí con opciones para editarlo o eliminarlo.',
  },
  favoritos: {
    title: 'Favoritos',
    text: 'Los inmuebles que guardaste para revisar después.',
    emptyTitle: 'Todavía no tienes favoritos.',
    emptyText: 'Toca el corazón de un inmueble para guardarlo aquí.',
  },
}

/** Aplica búsqueda, filtros y orden a la lista */
function applyFilters(list, filters) {
  const search = normalize(filters.text.trim())

  return list
    .filter((p) => {
      if (filters.category && p.category !== filters.category) return false
      if (filters.city && normalize(cityOf(p)) !== filters.city) return false
      if (filters.maxPrice && Number(p.price) > Number(filters.maxPrice)) return false
      if (filters.minRooms && (Number(p.rooms) || 0) < Number(filters.minRooms)) return false
      if (search) {
        return normalize([p.title, p.category, p.location, p.city, p.description].join(' ')).includes(search)
      }
      return true
    })
    .sort((a, b) => {
      if (filters.sort === 'precio-asc') return a.price - b.price
      if (filters.sort === 'precio-desc') return b.price - a.price
      if (filters.sort === 'area-desc') return b.area - a.area
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    })
}

/**
 * Pantallas 4, 5 y 6 · Explorar, Favoritos (comprador) y Mis publicaciones (vendedor).
 * view: 'todas' | 'favoritos' | 'mias'
 */
export default function ExplorePage({ view = 'todas' }) {
  const { session } = useAuth()
  const { showToast } = useToast()
  const confirm = useConfirm()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [reportId, setReportId] = useState(null)
  const version = useStoreVersion()

  const isSeller = session.type === 'Vendedor'
  const texts = VIEWS[view]

  // Inmuebles de la vista (antes de filtrar). Se recalculan si cambian los datos.
  const { baseList, favorites } = useMemo(() => {
    const all = getProperties()
    const favs = getFavorites(session.email)
    let list = all
    if (view === 'mias') list = all.filter((p) => p.sellerEmail === session.email)
    if (view === 'favoritos') list = all.filter((p) => favs.includes(String(p.id)))
    return { baseList: list, favorites: favs, version }
  }, [view, session.email, version])

  // Ciudades disponibles para el filtro
  const cities = useMemo(() => {
    const map = {}
    baseList.forEach((p) => {
      const city = cityOf(p)
      if (city) map[normalize(city)] = city
    })
    return Object.entries(map).sort((a, b) => a[1].localeCompare(b[1], 'es'))
  }, [baseList])

  const results = applyFilters(baseList, filters)
  const hasFilters = Boolean(filters.text.trim() || filters.category || filters.city || filters.maxPrice || filters.minRooms)
  const word = (n) => (n === 1 ? 'inmueble' : 'inmuebles')

  // Inmueble abierto en la ventana de detalle (?ver=ID)
  const detailId = searchParams.get('ver')
  const detail = detailId ? getProperty(detailId) : null

  const setFilter = (name) => (value) => setFilters((current) => ({ ...current, [name]: value }))
  const onSelect = (name) => (event) => setFilter(name)(event.target.value)

  const openDetail = (id) => setSearchParams({ ver: String(id) })
  const closeDetail = () => setSearchParams({}, { replace: true })

  const handleFavorite = (id) => {
    const saved = toggleFavorite(session.email, id)
    showToast(saved ? 'Guardado en favoritos' : 'Quitado de favoritos')
  }

  const handleDelete = async (id) => {
    const property = getProperty(id)
    if (!property) return
    const ok = await confirm({
      title: '¿Eliminar esta publicación?',
      text: `“${property.title}” dejará de verse en AnCap. Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      danger: true,
    })
    if (!ok) return
    deleteProperty(id)
    closeDetail()
    showToast('Publicación eliminada')
  }

  const handleReport = (reason) => {
    addReport(session, reportId, reason)
    showToast('Gracias. El administrador revisará la publicación.')
  }

  return (
    <main>
      {view === 'todas' ? (
        /* PORTADA CON BUSCADOR */
        <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pt-14">
          <div className="min-w-0">
            <h1 className="display text-4xl break-words sm:text-6xl xl:text-7xl">Busca tu hogar ideal</h1>
            <p className="mt-6 max-w-lg text-lg text-gris">
              Casas, apartamentos, lotes y locales publicados directamente por sus dueños en Popayán, Cali y sus alrededores.
            </p>
            <form
              role="search"
              className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-linea bg-white p-2 focus-within:border-tinta"
              onSubmit={(event) => {
                event.preventDefault()
                document.getElementById('propiedades')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <label htmlFor="search" className="sr-only">
                Buscar inmuebles
              </label>
              <span className="pl-2 text-gris">
                <Icon name="search" className="h-5 w-5" />
              </span>
              <input
                id="search"
                type="search"
                autoComplete="off"
                placeholder="Ciudad, barrio o tipo de inmueble"
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base outline-none placeholder:text-gris/70"
                value={filters.text}
                onChange={onSelect('text')}
              />
              <button type="submit" className="btn btn-primario">
                Buscar
              </button>
            </form>
          </div>
          <div className="relative hidden h-[460px] overflow-hidden rounded-3xl bg-piedra lg:block">
            <img src="img/portada/inicio.jpg" alt="Casa moderna con piscina" className="h-full w-full object-cover" />
          </div>
        </section>
      ) : (
        /* ENCABEZADO DE FAVORITOS O MIS PUBLICACIONES */
        <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="display text-4xl sm:text-5xl">{texts.title}</h1>
              <p className="mt-4 max-w-xl text-lg text-gris">{texts.text}</p>
            </div>
            {view === 'mias' && (
              <Link to="/publicar" className="btn btn-primario">
                <Icon name="plus" /> Publicar inmueble
              </Link>
            )}
          </div>
        </section>
      )}

      <section id="propiedades" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        {/* FILTROS */}
        <div className="border-t border-linea pt-8">
          <OptionGroup
            name="category"
            label="Tipo de inmueble"
            options={CATEGORY_OPTIONS}
            value={filters.category}
            onChange={setFilter('category')}
          />

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div>
              <label htmlFor="cityFilter" className="etiqueta">Ciudad</label>
              <select id="cityFilter" className="campo" value={filters.city} onChange={onSelect('city')}>
                <option value="">Todas</option>
                {cities.map(([key, name]) => (
                  <option key={key} value={key}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="priceFilter" className="etiqueta">Precio máximo</label>
              <select id="priceFilter" className="campo" value={filters.maxPrice} onChange={onSelect('maxPrice')}>
                <option value="">Cualquiera</option>
                {PRICE_OPTIONS.map((millions) => (
                  <option key={millions} value={millions * 1000000}>
                    Hasta $ {millions.toLocaleString('es-CO')} millones
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="roomsFilter" className="etiqueta">Habitaciones</label>
              <select id="roomsFilter" className="campo" value={filters.minRooms} onChange={onSelect('minRooms')}>
                <option value="">Cualquiera</option>
                {ROOM_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n} o más</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sortSelect" className="etiqueta">Ordenar por</label>
              <select id="sortSelect" className="campo" value={filters.sort} onChange={onSelect('sort')}>
                <option value="recientes">Más recientes</option>
                <option value="precio-asc">Menor precio</option>
                <option value="precio-desc">Mayor precio</option>
                <option value="area-desc">Mayor área</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold" aria-live="polite">
              {hasFilters
                ? `${results.length} de ${baseList.length} ${word(baseList.length)}`
                : `${baseList.length} ${word(baseList.length)}`}
            </p>
            {hasFilters && (
              <button type="button" className="btn btn-texto btn-sm" onClick={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })}>
                Quitar filtros
              </button>
            )}
          </div>
        </div>

        {/* TARJETAS */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {baseList.length === 0 ? (
            <EmptyState
              title={texts.emptyTitle}
              text={texts.emptyText}
              action={
                view === 'mias' ? (
                  <Link to="/publicar" className="btn btn-primario">Publicar mi primer inmueble</Link>
                ) : view === 'favoritos' ? (
                  <Link to="/inicio" className="btn btn-primario">Explorar inmuebles</Link>
                ) : null
              }
            />
          ) : results.length === 0 ? (
            <EmptyState
              title="Ningún inmueble coincide con tu búsqueda."
              text="Prueba con otra ciudad o quita algunos filtros."
              action={
                <button type="button" className="btn btn-secundario" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Quitar filtros
                </button>
              }
            />
          ) : (
            results.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onOpen={openDetail}
                showFavorite={!isSeller}
                isFavorite={favorites.includes(String(property.id))}
                onToggleFavorite={handleFavorite}
                isOwner={isSeller && property.sellerEmail === session.email}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </section>

      {/* VENTANA DE DETALLE */}
      <Modal open={Boolean(detail)} onClose={closeDetail} labelledBy="detailTitle">
        {detail && (
          <PropertyDetail
            key={detail.id}
            property={detail}
            isOwner={isSeller && detail.sellerEmail === session.email}
            onClose={closeDetail}
            onDelete={handleDelete}
            onReport={setReportId}
          />
        )}
      </Modal>

      <ReportDialog open={Boolean(reportId)} onClose={() => setReportId(null)} onSubmit={handleReport} />
    </main>
  )
}
