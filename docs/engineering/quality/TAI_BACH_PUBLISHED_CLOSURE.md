# Published Tài Bạch source closure

Engineering verification, 2026-11-09; based on `5a3008de`. No source, interpretation, editorial approval or release state changes.

The lazy public executor previously deferred `loadP2TaiBach`, but its first Tài Bạch request still compiled the unrelated full private legacy corpus. The unchanged private loader took 12,528 ms in the comparison run. `loadPublishedP2TaiBach` took 338 ms, retaining all ten units from the three pinned families.

The published loader validates all eight existing source-file hashes, including the **whole** P1 relations file (`e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362`). It uses the same compiler, preparation, integration and cross-wave evaluation functions. It accepts this bounded family only when no relation contains any of its unit IDs, recursively including keys, absence guards and external identity references. New peer dependencies require an explicitly reviewed closure change.

The four touching cell disputes (`CSI-D-033`, `034`, `035`, `037`) remain complete. They have scalar disclosure fields, cell anchors and source locators, with no unit references or executable dependencies. Preparation copies them into the result; batch evaluation uses prepared `relations` for peer resolution and merely discloses `disputes` (see `p2Preparation.js` and `applicability.js`). Unknown dispute structures fail closed. Other cells in these disclosures are retained, including their summaries and all locators.

`loadP2TaiBach` remains the full private corpus API. Tests compare every prepared object, inventory entry and source object, then compare complete applicability rows against that full registry over **35 distinct pinned ENGINE_CAST inputs**. These exercise APPLIES, APPLIES_UNDER_CONVENTION, DOES_NOT_APPLY, EXCLUDED and UNRESOLVED; missing chart context is rejected. No claim of a new CONTESTED natal witness is made.

## Executed validation

Node v22.23.4, local Linux:

- `node --test backend/test/v3PublishedTaiBachClosure.test.mjs backend/test/v3LazyTaiBach.test.mjs`: **6/6 PASS**, 39.485 s. Covers real witnesses, full disputes, family failure isolation and sticky failure state after source restoration.
- `node --test --test-concurrency=1 backend/test/v3PublishedTaiBachClosure.test.mjs backend/test/taiBachRegistration.test.mjs backend/test/sourcePalaceTaiTuViPha.test.mjs`: **8/8 PASS**, 35.172 s. Includes missing and changed bytes for all eight sources, scope substitutions/duplicates, incoming/outgoing peers, nested absence guards/resolvesTo, future reference fields and dispute dependency mutations.
- Real local `/api/released-interpretations/v3`: helper startup **21,036 ms < 30,000 ms**, then first Tài Bạch request **451 ms < 8,000 ms**, HTTP 200, one released interpretation, 44 authorized releases. Uses a pinned positive natal input, the committed artifact and actual runtime. Response passes private-field checks. The helper prepares its existing non-Tài pilot before ready; no Tài warmup occurs.
- `git diff --check`: PASS.

Timing logs: `/tmp/phutinh-tai-closure-loader-comparison.log`, `/tmp/phutinh-tai-closure-http.log`; test logs: `/tmp/phutinh-tai-closure-targeted.log`, `/tmp/phutinh-tai-closure-final.log`. These are local execution receipts, not shared source evidence.

## Limits and integration

A completely cold HTTP executor, before the frontend helper's initial pilot preparation, still exceeded eight seconds (`/tmp/phutinh-tai-closure-http-cold-executor-timeout.log`). This change removes the extra Tài Bạch corpus cost after helper readiness; it does not fix every registry's cold initialization. The 8-second request and 30-second helper deadlines are unchanged.

The first equivalence-test draft compared differently ordered registry rows and failed; the final test compares complete rows by canonical unit identity. No applicability data was normalized or omitted.

Full-suite, hosted CI, frontend acceptance, release-builder and independent-review outcomes are not claimed here. The parent integration must register/classify the new test, run affected frontend acceptance and perform independent code/security review before push. Existing frozen evidence, release artifacts and ledger bytes are unchanged. Docker remains deferred.

## Parent integration receipt

At the bounded loader plus current assertion changes, the five previously failing
frontend HTTP files passed **93/93 tests, zero skipped** in two exact-file runs:
ChartReadings.http (80), M2VuKhucPresentation (5), P2ThienTuongPresentation (2)
in 118.93 s, then RealV3PublicPresentation (2) and B19D19Preparation.http (4)
in 43.95 s. Logs: `/tmp/phutinh-tai-bounded-five.log` and
`/tmp/phutinh-tai-bounded-two.log`. The first command's two misspelled filename
filters matched only three files; the remaining exact two paths were then run.
This is targeted evidence, not a full frontend-suite result.

The updated UI assertions require the actual distinct calendar-uncertainty copy
and continue rejecting transport-error copy and interpretation leakage. The
literal artifact witness test retains equality against every authorized released
identity and records all 17 withheld identities (62 total, 45 released).
The M2 fixture generator replay preserved all four observations and every other
field; only the executor source fingerprint changed. Both new backend tests are
registered and classified once. Independent code/security review found no
confirmed issues; the reviewer independently ran two closure/mutation cases and
inspected the heavy parity/HTTP receipts. A second independent review checked
all six integration/test changes and independently passed classification.

The subsequent merge retains the paired Lưu Hà metadata transport from #507;
this performance change adds no table-dependent interpretation or identity guard.
Full integrated acceptance remains pending. No deadline, release state, privacy
filter or engine formula was weakened.

Post-merge M2 fixture/source/publication regressions plus classification: **4/4 PASS**, zero skipped, 33.99 s (`/tmp/phutinh-tai-bounded-integration-backend.log`).
