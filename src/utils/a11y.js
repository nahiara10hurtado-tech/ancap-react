/**
 * Atributos de accesibilidad para un input que puede tener error.
 * Conecta el campo con su mensaje (id-error) para los lectores de pantalla.
 */
export function errorProps(id, error) {
  return {
    id,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': `${id}-error`,
  }
}
