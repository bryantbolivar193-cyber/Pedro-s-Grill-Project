import { useState, type FormEvent } from "react"
import {
  Building2,
  CalendarDays,
  ClipboardList,
  Mail,
  MessageSquareText,
  Phone,
  Repeat2,
  Send,
  UserRound,
  UsersRound,
} from "lucide-react"
import { apiUrl } from "../config/api"

type TipoAlimentacion =
  | "desayuno"
  | "almuerzo"
  | "cena"
  | "refrigerios"
  | "combinado"

type FrecuenciaServicio = "diario" | "semanal" | "mensual" | "ocasional"

type SubmitFeedback = {
  type: "success" | "error"
  message: string
}

interface SolicitudContratoPayload {
  nombreEmpresa: string
  nombreContacto: string
  correoEmpresa: string
  telefonoContacto: string
  cantidadEmpleados: number
  tipoAlimentacion: TipoAlimentacion[]
  frecuenciaServicio: FrecuenciaServicio
  observaciones?: string
}

function getFormString(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

const tiposAlimentacion: { value: TipoAlimentacion; label: string }[] = [
  { value: "desayuno", label: "Desayuno" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "cena", label: "Cena" },
  { value: "refrigerios", label: "Refrigerios" },
  { value: "combinado", label: "Combinado" },
]

const fieldClassName =
  "w-full rounded-lg border border-[#DED2C5] bg-[#FFFDFA] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A66D3F] focus:ring-2 focus:ring-[#A66D3F]/15"

const fieldIconClassName =
  "pointer-events-none absolute left-4 top-[calc(50%+0.5rem)] size-4 -translate-y-1/2 text-[#A66D3F]"

const QuoteForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    setFeedback(null)
    const form = event.currentTarget
    const formData = new FormData(form)
    const tipoAlimentacion = formData
      .getAll("tipoAlimentacion")
      .filter((value): value is string => typeof value === "string") as TipoAlimentacion[]

    if (tipoAlimentacion.length === 0) {
      const firstOption = form.querySelector<HTMLInputElement>(
        'input[name="tipoAlimentacion"]',
      )
      firstOption?.setCustomValidity("Selecciona al menos un tipo de alimentación.")
      firstOption?.reportValidity()
      return
    }

    form
      .querySelector<HTMLInputElement>('input[name="tipoAlimentacion"]')
      ?.setCustomValidity("")

    const frecuenciaServicio = getFormString(
      formData,
      "frecuenciaServicio",
    ) as FrecuenciaServicio
    const cantidadEmpleados = Number(
      getFormString(formData, "cantidadEmpleados"),
    )
    const fechaServicio = getFormString(formData, "fechaServicio")
    const detalles = getFormString(formData, "observaciones").trim()
    const observaciones = [
      detalles,
      fechaServicio ? `Fecha estimada del servicio: ${fechaServicio}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    const payload: SolicitudContratoPayload = {
      nombreEmpresa: getFormString(formData, "nombreEmpresa").trim(),
      nombreContacto: getFormString(formData, "nombreContacto").trim(),
      correoEmpresa: getFormString(formData, "correoEmpresa").trim(),
      telefonoContacto: getFormString(formData, "telefonoContacto").trim(),
      cantidadEmpleados,
      tipoAlimentacion,
      frecuenciaServicio,
      ...(observaciones && { observaciones }),
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(apiUrl("/api/contratos"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorBody: unknown = await response.json().catch(() => null)
        const defaultMessage = `No se pudo enviar la solicitud (HTTP ${response.status}).`
        let errorMessage = defaultMessage

        if (errorBody && typeof errorBody === "object") {
          const body = errorBody as Record<string, unknown>
          if (typeof body.message === "string") {
            errorMessage = body.message
          }
          if (
            Array.isArray(body.errors) &&
            body.errors.every((item) => typeof item === "string")
          ) {
            errorMessage = body.errors.join(" ")
          }
        }

        console.error(
          `La API rechazó la solicitud de contrato (${response.status} ${response.statusText}).`,
          errorBody,
        )
        setFeedback({ type: "error", message: errorMessage })
        return
      }

      console.info("Solicitud de contrato recibida por la API.")
      form.reset()
      setFeedback({ type: "success", message: "Enviado correctamente." })
    } catch (error) {
      console.error("No se pudo enviar la solicitud de contrato:", error)
      setFeedback({
        type: "error",
        message: "No se pudo conectar con el servidor. Inténtalo nuevamente.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl border border-[#E9DED1] bg-white p-6 shadow-[0_8px_35px_rgba(48,32,22,0.07)] md:p-10">
      <div className="mb-8">
        <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[#A66D3F]">
          <ClipboardList aria-hidden="true" className="size-4" />
          Hablemos de tu Proyecto
        </span>

        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Completa el formulario
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#76675C]">
          Proporciónanos algunos detalles y prepararemos una propuesta acorde a
          tus requerimientos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="mb-4 border-b border-[#EDE3D8] pb-3 text-sm font-bold uppercase tracking-wider">
            Información de contacto
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative">
              <label htmlFor="nombreEmpresa" className="mb-2 block text-sm font-semibold">
                Nombre de la empresa
              </label>
              <Building2 aria-hidden="true" className={fieldIconClassName} />
              <input
                id="nombreEmpresa"
                name="nombreEmpresa"
                type="text"
                placeholder="Nombre de tu empresa"
                autoComplete="organization"
                required
                className={fieldClassName}
              />
            </div>

            <div className="relative">
              <label htmlFor="nombreContacto" className="mb-2 block text-sm font-semibold">
                Nombre de contacto
              </label>
              <UserRound aria-hidden="true" className={fieldIconClassName} />
              <input
                id="nombreContacto"
                name="nombreContacto"
                type="text"
                placeholder="Nombre y apellido"
                autoComplete="name"
                required
                className={fieldClassName}
              />
            </div>

            <div className="relative">
              <label htmlFor="correoEmpresa" className="mb-2 block text-sm font-semibold">
                Correo electrónico
              </label>
              <Mail aria-hidden="true" className={fieldIconClassName} />
              <input
                id="correoEmpresa"
                name="correoEmpresa"
                type="email"
                placeholder="correo@empresa.com"
                autoComplete="email"
                required
                className={fieldClassName}
              />
            </div>

            <div className="relative">
              <label htmlFor="telefonoContacto" className="mb-2 block text-sm font-semibold">
                Teléfono de contacto
              </label>
              <Phone aria-hidden="true" className={fieldIconClassName} />
              <input
                id="telefonoContacto"
                name="telefonoContacto"
                type="tel"
                placeholder="+00 000 000 0000"
                autoComplete="tel"
                required
                className={fieldClassName}
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-4 border-b border-[#EDE3D8] pb-3 text-sm font-bold uppercase tracking-wider">
            Detalles del servicio
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-semibold">
                ¿Qué tipos de alimentación necesitas? *
              </legend>
              <div className="grid gap-3 rounded-lg border border-[#DED2C5] bg-[#FFFDFA] p-4 sm:grid-cols-2">
                {tiposAlimentacion.map(({ value, label }) => (
                  <label key={value} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="tipoAlimentacion"
                      value={value}
                      onChange={(changeEvent) =>
                        changeEvent.currentTarget.form
                          ?.querySelector<HTMLInputElement>(
                            'input[name="tipoAlimentacion"]',
                          )
                          ?.setCustomValidity("")
                      }
                      className="size-4 accent-[#A66D3F]"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="relative">
              <label htmlFor="cantidadEmpleados" className="mb-2 block text-sm font-semibold">
                Número aproximado de personas
              </label>
              <UsersRound aria-hidden="true" className={fieldIconClassName} />
              <input
                id="cantidadEmpleados"
                name="cantidadEmpleados"
                type="number"
                min="1"
                placeholder="Ej. 50"
                required
                className={fieldClassName}
              />
            </div>

            <div className="relative">
              <label htmlFor="fechaServicio" className="mb-2 block text-sm font-semibold">
                Fecha estimada del servicio
              </label>
              <CalendarDays aria-hidden="true" className={fieldIconClassName} />
              <input
                id="fechaServicio"
                name="fechaServicio"
                type="date"
                className={fieldClassName}
              />
            </div>

            <div className="relative sm:col-span-2">
              <label htmlFor="frecuenciaServicio" className="mb-2 block text-sm font-semibold">
                Frecuencia del servicio
              </label>
              <Repeat2 aria-hidden="true" className={fieldIconClassName} />
              <select
                name="frecuenciaServicio"
                id="frecuenciaServicio"
                defaultValue=""
                required
                className={fieldClassName}
              >
                <option value="" disabled>
                  Selecciona una frecuencia
                </option>
                <option value="ocasional">Ocasional</option>
                <option value="diario">Diario</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
              </select>
            </div>

            <div className="relative sm:col-span-2">
              <label htmlFor="detalles" className="mb-2 block text-sm font-semibold">
                Cuéntanos sobre tus requerimientos *
              </label>
              <MessageSquareText
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-11 size-4 text-[#A66D3F]"
              />
              <textarea
                name="observaciones"
                id="observaciones"
                rows={4}
                required
                placeholder="Describe qué tipo de alimentación necesitas, características del evento u otros detalles importantes..."
                className="w-full resize-y rounded-lg border border-[#DED2C5] bg-[#FFFDFA] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A66D3F] focus:ring-2 focus:ring-[#A66D3F]/15"
              />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#A66D3F] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#89552F] focus:outline-none focus:ring-2 focus:ring-[#A66D3F] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Send aria-hidden="true" className="size-4" />
            {isSubmitting ? "Enviando..." : "Enviar solicitud"}
          </button>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              aria-live="polite"
              className={`mt-4 rounded-lg px-4 py-3 text-center text-sm ${
                feedback.type === "success"
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {feedback.message}
            </p>
          )}

          <p className="mt-4 text-center text-xs leading-relaxed text-[#89796C]">
            Al enviar tu solicitud, nuestro equipo podrá utilizar los datos
            proporcionados para preparar una propuesta comercial.
          </p>
        </div>
      </form>
    </div>
  )
}

export default QuoteForm
