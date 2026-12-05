
import type { NextFunction, Request, Response } from "express";

interface LoginAttempt {
    failures: number;
    resetAt: number;
}

function positiveIntegerEnv(name: string, defaultValue: number): number {
    const value = process.env[name]?.trim();

    if (!value) {
        return defaultValue;
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new Error(`${name} debe ser un entero positivo.`);
    }

    return parsed;
}

const loginAttemptsByIp = new Map<string, LoginAttempt>();
const loginAttemptsByIpIdentifier = new Map<string, LoginAttempt>();

const maxFailures = positiveIntegerEnv("LOGIN_MAX_FAILURES", 5);
const maxFailuresByIp = positiveIntegerEnv("LOGIN_IP_MAX_FAILURES", 20);
const windowMillis = positiveIntegerEnv(
    "LOGIN_WINDOW_MS",
    15 * 60 * 1000
);

const maxEntries = 10000;

function getClientIp(req: Request): string {
    return req.ip || req.socket.remoteAddress || "unknown";
}

function getIdentifier(req: Request): string {
    const body =
        req.body !== null &&
        typeof req.body === "object" &&
        !Array.isArray(req.body)
            ? req.body as Record<string, unknown>
            : {};

    return typeof body.identificador === "string"
        ? body.identificador.trim().toLowerCase()
        : "";
}

function getKeys(req: Request): {
    ipKey: string;
    identifierKey: string;
} {
    const ip = getClientIp(req);
    const identifier = getIdentifier(req);

    return {
        ipKey: ip,
        identifierKey: JSON.stringify([ip, identifier])
    };
}

function removeExpiredAttempts(
    attempts: Map<string, LoginAttempt>,
    now: number
): void {
    for (const [key, attempt] of attempts) {
        if (attempt.resetAt <= now) {
            attempts.delete(key);
        }
    }
}

function ensureCapacity(
    attempts: Map<string, LoginAttempt>
): void {
    while (attempts.size >= maxEntries) {
        const oldestKey = attempts.keys().next().value;

        if (oldestKey === undefined) {
            return;
        }

        attempts.delete(oldestKey);
    }
}

function registerFailure(
    attempts: Map<string, LoginAttempt>,
    key: string,
    now: number
): void {
    const existing = attempts.get(key);

    if (!existing || existing.resetAt <= now) {
        attempts.delete(key);
        ensureCapacity(attempts);

        attempts.set(key, {
            failures: 1,
            resetAt: now + windowMillis
        });

        return;
    }

    existing.failures += 1;

    // Actualizar su posición para mantener un orden de antigüedad.
    attempts.delete(key);
    attempts.set(key, existing);
}

function clearAttempt(
    attempts: Map<string, LoginAttempt>,
    key: string
): void {
    attempts.delete(key);
}

export function limitarIntentosLogin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const now = Date.now();

    removeExpiredAttempts(loginAttemptsByIp, now);
    removeExpiredAttempts(loginAttemptsByIpIdentifier, now);

    const { ipKey, identifierKey } = getKeys(req);

    const ipAttempt = loginAttemptsByIp.get(ipKey);
    const identifierAttempt =
        loginAttemptsByIpIdentifier.get(identifierKey);

    const blockedAttempts = [
        ...(ipAttempt && ipAttempt.failures >= maxFailuresByIp
            ? [ipAttempt]
            : []),
        ...(identifierAttempt &&
        identifierAttempt.failures >= maxFailures
            ? [identifierAttempt]
            : [])
    ];

    if (blockedAttempts.length > 0) {
        const resetAt = Math.max(
            ...blockedAttempts.map(attempt => attempt.resetAt)
        );

        res.setHeader(
            "Retry-After",
            String(Math.max(1, Math.ceil((resetAt - now) / 1000)))
        );

        res.status(429).json({
            status: "ERROR",
            message: "Demasiados intentos. Inténtelo nuevamente más tarde."
        });

        return;
    }

    next();
}

export function registrarFalloLogin(req: Request): void {
    const now = Date.now();

    removeExpiredAttempts(loginAttemptsByIp, now);
    removeExpiredAttempts(loginAttemptsByIpIdentifier, now);

    const { ipKey, identifierKey } = getKeys(req);

    registerFailure(loginAttemptsByIp, ipKey, now);

    if (identifierKey !== JSON.stringify([getClientIp(req), ""])) {
        registerFailure(
            loginAttemptsByIpIdentifier,
            identifierKey,
            now
        );
    }
}

export function registrarLoginExitoso(req: Request): void {
    const { identifierKey } = getKeys(req);

    clearAttempt(loginAttemptsByIpIdentifier, identifierKey);
}

export function resetearLimitadorLoginParaPruebas(): void {
    loginAttemptsByIp.clear();
    loginAttemptsByIpIdentifier.clear();
}
