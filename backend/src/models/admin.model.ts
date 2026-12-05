import { pool } from "../config/database.js";

export interface AdminUser {
    id: number;
    nombre: string;
    usuario: string;
    correo: string;
    password_hash: string;
    activo: boolean;
    fecha_creacion: Date;
    fecha_actualizacion: Date;
}

export async function buscarAdministrador(identificador:string) : Promise<AdminUser | null> {
    const consulta = `
    SELECT
        id,
        nombre,
        usuario,
        correo,
        password_hash,
        activo,
        fecha_creacion,
        fecha_actualizacion
    FROM public.administradores
    WHERE usuario = $1 OR correo = $1
    LIMIT 1;
    `;
    const resultado = await pool.query<AdminUser>(consulta, [identificador]);

    return resultado.rows[0] ?? null;
}

export async function buscarAdministradorPorId(id:number) : Promise<AdminUser | null> {
    const consulta = `
    SELECT
        id,
        nombre,
        usuario,
        correo,
        password_hash,
        activo,
        fecha_creacion,
        fecha_actualizacion
    FROM public.administradores
    WHERE id = $1
    LIMIT 1;
    `;

    const resultado = await pool.query<AdminUser>(consulta, [id]);

    return resultado.rows[0] ?? null;
}