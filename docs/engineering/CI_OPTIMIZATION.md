# CI optimization: duplicate-run removal, path-aware scope and the `ci-gate` status

Status: implemented in `.github/workflows/ci.yml`, `.github/scripts/ci-scope.mjs` and `.github/scripts/ci-gate.mjs`.
No application code is touched. Branch protection and rulesets are **not** changed by this work (see "Owner actions").

## Baseline (measured, 2026-10-22, `gh run list --limit 100`)

- 100 recent `ci` runs: **64 `push`, 36 `pull_request`, 0 manual**. Every PR commit was validated twice (a `push` run on the
  branch and a `pull_request` run), e.g. `claude/calendar-v3` at 11:50, 12:12, 13:23, 15:11 and 16:12 UTC.
- One run = 8 jobs (`docs` x2 OS, `research`, `backend` x2 OS, `frontend`, `images`, `e2e`), all unconditional. Sample
  run 39814776459 (job wall time): `backend (windows)` 12 m 40 s, `backend (ubuntu)` 9 m 24 s, `e2e` 8 m 1 s (browser selected),
  `research` 1 m 16 s, `frontend` 1 m 11 s, `images` 57 s, `docs` 6 s / 19 s.
- `backend` waited on `docs` (`needs: docs`), a serial dependency worth ~20 s on Windows.
- No `concurrency` block: superseded commits kept running to completion.
- Branch protection on `main`: none (`404 Branch not protected`); repository rulesets: none. No required-check names exist yet.

## Architecture after

| Event | Result |
| --- | --- |
| `pull_request` targeting `main` (including forks), not draft | One run, path-aware scope, superseded runs of the same PR are cancelled |
| `push` to `main` | One complete run per commit, never cancelled |
| Draft PR, or PR targeting another branch | No validation: every job is skipped (draft) or the workflow does not trigger. Marking the PR ready (`ready_for_review`) starts the run |
| `push` to any other branch | No run (its PR run covers the commit). A branch without a PR is not validated until a PR is opened or CI is dispatched |
| `workflow_dispatch` | Complete run (all jobs, both OSes, images); `browser_e2e` keeps its meaning |

`ci-gate` is itself skipped on a draft; a draft cannot be merged, and the ready_for_review event produces the real run.

Jobs: `scope` -> {`docs`, `research`, `backend`, `frontend`, `images`, `e2e`} -> `ci-gate`.

`research`, `docs` (ubuntu), `e2e` (its browser routing test and browser selection) and `scope` are unconditional, so
research integrity, freeze checks and the validators' own tests run on every change; a change to research data or its
validators can never skip them.

### Scope rules (`.github/scripts/ci-scope.mjs`)

| Change | backend (ubuntu + Windows) | frontend | images | docs on Windows |
| --- | --- | --- | --- | --- |
| `frontend/src`, tests, e2e | | yes | yes | |
| `frontend/package*.json`, vite config, `index.html`, `public/` | | yes | yes | |
| `frontend/src/components/structuredAnalysisContract*.js` (imported by four backend tests) | yes | yes | yes | yes |
| `backend/src`, `server.js`, `package*.json` (shared contract: frontend tests import `backend/src`) | yes | yes | yes | yes |
| `backend/test`, `backend/scripts`, `backend/data` | yes | | | yes |
| `docs/knowledge/**`, `scripts/research/**` | yes | | runtime subset only | yes |
| `docs/{engineering,archive,planning,tuvi}/**` (read by backend tests) | yes | | copied inputs | yes |
| Other markdown (`README.md`, other `docs/`; `ci-scope.mjs` retains legacy path compatibility) | | | | |
| `scripts/check-doc-links*`, doc migration tooling | | | | yes |
| `.github/**`, `deploy/**`, `.dockerignore`, `.gitattributes` | yes | yes | yes | yes |
| Anything unrecognised, an empty or unreadable diff, unsupported event | complete | complete | complete | complete |

Image inputs are derived from COPY sources in both Dockerfiles, including directory descendants and wildcard matches. The classifier conservatively includes ignored files beneath copied directories, so additions and deletions cannot escape coverage. Unsupported or unresolved COPY syntax selects all jobs. Stage-to-stage copies do not refer to repository paths. This deliberately over-selects ignored paths: at this revision, at least 86 tracked frontend test, test-support and e2e files are ignored by Docker but still select images (as does the ignored Playwright configuration). The frontend README is included in the build context and also selects images. This costs extra image runs for those test-only changes but avoids an incomplete reimplementation of Docker ignore semantics.

