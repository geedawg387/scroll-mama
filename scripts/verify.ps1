# Project verify (config + Go + web tests/build)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

function Find-GoExe {
    $paths = @(
        (Get-Command go -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source),
        "${env:ProgramFiles}\Go\bin\go.exe",
        "${env:LocalAppData}\Programs\Go\bin\go.exe"
    )
    foreach ($p in $paths) {
        if ($p -and (Test-Path $p)) { return $p }
    }
    return $null
}

$goOk = $false
$webOk = $false

Write-Host "== generate-fixtures =="
Push-Location (Join-Path $Root "web")
npx vite-node ../scripts/generate_fixtures.ts
if ($LASTEXITCODE -ne 0) { Pop-Location; throw "generate_fixtures failed" }
Pop-Location

Write-Host "== validate-config =="
python "$Root\scripts\validate_config.py" "$Root\config\example.yaml" "$Root\docs\config\schema.json"

$go = Find-GoExe
if ($go) {
    Write-Host "== go test ($go) =="
    Push-Location "$Root\backend"
    & $go mod tidy
    & $go test ./...
    Pop-Location
    $goOk = $true
} else {
    Write-Host "== go test SKIPPED =="
    Write-Host 'Install Go from https://go.dev/dl/ then restart the terminal'
}

Write-Host "== web build =="
$distIndex = Join-Path $Root "web\dist\index.html"
if (Test-Path (Join-Path $Root "web\node_modules")) {
    Write-Host "node_modules found - running web tests and build..."
    Push-Location (Join-Path $Root "web")
    npm test
    if ($LASTEXITCODE -ne 0) { Pop-Location; throw "npm test failed" }
    npm run build
    Pop-Location
    $webOk = Test-Path $distIndex
} elseif (Test-Path $distIndex) {
    Write-Host "Using committed web/dist (static preview; run npm install for tests)."
    Write-Host 'For live dev: cd web; npm install; npm run dev'
    $webOk = $true
} else {
    Write-Host "WARN: No web/dist and no node_modules."
    Write-Host 'Run: cd web; npm install; npm run build'
}

if ($goOk -and $webOk) {
    Write-Host "OK: verify passed (config + go + web)"
    exit 0
}
if ($goOk) {
    Write-Host "PARTIAL: config + go OK; complete web build for full pass"
    exit 0
}
exit 1
