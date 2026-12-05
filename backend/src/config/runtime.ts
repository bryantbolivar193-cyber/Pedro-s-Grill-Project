import "dotenv/config";

const validEnvironments = ["development", "production", "test"] as const;

export const nodeEnv = process.env.NODE_ENV?.trim() || "development";

if (!process.env.NODE_ENV?.trim()) {
    console.warn("NODE_ENV no está definido; se usará development.");
}

if (!validEnvironments.some((environment) => environment === nodeEnv)) {
    throw new Error("NODE_ENV debe ser development, production o test.");
}

process.env.NODE_ENV = nodeEnv;

const portValue = process.env.PORT?.trim();
export const port = portValue ? Number(portValue) : 3000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT debe ser un entero entre 1 y 65535.");
}

function normalizeOrigin(value: string): string {
    let url: URL;

    try {
        url = new URL(value);
    } catch {
        throw new Error("CORS_ORIGINS contiene un origen inválido.");
    }

    if (
        !["http:", "https:"].includes(url.protocol) ||
        url.pathname !== "/" ||
        url.search !== "" ||
        url.hash !== "" ||
        url.username !== "" ||
        url.password !== ""
    ) {
        throw new Error("CORS_ORIGINS solo admite orígenes HTTP o HTTPS.");
    }

    if (nodeEnv === "production" && url.protocol !== "https:") {
        throw new Error("CORS_ORIGINS debe usar HTTPS en producción.");
    }

    return url.origin;
}

const configuredOrigins = process.env.CORS_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const corsOrigins = configuredOrigins?.length
    ? configuredOrigins.map(normalizeOrigin)
    : nodeEnv === "development"
        ? ["http://localhost:5173"]
        : [];

if (nodeEnv === "production" && corsOrigins.length === 0) {
    console.warn(
        "CORS_ORIGINS no está configurado; solo se permitirán solicitudes del mismo origen.",
    );
}
