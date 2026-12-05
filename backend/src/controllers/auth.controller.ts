
import type { Request, Response } from "express";

import { verificarCredenciales } from "../services/admin.service.js";
import { generarToken } from "../config/jwt.js";
import { safeErrorDetails } from "../security/safe-error.js";
import {
    registrarFalloLogin,
    registrarLoginExitoso,
} from "../security/login-rate-limit.js";

export const iniciarSesion = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        // Validar el contenido recibido.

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

        // Validar identificador.

        const identificador =
            typeof datos.identificador === "string"
                ? datos.identificador.trim()
                : "";

        if (
            identificador.length === 0 ||
            identificador.length > 254
        ) {
            res.status(400).json({
                status: "ERROR",
                message: "Debe proporcionar un usuario o correo electrónico válido."
            });
            return;
        }

        // Validar contraseña.

        const password =
            typeof datos.password === "string"
                ? datos.password
                : "";

        if (password.length === 0) {
            res.status(400).json({
                status: "ERROR",
                message: "Debe proporcionar una contraseña."
            });
            return;
        }

        // Verificar credenciales.

        const administrador = await verificarCredenciales(
            identificador,
            password
        );

        if (!administrador) {
            registrarFalloLogin(req);
            res.status(401).json({
                status: "ERROR",
                message: "Usuario o contraseña incorrectos."
            });
            return;
        }

        registrarLoginExitoso(req);

        // Generar token JWT.

        const token = generarToken({
            id: administrador.id,
            usuario: administrador.usuario,
            correo: administrador.correo
        });

        // Enviar el JWT mediante una cookie HttpOnly.

        res.cookie("pedros_grill_admin_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 1000,
            path: "/"
        });

        // Responder sin exponer el JWT en el JSON.

        res.status(200).json({
            status: "OK",
            message: "Inicio de sesión exitoso.",
            data: administrador
        });

    } catch (error) {

        console.error(
            "Error al iniciar sesión:",
            safeErrorDetails(error)
        );

        res.status(500).json({
            status: "ERROR",
            message: "No fue posible procesar el inicio de sesión."
        });

    }
};


// Cerrar sesión del administrador.

export const cerrarSesion = (
    req: Request,
    res: Response
): void => {

    // Eliminar la cookie de autenticación.

    res.clearCookie("pedros_grill_admin_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    res.status(200).json({
        status: "OK",
        message: "Sesión cerrada correctamente."
    });

};
