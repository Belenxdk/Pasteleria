[CmdletBinding()]
param(
    [ValidateRange(1024,65535)][int]$PuertoApi = 8081,
    [ValidateRange(1024,65535)][int]$PuertoWeb = 5173,
    [switch]$Demo
)
$ErrorActionPreference = 'Stop'
$raiz = $PSScriptRoot
$apiDir = Join-Path $raiz 'pasteleria-api'
$webDir = Join-Path $raiz 'tienda-react'
$java = (Get-Command java.exe -ErrorAction Stop).Source
$node = (Get-Command node.exe -ErrorAction Stop).Source
$npm = (Get-Command npm.cmd -ErrorAction Stop).Source

function Verificar-Puerto([int]$Puerto) {
    $conector = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Puerto)
    try { $conector.Start() }
    catch { throw "El puerto $Puerto está ocupado. Indica otro puerto al ejecutar el script." }
    finally { $conector.Stop() }
}

function Nueva-Clave {
    $bytes = New-Object byte[] 48
    $generador = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generador.GetBytes($bytes) }
    finally { $generador.Dispose() }
    [Convert]::ToBase64String($bytes)
}

if ($PuertoApi -eq $PuertoWeb) { throw 'La API y la tienda usan puertos distintos.' }
Verificar-Puerto $PuertoApi
Verificar-Puerto $PuertoWeb
Write-Host "Java: $java"
Write-Host "Node: $node"

if ($Demo) {
    $env:DB_URL = "jdbc:h2:mem:pasteleria;MODE=MySQL;DB_CLOSE_DELAY=-1"
    $env:DB_USER = 'sa'
    $env:DB_PASSWORD = ''
    $env:DB_DDL_AUTO = 'create-drop'
    $env:JWT_SECRET = Nueva-Clave
    foreach ($rol in 'ADMIN', 'VENDEDOR', 'CLIENTE') {
        $clave = Nueva-Clave
        [Environment]::SetEnvironmentVariable("PASTELERIA_${rol}_PASSWORD", $clave, 'Process')
        Write-Host "Demo $($rol.ToLowerInvariant())@milsabores.cl / $clave"
    }
}
if (-not $env:JWT_SECRET -or [Text.Encoding]::UTF8.GetByteCount($env:JWT_SECRET) -lt 32) {
    throw 'Configura JWT_SECRET con al menos 32 bytes aleatorios o usa -Demo para una base H2 en memoria.'
}
$env:SERVER_PORT = "$PuertoApi"
$env:SERVER_ADDRESS = '127.0.0.1'
$env:VITE_API_URL = "http://127.0.0.1:$PuertoApi/api/v1"
$env:CORS_ORIGINS = "http://127.0.0.1:$PuertoWeb,http://localhost:$PuertoWeb"

$logs = Join-Path $raiz '.eft-local'
New-Item -ItemType Directory -Force -Path $logs | Out-Null
$backend = $null
$frontend = $null
try {
    Push-Location $apiDir
    try {
        & .\mvnw.cmd -B '-Dmaven.test.skip=true' package
        if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación del backend.' }
    } finally { Pop-Location }
    $vite = Join-Path $webDir 'node_modules/vite/bin/vite.js'
    if (-not (Test-Path -LiteralPath $vite)) {
        Push-Location $webDir
        try {
            & $npm ci
            if ($LASTEXITCODE -ne 0) { throw 'Falló la instalación de dependencias npm.' }
        } finally { Pop-Location }
    }
    $backend = Start-Process $java -ArgumentList '-jar', 'target/pasteleria-api-0.0.1-SNAPSHOT.jar' `
        -WorkingDirectory $apiDir -PassThru -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logs 'api.log') -RedirectStandardError (Join-Path $logs 'api-error.log')
    $frontend = Start-Process $node -ArgumentList 'node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', "$PuertoWeb", '--strictPort' `
        -WorkingDirectory $webDir -PassThru -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $logs 'web.log') -RedirectStandardError (Join-Path $logs 'web-error.log')

    $api = "http://127.0.0.1:$PuertoApi"
    $web = "http://127.0.0.1:$PuertoWeb"
    foreach ($url in "$api/api/v1/productos", $web) {
        $limite = (Get-Date).AddSeconds(45)
        do {
            if ($backend.HasExited -or $frontend.HasExited) { throw "Un proceso terminó. Revisa $logs." }
            try {
                $listo = (Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 2).StatusCode -eq 200
            } catch { $listo = $false }
            if (-not $listo) { Start-Sleep -Milliseconds 500 }
        } while (-not $listo -and (Get-Date) -lt $limite)
        if (-not $listo) { throw "La URL $url no respondió. Revisa $logs." }
    }

    Write-Host "Tienda $web"
    Write-Host "Swagger $api/swagger-ui/index.html"
    Write-Host 'Presiona Intro para detener los dos servicios.'
    [void][Console]::ReadLine()
} finally {
    foreach ($proceso in $frontend, $backend) {
        if ($proceso -and -not $proceso.HasExited) { Stop-Process -Id $proceso.Id }
    }
}
