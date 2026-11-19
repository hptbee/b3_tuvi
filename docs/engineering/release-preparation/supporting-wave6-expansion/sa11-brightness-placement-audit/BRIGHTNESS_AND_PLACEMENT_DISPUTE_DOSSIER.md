# Supporting-Star Brightness & Placement Cross-School Dispute Dossier (Wave 6 — SA-11)

- **Schema:** `b3.wave6-sa11-brightness-placement-dossiers/1`
- **Machine-Readable Dossier:** [`supporting-brightness-placement-dossiers.v1.json`](./supporting-brightness-placement-dossiers.v1.json)
- **Status:** `PRIVATE_SA11_DISPUTE_DOSSIER_INERT` (`publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicServingAllowed: false`)
- **Primary References:**
  - [`identity-placement-audit.json`](../../../supporting-campaign/supporting-identity-placement-audit-v1/identity-placement-audit.json)
  - [`cross-school-and-witnesses.json`](../../../supporting-campaign/supporting-identity-placement-audit-v1/cross-school-and-witnesses.json)
  - [`supbr-ext-primary-witness-matrix.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json)
  - [`supBr.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js)
  - [`supbr-j2-wave3.v1.json`](../../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json)
  - [`backend/private/supportingBridge/index.js`](../../../../../backend/private/supportingBridge/index.js)

---

## 1. Executive Summary & Governance Locks

This dossier records the Wave 6 SA-11 cross-school verification of **Phụ Tinh** (supporting-star) placement and brightness differences across five school traditions:

1. **`vn-tam-hop-default`** — B3 default Vietnamese Tam Hợp Layer-1 rules in [`tuviRules.mjs`](../../../../../backend/src/engine/tuviRules.mjs) and [`schoolProfile.js`](../../../../../backend/src/engine/schoolProfile.js).
2. **`ming-w1-w1c-w1v`** — Ming Wanli *Đấu Số Toàn Thư* (`W1` `v1_f0074–0083` placement verses, `W1C` chart/table witness, `W1V` `w1_tongyuan_E.txt` verse witness).
3. **`qing-j2-wqc-ws3`** — Qing *Toàn Thư* witnesses (`J2` `derived-juan2.txt` sha256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`, `WQC` *Toàn Thư* brightness table, `WS3` *Toàn Tập* brightness verse).
4. **`trung-chau-luc-ban-trieu-vuong-dinh-chi`** — Trung Châu school (*Lục Bân Triệu* / *Vương Đình Chi* and open-source comparators `iztro` / `qs1`).
5. **`bac-phai-phi-tinh`** — Bắc Phái 18-star flying-star paradigm and BaZi-derived stem-based variants.

### Mandatory Invariants
- **Layer-1 Isolation:** [`starStatus.json`](../../../../../backend/src/data/starStatus.json) (`RT`) is a display-only Layer-1 table and is **never** read by [`supBr.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js) or [`backend/private/supportingBridge/index.js`](../../../../../backend/private/supportingBridge/index.js).
- **Contract Scope (`MDC-SUPBR/1`):** Only `["van_khuc", "kinh_duong", "da_la"]` exist in [`supbr-j2-wave3.v1.json`](../../../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) (`sha256: a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`), gated behind `DK.SUP_BR`.
- **`FORBIDDEN_BRIGHTNESS_5` Lock:** `["hoa_tinh", "huu_bat", "linh_tinh", "ta_phu", "van_xuong"]` remain strictly locked under [`OD-SUPBR-EXT-01`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md).

---

## 2. Cross-School Placement & Brightness Dossiers for 9 Required Focus Stars

