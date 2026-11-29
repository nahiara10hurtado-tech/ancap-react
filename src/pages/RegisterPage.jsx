import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import OptionGroup from '../components/OptionGroup'
import PasswordInput from '../components/PasswordInput'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'
import { useToast } from '../hooks/useToast'
import { createUser, getUsers } from '../services/userService'
import { isValidEmail, isValidPhone } from '../utils/format'
import { errorProps } from '../utils/a11y'

const ACCOUNT_TYPES = [
  { value: 'Comprador', label: 'Comprar' },
  { value: 'Vendedor', label: 'Vender' },
]

/** Pantalla 2 · Registro de usuario */
export default function RegisterPage() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const { values, setField, errors, handleChange, showErrors } = useForm({
    type: 'Comprador',
    name: '',
    last: '',
    doc: '',
    phone: '',
    email: '',
    password: '',
    password2: '',
  })

  const isSeller = values.type === 'Vendedor'

  /** Reglas de validación del registro (el orden define el foco) */
  const validate = (data, users) => {
    const newErrors = {}
    if (data.name === '') newErrors.name = 'Escribe tus nombres.'
    if (data.last === '') newErrors.last = 'Escribe tus apellidos.'

    if (!/^\d{5,12}$/.test(data.doc)) newErrors.doc = 'Escribe solo números, entre 5 y 12 dígitos.'
    else if (users.some((user) => user.doc === data.doc)) newErrors.doc = 'Ya hay una cuenta con este documento.'

    if (data.phone === '' && isSeller) {
      newErrors.phone = 'Los vendedores necesitan un celular para que los compradores los contacten.'
    } else if (data.phone !== '' && !isValidPhone(data.phone)) {
      newErrors.phone = 'Escribe un celular de 10 dígitos que empiece por 3.'
    }

    if (!isValidEmail(data.email)) newErrors.email = 'Revisa el correo: debe tener la forma nombre@dominio.com.'
    else if (users.some((user) => user.email === data.email)) {
      newErrors.email = 'Ya hay una cuenta con este correo. Inicia sesión con ella.'
    }

    if (data.password.length < 6) newErrors.password = 'Usa al menos 6 caracteres.'
    if (data.password2 === '' || data.password2 !== data.password) newErrors.password2 = 'Las contraseñas no coinciden.'
    return newErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    // Datos limpios: sin espacios y solo dígitos donde corresponde
    const data = {
      type: values.type,
      name: values.name.trim(),
      last: values.last.trim(),
      doc: values.doc.replace(/\D/g, ''),
      phone: values.phone.replace(/\D/g, ''),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      password2: values.password2,
    }

    if (!showErrors(validate(data, getUsers()))) return

    // Crear la cuenta y entrar directamente
    const user = createUser({
      type: data.type,
      name: data.name,
      last: data.last,
      doc: data.doc,
      phone: data.phone,
      email: data.email,
      password: data.password,
    })
    login(user)
    showToast(`Tu cuenta está lista, ${user.name}.`)
    navigate('/inicio')
  }

  return (
    <AuthLayout
      wide
      image="img/portada/registro.jpg"
      title="Una cuenta para comprar o para vender."
      text="Los compradores guardan favoritos y contactan a los vendedores. Los vendedores publican y administran sus inmuebles."
    >
      <Brand size="lg" />

      <h1 className="mt-10 text-3xl font-bold tracking-tight">Crea tu cuenta</h1>
      <p className="mt-2 text-gris">Completa tus datos. Todos los campos son obligatorios salvo que diga lo contrario.</p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend className="etiqueta">Quiero</legend>
          <OptionGroup
            name="type"
            variant="segmentos"
            label="Tipo de cuenta"
            options={ACCOUNT_TYPES}
            value={values.type}
            onChange={(value) => setField('type', value)}
          />
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="name" label="Nombres" error={errors.name}>
            <input {...errorProps('name', errors.name)} className="campo" autoComplete="given-name" value={values.name} onChange={handleChange('name')} />
          </FormField>
          <FormField id="last" label="Apellidos" error={errors.last}>
            <input {...errorProps('last', errors.last)} className="campo" autoComplete="family-name" value={values.last} onChange={handleChange('last')} />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="doc" label="Documento de identidad" error={errors.doc}>
            <input {...errorProps('doc', errors.doc)} inputMode="numeric" className="campo" placeholder="Solo números" value={values.doc} onChange={handleChange('doc')} />
          </FormField>
          <FormField
            id="phone"
            label="Celular"
            optional={!isSeller}
            help="Los compradores lo verán para escribirte por WhatsApp."
            error={errors.phone}
          >
            <input {...errorProps('phone', errors.phone)} type="tel" inputMode="numeric" className="campo" autoComplete="tel" placeholder="3001234567" value={values.phone} onChange={handleChange('phone')} />
          </FormField>
        </div>

        <FormField id="email" label="Correo electrónico" error={errors.email}>
          <input {...errorProps('email', errors.email)} type="email" className="campo" autoComplete="email" placeholder="tucorreo@ejemplo.com" value={values.email} onChange={handleChange('email')} />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="password" label="Contraseña" error={errors.password}>
            <PasswordInput id="password" value={values.password} onChange={handleChange('password')} error={errors.password} autoComplete="new-password" placeholder="Mínimo 6 caracteres" />
          </FormField>
          <FormField id="password2" label="Repite la contraseña" error={errors.password2}>
            <input {...errorProps('password2', errors.password2)} type="password" className="campo" autoComplete="new-password" value={values.password2} onChange={handleChange('password2')} />
          </FormField>
        </div>

        <button type="submit" className="btn btn-primario w-full">
          Crear cuenta
        </button>
      </form>

      <p className="mt-8 text-sm text-gris">
        ¿Ya tienes cuenta?{' '}
        <Link to="/" className="font-semibold text-tinta underline underline-offset-4">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  )
}
