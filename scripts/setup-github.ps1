# Create GitHub repo, add origin, push master and tags.
# Requires: GitHub CLI (gh) authenticated — run: gh auth login
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$RepoName = "scroll-momma"

function Find-GhExe {
    $paths = @(
        (Get-Command gh -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source),
        "${env:ProgramFiles}\GitHub CLI\gh.exe",
        "${env:LocalAppData}\Programs\GitHub CLI\gh.exe",
        "$env:TEMP\gh-cli\bin\gh.exe"
    )
    foreach ($p in $paths) {
        if ($p -and (Test-Path $p)) { return $p }
    }
    return $null
}

$gh = Find-GhExe
if (-not $gh) {
    Write-Host "GitHub CLI (gh) not found."
    Write-Host "Install: winget install GitHub.cli --source winget"
    Write-Host "Or download: https://github.com/cli/cli/releases"
    exit 1
}

Write-Host "Using gh: $gh"
& $gh auth status 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Log in first:"
    Write-Host "  gh auth login -h github.com -p https -w"
    exit 1
}

Set-Location $Root

$existing = git remote get-url origin 2>$null
if ($existing) {
    Write-Host "Remote origin already set: $existing"
} else {
    Write-Host "Creating private repo $RepoName on GitHub..."
    & $gh repo create $RepoName --private --description "scroll-mama: 5-table SQL comparator (DevSecOps)" --source . --remote origin
    if ($LASTEXITCODE -ne 0) {
        throw "gh repo create failed (repo may already exist — add remote manually)"
    }
}

Write-Host "Pushing master and tags..."
git push -u origin master --tags
Write-Host "Done. View repo:"
& $gh repo view --web 2>$null
if ($LASTEXITCODE -ne 0) {
    $user = (& $gh api user -q .login 2>$null)
    if ($user) {
        Write-Host "  https://github.com/$user/$RepoName"
    }
}
