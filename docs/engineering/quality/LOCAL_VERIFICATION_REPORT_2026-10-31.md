# Consolidated local validation — 2026-10-31

Overall readiness: **UNKNOWN / INCOMPLETE; research BASELINE_BLOCKED**. The original complete orchestration returned exit1/FAIL. Its runner defect was fixed and all remaining backend registrations subsequently passed, but this is not a clean full-suite PASS on one final SHA. No hosted workflow was dispatched, enabled or rerun. No publication, owner adoption, merge to main or deployment was performed.

## Baseline and tested trees

- Initial fetched main: `3ea8ec01512ab4df21eb9713568b26084d939068` (#309).
- Complete orchestration: `a497bbe9e789197ea391555eafb521c0e1bd9253`, clean tree, coherence PASS.
- Scoped environment correction and backend continuation: `226ad25a178bdc17ada4c3a496119e85f2c4de13`, clean tree, coherence PASS.
- Main advanced during validation to `a391ea24246fcef9bb2582b9c39c7e7079d5926e` (#310, private M5/P3 adapter). That already merged main was incorporated into this feature branch, preserving the earlier tested commits. No unmerged Claude branch was merged.
- Final executable tooling and focused validation: `64f90fc1865b09d8c753cb2578b74ff2494f30b0`, based on main #310, clean tree, coherence PASS. Subsequent changes in this PR are this evidence document only.
- Platform: Windows / Node `v22.23.2`. Backend registry initially 205 unit + 54 integration = 259 execution slots; #310 adds one unit slot, now 206 + 54 = 260. Duplicate registrations are counted as execution slots, not deduplicated.

An earlier process session stopped during research regressions without a captured exit. Its partial logs remain under `.b3/verification/consolidated`; backend execution had not started. It is interrupted evidence, not PASS. The recovered orchestration is the only full backend `test:ci` invocation in this workstream.

## Original coherent matrix

These are the original machine report's overlapping **check counts**, not assertion counts or final corrected outcomes. Backend is one canonical command; M3/M5/M7 rows additionally attribute registered files inside it. A command PASS can contain explicitly skipped cases; those cases never grant complete readiness.

| Area | Tests/checks | PASS | FAIL | NOT_RUN / BLOCKED |
| --- | ---: | ---: | ---: | ---: |
| Research Integrity | 5 | 2 | 1 | 0 / 2 |
| Freeze Integrity | 1 | 0 | 0 | 0 / 1 |
| M3 Wave 1 | 3 | 2 | 0 | 1 / 0 |
| M3 Wave 2 | 5 | 3 | 0 | 1 / 1 |
| M5 | 5 | 0 | 0 | 5 / 0 |
| M7 | 11 | 7 | 0 | 4 / 0 |
| M1 | 2 | 2 | 0 | 0 / 0 |
| Backend | 1 | 0 | 1 | 0 / 0 |
| Frontend | 3 | 3 | 0 | 0 / 0 |
| Release | 5 | 5 | 0 | 0 / 0 |
| Documentation | 2 | 2 | 0 | 0 / 0 |
| Tooling | 1 | 1 | 0 | 0 / 0 |

Across the 23 commands: 17 PASS, 2 FAIL, 4 BLOCKED/BASELINE_BLOCKED; exit 1. The backend stopped after 56 observed concurrent file results: 55 passed and `knowledgeProjection.test.mjs` failed. The other 203 slots had no successful completion evidence, including any killed in-flight work; the failed slot also required a retry. The backend coverage-floor command behind `&&` was therefore NOT_RUN in this original invocation.

### Exact command outcomes

Command names below are fixed step IDs in [the plan](../../../scripts/verification/local-plan.mjs); raw argv, stdout, stderr, exit and timing remain in the machine reports.

| Step | Exit | Milliseconds | Case evidence / outcome |
| --- | ---: | ---: | --- |
| tooling-tests | 0 | 2088 | 17/17 TAP passed before LV003 was added |
| eol-evidence | 2 | 221 | BASELINE_BLOCKED, three historical pins |
| research-validation | 1 | 5303 | BASELINE_BLOCKED, exactly3 problems, no policy changes |
| freeze-check | 1 | 928 | BASELINE_BLOCKED,0 additions,3 changed entries,3 index-pin mismatches |
| research-regressions | 1 | 298634 | 81/84 TAP passed;3 inherited EOL-related failures |
| citation-regressions | 0 | 64589 | 21/22 TAP passed;1 Windows skip |
| review-workbench-tests | 0 | 14190 | 51/51 TAP passed |
| docs-link-tests | 0 | 75 | Plain assertion script passed |
| docs-links | 0 | 403 | 1303 Markdown files scanned |
| wave1-registration | 0 | 326 | 104 units;15 READY proposals; publication WITHHELD |
| wave2-registration | 0 | 468 | 209 units;5 private positive-eligible; publication WITHHELD |
| existing-reconciliation | 2 | 54451 | UNKNOWN_INCOMPLETE, F5 evidence gap |
| backend-ci | 1 | 386948 | 55 passed file results;1 failure;463 reported TAP cases passed |
| frontend-components | 0 | 164524 | 1158/1158 Vitest cases passed with coverage |
| frontend-lint | 0 | 9065 | Existing ESLint command passed |
| frontend-build | 0 | 1374 | Existing Vite production build passed |
| ledger-tests | 0 | 37206 | 36/36 TAP passed |
| ledger-check | 0 | 1941 | Passed |
| attestation-tests | 0 | 25454 | 89/91 TAP passed;2 symlink cases skipped |
| attestation-enforcement | 0 | 650 | INERT, revision3.1 not adopted,0 problems |
| star-release-check | 0 | 445 | Existing artifacts up to date |
| contextual-release-check | 0 | 502 | Existing artifact up to date |
| v3-release-check | 0 | 314 | Existing four candidates WITHHELD |

TAP totals do not include internal counts in plain assertion scripts. A TAP-only count would have missed the backend's plain-script crash; file failures and process exits are also checked.

## Correction and supplementary verification

LV003 was an orchestration defect: injecting `RESEARCH_CI_BASE=3ea8ec01512ab4df21eb9713568b26084d939068` into every child made a synthetic projection repository attempt `git ls-tree` without a `.git` directory. Reproduction: run `backend/test/knowledgeProjection.test.mjs` with that variable set; it fails in `researchInputs.loadFrozenTrust` / `trustFromBase` with `fatal: not a git repository`. The same test passes without the injected variable. No runtime/test fixture was changed to accommodate the runner.

The fix injects a base only into four actual repository trust commands: research validation, freeze check, ledger check and attestation enforcement. It copies the parent environment and preserves explicit caller configuration. A subprocess regression proves real-trust injection and synthetic-test isolation. Registered tests retain their original trust setup.

To conserve execution cost, the55 already successful registry slots were not repeated in another full backend run. A temporary local continuation selected the remaining204 slots by subtracting successful header frequencies from the canonical registry, preserving duplicate slots. It used the existing `runPool` with2 workers and the existing serial list with1 worker, followed by the existing migration syntax check. All204 selected slots passed, with1327/1327 reported TAP cases and zero skips. This includes the missing Wave1/Wave2 integrations, all five formationsV3 suites, the remaining four M7 suites, and public API/security/privacy regressions.

Installed c8's `--clean=false` retained the original V8 data; original coverage data and summary were copied aside before continuation. The existing coverage floor then passed:95.73% lines/statements,97.82% functions,91.58% branches. This is merged coverage across two tooling SHAs with identical backend source, not a second full `test:ci` run or a single-SHA full-suite PASS. The local continuation recipe and exact selected array are retained at `.b3/verification/continue-backend.mjs` and `backend-continuation/selected.json`.

After incorporating main #310, focused validation at `64f90fc1` produced:

- `npm run verify:local -- --run --groups tooling,release --jobs 2 --output .b3/verification/postfix`:8 selected commands PASS, exit0, readiness INCOMPLETE;18/18 tooling,36/36 ledger and89/91 attestation cases passed,2 skips. All three release checks and actual INERT enforcement passed against base `a391ea24`.
- Newly registered `backend/test/m5P3Adapter.test.mjs`:7/7 passed, exit0. The area reporter now attributes this test to M5. No new domain assertion was authored.
- c8 retained coverage plus this new test and the unchanged floor script:95.76% lines/statements,97.84% functions,91.55% branches; exit0. All260 current registry slots now have a successful observation across the explicitly separated runs, with1797 reported backend TAP cases in those observations. This does not replace the original failed full-command result.
- Focused `RealV3ChartInspector.integration.test.jsx` against its real backend:1/1 passed, exit0,26912ms including Vitest startup. It covers whole-chart/palace/star navigation,119 clauses, both polarities, disputed pair, NO_UNIT and chart isolation using existing fixtures.
- Actual EOL audit/research/freeze rerun against latest main's base: exits2/1/1, all BASELINE_BLOCKED with the same exact three paths; no new mismatch or policy change. The supplementary six-command run returned exit2, not PASS.

Frontend full-run coverage was98.46% lines/statements,95.24% functions and92.26% branches. No TypeScript check script exists at this baseline. Browser E2E was NOT_RUN: this tooling change has no browser-specific behavior.

## Research integrity and bounded tamper evidence

[OD-RESEARCH-FREEZE-EOL-01](../../planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md) remains a proposal, not an adopted correction. No configured override exists for the three paths. Post-correction repository integrity is **NOT_RUN**; no authority is inferred from metadata strings.

Prefix for the following files: `docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/`.

- `SONNET_BUILD_SPEC.md`: committed LF SHA-256 `8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981`; historical CRLF pin `7fcf82a9ec187609bd2286fab7860e10c12862dd0aa8fbcca742e934f5e40db3`.
- `tools/verify-witnesses.mjs`: LF `ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1`; CRLF pin `01f1379f9480094f9a23252ae06cb82e745d045f5437c92dc273d35c2acb5890`.
- `validate-reconciliation.test.mjs`: LF `3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202`; CRLF pin `7a3344016b9e7f128967371ee0ddea669e91b1dbab91019d5de90e618f89949c`.

Independent literal digest expectations match Git blobs at main and registration `5a9f6e9b0d2a5462555a062a34bc08de3e70aae5`. The three files contain no CR bytes, round-trip UTF-8, and match their original registration bytes. All13 packet pins remain unchanged. The original manifest was neither rewritten nor replaced. The proposal's last-change wording is imprecise for two paths; identical historical blob contents, rather than that wording, establish this result.

The five EOL regression cases include explicitly **NON_AUTHORITATIVE** in-memory and temporary-Git simulations. They exercise LF acceptance under simulated correction metadata, retained CRLF pins, append-only manifest enforcement, changed/deleted content, wrong hashes, unrelated tamper, missing metadata, undeclared policy loosening, and index mismatch after tampering. They write no actual override, owner record, source packet or manifest. This is a bounded adversarial sample, not an exhaustive mutation score or an authorization audit PASS.

Three unchanged tests fail in `scripts/research/validate-research.test.mjs`: lines55,322 and350, respectively current-state validation, explicit local fallback and the historical manifest-bypass CLI fixture. All three report the exact same three frozen-file mismatches. Reproduce with the research validator, `freeze-research.mjs --check`, or the existing regression file; no assertions were weakened.

## Release, security and unresolved evidence

- Star release check: existing main library1 released /13 withheld; supporting library0 released /12 withheld. The existing Tử Vi release warning is baseline state, not a new grant from this PR.
- Contextual release:0 released /161 withheld. V3 builder: four candidates WITHHELD / AI_NO_DECISION. All builders ran `--check`; tracked artifacts and ledgers are unchanged relative to main.
- M1 enforcement: INERT on both trusted bases; revision3.1 not adopted. Synthetic tests did not activate actual policy.
- Reconciliation remains `UNKNOWN_INCOMPLETE`, publication WITHHELD, releaseAuthority NONE. Exact blocker: `FIX_OVERLAY_EVIDENCE_GAP`, F5, candidate `CSI-v1-tu_vi-menh-17`, `PATCHED_COMPILE_FAILED:MISSING_NODE_EVIDENCE`. D-1, D-3 and D-8/D-8a remain NOT_ADOPTED; the new M5 adapter retains D-2's owner hold.
- Existing registry tests cover old/new compatibility, source identity, blocked/unknown/negative distinction, stale/invalid evidence, duplicate identities, release isolation and import boundaries. No new cross-wave semantic expectations were frozen. Claude B coordination and exact reviewed B/C handoffs remain pending; no corresponding branch integration is claimed.
- Actual Windows skips: citation planner's symlink-directory redirection case; M1 E10b and T50 symlink rejection cases (`symlinks are not permitted here`). Linux execution is NOT_RUN: only `docker-desktop` WSL was available and its Node/Git probe failed. LF/CRLF byte fixtures are not Linux runtime evidence.

Independent review confirmed and resolved three MEDIUM findings: LV001 serial runner evidence handling; LV002 missing dependency preflight for known AJV consumers; LV003 overbroad trust environment injection. Fresh independent LV003 review found no remaining confirmed HIGH/MEDIUM, independently passed18/18 focused tests and the previously failing projection test. The parent retains UNKNOWN / INCOMPLETE for overall readiness.

Final independent artifact review recomputed all four report digests, the timing/log totals and the execution-frequency inventory against the current 260-slot registry. No confirmed HIGH/MEDIUM factual or infrastructure finding remained. Documentation assertion/link checks passed after adding this report (1305 Markdown files scanned).

## Reproduction, evidence and cost

See [the local workflow](LOCAL_VERIFICATION.md) for locked dependency preparation, fixed groups, output handling, statuses and the final integration sequence. Normal reproduction uses:

```powershell
npm run verify:local:test
npm run verify:local -- --plan
npm run verify:local -- --run --jobs 2 --output .b3/verification/new-reproduction
```

Raw reports/logs are local and gitignored. Four captured runs total2034441ms (33m54.441s) and1053633 stdout/stderr bytes. These totals exclude dependency installation, focused development/reviewer checks, the interrupted attempt and documentation-only checks. This is not total session CPU time. Worker pools were bounded at2, with serial tests at1. Peak recorded orchestrator RSS was40372KiB; child-process peak memory and CPU/resource billing were not measured.

| Local report directory | Milliseconds | Log bytes | Exit / result |
| --- | ---: | ---: | --- |
| `.b3/verification/consolidated-recovery` | 1070385 | 333866 | 1 / FAIL, coherent |
| `.b3/verification/backend-continuation` | 854856 | 637846 | 0 /204 selected slots + floor passed, coherent |
| `.b3/verification/postfix` | 75439 | 50965 | 0 / selected PASS, readiness INCOMPLETE, coherent |
| `.b3/verification/post-main` | 33761 | 30956 | 2 /3 PASS +3 BASELINE_BLOCKED, coherent |

SHA-256 of each corresponding `report.json`, in table order:

```text
9895bc6e80567727e99296278563a8b6e56577d68fd2b384db10a7764767778c
8d78f65d78bf127f2879323cbb1ef32a7532ec308ecc007098d610325e00ec6b
3a6a1ed5bdd005a2104ab25057d9153eb7c108ff289ef0e93adec44f8f1b40e9
63b82902c1bbbc1b70e63eae1ead3e9b104ed4c50919b3912d2df2c23c1c323a
```

Own changed files: `package.json`; `scripts/verification/local-plan.mjs`, `local-gate.mjs`, `local-gate.test.mjs`, `eol-audit.mjs`, `eol-integrity.test.mjs`; `docs/engineering/TEST_FIXTURES.md`; `docs/engineering/quality/LOCAL_VERIFICATION.md`; this report. No workflow, backend runtime, research, governance, release or owner-decision file differs from latest main in this PR.

Final integration requires exact reviewed Claude B/C commits, authentic EOL adoption/scope review, unchanged manifest history, focused integrity/tamper checks, and one clean full consolidated run on that reconciled committed tree. Resolve the F5 source evidence gap through its owning workstream; retain unadopted domain holds. Run skipped symlink cases on an available supported environment. Do not dispatch hosted CI, auto-merge, deploy or infer publication from engineering success. Keep this PR draft while hosted quota is exhausted; the existing workflow skips draft jobs.
