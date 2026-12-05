import {Router} from "express";

import {
    registrarSolicitud
} from "../controllers/contrato.controller.js";

const router = Router();

router.post("/contratos", registrarSolicitud);

export default router;