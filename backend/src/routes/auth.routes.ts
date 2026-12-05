
import { Router } from "express";

import {
    iniciarSesion,
    cerrarSesion
} from "../controllers/auth.controller.js";

import {
    autenticarAdministrador
} from "../middleware/auth.middleware.js";
import { limitarIntentosLogin } from "../security/login-rate-limit.js";

const router = Router();

// Ruta pública para iniciar sesión.
router.post("/login", limitarIntentosLogin, iniciarSesion);

// Ruta protegida para comprobar la autenticación.
router.get(
    "/perfil",
    autenticarAdministrador,
    (req, res) => {

        res.status(200).json({
            status: "OK",
            message: "Acceso autorizado.",
            data: res.locals.administrador
        });

    }
);

// Ruta protegida para cerrar sesión.
router.post(
    "/logout",
    autenticarAdministrador,
    cerrarSesion
);

export default router;
