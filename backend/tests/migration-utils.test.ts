import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
    diffSchema,
    orderMigrations,
    planMigrations,
    runInTransaction,
    type MigrationRecord,
    type SchemaSnapshot,
} from "../src/db/migration-utils.js";

const migrationRecords: MigrationRecord[] = [
    { version: "002", name: "next", checksum: "b" },
    { version: "001", name: "initial_schema", checksum: "a" },
];

function extractCheckDefinition(sql: string, constraintName: string): string {
    const match = new RegExp(
        `CONSTRAINT\\s+${constraintName}\\s+CHECK\\s*\\(`,
        "i",
    ).exec(sql);
    assert.ok(match, `missing CHECK constraint ${constraintName}`);

    const expressionStart = match.index + match[0].length;
    let depth = 1;
    let inString = false;

    for (let index = expressionStart; index < sql.length; index += 1) {
        const character = sql[index]!;
        if (character === "'") {
            if (inString && sql[index + 1] === "'") {
                index += 1;
            } else {
                inString = !inString;
            }
        } else if (!inString && character === "(") {
            depth += 1;
        } else if (!inString && character === ")") {
            depth -= 1;
            if (depth === 0) {
                return `CHECK (${sql.slice(expressionStart, index).replace(/\s+/g, " ").trim()})`;
            }
        }
    }

    throw new Error(`Unterminated CHECK constraint ${constraintName}`);
}

test("migrations are ordered by version and duplicate versions are rejected", () => {
    assert.deepEqual(
        orderMigrations([
            ...migrationRecords,
            { version: "999", name: "before_four_digits", checksum: "c" },
            { version: "1000", name: "four_digits", checksum: "d" },
        ]).map(({ version }) => version),
        ["001", "002", "999", "1000"],
    );
    assert.throws(
        () => orderMigrations([migrationRecords[0]!, migrationRecords[0]!]),
        /Duplicate migration version/,
    );
});

test("applied migrations are skipped and duplicate or changed records are rejected", () => {
    const pending = planMigrations(migrationRecords, [
        { version: "001", name: "initial_schema", checksum: "a" },
    ]);
    assert.deepEqual(pending.map(({ version }) => version), ["002"]);

    assert.throws(
        () => planMigrations(migrationRecords, [
            { version: "001", name: "initial_schema", checksum: "a" },
            { version: "001", name: "initial_schema", checksum: "a" },
        ]),
        /more than once/,
    );
    assert.throws(
        () => planMigrations(migrationRecords, [
            { version: "001", name: "initial_schema", checksum: "changed" },
        ]),
        /differs from disk/,
    );
    assert.throws(
        () => planMigrations(migrationRecords, [
            { version: "002", name: "next", checksum: "b" },
        ]),
        /gap/,
    );
});

test("failed migration operations roll back and preserve the original error", async () => {
    const calls: string[] = [];
    const originalError = new Error("migration failed");

    await assert.rejects(
        runInTransaction(
            {
                begin: async () => { calls.push("BEGIN"); },
                commit: async () => { calls.push("COMMIT"); },
                rollback: async () => { calls.push("ROLLBACK"); },
            },
            async () => { throw originalError; },
        ),
        (error) => error === originalError,
    );
    assert.deepEqual(calls, ["BEGIN", "ROLLBACK"]);
});

test("initial migration is ordered and includes all catalogued CHECK constraints", async () => {
    const sql = await readFile(
        new URL("../migrations/001_initial_schema.sql", import.meta.url),
        "utf8",
    );
    const manifest = JSON.parse(
        await readFile(
            new URL("../migrations/expected-schema.json", import.meta.url),
            "utf8",
        ),
    ) as SchemaSnapshot;
    const expectedChecks = manifest.constraints.filter((row) => row[2] === "CHECK");
    const checkNames = [...sql.matchAll(/CONSTRAINT\s+([a-z0-9_]+)\s+CHECK/gi)]
        .map((match) => match[1]);

    assert.equal(expectedChecks.length, 14);
    assert.deepEqual(
        checkNames.sort(),
        expectedChecks.map((row) => row[1]).sort(),
    );
    for (const row of expectedChecks) {
        assert.equal(
            extractCheckDefinition(sql, String(row[1])),
            row[3],
            `CHECK definition differs: ${row[1]}`,
        );
    }
    assert.ok(
        sql.indexOf("CREATE SEQUENCE public.administradores_id_seq")
        < sql.indexOf("CREATE TABLE public.administradores"),
    );
});

test("schema comparison identifies object-level drift", () => {
    const expected = {
        relations: [["example", "r"]],
        columns: [["example", 1, "id", "integer"]],
        constraints: [],
        indexes: [],
        sequences: [],
        triggers: [],
    } satisfies SchemaSnapshot;
    const actual = {
        ...expected,
        columns: [["example", 1, "id", "bigint"]],
    };

    assert.deepEqual(diffSchema(expected, actual), [{
        section: "columns",
        key: "example.id",
        expected: ["example", 1, "id", "integer"],
        actual: ["example", 1, "id", "bigint"],
    }]);
});
