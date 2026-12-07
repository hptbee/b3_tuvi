# Bounded Carbon High D-7 Temporal Adoption Package (Phase F3 — Anti 1 Handoff)

> **Governance Lock:** `status: "INERT"`, `publication: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.
> **Nature of Document:** Bounded engineering & Carbon High advisory specification prepared by Anti 3 (Phase 2 PR 4). This document adopts nothing, records no Owner signature or human expert verification, authorizes zero public V3 releases, and keeps all temporal prose strictly `WITHHELD`.

---

## 1. Live Authority Baseline (Scope-004 `MDC-D7/1#D7-LN1`)

Under `AUTHORITY_V2` Scope-004 ([AUTHORITY_V2.scope-004.json](../../../../docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json), `sha256: ab644e26b2bba0fdaea088432b09e0a0327f9b30b68f5e573dd015acb9d514d5`, active on `main` at `V3_DOMAIN_AUTHORITY_V2_BASE = e66d483bd6d244bee657a0181f06be2f9faf6b64` via PR `#1052`) and [D7.ai-delegated.v2.json](../../../../docs/planning/adoption/v2/D7.ai-delegated.v2.json), **exactly one** D-7 calculation-only key is active:

- **Active Decision Key:** `MDC-D7/1#D7-LN1` (`D7-DFR/1` Option `S1`)
- **Convention Covered:** `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` (`quanshu-ming-qing-year-branch-palace-v1`)
- **Exact Permitted Scope:** Calculation-only physical year-branch pointer on the fixed natal grid (`flowYearMenhRotation: "not_applied"`). Zero 12-palace functional rotation, zero generic `LUU_NIEN` resolution, zero temporal prose, zero dated-event claims.

---

## 2. Bounded Action (a): Wiring Active `D7-LN1` into `temporalEvaluation.js` / `preview/temporalEvaluation.js`

As noted in [D7.decision-record.md](../../../../docs/planning/adoption/pending/D7/D7.decision-record.md) §3 ("Engineering caveat"), `d7ConventionAdoption` in [d7Temporal.js](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js) and `buildTemporalEvaluation(handle, rawRequest, { authority })` in [temporalEvaluation.js](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js) already lift `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` to `'OWNER_ADOPTED'` when given a genuine combined `AUTHORITY_V2` capability, **but** [preview/temporalEvaluation.js](../../../../backend/src/knowledge/semantics/interpretationV3/preview/temporalEvaluation.js) currently invokes `buildTemporalEvaluation(prepared.handle, selection.evaluation)` with `authority = null`.

### Anti 1 Consumer PR Specification (Separate Reviewed PR)

1. **Exact Targets:**
   - [backend/src/knowledge/semantics/interpretationV3/preview/temporalEvaluation.js](../../../../backend/src/knowledge/semantics/interpretationV3/preview/temporalEvaluation.js): load the pinned combined authority capability via `loadPublishedDomainAuthority()` (or injected test seam, never from a client request field) and pass `{ authority }` to `buildTemporalEvaluation` and `validateTemporalEvaluation`.
   - [backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js): preserve fail-closed default `authority = null` for direct callers; do NOT add any new formula, convention lift, or temporal prose.
2. **Exact Expected Delta After Consumer PR:**
   - `TEMPORAL_LAYERS` `RESOLVED` count moves from `0/4` to **`1/4` (`LUU_THAI_TUE` only)** on supported dated views.
   - `TEMPORAL_CONVENTIONS` `OWNER_ADOPTED` count moves from `2/20` to **`3/20`** (`CALENDAR_B3_VIETNAMESE_UTC7_V1`, `TIMEZONE_ASIA_HO_CHI_MINH`, `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`).
   - `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN` (generic), `DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, and all annual stars remain **`UNRESOLVED` / `NOT_ADOPTED` / `BLOCKED`**.
   - `interpretation: null`, `interpretationStatus: "UNAVAILABLE"`, `publicRelease: "WITHHELD"`, `datedEventProblems() === 0` remain **100% unchanged**.
   - Forged, simulated, or null capabilities continue to fail closed (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH === "NOT_ADOPTED"`).
3. **Regression Alignment:** Anti 1 updates only the specific tests asserting "0 RESOLVED temporal layers under live combined authority" to assert the exact `1/4` (`LUU_THAI_TUE` calculation-only) boundary while preserving zero-resolution checks for `authority: null`, simulated, and forged capabilities.

---

## 3. Bounded Action (b): `P7-T01` Contract Readiness & Remaining E-4b Gate

Under [OD_P7_T01_SCOPE_DECISION.md](../../../../docs/planning/OD_P7_T01_SCOPE_DECISION.md) (`OD-P7-T01-SCOPE-01/v1`), `P7-T01` is `SCOPE_APPROVED_CONTRACT_PENDING` strictly for:
- Tuple: `QUANSHU_MING_QING` / `P7-C-TAISUI` / `quanshu-ming-qing-year-branch-palace-v1` / `LUU_THAI_TUE`
- Claim Kind: `MIXED` / `EMPHASIS_ONLY` when physical `PERIOD_POINTER_BRANCH === NATAL_MENH_BRANCH`.

