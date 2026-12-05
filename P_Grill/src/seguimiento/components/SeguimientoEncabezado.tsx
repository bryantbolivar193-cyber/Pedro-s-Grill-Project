import { House } from 'lucide-react'
import { Link } from 'react-router-dom'

function SeguimientoEncabezado() {
  return (
    <>
      <header className="z-10 flex min-h-14.5 items-center justify-between bg-[#293724] px-4 text-white shadow-md sm:px-8">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link to="/" className="shrink-0" aria-label="Pedro's Grill, inicio">
            <img
              src="/images/favicon.ico"
              alt="Pedro's Grill"
              className="h-14 w-18.5 object-contain"
            />
          </Link>
          <span aria-hidden="true" className="h-8 w-px bg-[#D9A653]" />
          <span className="font-Raleway text-sm italic text-[#F8F1E5] sm:text-base">
            Catering Empresarial
          </span>
        </div>
        <Link
          to="/"
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-md px-2 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F1B95D] sm:px-3"
        >
          <House aria-hidden="true" className="size-4" />
          <span className="hidden min-[360px]:inline">Inicio</span>
        </Link>
      </header>

      <section className="relative flex min-h-37.5 items-center overflow-hidden sm:min-h-42">
        <img
          src="/hero.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-[center_45%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-[#191F16]/90 via-[#191F16]/55 to-transparent"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 py-7 sm:px-8 lg:px-12">
          <div className="border-l-[5px] border-[#E6A94E] pl-4 sm:pl-6">
            <h1 className="font-Raleway text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
              Seguimiento de tu solicitud
            </h1>
            <p className="mt-1 max-w-xl font-Raleway text-sm italic leading-relaxed text-white/90 sm:text-base">
              En PEDRO’S GRILL, estamos comprometidos con brindarte
              <br className="hidden sm:block" /> el mejor servicio de alimentación empresarial.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

export default SeguimientoEncabezado
