# Wave 26 — Multi-Plate Temporal Overlay, Formation Dynamics, Uncertainty Degradation & Bounded D-7 Package

> **Status:** `INERT` (`publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **Scope:** Phase F additive private modules under `backend/private/phiTinh/` and `backend/private/trungChau60/`, plus the bounded Carbon High D-7 adoption package and deterministic verifier under [B3 AI Engineering Rules](../../../../AGENTS.md). Zero changes to `backend/src/**`, `frontend/src/**`, `backend/test/**` (`696` files preserved), `docs/planning/**`, or `deploy/**`.

## Deliverables

- Multi-plate temporal overlay & uncertainty degradation module: [temporalMultiPlateOverlay.js](../../../../backend/private/phiTinh/temporalMultiPlateOverlay.js)
- General temporal formation dynamics module: [temporalFormationDynamics.js](../../../../backend/private/trungChau60/temporalFormationDynamics.js)
- Bounded Carbon High D-7 adoption specification (Anti 1 handoff): [CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md](./CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md)
- Deterministic builder & `--check` verifier: [build-and-verify.mjs](./build-and-verify.mjs)
- Committed verification artifact: [wave26-temporal-multiplate-engine.v1.json](./wave26-temporal-multiplate-engine.v1.json) (`artifactSha256`: `dd33bb8964f37c8471cfe82b723173419f417a12b1e29b5be04c50438d24305b`)

## Verified Capabilities

| Capability | Verification Coverage |
| :--- | :--- |
| **4 Strictly Separated Layers** | `NATAL`, `DAI_VAN`, `LUU_NIEN`, `TIEU_VAN` with `periodRelabelOfNatalUnits: "FORBIDDEN"` and immutable natal grid. |
| **Live Scope-004 `D7-LN1` Awareness** | Detects live `AUTHORITY_V2` `MDC-D7/1#D7-LN1` (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` calculation pointer only) when genuine combined capability is passed; default (`null`), simulated, and forged capabilities fail closed to `NOT_ADOPTED`. `DV-1..5`, `TV-1..3`, `LN-2..4`, non-natal `D-3`, `DAU_QUAN`, `NGUYET_HAN`, and temporal prose remain strictly `INERT`/`WITHHELD`. |
| **School Isolation** | `NAM_PHAI_QUANSHU` (`0` non-natal Tứ Hóa) isolated from `TRUNG_CHAU` 3-plate (`d5BorrowingHeld: true`) and `BAC_PHAI` multi-plate (`d3NonNatalRefused: true`). |
| **Pre-Tết / Tết / Lập Xuân & Bounds** | Verified `2026-02-16` (29/12/2025 Ất Tị, `tetVsLapXuanDivergenceWindow: true`) vs `2026-02-17` (01/01/2026 Bính Ngọ), pre-Cục (`BEFORE_FIRST_PERIOD_PRE_CUC`), and post-12th-decade (`AFTER_LAST_PERIOD_POST_12TH_DECADE`) bounds. |
| **Hour & Calendar Uncertainty Degradation** | All `4` `b3LunarYearUncertainDates` (`2117-02-01`, `2175-01-22`, `2179-02-06`, `2199-01-26`), month-level `BOUNDARY_UNCERTAIN` (`1967-07-07`), `23:00` late-Tý dual-candidate split, `±1` canh giờ boundary uncertainty, `HOUR_UNKNOWN`, `<1960`/`>2199` out-of-range rejection, and leap-month `day15` vs classical day `1..14` conflict. |
| **Natal vs Temporal Contradictions** | Simultaneous favourable/unfavourable natal vs period evidence preserved side-by-side without netting (`WS1` vs `T1` precedence split explicit, `winnerPrecedence: null`). |
| **Temporal Formation Dynamics** | Evaluates `FD-P3-28`, `46` `formationsV3`, `12` `wave12FormationsExt`, `10` `wave16FormationsExt`, and `combo_21` (*Linh Xương Đà Vũ*, gated under `D7_INTERPRETATION_NOT_ADOPTED`) across all 5 interaction states with `autoPhaCachLabellingForbidden: true` and `datedEventProblems() === 0`. |

## Verification Command

```bash
node --v8-pool-size=1 docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs --check
```

## Five-Point Handoffs

### Anti 1 (Release Commander)
1. **New Additive Modules:** [temporalMultiPlateOverlay.js](../../../../backend/private/phiTinh/temporalMultiPlateOverlay.js) and [temporalFormationDynamics.js](../../../../backend/private/trungChau60/temporalFormationDynamics.js) add zero edits to `backend/src/**`, `frontend/src/**`, `backend/test/**` (`696` files), or `docs/planning/**`.
2. **Next Consumer PR Spec:** Follow [CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md](./CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md) §2 to pass `loadPublishedDomainAuthority()` into `preview/temporalEvaluation.js` strictly for calculation-only `MDC-D7/1#D7-LN1` (`1/4` layer `LUU_THAI_TUE` pointer only).
3. **Parallel `DV-1`/`DV-4` Display Contract:** Keep `DV-5_PARALLEL_NAMED_CANDIDATES` and `expertVerified: false` with pending human checks (`HW-06`, `HW3-C-01`, `HW3-C-03`, `HW3-C-06`, `HW3-B-03`).
4. **Continued Holds:** Maintain strict `INERT`/`BLOCKED`/`WITHHELD` holds on `D7-DAU-QUAN` (`11` CAT3E cells), `NGUYET_HAN`, non-natal `D-3`, `29` `TEMPORAL_D7_GATED` cells, `P7-T01..05` prose, and dated-event claims.
5. **Reproducible Check:** Run `build-and-verify.mjs --check` plus `anti3Wave4BaselineAndPublicIsolation.test.mjs`, `backendHardening.test.mjs`, `wave25TestCompleteness.test.mjs`, and `scripts/check-doc-links.mjs`.

### Anti 2 (Knowledge Production)
1. **Contradiction & Precedence Preservation:** `WS1` (natal primary) vs `T1` (transit emphasis co-equal) precedence split is explicitly preserved for future classical sourcing without numeric netting.
2. **Formation Dynamics Guard:** `combo_21` (*Linh Xương Đà Vũ*) and natal formation disruption signals stay `UNRESOLVED` (`D7_INTERPRETATION_NOT_ADOPTED`, `autoPhaCachLabellingForbidden: true`) until source-backed break/rescue rules are authored and reviewed.
3. **Open Classical Research Items:** `E-4b` Tết vs Lập Xuân witness framing for `P7-T01`, `Đồng Hạn` childhood handover (`WPQ-01`), *Toàn Thư* 10-stem `Lưu Lộc` (`U-08`), and primary witnesses for `combo_21` mitigators.
4. **Withheld Temporal Inventory:** `11` CAT3E Đẩu Quân cells, `29` `TEMPORAL_D7_GATED` supporting cells, `P7-T01..05`, and `NGUYET_HAN` remain withheld pending contract and editorial gates.
5. **Evidence Honesty:** Zero primary source authentication, rights clearance, or human expert verification was fabricated.
