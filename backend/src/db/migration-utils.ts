export interface MigrationRecord {
    version: string;
    name: string;
    checksum: string;
}

export interface MigrationFile extends MigrationRecord {
    sql: string;
}

export type SchemaSection =
    | "relations"
    | "columns"
    | "constraints"
    | "indexes"
    | "sequences"
    | "triggers";

export type SchemaSnapshot = Record<SchemaSection, unknown[][]>;

export interface SchemaDifference {
    section: SchemaSection;
    key: string;
    expected: unknown[] | null;
    actual: unknown[] | null;
}

export function orderMigrations<T extends { version: string }>(
    migrations: T[],
): T[] {
    const versions = new Set<string>();

    for (const migration of migrations) {
        if (!/^\d{3,}$/.test(migration.version)) {
            throw new Error(`Invalid migration version: ${migration.version}`);
        }
        const numericVersion = Number(migration.version);
        if (
            !Number.isSafeInteger(numericVersion) ||
            String(numericVersion).padStart(3, "0") !== migration.version
        ) {
            throw new Error(`Invalid migration version: ${migration.version}`);
        }
        if (versions.has(migration.version)) {
            throw new Error(`Duplicate migration version: ${migration.version}`);
        }
        versions.add(migration.version);
    }

    return [...migrations].sort(
        (left, right) => Number(left.version) - Number(right.version),
    );
}

export function planMigrations<T extends MigrationRecord>(
    migrations: T[],
    applied: MigrationRecord[],
): T[] {
    const orderedMigrations = orderMigrations(migrations);
    const migrationsByVersion = new Map(
        orderedMigrations.map((migration) => [migration.version, migration]),
    );
    const appliedVersions = new Set<string>();

    for (const record of applied) {
        if (appliedVersions.has(record.version)) {
            throw new Error(`Migration already recorded more than once: ${record.version}`);
        }
        appliedVersions.add(record.version);

        const migration = migrationsByVersion.get(record.version);
        if (!migration) {
            throw new Error(`Recorded migration is missing from disk: ${record.version}`);
        }
        if (
            migration.name !== record.name ||
            migration.checksum !== record.checksum
        ) {
            throw new Error(`Recorded migration differs from disk: ${record.version}`);
        }
    }

    let foundPendingVersion = false;
    for (const migration of orderedMigrations) {
        if (!appliedVersions.has(migration.version)) {
            foundPendingVersion = true;
        } else if (foundPendingVersion) {
            throw new Error(
                `Migration history has a gap before version ${migration.version}`,
            );
        }
    }

    return orderedMigrations.filter(
        (migration) => !appliedVersions.has(migration.version),
    );
}

export async function runInTransaction<T>(
    actions: {
        begin: () => Promise<unknown>;
        commit: () => Promise<unknown>;
        rollback: () => Promise<unknown>;
    },
    operation: () => Promise<T>,
): Promise<T> {
    await actions.begin();

    try {
        const result = await operation();
        await actions.commit();
        return result;
    } catch (error) {
        try {
            await actions.rollback();
        } catch (rollbackError) {
            throw new AggregateError(
                [error, rollbackError],
                "Transaction failed and rollback could not be confirmed.",
            );
        }

        throw error;
    }
}

function schemaObjectKey(section: SchemaSection, row: unknown[]): string {
    switch (section) {
        case "relations":
        case "sequences":
            return String(row[0]);
        case "columns":
            return `${row[0]}.${row[2]}`;
        case "constraints":
        case "indexes":
        case "triggers":
            return `${row[0]}.${row[1]}`;
    }
}

export function diffSchema(
    expected: SchemaSnapshot,
    actual: SchemaSnapshot,
): SchemaDifference[] {
    const sections: SchemaSection[] = [
        "relations",
        "columns",
        "constraints",
        "indexes",
        "sequences",
        "triggers",
    ];
    const differences: SchemaDifference[] = [];

    for (const section of sections) {
        const expectedByKey = new Map(
            expected[section].map((row) => [schemaObjectKey(section, row), row]),
        );
        const actualByKey = new Map(
            actual[section].map((row) => [schemaObjectKey(section, row), row]),
        );
        const keys = new Set([...expectedByKey.keys(), ...actualByKey.keys()]);

        for (const key of keys) {
            const expectedRow = expectedByKey.get(key) ?? null;
            const actualRow = actualByKey.get(key) ?? null;

            if (JSON.stringify(expectedRow) !== JSON.stringify(actualRow)) {
                differences.push({ section, key, expected: expectedRow, actual: actualRow });
            }
        }
    }

    return differences;
}
