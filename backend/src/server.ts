
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/health.router.js";
import contratoRoutes from "./routes/contrato.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import seguimientoRoutes from "./routes/seguimiento.routes.js";

import { corsOrigins, nodeEnv, port } from "./config/runtime.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet({
    contentSecurityPolicy: false,
    hsts: nodeEnv === "production"
        ? { maxAge: 31_536_000, includeSubDomains: true }
        : false,
}));

// Configuración de CORS.

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || corsOrigins.includes(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middlewares.

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Rutas de la API.

app.use("/api", healthRoutes);
app.use("/api", contratoRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/seguimiento", seguimientoRoutes);

app.use((_req, res) => {
    res.status(404).json({
        status: "ERROR",
        message: "Recurso no encontrado.",
    });
});

app.use((
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
) => {
    const status =
        error instanceof SyntaxError ||
        (typeof error === "object" &&
            error !== null &&
            "status" in error &&
            error.status === 413)
            ? 400
            : 500;

    res.status(status).json({
        status: "ERROR",
        message: status === 400
            ? "El contenido de la solicitud no es válido."
            : "No fue posible procesar la solicitud.",
    });
});

app.listen(port, () => {
    console.log(
        `PEDRO'S GRILL API escuchando en el puerto ${port}.`
    );
});
