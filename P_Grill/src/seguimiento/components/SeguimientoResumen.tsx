import { ClipboardCheck, Clock3, RefreshCw } from 'lucide-react'
import { estadosSolicitud } from '../../admin/types'
import type { DatosSeguimiento } from '../seguimiento.types'
import { formatearFecha } from '../seguimiento.utils'

interface SeguimientoResumenProps {
  solicitud: DatosSeguimiento
  cargando: boolean
  actualizando: boolean
  onActualizar: () => void
}

function SeguimientoResumen({
  solicitud,
  cargando,
  actualizando,
  onActualizar,
}: SeguimientoResumenProps) {
  const estadoLabel = estadosSolicitud.find(
    ({ value }) => value === solicitud.estado,
  )?.label
  const estadoColor = solicitud.estado === 'rechazada'
    ? 'bg-red-100 text-red-800'
    : solicitud.estado === 'aprobada'
      ? 'bg-green-100 text-green-800'
      : solicitud.estado === 'en_revision'
        ? 'bg-[#FFF0D6] text-[#71490B]'
        : 'bg-[#E8EFF8] text-[#355D86]'
  const referencia = solicitud.id.replaceAll('-', '').slice(0, 8).toUpperCase()

  return (
    <section
      aria-label="Resumen de la solicitud"
      className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE8E0] pb-4"
    >
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#FBF0DF] text-[#347244] sm:size-[76px]">
          <ClipboardCheck aria-hidden="true" className="size-9 sm:size-10" />
        </span>
        <div className="min-w-0">
          <h2 className="break-words text-lg font-extrabold sm:text-xl">
            Solicitud #{referencia}
          </h2>
          <p className="mt-1 text-xs text-[#5D5D5A] sm:text-sm">
            Enviada el: {formatearFecha(solicitud.fechaSolicitud)}
          </p>
        </div>
      </div>
      {estadoLabel && (
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${estadoColor}`}>
            <Clock3 aria-hidden="true" className="size-4" />
            {estadoLabel}
          </span>
          <button
            type="button"
            onClick={onActualizar}
            disabled={cargando || actualizando}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#D8E1D2] px-3 py-2 text-sm font-semibold text-[#293724] transition hover:bg-[#F0F6ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#378044] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              aria-hidden="true"
              className={`size-4 ${actualizando ? 'animate-spin' : ''}`}
            />
            {actualizando ? 'Actualizando...' : 'Actualizar estado'}
          </button>
        </div>
      )}
    </section>
  )
}

export default SeguimientoResumen
