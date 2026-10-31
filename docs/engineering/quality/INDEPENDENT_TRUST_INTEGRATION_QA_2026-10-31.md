# Independent final integration QA — 31 October 2026

**Publication and adoption: NO-GO.** This is engineering evidence, not a source-authentication, owner, domain or editorial approval. Readiness is separated below rather than inferred from a backend exit code.

Baseline main: `ecad6c3f49dfe3ab2f0a64ad22320df669b62fe6` (#318–#326 merged). QA runtime/test tree: `6169df954f4bc7e31e406ed5d1e20b86d439324c`. [QA PR #327](https://github.com/hptbee/b3_tuvi/pull/327). The QA tree adds tests/tooling only; no production engine, authority policy, owner/reviewer record, frozen evidence, ledger or publication artifact changes. An agent-created PR under the owner's GitHub login is not a human signature or decision.

At baseline there were no open PRs. Current unified evidence is `/1`, still consuming legacy M6. Successor `/2` coexists and explicitly withholds its unified source capability. No Unified Evidence V2 or optimization head was available to verify. This report must not be read as acceptance of that future work.

## A. Exact-tree integration QA

See [machine evidence](final-integration-qa/6169df95.evidence.json) for exact commands, process exits, per-file inventory, source/log hashes, fresh coverage and separate measurement scopes. Artifact SHA-256: `f01ab9b2416dbf65e0d19c7cf01491b5c11e32f0ae5af3fa56cef92e8f7fae0f`. Rows overlap; case/file totals are not additive.

All rows below refer to `6169df954f4bc7e31e406ed5d1e20b86d439324c` unless marked unavailable.

| Area | Tested SHA | PASS | FAIL | BLOCKED | Finding |
| --- | --- | --- | --- | --- | --- |
| Backend full suite | 6169df95 | 218 unit +55 integration registrations; 273/273 files; 1,943 reported cases | 0 failures/skips/TODO/cancel | None within canonical npm chain | Package and runner exit0; 34m18.715s |
| M3 domain runtime | 6169df95 | 2 registered files; 496 closed-gate casts; 248 casts under each of two test-only capabilities | Standalone authority/revision conformance | Genuine adoption | Simulated results are never production authority |
| M3 cross-wave | 6169df95 | All 496 distinct casts; 386+1,051 authored expectations retained | 0 observed | No real pinned cross-registry edge | Integrated compatibility plus synthetic relation-partition controls |
| M5/P3 | 6169df95 | 9 registered files | 0 observed | D-2 and source/mapping decisions | Structural matching never grants interpretation/publication |
| M6 Successor V2 | 6169df95 | Both successor files plus legacy compatibility/security suites | 0 observed | Trusted unified source; D-4/D-5 | 774 reference inventory is not 774 approved meanings |
| Unified Evidence V2 | No V2 head available | Current V1's 3 files pass | No V2 verdict | NOT_VERIFIED | V1 still consumes legacy M6; successor coexists separately |
| Research integrity | 6169df95 | Citations 22/22; workbench 51/51; unchanged blob/pin evidence | Research 111/114; validator/freeze exit1 | Three historical EOL pins; F5 reconciliation gap | BASELINE_BLOCKED/PENDING_OWNER_ADOPTION |
| M1 governance | 6169df95 | 99/100 attestation cases; INERT enforcer exit0 | C01 comment match; standalone tip/audit/history probes | OA-0/OA-1/protection | Syntax,login and merge are not owner authentication |
| Release checks | 6169df95 | Ledger 36/36; ledger check; all 3 builders --check | 0 artifact drift | No new release authorization | 1 general released; 13/12/161/4 withheld |
| Security/privacy | 6169df95 | All registered HTTP/privacy/isolation regressions; new hostile inputs | Latent trust and private revision probes | Remote protection unverified | No new public leak or public bypass demonstrated |

The backend package ran 17:48:57.334–18:23:16.049 Asia/Saigon. The enclosing backend-group gate took 34m52.727s and exits2/BLOCKED for F5; the separate tooling/integrity/release gate exits1/FAIL for actual inherited failures. No combined green gate is claimed. Corrected tooling passes 35/35.

Canonical coverage: lines/statements96.04%,functions97.94%,branches91.01%; existing floors76.06/76.06/88.67/82.29 unchanged. Canonical scope excludes `backend/private`. A separate read-only c8 report over the **same final V8 data**, including all 3 private unified JS files, measured lines/statements/functions100% and branches87.17% (374/429). This is separate execution coverage, not a new threshold or proof of source/security correctness. Command from backend: `node node_modules/c8/bin/c8.js report --config /tmp/finalqa-private-c8.json --temp-directory coverage/tmp --reports-dir /workspace/work/final-integration-qa/.b3/verification/private-coverage --include 'private/**/*.js' --all --reporter json-summary` (empty temporary config; exit0).

The canonical backend command is `npm run test:ci --prefix backend`, launched by the fixed local gate with `B3_CROSS_WAVE_FULL=1`, `TEST_JOBS=2` and a fresh execution-evidence path. The full mode checks all 496 distinct casts; registered Wave 1/2 suites independently retain 386 + 1,051 authored frozen source-comparative expectations. A comparison of integrated and per-registry output establishes compatibility, not independent natal correctness. There are no pinned real cross-registry relation edges; nontrivial cross-registry controls remain synthetic partitions of real relation data.

An initial partial run on `e6f25502` was stopped with SIGTERM when the audit found an omitted functional suite. It is BLOCKED/incomplete; neither its results nor coverage are merged into the final run. During that partial run an unselected standalone probe edit was restored; no production/test-registry source changed under the completed final run. The final registry completeness test checks all root backend test files exactly once.

The first integrity attempt accidentally inherited the product's `RESEARCH_CI_BASE` in synthetic repositories and also overlapped QA edits. Its actual failures and incoherent snapshot are retained locally. Corrected checks on a separate clean `6169df95` worktree remove that inherited variable from non-trust steps. They still fail research 3/114 and attestation compatibility 1/100; those failures are not reclassified as PASS. The full enclosing readiness gate remains FAIL/BLOCKED even when individual backend/release commands pass.

Frontend/native Windows/browser E2E: NOT_RUN. No frontend behavior changed, and no browser-only risk was introduced. Native Windows report-file EPERM and historical coverage startup timeouts are not certified by a Linux run. No timeout, worker heap, coverage floor or public resource limit was raised.

## B. Authority and governance

| Gate | Engineering | Authenticated | Active | Remaining blocker |
| --- | --- | --- | --- | --- |
| OA-0 credential separation | Procedure proposed | NOT_VERIFIED | NOT_VERIFIED | Agent actions use repository access; login/merge alone cannot prove human action |
| OA-1 owner signature | Procedure proposed; audit incomplete | No independently verified adoption evidence in this run | NOT_VERIFIED | Owner-held out-of-band pin, real signatures, complete dependency audit |
| Remote branch protection/CODEOWNERS | CODEOWNERS text exists | Remote read denied (`Forbidden`) | UNVERIFIED | Required review/check enforcement cannot be inferred from file presence |
| M1 revision 3.1/G6 | Enforcer built | No adopted base record | INERT | Differing tip records and trusted enforcement-source closure |
| Research EOL correction | Prepared only | PENDING_OWNER_ADOPTION | No correction configured | Real owner authorization; runbook/test transition conflict |
| M3 D8/D1-D6/D3/D8a | Private implementation exists | No authentic adoption record; compiled trust pins empty | CLOSED | Head-self-trust, signed decisions, contract/spec consistency |
| D2 formation interpretation | Structural evidence only | Not adopted | HELD | Source-defined authority and reviewed mapping |
| D4 synthesis / D5 VCD borrowing | `method: NONE` | Not adopted | HELD | No scoring, generated prose, ranking or automatic borrowing |
| Public V3/M5/M6 | Release checks separate from applicability | No new authorization | WITHHELD / unavailable | Genuine per-record editorial/governance permission |

The current released general `tu_vi` record remains released under its existing policy; its provenance is reported unverified with internal rights unresolved. This QA neither withdraws it nor fabricates disclosure, authentication or retrospective review. Thirteen other major stars, twelve supporting stars, 161 contextual records and all four V3 records remain WITHHELD.

## C. Resource/performance evidence

Fresh measurements ran **after** the full backend/coverage work, sequentially, on Linux x64 / Node24.19.0, cgroup 2 CPUs and 8GiB memory. No heap/time limit was increased. “New” means a fresh current-code measurement, **not an optimized head**. Phase clocks are not HTTP latency.

| Metric | Baseline | New | Delta | Verified environment |
| --- | --- | --- | --- | --- |
| Unified process initialization | Historical Windows ~52.5s | 32.491s | NOT_COMPARABLE | Current Linux, process-cold; OS file cache not reset |
| Unified 100-chart phase mean/p50/p95 | Historical p95 ~667ms | Repeat 481.25/471.24/574.42ms | NOT_COMPARABLE | prepare +evaluate +project only; excludes extra cast, serialization, validation |
| Unified maximum DTO | Historical ~2.60MB | 2,597,028 bytes; 4MiB ceiling | No optimization claim | 1/10/100 cohorts |
| Unified sampled heap/post-GC | No same-host baseline | 700.6/123.2MiB at 100 | NOT_VERIFIED | Phase samples; transient peaks may be missed |
| Unified process lifetime peak RSS | Historical ~732MB | 966.8MiB | NOT_COMPARABLE | Sequential cohorts in one process |
| Unified first100 natural GC | No same-host baseline | 613 events /1,988ms | NOT_VERIFIED | Explicit cohort GC excluded from this counter |
| Unified 2 workers /10 charts | Different historical workload | 3.042s compute wall; 42.613s with worker loading; digest MATCH | Same-tree determinism only | Lifetime process RSS 1,768.1MiB includes main reference isolate; not worker-only peak |
| Successor initialization | Historical 40.6s | 31.545s | NOT_COMPARABLE | Legacy 12.660s +M3 18.862s +M5 8.82ms; fingerprint14.02ms |
| Successor 100 aggregate mean/p50/p95 | Different historical environment | 437.11/429.86/484.18ms | NOT_COMPARABLE | Aggregate phase only; full100-chart wall78.718s; full-path p95 unmeasured |
| Successor maximum DTO | Historical ~2.96MB | 2,963,871 bytes | No optimization claim | 1/10/100 cohorts |
| Successor sampled heap/post-GC/RSS | No same-host baseline | 491.5/137.8/774.8MiB | NOT_VERIFIED | Raw fields are bytes; converted by 1,048,576, not decimal MB |
| Successor sequential GC | No same-host baseline | 1,581 events /4,574.07ms | NOT_VERIFIED | Includes explicit cohort collection |
| Successor 2 workers /10 charts | Historical ~1.1GB process RSS | 42.859s cold wall; 1,303.5MiB sampled process RSS | NOT_COMPARABLE | Main isolate included; not warm service throughput |

Unified repeated-pass timings (mean/p50/p95,ms) are573.04/573.04/573.04 for1 chart,490.27/477.61/582.93 for10,481.25/471.24/574.42 for100. All repeat digests match. The2-worker merged digest matches a separate single-thread reference on the same selected10 inputs. Successor1/10/100 aggregate timings are740.66/740.66/740.66,463.42/454.94/509.11,437.11/429.86/484.18ms; its one-chart digest matches a fresh-worker repeat. Full outputs,GC and per-worker fields are preserved in machine evidence.

Exact commands from repository root (all at 6169df95):

```sh
node --expose-gc backend/scripts/benchUnifiedEvidence.mjs --charts=1,10,100
node --expose-gc backend/scripts/benchUnifiedEvidence.mjs --charts=10 --workers=2
node --expose-gc backend/scripts/benchmarkM6Successor.mjs
```

Both unified commands exit0 with empty stderr. The first successor attempt exits1 at the final read-only Git metadata subprocess (`EPERM`), so no usable JSON/metrics are claimed from it. Its original848-byte stderr file was overwritten by retry; the saved reconstruction is clearly derivative from the tool trace,not an original log. The unchanged-code permissioned retry exits0,empty stderr,exact HEAD6169df95 and`dirtyWorktree:false`. These are separate executions,not a failed run reclassified as PASS. A transient exec-server disconnect and diagnostic-helper Git sandbox errors also recovered; they are not backend defects or passing verification results.

Historical Windows measurements (~52.5s cold, ~667ms p95, ~2.60MB unified DTO/~732MB RSS; ~2.96MB successor output and ~1.1GB two-worker RSS in the [successor artifact](../audits/m6-successor-benchmark-2026-10-31.json)) describe different workloads/environment. No percentage improvement is inferred against Linux. Until an actual optimized V2 head exists, before/after semantic-digest equality and optimization acceptance are NOT_VERIFIED. Neither current private aggregate is authorized for the existing 256KiB/30s/256MiB preview transport merely because its programmatic tests pass.

## D. Findings and implementation handoff

Standalone conformance probes are intentionally separate from the passing canonical backend registry and retain nonzero exits on unresolved implementation defects. Their expected safety behavior is not weakened to obtain green tests. All adoption-shaped data is explicitly synthetic, unauthenticated and confined to disposable Git repositories.

| ID / severity | Exact file and reproduction | Expected / actual; cause | Owner / status / regression |
| --- | --- | --- | --- |
| T1 HIGH (latent activation) | `backend/src/knowledge/semantics/domainContracts/authority.js:27`, `loadAuthority.js:27`; `node scripts/verification/final-trust-domain-head-conformance.mjs` | Unsigned real local base/head plus an existing non-authenticating PR URL and head-only pin activates D8-REG. The base has no record/pin. Expected refusal without independent owner trust; actual `adopted:true`, no problems. Head reads its own trust root. | Claude OPEN; standalone probe FAIL. Current real pins remain empty and decisions closed. Add trusted-base/build authority and genuine signature/identity evidence before activation. |
| T2 MEDIUM (latent M1) | `scripts/release/validate-attestation-enforce.mjs:101` and `:327`; `node scripts/verification/target-tip-contract.mjs <clean-root> <exact-sha>` | Event/live tips contain different non-null records; CLI still exits0 ACTIVE/PASSED. Only the first non-null tip is compared. | Claude OPEN; existing synthetic Git conformance probe FAIL. Compare every target record against the trusted base. |
| T3 MEDIUM (procedural trust) | `docs/planning/OD_M1_FINAL_DECISIONS.md:104`; `node scripts/verification/final-trust-audit-conformance.mjs` | OA-1 audit omits `contracts.js`, `loadAuthority.js`, decision spec/contracts and M1 transitive helpers. A path-filtered audit cannot establish trust closure. | Claude OPEN; standalone missing-path list. Review complete trust-bearing dependency directories and full range/tree, with abort criteria. |
| G1 MEDIUM | `docs/planning/OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md:85`; `scripts/research/freeze-eol-correction.test.mjs:250` | Runbook prescribes config correction then a test that requires all overrides absent. Legitimate correction would fail L4. | Claude OPEN; prospective state-transition conflict, not an actual authorized correction. Prepare a state-aware test/procedure preserving historical pins. |
| G2 MEDIUM | `docs/planning/OD_M1_FINAL_DECISIONS.md:63`; `backend/src/knowledge/attestation/reviewAttestation.js:241` | Claim covers locator/transcriber/unit author vs reviewer; code compares capturer vs reviewer and has no source/unit author identity operands. | Claude OPEN; correct assurance or add reviewed provenance contract. Never fabricate identities. |
| C1 MEDIUM (private primitive) | `backend/src/knowledge/semantics/interpretationV3/applicability.js:228`; `node --test scripts/verification/final-chart-revision-conformance.test.mjs` | A real 2000-01-01 12h chart is accepted with unsupported engine revision `b3-normalized-natal-v2`. Format-only engine-version check; registered engine identity expected. | Claude OPEN; standalone probe FAIL. Exact-profile wrappers in unified/M5/M6/successor construct their own ref, so no public bypass is demonstrated. |
| G3 LOW | `scripts/research/validate-research.mjs:207`; `scripts/verification/policy-history-contract.test.mjs` with explicit root/SHA | History membership is preserved but declaration reordering/insertion is accepted, contrary to strict prefix append-only contract. | Claude OPEN; 0/2 conformance cases pass. Preserve prefix order, not membership alone. |
| Q1 MEDIUM, FIXED | `scripts/verification/local-gate.mjs`, `commandEnvironment` | Parent product base leaked into temporary repositories and caused nonexistent-commit errors. Strip only inherited base for non-trust steps; actual repository trust steps get selected base. | Codex QA fixed; parent immutability, subprocess isolation and trusted-base controls pass. |
| Q2 MEDIUM, FIXED | `backend/scripts/runTests.mjs` | Existing `unifiedEvidence.test.mjs` was omitted despite source/test documentation. Register once and enforce exact filesystem/registry agreement. | Codex QA fixed; complete unique registration tripwire passes. |
| Q3 LOW, FIXED | `scripts/verification/local-plan.mjs` | Cross-wave/domain/M6/unified area reporting was absent despite execution. Add telemetry-based areas; missing executions stay NOT_RUN. | Codex QA fixed; aggregate positive/failed/missing telemetry controls pass. |
| Q4 MEDIUM, FIXED | `scripts/verification/final-trust-domain-head-conformance.mjs` | First probe used nonexistent commit/URL, allowing a shallow existence-only repair to satisfy it. Stronger control uses unsigned real commits, ancestry, base absence and existing agent PR URL; this removes commit/URL existence false-green shortcuts. | Codex QA fixed; fresh isolated reviewer confirmed fix. |
| X1 LOW, inherited tripwire failure | `scripts/release/validate-attestation-compat.test.mjs:38` | C01's mention scan flags the `policyAdoption.js` reference in `domainContracts/authority.js:2` comment. A runtime import has not been demonstrated. | Claude handoff OPEN; actual gate remains FAIL. No allowlist or tripwire weakening. |

The three historical EOL files still match their registration Git blobs byte-for-byte. Their LF hashes differ from pins; CRLF forms equal the original pins. Original manifest, `frozenOverrides`, `policyChanges` and unrelated frozen evidence are untouched. Status: **BASELINE_BLOCKED / PENDING_OWNER_ADOPTION**. Post-correction signature/scope/override validation is NOT_RUN because no authentic correction exists.

The M3 spec additionally contains contradictory proposed-vs-adoption instructions noted in the earlier [delta QA](FINAL_INTEGRATION_DELTA_QA_2026-10-31.md); changing it requires coordinated reviewed hash pins, never editing frozen packets or filling an owner record on the owner's behalf.

## E. Independent review and verdict

Fresh isolated GPT-6 Sol High contexts reviewed trust security, domain boundaries, private unified/successor boundaries and the QA diff. One QA-oracle MEDIUM was fixed and re-reviewed; no remaining introduced CRITICAL/HIGH/MEDIUM finding. Final independent evidence review recomputed all 674 source hashes, 40 log hashes/byte counts and four measurement-file hashes; all matched. Independent new tests exercise coherent source/peer/publication rehashes, getters/proxies, pollution, cycles and aggregate byte limits. They validate security contracts, not classical source authenticity. Previous lead authorship of M5/M6 is not represented as independent author review. One reviewer subprocess attempt was sandbox-limited (`git EPERM`); the parent’s permissioned executions supply the actual passing test evidence, rather than relabeling that failed attempt.

| Conclusion | Verdict | Reason |
| --- | --- | --- |
| Engineering merge readiness | PASS_WITH_LIMITATIONS for QA diff; BLOCKED for integrated sprint | QA review/273-file backend pass; inherited integrity/tripwire failures and Claude-owned defects remain |
| Research integrity readiness | BLOCKED | Three real frozen mismatches; no authorized correction; F5 incomplete |
| Domain adoption readiness | BLOCKED | Authentic owner decisions and trusted-base authority absent |
| Security readiness | FAIL for future activation trust; PASS_WITH_LIMITATIONS for current public regressions | T1–T3/C1/G2 unresolved; current gates closed; remote protection unverified |
| Production readiness | BLOCKED for new unified/adopted runtime | V2/optimization head and capacity validation absent; current backend regressions pass |
| Public release readiness | BLOCKED | No new legitimate per-record permission; all four V3 units remain withheld |

Hosted Actions **NOT_RUN / PENDING_QUOTA**. No enabling, dispatch, rerun, protection setting, review approval, publication or automatic merge. Read-only remote protection inspection returned `Forbidden`; the plan/permissions cause is not independently established by that response.

Next: Claude fixes the implementation/procedure findings and supplies exact V2/optimization heads; genuine owner actions remain separate. Verify each meaningful diff, reconcile a clean integration tree, re-run targeted probes, and perform a new complete canonical backend run if executable inputs materially change. A QA branch PASS is not merged-main PASS or release permission.
