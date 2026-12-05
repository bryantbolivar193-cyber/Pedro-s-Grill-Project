

const ContactForm = () => {
    const fieldClassName = 
    "w-full rounded-lg border border-[#DED2C5] bg-[#FFFDFA] px-4 py-3 text-sm text-[#302016] outline-none transition placeholder:text-[#A99B8E] focus:border-[#A66D3F] focus:ring-2 focus:ring-[#A66D3F]/15"

    const labelClassName = 
    "mb-2 block text-sm font-semibold text-[#302016]"

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
    }

    return (
        <section className="h-full rounded-2xl border border-[#E9DED1] bg-white p-6 shadow-[0_8px_35px_rgba(48,32,22,0.07)] md:p-8 lg:p-10">
            <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A66D3F]">
                    Hablamos
                </span>

                <h2 className="mt-3 font-Raleway text-3xl font-extrabold text-espresso">
                    Envíanos un mensaje
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#76675C]">
                    Completa el siguiente formulario y nuestro equipo
                    se pondrá en contacto contigo.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Nombre y empresa */}
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="nombre" className={labelClassName}>
                            Nombre y apellido*
                        </label>

                        <input
                        id="nombre"
                        name="nombre"
                        type="text"
                        placeholder="Tu nombre completo"
                        autoComplete="name"
                        required
                        className={fieldClassName}
                        />
                    </div>

                    <div>
                        <label htmlFor="empresa" className={labelClassName}>
                            Nombre de la empresa*
                        </label>

                        <input
                        id="empresa"
                        name="empresa"
                        type="text"
                        placeholder="Nombre de tu empresa"
                        autoComplete="organization"
                        required
                        className={fieldClassName}
                        />
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="correo" className={labelClassName}>
                            Correo electrónico*
                        </label>

                        <input
                        id="correo"
                        name="correo"
                        type="email"
                        placeholder="correo@ejemplo.com"
                        autoComplete="email"
                        required
                        className={fieldClassName}
                        />
                    </div>
                    <div>
                        <label htmlFor="telefono" className={labelClassName}>
                            Teléfono*
                        </label>

                        <input
                        id="telefono"
                        name="telefono"
                        type="tel"
                        placeholder="+00 000 000 0000"
                        autoComplete="tel"
                        required
                        className={fieldClassName}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="asunto" className={labelClassName}>
                        Motivo de contacto
                    </label>

                    <select 
                    id="asunto"
                    name="asunto"
                    defaultValue=""
                    required
                    className={fieldClassName}
                    >
                        <option value="" disabled>
                            Selecciona el motivo de tu consulta
                        </option>

                        <option value="informacio-general">
                            Información general
                        </option>

                        <option value="servicios">
                            Información sobre servicios
                        </option> 
                        <option value="eventos">
                            Eventos y reuniones
                        </option>
                        <option value="comentarios">
                            Comentarios o sugerencias
                        </option>
                        <option value="otros">
                            Otros asuntos
                        </option>
                    </select>
                </div>

                <div>
                    <label htmlFor="mensaje" className={labelClassName}>
                        Tu mensaje *
                    </label>

                    <textarea 
                    id="mensaje"
                    name="mensaje" 
                    rows={5}
                    placeholder="Escribe aquí tu consulta o mensaje..."
                    required
                    className={`${fieldClassName} resize-y`}
                    />
                </div>

                <button
                type="submit"
                className="w-full rounded-lg bg-[#A66D3F] px-6 py-4 text-sm font-bold text-white transition duration-300 hover:bg-[#89552F] focus:outline-none focus:ring-2 focus:ring-[#A66D3F] focus:ring-offset-2"
                >
                    Enviar mensaje
                </button>

                <p className="text-center text-xs leading-relaxed text-[#89796C]">
                    Utilizaremos la información proporcionada únicamente
                    para atender tu consulta.
                </p>
            </form>
        </section>
    )
}

export default ContactForm
