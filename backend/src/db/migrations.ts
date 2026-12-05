import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { PoolClient } from "pg";

import { pool } from "../config/database.js";
import {
    diffSchema,
    orderMigrations,
    planMigrations,
    runInTransaction,
    type MigrationFile,
    type MigrationRecord,
    type SchemaSnapshot,
} from "./migration-utils.js";

const migrationsDirectory = fileURLToPath(
    new URL("../../migrations/", import.meta.url),
);
const expectedSchemaPath = fileURLToPath(
    new URL("../../migrations/expected-schema.json", import.meta.url),
);
const migrationLock = [1427110727, 1];
const initialMigrationVersion = "001";

class SchemaMismatchError extends Error {
    constructor(readonly differences: ReturnType<typeof diffSchema>) {
        super("Current database schema does not match the initial migration.");
    }
}

function safeErrorDetails(error: unknown): { name: string; code?: string } {
    if (!(error instanceof Error)) {
        return { name: "UnknownError" };
    }

    const code = "code" in error && typeof error.code === "string"
        ? error.code
        : undefined;
    return code ? { name: error.name, code } : { name: error.name };
}

async function loadMigrations(): Promise<MigrationFile[]> {
    const entries = await readdir(migrationsDirectory, { withFileTypes: true });
    const migrationFiles = entries
        .filter((entry) => entry.isFile() && /^\d{3,}_[a-z0-9_]+\.sql$/i.test(entry.name))
        .map((entry) => {
            const match = /^(\d{3,})_([a-z0-9_]+)\.sql$/i.exec(entry.name);
            if (!match) {
                throw new Error(`Invalid migration filename: ${entry.name}`);
            }
            return { filename: entry.name, version: match[1]!, name: match[2]! };
        });

    const migrations = await Promise.all(
        migrationFiles.map(async ({ filename, version, name }) => {
            const sql = await readFile(join(migrationsDirectory, filename), "utf8");
            return {
                version,
                name,
                sql,
                checksum: createHash("sha256").update(sql).digest("hex"),
            };
        }),
    );
    const orderedMigrations = orderMigrations(migrations);

    if (orderedMigrations.length === 0) {
        throw new Error("No SQL migrations were found.");
    }

    return orderedMigrations;
}

async function loadExpectedSchema(): Promise<SchemaSnapshot> {
    return JSON.parse(await readFile(expectedSchemaPath, "utf8")) as SchemaSnapshot;
}

