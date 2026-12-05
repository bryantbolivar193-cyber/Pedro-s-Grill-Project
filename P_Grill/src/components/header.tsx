
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  House,
  Mail,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react";
import { Btn_cotizacion } from "./btn_cotizacion";

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-espresso shadow-md">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex w-full flex-wrap items-center justify-between px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-12 lg:py-4"
      >
        <Link to="/" className="shrink-0" onClick={() => setIsMenuOpen(false)}>
          <img
            src="/images/favicon.ico"
            alt="Pedro's Grill"
            className="w-14 sm:w-20 lg:w-24"
          />
        </Link>

        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-md text-ivory transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hover lg:hidden"
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="size-6"
          >
            {isMenuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <ul
          id="primary-navigation"
          className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-col gap-1 border-t border-white/15 pt-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:pt-0`}
        >
          <li>
            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-3 font-semibold text-ivory transition-colors duration-300 hover:bg-white/10 hover:text-hover lg:whitespace-nowrap lg:px-0 lg:py-2 lg:hover:bg-transparent"
            >
              <House aria-hidden="true" className="size-4 shrink-0 text-hover" />
              Inicio
            </Link>
          </li>

          <li>
            <Link
              to="/servicios"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-3 font-semibold text-ivory transition-colors duration-300 hover:bg-white/10 hover:text-hover lg:whitespace-nowrap lg:px-0 lg:py-2 lg:hover:bg-transparent"
            >
              <UtensilsCrossed aria-hidden="true" className="size-4 shrink-0 text-hover" />
              Servicios
            </Link>
          </li>

          <li>
            <Link
              to="/nosotros"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-3 font-semibold text-ivory transition-colors duration-300 hover:bg-white/10 hover:text-hover lg:whitespace-nowrap lg:px-0 lg:py-2 lg:hover:bg-transparent"
            >
              <UsersRound aria-hidden="true" className="size-4 shrink-0 text-hover" />
              Nosotros
            </Link>
          </li>

          <li>
            <Link
              to="/contacto"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-3 font-semibold text-ivory transition-colors duration-300 hover:bg-white/10 hover:text-hover lg:whitespace-nowrap lg:px-0 lg:py-2 lg:hover:bg-transparent"
            >
              <Mail aria-hidden="true" className="size-4 shrink-0 text-hover" />
              Contacto
            </Link>
          </li>
          <li className="px-3 py-2 lg:px-0">
            <Btn_cotizacion />
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
