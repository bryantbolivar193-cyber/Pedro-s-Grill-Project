import type { EstadoSolicitud } from './seguimiento.types'

export const etiquetasAlimentacion: Record<string, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  refrigerios: 'Refrigerios',
  combinado: 'Combinado',
}

export const etiquetasFrecuencia: Record<string, string> = {
  diario: 'Diario',
  semanal: 'Semanal',
  mensual: 'Mensual',
  ocasional: 'Ocasional',
}

export const pasosSeguimiento = [
  'Solicitud recibida',
  'En revisión',
  'Respuesta enviada',
  'Servicio confirmado',
]

export const indicePorEstado: Record<EstadoSolicitud, number> = {
  pendiente: 0,
  en_revision: 1,
  respondida: 2,
  aprobada: 3,
  rechazada: 3,
}

export const detalleEstadoActual: Record<EstadoSolicitud, string> = {
  pendiente: 'Pendiente de revisión',
  en_revision: 'Actualmente en proceso',
  respondida: 'Respuesta enviada',
  aprobada: 'Solicitud aprobada',
  rechazada: 'Solicitud cerrada',
}

export function formatearFecha(fecha: string): string {
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return 'Fecha de envío no disponible'

  return new Intl.DateTimeFormat('es-VE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(valor)
}
