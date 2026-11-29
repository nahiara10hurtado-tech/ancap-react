import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import { useForm } from '../hooks/useForm'
import { useToast } from '../hooks/useToast'
import { findUserByEmail, updateUser } from '../services/userService'
import { isValidEmail } from '../utils/format'
import { errorProps } from '../utils/a11y'

/** Minutos de validez del código */
const CODE_MINUTES = 10

/** Código aleatorio de 6 dígitos */
const newCode = () => String(Math.floor(100000 + Math.random() * 900000))

/** Pantalla 3 · Recuperar contraseña (correo → código → nueva contraseña) */
export default function RecoverPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()
  const { values, errors, handleChange, showErrors } = useForm({ email: '', code: '', password: '', password2: '' })
  const [target, setTarget] = useState(null)
  const [code, setCode] = useState({ value: '', expires: 0 })

  /** Genera el código (en esta versión se muestra en pantalla) */
  const sendCode = () => setCode({ value: newCode(), expires: Date.now() + CODE_MINUTES * 60 * 1000 })

  // PASO 1: verificar que exista la cuenta
  const handleEmail = (event) => {
    event.preventDefault()
    const email = values.email.trim().toLowerCase()
    const newErrors = {}
    if (!isValidEmail(email)) newErrors.email = 'Escribe un correo válido.'
    else if (!findUserByEmail(email)) newErrors.email = 'No encontramos una cuenta con ese correo.'
    if (!showErrors(newErrors)) return

    setTarget(findUserByEmail(email))
    sendCode()
  }

  // PASO 2: validar el código y guardar la nueva contraseña
  const handleCode = (event) => {
    event.preventDefault()
    const newErrors = {}
    if (values.code.trim() !== code.value) newErrors.code = 'El código no coincide.'
    else if (Date.now() > code.expires) newErrors.code = 'El código venció. Pide uno nuevo.'
    if (values.password.length < 6) newErrors.password = 'La contraseña debe tener mínimo 6 caracteres.'
    if (values.password2 !== values.password) newErrors.password2 = 'Las contraseñas no coinciden.'
    if (!showErrors(newErrors)) return

    updateUser(target.email, { password: values.password })
    showToast('Tu contraseña se cambió. Ya puedes iniciar sesión.')
    navigate('/')
  }

  return (
    <div className="bg-piedra">
      <main className="grid min-h-screen place-items-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
          <Brand label="AnCap Inmobiliaria, volver al inicio de sesión" />
          <h1 className="display mt-8 text-2xl">Recupera tu contraseña</h1>

          {!target ? (
            <form className="mt-6 space-y-5" onSubmit={handleEmail} noValidate>
              <p className="text-sm text-gris">Escribe el correo de tu cuenta y te enviaremos un código de 6 dígitos.</p>
              <FormField id="email" label="Correo electrónico" error={errors.email}>
                <input {...errorProps('email', errors.email)} type="email" className="campo" autoComplete="email" placeholder="tucorreo@ejemplo.com" value={values.email} onChange={handleChange('email')} />
              </FormField>
              <button type="submit" className="btn btn-primario w-full">
                Enviar código
              </button>
            </form>
          ) : (
            <form className="mt-6 space-y-5" onSubmit={handleCode} noValidate>
              <p className="text-sm text-gris">
                Te enviamos un código a <strong className="text-tinta">{target.email}</strong>. Vence en {CODE_MINUTES} minutos.
              </p>
              {/* Esta versión no tiene servidor de correo: el código se muestra aquí */}
              <p className="rounded-lg bg-verde-suave px-4 py-3 text-sm text-verde">
                Versión de demostración: tu código es {code.value}.
              </p>
              <FormField id="code" label="Código de verificación" error={errors.code}>
                <input {...errorProps('code', errors.code)} className="campo tracking-[0.5em]" inputMode="numeric" maxLength={6} autoComplete="one-time-code" autoFocus value={values.code} onChange={handleChange('code')} />
              </FormField>
              <FormField id="password" label="Nueva contraseña" help="Mínimo 6 caracteres." error={errors.password}>
                <input {...errorProps('password', errors.password)} type="password" className="campo" autoComplete="new-password" value={values.password} onChange={handleChange('password')} />
              </FormField>
              <FormField id="password2" label="Repite la nueva contraseña" error={errors.password2}>
                <input {...errorProps('password2', errors.password2)} type="password" className="campo" autoComplete="new-password" value={values.password2} onChange={handleChange('password2')} />
              </FormField>
              <button type="submit" className="btn btn-primario w-full">
                Cambiar contraseña
              </button>
              <p className="text-sm text-gris">
                ¿No te llegó?{' '}
                <button
                  type="button"
                  className="font-semibold text-tinta underline underline-offset-4"
                  onClick={() => {
                    sendCode()
                    showToast('Te enviamos un código nuevo.')
                  }}
                >
                  Reenviar código
                </button>
              </p>
            </form>
          )}

          <p className="mt-8 text-sm text-gris">
            <Link to="/" className="font-semibold text-tinta underline underline-offset-4">
              Volver a iniciar sesión
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
