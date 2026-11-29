import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import Footer from '../components/Footer'
import { useConfirm } from '../hooks/useConfirm'
import { useForm } from '../hooks/useForm'
import { useStoreVersion } from '../hooks/useStoreVersion'
import { useToast } from '../hooks/useToast'
import { deleteProperty, getProperties, getProperty } from '../services/propertyService'
import { getReports, setReportStatus } from '../services/reportService'
import { getUsers, toggleBlocked } from '../services/userService'
import { timeAgo } from '../utils/format'
import { errorProps } from '../utils/a11y'

/** Clave de demostración del administrador (ver README) */
const ADMIN_KEY = 'Admin2026*'
const ADMIN_FLAG = 'ancap_admin'

/** Pantalla 12 · Panel de administración (reportes y cuentas) */
export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem(ADMIN_FLAG) === '1')
  const { values, errors, handleChange, showErrors } = useForm({ adminKey: '' })
  const { showToast } = useToast()
  const confirm = useConfirm()
  const navigate = useNavigate()
  useStoreVersion()

  const handleLogin = (event) => {
    event.preventDefault()
    if (values.adminKey !== ADMIN_KEY) {
      showErrors({ adminKey: 'La clave no es correcta.' })
      return
    }
    sessionStorage.setItem(ADMIN_FLAG, '1')
    setIsAdmin(true)
  }

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_FLAG)
    navigate('/')
  }

  const approveReport = async (report) => {
    const ok = await confirm({
      title: '¿Retirar el inmueble?',
      text: 'La publicación se eliminará y el reporte quedará aprobado.',
      confirmText: 'Retirar',
      danger: true,
    })
    if (!ok) return
    setReportStatus(report.id, 'aprobado')
    deleteProperty(report.propertyId)
    showToast('La publicación fue retirada.')
  }

  const discardReport = (report) => {
    setReportStatus(report.id, 'descartado')
    showToast('El reporte fue descartado.')
  }

  const handleBlock = (email) => {
    toggleBlocked(email)
    showToast('El estado de la cuenta se actualizó.')
  }

  const users = getUsers()
  const pending = getReports().filter((report) => report.status === 'pendiente')
  const stats = [
    { label: 'Usuarios registrados', value: users.length },
    { label: 'Publicaciones', value: getProperties().length },
    { label: 'Vendedores', value: users.filter((u) => u.type === 'Vendedor').length },
    { label: 'Reportes pendientes', value: pending.length, alert: pending.length > 0 },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-linea bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
          <Brand />
          <span className="rounded-lg bg-tinta px-3 py-2 text-sm font-semibold text-white">Panel de administración</span>
          {isAdmin && (
            <button type="button" className="btn btn-texto btn-sm ml-auto" onClick={handleLogout}>
              Salir
            </button>
          )}
        </div>
      </header>

      {!isAdmin ? (
        <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
          <h1 className="display text-3xl">Acceso de administrador</h1>
          <p className="mt-3 text-sm text-gris">Escribe la clave del administrador para revisar reportes y cuentas.</p>
          <form className="mt-6 space-y-5" onSubmit={handleLogin} noValidate>
            <FormField id="adminKey" label="Clave" error={errors.adminKey}>
              <input {...errorProps('adminKey', errors.adminKey)} type="password" className="campo" autoComplete="current-password" value={values.adminKey} onChange={handleChange('adminKey')} />
            </FormField>
            <button type="submit" className="btn btn-primario w-full">
              Entrar
            </button>
          </form>
          <p className="mt-6 text-sm text-gris">
            <Link to="/" className="underline underline-offset-4">
              Volver al inicio de sesión
            </Link>
          </p>
        </main>
      ) : (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
          <h1 className="display text-4xl">Resumen del sistema</h1>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className={`rounded-2xl p-5 ${stat.alert ? 'bg-alerta-suave text-alerta' : 'bg-piedra'}`}>
                <p className={`text-sm ${stat.alert ? '' : 'text-gris'}`}>{stat.label}</p>
                <p className="display mt-2 text-3xl">{stat.value}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 text-xl font-bold">Reportes pendientes</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-linea">
            <table className="w-full text-left text-sm">
              <thead className="bg-piedra text-gris">
                <tr>
                  <th className="p-3">Inmueble</th>
                  <th className="p-3">Reportado por</th>
                  <th className="p-3">Motivo</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pending.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gris">No hay reportes pendientes.</td>
                  </tr>
                ) : (
                  pending.map((report) => {
                    const property = getProperty(report.propertyId)
                    return (
                      <tr key={report.id} className="border-t border-linea">
                        <td className="p-3 font-semibold">{property ? property.title : 'Inmueble eliminado'}</td>
                        <td className="p-3">{report.by}</td>
                        <td className="p-3 text-gris">{report.reason}</td>
                        <td className="p-3 text-gris">{timeAgo(report.at)}</td>
                        <td className="whitespace-nowrap p-3 text-right">
                          <button type="button" className="btn btn-peligro btn-sm" onClick={() => approveReport(report)}>
                            Retirar inmueble
                          </button>{' '}
                          <button type="button" className="btn btn-secundario btn-sm" onClick={() => discardReport(report)}>
                            Descartar
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-xl font-bold">Usuarios</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-linea">
            <table className="w-full text-left text-sm">
              <thead className="bg-piedra text-gris">
                <tr>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Correo</th>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gris">Aún no hay usuarios registrados.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.email} className="border-t border-linea">
                      <td className="p-3 font-semibold">{user.name} {user.last}</td>
                      <td className="p-3 text-gris">{user.email}</td>
                      <td className="p-3">{user.type}</td>
                      <td className="p-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.blocked ? 'bg-alerta-suave text-alerta' : 'bg-verde-suave text-verde'}`}>
                          {user.blocked ? 'Bloqueada' : 'Activa'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button type="button" className={`btn btn-sm ${user.blocked ? 'btn-secundario' : 'btn-borrar'}`} onClick={() => handleBlock(user.email)}>
                          {user.blocked ? 'Desbloquear' : 'Bloquear'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      )}

      <Footer />
    </div>
  )
}