async function readSchemaSnapshot(client: PoolClient): Promise<SchemaSnapshot> {
    const relations = await client.query<{ name: string; kind: string }>(
        `SELECT c.relname AS name, c.relkind AS kind
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = 'public'
           AND c.relkind IN ('r', 'p', 'S', 'v', 'm', 'f')
           AND c.relname <> 'schema_migrations'
         ORDER BY c.relname`,
    );
    const columns = await client.query<{
        table_name: string;
        ordinal_position: number;
        column_name: string;
        data_type: string;
        udt_name: string;
        character_maximum_length: number | null;
        is_nullable: string;
        column_default: string | null;
        numeric_precision: number | null;
        numeric_scale: number | null;
        datetime_precision: number | null;
        is_identity: string;
        identity_generation: string | null;
    }>(
        `SELECT table_name, ordinal_position, column_name, data_type, udt_name,
                character_maximum_length, is_nullable, column_default,
                numeric_precision, numeric_scale, datetime_precision,
                is_identity, identity_generation
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name IN ('administradores', 'solicitudes_contrato')
         ORDER BY table_name, ordinal_position`,
    );
    const constraints = await client.query<{
        table_name: string;
        constraint_name: string;
        constraint_type: string;
        definition: string;
        validated: boolean;
        deferrable: boolean;
        initially_deferred: boolean;
    }>(
        `SELECT t.relname AS table_name, c.conname AS constraint_name,
                CASE c.contype
                    WHEN 'p' THEN 'PRIMARY KEY'
                    WHEN 'u' THEN 'UNIQUE'
                    WHEN 'c' THEN 'CHECK'
                    WHEN 'f' THEN 'FOREIGN KEY'
                    WHEN 'x' THEN 'EXCLUSION'
                END AS constraint_type,
                pg_get_constraintdef(c.oid, true) AS definition,
                c.convalidated AS validated, c.condeferrable AS deferrable,
                c.condeferred AS initially_deferred
         FROM pg_constraint c
         JOIN pg_class t ON t.oid = c.conrelid
         JOIN pg_namespace n ON n.oid = t.relnamespace
         WHERE n.nspname = 'public'
           AND t.relname IN ('administradores', 'solicitudes_contrato')
           AND c.contype IN ('p', 'u', 'c', 'f', 'x')
         ORDER BY t.relname, c.conname`,
    );
    const indexes = await client.query<{
        tablename: string;
        indexname: string;
        indexdef: string;
    }>(
        `SELECT tablename, indexname, indexdef
         FROM pg_indexes
         WHERE schemaname = 'public'
           AND tablename IN ('administradores', 'solicitudes_contrato')
         ORDER BY tablename, indexname`,
    );
    const sequences = await client.query<{
        sequencename: string;
        data_type: string;
        start_value: string;
        min_value: string;
        max_value: string;
        increment_by: string;
        cache_size: string;
        cycle: boolean;
        owned_table: string | null;
        owned_column: string | null;
    }>(
        `SELECT s.sequencename, s.data_type, s.start_value, s.min_value,
                s.max_value, s.increment_by, s.cache_size, s.cycle,
                t.relname AS owned_table, a.attname AS owned_column
         FROM pg_sequences s
         LEFT JOIN pg_namespace sn ON sn.nspname = s.schemaname
         LEFT JOIN pg_class seq ON seq.relnamespace = sn.oid
                               AND seq.relname = s.sequencename
         LEFT JOIN pg_depend d ON d.objid = seq.oid AND d.deptype IN ('a', 'i')
         LEFT JOIN pg_class t ON t.oid = d.refobjid
         LEFT JOIN pg_attribute a ON a.attrelid = t.oid
                                 AND a.attnum = d.refobjsubid
         WHERE s.schemaname = 'public'
         ORDER BY s.sequencename`,
    );
    const triggers = await client.query<{
        table_name: string;
        trigger_name: string;
        definition: string;
    }>(
        `SELECT t.relname AS table_name, g.tgname AS trigger_name,
                pg_get_triggerdef(g.oid, true) AS definition
         FROM pg_trigger g
         JOIN pg_class t ON t.oid = g.tgrelid
         JOIN pg_namespace n ON n.oid = t.relnamespace
         WHERE n.nspname = 'public'
           AND t.relname IN ('administradores', 'solicitudes_contrato')
           AND NOT g.tgisinternal
         ORDER BY t.relname, g.tgname`,
    );

    return {
        relations: relations.rows.map((row) => [row.name, row.kind]),
        columns: columns.rows.map((row) => [
            row.table_name,
            row.ordinal_position,
            row.column_name,
            row.data_type,
            row.udt_name,
            row.character_maximum_length,
            row.is_nullable,
            row.column_default,
            row.numeric_precision,
            row.numeric_scale,
            row.datetime_precision,
            row.is_identity,
            row.identity_generation,
        ]),
        constraints: constraints.rows.map((row) => [
            row.table_name,
            row.constraint_name,
            row.constraint_type,
            row.definition,
            row.validated,
            row.deferrable,
            row.initially_deferred,
        ]),
        indexes: indexes.rows.map((row) => [
            row.tablename,
            row.indexname,
            row.indexdef,
        ]),
        sequences: sequences.rows.map((row) => [
            row.sequencename,
            row.data_type,
            row.start_value,
            row.min_value,
            row.max_value,
            row.increment_by,
            row.cache_size,
            row.cycle,
            row.owned_table,
            row.owned_column,
        ]),
        triggers: triggers.rows.map((row) => [
            row.table_name,
            row.trigger_name,
            row.definition,
        ]),
    };
}

