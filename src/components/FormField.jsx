/**
 * Campo de formulario con etiqueta, ayuda y mensaje de error.
 * El input se pasa como hijo; el componente agrega la etiqueta
 * y el texto de error con su id para accesibilidad.
 */
export default function FormField({ id, label, optional, help, error, extra, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="etiqueta">
          {label} {optional && <span className="opcional">(opcional)</span>}
        </label>
        {extra}
      </div>
      {children}
      {help && <p className="ayuda">{help}</p>}
      <p id={`${id}-error`} className="error-campo">
        {error}
      </p>
    </div>
  )
}

