# Anti 1 Test Registration & Runner Handoff (Wave 25 Cohort 4)

> **Target:** Anti 1 Release Commander (`docs/engineering/TEST_FIXTURES.md`, `backend/scripts/runTests.mjs`, and coordinated post-Wave-25 `m6m7-consistency-report.v1.json` refresh).
> **Governance:** Private suites remain strictly `INERT` / `WITHHELD` (`interpretationAllowed: false`, `publicExposure: false`, `D-2`/`D-4`/`D-5`/`D-7` unactivated). Anti 3 did **not** modify `backend/src/**`, `backend/scripts/runTests.mjs`, `docs/engineering/TEST_FIXTURES.md`, or `m6m7-consistency-report.v1.json`.

---

## 1. Mandatory Private Test Suites to Register in `TEST_FIXTURES.md` & `backend/scripts/runTests.mjs`

### A. Wave 25 Private Suites (New & Active)

| Suite File | Proposed `TEST_FIXTURES.md` Class | Recommended `runTests.mjs` Pool | Coverage Scope |
| :--- | :--- | :--- | :--- |
| [`anti3Wave25D3GatesAndFormationParity.test.mjs`](../../../../backend/test/anti3Wave25D3GatesAndFormationParity.test.mjs) | `Property/invariant or adversarial fixture` | `unitTests` (or `serialTests` if run under tight memory) | Workstreams A & B: `#1001` `combo_22` D-3 bypass fix across `operatorsBasicExt`/`operatorsGatedExt`/`evaluateExt`/`wave24FormationsReconciliation`, `SEC-01..03`, `combo_01` 6-sát Hỏa/Linh breaker, `combo_46` 49-node parity, 24-gap reconciliation |
| [`anti3Wave25TuHoaPhiTinhTemporal.test.mjs`](../../../../backend/test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs) | `Property/invariant or adversarial fixture` | `unitTests` | Workstreams C & D: `10x10x4` Tứ Hóa (`381/19`, `21/40` Khâm Thiên), `44` Wanli 1607, `120` Lai Nhân, `Song Lộc`/`Song Kỵ` two-stratum, `Kỵ Chuyển Kỵ`, `WPQ-01..08`, Đẩu Quân leap-day-15 vs 10, `#997`/`#1001` transit boundaries, `createTemporalEvalContext` P2 hardening |
| [`anti3Wave25ControlledSynthesisCorrectness.test.mjs`](../../../../backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs) | `Property/invariant or adversarial fixture` | `unitTests` | Workstream E: `7` axes / `18` rules (`5/8/5`), strict exclusion of `PARTIAL`/`BLOCKED` from `eligibleSynthesisConclusions`, 6-tuple claim dedup, `evaluateControlledSynthesisRule` pre-spread option guard, `18/18` `#1001` witnesses |
| [`anti3Wave25IntegrationCacheAndReadiness.test.mjs`](../../../../backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs) | `Property/invariant or adversarial fixture` | `integrationTests` (starts ephemeral `createApp()` HTTP server) | Workstreams F, G, H: Hub fixes (`ALLOWED_BRIDGE_OPTION_KEYS`, malformed `releasedSynthesis`, single-eval diagnostic+axes), `93+13` barrel exports, `#983`/`#976` cache lifecycle, M6/M7 `0/0/0` audit, `62` `#989` + `18` `#1001` + Anti 2 witnesses, hostile inputs, HTTP leak guard |
| [`anti2Wave25Anti3Validation.test.mjs`](../../../../backend/test/anti2Wave25Anti3Validation.test.mjs) | `Property/invariant or adversarial fixture` | `unitTests` *(after Anti 2 updates E01 `combo_22` expectation from pre-`#1009` `MATCH` to post-`#1009` `UNRESOLVED`)* | Anti 2 independent validation of Wave 24/25 engines and `10` non-duplicate golden additions |

### B. Unregistered Wave 14–24 Private Suites Already on `main` (Audit Gap Closure)

The following committed private test suites exist in `backend/test/` and are not yet listed in `backend/scripts/runTests.mjs` (and Wave 24–25 suites are not yet listed in `docs/engineering/TEST_FIXTURES.md`):

