# PC-002 — successful-report snapshot verification

## Baseline and approach

Baseline: `c32cac10eddb3128b72e85360a3fc9e0f6b47d2e` (`origin/main`). The existing implementation already satisfies the reviewed snapshot lifecycle; this change adds lifecycle regressions and corrects asynchronous test synchronization rather than replacing working state management.

Stage 0 recovery is unnecessary: `git merge-base --is-ancestor 8ce71f4463c0c14141acd08b3770539435fb5f1b origin/main` succeeds, and `git diff 8ce71f4 origin/main` is empty. PC-007 entered the parent branch through PR #108 (`f2af7ea`) and main through PR #109 (`c32cac1`). PR #107 had already integrated PC-003. No PC-003 replay, recovery cherry-pick, merge or deployment was performed.

## Snapshot invariants

`NumerologyPage` commits `request.result` and `request.resultInput` together after checking both request sequence and abort signal. Retained loading/error states keep that pair together. Draft edits do not mutate it. Retry submits the failed `request.input`; cycle navigation derives birth/name from the successful `resultInput`. Export and print read the completed pair. The existing import sequence rejects stale reads after editing, submission, cycle selection, newer files or unmount.

The shared name checkbox controls JSON identifying fields and printed name, normalized-name trace and first-name token. This remains an explicit user choice; no personal-data persistence was introduced.

## Verification scope

The added Playwright regression uses real backend calculations for initial success and retry. A real refresh response is obtained and deliberately held/replaced with a controlled 503. Downloads during the hold and after failure must keep the original birth and target dates. Print media must hide the name without consent. Retry must use the original submitted birth/name/target despite a draft edit; its successful download must match the new result.

A new Vitest regression holds a calculation while importing a different birth date, verifies abortion of the old request, releases its late response, and checks the exported input/result pair. Existing cases additionally cover pending retry exports, overlapping/stale requests, abort/unmount, submitted-input retries, import invalidation and privacy. These are engineering regression fixtures, not independent domain or expert-verified mathematical references.

Independent read-only review inspected the existing lifecycle, print surfaces and added tests. No confirmed blocker was found. Browser execution and command results are recorded below; the reviewer did not independently execute suites.

## Results

- Stage 0: Node 22 `node --test` over `numerologyRateLimit`, `numerologyRateStorage`, `numerologyRateCapacity.integration` and `apiPrivacy.integration`: **41 passed**, no failures/skips.
- Stage 0: Node 22 `npm run test:ci` in backend: **PASS**, line coverage **95.25%**, branch coverage **90.93%**.
- Focused Vitest (before the additional import/pending test): **67 passed** with a local `--testTimeout=15000` and one worker. Default five-second attempts failed from timing/cascading failures. An isolated submitted-snapshot test passed at the default timeout. No runtime or test configuration was changed to mask these failures.
- Real backend/system Chromium: `playwright test numerology.spec.js --grep 'retained cycle exports'`: **1 passed**; no retries. A temporary external Playwright config selected `/usr/bin/chromium` and one worker; committed browser settings are unchanged. The initial broad browser run was stopped during concurrent validation; it is not a full browser-suite PASS.
- `npm run lint`, `npm run build`, `npm run docs:links:test`, `npm run docs:links` (749 Markdown files), `git diff --check`: **PASS** before the final added unit regression; affected checks are rerun for final delivery.
- An overlapping coverage attempt failed reading a deleted temporary coverage file. Further isolated coverage diagnostics encountered five-/15-second test limits and a one-second Testing Library DOM wait in an unchanged `StructuredAnalysis` case. These attempts are **not passing CI evidence**.
- A PC-002 test also checked focus before asynchronous React effects settled. Its held failure/retry responses now resolve inside `await act(...)`; the original assertions remain intact. The isolated retained-cycle test passed after that correction. The unchanged StructuredAnalysis case passed with a longer local DOM wait.
- Final functional suite uses an external temporary Vitest profile: original project config/setup, Node 22, one worker, 60-second test timeout and `configure({ asyncUtilTimeout: 5000 })` in an additional setup file. No committed timing or assertion settings changed. Final command `npm run test -- --config /workspace/scratch/pc-vitest.config.mjs`: **362 tests / 12 files passed**, no skipped tests, in 278.45 seconds; this includes all 60 numerology page and eight export tests. Lint and documentation checks were rerun after the final test changes and passed (749 Markdown files). Frontend coverage/default CI remains unverified after the failed diagnostics.

Hosted CI status is unavailable here; local checks cannot establish hosted results.

## Boundaries

No application implementation, backend API, numerology formula, SQLite data, research packet, approval, release gate or Claude-owned work changed. Public interpretation permissions remain unchanged.
