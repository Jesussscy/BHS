$ErrorActionPreference = 'Stop'
if ($PSScriptRoot) { Set-Location -LiteralPath $PSScriptRoot }
if (!(Test-Path -LiteralPath '.env') -or !(Test-Path -LiteralPath 'scripts/configure-local-postgres.js')) {
    throw 'Ejecuta este archivo desde la carpeta beverlyhills.'
}
$postgresCredential = Read-Host 'Contraseña de postgres elegida durante la instalación' -AsSecureString
if ($postgresCredential.Length -eq 0) { throw 'No se recibió ninguna contraseña. Ejecuta el archivo de nuevo y escríbela antes de pulsar Enter.' }
$postgresPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($postgresCredential)
try {
    $postgresPlain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($postgresPointer)
    $postgresJson = @{ password = [string]$postgresPlain } | ConvertTo-Json -Compress
    $postgresEncoding = $OutputEncoding
    try {
        $OutputEncoding = New-Object System.Text.UTF8Encoding($false)
        $postgresJson | & node --env-file=.env scripts/configure-local-postgres.js
    } finally { $OutputEncoding = $postgresEncoding }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($postgresPointer)
    $postgresPlain = $null
    $postgresJson = $null
}
if ($LASTEXITCODE -eq 0) { Write-Host 'Base y cuentas de prueba preparadas. Inicia el portal con npm start.' }
Read-Host 'Pulsa Enter para cerrar'
