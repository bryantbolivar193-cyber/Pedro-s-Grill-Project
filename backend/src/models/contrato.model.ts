
export type TipoAlimentacion =
    | "desayuno"
    | "almuerzo"
    | "cena"
    | "refrigerios"
    | "combinado";

export type FrecuenciaServicio =
    | "diario"
    | "semanal"
    | "mensual"
    | "ocasional";

export type EstadoSolicitud =
    | "pendiente"
    | "en_revision"
    | "respondida"
    | "aprobada"
    | "rechazada";

// Datos que recibiremos desde el formulario del frontend.

export interface NuevaSolicitudContrato {
    nombreEmpresa: string;
    nombreContacto: string;
    correoEmpresa: string;
    telefonoContacto: string;
    cantidadEmpleados: number;
    tipoAlimentacion: TipoAlimentacion[];
    frecuenciaServicio: FrecuenciaServicio;
    observaciones?: string;
}

// Datos completos de una solicitud dentro del sistema.

export interface SolicitudContrato extends NuevaSolicitudContrato {
    id: string;
    estado: EstadoSolicitud;
    fechaSolicitud: string;
}
