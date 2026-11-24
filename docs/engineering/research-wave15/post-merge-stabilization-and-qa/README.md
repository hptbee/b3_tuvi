# Wave 15 — Post-Merge Stabilization, Security & Adversarial QA (Workstream E)

> [!IMPORTANT]
> **Governance & Isolation Lock:** Every private module verified by this workstream remains strictly `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `publicExposure: false`, and `winnerProfileId: null`. Zero `D-2`, `D-4`, `D-5`, or `D-7` holds are activated; zero numeric fortune scores, polarity netting, or certain medical/mortality/fertility/dated-event predictions are permitted.

## Scope & Owned Deliverables

Workstream E closes uncovered post-merge security, boundary, and stabilization risks on merged `origin/main` (`9c8bb9b1`, incorporating Wave 14 PRs `#915`–`#924`) while remaining strictly isolated from `backend/src/**` and `backend/private/**` so sibling Wave 15 workstreams (B and D) merge cleanly without conflict:

- [anti3Wave15SecurityAdversarialQa.test.mjs](../../../../backend/test/anti3Wave15SecurityAdversarialQa.test.mjs) — dedicated Wave 15 adversarial & security regression suite covering all 9 prioritized risk categories plus summary determinism parity.
- [build-and-verify.mjs](./build-and-verify.mjs) — deterministic generator and `--check` byte-parity verifier.
- [wave15-stabilization-summary.v1.json](./wave15-stabilization-summary.v1.json) — deterministic verification summary omitting volatile upstream V3 candidate counts/hashes and computing every aggregate `passed` boolean as the exact logical `&&` of all its sub-booleans.
- [README.md](./README.md) — engineering documentation, reused fixture inventory, risk matrix, and verification runbook.

## Reused Golden-Chart Fixture Inventory (Zero Redundant Corpus Generation)

All Wave 15 checks reuse committed fixtures without generating any duplicate chart corpus:

1. [goldenChartCorpus.js](../../../../backend/private/integrationHub/goldenChartCorpus.js) — 10-dimension golden chart corpus (`GC-D01..GC-D10`, including `GC-D01-MENH-BRANCH-03`, `GC-D01-MENH-BRANCH-10`, and `GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3`).
2. [m6m7ConsistencyAuditor.js](../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js) — `DEFAULT_WAVE12_AUDIT_COHORT` (`W12-C01..W12-C07` covering same-palace and cross-palace countervailing pairs, Mệnh=Thân co-location, Phúc–Tài–Quan triad, `1984` UTC-sensitive window, `1990` leap-month days `1..14`, and `2026-02-16` pre-Tết boundary).
3. [p3FormationPilotReadiness.js](../../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) — `PILOT_WITNESS_SPECS` (`FD-P3-28` positive/negative structural witnesses).
4. Committed classical witness bindings (`CW-07` Canh co-located carrier witness and `CW-80` Mậu co-located carrier witness) alongside [Wave 14 four-layer hardening](../../research-wave14/four-layer-golden-hardening/README.md).

## Nine-Category Security & Adversarial Risk Coverage

