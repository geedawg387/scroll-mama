$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$iconDir = Join-Path (Split-Path -Parent $PSScriptRoot) "desktop\src-tauri\icons"
New-Item -ItemType Directory -Force -Path $iconDir | Out-Null

foreach ($size in @(32, 128, 256)) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::FromArgb(37, 99, 235))
    $bmp.Save((Join-Path $iconDir "${size}x${size}.png"))
    $g.Dispose()
    $bmp.Dispose()
}

Copy-Item (Join-Path $iconDir "128x128.png") (Join-Path $iconDir "icon.png")
Write-Host "Icons written to $iconDir"
