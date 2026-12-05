import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../config/api'
import AdminDashboardHeader from '../admin/components/AdminDashboardHeader'
import AdminRequestDetails from '../admin/components/AdminRequestDetails'
import AdminRequestSummary from '../admin/components/AdminRequestSummary'
import AdminRequestTable from '../admin/components/AdminRequestTable'
import type { Solicitud } from '../admin/types'

function AdminDashboard() {
  const navigate = useNavigate()
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [solicitudSeleccionada, setSolicitudSeleccionada] =
    useState<Solicitud | null>(null)
  const [estadoSeleccionado, setEstadoSeleccionado] = useState('')
  const [cargando, setCargando] = useState(true)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [guardandoEstado, setGuardandoEstado] = useState(false)
  const [cerrandoSesion, setCerrandoSesion] = useState(false)
  const [error, setError] = useState('')
  const [errorDetalle, setErrorDetalle] = useState('')
  const [errorEstado, setErrorEstado] = useState('')
  const [errorSesion, setErrorSesion] = useState('')
  const [mensajeEstado, setMensajeEstado] = useState('')
  const [estadoEnlaceSeguimiento, setEstadoEnlaceSeguimiento] = useState<
    'creando' | 'revocando' | null
  >(null)
  const [enlaceSeguimiento, setEnlaceSeguimiento] = useState('')
  const [errorSeguimiento, setErrorSeguimiento] = useState('')
  const [mensajeSeguimiento, setMensajeSeguimiento] = useState('')
  const [modoOscuro, setModoOscuro] = useState(
    () => localStorage.getItem('admin-dashboard-theme') === 'dark',
  )
  const solicitudDetalleActual = useRef(0)
  const solicitudSeleccionadaActual = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      solicitudDetalleActual.current += 1
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'admin-dashboard-theme',
      modoOscuro ? 'dark' : 'light',
    )
  }, [modoOscuro])

  useEffect(() => {
    const obtenerSolicitudes = async () => {
      try {
        const response = await fetch(apiUrl('/api/admin/solicitudes'), {
          method: 'GET',
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('No se pudieron cargar las solicitudes.')
        }

        const resultado = await response.json()
        const datos = resultado.data ?? resultado

        setSolicitudes(Array.isArray(datos) ? datos : [])
      } catch (error) {
        console.error('Error al obtener solicitudes:', error)
        setError('No fue posible cargar las solicitudes.')
      } finally {
        setCargando(false)
      }
    }

    void obtenerSolicitudes()
  }, [])

  const seleccionarSolicitud = async (id: string) => {
    const idConsulta = ++solicitudDetalleActual.current
    solicitudSeleccionadaActual.current = null
    setSolicitudSeleccionada(null)
    setErrorDetalle('')
    setErrorEstado('')
    setMensajeEstado('')
    setEstadoEnlaceSeguimiento(null)
    setEnlaceSeguimiento('')
    setErrorSeguimiento('')
    setMensajeSeguimiento('')
    setCargandoDetalle(true)

    try {
      const response = await fetch(
        apiUrl(`/api/admin/solicitudes/${encodeURIComponent(id)}`),
        {
          method: 'GET',
          credentials: 'include',
        },
      )

      if (!response.ok) {
        throw new Error('No se pudieron cargar los detalles de la solicitud.')
      }

      const resultado = await response.json()
      const solicitud = resultado.data as Solicitud | undefined

      if (idConsulta !== solicitudDetalleActual.current) return

      if (!solicitud || solicitud.id !== id) {
        throw new Error('La respuesta del servidor no contiene la solicitud.')
      }

      solicitudSeleccionadaActual.current = solicitud.id
      setSolicitudSeleccionada(solicitud)
      setEstadoSeleccionado(solicitud.estado)
    } catch (error) {
      if (idConsulta !== solicitudDetalleActual.current) return

      console.error('Error al consultar los detalles de la solicitud:', error)
      setErrorDetalle('No fue posible cargar los detalles de la solicitud.')
    } finally {
      if (idConsulta === solicitudDetalleActual.current) {
        setCargandoDetalle(false)
      }
    }
  }

  const cerrarDetalles = () => {
    solicitudDetalleActual.current += 1
    solicitudSeleccionadaActual.current = null
    setSolicitudSeleccionada(null)
    setEstadoSeleccionado('')
    setCargandoDetalle(false)
    setErrorDetalle('')
    setErrorEstado('')
    setMensajeEstado('')
    setEstadoEnlaceSeguimiento(null)
    setEnlaceSeguimiento('')
    setErrorSeguimiento('')
    setMensajeSeguimiento('')
  }

  const crearEnlaceSeguimiento = async () => {
    if (!solicitudSeleccionada) return

    const idSolicitud = solicitudSeleccionada.id
    setEstadoEnlaceSeguimiento('creando')
    setErrorSeguimiento('')
    setMensajeSeguimiento('')

    try {
      const response = await fetch(
        apiUrl(
          `/api/admin/solicitudes/${encodeURIComponent(idSolicitud)}/seguimiento`,
        ),
        {
          method: 'POST',
          credentials: 'include',
        },
      )

      if (!response.ok) {
        throw new Error('No se pudo crear el enlace de seguimiento.')
      }

      const resultado = await response.json() as {
        data?: { token?: string; expiresAt?: string }
      }
      const token = resultado.data?.token
      if (
        typeof token !== 'string' ||
        !/^[A-Za-z0-9_-]{43}$/.test(token) ||
        !resultado.data?.expiresAt ||
        !Number.isFinite(Date.parse(resultado.data.expiresAt))
      ) {
        throw new Error('La respuesta del servidor no contiene el enlace.')
      }

      if (solicitudSeleccionadaActual.current === idSolicitud) {
        const url = new URL(
          `/seguimiento/${encodeURIComponent(token)}`,
          window.location.origin,
        )
        setEnlaceSeguimiento(url.toString())
        setMensajeSeguimiento('Enlace listo para compartir. Caduca en 30 días.')
      }
    } catch (error) {
      console.error('Error al crear el enlace de seguimiento:', error)
      if (solicitudSeleccionadaActual.current === idSolicitud) {
        setErrorSeguimiento('No fue posible crear el enlace. Intenta nuevamente.')
      }
    } finally {
      setEstadoEnlaceSeguimiento(null)
    }
  }

  const revocarEnlaceSeguimiento = async () => {
    if (!solicitudSeleccionada) return

    const idSolicitud = solicitudSeleccionada.id
    setEstadoEnlaceSeguimiento('revocando')
    setErrorSeguimiento('')
    setMensajeSeguimiento('')

    try {
      const response = await fetch(
        apiUrl(
          `/api/admin/solicitudes/${encodeURIComponent(idSolicitud)}/seguimiento`,
        ),
        {
          method: 'DELETE',
          credentials: 'include',
        },
      )

      if (!response.ok) {
        throw new Error('No se pudo revocar el enlace de seguimiento.')
      }

      if (solicitudSeleccionadaActual.current === idSolicitud) {
        setEnlaceSeguimiento('')
        setMensajeSeguimiento('El enlace anterior, si existía, quedó revocado.')
      }
    } catch (error) {
      console.error('Error al revocar el enlace de seguimiento:', error)
      if (solicitudSeleccionadaActual.current === idSolicitud) {
        setErrorSeguimiento('No fue posible revocar el enlace. Intenta nuevamente.')
      }
    } finally {
      setEstadoEnlaceSeguimiento(null)
    }
  }

  const guardarEstado = async () => {
    if (!solicitudSeleccionada) return

    const idSolicitud = solicitudSeleccionada.id
    setGuardandoEstado(true)
    setErrorEstado('')
    setMensajeEstado('')

    try {
      const response = await fetch(
        apiUrl(
          `/api/admin/solicitudes/${encodeURIComponent(idSolicitud)}/estado`,
        ),
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: estadoSeleccionado }),
        },
      )

      if (!response.ok) {
        throw new Error('No se pudo actualizar el estado de la solicitud.')
      }

      const resultado = await response.json()
      const solicitudActualizada = resultado.data as Solicitud | undefined

      if (!solicitudActualizada || solicitudActualizada.id !== idSolicitud) {
        throw new Error('La respuesta del servidor no contiene la solicitud.')
      }

      setSolicitudes((actuales) =>
        actuales.map((solicitud) =>
          solicitud.id === solicitudActualizada.id
            ? { ...solicitud, ...solicitudActualizada }
            : solicitud,
        ),
      )

      if (solicitudSeleccionadaActual.current === idSolicitud) {
        setSolicitudSeleccionada(solicitudActualizada)
        setEstadoSeleccionado(solicitudActualizada.estado)
        setMensajeEstado('El estado se guardó correctamente.')
      }
    } catch (error) {
      console.error('Error al actualizar el estado de la solicitud:', error)
      if (solicitudSeleccionadaActual.current === idSolicitud) {
        setErrorEstado('No fue posible guardar el estado. Intenta nuevamente.')
      }
    } finally {
      setGuardandoEstado(false)
    }
  }

  const cerrarSesion = async () => {
    setCerrandoSesion(true)
    setErrorSesion('')

    try {
      const response = await fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('No se pudo cerrar la sesión.')
      }

      void navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Error al cerrar la sesión:', error)
      setErrorSesion('No fue posible cerrar la sesión. Intenta nuevamente.')
    } finally {
      setCerrandoSesion(false)
    }
  }

  const textoPrincipal = modoOscuro ? 'text-ivory' : 'text-espresso'
  const textoSecundario = modoOscuro ? 'text-[#D6C4B0]' : 'text-[#665344]'

  return (
    <div
      className={`min-h-screen ${
        modoOscuro ? 'bg-[#211811] text-ivory' : 'bg-cream text-espresso'
      }`}
    >
      <AdminDashboardHeader
        modoOscuro={modoOscuro}
        cerrandoSesion={cerrandoSesion}
        onCambiarTema={() => setModoOscuro((actual) => !actual)}
        onCerrarSesion={cerrarSesion}
      />

      <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:ml-64 lg:px-8 lg:py-9">
        {errorSesion && (
          <p
            role="alert"
            className={`mb-6 rounded-lg p-4 ${
              modoOscuro
                ? 'bg-red-950/50 text-red-200'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {errorSesion}
          </p>
        )}

        <section id="inicio" className="mb-7 sm:mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-caramel">
            <span className="size-2 rounded-full bg-caramel" aria-hidden="true" />
            Panel administrativo
          </div>
          <h2 className={`text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl ${textoPrincipal}`}>
            Solicitudes de cotización
          </h2>
          <p className={`mt-2 max-w-2xl text-sm leading-relaxed sm:text-base ${textoSecundario}`}>
            Gestiona las solicitudes de servicios de alimentación para empresas.
          </p>
        </section>

        <AdminRequestSummary
          solicitudes={solicitudes}
          cargando={cargando}
          modoOscuro={modoOscuro}
        />
        <AdminRequestTable
          solicitudes={solicitudes}
          cargando={cargando}
          error={error}
          modoOscuro={modoOscuro}
          onSeleccionar={seleccionarSolicitud}
        />
        <AdminRequestDetails
          solicitud={solicitudSeleccionada}
          cargando={cargandoDetalle}
          error={errorDetalle}
          errorEstado={errorEstado}
          mensajeEstado={mensajeEstado}
          estadoSeleccionado={estadoSeleccionado}
          guardandoEstado={guardandoEstado}
          estadoEnlaceSeguimiento={estadoEnlaceSeguimiento}
          enlaceSeguimiento={enlaceSeguimiento}
          errorSeguimiento={errorSeguimiento}
          mensajeSeguimiento={mensajeSeguimiento}
          onCrearEnlaceSeguimiento={crearEnlaceSeguimiento}
          onRevocarEnlaceSeguimiento={revocarEnlaceSeguimiento}
          modoOscuro={modoOscuro}
          onCerrar={cerrarDetalles}
          onCambiarEstado={(estado) => {
            setEstadoSeleccionado(estado)
            setErrorEstado('')
            setMensajeEstado('')
          }}
          onGuardarEstado={guardarEstado}
        />
      </main>
    </div>
  )
}

export default AdminDashboard
