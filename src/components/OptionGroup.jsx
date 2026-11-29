/**
 * Grupo de opciones tipo radio con el estilo de la guía:
 * - variant 'segmentos': selector Comprador / Vendedor
 * - variant 'fichas': tipos de inmueble
 * options: [{ value, label }]
 */
export default function OptionGroup({ name, options, value, onChange, variant = 'fichas', label }) {
  return (
    <div className={variant} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  )
}
