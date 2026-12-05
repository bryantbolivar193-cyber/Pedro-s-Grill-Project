
import { useState, type FormEvent } from 'react'

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../../config/api'

interface LoginResponse {
  status: string
  message: string
  data?: {
    id: number
    nombre: string
    usuario: string
    correo: string
  }
}

function getFormString(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

function AdminLoginForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) return

    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    const identificador = getFormString(formData, 'identificador').trim()
    const password = getFormString(formData, 'password')

    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          identificador,
          password,
        }),
      })

      const resultado: LoginResponse = await response.json()

      if (!response.ok) {
        setErrorMessage(
          resultado.message || 'No fue posible iniciar sesión.'
        )
        return
      }

      setSuccessMessage(
        resultado.message || 'Inicio de sesión exitoso.'
      )

      void navigate('/admin', { replace: true })

    } catch (error) {
      console.error('Error al iniciar sesión:', error)

      setErrorMessage(
        'No se pudo conectar con el servidor. Inténtalo nuevamente.'
      )

    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6"
    >

      {/* USUARIO O CORREO */}
      <div>

        <label
          htmlFor="identificador"
          className="mb-2 block text-sm font-semibold text-espresso"
        >
          Usuario o correo electrónico
        </label>

        <div className="relative">

          <Mail
            aria-hidden="true"
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-caramel"
          />

          <input
            id="identificador"
            name="identificador"
            type="text"
            autoComplete="username"
            placeholder="Ingresa tu usuario o correo"
            required
            disabled={isSubmitting}
            className="w-full rounded-xl border border-espresso/20 bg-white py-4 pl-12 pr-4 text-sm text-espresso outline-none transition-all placeholder:text-espresso/40 hover:border-caramel/60 focus:border-caramel focus:ring-4 focus:ring-caramel/10 disabled:cursor-not-allowed disabled:opacity-60"
          />

        </div>

      </div>


      {/* CONTRASEÑA */}
      <div>

        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-espresso"
        >
          Contraseña
        </label>

        <div className="relative">

          <LockKeyhole
            aria-hidden="true"
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-caramel"
          />

          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            required
            disabled={isSubmitting}
            className="w-full rounded-xl border border-espresso/20 bg-white py-4 pl-12 pr-12 text-sm text-espresso outline-none transition-all placeholder:text-espresso/40 hover:border-caramel/60 focus:border-caramel focus:ring-4 focus:ring-caramel/10 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isSubmitting}
            aria-label={
              showPassword
                ? 'Ocultar contraseña'
                : 'Mostrar contraseña'
            }
            aria-pressed={showPassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-espresso/50 transition-colors hover:text-caramel disabled:cursor-not-allowed"
          >
            {showPassword ? (
              <EyeOff className="size-5" />
            ) : (
              <Eye className="size-5" />
            )}
          </button>

        </div>

      </div>


      {/* MENSAJE DE ERROR */}
      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          {errorMessage}
        </p>
      )}


      {/* MENSAJE DE ÉXITO */}
      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
        >
          {successMessage}
        </p>
      )}


      {/* BOTÓN DE ACCESO */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 flex w-full items-center justify-center gap-3 rounded-xl bg-forest-Green px-6 py-4 font-bold text-white shadow-lg shadow-forest-Green/20 transition-all duration-300 hover:bg-[#263B2B] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-caramel disabled:cursor-not-allowed disabled:opacity-60"
      >

        {!isSubmitting && (
          <LogIn aria-hidden="true" className="size-5" />
        )}

        <span>
          {isSubmitting
            ? 'Iniciando sesión...'
            : 'Iniciar sesión'}
        </span>

      </button>

    </form>
  )
}

export default AdminLoginForm
