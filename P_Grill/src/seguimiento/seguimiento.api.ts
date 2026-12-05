import { estadosSolicitud } from '../admin/types'
import { apiUrl } from '../config/api'
import type { DatosSeguimiento } from './seguimiento.types'

export async function obtenerDatosSeguimiento(
  token: string | undefined,
): Promise<DatosSeguimiento> {
  if (!token) {
    throw new Error('El enlace de seguimiento no contiene un token.')
  }

  const response = await fetch(
    apiUrl(`/api/seguimiento/${encodeURIComponent(token)}`),
  )

  if (!response.ok) {
    throw new Error('No se pudo consultar el enlace.')
  }

  const resultado = await response.json() as { data?: DatosSeguimiento }
  const datos = resultado.data
  const estadosValidos = estadosSolicitud.map(({ value }) => value)
  if (
    !datos?.id ||
    !datos.nombreEmpresa ||
    !estadosValidos.includes(datos.estado) ||
    !datos.fechaSolicitud ||
    !Number.isFinite(datos.cantidadEmpleados) ||
    !Array.isArray(datos.tipoAlimentacion) ||
    !datos.frecuenciaServicio
  ) {
    throw new Error('La respuesta de seguimiento no es válida.')
  }

  return datos
}
