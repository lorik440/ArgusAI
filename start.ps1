# Start all ArgusAI services from one editor terminal.
# Run from the project root: .\start.ps1

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Venv = Join-Path $Root ".venv\Scripts"
$Uvicorn = Join-Path $Venv "uvicorn.exe"
$FrontendDir = Join-Path $Root "frontend"
$Vite = Join-Path $FrontendDir "node_modules\vite\bin\vite.js"
$LogDir = Join-Path $Root ".local-logs"
$NodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue

if (-not (Test-Path $Uvicorn)) {
    Write-Error "The project .venv is missing its uvicorn executable. Create .venv and install the backend and AI-engine requirements first."
    exit 1
}
if (-not $NodeCommand -or -not (Test-Path $Vite)) {
    Write-Error "Node.js and frontend dependencies are required. Install Node.js, then run 'npm install' in the frontend folder."
    exit 1
}

New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
$services = [System.Collections.Generic.List[System.Diagnostics.Process]]::new()
$oldPythonPath = $env:PYTHONPATH
$oldFfmpegOptions = $env:OPENCV_FFMPEG_CAPTURE_OPTIONS
$oldBackendUrl = $env:BACKEND_URL
$oldAiEngineUrl = $env:AI_ENGINE_URL
$oldInternalApiKey = $env:INTERNAL_API_KEY

function Start-LocalService {
    param(
        [string]$Name,
        [string]$FilePath,
        [string[]]$Arguments,
        [string]$WorkingDirectory
    )

    $process = Start-Process -FilePath $FilePath `
        -ArgumentList $Arguments `
        -WorkingDirectory $WorkingDirectory `
        -RedirectStandardOutput (Join-Path $LogDir "$Name.log") `
        -RedirectStandardError (Join-Path $LogDir "$Name-error.log") `
        -WindowStyle Hidden `
        -PassThru
    $services.Add($process)
    return $process
}

try {
    if (-not $env:INTERNAL_API_KEY) {
        $randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
        $randomBytes = New-Object byte[] 32
        $randomGenerator.GetBytes($randomBytes)
        $env:INTERNAL_API_KEY = [Convert]::ToBase64String($randomBytes)
        $randomGenerator.Dispose()
    }

    Write-Host ""
    Write-Host "  ArgusAI starting in the background..." -ForegroundColor Cyan

    $env:PYTHONPATH = Join-Path $Root "ai_engine"
    $env:OPENCV_FFMPEG_CAPTURE_OPTIONS = "rtsp_transport;tcp|fflags;nobuffer|flags;low_delay|max_delay;0"
    $aiProcess = Start-LocalService -Name "ai-engine" -FilePath $Uvicorn `
        -Arguments @("src.api:app", "--host", "127.0.0.1", "--port", "8001") `
        -WorkingDirectory (Join-Path $Root "ai_engine")
    Write-Host "  AI Engine  -> http://localhost:8001  (PID $($aiProcess.Id))" -ForegroundColor Green

    $env:PYTHONPATH = Join-Path $Root "backend"
    $env:AI_ENGINE_URL = "http://localhost:8001"
    $backendProcess = Start-LocalService -Name "backend" -FilePath $Uvicorn `
        -Arguments @("src.main:app", "--host", "127.0.0.1", "--port", "8000") `
        -WorkingDirectory (Join-Path $Root "backend")
    Write-Host "  Backend    -> http://localhost:8000  (PID $($backendProcess.Id))" -ForegroundColor Green

    $env:BACKEND_URL = "http://localhost:8000"
    $env:AI_ENGINE_URL = "http://localhost:8001"
    $serviceInternalApiKey = $env:INTERNAL_API_KEY
    $env:INTERNAL_API_KEY = $null
    $frontendProcess = Start-LocalService -Name "frontend" -FilePath $NodeCommand.Source `
        -Arguments @($Vite, "--host", "127.0.0.1", "--port", "5173") `
        -WorkingDirectory $FrontendDir
    $env:INTERNAL_API_KEY = $serviceInternalApiKey
    Write-Host "  Frontend   -> http://localhost:5173  (PID $($frontendProcess.Id))" -ForegroundColor Green

    Write-Host ""
    Write-Host "  Open http://localhost:5173" -ForegroundColor Cyan
    Write-Host "  Service logs: $LogDir" -ForegroundColor DarkGray
    Write-Host "  Press Ctrl+C here to stop all services." -ForegroundColor Yellow
    Write-Host ""

    while (($services | Where-Object { -not $_.HasExited }).Count -eq $services.Count) {
        Start-Sleep -Seconds 1
    }

    $stopped = $services | Where-Object { $_.HasExited }
    foreach ($process in $stopped) {
        Write-Host "A service process exited (PID $($process.Id)). Check its log files in $LogDir." -ForegroundColor Red
    }
}
finally {
    $env:PYTHONPATH = $oldPythonPath
    $env:OPENCV_FFMPEG_CAPTURE_OPTIONS = $oldFfmpegOptions
    $env:BACKEND_URL = $oldBackendUrl
    $env:AI_ENGINE_URL = $oldAiEngineUrl
    $env:INTERNAL_API_KEY = $oldInternalApiKey

    foreach ($process in $services) {
        if (-not $process.HasExited) {
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "ArgusAI services stopped." -ForegroundColor DarkGray
}
