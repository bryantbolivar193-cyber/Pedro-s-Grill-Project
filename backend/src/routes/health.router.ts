
import { Router } from "express";
import {
    verificarDisponibilidad,
    verificarEstado,
} from "../controllers/health.controller.js";

const router = Router();

router.get("/health", verificarEstado);
router.get("/health/live", verificarEstado);
router.get("/health/ready", verificarDisponibilidad);

export default router;
