# Dev: build Go sidecar + run Tauri desktop (web via Vite on :5173)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

& "$Root\scripts\build-sidecar.ps1"

$desktop = Join-Path $Root "desktop"
if (-not (Test-Path (Join-Path $desktop "node_modules\@tauri-apps\cli"))) {
    Write-Host "Installing desktop npm dependencies..."
    Push-Location $desktop
    npm install
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "npm install failed in desktop/" }
    Pop-Location
}

Push-Location $desktop
npm run dev
