
import type { Request, Response } from "express";

import type {
    EstadoSolicitud
} from "../models/contrato.model.js";
import { safeErrorDetails } from "../security/safe-error.js";

import {
    obtenerSolicitudesContrato,
    obtenerSolicitudContratoPorId,
    actualizarEstadoSolicitud
} from "../services/contrato.service.js";

// Estados permitidos para las solicitudes empresariales.

const estadosPermitidos: readonly EstadoSolicitud[] = [
    "pendiente",
    "en_revision",
    "respondida",
    "aprobada",
    "rechazada"
];

const formatoUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 1. Consultar todas las solicitudes empresariales.

export const listarSolicitudes = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const solicitudes = await obtenerSolicitudesContrato();

        res.status(200).json({
            status: "OK",
            message: "Solicitudes obtenidas correctamente.",
            total: solicitudes.length,
            data: solicitudes
        });

    } catch (error) {

        console.error(
            "Error al consultar las solicitudes:",
            safeErrorDetails(error),
        );

        res.status(500).json({
            status: "ERROR",
            message: "No fue posible consultar las solicitudes."
        });

    }
};

// 2. Consultar una solicitud por su identificador.

export const consultarSolicitud = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = req.params.id;

        if (
            !id ||
            typeof id !== "string" ||
            !formatoUUID.test(id)
        ) {
            res.status(400).json({
                status: "ERROR",
                message: "El identificador debe tener un formato UUID válido."
            });
            return;
        }

        const solicitud = await obtenerSolicitudContratoPorId(id);

        if (!solicitud) {
            res.status(404).json({
                status: "ERROR",
                message: "No se encontró la solicitud indicada."
            });
            return;
        }

        res.status(200).json({
            status: "OK",
            message: "Solicitud obtenida correctamente.",
            data: solicitud
        });

    } catch (error) {

        console.error(
            "Error al consultar la solicitud:",
            safeErrorDetails(error),
        );

        res.status(500).json({
            status: "ERROR",
            message: "No fue posible consultar la solicitud."
        });

    }
};

// 3. Actualizar el estado de una solicitud.

export const cambiarEstadoSolicitud = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = req.params.id;

        if (
            !id ||
            typeof id !== "string" ||
            !formatoUUID.test(id)
        ) {
            res.status(400).json({
                status: "ERROR",
                message: "El identificador debe tener un formato UUID válido."
            });
            return;
        }

        if (
            req.body === null ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            res.status(400).json({
                status: "ERROR",
                message: "El contenido de la solicitud no es válido."
            });
            return;
        }

        const datos = req.body as Record<string, unknown>;

        const estado = datos.estado;

        if (
            typeof estado !== "string" ||
            !estadosPermitidos.includes(estado as EstadoSolicitud)
        ) {
            res.status(400).json({
                status: "ERROR",
                message: "El estado proporcionado no es válido.",
                estadosPermitidos
            });
            return;
        }

        const solicitud = await actualizarEstadoSolicitud(
            id,
            estado as EstadoSolicitud
        );

        if (!solicitud) {
            res.status(404).json({
                status: "ERROR",
                message: "No se encontró la solicitud indicada."
            });
            return;
        }

        res.status(200).json({
            status: "OK",
            message: "Estado de la solicitud actualizado correctamente.",
            data: solicitud
        });

    } catch (error) {

        console.error(
            "Error al actualizar la solicitud:",
            safeErrorDetails(error),
        );

        res.status(500).json({
            status: "ERROR",
            message: "No fue posible actualizar el estado de la solicitud."
        });

    }
};
