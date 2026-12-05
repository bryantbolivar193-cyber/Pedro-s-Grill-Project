import "dotenv/config";
import jwt from "jsonwebtoken";

//Obtener la clave secreta desde las variables de entorno.

function obtenerJwtSecret(): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error(
            "La variable JWT_SECRET no está configurada en el archivo .env."
        );
    }

    return secret;
}

const JWT_SECRET = obtenerJwtSecret();

// Duración del token: 1 hora.

const JWT_EXPIRES_IN = "1h";

// Datos que identifican al administrador.

export interface DatosToken {
    id: number;
    usuario: string;
    correo: string;
}

// Generar un token JWT.


export function generarToken(
    administrador: DatosToken
): string {

    return jwt.sign(
        {
            usuario: administrador.usuario,
            correo: administrador.correo
        },
        JWT_SECRET,
        {
            subject: String(administrador.id),
            algorithm: "HS256",
            expiresIn: JWT_EXPIRES_IN,
            issuer: "pedros-grill-api"
        }
    );
}

// Verificar un token JWT.

export function verificarToken(
    token: string
): DatosToken {


    const contenido = jwt.verify(token, JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "pedros-grill-api"
    });


    if (
        typeof contenido === "string" ||
        typeof contenido.sub !== "string" ||
        typeof contenido.usuario !== "string" ||
        typeof contenido.correo !== "string"
    ) {
        throw new Error("El contenido del token no es válido.");
    }

    const id = Number(contenido.sub);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("El identificador del administrador no es válido.");
    }


    return {
        id,
        usuario: contenido.usuario,
        correo: contenido.correo
    };
}