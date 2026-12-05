import { Check } from 'lucide-react'
import type { DatosSeguimiento } from '../seguimiento.types'
import {
  detalleEstadoActual,
  formatearFecha,
  indicePorEstado,
  pasosSeguimiento,
} from '../seguimiento.utils'

interface SeguimientoProgresoProps {
  solicitud: DatosSeguimiento
}

function SeguimientoProgreso({ solicitud }: SeguimientoProgresoProps) {
  const esRechazada = solicitud.estado === 'rechazada'
  const pasos = esRechazada
    ? [...pasosSeguimiento.slice(0, -1), 'Solicitud rechazada']
    : pasosSeguimiento
  const indiceActivo = indicePorEstado[solicitud.estado]
  const progreso = (indiceActivo / (pasos.length - 1)) * 100

  return (
    <section className="py-4 sm:py-5" aria-labelledby="progreso-solicitud">
      <h3 id="progreso-solicitud" className="mb-4 text-base font-extrabold sm:text-lg">
        Progreso de tu solicitud
      </h3>
      <ol className="relative grid gap-2 sm:grid-cols-4 sm:gap-0">
        <div
          aria-hidden="true"
          className="absolute bottom-5 left-4.75 top-5 w-0.5 bg-[#E4E4E1] sm:bottom-auto sm:left-[12.5%] sm:right-[12.5%] sm:top-5 sm:h-0.5 sm:w-auto"
        >
          <span
            className={`absolute left-0 top-0 hidden h-full bg-[#378044] transition-all sm:block ${
              esRechazada ? 'bg-red-500' : ''
            }`}
            style={{ width: `${progreso}%` }}
          />
        </div>
        {pasos.map((paso, index) => {
          const completado = index < indiceActivo
          const actual = index === indiceActivo
          const pasoRechazado = esRechazada && actual
          const circulo = pasoRechazado
            ? 'bg-red-600 text-white'
            : completado || actual
              ? 'bg-[#378044] text-white'
              : 'bg-[#888B89] text-white'

          return (
            <li
              key={paso}
              className={`relative z-1 flex items-center gap-3 rounded-xl px-2 py-2 sm:min-w-0 sm:flex-col sm:gap-2 sm:px-1 sm:py-1 sm:text-center ${
                actual
                  ? pasoRechazado
                    ? 'sm:bg-red-50'
                    : 'sm:bg-[#F0F6ED]'
                  : ''
              }`}
              aria-current={actual ? 'step' : undefined}
            >
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm sm:size-8 ${circulo}`}>
                {completado ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="min-w-0 sm:block">
                <span className={`block text-sm font-bold ${pasoRechazado ? 'text-red-700' : ''}`}>
                  {paso}
                </span>
                <span className={`mt-0.5 block text-xs ${
                  actual
                    ? pasoRechazado ? 'text-red-700' : 'font-semibold text-[#347244]'
                    : 'text-[#777A78]'
                }`}>
                  {actual
                    ? detalleEstadoActual[solicitud.estado]
                    : completado
                      ? index === 0
                        ? formatearFecha(solicitud.fechaSolicitud)
                        : 'Completada'
                      : 'Pendiente'}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default SeguimientoProgreso
