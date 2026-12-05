# PostgreSQL schema, migrations, backup and restore

## Read-only schema audit

Audited on 2026-11-23 against `pedros_grill`, PostgreSQL 18.7. The database reported `TimeZone = America/Caracas` and `search_path = "$user", public`. The public schema contained only `administradores`, `solicitudes_contrato`, and `administradores_id_seq`. There are no foreign keys or user-defined triggers on these tables. The sequence is owned by `administradores.id`.

The audit queried catalog and information-schema metadata only. It did not select table rows, so no password hashes or personal values were read.

### Columns

| Table | Column | Type | NULL | Default |
|---|---|---|---|---|
| administradores | id | integer | NO | `nextval('administradores_id_seq'::regclass)` |
| administradores | nombre | varchar(100) | NO | — |
| administradores | usuario | varchar(50) | NO | — |
| administradores | correo | varchar(150) | NO | — |
| administradores | password_hash | text | NO | — |
| administradores | activo | boolean | NO | `true` |
| administradores | fecha_creacion | timestamp without time zone | NO | `CURRENT_TIMESTAMP` |
| administradores | fecha_actualizacion | timestamp without time zone | NO | `CURRENT_TIMESTAMP` |
| solicitudes_contrato | id | uuid | NO | — |
| solicitudes_contrato | nombre_empresa | varchar(150) | NO | — |
| solicitudes_contrato | nombre_contacto | varchar(150) | NO | — |
| solicitudes_contrato | correo_empresa | varchar(180) | NO | — |
| solicitudes_contrato | telefono_contacto | varchar(30) | NO | — |
| solicitudes_contrato | cantidad_empleados | integer | NO | — |
| solicitudes_contrato | tipo_alimentacion | text[] | NO | — |
| solicitudes_contrato | frecuencia_servicio | varchar(30) | NO | — |
| solicitudes_contrato | observaciones | text | YES | — |
| solicitudes_contrato | estado | varchar(30) | NO | `'pendiente'::character varying` |
| solicitudes_contrato | fecha_solicitud | timestamp with time zone | NO | `now()` |

### Keys, indexes and sequence

- `administradores_pkey`: primary key on `administradores(id)`.
- `administradores_correo_key`: unique on `administradores(correo)`.
- `administradores_usuario_key`: unique on `administradores(usuario)`.
- `solicitudes_contrato_pkey`: primary key on `solicitudes_contrato(id)`.
- Those four constraints account for all four audited indexes; no additional indexes were found.
- `administradores_id_seq`: integer sequence, starts at 1, increments by 1, minimum 1, maximum 2147483647, cache 1, no cycle; owned by `administradores.id`.
- No foreign-key constraints or user-defined triggers were found.

### The 14 catalogued CHECK constraints

The following names and expressions were read from `pg_constraint` using `pg_get_constraintdef` on PostgreSQL 18.7. They are reproduced in [001_initial_schema.sql](./001_initial_schema.sql) and in the baseline comparison manifest [expected-schema.json](./expected-schema.json).

