import { useState } from 'react'
import Icon from './Icon'

/** Campo de contraseña con botón de ojo para mostrarla u ocultarla */
export default function PasswordInput({ id, value, onChange, error, autoComplete, placeholder }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className="campo campo-con-boton"
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={`${id}-error`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-gris hover:bg-piedra hover:text-tinta"
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} className="h-5 w-5" />
      </button>
    </div>
  )
}
