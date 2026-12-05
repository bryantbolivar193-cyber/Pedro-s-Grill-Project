import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import type { Solicitud } from '../types'

interface AdminRequestTableProps {
  solicitudes: Solicitud[]
  cargando: boolean
  error: string
  modoOscuro: boolean
  onSeleccionar: (id: string) => void
}

const estados = [
  { value: 'todos', label: 'Todos los estados' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'respondida', label: 'Respondida' },
  { value: 'aprobada', label: 'Aprobada' },
  { value: 'rechazada', label: 'Rechazada' },
]

const estadosVisuales: Record<string, string> = {
  pendiente: 'bg-[#FFF0DE] text-[#A95709]',
  en_revision: 'bg-[#E5F0FA] text-[#286591]',
  respondida: 'bg-[#F1E9F8] text-[#69408C]',
  aprobada: 'bg-[#E4F3E5] text-[#26723B]',
  rechazada: 'bg-[#FBE7E5] text-[#A63D35]',
}

const porPagina = 6

function AdminRequestTable({
  solicitudes,
  cargando,
  error,
  modoOscuro,
  onSeleccionar,
}: AdminRequestTableProps) {
  const [busqueda, setBusqueda] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('todos')
  const [pagina, setPagina] = useState(1)
  const fondoTarjeta = modoOscuro ? 'border border-[#493A2F] bg-[#30251D]' : 'border border-[#EFE5DA] bg-white'
  const textoPrincipal = modoOscuro ? 'text-ivory' : 'text-espresso'
  const textoSecundario = modoOscuro ? 'text-[#D6C4B0]' : 'text-[#76675C]'
  const borde = modoOscuro ? 'border-[#493A2F]' : 'border-[#EFE5DA]'
  const control = modoOscuro
    ? 'border-[#584534] bg-[#211811] text-ivory placeholder:text-[#AA9682]'
    : 'border-[#E5D9CC] bg-[#FFFDFA] text-espresso placeholder:text-[#938578]'
  const filas = modoOscuro ? 'divide-[#493A2F]' : 'divide-[#F0E9E1]'
  const hoverFila = modoOscuro ? 'hover:bg-[#3A2D23]' : 'hover:bg-[#FBF8F3]'

  const busquedaNormalizada = busqueda.trim().toLocaleLowerCase()
  const solicitudesFiltradas = solicitudes.filter((solicitud) => {
    const coincideEstado =
      estadoFiltro === 'todos' || solicitud.estado === estadoFiltro
    const coincideTexto =
      !busquedaNormalizada ||
      [
        solicitud.nombreEmpresa,
        solicitud.nombreContacto,
        solicitud.correoEmpresa,
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(busquedaNormalizada)

    return coincideEstado && coincideTexto
  })

  const totalPaginas = Math.max(1, Math.ceil(solicitudesFiltradas.length / porPagina))
  const paginaActual = Math.min(pagina, totalPaginas)
  const solicitudesPagina = solicitudesFiltradas.slice(
    (paginaActual - 1) * porPagina,
    paginaActual * porPagina,
  )
  const primerResultado = solicitudesFiltradas.length === 0
    ? 0
    : (paginaActual - 1) * porPagina + 1
  const ultimoResultado = Math.min(paginaActual * porPagina, solicitudesFiltradas.length)

  return (
    <section
      id="solicitudes"
      aria-labelledby="solicitudes-recibidas-titulo"
      className={`overflow-hidden rounded-2xl shadow-sm ${fondoTarjeta}`}
    >
      <div className={`border-b px-4 py-5 sm:px-6 ${borde}`}>
        <div className="mb-4">
          <h3 id="solicitudes-recibidas-titulo" className={`text-lg font-bold ${textoPrincipal}`}>
            Solicitudes recibidas
          </h3>
          <p className={`mt-1 text-sm ${textoSecundario}`}>
            Busca y revisa las solicitudes de tus clientes.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="relative block">
            <Search aria-hidden="true" className={`absolute left-3 top-1/2 size-4 -translate-y-1/2 ${textoSecundario}`} />
            <span className="sr-only">Buscar por empresa, contacto o correo</span>
            <input
              type="search"
              value={busqueda}
              onChange={(event) => {
                setBusqueda(event.target.value)
                setPagina(1)
              }}
              placeholder="Buscar por empresa o contacto..."
              className={`min-h-11 w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-caramel focus:ring-2 focus:ring-caramel/20 ${control}`}
            />
          </label>
          <label>
            <span className="sr-only">Filtrar por estado</span>
            <select
              value={estadoFiltro}
              onChange={(event) => {
                setEstadoFiltro(event.target.value)
                setPagina(1)
              }}
              className={`min-h-11 w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-caramel focus:ring-2 focus:ring-caramel/20 sm:min-w-48 ${control}`}
            >
              {estados.map((estado) => (
                <option key={estado.value} value={estado.value}>
                  {estado.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {cargando ? (
        <div className={`p-10 text-center text-base ${textoSecundario}`} role="status">
          Cargando solicitudes...
        </div>
      ) : error ? (
        <div
          role="alert"
          className={`p-10 text-center text-base ${modoOscuro ? 'text-red-300' : 'text-red-600'}`}
        >
          {error}
        </div>
      ) : solicitudesFiltradas.length === 0 ? (
        <div className={`p-10 text-center text-base ${textoSecundario}`}>
          {solicitudes.length === 0
            ? 'Todavía no hay solicitudes registradas.'
            : 'No encontramos solicitudes con esos filtros.'}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className={modoOscuro ? 'bg-[#3A2D23] text-[#E8D5C0]' : 'bg-[#F0F2E9] text-[#39463B]'}>
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Empresa</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Contacto</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Servicio</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Frecuencia</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Fecha</th>
                  <th scope="col" className="px-4 py-4 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-4 text-right font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${filas}`}>
                {solicitudesPagina.map((solicitud) => (
                  <tr key={solicitud.id} className={`transition-colors ${hoverFila}`}>
                    <td className={`max-w-52 px-5 py-4 font-semibold ${textoPrincipal}`}>
                      <span className="block truncate">{solicitud.nombreEmpresa || 'No especificada'}</span>
                    </td>
                    <td className={`max-w-48 px-4 py-4 ${textoPrincipal}`}>
                      <span className="block truncate">{solicitud.nombreContacto || 'No disponible'}</span>
                    </td>
                    <td className={`px-4 py-4 ${textoSecundario}`}>
                      <span className="block max-w-36 truncate">
                        {solicitud.tipoAlimentacion.join(', ') || 'No disponible'}
                      </span>
                    </td>
                    <td className={`px-4 py-4 capitalize ${textoSecundario}`}>
                      {solicitud.frecuenciaServicio || '—'}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-4 ${textoSecundario}`}>
                      {solicitud.fechaSolicitud
                        ? new Date(solicitud.fechaSolicitud).toLocaleDateString('es', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                          estadosVisuales[solicitud.estado] ??
                          (modoOscuro ? 'bg-[#493522] text-[#E8D5C0]' : 'bg-cream text-[#79512F]')
                        }`}
                      >
                        {estados.find(({ value }) => value === solicitud.estado)?.label ?? solicitud.estado}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSeleccionar(solicitud.id)}
                        className="whitespace-nowrap rounded-lg bg-[#17372D] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#245442] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel"
                      >
                        Ver detalles
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${borde}`}>
            <p className={`text-sm ${textoSecundario}`}>
              Mostrando <span className={`font-semibold ${textoPrincipal}`}>{primerResultado}–{ultimoResultado}</span> de{' '}
              <span className={`font-semibold ${textoPrincipal}`}>{solicitudesFiltradas.length}</span> solicitudes
            </p>
            <nav aria-label="Paginación de solicitudes" className="flex items-center justify-end gap-1">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual === 1}
                onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
                className={`flex size-10 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40 ${borde} ${textoPrincipal}`}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              {Array.from({ length: totalPaginas }, (_, index) => index + 1).map((numero) => (
                <button
                  type="button"
                  key={numero}
                  aria-label={`Página ${numero}`}
                  aria-current={paginaActual === numero ? 'page' : undefined}
                  onClick={() => setPagina(numero)}
                  className={`size-10 rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel ${
                    paginaActual === numero
                      ? 'bg-[#17372D] text-white'
                      : `${textoPrincipal} hover:bg-black/5`
                  }`}
                >
                  {numero}
                </button>
              ))}
              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual === totalPaginas}
                onClick={() => setPagina((actual) => Math.min(totalPaginas, actual + 1))}
                className={`flex size-10 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40 ${borde} ${textoPrincipal}`}
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </nav>
          </div>
        </>
      )}
    </section>
  )
}

export default AdminRequestTable
