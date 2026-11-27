# Wave 21 Workstream C — Thập Bát Phi Tinh (*Shiba Feixing*) School-Mapping Compatibility Study

> **GOVERNANCE LOCK (FAIL-CLOSED):** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

- **Schema:** `b3.school-mapping-wave21-shiba-feixing/1`
- **Canonical `packageSha256`:** `94f3ebf1b811f8a9a31fa00e4fdc60f3da893f6582dcd035578060feefb2a6d3`
- **Pinned Wave 20 Input (`supporting-wave20-external-classical-acquisition.v1.json`):** `f004efa95f523a19c67301e41d8e2919d85d65fa8e8bd64e8223098f8b6a1d93`
- **Scope:** All **25** `EXT_WANLI_XU_DAOZANG_ZWDSS_1607` records (`《紫微斗數》（萬曆續道藏本）`, 1607) across **8** B3 star IDs (`thien_dieu`, `thien_hinh`, `thien_hu`, `thien_khong`, `thien_phuc`, `thien_quy`, `thien_tho`, `hong_loan`).
- **Prior PR #963 Reference (`backend/test/eighteenFlyingStarPlacement.test.mjs`, commit `62e22acb`):** Anti 1 previously established on ordinary lunar months 1–12 that 1607 `天姚` (`姚`, `丑` forward) matches B3 `thien_dieu`, while `天杖` (`杖`, `子` backward) and `天異` (`異`, one branch backward from `杖`) do NOT match B3 `Thiên Y`. This study references that result for `thien_dieu:no_boc` without duplicating its loop.

---

## Executive Disposition Summary (25 / 25)

Matching star-branch formulas alone does **not** establish full doctrinal equivalence: the 1607 *Wanli Xu Daozang* text belongs to the *Shiba Feixing* (`照膽經四言十八飛星直指序`) system, which uses a different Mệnh formula (`6 - M - H` vs B3 `3 + M - H`), a different Thân formula, inverted 10-stem Yin-Yang polarity (`甲丙戊庚壬屬陰`), and `十二相貌宮` (Physiognomy/Appearance) in the 12th palace slot instead of `父母宮` (Parents).

| Disposition | Count | Records / Stars | Summary |
| --- | ---: | --- | --- |
| `VERIFIED_EQUIVALENT` | 0 | — | None; differing Mệnh/palace geometry prevents unconditional equivalence. |
| `CONDITIONAL_EQUIVALENCE` | 5 | `thien_dieu:no_boc` (1), `thien_hinh:no_boc` (1), `thien_hu` (`huynh_de`, `phu_the`, `thien_di`) (3) | Star branch formula matches B3 (`12/12` ordinary months or `12/12` year branches) and palace domain aligns, gated on leap-month, co-star, and school-reconciliation rulings. |
| `SCHOOL_SPECIFIC` | 0 | — | All 8 Wave 20 star IDs exist in B3's catalog; however, 1607 co-stars (`天異`, `毛頭`, `天杖`, `天刃`, `天庫`, `天印`, `天貫`, `天祿`) are school-specific. |
| `NAME_COLLISION` | 8 | `thien_phuc` (5 non-`phu_mau`), `thien_quy` (3 non-`phu_mau`) | Distinct stars sharing Han names (`天福` year-branch vs B3 year-stem; `天貴` year-branch `天乙始泰` vs B3 hour+day `Ân Quang–Thiên Quý`). |
| `PLACEMENT_CONFLICT` | 9 | `thien_khong:tat_ach` (1), `hong_loan:no_boc` (1), `thien_tho` (7 non-`phu_mau`) | Cognate star identity with incompatible placement formulas (`0/12`, `2/12`, and `1/12` branch overlap respectively). |
| `PALACE_SCOPE_CONFLICT` | 3 | `thien_phuc:phu_mau`, `thien_quy:phu_mau`, `thien_tho:phu_mau` | Sourced from `卷一·十二相貌宮` (Physiognomy/Appearance), not `父母宮` (Parents), plus secondary star-level conflicts. |
| `INSUFFICIENT_EVIDENCE` | 0 | — | Full 1607 primary text and B3 `tuviRules.mjs` inspected directly. |
| **Total** | **25** | **8 stars** | **25 / 25 classified** |

---

## 8-Star Placement & Identity Comparison

