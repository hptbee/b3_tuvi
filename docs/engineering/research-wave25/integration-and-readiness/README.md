# Anti 3 Wave 25 Cohort 4 (`[Anti3][Integration]`) — Integration Hardening, Cache Lifecycle, 7-Chart Benchmark & Readiness Handoffs

> **Governance & Epistemic Locks (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `definiteFutureEventPredictionsAllowed: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`.
> Domain contracts `D-2`, `D-3` (non-natal and hub formation gates), `D-4`, `D-5`, and `D-7` remain strictly unactivated (`false`).

---

## 1. Deliverables & Pinned Wave 25 Cohort Lineage

| Deliverable / Artifact | Purpose | Path |
| :--- | :--- | :--- |
| **Integration Hub Fixes** | `ALLOWED_BRIDGE_OPTION_KEYS` + malformed `releasedSynthesis` fail-closed in `m6EvidenceBridge.js`; single-pass synthesis axes reuse when both diagnostic & axes flags are enabled in `wholeChartPipeline.js`; Wave 25 + 93 Wave 24 barrel exports in `index.js` | [`index.js`](../../../../backend/private/integrationHub/index.js), [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js), [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js) |
| **Deterministic Builder & Verifier** | Recomputes F/G/H checks, 7-chart benchmark, hostile probes, HTTP isolation, and `--check` parity | [`build-and-verify.mjs`](./build-and-verify.mjs) |
| **Canonical Machine Artifact** | Wave 25 Cohort 4 verification & benchmark snapshot (`LF`-only, `<4500L`) | [`wave25-integration-and-readiness.v1.json`](./wave25-integration-and-readiness.v1.json) |
| **Automated Test Suite** | Sequential `node --test` coverage for Workstreams F, G, and H | [`anti3Wave25IntegrationCacheAndReadiness.test.mjs`](../../../../backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs) |
| **Anti 1 Test Registration Handoff** | Mandatory old/new private suites, fixture classes, and exact runner commands for `TEST_FIXTURES.md` / `runTests.mjs` | [`ANTI1_TEST_REGISTRATION_HANDOFF.md`](./ANTI1_TEST_REGISTRATION_HANDOFF.md) |
| **Advanced Engine Readiness Matrix** | Concise status matrix across all private engines, remaining Owner decisions, and source/tech prerequisites | [`ADVANCED_ENGINE_READINESS_MATRIX.md`](./ADVANCED_ENGINE_READINESS_MATRIX.md) |

Consumed Wave 25 cohort artifacts:
- Cohort 1 (`#1009`): [`wave25-d3-gates-formation-audit.v1.json`](../d3-gates-and-formation-parity/wave25-d3-gates-formation-audit.v1.json)
- Cohort 2 (`#1016`): [`wave25-tuhoa-phitinh-temporal-audit.v1.json`](../tuhoa-phitinh-temporal/wave25-tuhoa-phitinh-temporal-audit.v1.json)
- Cohort 3 (`#1010`): [`wave25-controlled-synthesis-correctness.v1.json`](../controlled-synthesis-correctness/wave25-controlled-synthesis-correctness.v1.json)
- Anti 2 Independent Audit (`#1014`): [`wave25-anti3-evidence-validation.v1.json`](../../release-preparation/advanced-wave25-anti3-validation/wave25-anti3-evidence-validation.v1.json)

---

## 2. Workstreams F, G & H Summary

### Workstream F (`F01–F06`): Integration Fixes, Cache Lifecycle & Benchmark
- **`F01` (`m6EvidenceBridge.js`):** `extractBridgeOptions` now rejects unknown option keys via `ALLOWED_BRIDGE_OPTION_KEYS` with `INVALID_OPTIONS` while preserving `DENIED_SPOOF_FLAGS` spoof recording (`CALLER_AUTHORITY_CLAIM_REJECTED`). `assembleBridgeFromResolvedComponents` validates caller-supplied `options.releasedSynthesis` structure (including `schema`, `wholeChart`, and all 12 `palaces`) and returns `refusedBridgeReport('RELEASED_SYNTHESIS_ISOLATION_FAILED', ...)` fail-closed instead of throwing.
- **`F02` (`wholeChartPipeline.js`):** When both `includeControlledSynthesisDiagnostic` and `includeControlledSynthesisAxes` are `true`, `evaluateFourLayerNormalizedChart` reuses `controlledSynthesisDiagnostic.layer4ControlledSynthesis.contractSynthesisAxes` directly (when runtime parity holds) instead of evaluating all 7 axes / 18 rules twice. Default-off output stays bit-identical to pre-Wave 24 / Wave 24 baselines, and non-boolean opt-in flags fail closed with `INVALID_OPTIONS`.
- **`F03` (`integrationHub/index.js`):** Preserves all `93` `#1005` Wave 24 symbols and adds the `13` Wave 25 Cohort 1–3 exports (`evaluateWave25Combo01TuPhu`, `WAVE25_COMBO01_BREAKER_AST`, `evaluateWave25TemporalTransitBoundaries`, `WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001`, `getContextNatalRecord`, `evaluateWave25ControlledSynthesisCorrectness`, `auditWave25ControlledSynthesisCorrectness`, `evaluateWave25PartialRuleStructuralPortion`, `runWave25AdversarialClaimDedupChecks`, and schemas/pins).
- **`F04` (`#983` / `#976` Cache & Context Lifecycle):** Verified alternating query years, school profiles, chart reuse, in-place `birthInput`/`viewDate` mutations, nested `{ birthInput }` / `{ normalizedChart }` wrappers, alternating default-off/opt-in calls, concurrent `Promise.all` isolation, pre-cache hostile rejection, and `getContextNatalRecord` reuse.
- **`F05` (`benchmark-7chart`):** Observational 7-chart comparison (`DEFAULT_WAVE12_AUDIT_COHORT`, default-off vs full Wave 24/25 opt-in) recorded in [`wave25-integration-and-readiness.v1.json`](./wave25-integration-and-readiness.v1.json) with explicit environment and small-sample caveats (`node --test` contains zero flaky timing assertions).
- **`F06` (Semantic Digest vs Provenance Drift Boundary):** Confirmed that semantic/structural digests (`chartDigest`, `bridgeDigest`, `pipeline.provenance.resultDigest`, and `auditM6M7CohortConsistency` `0/0/0` gaps) are unchanged and [`m6m7-consistency-report.v1.json`](../../research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json) already matches `4a422de8...` (`0` drift on `main` after Anti 1 PR `#1018` refreshed it; `software.lfSha256` is `null` because `m6m7-private-consistency/build-and-verify.mjs` does not invoke `fingerprint.js`, and `fingerprint.js` hashes `backend/src/` + 4 extras, never `frontend/src/**`). The actual stale pin on `main` is [`anti3Wave24IntegrationAndQa.test.mjs`](../../../../backend/test/anti3Wave24IntegrationAndQa.test.mjs#L171) line `171`, which still expects the pre-`#1018` `#986` digest `b6fc7454...`. Neither `m6m7-consistency-report.v1.json` nor [`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) is modified in this branch.

### Workstream G (`G03–G10`): Cumulative Verification, Regression & HTTP Isolation
- **M6/M7 (`G03`):** `0` private gaps, `0` Anti 1 shared-runtime gaps, `0` invariant violations across the 7 canonical cohort charts; `0` `datedEventProblems`.
- **Witnesses (`G04–G05`):** `62/62` `#989` live witnesses, `18/18` `#1001` witnesses, `106/106` golden corpus entries, `10/10` Wave 25 Anti 2 non-duplicate golden additions, plus boundary cases (`combo_22` `1975-03-14 h=22` closed-default `UNRESOLVED`, `combo_01` `1977-06-23 h=8` `PHA_CACH_BROKEN` with `linh_tinh`, Đẩu Quân `2023-04-05` leap-day-15 vs `1995-10-03` leap-day-10, `2117-02-01` uncertain, and 7-axis `5/8/5` synthesis). Note: Anti 2's pre-`#1009` test [`anti2Wave25Anti3Validation.test.mjs`](../../../../backend/test/anti2Wave25Anti3Validation.test.mjs) asserts the old open-defect `MATCH` on `combo_22` and therefore awaits Anti 2 alignment to the post-`#1009` `UNRESOLVED` behavior.
- **Catalog-vs-Executable Regression (`G06–G07`):** `63` formations (`58` integrated / `1` gated temporal / `4` remapped-deprecated), `120` Lai Nhân states (`0` Tí/Sửu), `400` Tứ Hóa slots (`381` attested / `19` unresolved), `44` Wanli 1607 records (`6/10/23/5`), and `7` axes / `18` synthesis rules (`5` implemented / `8` partial / `5` blocked).
- **Hostile Inputs & Live HTTP (`G08`):** `15/15` hostile payloads fail closed (`0` proxy traps, `0` getters, `0` prototype pollution); `createApp()` live HTTP probes pass with `Cache-Control: no-store` and `0` private/withheld leaks.

### Workstream H (`H01–H05`): Cross-Anti Handoffs
- [`ANTI1_TEST_REGISTRATION_HANDOFF.md`](./ANTI1_TEST_REGISTRATION_HANDOFF.md)
- [`ADVANCED_ENGINE_READINESS_MATRIX.md`](./ADVANCED_ENGINE_READINESS_MATRIX.md)

---

## 3. Reproducible Verification

The stored REV87 artifact at accepted aa0bba10 was measured before the #1201 rebase onto 74af4ae8 (#1200); the PR records the original M6/M7/Wave25 checks as pre-rebase. The seven changed backend source files affect the existing LF provenance fingerprint even before the Scope-009 base move. At aa0bba10 the original full check therefore reports real historical drift. The archived bytes are not rewritten or repinned.

The registered suite reconstructs the verified pre-rebase input tree e3f03e8f from accepted main 079b6439 and the exact authenticated REV87 delta, checks the pinned tree, archives, source fingerprint and locked dependencies, and runs the unchanged historical builder with its original F/G/H checks. This is an explicit reconstructed **tree**, not an asserted original commit identity. The same suite separately verifies the exact live Scope-009 successor. No domain, editorial, source-rights or publication gate is relaxed.

Run the registered suite for both historical and live checks. For a standalone historical diagnosis, use the helper's original CLI replay (Wave25 by default; Wave12 M6/M7 may also be replayed separately). Do not run the original builder directly from an unrelated live HEAD expecting historical byte parity.

```powershell
# Standalone historical Wave25 original --check in the verified reconstruction:
node --v8-pool-size=1 backend/scripts/testSupport/wave25HistoricalReconstruction.mjs --check
# Optional standalone historical Wave12 original --check:
node --v8-pool-size=1 backend/scripts/testSupport/wave25HistoricalReconstruction.mjs --check-wave12
# Registered suite (includes historical Wave25 --check and strict current successor):
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs
npm run docs:links
```
