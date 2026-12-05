param(
    [Parameter(Mandatory = $true)]
    [string]$BackupFile,

    [Parameter(Mandatory = $true)]
    [string]$TargetDatabase,

    [Parameter(Mandatory = $true)]
    [switch]$ConfirmDestructiveRestore
)

$ErrorActionPreference = "Stop"

if ($TargetDatabase -cnotmatch '\A[A-Za-z_][A-Za-z0-9_]{0,62}\z') {
    throw "TargetDatabase debe ser un nombre simple de base de datos PostgreSQL. No se permiten cadenas de conexión ni caracteres especiales."
}

if ($TargetDatabase.Equals("pedros_grill", [StringComparison]::OrdinalIgnoreCase)) {
    throw "No se permite restaurar directamente sobre la base de datos pedros_grill."
}

if (-not $ConfirmDestructiveRestore) {
    throw "Debes confirmar explícitamente la restauración con -ConfirmDestructiveRestore."
}

if (-not (Test-Path -LiteralPath $BackupFile -PathType Leaf)) {
    throw "No se encontró el archivo de respaldo."
}

$pgRestore = Get-Command "pg_restore" -ErrorAction SilentlyContinue
if (-not $pgRestore) {
    throw "No se encontró pg_restore. Instala las herramientas cliente de PostgreSQL 18."
}

$null = & $pgRestore.Source --list $BackupFile
if ($LASTEXITCODE -ne 0) {
    throw "pg_restore no pudo leer el archivo de respaldo."
}

Write-Output "Destino de restauración: $TargetDatabase"
Write-Output "La restauración se ejecutará en una sola transacción y no usa --clean."
& $pgRestore.Source `
    --exit-on-error `
    --single-transaction `
    --no-owner `
    --no-privileges `
    --dbname=$TargetDatabase `
    $BackupFile

if ($LASTEXITCODE -ne 0) {
    throw "pg_restore falló; la transacción de restauración se revirtió."
}

Write-Output "Restauración completada: $TargetDatabase"
