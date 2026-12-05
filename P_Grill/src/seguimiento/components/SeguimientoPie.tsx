import { Link } from 'react-router-dom'

function SeguimientoPie() {
  return (
    <footer className="bg-[#293724] px-4 py-4 text-white sm:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-4 sm:justify-between">
        <Link to="/" className="flex items-center gap-4" aria-label="Pedro's Grill, inicio">
          <img
            src="/images/favicon.ico"
            alt=""
            aria-hidden="true"
            className="h-14 w-18.5 object-contain"
          />
          <span aria-hidden="true" className="hidden h-9 w-px bg-[#D9A653] sm:block" />
          <span className="font-Raleway text-lg italic text-[#F8F1E5]">
            Sabor que impulsa tu empresa
          </span>
        </Link>
      </div>
    </footer>
  )
}

export default SeguimientoPie