async function historyTableExists(client: PoolClient): Promise<boolean> {
    const result = await client.query<{ exists: boolean }>(
        "SELECT to_regclass('public.schema_migrations') IS NOT NULL AS exists",
    );
    return result.rows[0]?.exists === true;
}

async function assertHistoryTable(client: PoolClient): Promise<void> {
    const columns = await client.query<{
        column_name: string;
        data_type: string;
        is_nullable: string;
        column_default: string | null;
    }>(
        `SELECT column_name, data_type, is_nullable, column_default
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'schema_migrations'
         ORDER BY ordinal_position`,
    );
    const actualColumns = columns.rows.map((row) => [
        row.column_name,
        row.data_type,
        row.is_nullable,
        row.column_default,
    ]);
    const expectedColumns = [
        ["version", "text", "NO", null],
        ["name", "text", "NO", null],
        ["checksum", "text", "NO", null],
        ["applied_at", "timestamp with time zone", "NO", "now()"],
    ];
    const primaryKey = await client.query<{ definition: string }>(
        `SELECT pg_get_constraintdef(oid, true) AS definition
         FROM pg_constraint
         WHERE conrelid = to_regclass('public.schema_migrations')
           AND contype = 'p'`,
    );

    if (
        JSON.stringify(actualColumns) !== JSON.stringify(expectedColumns) ||
        primaryKey.rows.length !== 1 ||
        primaryKey.rows[0]?.definition !== "PRIMARY KEY (version)"
    ) {
        throw new Error("The public.schema_migrations table has an unexpected definition.");
    }
}

async function createHistoryTable(client: PoolClient): Promise<void> {
    await client.query(
        `CREATE TABLE IF NOT EXISTS public.schema_migrations (
            version text NOT NULL,
            name text NOT NULL,
            checksum text NOT NULL,
            applied_at timestamp with time zone NOT NULL DEFAULT now(),
            CONSTRAINT schema_migrations_pkey PRIMARY KEY (version)
        )`,
    );
    await assertHistoryTable(client);
}

async function readAppliedMigrations(
    client: PoolClient,
): Promise<MigrationRecord[]> {
    const result = await client.query<MigrationRecord>(
        `SELECT version, name, checksum
         FROM public.schema_migrations
         ORDER BY version`,
    );
    return result.rows;
}

async function withAdvisoryLock<T>(
    operation: (client: PoolClient) => Promise<T>,
): Promise<T> {
    const client = await pool.connect();
    let lockAcquired = false;
    try {
        await client.query("SELECT pg_advisory_lock($1, $2)", migrationLock);
        lockAcquired = true;
        return await operation(client);
    } finally {
        try {
            if (lockAcquired) {
                await client.query("SELECT pg_advisory_unlock($1, $2)", migrationLock);
            }
        } finally {
            client.release();
        }
    }
}

const transactionActions = (client: PoolClient) => ({
    begin: async () => { await client.query("BEGIN"); },
    commit: async () => { await client.query("COMMIT"); },
    rollback: async () => { await client.query("ROLLBACK"); },
});

async function showStatus(): Promise<void> {
    const migrations = await loadMigrations();
    const client = await pool.connect();
    try {
        const applied = await runInTransaction(
            {
                begin: async () => { await client.query("BEGIN READ ONLY"); },
                commit: async () => { await client.query("COMMIT"); },
                rollback: async () => { await client.query("ROLLBACK"); },
            },
            async () => {
                if (!(await historyTableExists(client))) {
                    return [];
                }
                await assertHistoryTable(client);
                return readAppliedMigrations(client);
            },
        );
        const pending = planMigrations(
            migrations,
            applied.map(({ version, name, checksum }) => ({ version, name, checksum })),
        );

        console.log(JSON.stringify({
            applied: applied.map(({ version, name }) => ({ version, name })),
            pending: pending.map(({ version, name }) => ({ version, name })),
        }, null, 2));
    } finally {
        client.release();
    }
}

async function verifyBaselineSchema(client: PoolClient): Promise<void> {
    const expected = await loadExpectedSchema();
    const actual = await readSchemaSnapshot(client);
    const differences = diffSchema(expected, actual);

    if (differences.length > 0) {
        throw new SchemaMismatchError(differences);
    }
}