The PR file list is `git diff --no-renames merge-base(base, head) head`, so a base that advanced does not widen the scope and a
rename classifies both paths. Any git failure selects everything. `push` and `workflow_dispatch` never consult it.

Windows is retained for every change that can alter backend behaviour (CRLF-sensitive regressions, frozen-hash reads) and for
all of `main`; it is skipped only for frontend-only and inert-documentation pull requests. Docker images are built for
deployment changes and Docker COPY inputs from the backend and frontend, including frontend source, and always on `main`.

### `ci-gate`

`ci-gate` always runs (`if: always()`) and is the one status to require. A job the scope selected must be `success`; a job
it did not select may be `skipped` and is labelled `SKIPPED (not in scope)` in the step summary. A failed, cancelled, missing
or wrongly skipped job, or a failed `scope` job, fails the gate. A run cancelled by a newer commit ends `cancelled`, never green.
`.github/scripts/ci-gate.mjs` implements it; both scripts and the workflow structure are covered by
`ci-scope.test.mjs`, `ci-gate.test.mjs` and `ci-workflow.test.mjs`, which the `scope` job runs first.

## Owner actions (not performed automatically)

1. After this merges and a PR has produced a `ci-gate` check, create a ruleset (or branch protection) on `main` requiring
   **`ci-gate`** only. Do not require `backend`, `frontend`, `images` or matrix names: they are legitimately skipped on some PRs and
   a required-but-skipped check can leave a PR blocked or, depending on settings, passing.
2. Consider CODEOWNERS on `.github/**` and `scripts/research/**`: a pull request's own workflow and scripts define its checks
   (true of any GitHub Actions setup using `pull_request`), so review of those paths is the control.
3. Auto-merge, if enabled, must depend on `ci-gate`.

## Rollback

Revert the merge commit of the CI optimization PR (`git revert -m 1 <merge>`). That restores `on: push/pull_request`, the unconditional
jobs and removes `.github/scripts/ci-*.mjs`. If a ruleset was created that requires `ci-gate`, change it back first.
Single-lever rollback: set the `scope` job's selection to complete by replacing `node .github/scripts/ci-scope.mjs` with a step that
writes all outputs `true` (or dispatch CI manually for a complete run).

## Performance round 2 (backend concurrency, Playwright image, E2E in the scope job)

Measured on post-#166 runs (job wall time, seconds; `gh run view <id> --json jobs`):

| Job / step | Measured | Cause |
| --- | --- | --- |
| `backend (windows)` | 890-903 (test:ci 759) | `runTests.mjs` ran ~170 independent test files one after another; Windows is the critical path of a complete run |
| `backend (ubuntu)` | 639-644 (test:ci 545, calendar checks 77) | same serial runner |
| `e2e`, Playwright install | **430** (run 39821206497) vs 22 (run 39819166701) | `playwright install --with-deps` runs `apt` on the runner; its time swings by 20x |
| `e2e`, `npm run test:e2e` | 88-104 | 76 tests, already within the 3 minute target |
| `frontend` 48-73, `research` 59-86, `images` 64, `docs` 6-24 | | already short |

Changes:

- **Concurrent backend tests.** `backend/scripts/runTests.mjs` accepts `TEST_JOBS=<n>|auto` (default 1: the old serial behaviour, so local
  runs and every other caller are unchanged). `auto` is `min(CPU, 4)`. Files stay independent `node` processes (pid-scoped temp paths,
  ephemeral ports), output is buffered per file so logs do not interleave, the first failure prints its file, kills the siblings and exits
  non-zero, and `c8` still sees every child. CI sets `TEST_JOBS: auto` on the `test:ci` step. Measured locally (20-core machine, `TEST_JOBS=4`
  to mimic a 4 vCPU runner): serial 460 s, concurrent 145 s for `runTests.mjs all`; `npm run test:ci` with coverage 156 s and the coverage
  floor holds (lines 96.37 against a 76.06 floor). Measured CI timings are recorded below.
