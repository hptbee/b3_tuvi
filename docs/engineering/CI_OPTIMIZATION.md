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
| `frontend/src`, tests, e2e | | yes | | |
| `frontend/package*.json`, vite config, `index.html`, `public/` | | yes | yes | |
| `frontend/src/components/structuredAnalysisContract*.js` (imported by four backend tests) | yes | yes | | yes |
| `backend/src`, `server.js`, `package*.json` (shared contract: frontend tests import `backend/src`) | yes | yes | yes | yes |
| `backend/test`, `backend/scripts`, `backend/data` | yes | | | yes |
| `docs/knowledge/**`, `scripts/research/**` | yes | | runtime subset only | yes |
| `docs/{engineering,archive,planning,tuvi}/**` (read by backend tests) | yes | | | yes |
| Other markdown (`README.md`, other `docs/`, `rules/`, `.cursor/`) | | | | |
| `scripts/check-doc-links*`, doc migration tooling | | | | yes |
| `.github/**`, `deploy/**`, `.dockerignore`, `.gitattributes` | yes | yes | yes | yes |
| Anything unrecognised, an empty or unreadable diff, unsupported event | complete | complete | complete | complete |

The PR file list is `git diff --no-renames merge-base(base, head) head`, so a base that advanced does not widen the scope and a
rename classifies both paths. Any git failure selects everything. `push` and `workflow_dispatch` never consult it.

Windows is retained for every change that can alter backend behaviour (CRLF-sensitive regressions, frozen-hash reads) and for
all of `main`; it is skipped only for frontend-only and inert-documentation pull requests. Docker images are built for
deployment, runtime backend, runtime knowledge and frontend build-config changes, and always on `main`; `npm run build`
covers frontend source changes below that.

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
