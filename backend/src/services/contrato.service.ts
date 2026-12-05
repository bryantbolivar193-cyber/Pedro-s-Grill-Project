
import { randomUUID } from "node:crypto";

import { pool } from "../config/database.js";

import type {
    NuevaSolicitudContrato,
    SolicitudContrato,
    EstadoSolicitud
} from "../models/contrato.model.js";

// Estructura de los registros recibidos desde PostgreSQL.

interface SolicitudContratoDB {
    id: string;
    nombre_empresa: string;
    nombre_contacto: string;
    correo_empresa: string;
    telefono_contacto: string;
    cantidad_empleados: number;
    tipo_alimentacion: string[];
    frecuencia_servicio: string;
    observaciones: string | null;
    estado: EstadoSolicitud;
    fecha_solicitud: Date;
}

// Convertir un registro de PostgreSQL al modelo de TypeScript.

function convertirSolicitud(
    solicitud: SolicitudContratoDB
): SolicitudContrato {

    return {
        id: solicitud.id,
        nombreEmpresa: solicitud.nombre_empresa,
        nombreContacto: solicitud.nombre_contacto,
        correoEmpresa: solicitud.correo_empresa,
        telefonoContacto: solicitud.telefono_contacto,
        cantidadEmpleados: solicitud.cantidad_empleados,
        tipoAlimentacion: solicitud.tipo_alimentacion as SolicitudContrato["tipoAlimentacion"],
        frecuenciaServicio: solicitud.frecuencia_servicio as SolicitudContrato["frecuenciaServicio"],
        ...(solicitud.observaciones !== null && {
            observaciones: solicitud.observaciones
        }),
        estado: solicitud.estado,
        fechaSolicitud: solicitud.fecha_solicitud.toISOString()
    };
}

// 1. Registrar una nueva solicitud empresarial.

export const crearSolicitudContrato = async (
    datos: NuevaSolicitudContrato
): Promise<SolicitudContrato> => {

    const id = randomUUID();

    const consulta = `
        INSERT INTO solicitudes_contrato (
            id,
            nombre_empresa,
            nombre_contacto,
            correo_empresa,
            telefono_contacto,
            cantidad_empleados,
            tipo_alimentacion,
            frecuencia_servicio,
            observaciones
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
    `;

    const valores = [
        id,
        datos.nombreEmpresa,
        datos.nombreContacto,
        datos.correoEmpresa,
        datos.telefonoContacto,
        datos.cantidadEmpleados,
        datos.tipoAlimentacion,
        datos.frecuenciaServicio,
        datos.observaciones ?? null
    ];

    const resultado = await pool.query<SolicitudContratoDB>(
        consulta,
        valores
    );

    const solicitud = resultado.rows[0];

    if (!solicitud) {
        throw new Error("No se pudo guardar la solicitud de contrato.");
    }

    return convertirSolicitud(solicitud);
};

// 2. Consultar todas las solicitudes empresariales.

export const obtenerSolicitudesContrato = async (
): Promise<SolicitudContrato[]> => {

    const consulta = `
        SELECT *
        FROM solicitudes_contrato
        ORDER BY fecha_solicitud DESC;
    `;

    const resultado = await pool.query<SolicitudContratoDB>(
        consulta
    );

    return resultado.rows.map(convertirSolicitud);
};

// 3. Consultar una solicitud por su identificador.

export const obtenerSolicitudContratoPorId = async (
    id: string
): Promise<SolicitudContrato | null> => {

    const consulta = `
        SELECT *
        FROM solicitudes_contrato
        WHERE id = $1
        LIMIT 1;
    `;

    const resultado = await pool.query<SolicitudContratoDB>(
        consulta,
        [id]
    );

    const solicitud = resultado.rows[0];

    if (!solicitud) {
        return null;
    }

    return convertirSolicitud(solicitud);
};

// 4. Actualizar el estado de una solicitud empresarial.

export const actualizarEstadoSolicitud = async (
    id: string,
    estado: EstadoSolicitud
): Promise<SolicitudContrato | null> => {

    const consulta = `
        UPDATE solicitudes_contrato
        SET estado = $1
        WHERE id = $2
        RETURNING *;
    `;

    const resultado = await pool.query<SolicitudContratoDB>(
        consulta,
        [estado, id]
    );

    const solicitud = resultado.rows[0];

    if (!solicitud) {
        return null;
    }

    return convertirSolicitud(solicitud);
};
