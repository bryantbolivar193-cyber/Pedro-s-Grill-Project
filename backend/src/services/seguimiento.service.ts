import { createHash, randomBytes } from "node:crypto";
import { pool } from "../config/database.js";
import type { EstadoSolicitud } from "../models/contrato.model.js";

const TOKEN_EXPIRATION_DAYS = 30;

export interface SolicitudSeguimiento {
    id: string;
    nombreEmpresa: string;
    estado: EstadoSolicitud;
    fechaSolicitud: string;
    cantidadEmpleados: number;
    tipoAlimentacion: string[];
    frecuenciaServicio: string;
    observaciones: string | null;
}

export interface EnlaceSeguimientoCreado {
    token: string;
    expiresAt: string;
}

function hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

export async function crearEnlaceSeguimiento(
    solicitudId: string,
): Promise<EnlaceSeguimientoCreado | null> {
    const token = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(token);
    const result = await pool.query<{ expires_at: Date }>(
        `INSERT INTO public.solicitud_tracking_links (
            solicitud_id,
            token_hash,
            expires_at,
            revoked_at
        )
        SELECT id, $2, now() + ($3 * interval '1 day'), NULL
        FROM public.solicitudes_contrato
        WHERE id = $1
        ON CONFLICT (solicitud_id) DO UPDATE
        SET token_hash = EXCLUDED.token_hash,
            created_at = now(),
            expires_at = EXCLUDED.expires_at,
            revoked_at = NULL
        RETURNING expires_at`,
        [solicitudId, tokenHash, TOKEN_EXPIRATION_DAYS],
    );

    const row = result.rows[0];
    if (!row) {
        return null;
    }

    return {
        token,
        expiresAt: row.expires_at.toISOString(),
    };
}

export async function revocarEnlaceSeguimiento(
    solicitudId: string,
): Promise<void> {
    await pool.query(
        `UPDATE public.solicitud_tracking_links
         SET revoked_at = now()
         WHERE solicitud_id = $1 AND revoked_at IS NULL`,
        [solicitudId],
    );
}

export async function obtenerSolicitudPorToken(
    token: string,
): Promise<SolicitudSeguimiento | null> {
    const result = await pool.query<{
        id: string;
        nombre_empresa: string;
        estado: EstadoSolicitud;
        fecha_solicitud: Date;
        cantidad_empleados: number;
        tipo_alimentacion: string[];
        frecuencia_servicio: string;
        observaciones: string | null;
    }>(
        `SELECT s.id, s.nombre_empresa, s.estado, s.fecha_solicitud,
                s.cantidad_empleados, s.tipo_alimentacion,
                s.frecuencia_servicio, s.observaciones
         FROM public.solicitud_tracking_links AS link
         JOIN public.solicitudes_contrato AS s
           ON s.id = link.solicitud_id
         WHERE link.token_hash = $1
           AND link.revoked_at IS NULL
           AND link.expires_at > now()
         LIMIT 1`,
        [hashToken(token)],
    );

    const row = result.rows[0];
    return row
        ? {
            id: row.id,
            nombreEmpresa: row.nombre_empresa,
            estado: row.estado,
            fechaSolicitud: row.fecha_solicitud.toISOString(),
            cantidadEmpleados: row.cantidad_empleados,
            tipoAlimentacion: row.tipo_alimentacion,
            frecuenciaServicio: row.frecuencia_servicio,
            observaciones: row.observaciones,
        }
        : null;
}