| # | `starId` | Display Name (Han) | Placement Formula in `tuviRules.mjs` | Cross-School Placement Audit | Brightness Status & Cross-Witness Disputes |
| --- | --- | --- | --- | --- | --- |
| 1 | `van_xuong` | Văn Xương (`文昌`) | `fixChi(11 - hour + 1)` (from `Tuất=11` counter-clockwise by birth hour) | **12/12 hours identical** across `vn-tam-hop-default`, Ming `W1 v1_f0075 R c6` (`戌上起子逆安昌`), Qing `J2/WS2`, and Trung Châu; separated from Bắc Phái / BaZi stem-based `Lưu Xương` (`vTinhMap` in B3). | **Locked in `FORBIDDEN_BRIGHTNESS_5`.** `J2:389` grades `寅午戌 [3,7,11]` as `得地` (`+`) with zero `旺/陷`, whereas `WQC/W1C/W1V/WS3` grade `寅午戌` as `落陷/失陷/陷` (`-`), `W1C` grades `卯 (4)` as `旺` vs `利益`, and `RT` (`starStatus.json`) flips polarity at `丑 (2), 巳 (6), 午 (7), 戌 (11)` (plus `未 (8)`). Blocks 7 contextual cells. |
| 2 | `van_khuc` | Văn Khúc (`文曲`) | `fixChi(5 + hour - 1)` (from `Thìn=5` clockwise by birth hour) | **12/12 hours identical** across `vn-tam-hop-default`, Ming `W1 v1_f0075 R c5` (`辰上起子順安曲`), Qing `J2/WS2`, Trung Châu, and Bắc Phái. Co-hosts with `van_xuong` at `Sửu (2)` on hour `Mão` and `Mùi (8)` on hour `Dậu`. | **Covered in `supbr-j2-wave3` (`J2:404–407`).** All 12 branches documented (`寅=和平->平和`, `午/戌=陷地->陷`). `WS3` grades `寅 (3)` as `陷`, `W1C` grades `卯 (4)` as `利益` and `子 (1)` as `廟`, `W1V` grades `子/辰` as `廟` and omits `寅`, while `RT` diverges on 9/12 branches (5 hard inversions at `2, 5, 6, 11, 12`; `RT` `午=H`). |
| 3 | `kinh_duong` | Kình Dương (`擎羊`) | `fixChi(locPos + 1)` (1 branch clockwise ahead of `Lộc Tồn`) | **10/10 stems identical** across `vn-tam-hop-default`, Ming `W1`, Qing `J2`, and Trung Châu. Reaches `[1,2,4,5,7,8,10,11]`; **never enters Four Sheng `寅申巳亥 [3,6,9,12]`** (`KINH_DUONG_IMPOSSIBLE_BRANCHES`). | **Covered in `supbr-j2-wave3` (`J2:454–455`).** Four Graves `辰戌丑未 [2,5,8,11] = 入廟`, Four Zheng `子午卯酉 [1,4,7,10] = 陷地`, Four Sheng `寅申巳亥 [3,6,9,12] = maskedUnresolved` (`NOT_LISTED`). Ming `W1C/W1V` grade `子 (1)` and `酉 (10)` as `旺` (`W1C` `午=平和`). `J2:459` token `閑宮` at Mệnh is rejected as `UNMAPPED_BRIGHTNESS_TOKEN`. |
| 4 | `da_la` | Đà La (`陀羅`) | `fixChi(locPos - 1)` (1 branch counter-clockwise behind `Lộc Tồn`) | **10/10 stems identical** across `vn-tam-hop-default`, Ming `W1`, Qing `J2`, and Trung Châu. Reaches `[2,3,5,6,8,9,11,12]`; **never enters Four Zheng `子午卯酉 [1,4,7,10]`** (`DA_LA_IMPOSSIBLE_BRANCHES`). Never co-hosts with `kinh_duong`. | **Covered in `supbr-j2-wave3` (`J2:468–469`).** Four Graves `辰戌丑未 [2,5,8,11] = 入廟` (`W1C` `丑/戌=旺`), Four Sheng `寅申巳亥 [3,6,9,12] = 陷地` (`maskedUnresolved` when confused with Kình Dương geometry), Four Zheng `子午卯酉 [1,4,7,10] = NOT_LISTED`. Ming `W1V` grades `亥 (12)` as `地` vs `J2/WQC/WS3` `陷地`. |
| 5 | `hoa_tinh` | Hỏa Tinh (`火星`) | Triad starts `{Dần-Ngọ-Tuất:2, Thân-Tí-Thìn:3, Tị-Dậu-Sửu:4, Hợi-Mão-Mùi:10}`, `+hour-1` if `isThuan` else `-hour+1` | **`168/288` match (`120/288` diff)** vs Toàn Thư / Trung Châu always-clockwise rule; **`216/288` match (`72/288` diff)** vs *Tân Biên* `T1 §3.32` literal `Hợi-Mão-Mùi -> Dần (3)` start. | **Locked in `FORBIDDEN_BRIGHTNESS_5`.** `J2:480` grades **birth-year triads** (`寅午戌人..亥卯未人`), not palace branches. `WQC` covers all 12 branches (`寅午戌=庙, 丑巳酉=得地, 卯未亥=利益, 子辰申=落陷`) and agrees with `W1V/WS3` on the 9 branches `W1V/WS3` list (`卯未亥` omitted). Zero polarity conflicts across Chinese palace tables. Blocks 6 cells. |
| 6 | `linh_tinh` | Linh Tinh (`鈴星`) | Triad starts `{Dần-Ngọ-Tuất:4, others:11}`, `-hour+1` if `isThuan` else `+hour-1` | **`168/288` match (`120/288` diff)** per star and **`48/288` joint `(Hỏa, Linh)` match** vs always-forward rule; contrasts with folk variant starting `Dần-Ngọ-Tuất` at `Tuất (11)`. | **Locked in `FORBIDDEN_BRIGHTNESS_5`.** Zero `J2` table (`J2:485`). Ming `W1V` (`廟:3,4,7,11; 地:5,6,8,9; 陷:1,2,10,12`) clashes with Qing `WQC/WS3` across **6 of 12 branches `[2,4,5,9,10,12]`** with **5 hard polarity reversals** at `丑 (2), 辰 (5), 申 (9), 酉 (10), 亥 (12)` plus `卯 (4)` tier split. Blocks 7 cells. |
| 7 | `loc_ton` | Lộc Tồn (`祿存`) | `locMap[yearCan] -> [3,4,6,7,6,7,9,10,12,1]` | **10/10 stems identical** across `vn-tam-hop-default`, Ming `W1`, Qing `J2/WS2`, and Trung Châu. Reaches 8 non-grave branches; **never enters Four Graves `辰戌丑未 [2,5,8,11]`**. | **Not in `SUPBR_CONTRACT_STARS`.** `J2:436` writes `陷地減福` (`J2:438/442` `祿存入命陷宮來`), yet `WQC`, `W1C`, `W1V` (`十二宮中皆入廟`), `WS3` (`十二宮中皆入廟`), and `RT` (`M` on all 12 branches) have **zero `陷地` branch** anywhere. `P2:loc_ton:menh:1` stays fail-closed `UNRESOLVED`. |
| 8 | `thien_khoi` | Thiên Khôi (`天魁`) | `khoiMap[yearCan] -> [2,1,12,12,2,1,2,7,4,4]` (Dương Quý Nhân) | **10/10 stems match** Ming `W1` / Qing `WS2`. Disputes: `Canh (6)` = `Sửu (2)` in `khoiMap/W1/WS2/Trung Châu` vs `Ngọ (7)` in `T1 §8.10`; `Tân (7)` = `Ngọ (7)` in `khoiMap/W1/WS2/T1` vs `Dần (3)` in Trung Châu `辛逢虎馬` (`qs1`); `Nhâm/Quý (8,9)` = `Mão (4)` in `khoiMap/W1/WS2` vs `Tị (6)` in `壬癸蛇兔藏`. Never co-hosts with `thien_viet` (`0/10`). | **Zero 12-branch brightness table** in `J2`, `WQC`, `W1C`, `W1V`, `WS3`, or `starStatus.json`. Governed by [`OD-SUP-KV-01`](../../../../planning/adoption/OD-SUP-KV-01.decision.md). |
| 9 | `thien_viet` | Thiên Việt (`天鉞`) | `vietMap[yearCan] -> [8,9,10,10,8,9,8,3,6,6]` (Âm Quý Nhân) | **10/10 stems match** Ming `W1` (`丙丁猪鷄位 -> Dậu=10`). Disputes: `Canh (6)` = `Mùi (8)` vs `T1` `Dần (3)`; `Tân (7)` = `Dần (3)` vs Trung Châu `qs1` `Ngọ (7)`; `Nhâm/Quý (8,9)` = `Tị (6)` vs `壬癸蛇兔藏` `Mão (4)`; `Bính/Đinh (2,3)` = `Dậu (10)` vs literal Qing `WS2` `丙丁猪狗位` `Tuất (11)`. Never co-hosts with `thien_khoi` (`0/10`). | **Zero 12-branch brightness table** in `J2`, `WQC`, `W1C`, `W1V`, `WS3`, or `starStatus.json`. All 12 contextual cells stay blocked under [`OD-SUP-KV-01`](../../../../planning/adoption/OD-SUP-KV-01.decision.md) Point 2 (joint `魁鉞` subject only). |

