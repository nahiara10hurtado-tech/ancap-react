import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import AdminPage from './pages/AdminPage'
import ExplorePage from './pages/ExplorePage'
import LoginPage from './pages/LoginPage'
import MessagesPage from './pages/MessagesPage'
import NotFoundPage from './pages/NotFoundPage'
import NotificationsPage from './pages/NotificationsPage'
import ProfilePage from './pages/ProfilePage'
import PublishPage from './pages/PublishPage'
import RecoverPage from './pages/RecoverPage'
import RegisterPage from './pages/RegisterPage'

/**
 * Mapa de navegación de AnCap (mismo flujo de los prototipos).
 *
 * Públicas:      /  ·  /registro  ·  /recuperar  ·  /admin
 * Con sesión:    /inicio  ·  /mensajes  ·  /notificaciones  ·  /perfil
 * Comprador:     /favoritos
 * Vendedor:      /mis-publicaciones  ·  /publicar  ·  /publicar/:id
 */
export default function App() {
  return (
    <Routes>
      {/* Acceso: si ya hay sesión se va al inicio */}
      <Route element={<GuestRoute />}>
        <Route path="/" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
      </Route>
      <Route path="/recuperar" element={<RecoverPage />} />
      <Route path="/admin" element={<AdminPage />} />

      {/* Pantallas con sesión (barra de navegación + pie) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/inicio" element={<ExplorePage key="todas" view="todas" />} />
          <Route path="/mensajes" element={<MessagesPage />} />
          <Route path="/notificaciones" element={<NotificationsPage />} />
          <Route path="/perfil" element={<ProfilePage />} />

          <Route element={<ProtectedRoute requiredType="Comprador" />}>
            <Route path="/favoritos" element={<ExplorePage key="favoritos" view="favoritos" />} />
          </Route>

          <Route element={<ProtectedRoute requiredType="Vendedor" />}>
            <Route path="/mis-publicaciones" element={<ExplorePage key="mias" view="mias" />} />
            <Route path="/publicar" element={<PublishPage key="nuevo" />} />
            <Route path="/publicar/:id" element={<PublishPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
