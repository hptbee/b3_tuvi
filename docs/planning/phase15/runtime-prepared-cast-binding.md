# P15 runtime — prepared-context binding (Batch 7 / 14)

Accepted baseline: `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9` (#1214). Scope: the internal V3 selection boundary, not a new domain decision, interpretation, release permission or authority change.

## Confirmed defect and reproduction (original baseline)

`createV3Interpreter` in `backend/src/knowledge/v3Release/v3Runtime.js` checks occupancy against the current server cast, then passes the optional prepared snapshot to `createPublishedP2Executor`. The executor consumes the snapshot's facts and provenance. Previously, selecting the same star/function palace in two genuine engine casts let an unrelated prepared snapshot change the result; the trace was misleadingly COMPLETE. Existing audited server callers pass the same cast, so this is a demonstrated internal boundary defect, **not** evidence of existing cross-request use in production.

Use the accepted development-only synthetic grid B in [I-j2616-witnesses.json](../phase14/dot-prep/I-j2616-witnesses.json), ordinals 84 and 10. Both charts have Tham Lang and Tử Vi in Tử Tức at Mão; B:10 has local Địa Không. No cohort birth payload, sealed holdout, broad casting, private prose, or source bytes are copied. The genuine runtime boot recorded 1,655 authorized units, readiness ready and empty diagnostics. Direct measured selection of Tham Lang/Tử Tức on the original baseline:

| Current cast | Prepared by | Availability | Served unit | Trace |
| --- | --- | --- | --- | --- |
| B:84 | B:84 | released | P2:tham_lang:tu_tuc:4 | COMPLETE |
| B:84 | B:10 | no_applicable (false negative) | none | COMPLETE |
| B:10 | B:84 | released (false positive) | P2:tham_lang:tu_tuc:4 | COMPLETE |
| B:10 | B:10 | no_applicable | none | COMPLETE |

No prepared handle is a chart-independent authorization. A mismatched snapshot cannot prove absence, applicability, or a settled negative.

## Implemented narrow technical correction

- Each interpreter binds the prepared object issued by its own `prepareCast` to the exact caller-owned server cast, chart reference and calculation identity. Ephemeral weak binding retains no birth input or chart snapshot beyond caller ownership.
- Validate a supplied context after confirming the selected release bucket and chart are available, before checking occupancy or invoking any predicate. Reject foreign, forged, cloned or mismatched handles. Return existing fail-closed public `not_evaluable` shape and no served identities; identified trace status uses existing `EVALUATION_FAILED` (measurement worker already classifies it as an error).
- Own prepared object can be reused across repeated selections without re-preparing; no-prepared path remains unchanged. Following independent review P15-RUNTIME-01, after a successful preparation the caller-owned canonical chart facts and calculation identity become recursively immutable (including already shallow-frozen root objects). Bounded descriptor-safe validation occurs before mutation; invalid/malformed graphs are not frozen. The cast wrapper stays mutable so a freshly prepared replacement pair remains supported. The check/freeze is once at preparation, not per selection; no new chart cache. Existing server workflows do not mutate chart facts between prepare and selection. No predicate, interpretation, registry, rights, authority, frozen digest, or fallback change.

Focused regression: [v3PreparedCastBinding.test.mjs](../../../backend/test/v3PreparedCastBinding.test.mjs). Tests verify genuine released unit's local-malefic negative and positive on both unprepared and exact prepared paths, swapped contexts in both directions and parity of public/identified paths. Synthetic second test covers cross-interpreter handle, clone/injected/malformed contexts, cast/chart/calculation identity replacement, repeated handle, missing handle and uncertain calendar. This semantics-preserving guard fixes a reproducible false positive and false negative under handle misuse; it does not claim Tết coverage gain or rewrite existing authority decisions.

Verification executed on the patched isolated worktree with Node 22.24.0: `node --test --test-concurrency=1 backend/test/v3PreparedCastBinding.test.mjs`, exit 0, 2/2 PASS, 0 failures, 79.403 s overall. Real accepted-unit test 75.617 s; synthetic boundary test 3.979 ms. The two swapped contexts now both return not_evaluable with no served identities and EVALUATION_FAILED; correct and missing-preparation paths match exactly. No full suites, Docker, CI or official release verification run. Independent technical review remains required before any integration assertion.

## Independent-review remediation P15-RUNTIME-01 (MEDIUM)

The independent reviewer reproduced a same-reference nested-input mutation: a synthetic executor snapshots hour 10, then the original chart input hour changes to 12 and the old handle continued to yield released/COMPLETE while the fresh path returned no_applicable/COMPLETE. Reference checks alone were insufficient. The remediation validates bounded plain-data graphs then deep-freezes the facts/provenance after successful preparation, rejecting unbound contexts rather than guessing. The test now asserts a real chart hour mutation is prevented, a shallow-frozen chart root still freezes nested children, mutable wrapper replacement requires fresh preparation, correct no-preparation parity is retained after fresh preparation, failed preparation leaves caller facts unfrozen, and a malformed accessor graph is rejected without invocation or freezing. The original 2/2 receipt above remains the pre-review evidence; the applicable delta verification is reported below.

Remediation delta receipt: same Node 22.24.0 targeted command, 5/5 PASS, 0 failures, 63.928 s overall; genuine runtime/real fixtures test 59.128 s, four boundary tests 19.023 / 7.777 / 1.563 / 2.489 ms. No extra chart search or cohort replay. All current prepared-cast callers inspected (chartReadings, releasedSynthesis, five evaluation scripts): no in-place chart mutation between prepare and evaluation found. Separate reviewer lightweight synthetic rerun reported 4/4 PASS; no new finding on the delta. Measures only this scoped implementation, not official QA/editorial or actual coverage gain.

Combined candidate caller verification: targeted existing `v3Wave75ReleaseIntegrity.integration.test.mjs` test “releasedChartReadings calls prepareCast once per chart and forwards preparedChart to all interpretCast calls” **1/1 PASS**, 74.926s total, log SHA-256 `1dcfd9b02a0dc7a628799100514d2f2add2b3baa620f01d6ac65d06a1a246330`. Independent engineering review P15-RUNTIME-01 medium found nested mutation stale prepared context; remediation deep-freezes bounded plain facts only for successful internal preparation, re-reviewed 4/4 lightweight controls PASS, author final actual 5/5 PASS. No official editorial/QA receipt.
