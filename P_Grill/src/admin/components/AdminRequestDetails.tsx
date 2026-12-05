import { useEffect } from 'react'
import {
  Building2,
  CalendarDays,
  ClipboardList,
  Info,
  Mail,
  MessageCircle,
  Phone,
  Utensils,
  UsersRound,
  X,
} from 'lucide-react'
import { estadosSolicitud, type Solicitud } from '../types'

interface AdminRequestDetailsProps {
  solicitud: Solicitud | null
  cargando: boolean
  error: string
  errorEstado: string
  mensajeEstado: string
  estadoSeleccionado: string
  guardandoEstado: boolean
  estadoEnlaceSeguimiento: 'creando' | 'revocando' | null
  enlaceSeguimiento: string
  errorSeguimiento: string
  mensajeSeguimiento: string
  onCrearEnlaceSeguimiento: () => void
  onRevocarEnlaceSeguimiento: () => void
  modoOscuro: boolean
  onCerrar: () => void
  onCambiarEstado: (estado: string) => void
  onGuardarEstado: () => void
}

function AdminRequestDetails({
  solicitud,
  cargando,
  error,
  errorEstado,
  mensajeEstado,
  estadoSeleccionado,
  guardandoEstado,
  estadoEnlaceSeguimiento,
  enlaceSeguimiento,
  errorSeguimiento,
  mensajeSeguimiento,
  onCrearEnlaceSeguimiento,
  onRevocarEnlaceSeguimiento,
  modoOscuro,
  onCerrar,
  onCambiarEstado,
  onGuardarEstado,
}: AdminRequestDetailsProps) {
  useEffect(() => {
    if (!cargando && !error && !solicitud) return

    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCerrar()
    }

    window.addEventListener('keydown', cerrarConEscape)
    return () => {
      document.body.style.overflow = overflowAnterior
      window.removeEventListener('keydown', cerrarConEscape)
    }
  }, [cargando, error, onCerrar, solicitud])

  if (!cargando && !error && !solicitud) {
    return null
  }

  const fondo = modoOscuro ? 'bg-[#2A211B]' : 'bg-[#FFFEFC]'
  const textoPrincipal = modoOscuro ? 'text-ivory' : 'text-[#202820]'
  const textoSecundario = modoOscuro ? 'text-[#D6C4B0]' : 'text-[#62594F]'
  const borde = modoOscuro ? 'border-[#493A2F]' : 'border-[#EAE3DA]'
  const control = modoOscuro
    ? 'border-[#584534] bg-[#211811] text-ivory'
    : 'border-[#DED7CE] bg-white text-espresso'

  const contenido = [
    { etiqueta: 'Contacto', valor: solicitud?.nombreContacto, icono: Building2 },
    { etiqueta: 'Correo electrónico', valor: solicitud?.correoEmpresa, icono: Mail },
    { etiqueta: 'Teléfono', valor: solicitud?.telefonoContacto, icono: Phone },
    {
      etiqueta: 'Personas estimadas',
      valor: solicitud ? String(solicitud.cantidadEmpleados) : undefined,
      icono: UsersRound,
    },
    {
      etiqueta: 'Frecuencia',
      valor: solicitud?.frecuenciaServicio,
      icono: CalendarDays,
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-5 lg:justify-end lg:p-0">
      <button
        type="button"
        aria-label="Cerrar detalle de solicitud"
        onClick={onCerrar}
        className="absolute inset-0 cursor-default bg-[#111812]/55 backdrop-blur-[2px]"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalle-solicitud-titulo"
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl shadow-2xl sm:max-h-[min(90vh,900px)] sm:max-w-xl sm:rounded-2xl lg:h-full lg:max-h-none lg:w-[min(100%,440px)] lg:max-w-none lg:rounded-none ${fondo}`}
      >
        <div className={`flex shrink-0 items-center justify-between border-b px-5 py-4 sm:px-6 ${borde}`}>
          <div className="flex items-center gap-3">
            <ClipboardList aria-hidden="true" className={`size-5 ${modoOscuro ? 'text-[#E8C08A]' : 'text-[#9B6338]'}`} />
            <h3 id="detalle-solicitud-titulo" className={`text-lg font-bold ${textoPrincipal}`}>
              Detalle de solicitud
            </h3>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar detalle"
            className={`flex size-11 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel ${
              modoOscuro ? 'text-[#E8D5C0] hover:bg-white/10' : 'text-[#53473C] hover:bg-[#F3EEE8]'
            }`}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
          {cargando ? (
            <div className={`flex min-h-48 items-center justify-center text-base ${textoSecundario}`} role="status">
              Cargando detalles...
            </div>
          ) : error ? (
            <p role="alert" className={`rounded-xl p-4 text-base ${modoOscuro ? 'bg-red-950/40 text-red-200' : 'bg-red-50 text-red-700'}`}>
              {error}
            </p>
          ) : solicitud ? (
            <>
              <div className={`flex flex-wrap items-start justify-between gap-3 border-b pb-5 ${borde}`}>
                <h4 className={`min-w-0 flex-1 break-words text-xl font-bold leading-snug ${textoPrincipal}`}>
                  {solicitud.nombreEmpresa}
                </h4>
                <span className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  solicitud.estado === 'en_revision'
                    ? modoOscuro ? 'bg-blue-950 text-blue-200' : 'bg-[#E5F0FA] text-[#286591]'
                    : solicitud.estado === 'pendiente'
                      ? modoOscuro ? 'bg-amber-950 text-amber-200' : 'bg-[#FFF0DE] text-[#A95709]'
                      : modoOscuro ? 'bg-[#493522] text-[#E8D5C0]' : 'bg-[#F3E9DD] text-[#79512F]'
                }`}>
                  {estadosSolicitud.find(({ value }) => value === solicitud.estado)?.label ?? solicitud.estado}
                </span>
              </div>

              <section className={`border-b py-5 ${borde}`} aria-labelledby="informacion-empresa">
                <h5 id="informacion-empresa" className={`mb-4 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <Building2 aria-hidden="true" className="size-4 text-caramel" />
                  Información de la empresa
                </h5>
                <dl className="space-y-4">
                  {contenido.slice(0, 4).map(({ etiqueta, valor, icono: Icono }) => (
                    <div key={etiqueta} className="grid grid-cols-[minmax(116px,0.8fr)_minmax(0,1.2fr)] gap-3 sm:grid-cols-[minmax(140px,0.8fr)_minmax(0,1.2fr)]">
                      <dt className={`text-sm ${textoSecundario}`}>{etiqueta}</dt>
                      <dd className={`flex min-w-0 items-start gap-2 break-all text-sm font-medium leading-relaxed ${textoPrincipal}`}>
                        <Icono aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-caramel" />
                        {valor || 'No disponible'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className={`border-b py-5 ${borde}`} aria-labelledby="servicio-solicitado">
                <h5 id="servicio-solicitado" className={`mb-4 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <Utensils aria-hidden="true" className="size-4 text-caramel" />
                  Servicio solicitado
                </h5>
                <dl className="space-y-4">
                  <div className="grid grid-cols-[minmax(116px,0.8fr)_minmax(0,1.2fr)] gap-3 sm:grid-cols-[minmax(140px,0.8fr)_minmax(0,1.2fr)]">
                    <dt className={`text-sm ${textoSecundario}`}>Alimentación</dt>
                    <dd className={`break-words text-sm font-medium leading-relaxed ${textoPrincipal}`}>
                      {solicitud.tipoAlimentacion.join(', ') || 'No disponible'}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[minmax(116px,0.8fr)_minmax(0,1.2fr)] gap-3 sm:grid-cols-[minmax(140px,0.8fr)_minmax(0,1.2fr)]">
                    <dt className={`text-sm ${textoSecundario}`}>Frecuencia</dt>
                    <dd className={`text-sm font-medium capitalize ${textoPrincipal}`}>
                      {contenido[4]?.valor || 'No disponible'}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className={`border-b py-5 ${borde}`} aria-labelledby="observaciones-solicitud">
                <h5 id="observaciones-solicitud" className={`mb-3 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <MessageCircle aria-hidden="true" className="size-4 text-caramel" />
                  Observaciones
                </h5>
                <p className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${textoSecundario}`}>
                  {solicitud.observaciones || 'Sin observaciones.'}
                </p>
              </section>

              <section className={`border-b py-5 ${borde}`}>
                <h5 className={`mb-3 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <CalendarDays aria-hidden="true" className="size-4 text-caramel" />
                  Fecha de solicitud
                </h5>
                <p className={`text-sm ${textoSecundario}`}>
                  {solicitud.fechaSolicitud
                    ? new Date(solicitud.fechaSolicitud).toLocaleString('es', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'No disponible'}
                </p>
              </section>

              <section className={`border-t py-5 ${borde}`} aria-labelledby="compartir-seguimiento">
                <h5 id="compartir-seguimiento" className={`mb-2 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <MessageCircle aria-hidden="true" className="size-4 text-caramel" />
                  Compartir seguimiento
                </h5>
                <p className={`mb-4 text-sm leading-relaxed ${textoSecundario}`}>
                  El enlace permite ver únicamente el nombre de la empresa y el estado. Vence en 30 días y crear otro enlace invalida el anterior.
                </p>
                <div className="space-y-3">
                  {!enlaceSeguimiento ? (
                    <>
                      <button
                        type="button"
                        onClick={onCrearEnlaceSeguimiento}
                        disabled={estadoEnlaceSeguimiento !== null}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-caramel px-4 py-2.5 text-sm font-semibold text-caramel transition hover:bg-caramel/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {estadoEnlaceSeguimiento === 'creando'
                          ? 'Creando enlace...'
                          : 'Crear enlace de seguimiento'}
                      </button>
                      <button
                        type="button"
                        onClick={onRevocarEnlaceSeguimiento}
                        disabled={estadoEnlaceSeguimiento !== null}
                        className={`min-h-11 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          modoOscuro
                            ? 'text-red-300 hover:bg-red-950/40'
                            : 'text-red-700 hover:bg-red-50'
                        }`}
                      >
                        {estadoEnlaceSeguimiento === 'revocando'
                          ? 'Revocando enlace...'
                          : 'Revocar enlace existente'}
                      </button>
                    </>
                  ) : (
                    <>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Hola, puedes consultar el estado de la solicitud de ${solicitud.nombreEmpresa} aquí: ${enlaceSeguimiento}`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#16845B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116B49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16845B]"
                      >
                        <MessageCircle aria-hidden="true" className="size-4" />
                        Compartir por WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={onRevocarEnlaceSeguimiento}
                        disabled={estadoEnlaceSeguimiento !== null}
                        className={`min-h-11 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          modoOscuro
                            ? 'text-red-300 hover:bg-red-950/40'
                            : 'text-red-700 hover:bg-red-50'
                        }`}
                      >
                        {estadoEnlaceSeguimiento === 'revocando'
                          ? 'Revocando enlace...'
                          : 'Revocar enlace'}
                      </button>
                    </>
                  )}
                </div>
                {mensajeSeguimiento && (
                  <p role="status" className={`mt-3 text-sm ${modoOscuro ? 'text-green-300' : 'text-green-700'}`}>
                    {mensajeSeguimiento}
                  </p>
                )}
                {errorSeguimiento && (
                  <p role="alert" className={`mt-3 text-sm ${modoOscuro ? 'text-red-300' : 'text-red-600'}`}>
                    {errorSeguimiento}
                  </p>
                )}
              </section>

              <section className="py-5" aria-labelledby="estado-solicitud">
                <h5 id="estado-solicitud" className={`mb-3 flex items-center gap-2 text-sm font-bold ${textoPrincipal}`}>
                  <Info aria-hidden="true" className="size-4 text-caramel" />
                  Estado actual
                </h5>
                <label className="block">
                  <span className="sr-only">Estado de la solicitud</span>
                  <select
                    value={estadoSeleccionado}
                    onChange={(event) => onCambiarEstado(event.target.value)}
                    disabled={guardandoEstado}
                    className={`min-h-12 w-full rounded-lg border px-3.5 text-base outline-none focus:border-caramel focus:ring-2 focus:ring-caramel/20 disabled:opacity-60 ${control}`}
                  >
                    {estadosSolicitud.map((estado) => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>
                </label>
                {errorEstado && (
                  <p role="alert" className={`mt-3 text-sm ${modoOscuro ? 'text-red-300' : 'text-red-600'}`}>
                    {errorEstado}
                  </p>
                )}
                {mensajeEstado && (
                  <p role="status" className={`mt-3 text-sm ${modoOscuro ? 'text-green-300' : 'text-green-700'}`}>
                    {mensajeEstado}
                  </p>
                )}
              </section>
            </>
          ) : null}
        </div>

        {solicitud && !cargando && !error && (
          <div className={`shrink-0 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 ${borde}`}>
            <button
              type="button"
              onClick={onGuardarEstado}
              disabled={guardandoEstado || estadoSeleccionado === solicitud.estado}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-caramel px-5 py-3 text-base font-semibold text-white transition hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover disabled:cursor-not-allowed disabled:opacity-55"
            >
              <ClipboardList aria-hidden="true" className="size-5" />
              {guardandoEstado ? 'Guardando estado...' : 'Guardar estado'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminRequestDetails
