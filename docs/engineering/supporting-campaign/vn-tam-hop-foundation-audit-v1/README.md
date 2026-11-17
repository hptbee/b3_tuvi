# `vn-tam-hop-default` Layer 1 Foundation & School Consistency Audit (`v1`)

- **Artifact ID:** `vn-tam-hop-foundation-audit-v1`
- **Machine-Readable Audit:** [foundation-consistency-audit.json](./foundation-consistency-audit.json)
- **Verification Suite:** [vnTamHopFoundation.test.mjs](../../../../backend/test/vnTamHopFoundation.test.mjs)
- **Audited Worktree / Branch:** `feat/anti2-foundation-and-wave13` (`HEAD` `fe40f2c8`)
- **Posture:** Layer 1 engine & school-profile consistency audit (`sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `editorialRelease: "WITHHELD"`). **No `vn-tam-hop-default` calculation results, `schoolProfile.js` defaults, star tables, or `tuviRules.mjs` code lines were altered.**

---

## Scope & Inspected Artifacts

1. **Layer 1 Engine & Calendar:**
   - [tuviRules.mjs](../../../../backend/src/engine/tuviRules.mjs) (`resolveAnSaoMonth`, `getStarStatus`, `calculateTuVi`), [schoolProfile.js](../../../../backend/src/engine/schoolProfile.js) (`DEFAULT_SCHOOL`, `LUU_HA_TABLES`, `resolveSchool`), [palaceRelation.js](../../../../backend/src/engine/palaceRelation.js), [formulaRelations.js](../../../../backend/src/engine/formulaRelations.js), [ruleEngine.js](../../../../backend/src/engine/ruleEngine.js), [starCatalog.js](../../../../backend/src/engine/starCatalog.js), [constants.js](../../../../backend/src/engine/constants.js), [lunar.js](../../../../backend/src/engine/lunar.js), [hourBranch.js](../../../../backend/src/engine/hourBranch.js), [palaceCatalog.js](../../../../backend/src/engine/palaceCatalog.js), [normalizeChart.js](../../../../backend/src/engine/normalizeChart.js), [chartInput.js](../../../../backend/src/engine/chartInput.js), [calculationIdentity.js](../../../../backend/src/engine/calculationIdentity.js), [starNames.js](../../../../backend/src/engine/starNames.js), [conditionEval.js](../../../../backend/src/engine/conditionEval.js), [chartQuery.js](../../../../backend/src/engine/chartQuery.js), and [b3Calendar.js](../../../../backend/src/calendar/b3Calendar.js).
   - **Service/Route Callers Note:** `backend/src/engine/tuviService.js` does not exist in the repository. Production callers invoking `calculateTuVi` directly (without passing a custom 8th `schoolProfile` argument) are [chartRoutes.js](../../../../backend/src/routes/chartRoutes.js), [contextualRoutes.js](../../../../backend/src/routes/contextualRoutes.js), [analyze.js](../../../../backend/src/interpretation/analyze.js), and [natalCast.js](../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js).
2. **Engine Tables & Brightness Profiles:**
   - [tuHoaMap.json](../../../../backend/src/data/tuHoaMap.json), [starStatus.json](../../../../backend/src/data/starStatus.json), [placementReference.json](../../../../backend/src/data/placementReference.json), [tuviRing.json](../../../../backend/src/data/tuviRing.json), [phuRing.json](../../../../backend/src/data/phuRing.json), [tsArray.json](../../../../backend/src/data/tsArray.json), [locMap.json](../../../../backend/src/data/locMap.json), [bsArray.json](../../../../backend/src/data/bsArray.json), [khoiMap.json](../../../../backend/src/data/khoiMap.json), [vietMap.json](../../../../backend/src/data/vietMap.json), [NAP_AM_MAP.json](../../../../backend/src/data/NAP_AM_MAP.json).
   - [rt-engine-convention.v1.json](../../../../backend/src/data/brightness-profiles/rt-engine-convention.v1.json), [w2-iztro-juan2.v1.json](../../../../backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json), [wqc-qing-ws2.v1.json](../../../../backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json), [supbr-j2-wave3.v1.json](../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json).
3. **Domain Contracts & Semantic Gates:**
   - [supBr.js](../../../../backend/src/knowledge/semantics/domainContracts/supBr.js), [supCtx.js](../../../../backend/src/knowledge/semantics/domainContracts/supCtx.js), [supSet.js](../../../../backend/src/knowledge/semantics/domainContracts/supSet.js), [supGrp.js](../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), [supportingPendingEval.js](../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js), [contracts.js](../../../../backend/src/knowledge/semantics/domainContracts/contracts.js), [d1Brightness.js](../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js), [d3TuHoa.js](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js), [P2_DECISION_CONTRACT_BRIGHTNESS.md](../../../../backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md), [P2_DECISION_CONTRACT_SETS.md](../../../../backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md), [contextualProfile.js](../../../../backend/src/knowledge/semantics/contextualProfile.js), [contextualQuality.js](../../../../backend/src/knowledge/semantics/contextualQuality.js), [contract.js](../../../../backend/src/knowledge/conditional/contract.js), [formulaV1.mjs](../../../../backend/src/data/formulaV1.mjs), [vnEditorialRecommendation.js](../../../../backend/src/knowledge/editorial/vnEditorialRecommendation.js).
4. **Anti-3 Research & Existing Source Audits:**
   - [cross-school-disputes.json](../../classical-source-research/cross-school-comparative-v1/cross-school-disputes.json), [engine-comparison-matrix.json](../../classical-source-research/external-ziwei-deep-comparison-v2/engine-comparison-matrix.json), [patterns-and-classics-audit.json](../../classical-source-research/external-ziwei-deep-comparison-v2/patterns-and-classics-audit.json), [HANDOFF_ANTI_2.md](../../classical-source-research/evidence-candidates-and-handoffs-v1/HANDOFF_ANTI_2.md).
   - [TU_VI_SCHOOL_VARIANTS.md](../../../tuvi/TU_VI_SCHOOL_VARIANTS.md), [INTERPRETATION_DOMAIN_CONTRACT.md](../../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [THIEN_QUY_SOURCE_AUDIT.md](../../../knowledge/research/v3-f01-source-closure/THIEN_QUY_SOURCE_AUDIT.md), [BRIGHTNESS_PROVENANCE.md](../../../knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md), [TU_HOA_VARIANT_MATRIX.md](../../../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.md), [schools.json](../../../knowledge/schools.json).

---

## 1. Verified Cross-Engine Parity

| Area | Audited Component | Verified Invariant & Parity Evidence |
| --- | --- | --- |
| **Mệnh & Thân** | `tuviRules.mjs#L69-L71` | `posThang = fixChi(3 + anSaoMonth - 1)`, `menh = fixChi(posThang - (hour - 1))`, `than = fixChi(posThang + (hour - 1))`. Matches `iztro`, `Renhuai123/ziwei-doushu`, Toàn Thư, and T1 across ordinary months; `Thân` always lands on the 6 even offsets from `Mệnh` (`Mệnh`, `Phúc`, `Quan`, `Di`, `Tài`, `Phối`). |
| **12-Palace Ring** | `tuviRules.mjs#L109`, `constants.js`, `palaceCatalog.js` | `boxes[fixChi(menh + i)].cungName = CUNG_CHUC[i]` assigns clockwise from `MỆNH` through `HUYNH ĐỆ`, aligned 1-to-1 with `FUNCTION_PALACES` across all 12 Mệnh branches. |
| **Ngũ Hổ Độn & Cục** | `tuviRules.mjs`, `NAP_AM_MAP.json` | Mệnh-palace stem + branch Nạp Âm produces `2/3/4/5/6` Cục matching `NAP_AM_MAP.json` and comparators across all 60 Giáp Tý pairs. |
| **14 Chính Tinh** | `tuviRules.mjs#L120-L133`, `tuviRing.json`, `phuRing.json` | All `150` `(cucId, day)` states (`2,100` star-palace cells) match exact branch coordinates via `tuviRing` (`-i`) and `phuRing` (`+i` from `fixChi(18 - tuViPos)`). |
| **Core Supporting Rings** | `tuviRules.mjs`, `locMap.json`, `tsArray.json`, `bsArray.json`, `placementReference.json` | Cross-engine branch coordinate parity holds for `Lộc Tồn`, `Kình Dương`, `Đà La`, `Quốc Ấn` (`+8` / `fixChi(locPos - 4)`), `Đường Phù` (`-7`), `Thiên Quan`, `Thiên Phúc`, `Tả Phù`, `Hữu Bật`, `Văn Xương`, `Văn Khúc`, `Địa Không`, `Địa Kiếp`, `Thai Phụ`, `Phong Cáo` (`vanKhuc - 2`), `Ân Quang` (`360/360`), `Tam Thai`, `Bát Tọa`, `Thiên Tài`, `Thiên Thọ`, `Thiên Thương` (`menh+5`), `Thiên Sứ` (`menh+7`), `Long Trì`, `Phượng Các`, `Giải Thần` (year-branch Niên Giải), `Thiên Khốc`, `Thiên Hư`, `Đào Hoa`, `Hồng Loan`, `Thiên Hỷ`, `Cô Thần`, `Quả Tú`, `Thiên Mã`, `Hoa Cái`, `Kiếp Sát`, `Phá Toái`, `Thiên Hình`, `Thiên Diêu`, `Thiên Y`, `Thiên Giải`, `Địa Giải`, `Thiên Không` (`year+1`), `Tràng Sinh 12` (`Thủy/Thổ` co-palace at `Thân`, `isThuan`), `Bác Sĩ 12` (`isThuan`, ends at `Quan Phủ` / `官府`), and `Tuần`/`Triệt` 2-branch masks (`60` Giáp Tý pairs). |
| **Palace Geometry** | `palaceRelation.js` | `Tam Hợp` (`[wrap(b+4), wrap(b-4)]`), `Xung Chiếu` (`wrap(b+6)`), `Giáp` (`[wrap(b-1), wrap(b+1)]`), `Nhị Hợp` (`sum ≡ 3 mod 12` over `{1,2},{3,12},{4,11},{5,10},{6,9},{7,8}`), and `Tam Phương Tứ Chính` (cardinality 4) hold across all 12 branches. |
| **Tứ Hóa Default** | `tuHoaMap.json`, `d3TuHoa.js`, `tu-hoa-school-tables.v1.json` | `tuHoaMap.json` (`40` cells) matches `IZTRO_DOC` / `RUNTIME_ENGINE` / `ziwei-doushu` default `SI_HUA_TABLE` `40/40`, and agrees unanimously on `36/40` cells across all 4 `D-3` classical profiles (`MING_W1_AI`, `QING_WS2`, `T1_TANBIEN`, `IZTRO_DOC`). |

---

## 2. Deliberate `vn-tam-hop-default` School Differences

| Area | B3 `vn-tam-hop-default` Behavior | Comparators / Classical Divergences & Gate Boundaries |
| --- | --- | --- |
| **Leap Month Day-15** | `resolveAnSaoMonth` (`tuviRules.mjs#L22-L26`): `lunarDay < 15` keeps `lunarMonth`; `>= 15` advances (`12L -> 1`). | Matches `iztro` half-month split; diverges from `Renhuai123/ziwei-doushu` `split` (`rawLunarDay > 15` keeps day `15` in prior month) and Zhongzhou/pure-month modes. |
| **Giờ Tý Split** | `hourBranchIndex(hour)` maps `23h` and `0h` to `1` (`Tí`); `tyHour: 'keepSolarDate'`. | Diverges from `ziwei-doushu` default `lateZishi: 'next-day'`. |
| **Calendar Authority** | `lunar.js` + `chartInput.js` + `b3Calendar.js`: UTC+7 Vietnamese civil calendar (`1960–2199`), Tết year boundary, astronomical overrides, `BOUNDARY_UNCERTAIN` flag. | Diverges from Lập Xuân (solar term) year-boundary schools; fails closed on boundary uncertainty. |
| **Bản Mệnh / Thuận Lý** | `tuviRules.mjs#L81-L107`: emits 5 VN `cucKhacMenh` strings and `thuanLy` via Year-stem polarity vs Mệnh-branch polarity. | Contrasts with Qing/H-HOUR Hour-branch vs Mệnh-branch rule. |
| **Đại Hạn Anchor** | `tuviRules.mjs#L112-L114`: modern Mệnh-start `cucId + i * 10` (`isThuan`). | Contrasts with classical Quanshu `DV-1` adjacent-palace progression (`classicalMajor.js`). |
| **Hỏa Tinh / Linh Tinh** | `tuviRules.mjs#L170-L179`: Quanshu/`iztro` `Dậu/Tuất` starts for `Hợi-Mão-Mùi` + T1 `isThuan` polarity-gender reversal (`1,440/1,440` valid charts follow `isThuan`). | Hybrid rule: diverges from always-forward Quanshu/`iztro` on `168/288` `(triad, hour, gender)` states and from literal T1 text (`Dần/Tuất` for `Hợi-Mão-Mùi`). |
| **Thiên Quý** | `tuviRules.mjs#L207`: backward `fixChi(vanKhuc - day + 2)`. | Flagged `SOURCE_AMBIGUOUS` in `THIEN_QUY_SOURCE_AUDIT.md`; matches standard forward `iztro`/`ziwei-doushu` `vanKhuc + day - 2` on only `60/360` states (lunar days `2, 8, 14, 20, 26`). |
| **Thiên Trù** | `tuviRules.mjs#L218`: `Quý -> Tuất (11)` per T1 §8.32. | Matches `9/10` stems; `iztro`/`ziwei-doushu` place `Quý -> Hợi (12)`. |
| **Khôi / Việt** | `khoiMap.json` / `vietMap.json`: `Canh = Sửu/Mùi`, `Bính/Đinh = Hợi/Dậu`, `Tân = Ngọ/Dần`. | Hybrid vs T1 (`Canh = Ngọ/Dần`), `ziwei-doushu qs1` (`Tân = Dần/Ngọ`), and literal WS2 (`Bính/Đinh` 🐷🐶). |
| **Chủ Mệnh / Chủ Thân** | `chuMenhBy: 'yearChi'` (Sơn Khiêm / Toàn Tập); `chuThanArr[7] = 'Linh Tinh'` (`tuviRules.mjs#L268-L274`). | Toàn Thư / T1 / `iztro` / Trung Châu use `'menhChi'` for Chủ Mệnh and `'Hỏa Tinh'` at Ngọ for Chủ Thân. |
| **VN Natal Star Set** | Includes natal `Thái Tuế 12`, `Đẩu Quân`, natal `Thiên/Nguyệt Đức` (`Tị` start), `Văn Tinh`, `Lưu Hà` (`t1-tan-bien-8-31` per `OD-CALC-LH-01`), `Thiên La` (`5`), `Địa Võng` (`11`). | Omits monthly `Giải Thần`, `Tướng Tiền 12`, `Thiên Vu`, `Thiên Nguyệt`, `Âm Sát`, year `Phi Liêm`, `suiPo±1 Đại Hao`; `Nguyệt Đức` `Tị` start differs from Quanshu annual `Tí`. |
| **Brightness & `starStatus.json`** | `14` majors = `T1 §3` (`168/168` `rt-engine-convention.v1.json`) + `8` unsourced rows (`"chưa có nguồn"`). | `16–17` hard polarity conflicts vs `wqc-qing-ws2`, `13` confirmed + `7` open conflicts vs `w2-iztro-juan2`; `Văn Khúc` differs on `9/12` branches vs `supbr-j2-wave3` (`J2`); `kinh_duong` (`8` reachable, `[3,6,9,12]` impossible) & `da_la` (`8` reachable, `[1,4,7,10]` impossible) gated behind `DK.SUP_BR`. Semantic contracts never read `starStatus.json`. |
| **Tuần / Triệt** | Symmetric `isTuan` / `isTriet` box booleans (`tuviRules.mjs#L262-L266`). | No Chính/Bàng weighting or age-30 decay in Layer 1; refused by semantic contracts (`SP-01`). |
| **Star Groups** | `supSet.js` `JI-B'` (7 stars), `SUPSET_SISHA` (4 Sát), `supGrp.js` (10 allowed pairs, 2 never-co-host pairs). | Strict classical partition vs legacy `contextualProfile.js` `MALEFIC_STARS` (6 Sát) and `formulaV1.mjs` `SAT` (6 Sát + Hóa Kỵ). |
| **Tứ Hóa Disputed Cells** | `tuHoaMap.json` (`tuviRules.mjs#L251-L260`) attaches `Hóa Lộc/Quyền/Khoa` to `boxes[].goodStars` and `Hóa Kỵ` to `boxes[].badStars`. | `D-3` (`d3TuHoa.js`) holds the `4` disputed cells (`Canh Khoa`, `Canh Kỵ`, `Tân Quyền`, `Nhâm Khoa`) unresolved at semantic evaluation; `cross-school-disputes.json` further documents `Canh` arm 3/4 and `Mậu` school variants. |

---

## 3. Code-Cleanliness / Documentation Notes (Layer 1 Untouched)

1. **`schoolProfile.js` Dynamic Switch Bounds (`3/10` Wired vs `7/10` Descriptive):**
   - Only **`chuMenhBy`**, **`vanTinhNham`**, and **`luuHaTable`** affect `calculateTuVi` outputs.
   - Seven keys (**`chuThanNgo`**, **`ducBy`**, **`phaToaiBy`**, **`duongPhuBy`**, **`leapMonth`**, **`tyHour`**, **`thienThuongSwap`**) are descriptive metadata constants documenting `vn-tam-hop-default` invariants rather than runtime switches.
   - `resolveSchool` rejects unknown `luuHaTable` with `RangeError`, whereas unrecognized `chuMenhBy` values other than `'menhChi'` silently fall back to `'yearChi'`, and `gender` values outside `1` / `-1` silently coerce `gender === 1` (`false` -> `!isDuong`).
2. **Hỏa/Linh Identical `isDuong` Branch (`tuviRules.mjs#L172-L176`):** Both branches of `if (isDuong) ... else ...` assign identical start coordinates before `if (!isThuan)` at `L178` selects clockwise vs counter-clockwise stepping. Left untouched intentionally to preserve existing line-pinned citations and guarantee zero regression.
3. **Dual-Star Interleaving (`tuviRules.mjs#L130-L133`):** Placing `tuviRing` and `phuRing` in a single interleaved loop reverses array emission order in dual-star palaces compared to two-pass engines; set membership is unaffected.
4. **Thái Tuế `"Quan Phù"` Array Bucket (`tuviRules.mjs#L152-L157`):** Places `"Quan Phù"` (`quan_phu_f9`) in `goodStars` (distinct from Bác Sĩ ring's `"Quan Phủ"` `quan_phu_1ee7` in `badStars`).
5. **Unused Parameter & Year-Parity Input (`tuviRules.mjs#L44`):** `computeCanChiForBoxes(boxes, canYearIndex, menh)` leaves `menh` unused, and `calculateTuVi` does not reject opposite-parity `(canYearIndex, chiYearIndex)` pairs (defaulting Nạp Âm to `"Kim Bạch Kim"` via `NAP_AM_MAP` fallback).
6. **`STAR_COLORS` vs `starCatalog.js` Coverage:** `constants.js` `STAR_COLORS` has `98` keys (`Thiên Trù` is handled via `ENGINE_ONLY_STARS` in `starCatalog.js`), and `84/99` catalog entries carry `elementStatus: 'unknown'` (only the `14` majors + `Lộc Tồn` have seeded elements).
7. **Palace Relation Term Convention (`palaceRelation.js` vs `formulaRelations.js` / `ruleEngine.js`):** `palaceRelation.js` `tamHop(b)` returns the `2` partner branches `[b+4, b-4]` (while `tamPhuongTuChinh` has all `4`), whereas `formulaRelations.js#L22-L25` `tamHop(b)` includes the origin branch `[b, b+4, b-4]`; `ruleEngine.js#L35-L51` handles both explicitly (`tam_hop` vs `tam_hop_partners` vs `aspect` vs `tam_phuong_tu_chinh`).
8. **`supCtx.js` vs `contracts.js#L213` Wording:** `SUPCTX_MINOR_STARS` enumerates `13` named minor stars while `contracts.js#L213` prose refers to `"14 main + 14 named minor stars"` (where context-specific stars enter via `entryExtraStars`).

---

## Verification Command

```powershell
Set-Location "D:\Project\b3_tuvi\.claude\worktrees\anti2-wave13"
node --test backend/test/vnTamHopFoundation.test.mjs
```