| # | Risk Category | New Gaps Closed Beyond Wave 5 / Wave 14 Suites | Compatibility & Determinism Invariant |
| --- | --- | --- | --- |
| 1 | **Authority spoofing** | Cross-module capability swaps (`createInertSpecProbeToken` vs `createInertSimulationToken` vs `createSimulatedAdoption`), `Object.create` delegation over real owner capabilities, `__proto__` & `constructor.prototype` pollution, case-variant keys (`'mdc-d7/1#d7-ln1'`, `'QUANSHU-MING-W1-AI'`, `'runtime_engine'`), forged `sourceAuthentication: 'AUTHENTICATED'` & `rights: 'CLEARED'` on [v3Inputs.js](../../../../backend/src/knowledge/v3Release/v3Inputs.js) and private gates, and fake `v3Runtime` injecting `MDC-D2/1`, `MDC-D4/1`, `MDC-D5/1`, `MDC-D7/1#D7-LN1` into `m6EvidenceBridge` & `wholeChartPipeline`. | Unverified keys are stripped (`SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED`); `d2`, `d4`, `d5`, `d7` remain `NOT_ADOPTED`. |
| 2 | **Malformed source data** | Truncated/missing-stem rows, SHA-256 mismatch, duplicate-carrier stem row (`3` unique stars instead of `4` -> `DUPLICATE_CARRIER_IN_STEM_ROW`), unknown `starId`s across Tứ Hóa rows, palace stars, and AST leaves, `NaN`/`Infinity`/`-Infinity` numeric fields, and throwing getters / hostile Proxies (`trapCount === 0` on `types.isProxy`-guarded entrypoints) / deep & circular bombs across Layers 2–4. | Zero uncaught exceptions, zero prototype pollution, strict fail-closed envelopes. |
| 3 | **Calendar boundary ambiguity** | `2117-02-01` (year `BOUNDARY_UNCERTAIN`), `1967-07-07` (month `BOUNDARY_UNCERTAIN`), `1990` leap-month days `1–14` (`1990-06-25`, `1990-07-06`) vs `15–30` (`1990-07-07`, `1990-07-10`), late-Tí (`'23:30'` / `23.5` rejected vs `hour: 23` `keepSolarDate`), pre-Tết vs Tết (`2026-02-16` vs `2026-02-17`), `1984` UTC+7 vs UTC+8 (`69` divergent days + timezone override refusal), and missing birth hour (`HOUR_UNKNOWN` / `BIRTH_HOUR_DAY_NIGHT_UNKNOWN`). | Asserts `NOT_EVALUABLE_CALENDAR` / `not_evaluable` on `m6EvidenceBridge` & public V3 HTTP, and `WITHHELD` + `interpretationAllowed === false` + `datedEventProblems === 0` across `temporalPilot`, `wholeChartPipeline`, `wave12FormationsExt`, and `crossSchoolTuHoaMatrixExt` so assertions pass both before and after Wave 15 PRs B & D merge. |
| 4 | **Impossible formation predicates** | Corrupted `(tuviRing, phuRing)` orbit topography (`CHART_ORBIT_TOPOGRAPHY_INCONSISTENT` / `CORRUPTED_MAJOR_RING_TOPOLOGY`), duplicate `functionId`, `0` and `>=2` `isThan: true`, `menhPalaceId`/`thanPalaceId` mismatch, `0/518,400` unreachable predicate audit (`10` proofs + `8` zero-count histograms + `9` undecided conflict groups), and `NOT_APPLICABLE` Thành–Phá–Biến mutual exclusion (`KHONG_THANH_CACH`, `INTACT`, `NOT_NEEDED`, `NONE`). | Deterministic structural invariants independent of V3 candidate counts. |
| 5 | **Cross-school carrier conflicts** | Co-located competing carriers across all `5` disputed stems (`Tân`, `Nhâm`, `Mậu`, `Quý` with all competing carriers co-located in `1` palace so `palaceDivergesAcrossProfiles === false`, plus `Canh` `CW-07` with `2`-of-`3` competing carriers `thai_am` + `thien_dong` co-located at Tí so `coLocatedDifferentCarrierPairs.length === 1` while `carrierDivergesAcrossProfiles === true`), preserving `DISPUTED_PROFILE_DEPENDENT` & `winnerProfileId === null`, recomputed-hash pinned profile tamper rejection (`B3_PINNED_PROFILE_TAMPERED` across `quanshu-ming-w1-ai`, `t1-tan-bien-8-23`, `RUNTIME_ENGINE`), and incomplete profile subset rejection (`INCOMPLETE_CROSS_SCHOOL_PROFILE_SET` / `MISSING_PINNED_D3_PROFILE`). | Preserves `AI_NO_DECISION` and `winnerProfileId === null` across all profiles. |
| 6 | **Missing chart fields** | Individual stripping of `palaces`, `lunar`, `input`, `stars`, `functionId`, `branchId`, `menhPalaceId`, and `thanPalaceId` across private Layers 2–4 entrypoints. | Zero uncaught throws; structural/stem/anchor evaluators fail closed while synthetic geometry without `input` flags `HOUR_UNKNOWN` and withholds `WF12-03`. |
| 7 | **Private-to-public disclosure** | Static import-graph & symbol scan across `backend/src/**` (explicitly covering Wave 14 PR `#920` [v3Inputs.js](../../../../backend/src/knowledge/v3Release/v3Inputs.js) & [supportingPendingEval.js](../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js)), `backend/server.js`, `frontend/src/**`, and `deploy/backend.Dockerfile`, plus `20`–`21` live `createApp()` HTTP probes (`21` on current `main`, dynamically selecting an occupied unreleased `(starId, palaceId)` cell and any held general star) verifying `404` on unexposed routes, `200` on all valid public probes, `cache-control: no-store`, zero private schema/key leaks, zero `WITHHELD` leaks, and zero general-star prose substitution (`OD-UX-01`). | Zero private runtime coupling or HTTP leakage. |
| 8 | **Digest & snapshot correctness** | `2×` byte-identical replay across Layers 1–4 with interleaved hostile calls, live verification of [verify-anti1-patch.mjs](../../research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs) on merged `9c8bb9b1`, and `auditM6M7CohortConsistency()` verification (`privateGapCount === 0`, `totalInvariantViolations === 0`, and honest `anti1SharedRuntimeGapCount` in `{0, 2}`). | Stays deterministic both before and after Anti 1 merges the `#921` shared-synthesis patch. |
| 9 | **Countervailing evidence loss** | Full 12-palace `tamPhuongTuChinhCountervailingByPalace` and `chartWideCountervailingPairs` across `DEFAULT_WAVE12_AUDIT_COHORT` plus `GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3` break+rescue co-preservation (`netting === false`, `winner === null`, `bothSidesKept === true`, `numericScore === null`, `0` dropped adverse units, `0` certain medical/mortality/fertility/dated-event predictions). | Preserves every adverse and countervailing unit without netting or scoring. |

## Verification Commands

Run from repository root:

```bash
node --test \
  backend/test/anti3Wave15SecurityAdversarialQa.test.mjs \
  backend/test/anti3Wave14FourLayerAdversarial.test.mjs \
  backend/test/anti3Wave5SecurityAdversarialQa.test.mjs \
  backend/test/m6m7Wave12Consistency.test.mjs \
  backend/test/m6m7Wave14Remediation.test.mjs

node docs/engineering/research-wave15/post-merge-stabilization-and-qa/build-and-verify.mjs --check
npm run docs:links
```
