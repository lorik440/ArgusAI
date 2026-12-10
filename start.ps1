# ArgusAI – start all services locally using the .venv
# Run from the project root: .\start.ps1

$Root    = $PSScriptRoot
$Venv    = "$Root\.venv\Scripts"
$Uvicorn = "$Venv\uvicorn.exe"

if (-not (Test-Path $Uvicorn)) {
    Write-Error "venv not found. Run: python -m venv .venv && .venv\Scripts\pip install -r ai_engine/requirements.txt -r backend/requirements.txt"
    exit 1
}

Write-Host ""
Write-Host "  ArgusAI starting..." -ForegroundColor Cyan
Write-Host ""

# ── AI Engine ────────────────────────────────────────────────────────────────
$aiCmd = @"
`$env:PYTHONPATH='$Root\ai_engine'
`$env:OPENCV_FFMPEG_CAPTURE_OPTIONS='rtsp_transport;tcp'
Set-Location '$Root\ai_engine'
& '$Uvicorn' src.api:app --host 0.0.0.0 --port 8001
"@

$aiProcess = Start-Process powershell -ArgumentList "-NoProfile -Command $aiCmd" -PassThru
Write-Host "  AI Engine  → http://localhost:8001  (PID $($aiProcess.Id))" -ForegroundColor Green

# ── Backend ──────────────────────────────────────────────────────────────────
$backendCmd = @"
`$env:PYTHONPATH='$Root\backend'
`$env:AI_ENGINE_URL='http://localhost:8001'
Set-Location '$Root\backend'
& '$Uvicorn' src.main:app --host 0.0.0.0 --port 8000
"@

$backendProcess = Start-Process powershell -ArgumentList "-NoProfile -Command $backendCmd" -PassThru
Write-Host "  Backend    → http://localhost:8000  (PID $($backendProcess.Id))" -ForegroundColor Green

# ── Frontend ─────────────────────────────────────────────────────────────────
$frontendCmd = @"
`$env:BACKEND_URL='http://localhost:8000'
`$env:AI_ENGINE_URL='http://localhost:8001'
Set-Location '$Root\frontend'
npm run dev
"@

$frontendProcess = Start-Process powershell -ArgumentList "-NoProfile -Command $frontendCmd" -PassThru
Write-Host "  Frontend   → http://localhost:5173  (PID $($frontendProcess.Id))" -ForegroundColor Green

Write-Host ""
Write-Host "  Open: http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Press Ctrl+C to stop all services." -ForegroundColor Yellow
Write-Host ""

try {
    while ($true) { Start-Sleep -Seconds 5 }
}
finally {
    Write-Host "`n  Stopping services..." -ForegroundColor Yellow
    @($aiProcess, $backendProcess, $frontendProcess) | ForEach-Object {
        if ($_ -and -not $_.HasExited) {
            Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "  Done." -ForegroundColor Green
}
