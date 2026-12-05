export interface Solicitud {
  id: string
  nombreEmpresa: string
  nombreContacto: string
  correoEmpresa: string
  telefonoContacto: string
  cantidadEmpleados: number
  tipoAlimentacion: string[]
  frecuenciaServicio: string
  observaciones?: string
  estado: string
  fechaSolicitud: string
}

export const estadosSolicitud = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'respondida', label: 'Respondida' },
  { value: 'aprobada', label: 'Aprobada' },
  { value: 'rechazada', label: 'Rechazada' },
] as const
