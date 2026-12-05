import { compare } from "bcryptjs";

import {
    buscarAdministrador,
    type AdminUser
} from "../models/admin.model.js";

export type AdminAutenticado = Omit<AdminUser, "password_hash">;

export async function verificarCredenciales(
    identificador:string,
    password: string
) : Promise<AdminAutenticado | null>{

    const administrador = await buscarAdministrador(identificador);

    if (!administrador || !administrador.activo){
        return null;
    }

    const passwordValida = await compare(
        password,
        administrador.password_hash
    );

    if (!passwordValida) {
        return null;
    }
    
    const { password_hash, ...datosAdministrador } = administrador;

    return datosAdministrador;
}