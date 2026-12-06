param(
  [switch]$ConfirmSyntheticDatabase,

  [string]$BackupDirectory = 'backups'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not $ConfirmSyntheticDatabase) {
  throw 'Este procedimiento solo sirve para la base local sintética. Vuelve a ejecutarlo con -ConfirmSyntheticDatabase tras verificar el entorno.'
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  throw 'Docker CLI no está instalado.'
}
docker info --format '{{.ServerVersion}}' *> $null
if ($LASTEXITCODE -ne 0) {
  throw 'El daemon Docker no está disponible.'
}

$backupId = (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '-' + [guid]::NewGuid().ToString('N')
$backupPath = Join-Path $BackupDirectory "bhs-$backupId.dump"
$backupPartialPath = Join-Path $BackupDirectory ".bhs-$backupId.partial.dump"
$containerDumpPath = "/tmp/bhs-$backupId.dump"
$restoreDb = 'bhs_restore_' + [guid]::NewGuid().ToString('N').Substring(0, 12)
$backupComplete = $false
$backupPartialCreated = $false
$restoreDbCreated = $false
$restoreVerified = $false
$countsSql = "SELECT (SELECT count(*) FROM schema_migrations),(SELECT count(*) FROM users),(SELECT count(*) FROM students),(SELECT count(*) FROM records),(SELECT count(*) FROM submissions),(SELECT count(*) FROM privacy_requests);"

function Invoke-Compose {
  param([Parameter(Mandatory = $true)][string[]]$Arguments)
  & docker compose @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "Falló docker compose: $($Arguments -join ' ')"
  }
}

function Get-DatabaseCounts {
  param([Parameter(Mandatory = $true)][string]$DatabaseName)
  $result = & docker compose exec -T database psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U bhs -d $DatabaseName -c $countsSql 2>&1
  if ($LASTEXITCODE -ne 0) {
    throw "No se pudieron consultar los conteos de $DatabaseName."
  }
  $line = ($result | Select-Object -Last 1).ToString().Trim()
  if ($line -notmatch '^\d+\|\d+\|\d+\|\d+\|\d+\|\d+$') {
    throw "La consulta de verificación no devolvió el formato esperado para $DatabaseName."
  }
  return $line
}

$containerDumpMayExist = $false
try {
  New-Item -ItemType Directory -Force -Path $BackupDirectory | Out-Null
  if ((Test-Path -LiteralPath $backupPath) -or (Test-Path -LiteralPath $backupPartialPath)) {
    throw 'El identificador único del respaldo ya existe; no se sobrescribe ningún archivo.'
  }
  $sourceCounts = Get-DatabaseCounts -DatabaseName 'bhs'

  $containerDumpMayExist = $true
  Invoke-Compose -Arguments @('exec', '-T', 'database', 'pg_dump', '-U', 'bhs', '-d', 'bhs', '-Fc', '-f', $containerDumpPath)
  Invoke-Compose -Arguments @('exec', '-T', 'database', 'pg_restore', '--list', $containerDumpPath) | Out-Null
  $backupPartialCreated = $true
  Invoke-Compose -Arguments @('cp', "database:$containerDumpPath", $backupPartialPath)
  if (-not (Test-Path -LiteralPath $backupPartialPath) -or (Get-Item -LiteralPath $backupPartialPath).Length -le 0) {
    throw 'El archivo copiado no existe o está vacío.'
  }

  $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $backupPartialPath).Hash
  Move-Item -LiteralPath $backupPartialPath -Destination $backupPath
  $backupPartialCreated = $false
  $backupComplete = $true
  Invoke-Compose -Arguments @('exec', '-T', 'database', 'createdb', '-U', 'bhs', $restoreDb)
  $restoreDbCreated = $true
  Invoke-Compose -Arguments @('cp', $backupPath, "database:$containerDumpPath")
  Invoke-Compose -Arguments @('exec', '-T', 'database', 'pg_restore', '--exit-on-error', '--no-owner', '-U', 'bhs', '-d', $restoreDb, $containerDumpPath)

  $restoredCounts = Get-DatabaseCounts -DatabaseName $restoreDb
  if ($restoredCounts -ne $sourceCounts) {
    throw "Los conteos de la restauración no coinciden con la base origen. Base de ensayo conservada: $restoreDb"
  }
  $restoreVerified = $true
  Invoke-Compose -Arguments @('exec', '-T', 'database', 'dropdb', '-U', 'bhs', $restoreDb)
  $restoreDbCreated = $false

  [pscustomobject]@{
    BackupPath = (Resolve-Path -LiteralPath $backupPath).Path
    Sha256 = $hash
    VerifiedCounts = $restoredCounts
    RestoreDatabase = $restoreDb
    RestoreDatabaseRemoved = $true
  }
} finally {
  if ($containerDumpMayExist) {
    & docker compose exec -T database rm -f $containerDumpPath *> $null
    if ($LASTEXITCODE -ne 0) {
      Write-Warning 'No se pudo eliminar el dump temporal del contenedor.'
    }
  }
  if (-not $backupComplete -and (Test-Path -LiteralPath $backupPath)) {
    Write-Warning 'El archivo final de respaldo ya está creado; se conserva para evitar eliminar datos no identificados.'
  }
  if ($backupPartialCreated -and (Test-Path -LiteralPath $backupPartialPath)) {
    Remove-Item -LiteralPath $backupPartialPath -Force
  }
  if ($restoreDbCreated) {
    Write-Warning "El ensayo no terminó correctamente; se conserva la base aislada $restoreDb para investigar."
  }
}
