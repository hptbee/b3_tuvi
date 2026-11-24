# Wave-14 Cross-School Tứ Hóa, Phi Tinh & `Lai Nhân Cung` Hardening Audit

> [!CAUTION]
> **Mandatory Governance & Non-Activation Locks**
> - `publication`: `"WITHHELD"` | `editorialRelease`: `"WITHHELD"`
> - `sourceAuthentication`: `"UNRESOLVED"` | `rights`: `"UNRESOLVED"`
> - `interpretationAllowed`: `false` | `narrativeOutputAllowed`: `false` | `runtimeActivated`: `false`
> - `temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"` | `expertVerified`: `false`
> - `winnerProfileId`: `null` | `decisionOutcome`: `"AI_NO_DECISION"` (zero silent school selection)
> - **Default B3 runtime untouched:** [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json) (`LF sha256: 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494`) and [`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json) (`LF sha256: b6688669eaa12d6bef8a4f0b3f50ee6194302bf1c2913300a9693f7c6da75ac8`, `profileSetSha256: c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea`) remain byte-identical.

---

## 1. Deliverables & Scope

This Wave-14 Workstream C audit and hardening package inspects, verifies, and hardens all private `Phi Tinh` / cross-school `Tứ Hóa` / `Lai Nhân Cung` / temporal boundary modules under `backend/private/phiTinh/` without modifying `backend/src/**`, activating `D-3` temporal or `D-7`, or promoting research profiles into runtime authority.

| Deliverable | Role |
| --- | --- |
| [`cyclesAndRelations.js`](../../../../backend/private/phiTinh/cyclesAndRelations.js) | Remediated `DEF-PT-W14-01`, `DEF-PT-W14-03`, `DEF-PT-W14-04` (4-school matrix row integrity, `Tân` dispute metadata parity, natal lunar-year boundary uncertainty propagation, strict catalog carrier star & derived `tuHoaAxis` geometry checks). |
| [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js) | Remediated `DEF-PT-W14-02` & `DEF-PT-W14-05` (incoming non-birth-stem carrier bounds check, co-located disputed incoming carrier non-collapse, malformed star rejection, conflicting profile auditor `auditConflictingTuHoaProfileDefinitions`, silent-winner & subsetting guards). |
| [`flyingAndGraph.js`](../../../../backend/private/phiTinh/flyingAndGraph.js) | Remediated `DEF-PT-W14-03` & `DEF-PT-W14-04` (pre-Tết lunar-year boundary uncertainty propagation, custom profile 4-distinct-carrier enforcement, strict chart/star/Mệnh structural validation). |
| [`temporalAndThreePlate.js`](../../../../backend/private/phiTinh/temporalAndThreePlate.js) | Remediated `DEF-PT-W14-03` (propagates `UNRESOLVED` / `LUNAR_YEAR_BOUNDARY_UNCERTAIN` across `Đại Vận`, `Tiểu Vận` / `Lưu Tinh`, and `Trung Châu` three-plate evaluation when natal `isB3LunarYearUncertain(input)` holds, preserving per-evaluator envelope cleanliness). |
| [`index.js`](../../../../backend/private/phiTinh/index.js) | Remediated `DEF-PT-W14-05` (complete barrel re-exports across all 5 `backend/private/phiTinh` modules). |
| [`build-and-verify.mjs`](build-and-verify.mjs) | Deterministic generator and `--check` drift verifier for `phi-tinh-hardening-audit.v1.json`. |
| [`phi-tinh-hardening-audit.v1.json`](phi-tinh-hardening-audit.v1.json) | Digest-bound (`artifactSha256: 0908ee05ca1319e41eb5b71a61795616b79008e75ab8b493eaa9c9128bfe6777`) audit covering all 6 required verification dimensions. |
| [`phiTinhWave14Hardening.test.mjs`](../../../../backend/test/phiTinhWave14Hardening.test.mjs) | Comprehensive `node --test` hardening suite verifying all 6 dimensions, all 5 defect regressions, and public/private isolation. |

Cross-checked read-only specifications and prior Wave-12 artifacts:
- [`tuHoaProfiles.js`](../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js), [`d3TuHoa.js`](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js), [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js)
- [`research-wave12/tuhoa-phitinh-cross-school/README.md`](../../research-wave12/tuhoa-phitinh-cross-school/README.md) (`cross-school-tuhoa-matrix.v1.json` `artifactSha256: 3179ba921a2dd53580f8215d475e659218e31e77fec98e754ddec72d50e5d827` verified unchanged)
- [`v3-d3-tuhoa-authority/MATRIX.md`](../../../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md), [`targeted-closure-v1/r2-tuhoa/FINDINGS.json`](../../../knowledge/research/targeted-closure-v1/r2-tuhoa/FINDINGS.json), [`tu-hoa-phi-tinh-temporal-v1/README.md`](../../classical-source-research/tu-hoa-phi-tinh-temporal-v1/README.md)

---

## 2. Six-Dimension Verification Findings

### Dimension 1 — 10-Stem `Tứ Hóa` Cross-School Matrix & Content Hashes
- Verified all `10` Heavenly Stems (`Giáp..Quý`) × `4` slots (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) = `40` cells across all `10` source-attributed profiles (`5` committed in `profiles.v1.json` + `5` inert comparative research profiles; `matrixSha256: 9dafec3fcaf1e2af57bdda2a54d40f03a8292ccdbac4204d3f26803925d623eb`) and across the 4-school summary table (`vn_toan_thu`, `vn_tan_bien`, `trung_chau`, `bac_phai_kham_thien`).
- All `9` complete 40-cell profiles and all `40` 4-school stem rows (`4` schools × `10` stems) strictly satisfy `Set(row).size === 4` (4 distinct carrier stars per stem).
- **Exact Divergence Classification:**
  - **5 Consensus Stems (`34/40` agreed cells across all 9 complete profiles):** `Giáp`, `Ất` (`Ất:hoa_khoa = tu_vi` unanimous; NAJ W1 `v2_f0066 L` worked chart anomaly recorded as witness note), `Bính`, `Đinh`, `Kỷ` (Ming W1 `w1_juan3_K.txt:53` `[己/巳]` glyph corroborated as `己` by Qing `WS2 L80`).
  - **3 Primary B3 `D-3` Disputed Stems (`4/40` B3 cells):**
    - `Canh` (`hoa_khoa`, `hoa_ky`): 4 complete permutations (`GYWYT`, `GYWTX`, `GYWFT`, `GYWTY`).
    - `Tân` (`hoa_quyen` only; `hoa_khoa = van_khuc` is unanimous): `thien_luong` (*Tân Biên* `T1 §8.23`) vs `thai_duong` (*Toàn Thư* W1/WS2, Trung Châu, Bắc Phái, `RUNTIME_ENGINE`).
    - `Nhâm` (`hoa_khoa`): `thien_phu` (*Toàn Thư* W1/WS2, Trung Châu) vs `ta_phu` (*Tân Biên* `T1`, `iztro`, `RUNTIME_ENGINE`, Bắc Phái Khâm Thiên).
  - **2 Extended Secondary Cross-School Disputed Stems (`+2/40` cells -> `6/40` total extended):**
    - `Mậu` (`hoa_khoa`): `huu_bat` (all 5 B3 profiles & Bắc Phái; W1/WS2 bare `弼`) vs `thai_duong` (Trung Châu Vương Đình Chi).
    - `Quý` (`hoa_khoa`): `thai_am` (all 5 B3 profiles & Bắc Phái) vs `thai_duong` (secondary Trung Châu / SHB `SHB_ARR_GPJYT2`).
  - **Partial Attestation Preserved:** `bac-phai-kham-thien-attested-partial` preserves `21/40` B3-attested cells and `19/40` `UNRESOLVED_OR_GATED` cells (`BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED`), producing `17` 10-way agreed + `6` disputed + `17` unresolved across all 10 profiles without fabricating unattested Khâm Thiên assignments.

### Dimension 2 — School-Dependent Carrier Placements & 18-Core vs 93-Star Isolation
- Verified absolute carrier placement across `10` real `ENGINE_CAST` charts spanning every birth-year stem `Giáp(0)..Quý(9)`. Consensus stems (`Giáp`, `Ất`, `Bính`, `Đinh`, `Kỷ`) resolve `UNANIMOUS_ACROSS_PROFILES`; disputed stems (`Mậu`, `Canh`, `Tân`, `Nhâm`, `Quý`) resolve `DISPUTED_PROFILE_DEPENDENT` with explicit per-profile `divergenceDeltasFromRuntime`.
- Verified **Khâm Thiên 18-core** (`KHAM_THIEN_18_CORE_STAR_IDS`, 14 `chinh_tinh` + `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`) vs **93-star Tam Hợp / Phi Tinh** (`PHI_TINH_TAM_HOP_FULL_MAJOR_AUX`):
  - Core auxiliaries (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`) resolve to identical target branches in both modes, while `BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET` strips `targetAuxiliaryMetadata` (`null`) and `PHI_TINH_TAM_HOP_FULL_MAJOR_AUX` retains auxiliary brightness/category metadata.
  - Non-18 stars (`loc_ton`, `thien_ma`, `hoa_tinh`, `kinh_duong`, etc.) return `UNRESOLVED_UNMAPPED_CARRIER` (`UNMAPPED_IN_KHAM_THIEN_CORE`) in 18-star mode and `RESOLVED` in 93-star mode.
  - Absent or duplicated natal carriers fail closed (`UNRESOLVED_ABSENT_CARRIER` / `CARRIER_STAR_OCCUPANCY_AMBIGUOUS_OR_ABSENT`); malformed star records fail closed (`INVALID_PALACE_STARS` / `INCOMPLETE_OR_INVALID_CHART`).

### Dimension 3 — Exhaustive 120 `Lai Nhân Cung` Structural States & `Ngũ Hổ Độn` Proof
- Exhaustively verified all `10` birth-year stems × `12` `Mệnh` branches = `120` states (`states120Sha256: 1243c1c93db32242d124aea06cc499ba9db77445d5d15d86dc01bca48ae7f347`), plus all `1,440` (`120 × 12`) palace-stem cells against `modernMajorStem()`.
- **First-Principles `Ngũ Hổ Độn` Stem-Sharing & `Tí`/`Sửu` Exclusion Proof:**
  - `canDan = (2 * birthYearStemIndex + 2) % 10` at `Dần(3)`; branch offset `k = (branchId + 9) % 12` places `Dần(3)` at `k = 0`, `Mão(4)` at `k = 1`, ..., `Hợi(12)` at `k = 9`, `Tí(1)` at `k = 10`, and `Sửu(2)` at `k = 11`.
  - Because `10 ≡ 0 (mod 10)` and `11 ≡ 1 (mod 10)`, **`Tí(1)` (`k = 10`) always shares its palace stem with `Dần(3)` (`k = 0`)** and **`Sửu(2)` (`k = 11`) always shares its palace stem with `Mão(4)` (`k = 1`)** across all 10 birth-year stems (`10/10` verified).
  - Solving `(2y + 2 + k) ≡ y (mod 10)` gives `k ≡ (8 - y) mod 10`. A naive 12-branch equality scan hits two palaces if and only if `(8 - y) mod 10 ∈ {0, 1}`, i.e.:
    - **`Tân` (`y = 7`, `k ∈ {1, 11}`):** naive hits `[2, 4]` (`Sửu`, `Mão`); `Sửu(2)` is excluded -> canonical `Lai Nhân Cung = Mão(4)` (`12/12` `Tân` states).
    - **`Nhâm` (`y = 8`, `k ∈ {0, 10}`):** naive hits `[1, 3]` (`Tí`, `Dần`); `Tí(1)` is excluded -> canonical `Lai Nhân Cung = Dần(3)` (`12/12` `Nhâm` states).
    - **All other 8 stems (`Giáp..Canh`, `Quý`):** `k ∈ {2..9}` (`Thìn(5)..Hợi(12)`), unique single branch hit (`0` `Tí`/`Sửu` collisions).
  - Canonical bijection `LAI_NHAN_BRANCH_BY_STEM = [11, 10, 9, 8, 7, 6, 5, 4, 3, 12]` maps `Giáp(0)..Quý(9)` one-to-one onto `{3..12}` (`0/120` states in `Tí(1)` or `Sửu(2)`).
  - Partition invariants across all `120` states: `60` `NOI_CUC` (`10` `NOI_CUC_TU_LAP_MENH` + `50` `NOI_CUC_INTERNAL_SPHERE`) + `60` `NGOAI_CUC` (`NGOAI_CUC_EXTERNAL_RELATIONAL`), `40` `Tứ Chính Vị` (`menh`, `dien_trach`, `thien_di`, `tu_tuc`), and `120/120` symmetric `Nhất Lục Cộng Tông` (`1↔6` `menh↔tat_ach`, `tai_bach↔no_boc`, `quan_loc↔huynh_de`, `dien_trach↔phu_the`, `phuc_duc↔tu_tuc`, `phu_mau↔thien_di`).

### Dimension 4 — Outgoing/Incoming Flying Geometry, Self-Transformations & Multi-Hop Chains
- Verified `1-7` opposition involution `oppositeBranch17(oppositeBranch17(b)) === b` (`b != opp`) across all `12/12` branches.
- Verified `Tự Hóa Ly Tâm` (`to === from`), `Đối Cung Hướng Tâm` (`to === opposite17(from)`), `Xung` (`xungDoiCungBranchId = opposite17(to)`), `Chiếu` (`CROSS_PALACE`), `Lộc Xuất` / `Kỵ Xuất`, and `Phi Nhập Bất Xuất` vs `DISCHARGED_BY_TARGET_TU_HOA`.
- Verified multi-hop `Lộc Chuyển Kỵ` / `Lộc Tùy Kỵ Tẩu` (`12` `Lộc -> Kỵ` transfers per complete 48-edge chart) and `Kỵ Chuyển Kỵ` (`MAX_CHAIN_DEPTH = 12` closed-cycle termination on 1/2/5/12-branch functional rings, plus deterministic `TRUNCATED_MAX_HOPS` / `MAX_HOP_GUARD_ABORT` when `maxHops < cycleLength`).
- Verified zero silent drop of missing, duplicated, or `null` carrier stars across both chart-level and raw edge-list analyzers (`DEF-PT-W14-02`, `DEF-PT-W14-04`).

### Dimension 5 — Natal vs Temporal Boundaries (`D-3` / `D-7`) & Calendar Uncertainty Propagation
- Verified `MDC-D3/1#L-10` accepts `NATAL` across all 5 pinned B3 profiles and blocks all `11` non-natal layers (`DECADE`, `DAI_HAN`, `DAI_VAN`, `LUU_NIEN`, `ANNUAL`, `TIEU_HAN`, `TIEU_VAN`, `LUU_NGUYET`, `LUU_NHAT`, `LUU_THAI_TUE`, `PHI_HOA`) with `TU_HOA_DECADAL_OUT_OF_SCOPE`.
- Verified all `20` temporal / three-plate conventions in `validateTemporalPhiTinhAuthority` and all `6` `D-7` hooks remain `INERT_RESEARCH_SPEC_ONLY` (`runtimeActivated: false`, `d7Adopted: false`), rejecting forged `{ d7Adopted: true, activateTemporal: true, approved: true, runtimeActivated: true }` capability payloads.
- Verified dated-event prediction refusal (`REFUSED_DATED_EVENT_CLAIM` / `DATED_EVENT_CLAIM_REFUSED`), leap-month `DV-1` day-1 (`BLOCKED` / `LEAP_MONTH_NATAL_CONVENTION_CONFLICT`) vs day-15 (`SUPPORTED_WITH_CONVENTION`) and `DV-4` branch-only independence (`branch_placed`), pre-Tết (`2026-02-16` -> `Ất Tị`, age `36`) vs Tết (`2026-02-17` -> `Bính Ngọ`, age `37`), and natal lunar-year boundary uncertainty propagation (`2117-02-01` & `{ calendarBoundaryUncertain: true }` -> `UNRESOLVED` / `LUNAR_YEAR_BOUNDARY_UNCERTAIN` across all 10 natal/temporal entrypoints).

### Dimension 6 — Conflicting Profile Definitions & Zero Silent Winner Selection
- Verified `auditConflictingTuHoaProfileDefinitions` preserves all `DISPUTED_PROFILE_DEPENDENT` (`6` cells) and `UNRESOLVED` (`17` cells when partial Khâm Thiên is included) states with `winnerProfileId: null` and `decisionOutcome: "AI_NO_DECISION"`.
- Verified `13` negative adversarial profile checks fail closed: `MISSING_PROFILE_CONTENT_PIN`, `CONTENT_SHA256_MISMATCH`, `DUPLICATE_PROFILE_ID` (case-insensitive), `INVALID_PROFILE_ID`, `DUPLICATE_CARRIER_IN_STEM_ROW`, `INVALID_CARRIER_STAR` (non-18-core carrier), `B3_PINNED_PROFILE_TAMPERED` (exact and case-altered IDs), `RESEARCH_PROFILE_RUNTIME_PROMOTION_FORBIDDEN`, `MISSING_PINNED_D3_PROFILE` (subsetting away pinned `D-3` profiles), `INCOMPLETE_CROSS_SCHOOL_PROFILE_SET` (omitting any of the 10 full cross-school profiles in `options.profileIds`), and `AUTHORITY_SPOOFING_FORBIDDEN` (`preferredProfileId` / silent-winner injection and `sourceAuthentication: "AUTHENTICATED"` / `rights: "CLEARED"` spoofing).

---

## 3. Concrete Defects Found & Remediated in `backend/private/phiTinh/**`

| Defect ID | Severity | File(s) | Root Cause & Verified Fix |
| --- | --- | --- | --- |
| `DEF-PT-W14-01` | **HIGH** | [`cyclesAndRelations.js`](../../../../backend/private/phiTinh/cyclesAndRelations.js) | `CROSS_SCHOOL_TU_HOA_TABLE` contained illegal duplicate carriers in single stem rows (`trung_chau.Mậu` had `thai_am` twice instead of `thai_duong` at `hoa_khoa`; `trung_chau.Quý` had `pha_quan` twice instead of `thai_duong` at `hoa_khoa`), scrambled `vn_toan_thu` vs `vn_tan_bien` vs `trung_chau` rows on `Canh`/`Tân`/`Nhâm` (`vn_toan_thu.Nhâm` had `ta_phu` instead of `thien_phu`; `vn_tan_bien.Tân` had `thai_duong` instead of `thien_luong`; `vn_tan_bien.Nhâm` had `thien_phu` instead of `ta_phu`; `vn_tan_bien.Canh` had `GYWTY` instead of `T1 §8.23` `GYWYT`), and `DISPUTED_STEM_METADATA.Tân` falsely listed unanimous `hoa_khoa` (`van_khuc`) as disputed. Fixed all rows/metadata and added runtime 4-distinct-carrier + `computedDisputedSlots` parity checks. |
| `DEF-PT-W14-02` | **HIGH** | [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js) | In `analyzeLaiNhanFlyingGeometryAcrossProfiles`, incoming edge scanning accessed `indexed.starPlacements.get(carrierStarId)[0].palace` without `hits.length === 1` validation (throwing an uncaught `TypeError` when a non-birth-stem carrier such as `van_xuong` was absent and silently taking `hits[0]` if duplicated), and `edgeAgreementStatus` checked only `missingProfiles.length === 0`, falsely collapsing to `UNANIMOUS_ACROSS_PROFILES` when two *different* disputed carriers co-located on `Lai Nhân Cung` (reproduced on real cast charts `1991-02-16 12:00` Tân Mùi `Mão(4)` `LY_TAM` self-edge `thai_duong`+`thien_luong`, and `1984-01-04 04:00` Quý Hợi `Hợi(12)` incoming `Mậu:hoa_khoa` `huu_bat`+`thai_duong`). Also hardened `indexChartOccupancy` to reject malformed star entries (`INVALID_PALACE_STARS`) instead of skipping them via `continue`. |
| `DEF-PT-W14-03` | **MEDIUM** | [`flyingAndGraph.js`](../../../../backend/private/phiTinh/flyingAndGraph.js), [`temporalAndThreePlate.js`](../../../../backend/private/phiTinh/temporalAndThreePlate.js), [`cyclesAndRelations.js`](../../../../backend/private/phiTinh/cyclesAndRelations.js), [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js) | On pre-Tết ambiguous birth dates in `b3LunarYearUncertainDates()` (e.g., `2117-02-01`, resolved via `isB3LunarYearUncertain(chart.input)` / `calendar.certainty === "BOUNDARY_UNCERTAIN"` / `lunar.yearBoundaryUncertain === true` / `{ calendarBoundaryUncertain: true }`), `flyingAndGraph.js`, `temporalAndThreePlate.js`, and `inspectCrossSchoolTuHoaStemMatrix(chart)` previously emitted settled results while `verifyTuHoaPhiTinhCrossSchoolMatrix` coerced `LUNAR_YEAR_BOUNDARY_UNCERTAIN` to `BLOCKED`. Propagated `status: "UNRESOLVED", reasonCode: "LUNAR_YEAR_BOUNDARY_UNCERTAIN"` consistently across all 10 natal/temporal entrypoints. |
| `DEF-PT-W14-04` | **MEDIUM** | [`flyingAndGraph.js`](../../../../backend/private/phiTinh/flyingAndGraph.js), [`cyclesAndRelations.js`](../../../../backend/private/phiTinh/cyclesAndRelations.js) | Hardened `normalizeSingleEdge`, `detectPhiHoaStructuralPatterns`, and `traceKyChuyenKyFromEdges` to reject `RESOLVED` edges with missing/null/non-catalog `starId`; enforced `Set(row).size === 4` in `validateCustomProfileRows`; hardened `validateChartStructureAndStems` and `resolvePalaceStemsAndLaiNhan` against malformed star records and arbitrary non-chart objects; derived and cross-checked `LY_TAM` / `HUONG_TAM` directly from branch geometry in `detectPhiHoaStructuralPatterns`. |
| `DEF-PT-W14-05` | **LOW/MED** | [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js), [`index.js`](../../../../backend/private/phiTinh/index.js) | Added `auditConflictingTuHoaProfileDefinitions` (with case-insensitive `B3_PINNED_PROFILE_TAMPERED` protection), rejected silent-winner preference keys (`preferredProfileId`, `selectedProfileId`, `winner`, `promoteResearchProfile`, `sourceAuthentication: "AUTHENTICATED"`, `rights: "CLEARED"`, etc.) and incomplete `profileIds` subsets (`MISSING_PINNED_D3_PROFILE` / `INCOMPLETE_CROSS_SCHOOL_PROFILE_SET`), and re-exported all `crossSchoolTuHoaMatrixExt.js` symbols from `backend/private/phiTinh/index.js`. |

---

## 4. Unresolved Classical Disputes & Anti 1 / Anti 2 Handoffs

### Unresolved Classical Source Checks Preserved (`AI_NO_DECISION`)
- **`HW-01` / `HWF-13` / `HW31-B-03`:** Ming `W1` *Định Niên Can Tứ Hóa* `Canh` `GYWTX` vs `W1` 卷五 `戌` palace list (`thien_dong` Khoa / `thai_am` Kỵ) vs Qing `WS2` `GYWYT`.
- **`HW-09` / `A2-ESC-01`:** *Tử Vi Đẩu Số Tân Biên* (`T1 §8.23`) `Tân:hoa_quyen = thien_luong` single-witness physical print collation check.
- **`TSV-02` / `DR-T20`:** Primary Trung Châu Vương Đình Chi (`Mậu:hoa_khoa = thai_duong`, `Canh = GYWFT`) and Lục Bân Triệu / SHB (`Quý:hoa_khoa = thai_duong`) witness authentication.
- **`BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED`:** `19/40` unattested cells in `bac-phai-kham-thien-attested-partial` remain `UNRESOLVED_OR_GATED` pending primary Khâm Thiên Tứ Hóa corpus ingestion.
- **`HW3-B-03`:** Classical `W1` gender-independent *Tràng Sinh* direction vs modern Yin-Male / Yang-Female reversal (`TRANG_SINH_DIRECTION_DISPUTED`).

### Anti 1 (`backend/src/**`) Inspection & Handoff Status
- **Zero defects found in read-only `backend/src/knowledge/tuHoa/**`, `backend/src/data/tuHoaMap.json`, or `backend/src/knowledge/semantics/domainContracts/{d3TuHoa.js,d7Temporal.js}`.** `profilePinsProblem() === null` and `verifyRuntimeEngineProfile().ok === true`.
- **Non-blocking representation note (`backend/src/engine/normalizeChart.js` `L120–167`):** `normalizeChart` emits abbreviated 1-character stem prefixes in `palace.fullCanChi` (e.g., `"G.Tí"`, `"B.Dần"`) without structured `palace.canIndex` or full `palace.stemName`. Private `resolvePalaceStems()` reconstructs and verifies full `canIndex` + `stemName` deterministically; if future Anti 1 runtime work exposes palace stems publicly, adding integer `palace.canIndex` alongside `fullCanChi` will avoid prefix-ambiguous display parsing (`B.` = `Bính` vs `Đ.` = `Đinh`, `T.` = `Tân` vs `M.` = `Mậu`).

---

## 5. Verification Commands

```bash
node --test backend/test/phiTinhWave12CrossSchool.test.mjs backend/test/phiTinhWave14Hardening.test.mjs backend/test/phiTinhCyclesAndRelations.test.mjs backend/test/phiTinhGraph.test.mjs backend/test/phiTinhLaiNhan.test.mjs backend/test/temporalAndThreePlate.test.mjs backend/test/anti3PhiTinhAdversarial.test.mjs backend/test/formationCrossSchoolParity.test.mjs
node docs/engineering/research-wave14/phi-tinh-cross-school-hardening/build-and-verify.mjs --check
node docs/engineering/research-wave12/tuhoa-phitinh-cross-school/build-and-verify.mjs --check
npm run docs:links
```
