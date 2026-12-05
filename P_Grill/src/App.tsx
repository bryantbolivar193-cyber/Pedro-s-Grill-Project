
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'

import {
  Header,
  Footer
} from './components'

import Contacto from './pages/Contacto'
import Home from './pages/Home'
import Nosotros from './pages/Nosotros'
import Servicios from './pages/Servicios'
import SolicitarCotizacion from './pages/SolicitarCotizacion'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import SeguimientoSolicitud from './pages/SeguimientoSolicitud'

import AdminProtectedRoute from './admin/components/AdminProtectedRoute'

// Estructura visual de las páginas públicas.
function PublicLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/seguimiento/:token"
          element={<SeguimientoSolicitud />}
        />

        {/* Páginas públicas de PEDRO'S GRILL */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />

          <Route
            path="/solicitar-cotizacion"
            element={<SolicitarCotizacion />}
          />

          <Route
            path="/cotizacion"
            element={<Navigate to="/solicitar-cotizacion" replace />}
          />
        </Route>

        {/* Acceso administrativo */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Rutas protegidas del administrador */}
        <Route element={<AdminProtectedRoute />}>
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />
        </Route>

        {/* Redireccionar rutas inexistentes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
