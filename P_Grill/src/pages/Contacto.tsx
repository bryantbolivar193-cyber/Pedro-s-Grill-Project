import ContactChannels from "../components/contact_channels"
import ContactForm from "../components/contact_form"

const Contacto = () => {
  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 flex-col bg-[#F7F0E7] text-espresso">
      <section className="relative flex min-h-87.5 items-center overflow-hidden bg-espresso md:min-h-100">
        <img
          src="/images/Contact.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-[#21160F]/90 via-espresso/75 to-espresso/35"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 md:px-12 lg:py-24">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-hover">
            PEDRO&apos;S GRILL
          </span>

          <h1 className="mt-5 font-Raleway text-4xl font-extrabold leading-tight text-white md:text-6xl">
            Contáctanos
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 md:text-xl">
            Estamos aquí para escucharte. Comunícate con nosotros y descubre
            cómo podemos ayudarte con tus necesidades gastronómicas
            empresariales.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-10 px-6 py-16 md:px-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:py-20">

        <div>
          <ContactChannels/>
        </div>

        <div>
          <ContactForm/>
        </div>
      </section>

      <section
      id="ubicacion"
      className="border-t border-[#E9DED1] bg-cream/60"
      >
        <div className="mx-auto max-w-7xl px-6 py-14 md:px-12">

          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A66D3F]">
              Encuéntranos
            </span>

            <h2 className="mt-3 font-Raleway text-3xl font-extrabold text-espresso">
              Nuestra ubicación
            </h2>

            <p className="my-3 text-sm text-[#76675C]">
              Próximamente podrás consultar nuestra ubicación en el mapa
            </p>
          </div>

          <div className="flex min-h-65 items-center justify-center rounded-2xl border border-[#E0D2C2] bg-[#E9DED1] p-6 text-center">

            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-espresso text-white">
                <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8"
                >
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
                  <circle cx="12" cy="10" r="2.5"/>
                </svg>
              </div>

              <h3 className="mt-5 font-Raleway text-xl font-bold text-espresso">
                PEDRO&apos;S GRILL
              </h3>

              <p className="mt-2 text-sm text-[#76675C]">
                Información de ubicación próximamente.
              </p>

            </div>
          </div>
        </div>

      </section>

    </div>
  )
}

export default Contacto
