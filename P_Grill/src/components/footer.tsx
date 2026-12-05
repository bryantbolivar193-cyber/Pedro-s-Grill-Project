import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="w-full border-t border-white/10 bg-espresso">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-center gap-4 px-4 py-6 sm:px-8 lg:px-12">
        <Link to="/" className="shrink-0" aria-label="Pedro's Grill, inicio">
          <img
            src="/images/favicon.ico"
            alt="Pedro's Grill"
            className="w-16"
          />
        </Link>
        <p className="text-center text-sm text-ivory/80">
          © 2026 Pedro's Grill. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}

export default Footer