| B3 `starId` | 1607 Name (`Abbr`) | 1607 Formula (`1=子..12=亥`) | B3 Formula (`tuviRules.mjs`) | Input Dependency (1607 vs B3) | Branch Match Rate | Primary Disposition |
| --- | --- | --- | --- | --- | --- | --- |
| `thien_dieu` | 天姚 (`姚`) | `fixChi(2 + M - 1)` (`丑`順) | `fixChi(2 + anSaoMonth - 1)` | `lunarMonth` vs `anSaoMonth` | `12/12` ordinary months (leap unresolved) | `CONDITIONAL_EQUIVALENCE` |
| `thien_hinh` | 天刑 (`刑`) | `fixChi(10 + M - 1)` (`酉`順) | `fixChi(10 + anSaoMonth - 1)` | `lunarMonth` vs `anSaoMonth` | `12/12` ordinary months (leap unresolved) | `CONDITIONAL_EQUIVALENCE` |
| `thien_hu` | 天虛 (`虛`) | `fixChi(chiYear + 6)` (`紫-1`) | `fixChi(7 + chiYear - 1)` | `chiYearIndex` vs `chiYearIndex` | `12/12` year branches | `CONDITIONAL_EQUIVALENCE` |
| `thien_khong` | 天空 (`空`) | `fixChi(chiYear + 2)` (`紫-5`) | `fixChi(chiYear + 1)` (Thái Tuế + 1) | `chiYearIndex` vs `chiYearIndex` | `0/12` year branches (off by +1) | `PLACEMENT_CONFLICT` |
| `thien_phuc` | 天福 (`福`) | `fixChi(chiYear + 9)` (`紫-10`) | `tPhucMap[canYearIndex]` | `chiYearIndex` vs `canYearIndex` | `4/60` Jiazi (`甲子, 乙亥, 戊午, 己巳`) | `NAME_COLLISION` (`PALACE_SCOPE_CONFLICT` on `phu_mau`) |
| `thien_quy` | 天貴 (`貴`) | `fixChi(chiYear + 5)` (`紫-2`) | `fixChi(6 + hour - day)` (`文曲 - day + 2`) | `chiYearIndex` vs `hour + lunarDay` | `1/12` across `(hour, day)` | `NAME_COLLISION` (`PALACE_SCOPE_CONFLICT` on `phu_mau`) |
| `thien_tho` | 天壽 (`壽`) | `fixChi(chiYear + 3)` (`紫-4`) | `fixChi(than + chiYear - 1)` | `chiYearIndex` vs `M + H + chiYearIndex` | `1/12` (`B3 Thân === 卯`) | `PLACEMENT_CONFLICT` (`PALACE_SCOPE_CONFLICT` on `phu_mau`) |
| `hong_loan` | 紅鸞 (`紅`/`鸞`) | `fixChi(chiYear + 1)` (`紫-6`, `丑`順) | `fixChi(5 - chiYear)` (`卯`逆) | `chiYearIndex` (fwd) vs `chiYearIndex` (bwd) | `2/12` (`丑` and `未` only) | `PLACEMENT_CONFLICT` |

---

## Primary-Text Findings: 18-Star Lexicon & Palace System (`《紫微斗數》1607`)

### 1. The 18-Star Abbreviation Lexicon (`12 + 7 = 19` Structural Note)

The 1607 text (`卷一·照膽經四言十八飛星直指序`, `起紫微例`, `起天杖例`, `起天刑例`, `起天哭例`, `十八星所屬`) defines:
- **12 Annual-Branch Ring Stars (`未`起`子`順至生年安`紫`, 逆布一宮一星):** `紫/薇` (紫微, `chiYear+7`), `虛` (天虛, `chiYear+6`), `貴` (天貴, `chiYear+5`), `印` (天印, `chiYear+4`), `壽` (天壽, `chiYear+3`), `空` (天空, `chiYear+2`), `紅/鸞` (紅鸞, `chiYear+1`), `庫` (天庫, `chiYear`), `貫` (天貫/貫索, `chiYear-1`), `文` (文昌, `chiYear-2`), `福` (天福, `chiYear-3`), `祿` (天祿, `chiYear-4`).
- **4 Month-Backward Stars (`子`起正月逆):** `杖` (天杖, `2-M`), `異` (天異, `1-M`), `毛` (毛頭, `12-M`), `刃` (天刃, `11-M`).
- **2 Month-Forward Stars:** `刑` (天刑, `酉`順 `10+M-1`), `姚` (天姚, `丑`順 `2+M-1`).
- **1 Year-Harmony Star (`生年六合`):** `哭` (天哭, `3-chiYear`, e.g., `子`↔`丑`, unlike B3 `天哭` = `8-chiYear`).
- **19-vs-18 Finding:** Counting the 12-star ring + 7 remaining stars yields **19** named stars, with `紫` and `薇` both abbreviating `紫微`. In the canonical 9-Yang / 9-Yin (`九陽星`/`九陰星`) and Five-Element (`十八星所屬`) tallies, `天空` (`空`, `又曰天中`) is omitted from the 18-star count as the ring's void slot (`空亡`), leaving exactly 18 flying stars (`9 Yang + 9 Yin`).

