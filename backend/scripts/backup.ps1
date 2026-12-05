param(
    [Parameter(Mandatory = $true)]
    [string]$BackupDirectory
)

$ErrorActionPreference = "Stop"

if (-not $env:PGDATABASE) {
    throw "Define PGDATABASE antes de ejecutar el respaldo."
}

$pgDump = Get-Command "pg_dump" -ErrorAction SilentlyContinue
if (-not $pgDump) {
    throw "No se encontró pg_dump. Instala las herramientas cliente de PostgreSQL 18."
}

$pgRestore = Get-Command "pg_restore" -ErrorAction SilentlyContinue
if (-not $pgRestore) {
    throw "No se encontró pg_restore. Instala las herramientas cliente de PostgreSQL 18."
}

$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "..\.."))
$projectPrefix = $projectRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) +
    [System.IO.Path]::DirectorySeparatorChar
$destination = [System.IO.Path]::GetFullPath($BackupDirectory)

if (
    $destination.Equals($projectRoot, [System.StringComparison]::OrdinalIgnoreCase) -or
    $destination.StartsWith($projectPrefix, [System.StringComparison]::OrdinalIgnoreCase)
) {
    throw "Guarda respaldos fuera del repositorio."
}

New-Item -ItemType Directory -Path $destination -Force | Out-Null
$timestamp = [DateTime]::UtcNow.ToString("yyyyMMdd'T'HHmmss'Z'")
$databaseName = $env:PGDATABASE -replace "[^A-Za-z0-9_-]", "_"
$backupFile = Join-Path $destination "${databaseName}_$timestamp.dump"

if (Test-Path -LiteralPath $backupFile) {
    throw "El archivo de respaldo ya existe; no se sobrescribió."
}

& $pgDump.Source --format=custom --file=$backupFile --dbname=$env:PGDATABASE
if ($LASTEXITCODE -ne 0) {
    if (Test-Path -LiteralPath $backupFile) {
        Remove-Item -LiteralPath $backupFile
    }
    throw "pg_dump falló; no se conservó el archivo incompleto."
}

$null = & $pgRestore.Source --list $backupFile
if ($LASTEXITCODE -ne 0) {
    throw "pg_restore no pudo leer el respaldo; conserva el archivo para diagnóstico y no lo restaures."
}

Write-Output "Respaldo custom creado y legible: $backupFile"
