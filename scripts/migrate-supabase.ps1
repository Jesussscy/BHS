$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$poolerHost = $null
$projectRef = $null
$managedVariables = @(
  'NODE_ENV', 'DB_POOL_MAX', 'DATABASE_URL', 'MIGRATION_DATABASE_URL',
  'SUPABASE_CA_CERT', 'BHS_SETUP_DIAGNOSTICS', 'BHS_BOOTSTRAP_ADMIN_NAME', 'BHS_BOOTSTRAP_ADMIN_EMAIL', 'BHS_BOOTSTRAP_ADMIN_PASSWORD'
)
$previousVariables = @{}
foreach ($name in $managedVariables) {
  $previousVariables[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
}

function Read-SecretText([string] $Prompt) {
  $secure = Read-Host $Prompt -AsSecureString
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    $secure.Dispose()
  }
}

function New-SupabasePoolerUrl([string] $Role, [string] $Password) {
  $encodedPassword = [Uri]::EscapeDataString($Password)
  $user = [Uri]::EscapeDataString($Role) + '.' + $projectRef
  return "postgresql://${user}:${encodedPassword}@${poolerHost}:6543/postgres?sslmode=verify-full"
}

$runtimePassword = $null
$migratorPassword = $null
$adminPassword = $null
$exitCode = 0
try {
  Set-Location $projectRoot
  $poolerHost = (Read-Host 'Host regional del pooler (por ejemplo, aws-1-us-west-2.pooler.supabase.com)').Trim().ToLowerInvariant()
  if ([Uri]::CheckHostName($poolerHost) -ne [UriHostNameType]::Dns -or $poolerHost -notmatch '\.pooler\.supabase\.com$') {
    throw 'El host debe ser un nombre DNS del pooler Supabase terminado en .pooler.supabase.com.'
  }
  $projectRef = (Read-Host 'Referencia exacta de 20 caracteres del proyecto Supabase').Trim()
  if ($projectRef -notmatch '^[a-z0-9]{20}$') { throw 'La referencia del proyecto Supabase no tiene el formato esperado.' }
  Write-Host "Destino de las migraciones: $projectRef en $poolerHost."
  $confirmation = Read-Host "Escribe MIGRAR $projectRef para confirmar que este destino es el correcto"
  if ($confirmation -cne "MIGRAR $projectRef") { throw 'Se canceló antes de solicitar credenciales o conectar a PostgreSQL.' }

  $caPath = Join-Path $projectRoot 'certs/prod-ca-2021.crt'
  if (-not (Test-Path -LiteralPath $caPath -PathType Leaf)) { throw 'Falta certs/prod-ca-2021.crt. Descarga el certificado CA desde Supabase Database Settings > SSL Configuration.' }
  $env:SUPABASE_CA_CERT = [IO.File]::ReadAllText($caPath)
  Write-Host 'Introduce las contraseñas de bhs_runtime y bhs_migrator. No aparecerán en pantalla ni se guardarán en .env.'
  $runtimePassword = Read-SecretText 'Contraseña de bhs_runtime'
  $migratorPassword = Read-SecretText 'Contraseña de bhs_migrator'
  if ([string]::IsNullOrWhiteSpace($runtimePassword) -or [string]::IsNullOrWhiteSpace($migratorPassword)) {
    throw 'Las dos contraseñas son obligatorias.'
  }

  $env:NODE_ENV = 'production'
  $env:DB_POOL_MAX = '2'
  $env:BHS_SETUP_DIAGNOSTICS = '1'
  $env:DATABASE_URL = New-SupabasePoolerUrl 'bhs_runtime' $runtimePassword
  $env:MIGRATION_DATABASE_URL = New-SupabasePoolerUrl 'bhs_migrator' $migratorPassword
  $runtimePassword = $null
  $migratorPassword = $null

  Write-Host 'Aplicando migraciones en Supabase...'
  npm run db:migrate
  if ($LASTEXITCODE -ne 0) { throw 'Falló db:migrate. Revisa usuario, contraseña y logs; las credenciales no se imprimen.' }

  $name = Read-Host 'Nombre que aparecerá en la cuenta del primer administrador'
  $email = Read-Host 'Correo del primer administrador'
  Write-Host "Esto creará una cuenta administradora del Portal BHS para $email, con acceso a la información del portal."
  $confirmation = Read-Host 'Escribe SI para crearla ahora; otra respuesta dejará las migraciones aplicadas y omitirá el alta'
  if ($confirmation -ceq 'SI') {
    $adminPassword = Read-SecretText 'Contraseña nueva y única para el administrador del portal'
    if ([string]::IsNullOrWhiteSpace($adminPassword)) { throw 'La contraseña del administrador es obligatoria.' }
    $env:BHS_BOOTSTRAP_ADMIN_NAME = $name
    $env:BHS_BOOTSTRAP_ADMIN_EMAIL = $email
    $env:BHS_BOOTSTRAP_ADMIN_PASSWORD = $adminPassword
    $adminPassword = $null
    Write-Host 'Creando la cuenta inicial...'
    npm run db:bootstrap-admin
    if ($LASTEXITCODE -ne 0) { throw 'Falló db:bootstrap-admin; la cuenta no se confirmó.' }
  } else {
    Write-Host 'Migraciones aplicadas. Se omitió la cuenta inicial.'
  }
} catch {
  Write-Error $_.Exception.Message
  $exitCode = 1
} finally {
  foreach ($name in $managedVariables) {
    $original = $previousVariables[$name]
    if ($null -eq $original) {
      [Environment]::SetEnvironmentVariable($name, $null, 'Process')
    } else {
      [Environment]::SetEnvironmentVariable($name, $original, 'Process')
    }
  }
  $runtimePassword = $null
  $migratorPassword = $null
  $adminPassword = $null
}

exit $exitCode
