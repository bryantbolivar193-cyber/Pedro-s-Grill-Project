import type { Request, Response } from "express";
import { safeErrorDetails } from "../security/safe-error.js";
import {
    crearEnlaceSeguimiento,
    obtenerSolicitudPorToken,
    revocarEnlaceSeguimiento,
} from "../services/seguimiento.service.js";

const formatoUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const formatoToken = /^[A-Za-z0-9_-]{43}$/;

function obtenerParametro(
    req: Request,
    nombre: string,
): string | undefined {
    const valor = req.params[nombre];
    return typeof valor === "string" ? valor : undefined;
}

export async function crearEnlacePublico(
    req: Request,
    res: Response,
): Promise<void> {
    const id = obtenerParametro(req, "id");
    if (!id || !formatoUUID.test(id)) {
        res.status(400).json({
            status: "ERROR",
            message: "El identificador de la solicitud no es válido.",
        });
        return;
    }

    try {
        const enlace = await crearEnlaceSeguimiento(id);
        if (!enlace) {
            res.status(404).json({
                status: "ERROR",
                message: "No se encontró la solicitud indicada.",
            });
            return;
        }

        res.status(201).json({
            status: "OK",
            data: enlace,
        });
    } catch (error) {
        console.error(
            "Error al crear el enlace de seguimiento:",
            safeErrorDetails(error),
        );
        res.status(500).json({
            status: "ERROR",
            message: "No fue posible crear el enlace de seguimiento.",
        });
    }
}

export async function revocarEnlacePublico(
    req: Request,
    res: Response,
): Promise<void> {
    const id = obtenerParametro(req, "id");
    if (!id || !formatoUUID.test(id)) {
        res.status(400).json({
            status: "ERROR",
            message: "El identificador de la solicitud no es válido.",
        });
        return;
    }

    try {
        await revocarEnlaceSeguimiento(id);
        res.status(200).json({
            status: "OK",
            message: "Enlace de seguimiento revocado.",
        });
    } catch (error) {
        console.error(
            "Error al revocar el enlace de seguimiento:",
            safeErrorDetails(error),
        );
        res.status(500).json({
            status: "ERROR",
            message: "No fue posible revocar el enlace de seguimiento.",
        });
    }
}

export async function consultarSeguimiento(
    req: Request,
    res: Response,
): Promise<void> {
    const token = obtenerParametro(req, "token");
    if (!token || !formatoToken.test(token)) {
        res.status(404).json({
            status: "ERROR",
            message: "El enlace de seguimiento no es válido o ya no está disponible.",
        });
        return;
    }

    try {
        const solicitud = await obtenerSolicitudPorToken(token);
        if (!solicitud) {
            res.status(404).json({
                status: "ERROR",
                message: "El enlace de seguimiento no es válido o ya no está disponible.",
            });
            return;
        }

        res.status(200).json({
            status: "OK",
            data: solicitud,
        });
    } catch (error) {
        console.error(
            "Error al consultar el enlace de seguimiento:",
            safeErrorDetails(error),
        );
        res.status(500).json({
            status: "ERROR",
            message: "No fue posible consultar el estado de la solicitud.",
        });
    }
}
