# Independent integration QA — 2026-10-31

**Single-SHA backend baseline: PASS. Overall integration readiness: UNKNOWN / INCOMPLETE. Hosted CI: PENDING_QUOTA / NOT_RUN.**

The complete canonical backend command passed once on clean commit `80f1e64386fcc279f955f8abe74430415f4d1ff5`: 208 unit + 54 integration registrations, 262 completed files, 1809 reported TAP cases passed, 0 failed/skipped/TODO/cancelled. Coverage passed the existing floor. This closes the separated-execution evidence gap in #312 for this exact committed tree. No successes or coverage from another commit were combined into that result.

## Scope and environment

Initial fetched main was `6bd3732816feb342af75a1274b1e5d8a4c6d039a` (#314). The QA branch is `codex/independent-integration-qa`. Implementation, tests, lockfile and [validation plan/handoffs](INDEPENDENT_INTEGRATION_QA_PLAN.md) were committed before the full run. HEAD and clean-tree fingerprint were identical before/after; subsequent changes are this report only.

- Windows x64 (`win32`), Node `v22.23.2`; canonical worker configuration 2, existing serial tests 1.
- Locked installation: `npm ci --ignore-scripts --prefix backend`, exit0,153 packages installed. No inherited `RESEARCH_CI_BASE` in the captured gate environment.
- Backend lock SHA-256: `2d2f1933d8e34c7c2eda94148992bbb6d3a9e1a6913fc711066af2c54aa49375`.
- Installed versions: Express `5.2.1`, body-parser `2.4.0`, proxy-addr `2.0.8`, qs `6.17.1`, AJV `8.20.0`, c8 `12.0.0`.
- Ordered262-slot registry SHA-256: `4f44a529e1e26e68fd39daf0cf941054b0c3f1083dbee67e463a9e2fe72e781a`.
- Allocation: parent implementation/integration lead; GPT-6 High independent reviewer (`gpt-6-sol`, high) for #313 and the QA diff; lower-cost coding agent (`gpt-6-luna`, high) for routine runner/helper regressions. The parent owns the readiness verdict.

## Results matrix

Counts overlap between areas. Plain assertion scripts do not report their internal assertion totals;1809 is the reported TAP count, not every assertion or an independent domain-correctness score.

| Area | Result | Tests | Remaining risk |
| --- | --- | --- | --- |
| Full backend single-SHA | PASS at `80f1e643` | 262/262 files;1809/1809 TAP;0 skipped/TODO/cancelled | Later main delta and future Claude integration are separate trees |
| Local verification tooling | PASS | 27/27 infrastructure tests; serial/concurrent/failure subprocess controls | Child-process peak memory/CPU not measured |
| PR #313 review | Review complete; findings OPEN | Governance5 pass/4 TODO; EOL5/5; independent authority1 pass/2 FAIL | Claude/owner fixes required; no adoption inferred |
| Research integrity | BASELINE_BLOCKED | Actual audit/research/freeze exits2/1/1;exact three historical pins | Authentic correction not adopted; post-correction verification NOT_RUN |
| M3 cross-wave readiness | Stable guards PASS; incoming implementation NOT_RUN | Existing104/209-unit registrations and386/1051 ENGINE_CAST witness suites included once | Reviewed Claude B cross-wave head not supplied |
| M5/P3/P4/P5 compatibility | PASS on frozen tree | New5/5 cross-module tests plus canonical M5/P3/P4/P5 suites | Unapproved conventions and domain holds remain |
| Security/privacy | Main regressions PASS; external M1 gaps OPEN | Canonical public API/privacy/source/forgery suites;production audit exit0 | Remote protection unverified;6 development-only advisories remain |
| Release withholding | Existing states preserved | All three builders `--check`, ledger and actual INERT enforcement pass | Main attestation suite89 pass/2 environment skips;no publication permission granted |

## Single-run backend evidence

Executed through the existing local gate:

```powershell
node scripts/verification/local-gate.mjs --run --groups tooling,backend,release --jobs 2 --output .b3/verification/single-sha
```

The canonical child was the unchanged backend package-script chain:

```text
npm run test:ci --prefix backend
  npm run test:coverage && node scripts/checkCoverageFloor.mjs
    c8 node scripts/runTests.mjs all
```

The observer recorded262 unique registered files, all262 PASS,0 pending/running/failed, `complete:true`, runner exit0. The enclosing `test:ci` also exited0. There were255 pool stdout headers and7 serial executions; all262 have per-file completion records. The gate validates exact membership, ordering and occurrence count rather than inferring serial completion from aggregate TAP output.

Backend elapsed time:1021561ms (17m1.561s). Full selected gate elapsed:1140656ms (19m0.656s),871366 stdout/stderr bytes. Recorded orchestrator peak RSS42692KiB; this excludes child-process peaks and is not total system memory or CPU cost. Dependencies, focused development checks, external PR review and later main's focused test are outside these timings.

| Coverage metric | Measured | Existing floor |
| --- | ---: | ---: |
| Lines | 95.76% | 76.06% |
| Statements | 95.76% | 76.06% |
| Functions | 97.84% | 88.67% |
| Branches | 91.58% | 82.29% |

c8 ran normally with fresh coverage for this invocation; no `--clean=false`, continuation or coverage merge was used. Floors and coverage assertions were not edited.

The broader selected gate correctly exited2/BLOCKED with readiness INCOMPLETE:11 selected commands passed and reconciliation remained BLOCKED. Frontend/browser groups were not selected for this backend-only change. Separate actual integrity checks remained blocked. The backend PASS does not turn those checks green.

| Selected step | Exit | Milliseconds | Evidence |
| --- | ---: | ---: | --- |
| tooling-tests | 0 | 4335 | 27/27;0 skipped/TODO |
| wave1-registration | 0 | 291 | Exact104 units; publication WITHHELD |
| wave2-registration | 0 | 453 | Exact209 units; publication WITHHELD |
| existing-reconciliation | 2 | 56592 | F5 source evidence gap |
| backend-ci | 0 | 1021561 | Full262-file/1809-TAP PASS |
| ledger-tests | 0 | 29616 | 36/36 |
| ledger-check | 0 | 1994 | PASS |
| attestation-tests | 0 | 23570 | 89 pass/2 symlink skips |
| attestation-enforcement | 0 | 620 | INERT on trusted base `6bd37328` |
| star-release-check | 0 | 498 | Existing artifacts up to date |
| contextual-release-check | 0 | 531 | Existing artifact up to date |
| v3-release-check | 0 | 331 | Four candidates WITHHELD |

## Defects fixed and independent coverage

1. Serial file completion was unobserved in #312. Optional canonical-runner telemetry now records initial, running, completed and final states atomically for both modes; missing/partial/failed evidence rejects PASS. The observer is absent from ordinary invocations unless explicitly requested. A synthetic tiny registry exercises the actual runner's serial, concurrent, stderr and fail-fast paths without another full suite.
2. TAP TODO/cancelled totals were ignored. They are now separate counters and retain INCOMPLETE readiness even with exit0. The #313 TODO failures are not passed security requirements.
3. An unchanged dirty tree could supply apparent backend evidence for an exact SHA. The gate now blocks that backend launch; focused development groups remain usable.
4. Coverage existence alone accepted missing/malformed `total` or stale summaries. The gate validates fresh standard metric fields/bounds; the existing floor script remains authoritative for thresholds.
5. Independent review found serial failure area summaries still used absent stdout headers. They now use the indexed occurrence record; a failure fixture checks PASS/FAIL/uncompleted classification.

`RESEARCH_CI_BASE` isolation from #312 is preserved and covered by subprocess tests. Only four real repository-trust commands receive an injected base; backend synthetic repositories keep their own trust configuration. All current child exits, stderr, signals, timeouts, incomplete execution and coverage failures remain fail-closed.

New cross-module tests reuse two existing real Wave1/Wave2 ENGINE_CAST inputs. They reject actual foreign capabilities across P2/M5/P3/P4/P5, private M5 DTO replay as P2 evidence, stale cross-chart evidence and a610-member concatenation against the documented512-member batch bound. They add no evaluator, fabricated chart geometry, cross-wave Rule E result, source-authentication claim or release grant. The full Wave1/2 witness verifiers remain inside their existing registered suites; no duplicate cohort CLI was launched.

The baseline production audit reported body-parser, proxy-addr and qs advisories. Compatible updates within Express's existing ranges resolve body-parser to2.4.0, proxy-addr to2.0.8 and qs to6.17.1, with their required transitive dependencies. Direct declarations are unchanged. Production audit now exits0 with0 reported vulnerabilities. These were dependency advisory findings, not proof of an application-level exploit; Express has no configured `trust proxy`. Six development-only advisories remain outside this bounded production patch.

## Claude/owner handoffs

PR #313 was initially reviewed OPEN at exact head `509e61964eb0e4fe80f812a26a3ffdb12559be39`. Its separate detached checkout remained clean. Domain contracts D-8, D-1/D-6, D-3 and D-8a are recommendation-only; no confirmed new HIGH/MEDIUM domain finding or runtime activation was found. A later successor-head check is recorded below.

- **AUTH-01 MEDIUM:** `scripts/research/validate-research.mjs:220` accepts `authorizationStated('   ')`. A new whitespace-only override and policy-change declaration produce no validation problem. Independent `authority-contract.test.mjs` reports1 pass/2 FAIL, exit1, against the pinned PR. Claude C should trim/reject empty declarations and extend negatives. Free-text validity is still separate from authentic adoption; no real record was added.
- **G01b / GAP-P1-01:** missing CODEOWNERS coverage for `backend/src/knowledge/attestation/`; owner action and verified enforcement are required.
- **G01c / GAP-P1-03:** shared `semantics/personalPrediction.js` and `engine/palaceCatalog.js` release-check helpers remain uncovered; owner decides protection/extraction.
- **G04b and G04c / GAP-P1-02:** `scripts/release/validate-attestation-enforce.mjs:304` (`tipSnapshot`) can accept an unmerged adoption record when the default-branch tip lacks it, under a non-default push or injected base. These are confirmed tool-level gaps; current workflow triggers mitigate the paths and enforcement is inert/unwired. Claude must fix trusted-tip comparison before activation.

The four TODOs therefore comprise two owner-controlled protection gaps and two implementation trust gaps, not environment skips. Elevated normal-hook governance tests produced5 pass/4 TODO; focused EOL tests5/5 passed. Initial sandbox-only Git/cleanup errors disappeared on elevated focused reruns and are not reported as source defects.

Remote ruleset and main-protection queries both returned HTTP403 (“Upgrade to GitHub Pro or make this repository public to enable this feature”). Enforcement remains **NOT_VERIFIED**; no setting or visibility was changed. No human reviewer, owner authorization or approval record was fabricated.

The external conformance test is deliberately separate from the main backend registry. Reproduce on the exact reviewed branch:

```powershell
$env:B3_QA_REVIEW_ROOT = '<absolute clean checkout of PR #313>'
$env:B3_QA_REVIEW_SHA = '509e61964eb0e4fe80f812a26a3ffdb12559be39'
npm run verify:authority-contract
```

It must fail on that uncorrected head. Missing inputs or a different/dirty target also fail, rather than skip. Rerun only against Claude's explicitly reviewed successor; do not patch Claude-owned implementation on this QA branch.

Research audit, validator and freeze checks on `80f1e643` reproduce exactly the three known LF/CRLF mismatches, with original pins/history intact and no override configured. Their exits are2/1/1, all BASELINE_BLOCKED. Literal hashes and NON_AUTHORITATIVE tamper simulations remain in the existing EOL fixtures and [earlier report](LOCAL_VERIFICATION_REPORT_2026-10-31.md). An initial manual short-SHA probe correctly failed input validation; its logs were retained and excluded from the valid full-base report. Authentic post-adoption correction is NOT_RUN because none is adopted.

F5 remains `FIX_OVERLAY_EVIDENCE_GAP`, candidate `CSI-v1-tu_vi-menh-17`, `PATCHED_COMPILE_FAILED:MISSING_NODE_EVIDENCE`. D-1/D-3/D-8/D-8a and D-2 holds are unchanged. No reviewed incoming Claude B cross-wave head was supplied; that branch integration remains NOT_RUN. The plan maps stable assertions, partition-invariance design and existing witnesses without inventing expected semantic outcomes.

## Moving main and release boundary

While this frozen run was executing, another workstream advanced shared `origin/main` to `f4bef5ad4d52cbba584cc6fc27685b19b31ec56a` (#315). The delta adds `m5P3RealWitnesses.test.mjs` and supporting test/benchmark documentation, with no production semantic file changed. It was not merged into the tested QA branch. A non-mutating merge preview succeeded without conflicts.

I separately checked out exact `f4bef5ad` and ran its added witness file:4/4 passed, exit0,7457ms wall time. This separate result is not part of the262-file PASS or its coverage. Main #315 has its own added test, while this QA branch has its independent added test; a combined tree would have263 registrations and has **not** received a full-suite run here. The final integration owner must validate that explicitly reconciled tree rather than relabel this baseline as latest-main integration PASS.

Release builders preserved baseline state: main star library1 released/13 withheld, supporting library0/12; contextual0 released/161 withheld; four V3 candidates WITHHELD. The existing Tử Vi publication is not a new grant by this PR. No release artifact, ledger, frozen manifest, adoption record, M3 Rule E implementation, chart calculation or M5 semantic module is changed.

### Submission-time follow-up (separate evidence)

At Draft PR #317 creation, main had further advanced to `cc399e21607aa7cb01bfdf1c1ed7f7a9204332bc` (#316, private M6 evidence foundation). On that exact separate checkout, the two newly registered M6 test files passed15/15, exit0,43973ms wall time (`.b3/qa313-review/m6-current-main.log`). This is focused validation, not a full independent M6 security audit or a replacement for the `80f1e643` baseline. Combining current main with this QA branch would have265 registrations; that combined full run is NOT_RUN. GitHub reports #317 draft, MERGEABLE/CLEAN against this base; no merge was performed.

PR #313 remained OPEN and advanced to `18c5710640440dcc06288c09a8fc77ea8f43136d` by incorporating main #315. Its reviewed research validator, M1 enforcer, governance tests and research configuration are byte-unchanged from the original reviewed head. The independent authority conformance test was rerun in another clean checkout at the new exact head:1 pass/2 FAIL, exit1 (`.b3/qa313-review/authority-contract-current.log`). AUTH-01 remains reproduced on that successor. The full backend PASS, its262-file inventory and its coverage remain scoped solely to `80f1e643`; none of these later results are combined into it.

## Evidence, review and next integration

Raw evidence is local/gitignored; reproduce with the committed local gate and locked dependencies. Report fingerprints:

| Evidence | SHA-256 |
| --- | --- |
| `.b3/verification/single-sha/report.json` | `65f15efdab8b9583bfa5513107a77f03edfc400c400b93b92a622b913e6fc9a6` |
| `.b3/verification/single-sha/backend-ci.execution.json` | `eccbc2fa0e544245e0ab0087849461f7369a5002c025d026f2ceb1149f44fd60` |
| `.b3/verification/single-sha-environment.json` | `10d168a3c844e88436a31846c82d9964102a02320c11c4e1686bae1dce0ad8e3` |
| `.b3/verification/current-integrity-valid/report.json` | `a99090f58d342e418ad846533e4ec45d9f086c2445caf278f9c6aa1bbf90e4d4` |
| `.b3/qa313-review/independent-authority-contract.log` | `a878ed0a5bf323bd00032e44f3dcbaf9bed824c9181ae0be5af3036b42b2d000` |

Fresh independent code review found no remaining confirmed HIGH/MEDIUM defect in this QA diff after the area-summary fix and dependency review. Final independent evidence review recomputed the listed hashes, reconciled262 successful occurrences and checked timings, coverage and the separately scoped latest-main result; no HIGH/MEDIUM factual issue remained. It did not certify the open Claude/owner findings. Documentation checks passed after this documentation-only evidence addition (1308 Markdown files); the expensive backend suite is not repeated.

Own changed files: backend lock; canonical runner and its observer/helper test; independent cross-module test; root package scripts; local gate/plan/regressions; explicit external authority test; TEST_FIXTURES; local verification instructions; QA plan; this report. The shared documentation inventory was not edited; its regeneration belongs in the coordinated integration pass.

Recommended sequence: obtain exact reviewed Claude B/C heads, resolve AUTH-01/M1 gaps through their owners, verify authentic correction scope/history if adopted, preserve all publication holds, reconcile current main and registry entries in a separate integration tree, run focused changed suites, then one clean complete canonical run on its committed SHA. Run skipped symlink cases on a supported environment. Keep this PR draft while quota is exhausted. No hosted CI, public release, auto-merge or deployment was performed.