- **Playwright image instead of `install --with-deps`.** The `e2e` job runs in `mcr.microsoft.com/playwright:v1.55.0-noble`, which already
  contains Chromium and its OS libraries. `ci-workflow.test.mjs` fails if the image tag differs from the `@playwright/test` version in
  `frontend/package-lock.json`, and the job re-checks `npx playwright --version` and Node 22 at run time. Bump the tag together with the lock.
  The image is pinned by tag, not digest; pin a digest if supply-chain policy requires it.
- **No runner for skipped browser runs.** Browser routing (`browser-test-scope.mjs` and its test) now runs inside the `scope` job and exposes
  `e2e`; the `e2e` job (and its container pull) starts only when selected. `ci-gate` treats `e2e` like `backend`: required when selected,
  `SKIPPED (not in scope)` otherwise. Selection rules are unchanged, plus edits to `ci.yml` and the browser-scope scripts select the browser
  job so changes to its own definition are exercised before merge. `workflow_dispatch` with `browser_e2e` still forces it.
- **Not changed, on purpose.** Browser tests were audited and none was moved to Vitest: all 76 cover keyboard/focus, viewport/overflow,
  print, download, race-with-navigation or real-API integration, which is the browser-only risk TEST_STRATEGY.md reserves E2E for. A few
  (numerology and modern-major value checks) also assert calculated values already covered by backend tests; deleting them needs a
  per-test redundancy review, not a CI change. Windows and Docker image rules are unchanged from the first round: images 64 s and only on
  relevant changes; Windows is kept for backend-affecting changes because it is the CRLF-sensitive leg.

First GitHub run of the PR (measured): `backend (ubuntu)` 349 s (was 639-644), `e2e` 111 s (image init 32 s, tests 63 s; was up to 560),
Windows backend failed after 171 s because `semanticHardening` asserts a wall-clock budget (2000 lookups, 6000 ms) that a loaded 4 vCPU
runner exceeded. Fix: `serialTests` in `runTests.mjs` (semanticHardening, backendHardening, perfSmoke) run alone after the concurrent
phase, and `runTestsPool.test.mjs` fails if another test file adds a wall-clock budget without being listed.

Second run, all green (measured, run 39827078565): `backend (windows)` 540 s (was 890-903), `backend (ubuntu)` 380 s (was 639-644),
`e2e` 140 s, `frontend` 78 s, `research` 82 s, `images` 58 s, `ci-gate` pass. The complete run is now bounded by Windows backend at about 9 minutes
(was about 15), still above the 5 minute target for backend-affecting PRs; frontend/docs/research PRs without backend scope finish in about 1.5 minutes
plus E2E (about 2.5 minutes) when browser scope is selected.

Expected (estimate until measured on GitHub): complete run critical path (Windows backend) about 890 s -> roughly 400-450 s, ubuntu backend
about 640 s -> roughly 300 s; E2E job about 560 s worst case -> about 150 s; frontend-only PR without browser scope is unchanged at about 1.5 minutes.
The 5 minute target is plausible for PRs that do not touch backend, and not guaranteed for backend-affecting PRs on Windows.

## Backend test scheduling (measured-duration order)

`backend/scripts/runTests.mjs` runs the concurrent phase (`TEST_JOBS>1`) in longest-measured-file-first order, using
`backend/scripts/testDurations.json` (schema `b3.test-durations/1`, milliseconds per registered file).

- Scheduling only. The set of files, their exit-code handling, fail-fast, the serial-only phase for wall-clock-budget tests and
  the `B3_TEST_EXECUTION_REPORT` inventory check are unchanged. A missing, malformed or wrong-schema manifest degrades to
  registry order; a file with no measurement runs first (it may be heavy). Staleness can only cost time, never coverage.
- Why it matters: two files (`v3WaveRelease.integration`, `domainContracts.integration`) take 6-7 minutes each, in the
  registry's second half, so they used to start late and set the tail of the run. Starting them first lets the short files fill the
  other workers. Simulated on measured durations at 4 workers: 729 s -> 648 s for the concurrent phase.
- Refresh the manifest after a large change in test cost (order only; no correctness impact):

  ```bash
  cd backend && TEST_JOBS=auto B3_TEST_EXECUTION_REPORT=../.b3-tmp/evidence.json B3_TEST_TIMINGS_REPORT=scripts/testDurations.json node scripts/runTests.mjs all
  ```

  The timings file is written only when the concurrent phase passed, so a failing run cannot record partial times.
