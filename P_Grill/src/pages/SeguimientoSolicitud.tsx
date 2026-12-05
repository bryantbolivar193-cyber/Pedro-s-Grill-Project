import { useEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useParams } from 'react-router-dom'
import SeguimientoAcciones from '../seguimiento/components/SeguimientoAcciones'
import SeguimientoDetalles from '../seguimiento/components/SeguimientoDetalles'
import SeguimientoEncabezado from '../seguimiento/components/SeguimientoEncabezado'
import SeguimientoPie from '../seguimiento/components/SeguimientoPie'
import SeguimientoProgreso from '../seguimiento/components/SeguimientoProgreso'
import SeguimientoResumen from '../seguimiento/components/SeguimientoResumen'
import { obtenerDatosSeguimiento } from '../seguimiento/seguimiento.api'
import type {
  DatosSeguimiento,
  ResultadoConsulta,
} from '../seguimiento/seguimiento.types'

function SeguimientoSolicitud() {
  const { token } = useParams()
  const [resultadoConsulta, setResultadoConsulta] =
    useState<ResultadoConsulta | null>(null)
  const idConsulta = useRef(0)
  const consulta =
    resultadoConsulta?.token === token ? resultadoConsulta : null
  const cargando = !consulta || consulta.estado === 'cargando'
  const solicitud = consulta?.estado === 'listo' ? consulta.datos : null
  const actualizando =
    consulta?.estado === 'listo' && consulta.actualizando
  const error =
    consulta?.estado === 'error'
      ? consulta.mensaje
      : consulta?.estado === 'listo'
        ? consulta.error ?? ''
        : ''
  const mensajeActualizacion =
    consulta?.estado === 'listo'
      ? consulta.mensajeActualizacion ?? ''
      : ''

  const actualizarEstado = async (datosPrevios?: DatosSeguimiento) => {
    const consultaActual = ++idConsulta.current
    const esActualizacion = Boolean(datosPrevios)
    if (datosPrevios) {
      setResultadoConsulta({
        token,
        estado: 'listo',
        datos: datosPrevios,
        actualizando: true,
      })
    } else {
      setResultadoConsulta({ token, estado: 'cargando', actualizando: true })
    }

    try {
      const datos = await obtenerDatosSeguimiento(token)
      if (idConsulta.current !== consultaActual) return

      setResultadoConsulta({
        token,
        estado: 'listo',
        datos,
        actualizando: false,
        ...(esActualizacion && {
          mensajeActualizacion: 'Estado actualizado correctamente.',
        }),
      })
    } catch {
      if (idConsulta.current !== consultaActual) return
      const mensaje = esActualizacion
        ? 'No fue posible actualizar el estado. Intenta nuevamente.'
        : 'Este enlace no es válido o ya no está disponible.'
      setResultadoConsulta(
        datosPrevios
          ? {
              token,
              estado: 'listo',
              datos: datosPrevios,
              actualizando: false,
              error: mensaje,
            }
          : { token, estado: 'error', mensaje },
      )
    }
  }

  useEffect(() => {
    const consultaActual = ++idConsulta.current
    const cargarEstado = async () => {
      try {
        const datos = await obtenerDatosSeguimiento(token)
        if (idConsulta.current !== consultaActual) return
        setResultadoConsulta({
          token,
          estado: 'listo',
          datos,
          actualizando: false,
        })
      } catch {
        if (idConsulta.current !== consultaActual) return
        setResultadoConsulta({
          token,
          estado: 'error',
          mensaje: 'Este enlace no es válido o ya no está disponible.',
        })
      }
    }

    void cargarEstado()
    return () => {
      idConsulta.current += 1
    }
  }, [token])

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6ED] text-[#263426]">
      <SeguimientoEncabezado />
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-start px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
        <article className="w-full rounded-2xl border border-[#F0E9DF] bg-white p-4 shadow-[0_5px_18px_rgba(47,37,25,0.08)] sm:p-6">
          {solicitud ? (
            <>
              <SeguimientoResumen
                solicitud={solicitud}
                cargando={cargando}
                actualizando={actualizando}
                onActualizar={() => void actualizarEstado(solicitud)}
              />
              {error && (
                <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}
              {mensajeActualizacion && (
                <p className="mt-4 rounded-lg bg-[#EAF2E4] px-4 py-3 text-sm text-[#263426]" role="status">
                  {mensajeActualizacion}
                </p>
              )}
              <SeguimientoProgreso solicitud={solicitud} />
              <SeguimientoDetalles solicitud={solicitud} />
              <SeguimientoAcciones />
            </>
          ) : cargando ? (
            <p className="my-7 rounded-xl bg-[#F8F3ED] p-5 text-center text-[#665344]" role="status">
              Consultando estado...
            </p>
          ) : error ? (
            <div className="my-7 rounded-xl bg-red-50 p-5 text-center text-red-700" role="alert">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => void actualizarEstado()}
                disabled={cargando}
                className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`size-4 ${cargando ? 'animate-spin' : ''}`}
                />
                {cargando ? 'Consultando...' : 'Intentar nuevamente'}
              </button>
            </div>
          ) : (
            <p className="my-7 rounded-xl bg-red-50 p-5 text-center text-red-700" role="alert">
              No fue posible mostrar el estado de la solicitud.
            </p>
          )}
        </article>
      </main>
      <SeguimientoPie />
    </div>
  )
}

export default SeguimientoSolicitud
