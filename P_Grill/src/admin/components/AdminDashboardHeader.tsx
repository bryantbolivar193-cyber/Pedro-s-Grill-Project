import { LayoutDashboard, LogOut, Moon, Sun, Utensils } from 'lucide-react'

interface AdminDashboardHeaderProps {
  modoOscuro: boolean
  cerrandoSesion: boolean
  onCambiarTema: () => void
  onCerrarSesion: () => void
}

function AdminDashboardHeader({
  modoOscuro,
  cerrandoSesion,
  onCambiarTema,
  onCerrarSesion,
}: AdminDashboardHeaderProps) {
  const navClass = modoOscuro
    ? 'text-[#E8D5C0] hover:bg-white/10'
    : 'text-[#E8D5C0] hover:bg-white/10'

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-espresso px-4 py-3 text-white shadow-md lg:hidden">
        <a href="#inicio" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-caramel text-white">
            <Utensils aria-hidden="true" className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-wide">PEDRO’S GRILL</span>
            <span className="block text-xs text-[#E8D5C0]">Panel administrativo</span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCambiarTema}
            aria-label={modoOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={modoOscuro}
            className="flex size-10 items-center justify-center rounded-lg text-ivory transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover"
          >
            {modoOscuro ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
          </button>
          <button
            type="button"
            onClick={onCerrarSesion}
            disabled={cerrandoSesion}
            aria-label={cerrandoSesion ? 'Cerrando sesión' : 'Cerrar sesión'}
            className="flex size-10 items-center justify-center rounded-lg text-ivory transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="size-5" />
          </button>
        </div>
      </header>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#17372D] px-4 py-6 text-white shadow-xl lg:flex">
        <a href="#inicio" className="mb-10 flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-[#244A3D] text-[#E8C08A]">
            <Utensils aria-hidden="true" className="size-7" />
          </span>
          <span className="mt-3 text-xl font-bold tracking-wide">PEDRO’S GRILL</span>
          <span className="mt-1 text-sm text-[#D8C6AF]">Catering Empresarial</span>
        </a>

        <nav aria-label="Navegación administrativa" className="space-y-2">
          <a
            href="#inicio"
            className={`flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${navClass}`}
          >
            <LayoutDashboard aria-hidden="true" className="size-5" />
            Resumen
          </a>
          <a
            href="#solicitudes"
            className={`flex items-center gap-3 rounded-xl bg-caramel px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-hover`}
          >
            <Utensils aria-hidden="true" className="size-5" />
            Solicitudes
          </a>
        </nav>

        <div className="mt-auto space-y-3 border-t border-white/15 pt-5">
          <div className="flex items-center gap-3 px-2">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#F3E5D2] text-sm font-bold text-espresso">AD</span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Administrador</span>
              <span className="block truncate text-xs text-[#D8C6AF]">PEDRO’S GRILL</span>
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCambiarTema}
              aria-pressed={modoOscuro}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-sm text-[#F4EBDD] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover"
            >
              {modoOscuro ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
              {modoOscuro ? 'Claro' : 'Oscuro'}
            </button>
            <button
              type="button"
              onClick={onCerrarSesion}
              disabled={cerrandoSesion}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-sm text-[#F4EBDD] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover disabled:opacity-60"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Salir
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default AdminDashboardHeader
