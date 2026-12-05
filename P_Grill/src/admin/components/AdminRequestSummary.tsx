import { ClipboardList, Clock3, Search } from 'lucide-react'
import type { Solicitud } from '../types'

interface AdminRequestSummaryProps {
  solicitudes: Solicitud[]
  cargando: boolean
  modoOscuro: boolean
}

function AdminRequestSummary({
  solicitudes,
  cargando,
  modoOscuro,
}: AdminRequestSummaryProps) {
  const fondoTarjeta = modoOscuro
    ? 'border border-[#493A2F] bg-[#30251D]'
    : 'border border-[#EFE5DA] bg-white'
  const textoPrincipal = modoOscuro ? 'text-ivory' : 'text-espresso'
  const textoSecundario = modoOscuro ? 'text-[#D6C4B0]' : 'text-[#76675C]'
  const tarjetas = [
    {
      titulo: 'Total de solicitudes',
      valor: solicitudes.length,
      icono: ClipboardList,
      iconoClass: modoOscuro
        ? 'bg-[#493522] text-[#E8C08A]'
        : 'bg-[#F7EBDD] text-[#A66D3F]',
      valorClass: textoPrincipal,
    },
    {
      titulo: 'En revisión',
      valor: solicitudes.filter((solicitud) => solicitud.estado === 'en_revision').length,
      icono: Search,
      iconoClass: modoOscuro
        ? 'bg-[#263C4D] text-[#9DC8ED]'
        : 'bg-[#E5F0FA] text-[#3977A8]',
      valorClass: modoOscuro ? 'text-[#B9D9F5]' : 'text-[#3977A8]',
    },
    {
      titulo: 'Pendientes',
      valor: solicitudes.filter((solicitud) => solicitud.estado === 'pendiente').length,
      icono: Clock3,
      iconoClass: modoOscuro
        ? 'bg-[#4A3526] text-[#F0B77E]'
        : 'bg-[#FFF0DE] text-[#C66B12]',
      valorClass: modoOscuro ? 'text-[#F0B77E]' : 'text-[#C66B12]',
    },
  ]

  return (
    <section
      aria-label="Resumen de solicitudes"
      className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {tarjetas.map(({ titulo, valor, icono: Icono, iconoClass, valorClass }) => (
        <article
          key={titulo}
          className={`relative flex min-h-32 items-center gap-4 overflow-hidden rounded-2xl p-5 shadow-sm sm:p-6 ${fondoTarjeta}`}
        >
          <span className={`flex size-14 shrink-0 items-center justify-center rounded-full ${iconoClass}`}>
            <Icono aria-hidden="true" className="size-7" />
          </span>
          <div className="min-w-0">
            <p className={`text-sm font-medium ${textoSecundario}`}>{titulo}</p>
            <p className={`mt-1 text-3xl font-bold tabular-nums ${valorClass}`}>
              {cargando ? '—' : valor}
            </p>
          </div>
          <span
            aria-hidden="true"
            className={`absolute -bottom-9 -right-4 size-24 rounded-full opacity-40 ${iconoClass.split(' ')[0]}`}
          />
        </article>
      ))}
    </section>
  )
}

export default AdminRequestSummary
