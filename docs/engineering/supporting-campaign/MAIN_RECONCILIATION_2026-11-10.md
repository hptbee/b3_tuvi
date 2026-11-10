# Supporting campaign: merged-main reconciliation

Status: engineering verification in progress. This is not editorial approval, source authentication, rights clearance, publication authority or deployment evidence.

## Inputs and preserved authority

- Supporting integration: `55cd70786942a04ac0ed3e02da26ccdc98d32fca` (internal PR #517).
- Incoming merged main: `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d` (PR #438).
- Reconciliation merge: `0f0b8029`; subsequent focused compatibility, bounded-loader and selection fixes are in the same topic branch.
- Runtime accepted authority remains main's `57eee2073cd44fc8c19cfb8aad15f92f2804af3f`. Unmerged #506 is excluded.
- The combined derived packet contains **135 records: 106 RELEASED /29 WITHHELD**. All 127 complete incoming-main records and all eight supporting records are preserved; all 135 AI-ledger rows retain their source-branch bytes/values. No new review decision is created.
- The 34 merged internal supporting PRs remain preserved in feature history. The supplementary frozen manifest is the union of both branches: **1,934 entries**, with identical digests for every shared path. Historical source/report bytes are preserved.

## Supporting scope

General supporting knowledge remains **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**, across 79 identities. The eight contextual units are canonical, technically compiled and **WITHHELD**, with **zero contextual releases**:

- Giải Thần at Điền Trạch and Tài Bạch.
- Thiên Không–Đào Hoa at Mệnh.
- Thái Tuế–Hoa Cái and female Tướng Quân at Mệnh.
- Male/female Lưu Hà and Lưu Hà–Phá Toái at Mệnh, under the exact source-bound Tân Biên table prerequisite.

The census retains nine original private source proposals and 11 precise source-located cells. Heading discovery is a bounded edition search: 54 individual heading cells, 27 group-only cells and 867 bounded absences among 948 potential cells. Group passages do not authorize individual meanings. Placement evidence remains 68 finite comparisons plus 11 written-formula categories; this is not 79 independently verified complete natal charts.

## Integration corrections

1. Preserve major palace-family wave 5 and the separate `SUPPORTING_T1` source family. Keep unit, canonical-record and definition-pin indexes aligned.
2. Preserve historical registration proofs at their immutable original commits, while separately checking the exact accepted incoming-main inventory and all eight current supporting digest-bound handoffs. Legitimate later main revisions must not fail a historical assertion about unchanged contemporary content.
3. Prepare the fixed published palace/Quan Lộc families through existing compilers/evaluators without preparing unrelated private legacy handles. All 55 palace definitions, 26 whole palace disputes, seven Quan Lộc definitions/r2 replacements and complete required peer relationships remain intact. Missing/tampered source and foreign peer dependencies fail closed. Full private loader APIs remain available.
4. Reuse the existing single-selection public hook when a supporting selection is absent from the main-only chart batch. Main-star uncertainty does not imply supporting-star uncertainty. General knowledge remains collapsed and optional. Canonical WITHHELD content remains unavailable.
5. Carry the server calendar into the actual selected-star resource while preserving the grid's chart interaction identity. A genuinely uncertain natal date disables the supporting fallback and clears stale content.

## Independent engineering review

Two isolated read-only reviewers examined the defined runtime/source-loader and UI/history scopes. Initial attempts hit a service limit and were incomplete; retried reviews completed. These are engineering reviews, not eligible editorial decisions.

- **Runtime R001, HIGH:** manual reconciliation declared `quanLoc` without initializing it, disabling all batch-1 candidates. Existing Thất Sát r2 executor regression reproduced the failure (null result, 1/1 FAIL). Fixed by bounded lazy initialization with cached-null failure. Independent reinspection found no remaining confirmed HIGH/MEDIUM issue in that scope.
- **UI R001, MEDIUM:** raw-component tests retained calendar, but actual `TuViChart` passed only the mapped geometry. New actual-inspector regression reproduced the missing uncertain state (one failure, one pass; other tests filtered out). Fixed by a memoized selected-resource wrapper carrying the existing calendar. Independent re-review verified invalidation, cancellation, unchanged grid identity and no new persistence/state manager; no new findings.
- Parent self-review also corrected palace initialization accidentally placed in the per-selection callback. Its temporary-source lifetime regression failed before the fix and passes afterward.

Review limitations: reviewers did not certify source authenticity, editorial meaning, rights or deployment. They did not execute heavy HTTP/performance suites; parent verification is recorded separately. Lightweight reviewer identity probes confirmed 135 unique units, exact unit-to-record token/index alignment and 135 definition-pin entries; the UI reviewer independently ran 29 tests and both immutable historical-registration helper probes.

## Executed verification

Node v22.23.4; local Linux, lock-equal dependencies. No hosted-CI, native Windows, Docker, deployment or browser-E2E PASS is claimed.

| Check | Observed result |
| --- | --- |
| Bounded palace/Quan Lộc parity, source mutations, initial palace lifetime, fixture classification and test pool | 9/9 PASS, 0 skipped |
| Quan Lộc public executor, source peer/release gates and both registry lifetime cases after R001 | 13/13 PASS, 0 skipped |
| Selected supporting fallback, client/privacy/hooks and actual HTTP/React on combined packet, before review corrections | 54/54 PASS, including 8 HTTP/React cases; 0 skipped |
| Actual inspector calendar propagation, supporting fallback and hook after UI R001 | 45/45 PASS, 0 skipped |
| M2 evidence regeneration | Four complete ENGINE_CAST observations unchanged; executor source fingerprint only refreshed |
| Supporting census regeneration | 79 identities, 52/37/15 general, eight compiled/canonical contextual units, zero contextual releases |
| Registration, historical/current digest parity, complete source scopes, producer identity/privacy, M2 and census regressions | 36/36 PASS, 0 skipped |
| V3 release builder and trusted-base ledger | PASS; trusted base `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d` |
| Research integrity | PASS; eight packet checks, zero problems, no policy changes, exact accepted main base |
| Supplementary freeze integrity | PASS; zero additions, changed existing entries, pin/blob mismatches or unauthorized overrides |
| Documentation links / frontend lint / production build | PASS / PASS / PASS |
| Final corrected-runtime HTTP/React, canonical WITHHELD and synthetic permission isolation | 8/8 PASS, 0 skipped; unchanged deadlines, documented shared fixture bootstrap |

Full-suite acceptance must be recorded before declaring final integration complete. Earlier interrupted or different-head full runs are not current PASS evidence.

## Fixture startup failure and correction

The first correction-head HTTP rerun **failed**: three canonical cases passed; five synthetic cases were skipped because the separate synthetic child missed its unchanged 30-second startup deadline. A CPU-profile diagnostic observed a fresh synthetic child ready after **31.68 seconds**, including about 16.15 seconds of canonical-runtime bootstrap and 10.43 seconds of executor construction. This diagnostic is not a passing latency test.

The UI cohort fixture now reuses its verified canonical process to start a **separate** synthetic loopback application via a fixed, explicit test-only IPC command guarded by `--supporting-selection-cohort`. Both interpreters retain their own capabilities, executors and URLs; canonical permissions are never mutated. Readiness waiters require the exact canonical/synthetic phase tag and remove listeners on completion/failure. The one process lifecycle closes both servers. Other default helper consumers retain their original behavior.

This amortizes existing module/bootstrap work only. Each phase keeps its 30-second readiness limit; per-test and eight-second client deadlines are unchanged. Existing M2 major preparation remains explicit, with no supporting-selection warmup. Independent implementation review found no confirmed issue. The final eight-case run passed in 37.92 seconds overall. It proves these fixture phases and HTTP/React behavior, **not** fresh synthetic-child readiness under 30 seconds, whole cold-production latency, genuine editorial approval or deployment.

## Full-acceptance follow-up: expanded managed Tài Bạch family

The first full attempt stopped without a completion result after two passed files. A second attempt also stopped without completion, recording 17 passed files, one failed file and 342 incomplete files. Neither attempt is full acceptance evidence; the 95-file frontend acceptance had not started. In this execution environment, ending a turn did not preserve the test processes; stale `RUNNING` rows must not be reported as active jobs.

The confirmed failure was `taiBachRegistration.test.mjs`: the old bounded adapter recognized ten units/eight source files/four disputes, while merged main already registered **24 units across eight families**, with **13 pinned source files and eight whole disputes**. The managed wave-4 family now includes 11 Tài Bạch, eight Thiên Di and five Nô Bộc units. Rejecting the additional disclosure kinds disabled the complete family.

The successor guard verifies the canonical anchors of every fixed unit, zero incoming/outgoing/nested peer references, and exact digests of all eight whole dispute records. It preserves `witness_wording_variant` and `reciprocal_contradiction` records as unchanged disclosure metadata; it does not create executable contradictions or permit arbitrary future kinds. The full private API, source bytes/pins, evaluator, release artifacts and decision/reviewer ledgers remain unchanged.

- Focused registration and closure suite: **7/7 PASS, zero skipped**; all 160 existing ENGINE_CAST witness expectations across 95 distinct casts, complete prepared-data and evaluator parity, identity/peer/dispute mutations, and all 13 source-byte pins.
- Lazy-family isolation, cached failure, repaired fresh-executor and unknown/exclusion controls: **3/3 PASS, zero skipped**.
- The first strengthened test run was 6/7 because a new assertion used a legacy-only blocker property. It was corrected to the actual wave-4 `provenance.blockers` path; the final serial rerun passed.
- Independent fresh code/security review of both changed files found no remaining HIGH/MEDIUM issues. It checked the final diff and parent test log; it did not independently rerun heavy tests.
- All four complete M2 fixture records remain unchanged; only the executor-comment fingerprint was refreshed to accurately describe the expanded managed family.

Correction-head HTTP/React passed **8/8, zero skipped**. Release builder, trusted-base ledger, supplementary freeze, fixture classification and documentation links passed again. Full backend/frontend acceptance remains to be assessed; no full-suite PASS follows from these focused results.

## Frontend full acceptance and current-main test corrections

At immutable `e011056ff584a0c549cd8e837a552d20fced137e`, the full frontend invocation completed all **95 files**: **92 passed /3 failed**, with **1,458 passed /2 failed /15 skipped tests**. This was a failed full run, not PASS. Its JSON report and terminal exit were captured locally.

The three affected files were corrected without production, source, approval, ledger or owner-record edits:

- `SupportingCampaign.http.integration.test.jsx`: its implicit ten-second setup hook expired before canonical startup. Setup now uses the same explicit bounded **35-second** window as neighboring canonical HTTP fixtures. Request/client, test-case and cleanup deadlines remain unchanged. This setup adjustment is not a public startup SLA.
- `RealV3PublicPresentation.integration.test.jsx` and its sole-use host: the four tested records are already genuinely released. The fixture now uses the actual canonical runtime instead of constructing synthetic approvals for all 135 records and repeating canonical packet derivation. Its existing **30-second** readiness bound and four real casts remain; the existing M2 major warmup is unchanged, with no supporting warmup. Tests compare exact current canonical public content/provenance and clear the prior selected source without suppressing another legitimate reading.
- Frontend and backend B19/D19 tests: main's genuine R15 correction re-released 04a. Old WITHHELD assertions were stale. Existing pinned Hợi/Canh positive, non-Canh/Dậu negative, unresolved-peer, uncertain-calendar and privacy controls now verify the exact current canonical public DTO. They confer no approval, rights clearance or new publication.

Independent read-only review of the entire five-file correction found no confirmed HIGH/MEDIUM issue. Scope ESLint, syntax and whitespace checks passed. Corrected frontend files passed **19/19 tests, zero skipped**; the matching backend B19 integration passed **3/3, zero skipped**. These focused results replace the failed/stale expectations but are not described as a second uninterrupted 95-file run. Original full-run results belong to `e011056f`; corrected working-tree bytes are committed separately.

An execution-environment restart interrupted backend acceptance after **49 completed PASS files**, four running and 307 pending, with no failures. The completed child exit results are preserved. The remaining 311 files require resumed validation; no full backend PASS is claimed. The local resume plan explicitly accounts for all 360 unique IDs and labels interrupted/resumed per-file evidence instead of fabricating an uninterrupted runner result.

## Resumed backend acceptance and producer-boundary correction

The resumed acceptance baseline is immutable `3922ed3f28c5f41f8a5f7b79c284c860a8e5668b`. Its local controller accounts for all 360 registered files: 49 completed passes from `e011056f`, with unchanged production/source/policy bytes, and 311 explicitly resumed files. At this checkpoint, 307 resumed files completed: **300 passed /7 failed**, while four long files were still running. This is neither a completed backend run nor a current-working-tree PASS.

The seven observed failures have separate dispositions:

| File | Cause and disposition |
| --- | --- |
| `contextualResolver.test.mjs` | Confirmed public import-boundary defect: the route imported a private V3 calculation helper that also imported natal-cast research preparation. The unchanged pure producer-identity functions now live under `engine/calculationIdentity.js`; private cast consumers retain compatible re-exports. The exact governed P2 closure explicitly includes only the existing calculation-dependency and supporting-context modules. The isolation guard, including its direct-evaluator-bypass mutation, passes **1/1**. |
| `p2CanonicalRegistration.integration.test.mjs` | Stale 127-record count after eight canonical WITHHELD additions. The test now checks the complete canonical identity set and uniqueness while retaining the four literal prepared digests and existing review/release assertions. Its affected case passes. |
| `b19d19Successor.test.mjs` | Same stale global count. Exact identity-set/uniqueness assertions replace it; all three historical review digests and the genuinely released R15 digest remain unchanged. Its affected case passes. Together, the two count cases pass **2/2**, not a full rerun of both files. |
| `backendHardening.test.mjs` | Stale literal import expectations for bounded published loaders, registered supporting P2 preparation and main's existing pure contract registry. The final guard keeps exact named imports, namespace restrictions and environment constraints; it passes **1/1**. An intermediate rerun failed on the second stale expectation before this correction. |
| `v3PublicGateway.test.mjs` | **FAIL — deployment-input blocker.** The container-admitted file set omits registered supporting source evidence, including Giải Thần `t1-section-3.47.txt`. Docker/deployment is deferred; no image rules or test expectations were changed. |
| `starRuntimePackaging.test.mjs` | **FAIL — same deployment-input blocker.** Image-only canonical derivation reports `V3_SOURCE_OR_DEFINITION_INVALID`. This remains an actual failed test. |
| `interpretationV3ChartPreview.test.mjs` | **FAIL — private-preview startup blocker.** Its fresh P5 worker missed the unchanged 30-second readiness deadline in the quiet serial phase. Independent diagnosis found no duplicated P2 preparation inside the evaluator or public-runtime import in that worker graph. No safe setup-only correction was established; P3/P4/P5 semantics, source packets and the deadline remain unchanged. |

The moved helper preserves the exact known-table validation, missing-identity behavior, proxy/accessor rejection and privacy boundary. Full producer-identity tests pass **7/7**, including actual ten-stem source-comparative casts, seven coincident placements, client-selector rejection and uncertain-calendar closure. All four complete M2 ENGINE_CAST fixture observations are unchanged; the generator refreshed only the executor implementation fingerprint.

Independent read-only engineering/security review of the final ten-file implementation/test scope found no confirmed HIGH/MEDIUM issue. The reviewer independently verified the LF UTF-8 implementation fingerprint and inspected the exact import guards; it did not run the heavy tests or perform editorial/source authentication. No source, approval, reviewer registration, ledger, owner record or public release artifact was changed. The current release builder, supplementary freeze and trusted-base ledger checks pass; the ledger base is `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d`.

The four long baseline files are `v3Publication.test.mjs`, `v3DomainServed.integration.test.mjs`, `v3WaveRelease.integration.test.mjs` and `domainContracts.integration.test.mjs`. Their pending results must be collected before replacing this checkpoint. Test-runner process state and per-file terminal results, rather than stale `RUNNING` rows, determine completion.

## Completed resumed backend results

The interrupted/resumed per-file run completed all 360 registered files: **351 PASS /9 FAIL**, across the documented `e011056f` and `3922ed3f` lineage. This is not a clean full-suite result. The domain-authority and domain-contract files passed. The wave release file passed 13 of 14 tests, including its real HTTP and full differential checks; its remaining failure was a stale 127-record count against 135 canonical records.

The publication lifecycle scratch fixture also failed because it omitted the six supporting registration inputs. Its corrected targeted test passes 1/1, including exact unrevised packet parity and missing-source fail-closed behavior. The wave artifact assertion now checks the exact canonical identity set and uniqueness while retaining release digest controls. Independent review of these final test-only changes was unavailable; they do not establish editorial approval. Packaging and private P5 startup failures remain open.

## Remaining gates

At merged feature head `5a84119f2873a421a566b117e34be8b9669dd577`, a focused rerun of the previously failing private P5 HTTP case passed **1/1, zero skipped**, in 27.48 seconds on Node v22.23.4. The earlier 30-second startup failure remains a real result. This rerun indicates timing sensitivity; it does not establish a root-cause fix, reliable cold-start performance or a current-head full-suite PASS. Docker and deployment remain owner-deferred; the two earlier packaging failures remain recorded above.

An independent read-only follow-up review of merged test correction `79cb1327` found no confirmed HIGH/MEDIUM issue. It checked the complete scratch source closure and missing-source control, the preserved rejection/revision and released-digest assertions, and the exact canonical identity/uniqueness guard. The reviewer did not rerun tests or authenticate source or editorial authority. The generated census check at `5a84119f` confirms 79 identities, 52 canonical general records (37 released, 15 withheld), 27 unregistered identities and eight withheld contextual units; it does not claim runtime authorization or HTTP/React execution.

The registered editorial workflow is unavailable in this session: `REVIEW_NOT_PERFORMED`. Exact-current private review bundles remain handoffs, not approvals. Thiếu Âm/Tướng Quân general-source reproduction, malformed general Tướng Quân Han/motivation, whole-chapter Khốc/Hư Tật Ách, Tuế Phá punctuation and Đẩu Quân's undefined bright-star set remain explicit blockers. Source-dependent Lưu/Pha formation wording does not resolve owner D-2. Keep final PR #464 draft while final acceptance/reconciliation is incomplete; do not activate unmerged main proposals or infer a release from a merge.
