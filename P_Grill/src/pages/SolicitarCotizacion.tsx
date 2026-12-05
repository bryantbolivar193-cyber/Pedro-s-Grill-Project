import QuoteBenefits from "../components/quote_benefits"
import QuoteForm from "../components/quote_form"

const SolicitarCotizacion = () => {
  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 flex-col bg-[#F7F0E7] text-espresso">
      <section className="relative overflow-hidden bg-espresso">
        <img
          src="/images/Hero_SC.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-[#21160F]/90 via-espresso/75 to-espresso/35"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 py-24 md:px-12 lg:py-28">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-hover">
            PEDRO&apos;S GRILL
          </span>

          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-white md:text-6xl">
            Solicitar cotización
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream md:text-xl">
            Cuéntanos qué necesitas y prepararemos una propuesta gastronómica
            adaptada a las necesidades de tu empresa.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl flex-1 gap-12 px-6 py-16 md:px-12 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16 lg:py-24">
        <QuoteBenefits />
        <QuoteForm />
      </section>
    </div>
  )
}

export default SolicitarCotizacion