- Test-cost floor: total CPU is about 2650 s, so four workers cannot go below about 660 s. Further gains need less work per
  test (the hot spots are `visit`/`copy`/`canonicalJson` in application code, deliberately untouched here), not more scheduling.

## Local parallel QA orchestrator (`npm run qa:parallel`)

Local execution optimization only. It runs the independent QA groups at the same time under one worker budget, writes one log
pair per group and reports an honest verdict. It adds no gate and removes none: the backend suite still runs every registered file
through the runner's `TEST_JOBS` pool with per-file execution evidence, and the release checks keep their own fail-closed behaviour.
Hosted CI is unchanged and remains `PENDING_QUOTA`; a local PASS is not a hosted PASS.

```bash
npm run qa:parallel                                  # all groups, default worker budget 3, audit in check mode
npm run qa:parallel:check                            # same, audit explicitly in check mode
node scripts/qa/run-parallel.mjs --jobs 4            # explicit worker budget (1 to 16)
node scripts/qa/run-parallel.mjs --only frontend,release
node scripts/qa/run-parallel.mjs --audit skip        # leave the (slow) release audit out; it is reported NOT_RUN
node scripts/qa/run-parallel.mjs --audit write       # regenerate RELEASE_AUDIT.md (see below)
node scripts/qa/run-parallel.mjs --plan              # print the job plan and exit; nothing is run
npm run qa:parallel:test                             # orchestrator tests (synthetic child processes)
```

| Group | What runs |
| --- | --- |
| Backend | `backend/scripts/runTests.mjs all` with `B3_TEST_PHASE=pooled` beside the other groups, then `serial` alone |
| Frontend | `npm --prefix frontend test -- --run --maxWorkers=N`, then `npm --prefix frontend run build` |
| Release checks | `p2Decisions2Served.integration` (skipped here only if the backend registry already runs it), `buildV3Release --check`, `check-star-ledger`, `build-chinhtinh-coverage --check` |
| Release audit | `audit-released.mjs --check` (default), or `--write` then `--check` with `--audit write` |

- **Isolation of wall-clock-sensitive tests.** `B3_TEST_PHASE` (`all` default, `pooled`, `serial`) is an additive runner hook. The
  `pooled` and `serial` phases partition the registry exactly (tested); the serial-only files (`serialTests`) run last, with the
  whole worker budget reserved, so no other job overlaps them. Each phase validates its own per-file evidence against its own file
  list, and the final runner checks belong to the `serial` phase.
- **Budget.** The default is `--jobs 3` (backend 2 workers, vitest 1, light jobs 1). `--jobs auto` is half the logical CPUs, at most 6. The backend gets about half, vitest at most 2 workers, each light
  job 1. Jobs start when their weight fits; the previous run's measured durations (from `.b3/qa-parallel`) only order the starts.
- **Verdict.** Overall PASS only when every group passed. Any FAIL is FAIL (exit 1); BLOCKED, NOT_RUN or CANCELLED (missing
  dependency, timeout, signal, an unselected group) is INCOMPLETE (exit 2), never PASS. A zero exit code is not trusted alone:
  failing TAP/vitest counters, absent test evidence or incomplete backend execution evidence turn a step into FAIL. Exit 64 is a usage
  error, 130 a cancellation.
- **Audit writes.** The default run never rewrites a tracked report. `--audit write` takes a lock in `.b3/qa-parallel`, waits for every
  other job, runs `--write`, then `--check`, and reports whether `RELEASE_AUDIT.md` changed. Review and commit that change yourself.
- **Cancellation.** Ctrl+C / SIGTERM aborts all jobs, kills each child tree (`taskkill /T /F` on Windows, the process group elsewhere)
  and exits 130 with unfinished groups marked CANCELLED. Children are started with `shell:false`.
- **Evidence.** `.b3/qa-parallel/<run-id>/` (git-ignored) holds `backend|frontend|release-checks|audit.stdout|stderr.log`,
  `summary.json` and `summary.md` with HEAD, a working-tree fingerprint, per-step timing and status, executed-case counts and the
  concurrency used. The run FAILs if HEAD or any tracked/untracked file changes while it runs (other than the audit report in
  `write` mode). Derived release metrics (released/withheld counts) are labelled DERIVED and are never counted as test execution.
