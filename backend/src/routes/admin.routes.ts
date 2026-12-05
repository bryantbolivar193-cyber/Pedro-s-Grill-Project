
import { Router } from "express";

import {
    autenticarAdministrador
} from "../middleware/auth.middleware.js";

import {
    listarSolicitudes,
    consultarSolicitud,
    cambiarEstadoSolicitud
} from "../controllers/admin.controllers.js";
import {
    crearEnlacePublico,
    revocarEnlacePublico,
} from "../controllers/seguimiento.controller.js";

const router = Router();

// Todas las rutas de este archivo requieren autenticación.
router.use(autenticarAdministrador);

// 1. Consultar todas las solicitudes.
router.get("/solicitudes", listarSolicitudes);

// 2. Consultar una solicitud específica.
router.get("/solicitudes/:id", consultarSolicitud);

// 3. Actualizar el estado de una solicitud.
router.patch("/solicitudes/:id/estado", cambiarEstadoSolicitud);
router.post("/solicitudes/:id/seguimiento", crearEnlacePublico);
router.delete("/solicitudes/:id/seguimiento", revocarEnlacePublico);

export default router;
