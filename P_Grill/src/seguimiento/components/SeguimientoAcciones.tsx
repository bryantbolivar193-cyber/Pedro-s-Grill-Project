import { Check, House } from 'lucide-react'
import { Link } from 'react-router-dom'

function SeguimientoAcciones() {
  return (
    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
      <p className="flex flex-1 items-start gap-3 rounded-2xl bg-[#EAF2E4] px-4 py-3 text-sm leading-relaxed text-[#263426]">
        <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 rounded-full bg-[#378044] p-0.5 text-white" />
        Consulta este enlace para revisar el progreso y los detalles de tu solicitud.
      </p>
      <Link
        to="/"
        className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#293724] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#3A4B34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293724] sm:min-w-43.75"
      >
        <House aria-hidden="true" className="size-4" />
        Volver al inicio
      </Link>
    </div>
  )
}

export default SeguimientoAcciones
