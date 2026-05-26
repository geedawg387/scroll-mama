# Production: web build + Go sidecar + Tauri bundle
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

Write-Host "== web build =="
Push-Location (Join-Path $Root "web")
if (-not (Test-Path "node_modules")) { npm install }
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; throw "web build failed" }
Pop-Location

& "$Root\scripts\build-sidecar.ps1"

$desktop = Join-Path $Root "desktop"
if (-not (Test-Path (Join-Path $desktop "node_modules\@tauri-apps\cli"))) {
    Push-Location $desktop
    npm install
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "npm install failed" }
    Pop-Location
}

Push-Location $desktop
npm run build
Pop-Location

Write-Host "Desktop bundle complete. Check desktop\src-tauri\target\release\bundle\"