### 2. Palace System & Structural Divergences

- **12-Palace Sequence (`一命宮`–`十二相貌宮`):** `1 命宮, 2 財帛, 3 兄弟, 4 田宅, 5 男女, 6 奴僕, 7 妻妾, 8 疾厄, 9 遷移, 10 官祿, 11 福德, 12 相貌宮`.
- **`十二相貌宮` vs `父母宮` (`phu_mau`):** In 1607, the 12th palace is **Physiognomy/Appearance** (`美貌清秀`, `壽古貌`, `面貌醜惡`, `面貌殘破`), NOT `父母宮` (Parents).
- **`安命例` / `安身例`:** 1607 Mệnh (`杖星宮裏起生時，順數卯處安命之`) = `fixChi(6 - M - H)` (moves backward with month), whereas B3 Mệnh = `fixChi(3 + M - H)` (moves forward with month). Across all 25 Wave 20 positive witnesses, 1607 Mệnh and B3 Mệnh coincide `0/25` times. 1607 Thân (`安身例`) counts backward from `天杖` at 2.5 days per palace (`一宮兩日半，五日二宮`), specifying that on the **3rd/8th/13th/18th/23rd/28th** (`初三、初八、十三、十八、二十三、二十八`) births at `午時` remain before the transition (`不過宮`) and cross at `未時` (`未時過宮`), contrasting with B3's `fixChi(1 + anSaoMonth + hourBranch)`.
- **`十乾所屬陰陽` Inversion:** Line 263 of 1607 states `甲丙戊庚壬屬陰，乙丁己辛癸屬陽`, inverting standard Stem Yin-Yang polarity for `大限`/`小運`.
- **Wave 20 Transcription Note (`thien_phuc:dien_trach`):** Wave 20 preserves `classicalText: "四田宅宮：福庫福才，上奮發多惡剋父。"` (`classicalTextSha256: 415f0be0...`) verbatim; the Chinese Wikisource transcription of 卷一·四田宅宮 reads `福庫福才已上奮發多惡剋父` (containing `已` before `上`). Wave 20's pinned `classicalTextSha256` is preserved unaltered.

---

## Full 25-Record Dispositions

