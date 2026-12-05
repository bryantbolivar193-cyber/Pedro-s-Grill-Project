

const ContactChannels = () => {
    const channels = [
        {
            title: "Teléfono",
            description: "Comunícate directamente con nuestro equipo.",
            value: "+00 000 000 0000",
            href: "tel:+000000000000",
            icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                    className="h-6 w-6">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2
                     19.79 19.79 0 0 1-8.63-3.07
                     19.5 19.5 0 0 1-6-6
                     19.79 19.79 0 0 1-3.07-8.67
                     A2 2 0 0 1 4.11 2h3a2 2 0 0 1
                     2 1.72c.12.96.36 1.9.7 2.79
                     a2 2 0 0 1-.45 2.11L8.09 9.91
                     a16 16 0 0 0 6 6l1.27-1.27
                     a2 2 0 0 1 2.11-.45
                     c.89.34 1.83.58 2.79.7
                     A2 2 0 0 1 22 16.92z"
                    />
                </svg>
            ),
        },
        {
            title:"Correo electrónico",
            description:"Envíanos tus consultas y solicitudes.",
            value:"contacto@pedrosgrill.com",
            href:"mailto:contacto@pedrosgrill.com",
            icon:(
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                className="h-6 w-6"
                >
                    <rect x="3" y="5" width="18" height="14" rx="2"/>
                    <path d="m3 7 9 6 9-6"/>
                </svg>
            ),
        },

        {
            title:"Ubicación",
            description:"Conoce dónde estamos ubicados.",
            value:"Nuestra ubicación",
            href:"#ubicacion",
            icon:(
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                className="h-6 w-6"
                >
                    <circle cx="12" cy="10" r="2.5"/>
                    <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/>
                </svg>
            ),
        },

        {
            title:"Atención empresarial",
            description:"Estamos disponibles para atender tus necesidades",
            value:"Solicitar información",
            href:"/solicitar-cotizacion",
            icon:(
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                className="h-6 w-6"
                >
                    <rect x="3" y="7" width="18" height="14" rx="2"/>
                    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <path d="M3 12h18M10 12v2h4v-2"/>
                </svg>
            ),
        },
    ]

    return (
        <section className="w-full">
            <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A66D3F]">
                    Estamos para ayudarte
                </span>

                <h2 className="mt-3 font-Raleway text-3xl font-extrabold text-espresso md:text-4xl">
                    Nuestros canales de contacto
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#76675C] md:text-base">
                    Ponemos a tu disposición diferentes medios para que puedas
                    comunicarte con nuestros equipos.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                {channels.map((channel) => (
                    <a
                    key={channel.title} 
                    href={channel.href}
                    className="group flex min-h-42.5 flex-col rounded-xl border border-[#E9DED1] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-hover hover:shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-[#A66D3F] transition group-hover:bg-[#A66D3F] group-hover:text-white">
                                {channel.icon}
                            </div>

                            <h3 className="font-Raleway text-lg font-bold text-espresso">
                                {channel.title}
                            </h3>
                        </div>

                        <div className="mt-5">
                            <p className="text-sm leading-relaxed text-[#76675C]">
                                {channel.description}
                            </p>

                            <span className="mt-3 inline-block text-sm font-semibold text-[#A66D3F] transition group-hover:text-[#89552F]">
                                {channel.value}
                            </span>
                        </div>
                    </a>
                )
            )}

            </div>
        </section>
    )
}

export default ContactChannels
