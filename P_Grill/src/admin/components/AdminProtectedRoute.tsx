
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { apiUrl } from '../../config/api'

function AdminProtectedRoute() {
  const [autenticado, setAutenticado] = useState<boolean | null>(null)

  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const response = await fetch(apiUrl('/api/auth/perfil'), {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          setAutenticado(false)
          return
        }

        setAutenticado(true)
      } catch (error) {
        console.error('Error al verificar la sesión:', error)
        setAutenticado(false)
      }
    }

    void verificarSesion()
  }, [])

  if (autenticado === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Verificando sesión...</p>
      </div>
    )
  }

  if (!autenticado) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}

export default AdminProtectedRoute
