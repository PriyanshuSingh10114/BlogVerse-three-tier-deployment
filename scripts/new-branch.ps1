<#
.SYNOPSIS
  Safely create a new independent local branch from the latest synchronized main
  without auto-tracking origin/main.
#>
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^(feat|fix|chore|docs|perf|refactor|security|test|ci|infra)/[a-z0-9-]+$')]
  [string]$Branch,
  [switch]$NoFetch
)

$ErrorActionPreference = "Stop"

# Ensure working tree has no tracked/staged changes
$dirty = git status --porcelain=v1
if ($dirty) {
  Write-Error "Working tree is not clean. Commit, stash, or review existing changes before branching."
  exit 1
}

# Switch to main and verify fast-forward-only sync
git switch main
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if (-not $NoFetch) {
  git fetch origin main
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  git pull --ff-only origin main
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

# Create branch explicitly without tracking origin/main
git switch --no-track -c $Branch main
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$upstream = (git for-each-ref --format="%(upstream:short)" "refs/heads/$Branch").Trim()
if ($upstream) {
  Write-Warning "Unexpected upstream detected ($upstream) — unsetting."
  git branch --unset-upstream $Branch
}

Write-Host "Created clean independent local branch '$Branch' from main ($(git rev-parse --short main)) with NO upstream tracking."