---

## 3. Mandatory `#734` Identity & Homonym Quarantines (6 Dossiers)

| Quarantine ID | Quarantine Rule | B3 Mechanics & Classical Witness Proof | Enforcement Status |
| --- | --- | --- | --- |
| `Q-734-01` | **`天空` in *Toàn Thư* = `dia_khong` (hour-based), never `thien_khong` (`Thái Tuế + 1`)** | Ming `W1 v1_f0077 R c5` (`亥上起子順安劫 逆回便是天空鄉`) and `WS1/J2:492–510` use `天空` exclusively for hour-based `dia_khong = fixChi(12 - hour + 1)` (`5` `天空` tokens, `0` `地空` tokens in `W1 v1_f0074–0083`). Year-branch `thien_khong = fixChi(thaiTuePos + 1)` coincides with `dia_khong` on only `12/144` `(yearChi × hour)` pairs and diverges on `132/144`. | `PRESERVED` (`RF-P3-thien_khong-vs-dia_khong-homonym` / `OD-SUP-TK` / `GR-01`) |
| `Q-734-02` | **`兩重華蓋` `!=` `hoa_cai`** | Ming `W1 w1_dingju_C.txt:55` explicitly defines `兩重華蓋格` as `祿存化祿坐命遇空劫` (`loc_ton + hoa_loc` at Mệnh meeting `dia_khong/dia_kiep`), a multi-star formation independent of the year-triad minor star `hoa_cai` (`[11, 5, 2, 8]`). | `PRESERVED` (`RF-P3-hoa_cai-qua_tu-homonyms` / `GR-02`) |
| `Q-734-03` | **`武曲寡宿` `!=` `qua_tu`** | Ming `W1 w1_tongyuan_E.txt:26` and Qing `derived-juan3.txt:386` (`武曲之星為寡宿`) use `寡宿` as a major-star epithet for `vu_khuc` (`Vũ Khúc`), distinct from seasonal Four-Grave minor star `qua_tu` (`[2, 5, 8, 11]`, fixed Tam Hợp distance `4` from `co_than [6, 9, 12, 3]`, `0/8,640` co-host charts). | `PRESERVED` (`RF-P3-hoa_cai-qua_tu-homonyms` / `GR-03`) |
| `Q-734-04` | **`台輔`/`三台`/`八座` office terms `!=` `thai_phu`/`tam_thai`/`bat_toa`** | `W1 v1_f0078 R-L` prints only placement rhymes (`安三台八座 / 安台輔 / 安封誥`) with zero palace interpretation prose; prose tokens `位居台輔`, `位列三台`, `尊居八座`, and `身命遷移財官福德六宮名曰八座` are ministerial rank nouns or the 6-palace group term. Hour-based `thai_phu` and `phong_cao` maintain fixed distance `4` (`0/8,640` co-host charts). | `PRESERVED` (`GR-04`) |
| `Q-734-05` | **`an_quang`/`thien_quy` *Toàn Thư* prose silence** | `恩光` and `天貴` have **`0` occurrences** across Ming `W1 v1_f0074–0083` and Qing `J2/J3` (`enGuangTianGuiCount = 0`). In `vn-tam-hop-default`, `thien_quy = fixChi(vanKhuc - day + 2)` (reverse) matches forward `fixChi(vanKhuc + day - 2)` on `60/360` states (lunar days `[2, 8, 14, 20, 26]`) and remains `SOURCE_AMBIGUOUS`. Daozang `DZ1485` `天貴` belongs to an unrelated 18-flying-star system (`DZ1485_SHIBA_FEIXING_SYSTEM`). | `PRESERVED` (`GR-05` / `SCH-05`) |
| `Q-734-06` | **`dai_hao` (Bác Sĩ ring) `!=` `tue_pha` (`Thái Tuế + 6`)** | In [`tuviRules.mjs`](../../../../../backend/src/engine/tuviRules.mjs), `dai_hao` is position 10 (index 9) of the `Lộc Tồn`-anchored `Bác Sĩ` ring (`fixChi(isThuan ? locPos + 9 : locPos - 9)`, reachable only on 8 non-Grave branches `[1,3,4,6,7,9,10,12]`), whereas `tue_pha` is position 7 (index 6) of the `yearChi`-anchored `Thái Tuế` ring (`fixChi(thaiTuePos + 6)`, reachable on all 12 branches). `J2:769` (`dai_hao:dien_trach`) must never be cross-bound with `tue_pha` (`T1 §3.62`). | `PRESERVED` (`EXISTING_CELL_AND_ID_HAO_SEPARATION`) |

