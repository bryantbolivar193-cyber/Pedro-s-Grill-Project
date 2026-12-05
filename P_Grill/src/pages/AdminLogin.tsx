
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react'

import AdminLoginForm from '../admin/components/AdminLoginForm'

function AdminLogin() {
  return (
    <main className="grid min-h-screen bg-ivory lg:grid-cols-2">

      {/* LADO IZQUIERDO: IDENTIDAD DE PEDRO'S GRILL */}
      <section className="relative flex min-h-120 flex-col justify-between overflow-hidden px-7 py-10 sm:px-12 lg:min-h-screen lg:px-16 lg:py-12">

        {/* Fotografía de fondo */}
        <img
          src="/images/Hero_SC.png"
          alt="Gastronomía de Pedro's Grill"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Capa oscura para mejorar la lectura */}
        <div className="absolute inset-0 bg-linear-to-br from-[#10291F]/95 via-[#18382D]/85 to-espresso/75" />

        {/* Contenido */}
        <div className="relative z-10">

          {/* Logo y nombre */}
          <div className="flex items-center gap-4">

            <img
              src="/images/favicon.ico"
              alt="Logo Pedro's Grill"
              className="h-16 w-16 object-contain"
            />

            <div>
              <h1 className="font-Raleway text-2xl font-extrabold tracking-wide text-ivory sm:text-3xl">
                PEDRO'S GRILL
              </h1>

              <p className="mt-1 text-sm font-medium tracking-[0.18em] text-[#E8C99B]">
                CATERING EMPRESARIAL
              </p>
            </div>

          </div>

        </div>

        {/* Mensaje empresarial */}
        <div className="relative z-10 my-12 max-w-xl">

          <div className="mb-5 h-1 w-16 rounded-full bg-hover" />

          <h2 className="font-Raleway text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            Administración Empresarial
          </h2>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-xl">
            Gestiona tus solicitudes y servicios de alimentación corporativa
            desde un solo lugar.
          </p>

          <div className="mt-8 flex items-center gap-3 text-sm text-white/75">
            <ShieldCheck className="size-5 text-[#E8C99B]" />
            <span>Gestión exclusiva para personal autorizado</span>
          </div>

        </div>

        {/* Regresar al sitio público */}
        <div className="relative z-10">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-[#E8C99B]"
          >
            <ArrowLeft className="size-4" />
            Volver a PEDRO'S GRILL
          </Link>

        </div>

      </section>


      {/* LADO DERECHO: FORMULARIO DE ACCESO */}
      <section className="flex min-h-150 items-center justify-center bg-ivory px-6 py-14 sm:px-12 lg:min-h-screen lg:px-16">

        <div className="w-full max-w-md">

          {/* Encabezado del formulario */}
          <div className="mb-10 text-center">

            <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-forest-Green shadow-lg shadow-forest-Green/20">

              <ShieldCheck
                aria-hidden="true"
                className="size-10 text-ivory"
              />

            </div>

            <h2 className="font-Raleway text-3xl font-extrabold text-espresso sm:text-4xl">
              Panel Administrativo
            </h2>

            <p className="mt-3 text-base text-espresso/65">
              Inicia sesión para continuar
            </p>

            <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-caramel" />

          </div>


          {/* Formulario existente */}
          <AdminLoginForm />


          {/* Aviso de seguridad */}
          <div className="mt-9 flex items-center justify-center gap-3 border-t border-espresso/10 pt-6">

            <ShieldCheck className="size-5 shrink-0 text-caramel" />

            <p className="text-center text-sm font-medium text-espresso/65">
              Acceso restringido únicamente a personal autorizado.
            </p>

          </div>


          {/* Identidad inferior */}
          <div className="mt-10 text-center">

            <p className="font-Raleway text-sm font-bold tracking-wider text-forest-Green">
              PEDRO'S GRILL
            </p>

            <p className="mt-1 text-xs text-espresso/50">
              Alimentación de calidad para el éxito de tu empresa.
            </p>

          </div>

        </div>

      </section>

    </main>
  )
}

export default AdminLogin
