# Start Go API on :8080 (file provider, config/example.yaml)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$go = Get-Command go -ErrorAction SilentlyContinue
if (-not $go) {
    $fixed = "${env:ProgramFiles}\Go\bin\go.exe"
    if (Test-Path $fixed) { $go = Get-Item $fixed }
    else { throw "Go not found. Install from https://go.dev/dl/ and restart the terminal." }
}
Set-Location (Join-Path $Root "backend")
& $go run ./cmd/scroll-mama serve --config ../config/example.yaml
