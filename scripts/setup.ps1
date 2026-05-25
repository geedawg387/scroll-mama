# One-shot setup using tools already installed (no winget)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

Write-Host "scroll-mama setup (PowerShell + Python + Go + npm)"
Write-Host "=================================================="

Write-Host "`n[1/3] Python deps..."
pip install -r "$Root\scripts\requirements.txt"

Write-Host "`n[2/3] Config validation..."
python "$Root\scripts\validate_config.py" "$Root\config\example.yaml" "$Root\docs\config\schema.json"

Write-Host "`n[3/3] Go modules + tests..."
$go = Get-Command go -ErrorAction SilentlyContinue
if (-not $go) {
    Write-Host "Go not on PATH. Install from https://go.dev/dl/ then re-run setup."
} else {
    Push-Location (Join-Path $Root "backend")
    go mod tidy
    go test ./...
    Pop-Location
}

Write-Host "`nWeb: run scripts\dev-web.ps1 (requires npm install in web/ if you need live Vite)"
Write-Host "Done. Run: powershell -File scripts\verify.ps1"
