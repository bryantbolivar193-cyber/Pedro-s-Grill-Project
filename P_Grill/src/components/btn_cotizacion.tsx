
import { ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";

export const Btn_cotizacion = () => {
  return (
    <Link
      to="/solicitar-cotizacion"
      className="flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-caramel px-4 py-3 text-center font-semibold text-white transition-colors duration-300 hover:bg-hover lg:px-5"
    >
      <ClipboardList aria-hidden="true" className="size-4 shrink-0" />
      Solicitar cotización
    </Link>
  )
}

export default Btn_cotizacion
