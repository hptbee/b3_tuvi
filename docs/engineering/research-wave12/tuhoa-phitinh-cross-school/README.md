# Wave-12 Cross-School Tứ Hóa, Absolute Chart Placement, `Lai Nhân Cung` Flying Geometry & `D-3`/`D-7` Boundary Locks

> [!CAUTION]
> **Mandatory Governance & Epistemic Locks**
> - `publication`: `"WITHHELD"` | `editorialRelease`: `"WITHHELD"`
> - `sourceAuthentication`: `"UNRESOLVED"` | `rights`: `"UNRESOLVED"`
> - `interpretationAllowed`: `false` | `narrativeOutputAllowed`: `false` | `runtimeActivated`: `false`
> - `temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"` | `expertVerified`: `false`
> - `winnerProfileId`: `null` | `decisionOutcome`: `"AI_NO_DECISION"` (zero silent winner selection)
> - **Default B3 runtime untouched:** [`tuHoaMap.json`](../../../../backend/src/data/tuHoaMap.json) (`LF sha256: 9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494`) and [`profiles.v1.json`](../../../../backend/src/knowledge/tuHoa/profiles.v1.json) (`profileSetSha256: c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea`) remain byte-identical.

---

## 1. Deliverables & Architecture Scope

This Wave-12 Track G package builds strictly private, inert structural engineering atop [`d3TuHoa.js`](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js), [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js), [`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js), [`palaceStemsAndLaiNhan.js`](../../../../backend/private/phiTinh/palaceStemsAndLaiNhan.js), [`flyingAndGraph.js`](../../../../backend/private/phiTinh/flyingAndGraph.js), and [`cyclesAndRelations.js`](../../../../backend/private/phiTinh/cyclesAndRelations.js), without duplicating PR #895's carrier-geometry fix in [`crossSchoolComparators.js`](../../../../backend/private/formationParity/crossSchoolComparators.js).

| Deliverable | Role |
| --- | --- |
| [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js) | Pure zero-I/O ESM module implementing the 10-profile × 10-stem cross-school matrix, real `ENGINE_CAST` chart absolute carrier/palace delta comparator, `Lai Nhân Cung` flying transformation geometry across profiles, and `D-3`/`D-7` + dated-event refusal boundary locks. |
| [`build-and-verify.mjs`](build-and-verify.mjs) | Deterministic generator & `--check` drift verifier for `cross-school-tuhoa-matrix.v1.json`. |
| [`cross-school-tuhoa-matrix.v1.json`](cross-school-tuhoa-matrix.v1.json) | Digest-bound (`artifactSha256: 3179ba921a2dd53580f8215d475e659218e31e77fec98e754ddec72d50e5d827`) structural matrix covering 10 explicit profiles, 40 stem×slot cells, 120-state `Lai Nhân` invariants, 13 real `ENGINE_CAST` chart vectors, and 10 adversarial fail-closed vectors. |
| [`phiTinhWave12CrossSchool.test.mjs`](../../../../backend/test/phiTinhWave12CrossSchool.test.mjs) | Automated `node --test` verification suite covering mathematical invariants, module hygiene, co-located carrier preservation, `Lai Nhân Cung` geometry, `D-3`/`D-7` boundary refusal, and artifact zero-drift parity. |

Source-research foundations cited directly (never copied as prose):
- [`tu-hoa-phi-tinh-temporal-v1/README.md`](../../classical-source-research/tu-hoa-phi-tinh-temporal-v1/README.md)
- [`layer3-tuhoa-phitinh-test-vectors-v2/README.md`](../../classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/README.md)
- [`v3-d3-tuhoa-authority/MATRIX.md`](../../../knowledge/research/v3-d3-tuhoa-authority/MATRIX.md)
- [`targeted-closure-v1/r2-tuhoa/FINDINGS.json`](../../../knowledge/research/targeted-closure-v1/r2-tuhoa/FINDINGS.json)

---

## 2. Explicit Source-Attributed Profiles (10 Profiles, Zero Silent Winner)

Every profile is maintained separately with explicit epistemic class, witness locators, pending checks, and SHA-256 row content hash. Every complete 40-cell profile enforces 4 distinct valid carrier stars per stem row (zero duplicate-star rows).

| Profile ID | Family / Tradition | Completeness | Committed in `profiles.v1.json` | Key Stem Signatures & Provenance |
| --- | --- | --- | --- | --- |
| `quanshu-ming-w1-ai` | *Toàn Thư* Ming `W1` (AI) | `40/40` | Yes | `Canh`: `GYWTX` (`thien_dong` Khoa / `thien_tuong` Kỵ; conflicts with W1 卷五 戌 list); `Nhâm`: `thien_phu` Khoa (`HW-01` pending) |
| `quanshu-qing-ws2` | *Toàn Thư* Qing `WS2` | `40/40` | Yes | `Canh`: `GYWYT` (`thai_am` Khoa / `thien_dong` Kỵ); `Nhâm`: `thien_phu` Khoa |
| `t1-tan-bien-8-23` | Nam Phái VN — *Tân Biên* `T1` §8.23 | `40/40` | Yes | `Tân Quyền`: `thien_luong` (single witness; `HW-09` pending); `Canh`: `GYWYT`; `Nhâm`: `ta_phu` Khoa |
| `iztro-nanpai-2f00e2ab` | Modern software (`iztro`) | `40/40` | Yes | Identical 40/40 to `RUNTIME_ENGINE` (`Canh`: `GYWYT`; `Tân Quyền`: `thai_duong`; `Nhâm`: `ta_phu`) |
| `RUNTIME_ENGINE` | B3 Default Casting Table | `40/40` | Yes | Untouched `backend/src/data/tuHoaMap.json`; zero implied interpretive adoption |
| `vn-thien-luong-canh` | Nam Phái VN — Thiên Lương lineage | `40/40` | No (Research) | `Canh`: `GYWTY` (`thien_dong` Khoa / `thai_am` Kỵ); `Tân Quyền`: `thai_duong`; `Nhâm` table `ta_phu` (prose `thien_phu` noted) |
| `trung-chau-vuong-dinh-chi-gywft` | Trung Châu — Vương Đình Chi | `40/40` | No (Research) | Rejects auxiliary Tả/Hữu Tứ Hóa: `Mậu Khoa`: `thai_duong`; `Canh`: `GYWFT` (`thien_phu` Khoa / `thien_dong` Kỵ); `Nhâm Khoa`: `thien_phu` (`TSV-02` / `DR-T20` pending) |
| `trung-chau-luc-ban-trieu-gywty` | Trung Châu — Lục Bân Triệu / secondary | `40/40` | No (Research) | `Mậu Khoa`: `huu_bat` edition split; `Canh`: `GYWTY`; `Nhâm Khoa`: `thien_phu`; `Quý Khoa`: `thai_duong` (`SHB_ARR_GPJYT2`) |
| `bac-phai-kham-thien-attested-partial` | Khâm Thiên Bắc Phái (strict attested) | `21/40` attested, `19/40` `UNRESOLVED_OR_GATED` | No (Research) | Preserves exact B3-attested cells (`Mậu Khoa`: `huu_bat`, `Tân Quyền`: `thai_duong`, `Nhâm Khoa`: `ta_phu`, `Quý Khoa`: `thai_am`) without silently guessing unattested cells |
| `bac-phai-phi-tinh-18-star-ref` | Khâm Thiên / Phi Tinh 18-star ref | `40/40` | No (Research) | Complete 18-star Phi Tinh comparator reference (`Canh`: `GYWYT`, `Mậu Khoa`: `huu_bat`, `Nhâm Khoa`: `ta_phu`); strictly gated out of natal D-3 scope |

### Ten-Stem Dispute Classification

- **Primary B3-committed + cross-school disputed (`3` stems, `4/40` B3 cells):**
  - **`Canh`** (`hoa_khoa`, `hoa_ky`): 4 distinct complete permutations (`GYWYT`, `GYWTX`, `GYWFT`, `GYWTY`).
  - **`Tân`** (`hoa_quyen`): `thien_luong` (*Tân Biên* `T1`) vs `thai_duong` (*Toàn Thư* W1/WS2, Thiên Lương, Trung Châu, Bắc Phái, `RUNTIME_ENGINE`).
  - **`Nhâm`** (`hoa_khoa`): `thien_phu` (*Toàn Thư* W1/WS2, Trung Châu) vs `ta_phu` (*Tân Biên* `T1`, `iztro`, `RUNTIME_ENGINE`, Bắc Phái Khâm Thiên).
- **Extended cross-school secondary disputed (`2` stems, `2/40` additional cells — `6/40` total extended):**
  - **`Mậu`** (`hoa_khoa`): `huu_bat` across all 5 B3 profiles & Bắc Phái (W1/WS2 write bare `弼`) vs `thai_duong` in Trung Châu Vương Đình Chi (`MAU_EDITION_SPLIT`).
  - **`Quý`** (`hoa_khoa`): `thai_am` across all 5 B3 profiles & Bắc Phái vs `thai_duong` in secondary Trung Châu/SHB (`SHB_ARR_GPJYT2`).
- **Unanimous across all 10 profiles (`5` stems, `34/40` extended agreed cells):**
  - **`Giáp`, `Bính`, `Đinh`**: Unanimous across all committed & extended profiles.
  - **`Ất`**: Unanimous (`thien_co`, `thien_luong`, `tu_vi`, `thai_am`; `Ất:hoa_khoa = tu_vi` verified), with paleographic note on NAJ W1 `v2_f0066 L` worked chart.
  - **`Kỷ`**: Unanimous (`vu_khuc`, `tham_lang`, `thien_luong`, `van_khuc`), with paleographic note on Ming W1 `w1_juan3_K.txt:53` ambiguous stem glyph `[己/巳]` corroborated as `己` by Qing `WS2 L80`.

---

## 3. Real `ENGINE_CAST` Chart Placements & `Lai Nhân Cung` Flying Geometry

`compareChartTuHoaPlacementsAcrossProfiles` and `analyzeLaiNhanFlyingGeometryAcrossProfiles` evaluate real `ENGINE_CAST` charts against actual `chart.palaces[].stars` occupancy (never trusting detached `byStarId` indices):

- **Absolute Carrier & Palace Deltas (`13` chart vectors):**
  - Consensus stems (`W12-CHART-01..04`, `W12-CHART-06`) evaluate `UNANIMOUS_ACROSS_PROFILES` across all 4 slots.
  - Disputed stems (`Canh`, `Tân`, `Nhâm`) and extended secondary splits (`Mậu`, `Quý`) evaluate `DISPUTED_PROFILE_DEPENDENT` with explicit `divergenceDeltasFromRuntime` per profile.
  - Co-location vectors (`W12-CHART-08` Canh, `W12-CHART-10` Tân, `W12-CHART-12` Nhâm) prove that even when two distinct carrier stars happen to share the same physical branch on a chart (`coLocatedDifferentCarrierPairs`), `slotAgreementStatus` stays `DISPUTED_PROFILE_DEPENDENT` and never collapses silently.
- **`Lai Nhân Cung` 120-State & Flying Geometry Verification:**
  - All `120/120` `(birthYearStemIndex 0..9 × menhBranchId 1..12)` states resolve strictly inside `Dần(3)..Hợi(12)` (`0` in `Tí(1)`/`Sửu(2)`), exposing exact naive-12-branch repeat collisions on `Tân [2, 4]` and `Nhâm [1, 3]`, balanced `60` `NOI_CUC` / `60` `NGOAI_CUC` and `40` `Tứ Chính Vị` states.
  - Because `Lai Nhân Cung`'s palace stem equals the birth-year stem, outgoing `Phi Hóa` source->target edges (`LY_TAM`, `HUONG_TAM`, `CROSS_PALACE`, `xungDoiCungBranchId`, `crossCucFlow`) propagate cross-school carrier/palace divergences directly on `Canh`, `Tân`, `Nhâm`, `Mậu`, and `Quý` charts.
  - Incoming palace-stem flying edges targeting `Lai Nhân Cung` are tracked separately with `incomingEdgesAreNotLaiNhanDefinition: true`.

---

## 4. `D-3` / `D-7` Natal-vs-Temporal Boundary Locks & Dated-Event Refusal

`evaluateNatalVsTemporalBoundaryLock` enforces live contract gates:
- **`MDC-D3/1#L-10` (`d3TuHoa.js`):** Accepts `layer: "NATAL"` and fails closed (`UNRESOLVED` / `TU_HOA_DECADAL_OUT_OF_SCOPE`) across all 5 pinned B3 profiles for all 11 non-natal layers (`DECADE`, `DAI_HAN`, `DAI_VAN`, `LUU_NIEN`, `ANNUAL`, `TIEU_HAN`, `TIEU_VAN`, `LUU_NGUYET`, `LUU_NHAT`, `LUU_THAI_TUE`, `PHI_HOA`).
- **`MDC-D7/1#D7-LN1` (`d7Temporal.js`):** Verifies all 6 temporal conventions (`DAI_VAN_TU_HOA_MODERN_IZTRO`, `ANNUAL_TU_HOA`, `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`, `DAI_VAN_CLASSICAL_QUANSHU`, `DAI_VAN_MODERN_IZTRO`, `TIEU_VAN_MODERN_IZTRO`) remain `NOT_ADOPTED` / `BLOCKED` under both `null` and forged authority capabilities.
- **Dated-Event Prediction Refusal (`temporalEvaluation.js`):** Refuses dated-event keys (`eventDate`, `predictedDate`, `predictedEvent`, etc.) and dated/certain Vietnamese claim strings (even nested inside `request`) with `REFUSED_DATED_EVENT_CLAIM` / `DATED_EVENT_CLAIM_REFUSED`.

---

## 5. Verification Commands

```bash
node docs/engineering/research-wave12/tuhoa-phitinh-cross-school/build-and-verify.mjs --check
node --test backend/test/phiTinhWave12CrossSchool.test.mjs backend/test/formationCrossSchoolParity.test.mjs
node scripts/check-doc-links.mjs
```
