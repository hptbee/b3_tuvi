# Anti 3 Wave 24 Cohort 4 (`[Anti3][Integration]`) — Single-Writer Integration, M6/M7 `#986` Lineage & Cumulative Adversarial QA (`H01–H05` & `I01–I08`)

> **Governance & Epistemic Locks (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `promotedToCatalog: false`, `runtimeActivated: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `universalPrecedence: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. Domain contracts `D-2`, `D-4`, `D-5`, and `D-7` remain strictly inactive (`false`).

---

## 1. Integrated Cohort Lineage & Pinned Digests

| Stream / Artifact | Path | Commit / Digest Pin |
| :--- | :--- | :--- |
| **Consumed Wave 23 Handoff (`#989`)** | [`wave23-advanced-anti3-handoffs.v1.json`](../../release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json) | `packageSha256 = 4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545` |
| **Cohort 1 (`[Anti3][Formation]`)** | [`wave24FormationsReconciliation.js`](../../../../backend/private/trungChau60/wave24FormationsReconciliation.js), [`wave24-formations-reconciliation.v1.json`](../formations-gaps-and-parity/wave24-formations-reconciliation.v1.json) | `65a1530d` / `packageSha256 = 8ab829e533212fcf019e7585b2678088393e04907bf9a4f356eca0ab58b922f5` |
| **Cohort 2 (`[Anti3][PhiTinh][Temporal]`)** | [`temporalWpqContracts.js`](../../../../backend/private/phiTinh/temporalWpqContracts.js), [`songLocAndSongKyContracts.js`](../../../../backend/private/phiTinh/songLocAndSongKyContracts.js), [`wanli1607HistoricalComparison.js`](../../../../backend/private/phiTinh/wanli1607HistoricalComparison.js), [`wave24-phitinh-temporal-audit.v1.json`](../phitinh-tuhoa-temporal/wave24-phitinh-temporal-audit.v1.json) | `9451ee32` / `artifactSha256 = 659be1ef1929d04c5c91b399542457f915cbc0ed5b86edd3432b73d3f56adcd8` |
| **Cohort 3 (`[Anti3][Synthesis]`)** | [`controlledSynthesisDiagnostic.js`](../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js), [`wave24-controlled-synthesis-audit.v1.json`](../controlled-synthesis-axes/wave24-controlled-synthesis-audit.v1.json) | `bde60b0b` / `artifactSha256 = a3678ac81d313a207d8729693c0d47a4a08cb1113468121973d4b723a80b497f` |
| **Wave 12/15/`#986` M6/M7 Report** | [`m6m7ConsistencyAuditor.js`](../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js), [`m6m7-consistency-report.v1.json`](../../research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json) | `reportDigest = b07bd117b03b44a7a95fcbdd137b072ddd9e010fcf36bf93f4a69cc553349e2a` (refreshed post-Scope-004 baseline, byte-identical on default-off) |
| **Cohort 4 Integration Hub & QA** | [`index.js`](../../../../backend/private/integrationHub/index.js), [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js), [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js), [`anti3Wave24IntegrationAndQa.test.mjs`](../../../../backend/test/anti3Wave24IntegrationAndQa.test.mjs), [`wave24-integration-and-verification.v1.json`](./wave24-integration-and-verification.v1.json), [`build-and-verify.mjs`](./build-and-verify.mjs) | `b3.research-wave24.integration-and-verification/1` / `artifactSha256 = 1f2f4bd3cfd62257b24ad2b1ac8879867e0421bf3b8220610afcc439a34f765c` |

---

## 2. Workstreams H (`H01–H05`) & I (`I01–I08`) Verification Matrix

| ID | Requirement | Status | Verified Evidence |
| :--- | :--- | :--- | :--- |
| **`H01`** | Single-writer barrel & opt-in `wholeChartPipeline` / `m6EvidenceBridge` wiring | **`PASS`** | Re-exports all `93` Wave 24 symbols across Cohorts 1–3 from [`index.js`](../../../../backend/private/integrationHub/index.js). Default-off `evaluatePrivateStructural`, `evaluateWholeChartPipeline`, `runFourLayerChartPipeline`, and `buildM6EvidenceBridgeSync` stay 100% bit-identical to pre-Wave-24 baselines; opt-in `includeWave24Reconciliation`, `includeTemporalWpqContracts`, and `includeControlledSynthesisAxes` wire cleanly into Layers 2, 3, and 4 respectively while rejecting non-boolean options with `INVALID_OPTIONS`. |
| **`H02–H03`** | M6/M7 consistency & `#986` digest lineage | **`PASS`** | `auditM6M7CohortConsistency` reports `privateGapCount: 0`, `anti1SharedRuntimeGapCount: 0`, `totalInvariantViolations: 0` across all `7` cohort charts; `m6m7-private-consistency/build-and-verify.mjs --check` passes byte-for-byte (`reportDigest = b07bd117b03b44a7...`, `cohortAuditDigest = 5de2ce76f7c0c535...`, refreshed post-Scope-004 baseline). |
| **`H04`** | Public/private static & live HTTP leak guard | **`PASS`** | Static scan across `backend/src/**`, `backend/server.js`, `frontend/src/**`, and `deploy/backend.Dockerfile` finds `0` `backend/private/**` imports or Wave 24 private tokens. Live `createApp()` HTTP probes confirm expected `200`/`400`/`403`/`404` status codes, `cache-control: no-store` on every `/api/*` response, `0` Wave 24 schema/rule/WPQ/synthesis leaks, OD-UX-01 non-substitution, and `D-2`/`D-4`/`D-5`/`D-7` strictly inactive. |
| **`H05`** | `#976` cache & `#983` call-scoped context preservation | **`PASS`** | Alternating charts, dates, school profiles, and default-off vs Wave 24 opt-in options exhibit `0` cross-call cache contamination; in-place caller mutation invalidates cleanly; shared `TemporalEvalContext` across `wholeChartPipeline`, `evaluateAllWpqTemporalPredicates`, and `evaluateSongLocAndSongKyContract` matches uncached evaluations bit-for-byte. |
| **`I01`** | `518,400` theoretical tuples vs `8,640` structural states & 10-dim Golden Corpus | **`PASS`** | Verifies `10 × 12 × 12 × 30 × 12 = 518,400` parameter tuples, `12 × 12 × 60 = 8,640` `(menh, tuVi, canChi)` states, `6` Trung Châu orbits / `60` star systems / `12` VCD axes, and `10/10` dimensions in [`goldenChartCorpus.js`](../../../../backend/private/integrationHub/goldenChartCorpus.js) (`allNatalOccupancyUnmutated: true`). |
| **`I02`** | `0/518,400` impossibility & TPTC vs same-palace algebraic theorems | **`PASS`** | Verifies all `11/11` `verifyAllWave24MathematicalInvariants()` proofs (`0/518,400` Lộc Tồn+Kình/Đà co-TPTC, `combo_46` Đà La `0/10` at Ngọ & opposite->trine twin algebra, `0/144` Tả Phù@Thân when Thân=Thiên Di, `0/12` Tướng↔Sát TPTC, `0/12` double-empty VCD, `0/144` odd-offset natal Thân) + `36 + 12 + 10 + 1 + 4 = 63/63` catalog partition. |
| **`I03`** | `120` Lai Nhân states (`0` Tí/Sửu), `400`-cell Tứ Hóa & `44`-record Wanli 1607 | **`PASS`** | Confirms `120/120` Lai Nhân states on `Dần..Hợi` (`0` Tí/Sửu, `10` `NOI_CUC_TU_LAP_MENH`), `400` Tứ Hóa cells + `9/9` folk swap rejections (`winnerProfileId: null`), and `44` Wanli 1607 records (`6 + 10 + 23 + 5`, `0` `VERIFIED_EQUIVALENT`, `releasableInV3: false`). |
| **`I04`** | All `62` `#989` live `ENGINE_CAST` witnesses (`30 + 17 + 15`) | **`PASS`** | All `30` D01 formation witnesses + `17` D02 Phi Tinh/temporal witnesses + `15` D03 synthesis witnesses = `62/62` pass end-to-end through `integrationHub/index.js`. |
| **`I05`** | Calendar V4 uncertainty, leap-day-10 vs leap-day-15 Đẩu Quân, Tết & late-Tí | **`PASS`** | `2117-02-01` (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`) and `1967-07-07` (`NOT_EVALUABLE_CALENDAR`) fail closed with `datedEventProblems === 0`; `1995-10-03` leap-day-10 blocks classical Đại Vận while `2023-04-05` leap-day-15 `anSaoMonth` matches natal `dau_quan` branch. |
| **`I06`** | Hostile Proxies, throwing getters, `__proto__` pollution, cycles & oversized inputs | **`PASS`** | `22/22` hostile probes across `integrationHub` + Wave 24 entrypoints fail closed with `trapCount === 0`, `getterCount === 0`, `Object.prototype` unpolluted, and `publication: "WITHHELD"`. |
| **`I07`** | Forged authority, cross-token confusion & fake `v3Runtime` hold stripping | **`PASS`** | Rejects cross-module `specProbeToken` <-> `simulationToken` confusion, `Object.create(simToken)`, and forged owner capabilities (`CALLER_AUTHORITY_CLAIM_REJECTED`); strips injected `D-2`/`D-4`/`D-5`/`D-7` keys from untrusted `v3Runtime` (`SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED`). |
| **`I08`** | Deterministic `--check` artifact, LF hygiene & resumable Wave 24 checkpoint | **`PASS`** | `0` `\r` bytes, `0` local path leaks, `0` forbidden evaluative keys, `0` `datedEventProblems`, exact logical-AND `passed` flags, and valid relative links. |

---

## 3. Resumable Wave 24 Checkpoint & 5-Point Cross-Anti Handoff

1. **Source & Target:** Anti 3 Wave 24 Cohort 4 (`[Anti3][Integration]`, branch `anti3/wave24-integration-and-verification`) -> **Anti 1** (Release Commander) and **Anti 2** (Knowledge Production).
2. **Scope, Owned Files & Integration Writer:** Single integration writer combining Cohort 1 (`65a1530d`), Cohort 2 (`9451ee32`), and Cohort 3 (`bde60b0b`) atop `28f083d3` (`4027c6f2`), touching strictly `backend/private/integrationHub/{index.js,wholeChartPipeline.js,m6EvidenceBridge.js}`, `backend/test/anti3Wave24IntegrationAndQa.test.mjs`, and `docs/engineering/research-wave24/integration-and-verification/{README.md,wave24-integration-and-verification.v1.json,build-and-verify.mjs}`. Stage remains strictly `INERT` / `WITHHELD`.
3. **Evidence & Unrun Checks:** Executed `node --test` across all 10 Wave 24 + M6/M7 + `#976` cache + Wave 20 + Wave 5 suites, all 4 `research-wave24` + `research-wave12` `--check` verifiers, `npm run docs:links`, and `eol-integrity` / `authority-contract` checks. **Unrun / Deferred:** Docker image build & container packaging (`NOT_RUN — Docker DEFERRED` per Owner directive 2026-11-02); hosted CI/provenance (`M0/M1 DEFERRED` per Owner directive 2026-11-01); primary source authentication & legal rights clearance (`UNRESOLVED`).
4. **Remaining Blockers & Required Owner Decisions:** `MDC-D2/1` (formation prose & unit release), `MDC-D3/1` multi-profile / Canh rulings & Class D Bắc Phái / Khâm Thiên text ingestion (`19/40` cells still `UNRESOLVED_OR_GATED`), `MDC-D4/1` (synthesis method & school selection), `MDC-D5/1` (VCD borrowing), `MDC-D7/1` & `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL` (`WPQ-01..07` temporal adoption), `SP-01` (Tuần/Triệt scope), and `OD-SUP-J3-COMPOUND-PALACE-01`.
5. **Next Implementation Task:** Anti 1 reviews and merges `anti3/wave24-integration-and-verification` onto `main` as a self-contained private Wave 24 checkpoint with zero public route or V3 release-count changes until Owner decisions are adopted.

---

## 4. Reproducible Verification

```bash
node docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs --check
node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check
node --test backend/test/anti3Wave24IntegrationAndQa.test.mjs
npm run docs:links
```