async function checkBaseline(): Promise<void> {
    const client = await pool.connect();
    try {
        await runInTransaction(
            {
                begin: async () => { await client.query("BEGIN READ ONLY"); },
                commit: async () => { await client.query("COMMIT"); },
                rollback: async () => { await client.query("ROLLBACK"); },
            },
            async () => verifyBaselineSchema(client),
        );
        console.log("Current schema matches migration 001. No database changes were made.");
    } finally {
        client.release();
    }
}

async function baseline(): Promise<void> {
    const migrations = await loadMigrations();
    const initialMigration = migrations.find(
        ({ version, name }) => version === initialMigrationVersion && name === "initial_schema",
    );
    if (!initialMigration) {
        throw new Error("The initial schema migration 001_initial_schema.sql is missing.");
    }

    await withAdvisoryLock(async (client) => {
        let alreadyRecorded = false;
        await runInTransaction(
            transactionActions(client),
            async () => {
                await verifyBaselineSchema(client);
                const hasHistory = await historyTableExists(client);
                let applied: MigrationRecord[] = [];

                if (hasHistory) {
                    await assertHistoryTable(client);
                    applied = await readAppliedMigrations(client);
                }

                const pending = planMigrations(migrations, applied);
                if (applied.some(({ version }) => version !== initialMigration.version)) {
                    throw new Error(
                        "Baseline is only allowed before later migration versions have been recorded.",
                    );
                }
                if (!pending.some(({ version }) => version === initialMigration.version)) {
                    alreadyRecorded = true;
                    return;
                }

                if (!hasHistory) {
                    await createHistoryTable(client);
                }
                await client.query(
                    `INSERT INTO public.schema_migrations (version, name, checksum)
                     VALUES ($1, $2, $3)`,
                    [
                        initialMigration.version,
                        initialMigration.name,
                        initialMigration.checksum,
                    ],
                );
            },
        );

        console.log(alreadyRecorded
            ? "Initial migration is already recorded; no database changes were made."
            : "Baseline recorded after exact schema verification.");
    });
}

async function migrate(): Promise<void> {
    const migrations = await loadMigrations();

    await withAdvisoryLock(async (client) => {
        const hasHistory = await historyTableExists(client);
        let applied = hasHistory
            ? await readAppliedMigrations(client)
            : [];

        if (hasHistory) {
            await assertHistoryTable(client);
        }

        const pending = planMigrations(migrations, applied);
        if (pending.length === 0) {
            console.log("No pending migrations.");
            return;
        }

        for (const migration of pending) {
            try {
                await runInTransaction(
                    transactionActions(client),
                    async () => {
                        if (!(await historyTableExists(client))) {
                            await createHistoryTable(client);
                        }
                        await client.query(migration.sql);
                        await client.query(
                            `INSERT INTO public.schema_migrations (version, name, checksum)
                             VALUES ($1, $2, $3)`,
                            [migration.version, migration.name, migration.checksum],
                        );
                    },
                );
            } catch (error) {
                console.error(
                    `Migration ${migration.version} failed; its transaction was rolled back.`,
                    safeErrorDetails(error),
                );
                throw error;
            }

            applied = [...applied, {
                version: migration.version,
                name: migration.name,
                checksum: migration.checksum,
            }];
            console.log(`Applied migration ${migration.version}_${migration.name}.`);
        }
    });
}

async function main(): Promise<void> {
    const command = process.argv[2];

    try {
        switch (command) {
            case "status":
                await showStatus();
                break;
            case "baseline-check":
                await checkBaseline();
                break;
            case "baseline":
                await baseline();
                break;
            case "migrate":
                await migrate();
                break;
            default:
                throw new Error(
                    "Usage: migrations.js <status|baseline-check|baseline|migrate>",
                );
        }
    } catch (error) {
        if (error instanceof SchemaMismatchError) {
            console.error(
                "Baseline refused: current schema differs from the initial migration.",
                JSON.stringify(error.differences, null, 2),
            );
        } else {
            console.error("Migration command failed.", safeErrorDetails(error));
        }
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

void main();
