# Wave-12 Trung Châu & Classical Formations Private Structural Extension (`b3.private.trung-chau-wave12-formations/1`)

> **Governance & Epistemic Locks (`PRIVATE` / `WITHHELD`):**
> `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `editorialRelease: "WITHHELD"` | `publication: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `expertVerified: false` | `schoolProfileIsolation: "ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI"` | `scoring: "NONE"` | `netting: false`.

This Wave-12 Track F package implements a strictly private, non-scoring, deterministic formation state evaluator and geometric verifier in [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) covering `12` classical formations (`WF12-01`..`WF12-12`) that were previously unencoded in `formationsV3` and unmodeled as named formation rules in `trungChau60`.

---

## 1. Recomputed Live Coverage (`52093ddc`)

Recomputed directly from committed modules via `computeWave12LiveCoverageSnapshot()` (zero overlap with `FD-P3-28` / `combo_28`):

| Layer / Module | Definitions | Unique `combo_*` Covered | Public Prose Eligible | Notes |
|---|---:|---:|---:|---|
| [definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js) (`V1`) | 7 | 7 | 0 | `FD-01..06`, `FD-P58` |
| [catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js) | 9 | 9 | 0 | `FD-P3-06,18,19,25,27,28,33,54`, `FD-P57` |
| [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) | 30 | 20 | 0 | `18` conflict variants (`9` combos) + `12` captures (`11` combos) |
| **`formationsV3` Trusted Pool Total** | **46** | **36 / 63** | **0** | `27` legacy `combinations.json` entries remain unencoded in core `formationsV3` |
| [starSystemsGeometry.js](../../../../backend/private/trungChau60/starSystemsGeometry.js) + [formationStatesAndVariants.js](../../../../backend/private/trungChau60/formationStatesAndVariants.js) | `60` systems + `12` VCD axes | Generic palace-level state machine only | 0 | Lacks named formation rules & `BRK_07` / full `TRANS_01/05` execution |
| **[wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js) (`Wave 12`)** | **12** | **12** | **0** | `0` overlap with `formationsV3` (`48 / 63` combined unique combinations privately modeled) |

---

## 2. Implemented Formations (`WF12-01`..`WF12-12`)

Every definition pins verbatim primary research spans (`24 / 24` LF SHA-256 `spanLfSha256` & `fileLfSha256` verified on disk) and a canonical `definitionDigest` (`12 / 12`), separates **entry-head scope** from **tail-clause breakers/modifiers/rescues**, models **Major + Supporting** interactions, and keeps **Nam Phái (`W1`) vs Lục Bân Triệu vs Vương Đình Chi** comparative outputs visible (`winnerSelected: null`).

