# Phase 5A Decision Contract `MDC-D7-ASSESS/1` (`D7-ASSESS-DFR/1`) — Bounded Structural Temporal Assessment (`b3.temporal-assessment/1`)

- **Contract ID:** `MDC-D7-ASSESS/1` (`adoptionName: "D7-ASSESS"`)
- **Decision Spec:** [`d7-assess-decisions.v1.json`](./d7-assess-decisions.v1.json)
- **Prerequisite Active Contracts:** [`MDC-D7/1#D7-LN1`](../v2/D7.ai-delegated.v2.json), [`MDC-D3-TUHOA/1#OD-D3-TUHOA-AB`](../contracts-2026-12-07/DECISION_CONTRACT_D3_TUHOA.md)
- **Campaign Delegation Proposal:** [`OD-DEL-CARBON-PHASE5A-01`](../OD-DEL-CARBON-PHASE5A-01.decision.md) (`OWNER-DELEGATION-2026-12-13`)
- **Paired Doctrinal & Adversarial Evidence:** [`PHASE5A-DOCTRINAL.primary-analysis.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md), [`PHASE5A-DOCTRINAL.adversarial-review.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.adversarial-review.md)
- **Governance Posture:** `PROPOSED_AWAITING_OWNER_ADOPTION` (`ownerAuthorized: false`, `releaseAuthorized: false`, `runtimeActivated: false`, `claimedReleasedDelta: 0`, `datedEventProblemsCount: 0`, `byteBudgetMax: 131072`).

## Normative Statement

- **`D7-ASSESS-V1` (Bounded Structural `b3.temporal-assessment/1` Surface):** Downstream of active `MDC-D7/1#D7-LN1` and `MDC-D3-TUHOA/1#OD-D3-TUHOA-AB` in `DECISION_LANES.V2`, authorize `buildTemporalAssessment` (`backend/src/time/sharedTemporalDisplay.js:1274-1838`, `<= 128 KiB`, `method: "NONE"`, `scoring: "NONE"`, `netting: false`, `winner: null`, `datedEventProblemsCount: 0`) solely for the three `TEMPORAL_DISPLAY_ALLOWED_POINTERS`:
  1. Annual `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` calculation pointer (`0` 12-palace functional rotation; LN-2/LN-3/LN-4 held),
  2. Parallel `DV-5` side-by-side display of `DV1_QUANSHU_CLASSICAL_CANDIDATE` (`classicalMajor.js:65`, adjacent palace) vs `DV4_IZTRO_MODERN_CANDIDATE` (`Mệnh`-start, `winner: null`, `expertVerified: false`, `OD-SRC-TB-01` §10.1 barred),
  3. Natal-only unanimous `L-10` Tứ Hóa markers touched at target branches, explicitly labeled `NATAL_NOT_PERIOD_BOUND` (`4` B3 disputed + `2` extended + `19/40` Khâm Thiên slots `UNRESOLVED`).

## Mandatory Fail-Closed Invariants & Adversarial Hardening Conditions

1. **All `10` Filtered Surfaces, Đẩu Quân & `Phi Tinh` Locked:** All `10` `TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES` (`sharedTemporalDisplay.js:72-83`: `ANNUAL_THIEN_MA_T1`, `P7_T05`, `ANNUAL_THIEN_DUC_NGUYET_DUC`, `DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, `T1_ANNUAL_LUU_BRANCH_IDS`, `CAT3E_DAU_QUAN_11_PALACES`, `NGUYET_HAN`, `DONG_HAN_CHILDHOOD`, `GENERIC_LUU_NIEN`), **`D7_DAU_QUAN_BOUNDARY_LOCK` / `computeNatalVsAnnualDauQuanBoundary`** (`d7Temporal.js:65-107,125-168`: `132/144` Đẩu Quân divergence), all `29` `TEMPORAL_D7_GATED` supporting cells, and `Phi Tinh` semantics (`sharedTuHoaPhiTinhRuntime.js:69` `TOPOLOGY_ONLY_NO_SEMANTIC_RULE`) stay strictly stripped / `WITHHELD`.
2. **Backend Authority & Boundary-Sensitivity Plumbing:** Pass genuine `publishedAuthority` cleanly in `backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js:350,372` (never silent `null` downgrade vs `preview/temporalEvaluation.js:24-27`); preserve fail-closed `WITHHELD`/`BLOCKED` on `lunarYearUncertain`, `certainty !== 'COMPUTED'`, natal `leapDay15` (`<= 15`), `hourUnknown`, `hour === 23`, and odd `canhGioBoundary`/`minute === 0`; and explicitly resolve policy confirmation on whether `sharedTemporalDisplay.js:842` extends `leapDay15` to `viewConv` and promotes `e4bTetVsLapXuan` (`:304-341,787-792`) from disclosure-only to fail-closed before public DTO activation.
3. **Frontend Layer 10 Hardening (`frontend/src/tuvi/readingLayers.js:812-975`, `ElevenLayerReadingHub.jsx:1256-1345`):**
   - Fix factual defect at `readingLayers.js:957` where `classicalLabel` falsely asserts *"khởi từ số Cục tại cung Mệnh"* instead of `classicalMajor.js:65` adjacent-palace start (`menhBranchId - 1 + direction * (periodIndex + 1)`).
   - Fail closed (suppress `luuThaiTue` & `daiVanParallel.decades`, `held: true`) whenever `calendarUncertainty.hasUncertainty` is `true` (`hour === 23`, `HOUR_UNKNOWN`, `BOUNDARY_UNCERTAIN`).
   - Surface explicit `1984 UTC+7/UTC+8` (`69` civil days / `1,210` chart diffs), `leapDay15` (`72/72`), and `E-4b` Tết vs Lập Xuân uncertainty notices, plus `0` dated-event, mortality, medical, or divorce/financial certainty predictions (`datedEventProblemsCount === 0`).
