# Consolidated local verification

This read-only gate consolidates the existing Node, backend registry and frontend npm commands. It never dispatches, enables or reruns hosted workflows. Use a draft PR while GitHub Actions quota is exhausted: the existing workflow skips draft jobs. No workflow file is changed.

```powershell
# Install locked dependencies in a fresh worktree (explicit preparation, not a hidden gate side effect).
npm ci --ignore-scripts --prefix backend
npm ci --ignore-scripts --prefix frontend

# Inspect the fixed plan without executing any tests.
npm run verify:local -- --plan

# Focused infrastructure regression; no chart cohort casts.
npm run verify:local:test

# One coherent consolidated run; backend TEST_JOBS=2, frontend workers=2.
npm run verify:local -- --run --jobs 2 --output .b3/verification/consolidated
```

Output directories must be new and stay under `.b3/verification`; existing evidence is never overwritten. `active.lock` prevents two gate runs from sharing backend coverage output in this worktree. If a process was forcibly terminated, inspect the recorded PID and confirm its child processes are gone before manually removing its stale lock. Do not run another backend coverage command in the same worktree concurrently.

`--groups tooling,integrity` is useful during development. Valid groups are tooling, integrity, backend, frontend and release. Unselected checks remain NOT_RUN, and a partial selection never grants whole-sprint readiness. `--jobs` accepts only1 or2 and bounds backend, Node test-file and frontend worker concurrency. The command catalog is fixed; arbitrary commands, write flags, publication actions and hosted workflow calls are not options.

## Evidence and statuses

Each command retains raw stdout and stderr logs, exact exit code/signal, elapsed wall time and output-byte cost. Both streams are also printed live. The trusted base is injected only into the actual research validator, freeze check, ledger check and attestation enforcement command. Test suites retain their synthetic-repository trust setup; explicit caller environment values are preserved. The report records HEAD, a working-tree fingerprint, the base SHA, Node version/platform, bounded parallelism and whether the tree stayed coherent. A changed tree fails the gate. An uncommitted tooling run is explicitly dirty evidence; commit the implementation before the definitive run.

Exit0 means every selected command passed. Exit1 means at least one selected check failed. Exit2 means only BLOCKED/BASELINE_BLOCKED results remain. Raw child exits are retained: a known baseline exit1 is not relabelled as a successful child. Missing dependencies, unavailable process startup, signal termination and timeout are incomplete evidence. Other selected checks continue after a failure so the report remains useful. Test stdout/stderr is not discarded.

Area counts are overlapping check executions, not independent source-truth assertions. TAP test cases and Vitest cases are recorded separately from plain assertion scripts, whose internal assertion count is unknown. Backend M3/M5/M7 attribution comes from the canonical registered files; the full registry is executed once by `npm run test:ci --prefix backend`. Existing pool and serial-test behavior is retained. Concurrent completion requires all concurrent file headers, in addition to exit0 and no reported test failures; zero-test frontend successes fail. Serial mode uses canonical runner exit, nonzero TAP evidence and coverage, explicitly not observed per-file completion. Concurrent mode retains exact header-inventory checks. All-skipped/zero-test successes cannot pass; any recorded skipped cases keep whole-sprint readiness incomplete. Known AJV consumers, including registrations/reconciliation and the frontend real-backend fixture, declare dependency preflight. Backend coverage floors are enforced by the existing script without edits.

Wave witness verification is already performed in `interpretationV3Wave1.test.mjs` and `interpretationV3Wave2.test.mjs`; separate verifier CLIs would repeat their chart casts and are deliberately absent. Registration `--check`, reconciliation and all three release-builder `--check` commands remain explicit. The reconciliation command may legitimately exit2/UNKNOWN_INCOMPLETE for its documented F5 evidence gap; this remains BLOCKED, not PASS. Synthetic tests do not activate M1 policy; the actual enforcement command's INERT/ACTIVE/INVALID state is recorded.

Frontend component coverage, lint and production build run through existing package scripts. No TypeScript check script exists at this baseline; none is invented. Browser E2E is NOT_RUN because this change introduces no browser-specific behavior. Docker image/deployment tests and hosted CI are outside this local matrix, not implicit passes. A Windows run plus LF/CRLF byte fixtures is not a Linux runtime result.

## EOL integrity and authority

Baseline `3ea8ec01512ab4df21eb9713568b26084d939068` has three known mismatched pins under `v3-m3-menh-wave2-existing-reconciliation`. The frozen manifest retains CRLF hashes while the committed UTF-8 blobs are LF. `eol-audit.mjs` independently reads the exact committed blobs, their original registration at `5a9f6e9b0d2a5462555a062a34bc08de3e70aae5`, the manifest history and the current configured overrides. No source or policy is written.

Only the exact three-path validator failures with base-anchored trust and zero policy changes can be classified BASELINE_BLOCKED. Freeze classification also requires exactly three changed pins/index mismatches and no additions. An extra changed file, malformed evidence or unexpected process failure remains FAIL. The audit never authenticates owner adoption from an `authorizedBy` string. Configured corrections stay AUTHORITY_REVIEW_REQUIRED until independently examined; the gate must not imply that this metadata alone authorizes correction.

The tests labelled NON_AUTHORITATIVE exercise the proposed helper behavior in memory and in temporary synthetic Git repositories. They retain the original manifest pins, reject content changes/deletion/unrelated tamper, reject undeclared loosening, and reproduce the LF index versus CRLF-pin case. They do not grant adoption, add a real override or change actual authorization records.

When Claude C supplies an authorized correction on an explicitly trusted commit, independently verify its owner-adoption evidence and exact three-path scope first. Then validate the unchanged manifest/history and LF hashes, rerun integrity/freeze/tamper checks, and report baseline versus corrected commit separately. Never describe a simulation or an unchanged failing main as repository integrity PASS.

## Coordination and integration sequence

1. Fetch the exact reviewed Claude B/C commits and inspect ownership/uncommitted changes. Do not merge them into main or this PR. Use a separate temporary integration worktree when a combined tree is explicitly ready.
2. Coordinate cross-wave semantic assertions with Claude B. This tooling only selects existing approved tests and documented fail-closed contracts; no new domain outcome is inferred.
3. Run focused changed suites first, then the full consolidated gate once on the coherent tree. After documentation-only evidence changes, rerun documentation checks only.
4. Distinguish source disagreements, pending owner decisions and infrastructure failures from runtime regressions. M1/M3/M5 implementations and frozen/release records remain owned by their workstreams.
5. Publish the tested SHA, raw child exits/counts, wall time, log cost, unmeasured resources, blockers and exact report paths. Keep the PR draft to conserve hosted quota; never auto-merge.
