/**
 * Funciones de formato y validación que usan varias pantallas.
 * No dependen de React, por eso se pueden probar por separado.
 */

/** Tipos de inmueble que maneja la plataforma */
export const CATEGORIES = ['Casa', 'Apartamento', 'Lote', 'Local', 'Finca', 'Oficina']

/** Foto de referencia por tipo, cuando el vendedor no sube una propia */
export const CATEGORY_IMAGES = {
  Casa: 'img/categorias/casa.jpg',
  Apartamento: 'img/categorias/apartamento.jpg',
  Lote: 'img/categorias/lote.jpg',
  Local: 'img/categorias/local.jpg',
  Finca: 'img/categorias/finca.jpg',
  Oficina: 'img/categorias/oficina.jpg',
}

/** Imagen de respaldo que no depende de internet */
export const FALLBACK_IMAGE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
      '<rect width="800" height="600" fill="#F1F2EF"/>' +
      '<g fill="none" stroke="#C9CCC5" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M310 290 400 220 490 290 V390 H310 Z"/><path d="M375 390 V335 H425 V390"/></g>' +
      '<text x="400" y="450" font-family="sans-serif" font-size="24" fill="#9A9E98" text-anchor="middle">Sin foto</text>' +
      '</svg>',
  )

/** Quita tildes y pasa a minúsculas: "Popayán" -> "popayan" */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/** Valida la forma nombre@dominio.com */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

/** Valida un celular colombiano de 10 dígitos que empieza por 3 */
export function isValidPhone(phone) {
  return /^3\d{9}$/.test(phone)
}

/** 350000000 -> "$ 350.000.000" */
export function formatMoney(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

/** 25000 -> "25.000" */
export function formatNumber(value) {
  return new Intl.NumberFormat('es-CO').format(Number(value) || 0)
}

/** Fecha ISO -> "29 de noviembre de 2026" */
export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/** Tiempo relativo para mensajes y notificaciones */
export function timeAgo(iso) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  if (seconds < 60) return 'Hace un momento'
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`
  if (seconds < 172800) return 'Ayer'
  return formatDate(iso)
}

/** Ciudad del inmueble (los inmuebles antiguos solo tenían "location") */
export function cityOf(property) {
  return String(property.city || String(property.location || '').split(',')[0]).trim()
}

/** Foto principal del inmueble */
export function imageOf(property) {
  return property.image || CATEGORY_IMAGES[property.category] || FALLBACK_IMAGE
}

/** Todas las fotos del inmueble (principal + galería, sin repetir) */
export function imagesOf(property) {
  const list = [imageOf(property)]
  const gallery = Array.isArray(property.images) ? property.images : []
  gallery.forEach((src) => {
    if (src && !list.includes(src)) list.push(src)
  })
  return list
}

/** Si una imagen no carga, se reemplaza por la de respaldo */
export function handleImageError(event) {
  event.currentTarget.onerror = null
  event.currentTarget.src = FALLBACK_IMAGE
}