---

## 4. Cross-Swarm Handoffs

### 4.1 `Anti 2 -> Anti 3` Handoff (Phụ Tinh Knowledge Swarm to Phụ Tinh Engine & Structural Bridge Swarm)

1. **Default Profile Lock:** Keep `vn-tam-hop-default` in [`tuviRules.mjs`](../../../../../backend/src/engine/tuviRules.mjs) and [`schoolProfile.js`](../../../../../backend/src/engine/schoolProfile.js) as the immutable default Layer-1 placement profile. Any `toan-thu-canonical` or `trung-chau` comparator overlay in [`backend/private/supportingBridge/index.js`](../../../../../backend/private/supportingBridge/index.js) must remain private and offline-only.
2. **Brightness Evaluator Isolation:** Keep `FORBIDDEN_BRIGHTNESS_5` (`hoa_tinh, huu_bat, linh_tinh, ta_phu, van_xuong`) and non-contract stars (`loc_ton, thien_khoi, thien_viet`) fail-closed in [`supBr.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supBr.js); never read [`starStatus.json`](../../../../../backend/src/data/starStatus.json) in any V3 brightness or bridge evaluator.
3. **Impossible Geometry Guards:** Enforce `KINH_DUONG_IMPOSSIBLE_BRANCHES [3,6,9,12]`, `DA_LA_IMPOSSIBLE_BRANCHES [1,4,7,10]`, and `LOC_TON` unreachable Four Graves `[2,5,8,11]` as `IMPOSSIBLE_CHART_GEOMETRY` guards across all structural formation projections.
4. **Quarantine Enforcement:** Preserve all 6 `#734` identity quarantines (`Q-734-01` through `Q-734-06`) inside [`backend/private/supportingBridge/index.js`](../../../../../backend/private/supportingBridge/index.js) without emitting prose or Han glyphs.

### 4.2 `Anti 2 -> Anti 1` Handoff (Phụ Tinh Knowledge Swarm to Chính Tinh & Synthesis Consumer Swarm)

1. **Structural-Only Consumption:** Consume supporting-star placement, brightness, and group signals strictly through [`backend/private/supportingBridge/index.js`](../../../../../backend/private/supportingBridge/index.js) structural outputs (`buildFourPalaceSupportingEvidence`, `projectSupportingUnitToFormationSignals`, `evaluateSupportingTrungChauContext`); never infer supporting-star brightness from [`starStatus.json`](../../../../../backend/src/data/starStatus.json).
2. **Fail-Closed Brightness Cells:** Treat all 20 brightness-gated contextual cells across `van_xuong` (7), `hoa_tinh` (6), and `linh_tinh` (7), plus `P2:loc_ton:menh:1` (zero `陷地` branch) and `P2:kinh_duong:menh:1` (`閑宮` unmapped token), as fail-closed `UNRESOLVED` until an explicit Owner decision is adopted.
3. **Non-Cohosting & Homonym Guards:** Respect [`OD-SUP-KV-01`](../../../../planning/adoption/OD-SUP-KV-01.decision.md) non-cohosting of `thien_khoi` and `thien_viet` (`0/10` stems, minimum branch distance 2) and all 6 `#734` homonym quarantines when synthesizing `Mệnh / Thân / Tài Bạch / Quan Lộc / Thiên Di` formations.
