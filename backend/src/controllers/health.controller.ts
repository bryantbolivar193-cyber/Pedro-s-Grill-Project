
import type { Request, Response } from "express";
import { probarConexion } from "../config/database.js";

export const verificarEstado = (
  _req: Request,
  res: Response
): void => {
  res.status(200).json({
    status: "OK",
    message: "PEDRO'S GRILL - API funcionando correctamente",
    timestamp: new Date().toISOString()
  });
};

export const verificarDisponibilidad = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    await probarConexion();
    res.status(200).json({
      status: "READY",
      message: "PEDRO'S GRILL - API lista",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    const code = error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : undefined;
    console.error("La comprobación de readiness de PostgreSQL falló.", {
      name: error instanceof Error ? error.name : "UnknownError",
      code,
    });
    res.status(503).json({
      status: "NOT_READY",
      message: "Servicio no disponible",
      timestamp: new Date().toISOString()
    });
  }
};