| Key | `combo_*` | Name | Key Mechanics & Cross-School Split |
|---|---|---|---|
| `WF12-01` | `combo_02` | Tử Phủ Vũ Tướng | `TPTC` convergence (`18/144` cells) + `Tả/Hữu + Lộc` vs Vương `Cô Quân` (`PHA_CACH_CONDITIONAL`) vs `Xương/Khúc + Khoa` (`BIEN_CACH`) vs `Lục Sát` (`PHA_CACH_BROKEN` / `CUU_GIAI_RESTORED`) |
| `WF12-02` | `combo_04` | Sát Phá Tham | `W1 F:71-75 / G:85-88` `Triều Đẩu` (`Mệnh/Thân` at `Tý/Ngọ/Dần/Thân`) vs `W1 加殺不是` vs `DR-T20` `TRANS_01` (`Không/Kiếp` alone) vs `W1 E:101` `RST_01` (`Tử/Tướng + Lộc Tồn` containment) |
| `WF12-03` | `combo_10` | Nhật Chiếu Lôi Môn | `Thái Dương` at `Mão` (`tuVi=Ngọ`, `SYS_06` co-hosted with `Thiên Lương`) + `DAY` birth (`Mão..Thân` hours) vs night `D-1` gate (`BRK_07`) + `Mệnh` vs `Quan Lộc` (`W1 C:35`) |
| `WF12-04` | `combo_13` | Hỏa Tham | `TRANS_02` in `Tứ Mộ` (`Thìn/Tuất/Sửu/Mùi`): Lục co-resident vs Vương/W1 `Tam Hợp` vs `W1 F:105` `加羊陀劫空不是` (`PHA_CACH_BROKEN`) |
| `WF12-05` | `combo_14` | Linh Tham | `TRANS_02` in `Tứ Mộ` + `W1 F:94-95` `Tý` (`Mậu/Kỷ` stem) vs Vương `Tứ Mộ` strictness & `Kình/Đà/Không/Kiếp/Kỵ` breakers |
| `WF12-06` | `combo_15` | Thạch Trung Ẩn Ngọc | `Cự Môn` at `Tý/Ngọ` (`SYS_12`) + `Tân/Quý` top tier vs `Bính/Mậu` (`W1 E:77` `BRK_07`) vs `Kình/Đà/Sát/Kỵ` (`W2:292`) + `Tân` `D-3` gate |
| `WF12-07` | `combo_16` | Tam Kỳ Gia Hội | `Khoa + Quyền + Lộc` in `TPTC` (`W1 F:82-83`) + `W1 F:68` `Sát/Kỵ` break + `D-3` fail-closed gate on `Canh/Tân/Nhâm` and Vương `Mậu` (`Hữu Bật`) objection |
| `WF12-08` | `combo_22` | Hình Kỵ Giáp Ấn (vs Tài Ấm Giáp Ấn) | Permanent `phuRing` `Thiên Tướng` (`-1=Cự Môn`, `+1=Thiên Lương`): `Hình Kỵ` (`PHA_CACH_BROKEN`) vs `Tài Ấm` (`THANH_CACH` / `CUU_GIAI_RESTORED`), proving `W1 C:29/C:110` & `combo_48` `0/12` impossible |
| `WF12-09` | `combo_30` | Nhật Nguyệt Tàng Huy (Phản Bối) | `(Sun + Moon) ≡ 4 (mod 12)` proof + `Cự Môn` overlay (`W1 C:53`) + `BRK_06` & `TRANS_05` (`W1 G:136`) strictly gated on `D-1` (`UNRESOLVED`) |
| `WF12-10` | `combo_44` | Đế Ngộ Hung Đồ (vs Phụ Bật Củng Chủ) | `Tử Vi` at `Mệnh` + `Tả/Hữu` (`Phụ Bật Củng Chủ`, flanking at `Sửu/Mùi` only) vs `Cô Quân` vs `Đế Ngộ Hung Đồ` (`W1 D:40` mixed-polarity warning) vs `CUU_GIAI_RESTORED` |
| `WF12-11` | `combo_53` | Cát Xứ Tàng Hung | `W1 C:75 / E:185` (`Lộc` + `Hóa Kỵ` / `Phá Quân` opposite, `BRK_04/05`) + `SP-01` (`Tuần/Triệt` `UNRESOLVED`) vs deprecated B3 heuristic |
| `WF12-12` | `combo_56` | Chúng Thủy Triều Đông | Proves literal same-palace `Song Hao` is `0/518,400` impossible (`Đại Hao = opp(Tiểu Hao)`), and `Song Hao ∈ {Mão, Dậu}` forces `Lộc ∈ {Tý, Ngọ}`, guaranteeing a lateral `Kình/Đà` in `Tam Hợp` |

---

## 3. Artifacts & Verification Commands

- **Implementation:** [wave12FormationsExt.js](../../../../backend/private/trungChau60/wave12FormationsExt.js)
- **Builder & Verifier:** [build-and-verify.mjs](build-and-verify.mjs)
- **Generated Coverage & 43-Witness Package (`packageSha256`):** [wave12-formations-coverage-and-witnesses.v1.json](wave12-formations-coverage-and-witnesses.v1.json)
- **Test Suite:** [trungChauWave12Formations.test.mjs](../../../../backend/test/trungChauWave12Formations.test.mjs)
- **Companion Research Packages:** [classical-formations-predicates-v2](../../classical-source-research/classical-formations-predicates-v2/README.md), [trung-chau-60-systems-and-d5-v2](../../classical-source-research/trung-chau-60-systems-and-d5-v2/README.md)

Run from worktree root:

```bash
node --check backend/private/trungChau60/wave12FormationsExt.js
node --check docs/engineering/research-wave12/trung-chau-formations/build-and-verify.mjs
node docs/engineering/research-wave12/trung-chau-formations/build-and-verify.mjs --check
node --test backend/test/trungChauWave12Formations.test.mjs
node scripts/check-doc-links.mjs
```
