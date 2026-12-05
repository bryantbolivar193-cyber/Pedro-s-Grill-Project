import { Router } from "express";
import { consultarSeguimiento } from "../controllers/seguimiento.controller.js";

const router = Router();

router.get("/:token", consultarSeguimiento);

export default router;