| Table | Constraint | Catalog definition |
|---|---|---|
| administradores | `chk_administradores_correo_no_vacio` | `CHECK (correo IS NOT NULL AND correo::text !~ '^[[:space:]]*$'::text)` |
| administradores | `chk_administradores_nombre_no_vacio` | `CHECK (nombre IS NOT NULL AND nombre::text !~ '^[[:space:]]*$'::text)` |
| administradores | `chk_administradores_usuario_no_vacio` | `CHECK (usuario IS NOT NULL AND usuario::text !~ '^[[:space:]]*$'::text)` |
| solicitudes_contrato | `chk_estado` | `CHECK (estado::text = ANY (ARRAY['pendiente'::character varying, 'en_revision'::character varying, 'respondida'::character varying, 'aprobada'::character varying, 'rechazada'::character varying]::text[]))` |
| solicitudes_contrato | `chk_frecuencia` | `CHECK (frecuencia_servicio::text = ANY (ARRAY['diario'::character varying, 'semanal'::character varying, 'mensual'::character varying, 'ocasional'::character varying]::text[]))` |
| solicitudes_contrato | `chk_solicitudes_contrato_tipo_alimentacion_no_vacio` | `CHECK (cardinality(tipo_alimentacion) > 0 AND array_ndims(tipo_alimentacion) = 1)` |
| solicitudes_contrato | `chk_solicitudes_contrato_tipo_alimentacion_sin_duplicados` | `CHECK (cardinality(array_positions(tipo_alimentacion, 'desayuno'::text)) <= 1 AND cardinality(array_positions(tipo_alimentacion, 'almuerzo'::text)) <= 1 AND cardinality(array_positions(tipo_alimentacion, 'cena'::text)) <= 1 AND cardinality(array_positions(tipo_alimentacion, 'refrigerios'::text)) <= 1 AND cardinality(array_positions(tipo_alimentacion, 'combinado'::text)) <= 1)` |
| solicitudes_contrato | `chk_solicitudes_contrato_tipo_alimentacion_valores` | `CHECK (array_position(tipo_alimentacion, NULL::text) IS NULL AND tipo_alimentacion <@ ARRAY['desayuno'::text, 'almuerzo'::text, 'cena'::text, 'refrigerios'::text, 'combinado'::text])` |
| solicitudes_contrato | `chk_solicitudes_correo_empresa_longitud` | `CHECK (correo_empresa IS NOT NULL AND char_length(regexp_replace(correo_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 1 AND char_length(regexp_replace(correo_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 180)` |
| solicitudes_contrato | `chk_solicitudes_nombre_contacto_longitud` | `CHECK (nombre_contacto IS NOT NULL AND char_length(regexp_replace(nombre_contacto::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 2 AND char_length(regexp_replace(nombre_contacto::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 100)` |
| solicitudes_contrato | `chk_solicitudes_nombre_empresa_longitud` | `CHECK (nombre_empresa IS NOT NULL AND char_length(regexp_replace(nombre_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 2 AND char_length(regexp_replace(nombre_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 120)` |
| solicitudes_contrato | `chk_solicitudes_observaciones_longitud` | `CHECK (observaciones IS NULL OR char_length(observaciones) <= 1000)` |
| solicitudes_contrato | `chk_solicitudes_telefono_contacto_formato` | `CHECK (telefono_contacto IS NOT NULL AND char_length(telefono_contacto::text) <= 30 AND telefono_contacto::text !~ '^[[:space:]]*$'::text AND telefono_contacto::text !~ '^[[:space:]]'::text AND telefono_contacto::text !~ '[[:space:]]$'::text AND telefono_contacto::text ~ '^[+]?[0-9[:space:]\().-]+$'::text AND char_length(regexp_replace(telefono_contacto::text, '[^0-9]'::text, ''::text, 'g'::text)) >= 7 AND char_length(regexp_replace(telefono_contacto::text, '[^0-9]'::text, ''::text, 'g'::text)) <= 15)` |
| solicitudes_contrato | `solicitudes_contrato_cantidad_empleados_check` | `CHECK (cantidad_empleados > 0)` |

These are the actual `pg_get_constraintdef` expressions from the audit, including casts and regex flags. The same definitions are also preserved in the manifest and migration file.

## Migration system

SQL migrations live in `migrations/` and use zero-padded numeric versions such as `001_initial_schema.sql`. Do not edit an applied migration; add a higher-numbered migration instead.

The command-line runner:

- stores applied versions, names, SHA-256 checksums, and timestamps in `public.schema_migrations`;
- sorts versions, rejects duplicate files and gaps, rejects unknown recorded versions, and refuses checksum/name drift;
- serializes migration and baseline commands with a PostgreSQL advisory lock;
- wraps each migration and its history insert in one transaction, rolling back on failure;
- does not run from the application server or automatically at startup.
- requires the `migrations/` directory to be deployed beside `dist/`; the compiled runner reads its SQL and manifest from that directory.

The initial migration reproduces both audited tables, all column order/types/defaults/NOT NULL constraints, primary and unique keys, all 14 CHECK constraints, the four associated indexes, and the administrator ID sequence. It contains no rows or credentials.

Migration `002_solicitud_tracking_links.sql` adds the tracking-link table for public request-status links. It stores only a SHA-256 token hash, expires links after 30 days, and supports revocation and replacement. The public endpoint returns the company name, request status, submission date, service details and observations. It does not return contact names, email addresses or phone numbers. The baseline manifest remains unchanged because it describes the pre-migration schema.

### Commands

