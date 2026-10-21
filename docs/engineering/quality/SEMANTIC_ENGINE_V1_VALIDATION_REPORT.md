# Tu Vi Semantic Engine V1 — independent validation and regression

## Baseline and integration

Baseline `0161af342d5b2fb962c12c8a491dc8f5f2afa80c` was latest `origin/main` at start and after the final fetch on 2026-10-21. Worktree `D:/Project/b3_tuvi-integ`, branch `codex/semantic-engine-v1-validation`. The [plan](SEMANTIC_ENGINE_V1_VALIDATION_PLAN.md) followed B3 implement/problem-solving, unit-first verification, independent cross-review, correction and revalidation. No production semantics, research decisions, approval policy or supported date range changed.

[Run evidence](semantic-engine-v1-validation/run-evidence.json) records actual integration for PRs #128–#145. #128–#138 and #140–#144 have merge commits in main. #139's head `9b0d7e2a995416e3015aa542a4127416b1a2c33b` entered main through `5003106` and #141; the original stacked merge `ecc0c03` itself is not an ancestor. Its framework and test are byte-identical to that merge's files. The previous missing-framework integration finding is closed.

[PR #145](https://github.com/hptbee/b3_tuvi/pull/145) is merged into `claude/land-contradiction-framework`, at `536be447fea0c012b61f33df91bd7fbe2112fc6e`, which is not an ancestor of this main baseline. A separate detached checkout of that exact snapshot passed its full backend CI, its ten contract tests, and our explicit 26-boundary compatibility CLI. This verifies the accessible branch snapshot, not a combined-main integration or execution of this entire new V1 suite on #145. No Claude-owned code was copied into this branch.

## Ownership and implementation

Two subagents completed distinct file allocations and independently reviewed each other's work:

- Domain agent: reusable `semanticScenarioV1.mjs`, scenario test and [domain evidence](semantic-engine-v1-validation/domain-evidence.json). It verified packet counts/examples using independently stated literal selection rules.
- Reliability agent: `semanticReliabilityV1.test.mjs`, five additional mutation definitions and [reliability evidence](semantic-engine-v1-validation/reliability-evidence.json). It checked structural fail-closed, bounded-work and capability properties.
- Parent: calendar fixtures/test, registration and classification, mutation CLI wiring, exact #145 compatibility checkout, full regression, provenance checks, final review and explicit [Claude handoff](semantic-engine-v1-validation/CLAUDE_HANDOFF.md).

Three new unit scripts are registered and classified exactly once in [TEST_FIXTURES](../TEST_FIXTURES.md). The compatibility CLI is intentionally under `backend/scripts`, not a baseline test silently skipped for a missing capability. Production `backend/src` and `docs/knowledge` have an empty diff. Existing placement, formation, brightness profile, conjunction/exclusion, contradiction and public projection tests are reused; no duplicate speculative domain implementation was added.

## New independent calendar evidence

[Calendar provenance](semantic-engine-v1-validation/calendar-provenance.json) retains literal instants, civil dates, interval lengths, sources and limitations. Six manually transcribed new moons from Fred Espenak's [2025](https://www.astropixels.com/almanac/almanac21/almanac2025gmt.html) and [2030](https://www.astropixels.com/almanac/almanac21/almanac2030gmt.html) almanacs add 16 UTC+7 first/second/preceding-day expectations, including 29/30-day intervals. At `2030-02-02T16:07Z`, the new moon belongs to 2 February at +7 and 3 February at +8; the Vietnamese engine returns lunar day 2 on the latter civil date. UTC+8 is a disagreement comparator, not substituted Vietnamese evidence.

Two exact Vietnamese dates are separately corroborated by contemporary government reporting: [28 January 2025 is 29 Tết, the final Giáp Thìn day](https://baochinhphu.vn/ngay-29-tet-gia-ca-thi-truong-tang-nhe-bao-dam-nguon-cung-xuyen-tet-at-ty-102250128174213859.htm), and [29 January is mùng 1 Tết Ất Tỵ](https://baochinhphu.vn/nhieu-sieu-thi-cua-hang-tien-loi-mo-cua-xuyen-tet-102250129131152255.htm). The test expects `[29,12,2024]` and `[1,1,2025]` respectively.

Published instants and dated events are `INDEPENDENT_SOURCE_ORACLE`; fixed-offset civil-day derivation is `RULE_DERIVED_ORACLE`. Confidence is high for these selected modern rows. These are not an official conversion table, expert chart goldens, a historical timezone decision, independent leap labels or universal calendar proof. Existing 24 instants/70 derived checks become 30/86; eight earlier HKO cells remain separately classified UTC+8 comparisons. No supported-range change follows from these cases.

## Seven-claim scenario verification

The reusable format has 69 explicit records: 61 executable packet readings, seven unselected owner decisions and one unresolved source condition. Its four states are `CURRENT_APPROVED_BEHAVIOR`, `EXPERIMENTAL_READING`, `REQUIRES_OWNER_DECISION` and `UNRESOLVED_SOURCE`. “Current approved” names the existing implementation baseline; it does not grant source or publication approval. Seven current readings and 54 experimental readings remain test-only, with `productionActivated: false`.

All 61 independently calculated counts agree with the two existing decision packets. All 311 packet positive/negative inputs and ten optional-note counts agree. Evidence includes each reading's current/alternative count, gained/lost membership, sex split and exact first witnesses. Inputs were independently checked as valid during cross-review. The cohort contains 1,152 actual charts, and all 16,128 current claim decisions still match the independent literal contracts: **647 charts eligible, 770 claim hits, 14 withheld claims, zero public releases**.

Useful boundaries include:

- #1: host/related/flank scope and four/six-star exclusions, with separate Sát hypothesis; source authority remains undecided.
- #2: four/six/sky/seven aliases, cohost exclusions, sole-major and related-zone alternatives; no cohost rule is silently approved.
- #7: Mão current rule, host/related exclusions and explicit Giáp/Kình exception candidate; source brightness remains unbound.
- #9: Cơ or Cơ/Đồng exclusion versus an optional Cơ note, preserving separate selection and note outcomes.
- #12: optional versus mandatory exclusions and host/related scope.
- #13: combined male-perspective plus host-six exclusion gives **30**, versus 96 current; changing only the owner sex on a real positive input makes the combined alternative false.
- #14: combined P-T plus male-perspective gives **29**, versus 114 current; alternative Liêm/Vũ exclusions retain explicit assumptions and do not execute source-brightness semantics.

These are `RULE_DERIVED_ORACLE` selection mathematics relative to observed engine placements. They independently verify packet arithmetic, not the historical/source correctness of those placements or the preferred reading. Unsupported operands and owner/source-unresolved records return `UNRESOLVED`.

## Reliability and mutation

The new reliability script verifies 24 whole-tree ambiguity barriers across AND/OR and operand order; four reserved metadata keys cannot activate undeclared grammar. Exact 64/65-node, 8/9-depth and 8/9-child limits are tested. Four forged fact handles remain indeterminate, and accessors are never invoked. A deterministic seed `0x51a7c0de` generates 64 Boolean trees across eight membership masks: 512 Boolean cases and 1,536 original/repeated/double-negated evaluations. The independent Boolean oracle does not use production evaluator outputs. All synthetic evaluations remain withheld.

The focused run took approximately 63 ms on this Windows/Node v22.23.2 environment. This is bounded-work execution evidence, with no speed threshold, benchmark comparison or performance-regression claim.

Run `npm run test:mutation:semantic-v1` from `backend`. The [full selected sample](semantic-engine-v1-validation/mutation.json) generated **24: killed 24, survived 0, invalid 0, incomplete 0**, retaining nineteen previous definitions and adding five meaningful barrier/capability/bounds/accessor mutations. The separate new-five experiment also killed all five. Unmutated detectors, exact unique anchors, syntax checks, loader markers, finite child timeouts and assertion failures are recorded. All 24 source/detector hashes and the five-entry artifact hashes match delivered files. Mutation tooling writes no production source. This selected sample does not measure full-engine mutation coverage or semantic truth.

## Review, corrections and known defects

Cross-review found a confirmed test-fixture defect: unknown star IDs in an exclusion/note could resolve rather than remain unresolved. The agent added a closed major-star operand set and rejected empty, malformed and sparse arrays. Nine malformed-operand and four current-state relabelling boundaries now pass. No packet count changed. Both agents rechecked the corrected files; parent re-ran the final focused test, reviewed source independence, calendar provenance, registrations, mutation evidence and scope. No remaining blocker was found in the delivered validation changes.

The prior **V2-Q01 pilot metadata defect remains FAIL**, independently reproduced on this baseline: six truthy nonarray relation values throw and six falsy nonarray values are accepted. [Exact cases](semantic-engine-v1-validation/pilot-metadata-findings.json) are retained; `node backend/scripts/verificationV2Diagnostics.mjs` exits 1. Medium severity/high engineering confidence, internal validator scope; public exploitability is not established. #145's opt-in `interpretationClaims` path rejects 26 malformed/self/dangling boundaries, but does not repair the legacy pilot loop. Its inactive contract is a design artifact, not an activated evaluator grammar.

A low-severity documentation discrepancy is handed off: #145's PR body says class counts 6/5/8 for eighteen candidates; its actual machine list is 6/4/8. This is not a semantic contradiction finding. No new production semantic defect was confirmed; unresolved source questions remain owner decisions.

## Regression evidence and before/after

Observed local results, all recorded separately from hosted CI:

- Backend `npm run test:ci`: PASS; unit/integration runner includes security, privacy, public API withholding and formation/interpretation checks. Coverage floor holds at **95.39% lines / 91.50% branches** (previous V2: 95.39% / 91.49%). Coverage is execution evidence, not domain accuracy.
- Frontend `npm run test:ci`: PASS, 17 files/413 tests; lint and build PASS. No browser E2E was added or run because the changes have no browser-specific risk.
- Exact #145 snapshot full backend CI: PASS, **95.39% lines / 91.40% branches**; separate contract test 10/10 and compatibility CLI PASS. Coverage differs because this is a different snapshot and suite.
- Research regression: 85 total, 84 pass, zero fail, one existing Windows symlink skip. The skipped behavior remains unverified.
- Full-SHA base-anchored research integrity: 2,169 frozen files, 187 records, 182 comparisons, zero problems/policy changes. Freeze check: zero would-add/changed-existing files.
- Fixture inventory, docs link tests/check and diff whitespace: PASS; documentation checks repeated after final reports. Desired pilot relation diagnostic remains explicitly FAIL.

Compared with V2, selected packet validation expands from sixteen alternative filters to all 61 specified packet readings; the reusable format also represents eight unresolved records. Calendar evidence adds six instants, sixteen adjacent-day expectations and two published Vietnamese dates. Selected mutants grow 19→24, with five new detections. The public/current cohort metrics remain exactly unchanged.

## Delivery, gaps and next steps

See the [delivery note](semantic-engine-v1-validation/DELIVERY.md) for commits, Draft PR and observed hosted status. No merge or deploy is performed. The repository [handoff](semantic-engine-v1-validation/CLAUDE_HANDOFF.md) is explicit; automatic receipt by Claude is not assumed.

Next: owner repairs the legacy pilot relation shape check; integrate #145 through an explicit main-targeted change if intended and run its compatibility CLI there; correct its PR-body count; adjudicate the seven precise source/owner choices and only then migrate approved scenarios into versioned runtime assertions. Remaining gaps include expert chart goldens, historical calendar truth and leap labels, unsupported semantic families, complete source-profile approval and exhaustive mutation/property coverage. Overall delivered validation changes pass their review and ordinary regression checks; source approval and the known pilot contract do not receive a PASS.
