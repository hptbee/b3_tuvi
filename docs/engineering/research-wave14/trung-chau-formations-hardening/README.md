# Wave-14 Trung Châu & Classical Formations Correctness & Hardening Audit (`b3.research-wave14.trung-chau-formations-hardening-audit/1`)

> **Governance & Epistemic Locks (`PRIVATE` / `WITHHELD`):**
> `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `editorialRelease: "WITHHELD"` | `publication: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `expertVerified: false` | `schoolProfileIsolation: "ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI"` | `scoring: "NONE"` | `netting: false`.
> `D-2`, `D-4`, `D-5`, and `D-7` remain strictly unactivated; `backend/src/**` (`formationsV3/*`) remains strictly unmodified (`READ-ONLY` audit).

This Wave-14 Workstream B package audits all `48 / 63` privately modeled formations (`36` unique combinations across `46` definitions in read-only `formationsV3` + `12` definitions `WF12-01`..`WF12-12` in private [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js)), fixes `12` concrete private defects across `backend/private/trungChau60/**` and `backend/private/formationsV3Ext/**`, reconciles Wave 12's contaminated `W12-06-COND` witness, verifies `57` real `ENGINE_CAST` witnesses (`43` Wave-12 baseline + `14` Wave-14 hardening witnesses), and documents `3` read-only Anti 1 handoffs and `15` unencoded formation evidence gaps for Anti 2 with zero invented rules.

---

## 1. Exact Coverage Summary (Before & After Wave 14)

| Layer / Scope | Before Wave 14 | After Wave 14 | Public Exposure / Prose Eligible | Notes |
|---|---:|---:|---:|---|
| Read-only `formationsV3` ([definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js), [catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js), [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js)) | `46` defs (`36` combos) | `46` defs (`36` combos) | `0` | `8 COMPLETE`, `17 INCOMPLETE`, `21 CONFLICT`; `0` source digest drift; `3` read-only Anti 1 handoffs recorded |
| Private Wave-12 / Wave-14 ([wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js)) | `12` defs (`12` combos) | `12` defs (`12` combos) | `0` | `24 / 24` primary span LF SHA-256 verified; `0` overlap with `formationsV3` |
| **Combined Privately Modeled Unique `combo_*`** | **`48 / 63`** | **`48 / 63`** | **`0`** | Zero rule invention on disputed/incomplete sources |
| **Unencoded `combo_*` Remaining (Anti 2 / Owner Gate Handoff)** | **`15 / 63`** | **`15 / 63`** | **`0`** | Every remaining entry audited & classified below |
| **Verified Real `ENGINE_CAST` Formation Witnesses** | `43` (`1` contaminated) | **`57`** (`43` clean + `14` new) | `0` | Plus `44` minimal-perturbation V3-ext witness pairs |

---

## 2. Concrete Private Defects Found & Fixed (`DEF-W14-01`..`DEF-W14-12`)

