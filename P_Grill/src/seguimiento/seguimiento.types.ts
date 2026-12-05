import { estadosSolicitud } from '../admin/types'

export type EstadoSolicitud = (typeof estadosSolicitud)[number]['value']

export interface DatosSeguimiento {
  id: string
  nombreEmpresa: string
  estado: EstadoSolicitud
  fechaSolicitud: string
  cantidadEmpleados: number
  tipoAlimentacion: string[]
  frecuenciaServicio: string
  observaciones: string | null
}

export type ResultadoConsulta =
  | {
      token: string | undefined
      estado: 'cargando'
      actualizando: boolean
    }
  | {
      token: string | undefined
      estado: 'error'
      mensaje: string
    }
  | {
      token: string | undefined
      estado: 'listo'
      datos: DatosSeguimiento
      actualizando: boolean
      error?: string
      mensajeActualizacion?: string
    }
