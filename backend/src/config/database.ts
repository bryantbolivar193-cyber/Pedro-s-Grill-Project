import "dotenv/config";
import { Pool } from "pg";

function positiveIntegerFromEnv(name: string, defaultValue: number): number {
    const value = process.env[name]?.trim();
    if (!value) {
        return defaultValue;
    }

    const parsedValue = Number(value);
    if (!Number.isSafeInteger(parsedValue) || parsedValue < 1) {
        throw new Error(`${name} debe ser un entero positivo.`);
    }

    return parsedValue;
}

if (process.env.NODE_ENV?.trim() === "production") {
    const requiredVariables = [
        "PGHOST",
        "PGDATABASE",
        "PGUSER",
        "PGPASSWORD",
    ];
    const missingVariables = requiredVariables.filter(
        (name) => !process.env[name]?.trim(),
    );

    if (missingVariables.length > 0) {
        throw new Error(
            `Faltan variables de PostgreSQL para producción: ${missingVariables.join(", ")}`,
        );
    }
}

const portValue = process.env.PGPORT?.trim();
const databasePort = portValue ? Number(portValue) : undefined;
const poolMax = positiveIntegerFromEnv("PG_POOL_MAX", 10);
const idleTimeoutMillis = positiveIntegerFromEnv("PG_IDLE_TIMEOUT_MS", 10_000);
const connectionTimeoutMillis = positiveIntegerFromEnv(
    "PG_CONNECTION_TIMEOUT_MS",
    5_000,
);
const readinessTimeoutMillis = positiveIntegerFromEnv(
    "PG_READINESS_TIMEOUT_MS",
    5_000,
);

if (
    databasePort !== undefined &&
    (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535)
) {
    throw new Error("PGPORT debe ser un entero entre 1 y 65535.");
}

export const pool = new Pool({
    host: process.env.PGHOST || undefined,
    port: databasePort,
    database: process.env.PGDATABASE || undefined,
    user: process.env.PGUSER || undefined,
    password: process.env.PGPASSWORD,
    max: poolMax,
    idleTimeoutMillis,
    connectionTimeoutMillis,
});

pool.on("error", (error) => {
    const code = "code" in error && typeof error.code === "string"
        ? error.code
        : undefined;
    console.error("Error en una conexión inactiva del pool PostgreSQL.", {
        name: error.name,
        code,
    });
});

export async function probarConexion(): Promise<void> {
    const readinessQuery = {
        text: "SELECT 1",
        query_timeout: readinessTimeoutMillis,
    };
    await pool.query(readinessQuery);
}