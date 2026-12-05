export function safeErrorDetails(error: unknown): {
    name: string;
    code?: string;
} {
    if (!(error instanceof Error)) {
        return { name: "UnknownError" };
    }

    const code =
        "code" in error && typeof error.code === "string"
            ? error.code
            : undefined;

    return code ? { name: error.name, code } : { name: error.name };
}
