
import type { Request, Response } from "express";
import { safeErrorDetails } from "../security/safe-error.js";

import type {
    NuevaSolicitudContrato,
    TipoAlimentacion,
    FrecuenciaServicio
} from "../models/contrato.model.js";

import {
    crearSolicitudContrato
} from "../services/contrato.service.js";

// Tipos de alimentación permitidos.

const tiposAlimentacionPermitidos: readonly TipoAlimentacion[] = [
    "desayuno",
    "almuerzo",
    "cena",
    "refrigerios",
    "combinado"
];

// Frecuencias de servicio permitidas.

const frecuenciasPermitidas: readonly FrecuenciaServicio[] = [
    "diario",
    "semanal",
    "mensual",
    "ocasional"
];

export const registrarSolicitud = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        // Comprobar que el contenido recibido sea un objeto válido.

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

        const errores: string[] = [];

        // Validar nombre de la empresa.

        const nombreEmpresa =
            typeof datos.nombreEmpresa === "string"
                ? datos.nombreEmpresa.trim()
                : "";

        if (
            nombreEmpresa.length < 2 ||
            nombreEmpresa.length > 120
        ) {
            errores.push(
                "El nombre de la empresa debe tener entre 2 y 120 caracteres."
            );
        }

        // Validar nombre del contacto.

        const nombreContacto =
            typeof datos.nombreContacto === "string"
                ? datos.nombreContacto.trim()
                : "";

        if (
            nombreContacto.length < 2 ||
            nombreContacto.length > 100
        ) {
            errores.push(
                "El nombre del contacto debe tener entre 2 y 100 caracteres."
            );
        }

        // Validar correo electrónico.

        const correoEmpresa =
            typeof datos.correoEmpresa === "string"
                ? datos.correoEmpresa.trim()
                : "";

        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            correoEmpresa.length > 180 ||
            !formatoCorreo.test(correoEmpresa)
        ) {
            errores.push(
                "El correo electrónico no tiene un formato válido."
            );
        }

        // Validar número de teléfono.

        const telefonoContacto =
            typeof datos.telefonoContacto === "string"
                ? datos.telefonoContacto.trim()
                : "";

        const formatoTelefono = /^\+?[\d\s().-]+$/;

        const digitosTelefono = telefonoContacto.replace(/\D/g, "");

        if (
            !formatoTelefono.test(telefonoContacto) ||
            telefonoContacto.length > 30 ||
            digitosTelefono.length < 7 ||
            digitosTelefono.length > 15
        ) {
            errores.push(
                "El número de teléfono no tiene un formato válido."
            );
        }

        // Validar cantidad de empleados.

        const cantidadEmpleados = datos.cantidadEmpleados;

        if (
            typeof cantidadEmpleados !== "number" ||
            !Number.isSafeInteger(cantidadEmpleados) ||
            cantidadEmpleados <= 0 ||
            cantidadEmpleados > 2147483647
        ) {
            errores.push(
                "La cantidad de empleados debe ser un número entero mayor que cero."
            );
        }

        // Validar tipo de alimentación.

        const tipoAlimentacion = datos.tipoAlimentacion;

        if (
            !Array.isArray(tipoAlimentacion) ||
            tipoAlimentacion.length === 0 ||
            !tipoAlimentacion.every(
                (tipo: unknown) =>
                    typeof tipo === "string" &&
                    tiposAlimentacionPermitidos.includes(
                        tipo as TipoAlimentacion
                    )
            )
        ) {
            errores.push(
                "Debe seleccionar al menos un tipo de alimentación válido."
            );
        }

        if (
            Array.isArray(tipoAlimentacion) &&
            new Set(tipoAlimentacion).size !== tipoAlimentacion.length
        ) {
            errores.push(
                "No se permiten tipos de alimentación duplicados."
            );
        }

        // Validar frecuencia del servicio.

        const frecuenciaServicio = datos.frecuenciaServicio;

        if (
            typeof frecuenciaServicio !== "string" ||
            !frecuenciasPermitidas.includes(
                frecuenciaServicio as FrecuenciaServicio
            )
        ) {
            errores.push(
                "La frecuencia del servicio no es válida."
            );
        }

        // Validar observaciones.

        const observaciones = datos.observaciones;

        if (
            observaciones !== undefined &&
            (
                typeof observaciones !== "string" ||
                observaciones.trim().length > 1000
            )
        ) {
            errores.push(
                "Las observaciones deben ser texto y no superar los 1000 caracteres."
            );
        }

        // Devolver los errores encontrados.

        if (errores.length > 0) {
            res.status(400).json({
                status: "ERROR",
                message: "La información enviada contiene errores.",
                errors: errores
            });
            return;
        }

        // Construir los datos después de superar las validaciones.

        const datosValidados: NuevaSolicitudContrato = {
            nombreEmpresa,
            nombreContacto,
            correoEmpresa,
            telefonoContacto,
            cantidadEmpleados: cantidadEmpleados as number,
            tipoAlimentacion: tipoAlimentacion as TipoAlimentacion[],
            frecuenciaServicio: frecuenciaServicio as FrecuenciaServicio,

            ...(typeof observaciones === "string" &&
                observaciones.trim() !== ""
                ? { observaciones: observaciones.trim() }
                : {})
        };

        // Crear y guardar la solicitud en PostgreSQL.

        const solicitud = await crearSolicitudContrato(datosValidados);

        res.status(201).json({
            status: "OK",
            message: "Solicitud de contrato recibida correctamente.",
            data: solicitud
        });

    } catch (error) {

        console.error(
            "Error al registrar la solicitud:",
            safeErrorDetails(error)
        );

        res.status(500).json({
            status: "ERROR",
            message: "No fue posible procesar la solicitud."
        });

    }
};
