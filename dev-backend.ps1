# Run from repo root (or any subfolder): starts Go API on http://localhost:8080
$Root = $PSScriptRoot
& (Join-Path $Root "scripts\dev-backend.ps1")
