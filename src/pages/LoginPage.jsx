import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import OptionGroup from '../components/OptionGroup'
import PasswordInput from '../components/PasswordInput'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'
import { useToast } from '../hooks/useToast'
import { authenticate } from '../services/userService'
import { isValidEmail } from '../utils/format'
import { errorProps } from '../utils/a11y'

const USER_TYPES = [
  { value: 'Comprador', label: 'Comprador' },
  { value: 'Vendedor', label: 'Vendedor' },
]

/** Pantalla 1 · Inicio de sesión */
export default function LoginPage() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const { values, setField, errors, handleChange, showErrors } = useForm({
    type: 'Comprador',
    email: '',
    password: '',
  })
  const [formError, setFormError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormError('')

    const email = values.email.trim().toLowerCase()

    // 1. Validar los campos
    const newErrors = {}
    if (email === '') newErrors.email = 'Escribe tu correo electrónico.'
    else if (!isValidEmail(email)) newErrors.email = 'Revisa el correo: debe tener la forma nombre@dominio.com.'
    if (values.password === '') newErrors.password = 'Escribe tu contraseña.'
    if (!showErrors(newErrors)) return

    // 2. Buscar la cuenta
    const user = authenticate(email, values.password)
    if (!user) {
      setFormError('El correo o la contraseña no coinciden. Revisa los datos e inténtalo de nuevo.')
      return
    }
    if (user.blocked) {
      setFormError('Esta cuenta fue bloqueada por el administrador. Escribe a soporte@ancap.com.co para más información.')
      return
    }
    if (user.type !== values.type) {
      setFormError(`Esta cuenta es de tipo ${user.type}. Selecciona “${user.type}” arriba para entrar.`)
      return
    }

    // 3. Abrir la sesión
    login(user)
    showToast(`Hola, ${user.name}. Qué bueno verte de nuevo.`)
    navigate('/inicio')
  }

  return (
    <AuthLayout
      image="img/portada/login.jpg"
      title="Casas, apartamentos y lotes en el suroccidente colombiano."
      text="Compra directamente a quien vende, o publica tu inmueble en pocos minutos."
    >
      <Brand size="lg" />

      <h1 className="mt-12 text-3xl font-bold tracking-tight">Inicia sesión</h1>
      <p className="mt-2 text-gris">Entra con el correo y la contraseña de tu cuenta.</p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend className="etiqueta">Entrar como</legend>
          <OptionGroup
            name="type"
            variant="segmentos"
            label="Tipo de usuario"
            options={USER_TYPES}
            value={values.type}
            onChange={(value) => setField('type', value)}
          />
        </fieldset>

        <FormField id="email" label="Correo electrónico" error={errors.email}>
          <input
            {...errorProps('email', errors.email)}
            type="email"
            className="campo"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            value={values.email}
            onChange={handleChange('email')}
          />
        </FormField>

        <FormField
          id="password"
          label="Contraseña"
          error={errors.password}
          extra={
            <Link to="/recuperar" className="text-sm font-semibold text-verde underline-offset-4 hover:underline">
              ¿La olvidaste?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            value={values.password}
            onChange={handleChange('password')}
            error={errors.password}
            autoComplete="current-password"
          />
        </FormField>

        {formError && (
          <p role="alert" className="rounded-lg bg-alerta-suave px-4 py-3 text-sm text-alerta">
            {formError}
          </p>
        )}

        <button type="submit" className="btn btn-primario w-full">
          Iniciar sesión
        </button>
      </form>

      <p className="mt-8 text-sm text-gris">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-tinta underline underline-offset-4">
          Crea una aquí
        </Link>
      </p>
      <p className="mt-3 text-sm text-gris">
        <Link to="/admin" className="underline underline-offset-4 hover:text-tinta">
          Acceso de administrador
        </Link>
      </p>
    </AuthLayout>
  )
}
