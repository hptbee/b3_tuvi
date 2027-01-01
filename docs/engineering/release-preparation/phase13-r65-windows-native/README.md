# R65 — native Windows resume and exact verification contract

**Status: BLOCKED_EXTERNAL — PC was offline at the 2027-01-01 checkpoint.**
This is an execution manifest, not a Windows result. Linux checkout-index true/false
evidence at the prior private candidate does not certify native Windows.
Hosted GitHub Actions and Docker/deployment remain deferred.

## Resume inputs and containment

- Select a stable actual remote candidate after integrating the applicable LF and CI fixes.
  Record its immutable full commit AND tree; do not substitute a moving branch name.
- Windows PowerShell, native NTFS, Git full history and Node 22 (record exact version).
  Do not reuse WSL or Linux node_modules, junctions or a dirty worktree.
- In the authenticated owner's repository, fetch origin and record git status, worktree list,
  existing process census, and current refs before adding new sibling worktrees.
- Choose a fresh absolute evidence directory outside the repository/worktrees; retain
  logs and exit status. No deletion/replacement of existing data. Source/receipt/private
  paths remain private and never become PR attachments.
- The final target must contain precise LF entries for all four Phase 13 delegated
  records below plus the previously required byte-pinned inventory. If they are
  absent, stop the affected branch gate and report the actual failure.

## Native Windows commands (run once per stable candidate)

From PowerShell in the actual repository, set the following values explicitly.
Commands are deliberately fail-fast; record failures honestly, not a PASS.

```powershell
$ErrorActionPreference = 'Stop'
$Repo = 'C:\Project\b3_tuvi'       # verify the actual checkout first
$Head = '<FULL_REMOTE_CANDIDATE_SHA>'
$ExpectedTree = '<FULL_CANDIDATE_TREE_SHA>'
$Evidence = '<FRESH_ABSOLUTE_EVIDENCE_DIRECTORY>'
$Threads = 2                       # adjust only for measured resources, not test scope
if ($env:OS -ne 'Windows_NT') { throw 'Native Windows required' }
if ($Head -notmatch '^[0-9a-f]{40}$' -or $ExpectedTree -notmatch '^[0-9a-f]{40}$') {
  throw 'Explicit immutable candidate required'
}
if (Test-Path -LiteralPath $Evidence) { throw 'Evidence directory already exists' }
New-Item -ItemType Directory -Path $Evidence | Out-Null
function Logged([string]$Label, [scriptblock]$Command) {
  & $Command 2>&1 | Tee-Object -FilePath (Join-Path $Evidence "$Label.log")
  $code = $LASTEXITCODE
  "$Label exit=$code at=$([DateTime]::UtcNow.ToString('o'))" |
    Add-Content -LiteralPath (Join-Path $Evidence 'exit-status.txt')
  if ($code -ne 0) { throw "$Label failed ($code)" }
}
Set-Location -LiteralPath $Repo
Logged 'git-status' { git status --short --branch }
Logged 'git-worktrees' { git worktree list --porcelain }
Logged 'fetch' { git fetch origin }
$tree = (git rev-parse "$Head^{tree}").Trim()
if ($LASTEXITCODE -ne 0 -or $tree -ne $ExpectedTree) { throw 'Candidate tree mismatch' }
if ((git rev-parse --is-shallow-repository).Trim() -ne 'false') { throw 'Full Git history required' }
Logged 'node-version' { node --version }
if ((node --version) -notmatch '^v22\.') { throw 'Node 22 required' }
$Paths = @(
 'docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json',
 'docs/planning/adoption/v2/CT13-06-J1-SUP.ai-delegated.v2.json',
 'docs/planning/adoption/v2/P2BR-DN-EXT.ai-delegated.v2.json',
 'docs/planning/adoption/v2/SCOPE009-FORM.ai-delegated.v2.json'
)
foreach ($Mode in @('true','false')) {
  Set-Location -LiteralPath $Repo
  $WT = Join-Path (Split-Path -Parent $Repo) "b3_tuvi_r65_$($Head.Substring(0,12))_$Mode"
  if (Test-Path -LiteralPath $WT) { throw "Worktree already exists: $WT" }
  Logged "checkout-$Mode" { git -c "core.autocrlf=$Mode" worktree add --detach $WT $Head }
  Set-Location -LiteralPath $WT
  if ((git rev-parse HEAD).Trim() -ne $Head) { throw 'Wrong checkout' }
  foreach ($Path in $Paths) {
    $attr = git -c "core.autocrlf=$Mode" check-attr eol -- $Path
    if ($LASTEXITCODE -ne 0 -or $attr -notmatch ': eol: lf$') { throw "Missing LF policy: $Path" }
    $expectedBlob = (git rev-parse "$Head`:$Path").Trim()
    $actualBlob = (git hash-object --no-filters -- $Path).Trim()
    if ($LASTEXITCODE -ne 0 -or $expectedBlob -ne $actualBlob) { throw "Raw bytes differ: $Path" }
    Get-FileHash -Algorithm SHA256 -LiteralPath $Path |
      Format-List | Out-File -Append -LiteralPath (Join-Path $Evidence "raw-pins-$Mode.log")
  }
  Logged "eol-test-$Mode" { node --test scripts/research/check-byte-pinned-eol.test.mjs }
  Logged "eol-$Mode" { node scripts/research/check-byte-pinned-eol.mjs }
  Logged "docs-test-$Mode" { node scripts/check-doc-links.test.mjs }
  Logged "docs-$Mode" { node scripts/check-doc-links.mjs }
  if ($Mode -eq 'true') {
    Set-Location -LiteralPath (Join-Path $WT 'backend')
    Logged 'npm-ci-backend' { npm.cmd ci }
    $env:TEST_JOBS = "$Threads"
    $env:TEST_CONTINUE_ON_FAILURE = '1'
    $env:B3_TEST_EXECUTION_REPORT = Join-Path $Evidence 'windows-backend-execution.json'
    $env:B3_TEST_TIMINGS_REPORT = Join-Path $Evidence 'windows-backend-timings.json'
    Logged 'backend-ci-coverage' { npm.cmd run test:ci }
    foreach ($Script in @('buildCalendarProfiles','calendarImpactReport','buildB3Calendar',
      'calendarV4Compatibility','buildStarRelease','buildContextualRelease','buildV3Release')) {
      Logged $Script { node "scripts/$Script.mjs" --check }
    }
    Remove-Item Env:B3_TEST_EXECUTION_REPORT,Env:B3_TEST_TIMINGS_REPORT,Env:TEST_JOBS,Env:TEST_CONTINUE_ON_FAILURE
  }
  Set-Location -LiteralPath $WT
  Logged "final-status-$Mode" { git status --short --branch }
}
```

Record actual registered/started/completed/failed/missing/duplicated suites against the
runner registry; keep full coverage floor result, duration, exact SHA/tree, and raw-pin
comparison. A failed command or offline host remains unresolved. Only replay genuinely
invalidated evidence. The two CRLF checkouts prove native raw-byte portability;
the one full backend matrix leg covers the repository's Windows workflow and is not
a waiver for further independent platform-specific findings. No Docker engine or
hosted workflow is triggered.

The applicable real workflow is `.github/workflows/ci.yml` (Windows backend and docs legs);
the Linux canonical candidate check is separate. This manifest is not permission to
open sealed holdouts or modify branch protection.
