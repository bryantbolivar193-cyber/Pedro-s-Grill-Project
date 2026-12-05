import {
  CalendarCheck,
  ChefHat,
  ConciergeBell,
  Handshake,
} from "lucide-react";
import { Link } from "react-router-dom";

const benefits = [
  { label: "Calidad Gastronómica", Icon: ChefHat },
  { label: "Compromiso Empresarial", Icon: Handshake },
  { label: "Planificación Personalizada", Icon: CalendarCheck },
  { label: "Servicio Confiable", Icon: ConciergeBell },
];

export const Hero = () => {
  return (
    <section className="relative flex min-h-152 w-full flex-col overflow-hidden sm:min-h-170">
        <img
          src="/hero.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-header/95 via-header/70 to-transparent"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
          <div className="w-full max-w-2xl">
            <div className="mb-5 flex items-center gap-3 sm:mb-6 sm:gap-4">
                <span className="h-0.75 w-8 shrink-0 bg-hover sm:w-12" />

                <span className="text-xs font-bold tracking-[0.18em] text-hover sm:text-base sm:tracking-[3px]">
                    TRADICIÓN VENEZOLANA
                </span>
            </div>

            <h1 className="font-Raleway text-4xl font-extrabold leading-[1.05] tracking-tight text-ivory min-[360px]:text-5xl sm:text-6xl lg:text-7xl">
                EL SABOR QUE
                <br />
                UNE A LAS
                <br />
                <span className="text-hover">
                    EMPRESAS
                </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/90 sm:mt-7 sm:text-lg">
              Soluciones gastronómicas para empresas,
              reuniones y eventos corporativos.
              Combinamos tradición, calidad y compromiso
              en cada servicio.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:flex-row sm:gap-4">
                <Link
                to="/servicios"
                className="w-full rounded-lg bg-caramel px-4 py-3 text-center text-sm font-bold text-white transition-all duration-300 hover:bg-hover sm:w-auto sm:px-7 sm:py-4 sm:text-base"
                >
                    CONOCE NUESTROS SERVICIOS →
                </Link>

                <Link
                to="/solicitar-cotizacion"
                className="w-full rounded-lg border border-hover/80 px-4 py-3 text-center text-sm font-bold text-ivory transition-all duration-300 hover:bg-hover/15 sm:w-auto sm:px-7 sm:py-4 sm:text-base"
                >
                SOLICITAR COTIZACION
                </Link>
            </div>


          </div>
        </div>

        <div className="relative z-10 w-full border-t border-white/20 bg-header/75 backdrop-blur-sm">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-2 items-stretch px-3 py-3 sm:grid-cols-4 sm:px-8 sm:py-6 lg:px-12">
                {benefits.map(({ label, Icon }, index) => (
                    <div
                    key={label}
                    className={`flex min-h-20 flex-col items-center justify-center gap-2 px-2 py-3 text-center sm:min-h-16 sm:flex-row sm:gap-3 ${
                        index !== 3 ? "sm:border-r sm:border-white/20" : ""
                    }`}
                    >
                        <Icon
                          aria-hidden="true"
                          className="size-7 shrink-0 text-hover sm:size-8"
                          strokeWidth={1.8}
                        />
                        <span className="block leading-5 text-xs font-semibold text-ivory sm:text-sm lg:text-base">
                            {label}
                        </span>

                    </div>
                ))}
            </div>
        </div>


    </section>    
  )
}

export default Hero