| Suite File | `TEST_FIXTURES.md` Status | Recommended `runTests.mjs` Pool |
| :--- | :--- | :--- |
| [`anti3Wave24FormationsGapsAndParity.test.mjs`](../../../../backend/test/anti3Wave24FormationsGapsAndParity.test.mjs) | Missing entry (`Property/invariant or adversarial fixture`) | `unitTests` |
| [`anti3Wave24PhiTinhTemporal.test.mjs`](../../../../backend/test/anti3Wave24PhiTinhTemporal.test.mjs) | Missing entry (`Property/invariant or adversarial fixture`) | `unitTests` |
| [`anti3Wave24ControlledSynthesis.test.mjs`](../../../../backend/test/anti3Wave24ControlledSynthesis.test.mjs) | Missing entry (`Property/invariant or adversarial fixture`) | `unitTests` |
| [`anti3Wave24IntegrationAndQa.test.mjs`](../../../../backend/test/anti3Wave24IntegrationAndQa.test.mjs) | Missing entry (`Property/invariant or adversarial fixture`) | `integrationTests` *(requires coordinated Wave 12 `#986` refresh or decoupling `pr986ReportDigestParityOnDefaultOff`)* |
| [`m6m7Wave12Consistency.test.mjs`](../../../../backend/test/m6m7Wave12Consistency.test.mjs) | Registered (`Engineering regression / synthetic fixture`) | `integrationTests` *(after coordinated Wave 12 report refresh)* |
| [`m6m7Wave14Remediation.test.mjs`](../../../../backend/test/m6m7Wave14Remediation.test.mjs), [`m6m7Wave15SharedIntegration.test.mjs`](../../../../backend/test/m6m7Wave15SharedIntegration.test.mjs) | Registered (`Engineering regression / synthetic fixture`) | `unitTests` |
| [`anti3Wave5FourLayerPipeline.test.mjs`](../../../../backend/test/anti3Wave5FourLayerPipeline.test.mjs), [`anti3Wave5M6EvidenceBridge.test.mjs`](../../../../backend/test/anti3Wave5M6EvidenceBridge.test.mjs), [`anti3Wave5TemporalPilot.test.mjs`](../../../../backend/test/anti3Wave5TemporalPilot.test.mjs), [`anti3Wave5SecurityAdversarialQa.test.mjs`](../../../../backend/test/anti3Wave5SecurityAdversarialQa.test.mjs), [`controlledSynthesisDiagnostic.test.mjs`](../../../../backend/test/controlledSynthesisDiagnostic.test.mjs) | Registered (`Engineering regression / synthetic fixture` / `Property/invariant or adversarial fixture`) | `unitTests` |
| [`privatePipelineCacheCorrectness.test.mjs`](../../../../backend/test/privatePipelineCacheCorrectness.test.mjs) | Registered (`Property/invariant or adversarial fixture`) | Already in `integrationTests` (line 402 of `runTests.mjs`) |

---

## 2. Exact Verification Commands for Anti 1 & Windows Runner Guidance

Use sequential execution (`--v8-pool-size=1 --test-concurrency=1`) on Windows to prevent V8 Zone/commit OOM when running heavy full-chart suites:

```powershell
# 1. Wave 25 Cohort 1-4 deterministic artifact checks
node --v8-pool-size=1 docs/engineering/research-wave25/d3-gates-and-formation-parity/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/tuhoa-phitinh-temporal/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs --check

# 2. Wave 25 Cohort 1-4 + Cache + M6/M7 test suites (sequential on Windows)
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25D3GatesAndFormationParity.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/privatePipelineCacheCorrectness.test.mjs

# 3. Doc links & authority contract
npm run docs:links
npm run verify:authority-contract
```

## 3. Coordinated Post-Wave-25 Actions for Anti 1 & Anti 2

1. **Anti 1 (`m6m7-consistency-report.v1.json` refresh):** Run `node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs` only in Anti 1's coordinated post-merge cleanup PR (after PR `#1013` and any pending `backend/src/**` / `frontend/src/**` PRs settle) so `software.lfSha256` and `reportDigest` match `HEAD` cleanly.
2. **Anti 2 (`anti2Wave25Anti3Validation.test.mjs` / `verify.mjs` E01 update):** Update `E01` `combo_22` expectation in [`wave25-anti3-evidence-validation.v1.json`](../../release-preparation/advanced-wave25-anti3-validation/wave25-anti3-evidence-validation.v1.json) and [`verify.mjs`](../../release-preparation/advanced-wave25-anti3-validation/verify.mjs) from `OPEN_DEFECT_REPRODUCED` (`MATCH`) to `REMEDIATED_CLOSED_DEFAULT` (`UNRESOLVED` / `BLOCKED_OPERAND:tu_hoa`) matching PR `#1009`.
3. **Anti 1 (`wave25Wave24IntegrationAudit.test.mjs` line 65):** Same `combo_22` `UNRESOLVED` update after `#1009` closed the bypass.