Run these from `backend\`. Build before using the commands:

```powershell
npm run build
npm run db:status
npm run db:baseline:check
```

For a **new empty database**, set the connection environment to that database and explicitly run:

```powershell
npm run db:migrate
```

For an existing database already baselined at version 001, review the migration and explicitly run `npm run db:migrate` to apply version 002. This migration has not been applied to the active database.

For the existing `pedros_grill` database, first run the read-only check. Only if it reports an exact match should an operator explicitly run:

```powershell
npm run db:baseline
npm run db:status
```

Baseline does not execute `001_initial_schema.sql`: it compares public relations, every column property/default/nullability, constraints and their definitions, indexes, sequences, and user-defined triggers with `expected-schema.json`. It creates the migration ledger and records version 001 only after the comparison succeeds. A mismatch reports the differing schema objects and rolls back; there is no force option. Running baseline again is idempotent.

`db:status` and `db:baseline:check` are read-only. Neither creates the ledger. Do not use `db:migrate` against the existing database before baseline; the initial DDL will conflict with existing objects and its transaction will roll back.

## Backups

PostgreSQL 18.7 client tools (`psql`, `pg_dump`, and `pg_restore`) are installed under `C:\Program Files\PostgreSQL\18\bin` but were not on `PATH` during this audit. Add that directory to the current shell's `PATH` before running the scripts. The backup/restore scripts were not executed.

Provide connection values through libpq environment variables or a `PGSERVICE` entry. For passwords, prefer a `PGPASSFILE` outside the repository with restrictive Windows ACLs, or the tool's interactive prompt. Do not put passwords in command arguments or scripts. The scripts do not load or print `.env`.

Create a complete custom-format dump outside the repository:

```powershell
$env:PGHOST = "<database-host>"
$env:PGPORT = "5432"
$env:PGDATABASE = "pedros_grill"
$env:PGUSER = "<database-user>"
$env:PGPASSFILE = "$env:APPDATA\postgresql\pgpass.conf"
.\scripts\backup.ps1 -BackupDirectory "D:\DatabaseBackups\PedrosGrill"
```

The file name is `<PGDATABASE>_YYYYMMDDTHHmmssZ.dump` (UTC), with unsafe filename characters replaced by underscores. For this database it is `pedros_grill_YYYYMMDDTHHmmssZ.dump`. The script refuses a destination inside the repository, uses `pg_dump --format=custom`, and validates the result with `pg_restore --list`. Backups are ignored by Git as an additional safeguard. Retention and off-site copies should be set by the eventual storage/provider policy; no automatic deletion is configured.

For a plain SQL dump instead, use `pg_dump --format=plain --file "<outside-repository-path>\pedros_grill_YYYYMMDDTHHmmssZ.sql" --dbname="$env:PGDATABASE"`. Custom format is recommended for selective and controlled `pg_restore` operations.

## Restore and restore testing

Never restore to `pedros_grill`. The restore script blocks that target, verifies that the custom dump is readable, uses one transaction, and does not use `--clean` or `--create`.

Create a new, empty, explicitly disposable database first, then restore to that database:

```powershell
createdb pedros_grill_restore_test
.\scripts\restore.ps1 `
  -BackupFile "D:\DatabaseBackups\PedrosGrill\pedros_grill_YYYYMMDDTHHmmssZ.dump" `
  -TargetDatabase "pedros_grill_restore_test"
```

The restore connection uses the same `PGHOST`, `PGPORT`, `PGUSER`, and secure password mechanism; `TargetDatabase` selects the restore destination. Confirm the destination name and server before running. To verify the restored schema, point `PGDATABASE` at the disposable database and run `npm run db:baseline:check`.

No disposable database was present during this work, and no database was created for testing. The initial migration was not executed against any database. Before considering it integration-tested, use a separate PostgreSQL 18.7 disposable database: create it empty, point `PGDATABASE` to it, run `npm run db:migrate`, then `npm run db:status` and `npm run db:baseline:check`. Never substitute `pedros_grill` for that target.

## Provider-dependent decisions

- Tune `PG_POOL_MAX` against the database connection cap and total backend instance count; `10` matches the node-postgres default, not a provider guarantee.
- Adjust idle, connection, and readiness timeouts to the selected provider/network.
- Configure SSL only after the provider's certificate and connection requirements are known.
- Define backup retention, encryption-at-rest, access control, and off-site storage with the selected provider/operations policy.