| # | Cell | Star | Palace | Disposition | Secondary | B3 Witness Branch | 1607 Branch | Star Eq? |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `hong_loan:no_boc` | `hong_loan` | `no_boc` | `PLACEMENT_CONFLICT` | `STAR_IDENTITY_DRIFT` | `辰` (5) | `子` (1) | No |
| 2 | `thien_dieu:no_boc` | `thien_dieu` | `no_boc` | `CONDITIONAL_EQUIVALENCE` | `CO_STAR_SCHOOL_SPECIFIC` | `子` (1) | `子` (1) | Yes |
| 3 | `thien_hinh:no_boc` | `thien_hinh` | `no_boc` | `CONDITIONAL_EQUIVALENCE` | `CO_STAR_SCHOOL_SPECIFIC` | `申` (9) | `申` (9) | Yes |
| 4 | `thien_hu:huynh_de` | `thien_hu` | `huynh_de` | `CONDITIONAL_EQUIVALENCE` | `CO_STAR_SCHOOL_SPECIFIC` | `巳` (6) | `巳` (6) | Yes |
| 5 | `thien_hu:phu_the` | `thien_hu` | `phu_the` | `CONDITIONAL_EQUIVALENCE` | — | `巳` (6) | `巳` (6) | Yes |
| 6 | `thien_hu:thien_di` | `thien_hu` | `thien_di` | `CONDITIONAL_EQUIVALENCE` | `CO_STAR_SCHOOL_SPECIFIC` | `巳` (6) | `巳` (6) | Yes |
| 7 | `thien_khong:tat_ach` | `thien_khong` | `tat_ach` | `PLACEMENT_CONFLICT` | `CO_STAR_SCHOOL_SPECIFIC` | `子` (1) | `丑` (2) | No |
| 8 | `thien_phuc:dien_trach` | `thien_phuc` | `dien_trach` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 9 | `thien_phuc:no_boc` | `thien_phuc` | `no_boc` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 10 | `thien_phuc:phu_mau` | `thien_phuc` | `phu_mau` | `PALACE_SCOPE_CONFLICT` | `NAME_COLLISION`, `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 11 | `thien_phuc:phuc_duc` | `thien_phuc` | `phuc_duc` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 12 | `thien_phuc:tat_ach` | `thien_phuc` | `tat_ach` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 13 | `thien_phuc:thien_di` | `thien_phuc` | `thien_di` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `巳` (6) | `申` (9) | No |
| 14 | `thien_quy:no_boc` | `thien_quy` | `no_boc` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `午` (7) | `巳` (6) | No |
| 15 | `thien_quy:phu_mau` | `thien_quy` | `phu_mau` | `PALACE_SCOPE_CONFLICT` | `NAME_COLLISION`, `PLACEMENT_CONFLICT` | `辰` (5) | `巳` (6) | No |
| 16 | `thien_quy:tat_ach` | `thien_quy` | `tat_ach` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `未` (8) | `巳` (6) | No |
| 17 | `thien_quy:thien_di` | `thien_quy` | `thien_di` | `NAME_COLLISION` | `PLACEMENT_CONFLICT` | `午` (7) | `辰` (5) | No |
| 18 | `thien_tho:dien_trach` | `thien_tho` | `dien_trach` | `PLACEMENT_CONFLICT` | — | `寅` (3) | `寅` (3) | Yes (accidental 1/12) |
| 19 | `thien_tho:huynh_de` | `thien_tho` | `huynh_de` | `PLACEMENT_CONFLICT` | — | `午` (7) | `寅` (3) | No |
| 20 | `thien_tho:no_boc` | `thien_tho` | `no_boc` | `PLACEMENT_CONFLICT` | — | `卯` (4) | `寅` (3) | No |
| 21 | `thien_tho:phu_mau` | `thien_tho` | `phu_mau` | `PALACE_SCOPE_CONFLICT` | `PLACEMENT_CONFLICT` | `丑` (2) | `寅` (3) | No |
| 22 | `thien_tho:phuc_duc` | `thien_tho` | `phuc_duc` | `PLACEMENT_CONFLICT` | — | `卯` (4) | `卯` (4) | Yes (accidental 1/12) |
| 23 | `thien_tho:tai_bach` | `thien_tho` | `tai_bach` | `PLACEMENT_CONFLICT` | — | `午` (7) | `卯` (4) | No |
| 24 | `thien_tho:tat_ach` | `thien_tho` | `tat_ach` | `PLACEMENT_CONFLICT` | — | `辰` (5) | `寅` (3) | No |
| 25 | `thien_tho:thien_di` | `thien_tho` | `thien_di` | `PLACEMENT_CONFLICT` | — | `巳` (6) | `卯` (4) | No |

---

## 5-Point Anti 1 Handoff

1. **Block `PLACEMENT_CONFLICT` stars (`thien_khong`, `hong_loan`, `thien_tho` — 9 non-`phu_mau` records) from B3 Quanshu/Nam Phái natal V3 serving:** Their 1607 formulas (`chiYear+2`, `chiYear+1` fwd, `chiYear+3`) conflict directly with B3 (`chiYear+1`, `5-chiYear` bwd, `than+chiYear-1`). Adopting them into B3's default natal engine requires an explicit Shiba Feixing school profile, not silent insertion.
2. **Block `NAME_COLLISION` stars (`thien_phuc`, `thien_quy` — 8 non-`phu_mau` records) from merging with B3 `thien_phuc` / `thien_quy`:** 1607 `天福` (year-branch) and `天貴` (year-branch `天乙始泰`) are ontologically separate stars from B3 `Thiên Phúc` (year-stem) and `Thiên Quý` (hour+day `Ân Quang–Thiên Quý`).
3. **Quarantine the 3 `PALACE_SCOPE_CONFLICT` records (`thien_phuc:phu_mau`, `thien_quy:phu_mau`, `thien_tho:phu_mau`):** Their 1607 clauses belong to `十二相貌宮` (personal physiognomy/appearance), not `父母宮` (parents). Never serve them under `phu_mau` parent-relationship prose.
4. **Gate the 5 `CONDITIONAL_EQUIVALENCE` records (`thien_dieu:no_boc`, `thien_hinh:no_boc`, `thien_hu:*`) behind explicit owner domain rulings:** Require explicit adjudication for (a) 1607 leap-month handling, (b) non-transfer of Shiba Feixing co-stars (`天異` ≠ B3 `Thiên Y`, `毛頭`/`天杖`/`天刃` absent from B3), and (c) differing `Mệnh` (`6-M-H`) and 12-palace ordering.
5. **Preserve fail-closed governance until provenance and rights clear:** All 25 records stay `INERT / WITHHELD`, `registeredInV3Release: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

---

## Verification

```bash
node docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/verify.mjs --check
node --test backend/test/anti2Wave21ShibaFeixingCompatibility.test.mjs
```
