# Serve HTML documentation at http://localhost:8765
$Root = Split-Path -Parent $PSScriptRoot
Write-Host "Serving docs at http://localhost:8765"
Set-Location (Join-Path $Root "docs")
python -m http.server 8765
