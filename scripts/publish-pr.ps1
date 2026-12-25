<#
.SYNOPSIS
  Explicitly publish ONE selected local branch and raise its PR via GitHub CLI (gh)
  only after checking existing PRs and receiving interactive human confirmation.
  Never pushes all branches, never force-pushes, never auto-merges, never adds AI co-authors.
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$Branch,
  [string]$Base = "main",
  [string]$Title,
  [string]$BodyFile
)

$ErrorActionPreference = "Stop"

if ($Branch -eq "main" -or $Branch -eq "master") {
  Write-Error "Refused: cannot open a PR from '$Branch'."
  exit 1
}

# Verify local branch exists
git show-ref --verify --quiet "refs/heads/$Branch"
if ($LASTEXITCODE -ne 0) {
  Write-Error "Local branch '$Branch' does not exist."
  exit 1
}

# Verify GitHub CLI is installed and authenticated
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Write-Error "GitHub CLI ('gh') is not installed. Install it from https://cli.github.com/ and run 'gh auth login' with your personal GitHub account."
  exit 1
}
gh auth status | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Error "GitHub CLI is not authenticated. Run 'gh auth login' first."
  exit 1
}

# Check for existing open/merged PRs for this head branch
$existing = gh pr list --head $Branch --state all --json number,state,title,url | ConvertFrom-Json
if ($existing -and $existing.Count -gt 0) {
  Write-Host "Existing PR(s) found for '$Branch':"
  $existing | Format-Table number, state, title, url -AutoSize
  Write-Error "Stopped to prevent duplicate PRs. Review the existing PR(s) above."
  exit 1
}

# Show commit summary before confirmation
Write-Host "=== Commits on '$Branch' ahead of '$Base' ==="
git log --oneline "$Base..$Branch"
Write-Host ""
Write-Host "Author identity: $(git config user.name) <$(git config user.email)>"
Write-Host "Base branch:     $Base"
Write-Host "Head branch:     $Branch"

$confirm = Read-Host "Type exactly 'PUBLISH $Branch' to push this branch and open its PR"
if ($confirm -cne "PUBLISH $Branch") {
  Write-Host "Cancelled. No remote operation performed."
  exit 0
}

# Explicit one-shot override for local .git/hooks/pre-push guard (never force-push)
$env:ALLOW_MANUAL_PUSH = "1"
try {
  git push -u origin $Branch
  if ($LASTEXITCODE -ne 0) { throw "git push failed." }
} finally {
  Remove-Item Env:ALLOW_MANUAL_PUSH -ErrorAction SilentlyContinue
}

# Create PR (no auto-merge)
$prArgs = @("pr", "create", "--base", $Base, "--head", $Branch)
if ($Title) { $prArgs += @("--title", $Title) } else { $prArgs += @("--fill") }
if ($BodyFile -and (Test-Path $BodyFile)) { $prArgs += @("--body-file", $BodyFile) }

gh @prArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Done. PR opened for '$Branch' targeting '$Base'. Review and merge manually on GitHub."
