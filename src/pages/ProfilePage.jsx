import { Link } from 'react-router-dom'
import FormField from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'
import { useToast } from '../hooks/useToast'
import { findUserByEmail, updateUser } from '../services/userService'
import { isValidPhone } from '../utils/format'
import { errorProps } from '../utils/a11y'

/** Pantalla 11 · Mi perfil */
export default function ProfilePage() {
  const { session, updateSession } = useAuth()
  const { showToast } = useToast()
  const user = findUserByEmail(session.email) || session
  const { values, errors, handleChange, showErrors } = useForm({
    name: user.name || '',
    last: user.last || '',
    phone: user.phone || '',
  })

  const since = user.createdAt
    ? new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(new Date(user.createdAt))
    : ''

  const handleSubmit = (event) => {
    event.preventDefault()
    const name = values.name.trim()
    const last = values.last.trim()
    const phone = values.phone.replace(/\s/g, '')

    const newErrors = {}
    if (name.length < 2) newErrors.name = 'Escribe tu nombre.'
    if (last.length < 2) newErrors.last = 'Escribe tus apellidos.'
    if (phone && !isValidPhone(phone)) newErrors.phone = 'Escribe un celular de 10 dígitos que empiece por 3.'
    if (!showErrors(newErrors)) return

    // Se actualiza la cuenta y la sesión abierta
    updateUser(session.email, { name, last, phone })
    updateSession({ name, last, phone })
    showToast('Tus datos se guardaron.')
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="display text-4xl">Mi perfil</h1>
      <p className="mt-3 text-gris">Revisa y actualiza tus datos de contacto.</p>

      <div className="mt-8 flex items-center gap-4 rounded-2xl bg-piedra p-5">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-verde-suave text-xl font-bold text-verde">
          {(session.name || '?').charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="font-bold">
            {session.name} {session.last}
          </p>
          <p className="text-sm text-gris">
            {session.type}
            {since && ` · Miembro desde ${since}`}
          </p>
        </div>
      </div>

      <form className="mt-8 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
        <FormField id="name" label="Nombres" error={errors.name}>
          <input {...errorProps('name', errors.name)} className="campo" autoComplete="given-name" value={values.name} onChange={handleChange('name')} />
        </FormField>
        <FormField id="last" label="Apellidos" error={errors.last}>
          <input {...errorProps('last', errors.last)} className="campo" autoComplete="family-name" value={values.last} onChange={handleChange('last')} />
        </FormField>
        <FormField id="email" label="Correo electrónico" help="El correo es tu usuario y no se puede cambiar.">
          <input id="email" className="campo bg-piedra text-gris" value={session.email} disabled />
        </FormField>
        <FormField id="phone" label="Celular" optional error={errors.phone}>
          <input {...errorProps('phone', errors.phone)} className="campo" inputMode="numeric" autoComplete="tel" value={values.phone} onChange={handleChange('phone')} />
        </FormField>
        <FormField id="type" label="Tipo de usuario" help="El tipo de usuario no se puede cambiar.">
          <input id="type" className="campo bg-piedra text-gris" value={session.type} disabled />
        </FormField>
        <div>
          <span className="etiqueta">Contraseña</span>
          <Link to="/recuperar" className="btn btn-secundario w-full">
            Cambiar contraseña
          </Link>
        </div>
        <div className="flex justify-end gap-3 sm:col-span-2">
          <Link to="/inicio" className="btn btn-texto">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primario">
            Guardar cambios
          </button>
        </div>
      </form>
    </main>
  )
}
