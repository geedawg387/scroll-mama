# Start Vite dev server (installs deps only if node_modules missing)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$WebDir = Join-Path $Root "web"

if (-not (Test-Path (Join-Path $WebDir "package.json"))) {
    throw "web/package.json not found"
}

Set-Location $WebDir
if (-not (Test-Path "node_modules")) {
    Write-Host "Running npm install (first time)..."
    Write-Host "If you see UNABLE_TO_VERIFY_LEAF_SIGNATURE, see docs/dev-environment.html"
    npm install
    if ($LASTEXITCODE -ne 0) {
        throw "npm install failed. Use web/dist preview or fix TLS per docs/dev-environment.html"
    }
}
Write-Host "Starting http://localhost:5173"
npm run dev
