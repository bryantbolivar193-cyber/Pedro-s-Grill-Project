import {
  Building2,
  CalendarDays,
  Info,
  MessageSquareText,
  Utensils,
  UsersRound,
} from 'lucide-react'
import type { DatosSeguimiento } from '../seguimiento.types'
import { etiquetasAlimentacion, etiquetasFrecuencia } from '../seguimiento.utils'

interface SeguimientoDetallesProps {
  solicitud: DatosSeguimiento
}

function SeguimientoDetalles({ solicitud }: SeguimientoDetallesProps) {
  const tipoAlimentacion = solicitud.tipoAlimentacion
    .map((tipo) => etiquetasAlimentacion[tipo] ?? tipo)
    .join(', ')

  return (
    <section
      className="rounded-2xl bg-[#FBF0DF] p-4 sm:p-5"
      aria-labelledby="detalles-solicitud"
    >
      <h3 id="detalles-solicitud" className="mb-4 flex items-center gap-2 text-sm font-extrabold">
        <Info aria-hidden="true" className="size-5 fill-[#293724] text-[#FBF0DF]" />
        Detalles de tu solicitud
      </h3>
      <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <div className="flex min-w-0 items-start gap-3">
          <Building2 aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#347244]" />
          <div className="min-w-0">
            <dt className="inline text-sm font-bold">Empresa: </dt>
            <dd className="inline wrap-break-word text-sm">{solicitud.nombreEmpresa}</dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3">
          <CalendarDays aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#347244]" />
          <div className="min-w-0">
            <dt className="inline text-sm font-bold">Frecuencia: </dt>
            <dd className="inline text-sm">
              {etiquetasFrecuencia[solicitud.frecuenciaServicio] ?? solicitud.frecuenciaServicio}
            </dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3">
          <Utensils aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#347244]" />
          <div className="min-w-0">
            <dt className="inline text-sm font-bold">Tipo de alimentación: </dt>
            <dd className="inline text-sm">{tipoAlimentacion}</dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3">
          <MessageSquareText aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#347244]" />
          <div className="min-w-0">
            <dt className="inline text-sm font-bold">Observaciones: </dt>
            <dd className="inline whitespace-pre-wrap wrap-break-word text-sm">
              {solicitud.observaciones || 'Sin observaciones.'}
            </dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3 sm:col-span-2">
          <UsersRound aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#347244]" />
          <div className="min-w-0">
            <dt className="inline text-sm font-bold">Cantidad estimada: </dt>
            <dd className="inline text-sm">{solicitud.cantidadEmpleados} personas</dd>
          </div>
        </div>
      </dl>
    </section>
  )
}

export default SeguimientoDetalles