| Defect ID | File(s) Modified | Root Cause | Hardening Fix & Regression Witness |
|---|---|---|---|
| `DEF-W14-01` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js), [formationStatesAndVariants.js](../../../../backend/private/trungChau60/formationStatesAndVariants.js) | `validateAndIndexWave12Chart` omitted canonical 14-major `(tuviRing, phuRing)` 144-state orbit topography checks, duplicate `functionId` rejection, and `isThan` uniqueness / `menhPalaceId` / `thanPalaceId` consistency checks; both Trung Châu state modules also omitted `isB3LunarYearUncertain(chart.input)` checks on pre-Tết ambiguous dates and `sourceAuthentication`/`rights` spoof keys. | Added `ORBIT_EXPECTED_MAJORS_BY_KEY` topography validation (`CHART_ORBIT_TOPOGRAPHY_INCONSISTENT`), 12-unique `functionId` check, `thanPalaces.length <= 1` + `menhPalaceId`/`thanPalaceId` agreement, `isB3LunarYearUncertain(chart.input)` fail-closed `CALENDAR_CERTAINTY_NOT_COMPUTED`, and `sourceAuthentication`/`rights` spoof rejection. |
| `DEF-W14-02` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | In `WF12-01` (Tử Phủ Vũ Tướng), `CUU_GIAI_RESTORED` checked `targetLucSat === 0 && tptcLucSat === 1` inside `activeBreakers.length > 0` (`targetLucSat > 0 \|\| tptcLucSat >= 2 \|\| hoa_ky`), making `CUU_GIAI_RESTORED` 100% unreachable dead code; `BIEN_CACH` also lacked a real `ENGINE_CAST` witness. | Enabled `RST_TA_HUU_LOC_CONTAINMENT` when `Tả+Hữu` and `Lộc` contain 1 non-Không-Kiếp target Sát or 2 external lateral Sát with zero `Hóa Kỵ` (`bothBreakAndRescuePreserved: true`); added `W14-01-RST` (`1973-06-11 08:00`) and `W14-01-BIEN` (`1974-01-23 16:00`). |
| `DEF-W14-03` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | In `WF12-02` (Sát Phá Tham), dual `Địa Không + Địa Kiếp` in external `TPTC` bypassed `BRK_03_KHONG_KIEP`; `BRK_03_KHONG_KIEP` was suppressed whenever `Tứ Sát` co-occurred; `RST_01` rescued irreversible `W1 E:100` (`Liêm + Sát + Kỵ` on target) and direct/opposite `Hóa Kỵ` clashing `Lộc Tồn`; `targetAnchor: "than"` emitted `CORE_SAT_PHA_THAM_NOT_IN_MENH`. | Triggered `BRK_03_KHONG_KIEP` on target Không/Kiếp or dual TPTC Không+Kiếp without suppression, blocked `RST_01` on `W1 E:100` and target/opposite `Hóa Kỵ` clash, and emitted `CORE_SAT_PHA_THAM_NOT_IN_THAN` on `than` (`W14-02-THAN-NEG`). |
| `DEF-W14-04` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | In `WF12-03` (Nhật Chiếu Lôi Môn), `activeTptcSat.length >= 2` pushed `BRK_01_LUC_SAT` yet fell through to `THANH_CACH` on DAY births; matching via `quan_loc` falsely reported `targetAnchor: "menh"` and Mệnh's branch/system metadata. | Routed `activeTptcSat.length >= 2` to `PHA_CACH_BROKEN` (`W14-03-DUAL-SAT-BRK`, `1970-05-05 12:00`) and reported `targetAnchor: "quan_loc"`, `targetBranchId: 4`, `SYS_06_thai_duong_thien_luong_卯酉` when matched via Quan Lộc (`W14-03-QUAN-POS`, `1972-06-01 12:00`). |
| `DEF-W14-05` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | In `WF12-04`/`WF12-05` (Hỏa/Linh Tham), `LUC_BAN_TRIEU` omitted `(seatInTuMo \|\| seatInTy) && !fireCoResident`, falsely turning non-Tứ-Mộ Tham Lang charts with Hỏa/Linh in Tam Hợp into `entryHeadMatched: true` + `PHA_CACH_BROKEN` (and comparative `UNRESOLVED`); `allowTy` excluded `VUONG_DINH_CHI`, making Vương `Tý` `PHA_CACH_CONDITIONAL` dead code. | Scoped `LUC_BAN_TRIEU` external-fire break to `(seatInTuMo \|\| seatInTy) && !fireCoResident` (`W14-04-NON-TUMO-LUC-NEG`) and enabled `allowTy` for `WF12-05` so Vương at `Tý` emits `PHA_CACH_CONDITIONAL` (`W14-05-TY-VUONG-COND`, `1977-06-23 12:00`). |
| `DEF-W14-06` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js), [Wave-12 build-and-verify.mjs](../../research-wave12/trung-chau-formations/build-and-verify.mjs) | In `WF12-06` (Thạch Trung Ẩn Ngọc), `tptcLucSat.length >= 2` pushed `BRK_01_LUC_SAT` without routing to `PHA_CACH_BROKEN` (contaminating Wave 12's `W12-06-COND` on Bính `1976-02-05 04:00`, where `locMap` `Bính/Mậu -> Lộc Tồn @ Tỵ` mathematically forces `Kình@Ngọ + Đà@Thìn` onto `Tý/Ngọ` in `100%` of charts); in `WF12-07`, `BRK_01_LUC_SAT` was dropped when `BRK_02_HOA_KY` fired and `W1 F:68` (`科星陷於空劫羊陀之中`) was omitted. | Routed `tptcLucSat >= 2` to `PHA_CACH_BROKEN` (`W14-06-BINH-FORCED-BRK`), reconciled `W12-06-COND` to clean `1979-06-07 12:00` (`MISSING_TAM_HOA_EMERGENCE`), and preserved both `BRK_01_LUC_SAT` and `BRK_02_HOA_KY` + `W1 F:68` Hóa Khoa Sát co-residence in `WF12-07`. |
| `DEF-W14-07` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | In `WF12-08` (Hình Kỵ / Tài Ấm Giáp Ấn), `taiAmFlank` missed `+1` `Thiên Lương` co-hosting `Hóa Lộc`; `Canh` stem ignored Ming `W1`'s `Thiên Tướng Hóa Kỵ` `D-3` dispute on `NAM_PHAI_W1`; `taiAmFlank` rescued irreversible target `Hóa Kỵ`/multi-Sát collapses; unflanked `PHA_CACH_BROKEN` had empty `activeBreakers: []`. | Added `p1Ids` `Thiên Lương + Hóa Lộc` co-residence (`W14-08-LUONG-CO-LOC`), gated `NAM_PHAI_W1` on `Canh` under `D-3` (`W14-08-CANH-W1-D3`), blocked rescue on target `Hóa Kỵ` / `>=2` target Sát, and populated `activeBreakers` (`W14-08-UNFLANKED-BRK`). |
| `DEF-W14-08` | [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) | `WF12-09` matched non-luminary Mệnh palaces across Phản Bối orbits; `WF12-10` bypassed breakers when `Tử Vi + Tả/Hữu` co-hosted `Không/Kiếp/Kỵ` without Tứ Hóa on Tử Vi; `WF12-11` missed `W1 C:75` `Hóa Kỵ` co-residing with `Lộc` in lateral Tam Hợp wings. | Required luminary presence in anchor `TPTC` (`W14-09-NON-LUM-NEG`), triggered hung breakers on any target hung star in `WF12-10` (rescuing only 1 non-Không/Kiếp/Kỵ star), and checked lateral Tam Hợp `Lộc + Hóa Kỵ` co-residence (`W14-11-TAMHOP-LOC-KY-BRK`). |
| `DEF-W14-09` | [formationStatesAndVariants.js](../../../../backend/private/trungChau60/formationStatesAndVariants.js) | `TRANS_03` (Mã Đầu Đới Kiếm) fired alongside target `Thiên Hình` (`BRK_02`) or external lateral `Lục Sát` (`tptcLucSat >= 2`), causing simultaneous `TRANS_03 + PHA_CACH_BROKEN` or erasing multi-wing `BRK_01_LUC_SAT`; `RST_01` rescued irreversible `W1 E:100`, `BRK_04`, and `BRK_05`. | Restricted `TRANS_03` to `tptcLucSat.length === 1 && !targetIds.has("thien_hinh")` and excluded dual TPTC `Không+Kiếp`, `W1 E:100` `Liêm+Sát+Kỵ`, `BRK_04`, and `BRK_05` from `RST_01`. |
| `DEF-W14-10` | [index.js](../../../../backend/private/trungChau60/index.js) | Private `trungChau60` barrel omitted re-exports of `wave12FormationsExt.js`. | Re-exported all frozen constants, verifiers, and evaluators from `wave12FormationsExt.js`. |
| `DEF-W14-11` | [evaluateExt.js](../../../../backend/private/formationsV3Ext/evaluateExt.js) | `evaluateFormationThanhPhaBienV3Ext` failed to silence `breakingConditions`, `rescueConditions`, `variation`, and unresolved evidence holds when `applicabilityStatus === "NOT_APPLICABLE"`, producing simultaneous `NOT_APPLICABLE + BROKEN/RESCUED` or `NOT_APPLICABLE + UNRESOLVED_BREAK`. | Silenced `breakingConditions` to `INTACT`, `rescueConditions` to `NOT_NEEDED`, `variation` to `NONE`, and `hasUnresolvedGatesOrEvidence` to `false` on `NOT_APPLICABLE`. |
| `DEF-W14-12` | [evaluateExt.js](../../../../backend/private/formationsV3Ext/evaluateExt.js), [operatorsGatedExt.js](../../../../backend/private/formationsV3Ext/operatorsGatedExt.js), [operatorsBasicExt.js](../../../../backend/private/formationsV3Ext/operatorsBasicExt.js) | `evaluateFormationThanhPhaBienV3Ext` granted `MIEU_VUONG_HOST_STRENGTH` rescue under closed `D-1` and trusted `RUNTIME_ENGINE` `tu_hoa` placements on disputed stems (`Canh/Tân/Nhâm`) under closed `D-3`; `operatorsGatedExt.js` omitted `chart.thanPalaceId` consistency checks on `target: "than"`; `operatorsBasicExt.js` omitted `isB3LunarYearUncertain(chart.input)` in `extractBirthStemFact`. | Gated `MIEU_VUONG_HOST_STRENGTH` on `d1BrightnessActive === true`, flagged `D-3` (`UNRESOLVED`) when disputed profile carriers touch the anchor triad under closed `D-3`, enforced `thanPalaceId` agreement in `operatorsGatedExt.js`, and enforced `isB3LunarYearUncertain(chart.input)` + `sourceAuthentication`/`rights` spoof guards in `operatorsBasicExt.js`. |

---

## 3. Read-Only `formationsV3` Findings (`Anti 1` Handoffs — Zero Edits to `backend/src/**`)

1. **`A1-FV3-01` — Ambiguous / Missing `isThan` Acceptance on `than` Anchor**
   - **Files:** [chartFacts.js](../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js) (lines `19–41`) and [chartQuery.js](../../../../backend/src/engine/chartQuery.js) (lines `17–19`).
   - **Reproduction:** Mutate a normalized `ENGINE_CAST` chart so `palaces[0].isThan = true` and `palaces[6].isThan = true`; `prepareFormationChart({ chart, provenance: { kind: "ENGINE_CAST" } })` returns `valid: true` and `getPalaceByFunction(chart, "than")` (`palaces.find(p => p.isThan)`) silently picks `palaces[0]`.
   - **Recommended Anti 1 Fix:** Enforce `palaces.filter(p => p?.isThan === true).length === 1` and `chart.thanPalaceId` agreement inside `factConflicts()`, and require unique `isThan === true` in `getPalaceByFunction(chart, "than")`.
2. **`A1-FV3-02` — Negation & Failed-Branch `matchedFacts` Pollution in `evaluateFormationTree`**
   - **File:** [leaves.js](../../../../backend/src/knowledge/semantics/formationsV3/leaves.js) (lines `221` and `238`).
   - **Reproduction:** Evaluating `{ op: "or", items: [{ op: "not", item: { op: "branch", target: "menh", branches: ["Dần"] } }, { op: "branch", target: "menh", branches: ["Dần"] }] }` on a `Mệnh = Dần` chart returns `MATCH`, yet `matchedFacts` includes the negated `NO_MATCH` child `$.items[0].item` because `not` returns `matched: kid.matched` even when `status === NO_MATCH` and `or` `flatMap`s all children. (`formationsV3Ext` preserves V1 parity on `evaluateFormationV3Ext` until Anti 1 updates `leaves.js`.)
3. **`A1-FV3-03` — Mathematically Unreachable (`0 / 518,400`) & Asymmetric Branch Clauses in `catalogV2.js`**
   - **File:** [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) (lines `61–68`, `93`, `139–148`).
   - **Reproduction:** `FD-V05A/B` & `FD-V38A` include `Mệnh = Sửu` with `Thái Dương @ Tý + Thái Âm @ Hợi`, violating `(Sun + Moon) ≡ 4 (mod 12)` (`0 / 518,400` charts); `FD-V48A/B` encode literal `W1` `flank_split(kinh_duong, liem_trinh)` around `thien_tuong`/`quoc_an` (`0 / 518,400` charts); `FD-V12B` (line `93`) restricts `Mệnh` to `["Sửu"]` instead of `["Sửu", "Mùi"]` vs `phu-giai/83`.

---

## 4. Remaining `15 / 63` Unencoded Formations (`Anti 2` & Domain Gate Handoffs)

None of the `15` remaining combinations in `combinations.json` can be promoted to executable rules without either Owner contract adoption (`D-2` / `SP-01` / `D-1` / `D-5` / `D-7`) or `Anti 2` primary source disambiguation. Zero rules were invented:

| `combo_*` | Legacy Name | Classification | Blocking Gates / Primary Evidence Gap (`Anti 2` Handoff) |
|---|---|---|---|
| `combo_17` | Cơ Nguyệt Đồng Lương | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-5`: `W1 F:76` (`寅申四星同會`) vs `T1` (`Thìn/Tuất/Sửu/Mùi` + `VCD` borrowing). |
| `combo_21` | Văn Tinh Ám Củng | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-3`, `SP-01`: `W1` `Ám Củng` (`Nhị Hợp` / flanking) vs `T1` `Tam Hợp` + `Tuần/Triệt` inversion. |
| `combo_23` | Tứ Sát Đồng Cung | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`: `W1 E:103` (`Thất Sát` + `Tứ Sát`) vs literal 4-malefic co-occupancy (`Kình+Đà` never co-occupy). |
| `combo_31` | Phụ Củng Văn Tinh | `UNSUPPORTED_OR_DEPRECATE` | `D-2`: Corrupted title (`輔拱文星`) vs `W1` `文星拱命` (`combo_60` / `FD-C60A/B`) and `輔弼拱主`. |
| `combo_35` | Lộc Mã Bội Ấn | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`: `W1` `Thiên Tướng + Lộc Mã` vs `T1` `Quốc Ấn + Lộc Tồn + Thiên Mã`. |
| `combo_37` | Quần Thần Khánh Hội | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-3`: `W1` requires `Tử Vi` + full `Lục Cát` (`6/6`) without `Sát/Kỵ` vs modern partial subsets. |
| `combo_41` | Kình Dương Nhập Miếu | `DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT` | `D-1`, `D-2`: Omitted from `priority1Unencoded26` (`36 + 26 = 62` accounting gap); conflates `Tứ Mộ` (`phu-giai/111`) with `Ngọ` `Mã Đầu Đới Tiễn` (`W1 C:108-109`); `decisions/kinh-duong-nhap-mieu.json` `sourceDigest` drifts from `span.txt`. |
| `combo_42` | Hình Tù Giáp Ấn | `UNSUPPORTED_OR_DEPRECATE` | `D-2`: Literal `W1` `Liêm Trinh + Thiên Hình` split-flanking `Thiên Tướng` is `0 / 518,400` impossible (`phuRing` fixes `-1=Cự Môn`, `+1=Thiên Lương`); overlaps `FD-V48A/B`. |
| `combo_45` | Nhật Nguyệt Tật Ách | `SAFE_GATED_ON_EXISTING_CONTRACT` | `D-2`, `SP-01`: `W1 D:152` (`日月疾厄命宮空亡`, either luminary + `空亡`) vs B3 both-luminaries conjunct; awaits `SP-01` & `D-2` dual-arm decision. |
| `combo_46` | Tài Lộc Giáp Mã | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-3`: `Vũ Khúc` (`Tài`) + `Lộc` flanking `Thiên Mã` (`Tỵ/Hợi` only, `2/12` orbits) vs `T1` co-occupancy. |
| `combo_47` | Hoa Cái Phùng Không | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `SP-01`: `Hoa Cái` unverified in `W1` formation verses (`T1`/VN folk provenance) + `Không` identity (`Địa Không` vs `Tuần/Triệt` vs `Thiên Không`). |
| `combo_50` | Tuyệt Xứ Phùng Sinh | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-7`: `W1` temporal `Đại Hạn` (`Tràng Sinh = Tuyệt` meeting `Sinh/Vượng/Lộc`) vs natal-only B3 heuristic. |
| `combo_51` | Tam Hợp Hỏa Linh | `UNSUPPORTED_OR_DEPRECATE` | `D-2`: Standalone `Hỏa + Linh` without `Tham Lang` is an adverse `Sát` pattern in `W1`, not an independent formation outside `WF12-04`/`WF12-05`. |
| `combo_52` | Tử Phủ Triều Hồi | `UNSUPPORTED_OR_DEPRECATE` | `D-2`: Non-standard modern variant of `Tử Phủ Triều Viên` (`combo_20` / `FD-C20`). |
| `combo_62` | Quyền Lộc Sinh Phùng | `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | `D-2`, `D-3`: `W1` `Quyền Lộc Tuần Phùng` (`Hóa Quyền + Hóa Lộc` in `Mệnh/TPTC`, `SP-01` `Tuần` homophone ambiguity). |

---

## 5. Artifacts & Deterministic Verification

- **Wave-14 Builder & Verifier:** [build-and-verify.mjs](build-and-verify.mjs)
- **Deterministic Machine-Verifiable Audit (`packageSha256`):** [formations-hardening-audit.v1.json](formations-hardening-audit.v1.json)
- **Reconciled Wave-12 Package:** [wave12-formations-coverage-and-witnesses.v1.json](../../research-wave12/trung-chau-formations/wave12-formations-coverage-and-witnesses.v1.json)
- **Wave-14 Hardening & Regression Suite:** [trungChauWave14FormationsHardening.test.mjs](../../../../backend/test/trungChauWave14FormationsHardening.test.mjs)

Run from worktree root:

```bash
node docs/engineering/research-wave14/trung-chau-formations-hardening/build-and-verify.mjs --check
node docs/engineering/research-wave12/trung-chau-formations/build-and-verify.mjs --check
node --test backend/test/trungChauWave12Formations.test.mjs backend/test/trungChauWave14FormationsHardening.test.mjs backend/test/trungChau60*.test.mjs backend/test/formationsV3Ext*.test.mjs backend/test/anti3FormationExtCompleteness.test.mjs backend/test/anti3TrungChau60Adversarial.test.mjs backend/test/formationCrossSchoolParity.test.mjs
npm run docs:links
```