### Why `P7-T01` Remains Strictly `WITHHELD` Despite Active `D7-LN1`

1. **E-4b Tết vs Lập Xuân Year Boundary (~2% of civil days):**
   - B3 runtime fixes `YEAR_BOUNDARY_TET` (`ENGINE_CONVENTION`), whereas classical Lập Xuân splits civil dates between ~Feb 4 and Tết (demonstrated in our verifier on `2026-02-16` = 29/12/2025 Ất Tị pre-Tết vs `2026-02-17` = 01/01/2026 Bính Ngọ Tết).
   - `MDC-D7/1#D7-LN1` explicitly does NOT settle E-4b.
2. **Five Mandatory Prerequisites Still Open:**
   - Canonical temporal clause/operand/status contract adoption (`contractReadiness: "PROPOSED_NOT_ADOPTED"`).
   - Rule E peer/overlap integration & counterfactual regressions (`predicateReadiness: "BLOCKED"`, `executionReadiness: "DENIED"`).
   - Independent `b3-release-policy/3` Carbon High editorial review & digest-bound publication approval (`publicationReadiness: "WITHHELD"`).
3. **No Leakage to Other P7 Candidates:** `P7-T02`, `P7-T03`, `P7-T04`, and `P7-T05` (`ANNUAL_THIEN_MA_T1`, `PROPOSED`) remain outside `OD-P7-T01-SCOPE-01/v1` and strictly withheld.

---

## 4. Bounded Action (c): Explicit `DV-1` vs `DV-4` Parallel-Candidate Display Contract (`DV-5`)

Because `W1` 卷之六 worked charts (`9` Ming charts) actively apply `startAge = Cục` with adjacent-palace `DV-1` while modern software (`iztro`) starts at `Mệnh` (`DV-4`, a 10-year shift), and **human expert checks remain incomplete**, this package specifies a strict **parallel-candidate display contract** (`DV-5_PARALLEL_NAMED_CANDIDATES`):

- **No Fabricated Verification:** `expertVerified` MUST remain `false`. All five pending human checks (`HW-06`, `HW3-C-01`, `HW3-C-03`, `HW3-C-06`, `HW3-B-03`) stay explicitly recorded as pending.
- **Side-by-Side Candidate Display Only:**
  - `DV-1` (`quanshu-classical-major-v1`): adjacent palace anchor, `decadeStem: null`, `schoolMixing: "none_no_modern_fallback"`, natal leap days `1..14` blocked (`CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED`), `adoption: "NOT_ADOPTED"`.
  - `DV-4` (`iztro-pinned-menh-cuc-decadal`): Mệnh-start anchor, Ngũ Hổ Độn decade stem, modern candidate mutagens tagged `UNADOPTED_CANDIDATE`, `adoption: "NOT_ADOPTED"`.
- **Bounds & Uncertainty Locks:**
  - Pre-Cục (`nominalAge < cucNumber`) returns `BEFORE_FIRST_PERIOD_PRE_CUC` (never clamped to period 0; childhood `Đồng Hạn` remains `UNRESOLVED_NOT_APPLIED`).
  - Post-12th-decade (`nominalAge > cucNumber + 119`) returns `AFTER_LAST_PERIOD_POST_12TH_DECADE` (never wrapped).
  - Calendar/hour uncertainty (`4` `b3LunarYearUncertainDates`, month-level `BOUNDARY_UNCERTAIN` e.g. `1967-07-07`, `HOUR_UNKNOWN`, `23:00` late-Tý split, `±1` canh giờ) degrades fail-closed to `UNRESOLVED` (`canSelectSingleChart: false`).
- **Zero Silent Fallback / Zero Winner:** `winner: null`, `winnerProfileId: null`, `netting: false`, `scoring: "NONE"`.

---

## 5. Bounded Action (d): Explicit Continued Holds (Zero Relaxation)

All items below remain strictly **`INERT` / `BLOCKED` / `WITHHELD`** even after Anti 1 completes Bounded Action (a):

