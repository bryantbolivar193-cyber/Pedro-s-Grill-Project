import { Building2, PartyPopper, Utensils } from "lucide-react"

const benefits = [
  {
    Icon: Utensils,
    title: "Menús personalizados",
    description:
      "Propuestas gastronómicas adaptadas a las necesidades de cada organización.",
  },
  {
    Icon: Building2,
    title: "Alimentación empresarial",
    description:
      "Servicios periódicos de alimentación para empresas y sus colaboradores.",
  },
  {
    Icon: PartyPopper,
    title: "Eventos y reuniones",
    description:
      "Soluciones gastronómicas para encuentros corporativos y ocasiones especiales.",
  },
]

const QuoteBenefits = () => {
  return (
    <div className="flex flex-col">
      <div>
        <span className="text-sm font-bold uppercase tracking-widest text-[#A66D3F]">
          ¿Por qué elegirnos?
        </span>

        <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
          Una propuesta gastronómica pensada para tu empresa
        </h2>

        <p className="mt-5 leading-relaxed text-[#76675C]">
          Nos adaptamos a tus necesidades para ofrecer soluciones de
          alimentación empresarial, reuniones y eventos.
        </p>

        <div className="mt-10 space-y-8">
          {benefits.map(({ Icon, title, description }) => (
            <div key={title} className="flex gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EBD5BA] text-[#A66D3F]">
                <Icon aria-hidden="true" className="size-7" />
              </div>

              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#76675C]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <img
        src="/images/letra_Hero.png"
        alt="¡Hablemos de tu próximo evento!"
        className="mt-8 h-auto w-full max-w-80.5 self-center object-contain lg:mt-10 lg:self-start"
      />
    </div>
  )
}

export default QuoteBenefits
