/**
 * Servicio de inmuebles: listar, buscar, crear, editar y eliminar.
 */
import { buildSampleProperties } from '../data/sampleProperties'
import { read, readList, write } from './storage'

const PROPERTIES_KEY = 'ancap_properties'

export function getProperties() {
  return readList(PROPERTIES_KEY)
}

export function saveProperties(properties) {
  write(PROPERTIES_KEY, properties)
}

export function getProperty(id) {
  return getProperties().find((property) => String(property.id) === String(id)) || null
}

/** Crea el inmueble si es nuevo o lo reemplaza si ya existe */
export function saveProperty(property) {
  const properties = getProperties()
  const index = properties.findIndex((item) => String(item.id) === String(property.id))

  if (index >= 0) {
    properties[index] = property
  } else {
    properties.push(property)
  }

  saveProperties(properties)
}

export function deleteProperty(id) {
  saveProperties(getProperties().filter((property) => String(property.id) !== String(id)))
}

/** Inmuebles publicados por un vendedor */
export function getPropertiesBySeller(email) {
  return getProperties().filter((property) => property.sellerEmail === email)
}

/** Carga los inmuebles de ejemplo solo la primera vez */
export function seedProperties() {
  if (!Array.isArray(read(PROPERTIES_KEY, null))) {
    saveProperties(buildSampleProperties())
  }
}
