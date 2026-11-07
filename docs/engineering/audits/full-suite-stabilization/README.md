# Full-suite stabilization: execution record

Original implementation baseline: `7a96bc40476e66f70332186272d1f0774633adc6`
(after #409/#410). Reconciled on 2026-11-07 with latest main
`02e440f05888850e4925548662ee6678ea47beb6` after #411 and #413 merged, then
`4a5b39e7c3bd26ed16f0cf6f1b5ab3e36f01285e` after #418/#421 merged, then
`a6c7862c5255593658cf968b4e9355d678efae1e` after #423/#420 merged.
Their editorial decisions, canonical interpretations, ledgers and frozen research
remain outside this diff. Docker validation is explicitly reactivated by this task.
The rebase retained upstream test corrections; the documentation-inventory
conflict was resolved by regeneration against this accepted main.

## Confirmed causes and bounded fixes

| Reported file(s) | Cause | Correction / evidence |
| --- | --- | --- |
| knowledgeProjectionTrust; knowledgeProjectionV2; knowledgeProjectionV2Supporting; conditionalFoundation.integration; knowledgeProjectOperations.integration | Disposable Git repositories inherit user signing configuration; commits can invoke a passphrase tool. | Command-scoped `commit.gpgsign=false` only in synthetic repositories. Five files pass with signing explicitly enabled by process configuration. Existing trust/source/authorization assertions are retained. |
| domainDecisionRecords.integration | Trusted historical text is canonical LF; a Windows working copy can contain CRLF. | Normalize expected working-copy text to the reader's existing contract; synthetic CRLF history regression verifies unchanged pins and accepted ancestry. No historical bytes or hashes rewritten. |
| p2TravelCohortPreparation | POSIX 0600 bits and `/dev/null` file-link assumptions are not Windows contracts. | Keep exact 0600 checks on POSIX; assert Windows regular/writable-file semantics without claiming ACL privacy. Use an absolute Windows junction for real reparse-point rejection. |
| supportingPairProposal | File-symlink privileges are unavailable on ordinary Windows accounts. | Windows junction controls retain redirection and genuine dangling-link rejection; hardlink checks remain. The dangling target is explicitly proven absent before writer rejection. |
| starRuntimePackaging | Eight actual V3 inputs absent from COPY at the original baseline; two additional #413 batch-2 and two #418 batch-4 inputs absent after reconciliation; existing engineering/planning/research context paths excluded; incomplete static allowlist/context checks. | Exact dependency COPY/context additions, bounded cohort JSON exception and negative sibling controls. Every allowed V3 COPY input is checked, without general supporting private packets. |
| v3PublicGateway | Synthetic image reconstruction omitted current inputs/pins and assumed Git-less serving equals artifact release count. | Exact current packet reconstruction, existing missing-input withholding, real positive fixture execution. Four declared D-8a releases stay unauthorized without accepted Git ancestry: 31 executable authorizations versus 35 artifact releases at the original baseline. The 43/51 artifact then required renewed image validation after #418; completed checks are recorded below. |
| unifiedEvidence; unifiedEvidenceV2; unifiedEvidenceV2Regression | Nine existing remaining-Mệnh relation successors were absent from the old census/checkpoint. They were incorrectly attributed to Quan Lộc. | Independent graph traversal and hash-pinned nine-edge source; append a versioned checkpoint, preserve all historical fixtures. |

The nine-edge [census evidence](census.json) and
`node scripts/verification/unified-census.mjs` reconstruct 640 units,
608→617 relations, 467→476 bound edges, 339→333 components and a largest component
52→59. Missing edges stay 141 and distinct external identities 75. This uses
source registration/preparation plus independent DFS, with no Unified/M6/planner
imports. It grants no source/domain authority. Existing remaining-Mệnh guard
regressions separately assert the nine UNRESOLVED LIVE_PEER additions.

The fixed-fingerprint exporter produced four chart checkpoints. Relative to the
preserved combined checkpoint, exactly `m3CrossWave`, `m6Successor`,
`m6SuccessorClaims` and `publicationEligibility` change on every chart. All other
fields, including `m3Applicability`, calendar, chart calculations, M5 and legacy
layers, remain identical. The new test compares both the exact historical delta
and the current exporter result; no original fixture was regenerated.

## Complete inventory and failure semantics

The first canonical full-backend attempt correctly failed fast at the #411-owned
stale `v3PublicRightsWording` assertion (35 actual versus 29 expected). Its report
contains six completed occurrences: three passed, one assertion failed and two
children terminated on that failure, with 320 pending. This is **not a complete
suite or coverage PASS**. Redundant overlapping exploratory runs were stopped;
their partial failure logs are not acceptance evidence.

`TEST_CONTINUE_ON_FAILURE=1` is a diagnostic option. Default fail-fast behavior
is preserved. Collect-all executes every pooled file, then the existing isolated
serial phase and final checks, preserving all failure statuses and nonzero exit.
Failed execution reports remain invalid acceptance evidence even when all files
have executed. Pool/CLI tests exercise later execution after failure, serial and
final-check execution, both concurrency settings and exact failure exit codes.
No assertion is skipped or disabled by this option.

```sh
TEST_CONTINUE_ON_FAILURE=1 TEST_JOBS=2 \
 B3_TEST_EXECUTION_REPORT=/tmp/b3-complete-inventory.json \
 B3_TEST_TIMINGS_REPORT=/tmp/b3-complete-timings.json \
 npm run test:ci --prefix backend
npm run test:ci --prefix frontend -- --maxWorkers=1 --minWorkers=1
```

The original collect-all run was interrupted at **18/326 completed files**:
17 passed, one failed, two still marked RUNNING and 306 PENDING. Its processes
are no longer running; neither a final exit code nor complete coverage was
produced. The interruption cause is unknown (the recorded cgroup OOM count was
zero). Its results are retained as incomplete historical evidence and are not
replayed as current-main PASS results.

The first frontend run completed in **1431.58 seconds** with 86 files:
71 passed, 15 failed; 1204 assertions passed, 20 failed and 96 did not execute
because setup failed (1320 total), plus one unhandled EPIPE. A focused,
uncontended StructuredAnalysis rerun passed all 225 assertions in about 74
seconds with unchanged limits. This is not a whole-suite improvement metric.

The next complete frontend V8 run on `bfd57cf6` (based on main `02e440f0`)
finished in **666.97 seconds**: **84/86 files passed**, 1,318 assertions passed,
one failed, and five did not execute after an FD06 setup failure (1,324 total).
The FD06 host reached its unchanged 30-second deadline. The B19D19 Dậu/Canh
fixture wrongly expected a settled no-reading message when the overall chart
response is not_evaluable (the selected Mệnh palace itself has no readings). Its calendar is COMPUTED; applicability uncertainty is
not calendar uncertainty. The corrected test pins both the calendar and public
availability and retains every withholding/privacy assertion. This update is
an engineering regression, not a source/domain decision.

The reviewed three-line snapshot guard deduplication from #417 is now integrated
on this branch (same patch) for combined acceptance. No freeze memo remains.
Final full backend/frontend validation is pending on the reconciled tree. The
complete backend c8 run uses two workers and the existing isolated serial phase.
All assertions, coverage floors and deadlines remain unchanged. Native Windows
and hosted CI are NOT_RUN locally.

## Executed focused and image checks

- Signing-sensitive files with signing enabled: **5/5 PASS**.
- Trust/CRLF focused run: **27/27 PASS**.
- Scheduling, collect-all CLI and execution-evidence tests: **13/13 PASS**.
- Pair/reparse controls plus static image checks: **11/11 PASS**; pruned final
  context rules separately **4/4 PASS**.
- Updated synthetic image reconstruction and real execution: **1/1 selected
  test PASS**; this is not the entire gateway file.
- Independent fixed-fingerprint export completed. Independent source review
  verified exact checkpoint output/delta; its focused delta test **1/1 PASS**.
- Production backend image built with the Dockerfile's existing optional
  `proxy_ca` secret and strict TLS. Initial build without the CA failed during
  npm installation; TLS verification was never disabled. Final cached rebuild
  produced image `sha256:46e84a3c51e56db34c6d6d4cac7f49ec6986e769ec0c1d790bd6e8ca4d161a98`.
- Read-only local container with tmpfs `/tmp`: existing smoke **95/95 PASS**,
  including sentinel log privacy. Additional actual HTTP checks verify released
  Vũ Khúc/Thiên Di, six recent canonical supporting identities WITHHELD despite
  query flags, closed metadata envelopes and three private paths returning 404.
- Star/V3/contextual builders, trusted-main ledger, freeze and source validators
  passed. Final post-documentation integrity verification remains pending.

Native Windows execution and hosted CI are not verified locally. POSIX bits do
not prove Windows ACL restrictions. The image deliberately lacks accepted Git
history/capability for four D-8a declarations; packaging their source records
never supplies authorization. No runtime trust bypass or new public release is
introduced, and no deployment was performed.

Independent engineering/security review and re-review found no remaining
confirmed HIGH/MEDIUM issue after fixing dangling-link and cohort-whitelist
controls. Independent census/checkpoint review found no HIGH/MEDIUM issue.
These are AI engineering reviews, not editorial approval, source authentication,
rights clearance or expert verification.


## Bounded performance investigation

Separate PR [#417](https://github.com/hptbee/b3_tuvi/pull/417) removes repeated
Proxy/type checks after those guards already succeeded in `plainSnapshot`.
Existing serial hardening tests passed 52/52, fixed-fingerprint output for four
charts matched in every field, and independent security review found no
HIGH/MEDIUM issue. An alternating synthetic eight-pair experiment measured
59.06 ms versus 48.57 ms mean; this is **not** a full-suite speedup claim.
Actual worker/HTTP validation passed, but one of three React preview files
still failed its startup hook; no deadline was raised.

A separate recursive-freeze memo experiment was discarded: an actual
406-unit evaluator benchmark was about 46% slower despite passing its focused
controls. None of that cache or its experimental test is in either PR.

Current-main read-only independent engineering/security review found no
confirmed HIGH/MEDIUM issue in the reconciled implementation. This review did
not execute suites or images and cannot certify native Windows behavior.


## Reconciled targeted acceptance

On the reconciled tree including #417, FD06 and corrected B19D19 HTTP/React
files passed **9/9 assertions across 2/2 files**, with unchanged deadlines.
This run used **Node 22.23.2**, matching the image and CI major (22). The earlier
full frontend measurements used the cloud's default Node 24.19.0; their results
remain historical evidence, not execution on the configured CI runtime.
The official Linux Node 22.23.2 archive was downloaded over HTTPS and verified
against its published SHA-256 (`d60acfe00a2932254bb0ad20e01b0d74397a0875595de719654b214f4b03f307`).
No package or lockfile was changed. The final complete acceptance run uses Node
22 with the original coverage configuration and thresholds.


## Additional current-state regression

The first Node 22 backend attempt was deliberately stopped after its remaining
literal `35` assertion failed against the current 43-record release. Its last
inventory contains 10 completed files (nine pass, one failure), two RUNNING and
314 PENDING; no acceptance PASS or final exit is claimed. The waiting frontend
phase was cancelled before it executed. The rights-wording regression now
checks **exact canonical released identities** against the existing independent
committed-release fixture, rather than replacing one count with another.
All rights-text, provenance and approved-record tamper/withholding checks remain.
The corrected file passes **4/4** on Node 22; independent static re-review found
no HIGH/MEDIUM issue. A fresh complete run is required.

At accepted main `4a5b39e7`, the rebuilt read-only backend image is
`sha256:32d88ad772e6d34affc7ca25b300a73a69ea6cda24ebb7a06ad78fddd8286e64`.
Actual image checks passed: 39 authorized declarations (four D-8a declarations
remain unauthorized without Git capability), real Vũ Khúc/Thiên Di HTTP result,
six supporting identities WITHHELD under query flags, closed response fields,
four private paths returning 404, and the existing **95/95 smoke checks** with
sentinel log privacy. The first matching request took about 13.0 seconds while
two backend coverage files were also running; this is not an isolated startup
benchmark. The image contains 43/51 declared V3 releases and 0/39 supporting
releases. No `.git`, `backend/private`, deployment or authorization bypass.


Final reconciliation includes #420's three additional canonical supporting
successors, all WITHHELD. That reconciliation had **327 registered test files** (the original 326 plus
its new completion regression). The exhaustive audit below repairs two further
existing files omitted from that registry. The complete
acceptance run started from scratch on this accepted main; no interrupted-file
results are replayed. Image/HTTP results above remain scoped to their explicitly
identified earlier image. The new supporting registrations received the fresh
image build and metadata/privacy checks recorded below without modifying their source or policy.


## Exhaustive inventory repair and execution scope

The release-ledger/review-tool regressions pass **83/83** on Node 22. The
separate inventory/EOL/execution-evidence group initially passed 33/34: its
exhaustive filesystem comparison found two existing V3 tests missing from the
canonical runner, `v3PrePublicationCorrection.test.mjs` and
`v3DomainServed.integration.test.mjs`. Both are now registered, with no exemptions
or assertion changes. The corrected group passes **34/34**. Current inventory:
**261 unit + 68 integration = 329 unique files**.

The expensive original run remains fixed at `fbd02701` with its actual 327-file
registry. Both omitted files were executed separately through the existing
`runPool` and execution-evidence API on the same Node 22/application/test bytes:
**6/6 correction tests + 7/7 domain-serving tests PASS, zero skipped**. Their
standard report is complete with exit zero; source hashes are recorded. Their
V8 coverage was flushed into the main run's coverage directory before its c8
report stage. No prior interrupted result was replayed or relabeled.

Final verification must validate each report against its actual registry and
require their disjoint union to equal all 329 current files, unchanged
application/test bytes, both real command exits zero, and the original coverage
floors. This is **327 + 2 explicit batches**, never a claim that one 329-file
command ran. The 327-file report is not accepted as a 329-file report, and the
existing evidence validator/classifier is unchanged. Full frontend coverage
waits for both batches. Main-batch completion and final floors remain pending.

## Additional completed production and performance checks

- Current backend image:
  `sha256:13f3550c9e3c6d0f9ce20a52642af7178788cb6c96d7587c1e82263ad2f203d8`.
  Actual 43/51 declarations, 39 authorizations, 0/42 supporting releases;
  nine supporting identities stay WITHHELD under query flags; real Vũ Khúc
  HTTP/privacy checks and **95/95 smoke checks PASS**. No Git or private backend.
- Frontend image:
  `sha256:fb7a032ade3913560dac3262278fe8795f1fe88a4ba1ccf60a142f7161f9ff3f`.
  The unchanged frontend Dockerfile used a temporary Node 22 build base carrying
  the environment's public proxy CA with normal TLS verification. Neither that
  CA nor backend files enter its nginx runtime stage. Actual frontend/backend
  proxy smoke **104/104 PASS**, including SPA fallback, API origin, headers and
  sentinel log privacy. Local containers/networks were cleaned up; no deployment.
- Frontend Node 22 lint and production build PASS. An initial prefix-only asset
  probe matched legitimate rejection regexes containing `P2:`/`P2M3:`; it was
  overbroad. Selected complete private identifiers, source passages, packet names
  and the internal panel heading are absent. The client validators were retained.
- Separate #417 fixture optimization retains all **11 tests/zero skips**, one
  default-factory positive/negative integration case, and every existing
  assertion. Actual executor construction drops **9→2**. Reported instrumented
  Node test duration is **565,048.7→172,044.5 ms**; candidate whole-process time
  is 246 s including setup/coverage flush. Baseline process time awaits the
  canonical report. This is a component measurement with different concurrent
  workloads, not a whole-suite percentage claim.
- Standard c8 JSON comparison verifies identical application bytes and covered
  locations/branch-arm booleans for **243 files, 33,605 statement regions,
  1,012 function regions and 4,065 branch regions**. No source coverage is lost
  by that fixture change. Its real-executor factory asserts exact root and null
  capability; no production cache or authority bypass was added. Independent
  re-review found no HIGH/MEDIUM issue. The fixed main run retains the original
  fixture, while the optimized version was tested separately in #417.
