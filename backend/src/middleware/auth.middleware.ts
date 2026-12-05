
import type { Request, Response, NextFunction } from "express";

import { verificarToken } from "../config/jwt.js";
import { safeErrorDetails } from "../security/safe-error.js";

// Middleware para proteger las rutas administrativas.

export const autenticarAdministrador = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    try {

        // Obtener el JWT desde la cookie HttpOnly.

        const token = req.cookies?.pedros_grill_admin_token;

        if (!token || typeof token !== "string") {
            res.status(401).json({
                status: "ERROR",
                message: "Acceso no autorizado. Debe iniciar sesión."
            });
            return;
        }

        // Verificar el token JWT.

        const administrador = verificarToken(token);

        // Guardar los datos del administrador en la solicitud.

        res.locals.administrador = administrador;

        // Permitir continuar con la ruta.

        next();

    } catch (error) {

        console.error(
            "Error al verificar el token:",
            safeErrorDetails(error),
        );

        res.status(401).json({
            status: "ERROR",
            message: "El token es inválido o ha expirado."
        });

    }
};
