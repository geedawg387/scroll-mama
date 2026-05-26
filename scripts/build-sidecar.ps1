# Build scroll-mama Go binary for Tauri sidecar (host target triple name)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$go = Get-Command go -ErrorAction SilentlyContinue
if (-not $go) {
    $fixed = "${env:ProgramFiles}\Go\bin\go.exe"
    if (Test-Path $fixed) { $go = Get-Item $fixed }
    else { throw "Go not found. Install from https://go.dev/dl/" }
}

$rustc = Get-Command rustc -ErrorAction SilentlyContinue
if (-not $rustc) {
    throw "Rust not found. Install from https://rustup.rs/ for Tauri desktop builds."
}
$triple = (& rustc --print host-tuple).Trim()

$binDir = Join-Path $Root "desktop\src-tauri\binaries"
New-Item -ItemType Directory -Force -Path $binDir | Out-Null

$outName = "scroll-mama-$triple.exe"
$outPath = Join-Path $binDir $outName

Push-Location (Join-Path $Root "backend")
& $go build -o $outPath ./cmd/scroll-mama
if ($LASTEXITCODE -ne 0) { Pop-Location; throw "go build failed" }
Pop-Location

Write-Host "Sidecar built: $outPath"