| Held Item | Exact Governance Lock | Reason / Boundary |
| :--- | :--- | :--- |
| `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL` (`11` CAT3E non-Mệnh cells) | `INERT_NOT_ADOPTED`, `adoptedByD7Ln1: false`, `dauQuanInterpretationActive: false` | Natal (birth-year Thái Tuế) vs classical Toàn Thư annual transit Đẩu Quân diverge on `11/12` years (`132/144` cells). |
| `NGUYET_HAN` | `BLOCKED`, `nguyetHanInterpretationActive: false` | Blocked under `E-A9-04` / `U-06`; implicates `tai_bach` and `quan_loc`. |
| Non-natal `D-3` Tứ Hóa (`DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, Phi Hóa) | `MDC-D3/1#L-10` strictly `NATAL_ONLY` (`TU_HOA_DECADAL_OUT_OF_SCOPE`) | `ANNUAL_TU_HOA` is `BLOCKED`; `DAI_VAN_TU_HOA_MODERN_IZTRO` is `NOT_ADOPTED`; Nam Phái Quán Thư has zero non-natal Tứ Hóa. |
| `29` `TEMPORAL_D7_GATED` supporting-star cells | `INERT` / `WITHHELD` | Explicitly left unresolved by `D7.ai-delegated.v2.json` and `AUTHORITY_V2.scope-004.json`. |
| `LN-2` (T1 §10.3 conflation), `LN-3` (12-palace Lưu Niên rotation), `LN-4` (Trung Châu 3-plate rotation), `TV-1..3` | `BLOCKED` / `NOT_ADOPTED` | `LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN`; `periodRelabelOfNatalUnits: "FORBIDDEN"`. |
| `combo_21` (*Linh Xương Đà Vũ*) & temporal formation disruption/rescue | `UNRESOLVED` (`D7_INTERPRETATION_NOT_ADOPTED`), `autoPhaCachLabellingForbidden: true` | Structural arrival mechanics only in private [temporalFormationDynamics.js](../../../../backend/private/trungChau60/temporalFormationDynamics.js); never auto-labelled Phá Cách; zero certain personal/dated predictions. |

---

## 6. Five-Point Handoffs (Anti 1 & Anti 2)

### Handoff to Anti 1 (Release Commander)
1. **Delivered Artifacts:** Additive private modules [temporalMultiPlateOverlay.js](../../../../backend/private/phiTinh/temporalMultiPlateOverlay.js) and [temporalFormationDynamics.js](../../../../backend/private/trungChau60/temporalFormationDynamics.js), plus this bounded D-7 package and verifier [build-and-verify.mjs](./build-and-verify.mjs).
2. **Recommended Next PR (Anti 1):** Wire live `loadPublishedDomainAuthority()` into `preview/temporalEvaluation.js` strictly for calculation-only `MDC-D7/1#D7-LN1` (`1/4` layer `LUU_THAI_TUE` pointer only), keeping `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN`, `DAU_QUAN`, `NGUYET_HAN`, non-natal `D-3`, and all temporal prose strictly held.
3. **Non-Regression Guarantees:** Zero edits to `backend/src/**`, `frontend/src/**`, `backend/test/**` (exact `696` files preserved), `docs/planning/**`, or `deploy/**`; `datedEventProblems() === 0`; `Test 1b` raw-text ban clean.
4. **Deferred Gates Preserved:** M0/M1 and Docker remain deferred; `HW-06`, `HW3-C-01`, `HW3-C-03`, `HW3-C-06`, `HW3-B-03`, `E-4b`, `sourceAuthentication: "UNRESOLVED"`, and `rights: "UNRESOLVED"` remain untouched.
5. **Verification Command:** `node --v8-pool-size=1 docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs --check` (verified artifact [wave26-temporal-multiplate-engine.v1.json](./wave26-temporal-multiplate-engine.v1.json), `artifactSha256`: `a61ea72a57cd3ef9d5e20a9854fd99e7ff40b2a866c9687942802618f7a97c86`).

### Handoff to Anti 2 (Knowledge Production)
1. **Contradiction & Precedence Preservation:** `evaluateNatalVsTemporalContradictions` preserves simultaneous favourable/unfavourable Natal vs Temporal signals without netting and surfaces the `WS1` (natal primary) vs `T1` (transit co-equal) precedence split for future classical source sourcing.
2. **Formation Dynamics Coverage:** `evaluateTemporalFormationDynamics` tracks natal formations (`FD-P3-28`, 46 `formationsV3`, 12 `wave12`, 10 `wave16`) plus `combo_21` (`Linh Xương Đà Vũ`) under period arrivals while forbidding automatic `Phá Cách` labelling until source-backed break/rescue rules are authored and reviewed.
3. **Open Classical Research Dependencies:** `E-4b` Tết vs Lập Xuân witness framing for `P7-T01`, `Đồng Hạn` childhood handover (`WPQ-01`), *Toàn Thư* 10-stem `Lưu Lộc` (`U-08`), and primary witnesses for `combo_21` mitigators (`Lộc Tồn`/`Tả Phù`/`Hữu Bật`).
4. **D-7 Editorial Holds Unchanged:** All `11` CAT3E Đẩu Quân non-Mệnh cells, `29` `TEMPORAL_D7_GATED` cells, `P7-T01..05`, and `NGUYET_HAN` remain withheld pending contract + editorial gates.
5. **Zero Unverified Claims:** No primary source authentication, copyright clearance, or human expert verification was fabricated or assumed.
