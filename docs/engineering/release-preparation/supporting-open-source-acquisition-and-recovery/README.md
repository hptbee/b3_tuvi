# Supporting-Star Ultimate Completion — Lane 2: Open Source Acquisition & Barred/Quarantined Recovery

> **FAIL-CLOSED GOVERNANCE LOCK (`21/21` LOCKS ENFORCED):**
> `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false` | `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `definiteFutureEventPredictionsAllowed: false` | `scoring: "NONE"` | `netting: false` | `universalPrecedence: null`.

- **Schema:** `b3.supporting-open-source-acquisition-and-recovery/1`
- **Branch:** `anti1/supporting-open-source-acquisition-and-recovery`
- **Baseline Commit:** `75fec5d24c9eca125bb5ffd8f0d86863377d6a42`
- **Canonical `packageSha256`:** `d9b2afcb401f618f5398ec7f946a45e202e67fc51c958a364b5a4912ea11975e` (`4,112` lines `< 4,500`)
- **Machine Artifact:** [`acquisition-and-recovery.v1.json`](./acquisition-and-recovery.v1.json)
- **Deterministic Verifier:** [`verify.mjs`](./verify.mjs) (`--write` / `--check` / `--strict-pr-scope`)
- **Regression Suite:** [`verify.test.mjs`](./verify.test.mjs)

---

## 1. Disjoint `592`-Cell Accounting (`400 + 184 + 8 = 592`, `overlap = 0`, `omissions = 0`)

Reconciled against [`successor.v2.json`](../supporting-wave19-canonical-948-census/successor.v2.json) and PR `#1031` ([`supporting-phase-de-reconciliation-and-triage.v1.json`](../supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json)):

| Scope Group | Cells | Outcome in This Audit |
| --- | ---: | --- |
| `NO_SOURCE` (`99` + `139` + `112` + `50`) | 400 | `0` newly recovered compatible 12-palace passages (`400/400` `EXHAUSTED_IN_ACCESSIBLE_OPEN_ARCHIVES`; `11` `menh` cells also blocked by `Juan 4 ff. 1-3`) |
| `BARRED_TAN_BIEN_OD_SRC_TB_01` | 171 | `OD-SRC-TB-01` strictly preserved (`0` paraphrasing evasion); **`26`** cross-school pre-1956 antecedents documented in *Wanli 1607* (`INERT`, behind `OD-WANLI-1607-SCHOOL-PROFILE`) |
| `BARRED_KV_POINT2_OD_SUP_KV_01` | 12 | Pair-subject `魁鉞` cells (`thien_khoi`/`thien_viet` × `6` palaces) remain barred under [`OD-SUP-KV-01`](../../../planning/adoption/OD-SUP-KV-01.decision.md) Point 2 Answer (c) |
| `BARRED_KV_POINT4_OD_SUP_KV_01` | 1 | `thien_khoi:tat_ach` remains barred under [`OD-SUP-KV-01`](../../../planning/adoption/OD-SUP-KV-01.decision.md) Point 4 pending human verification of `PALEO-PKT-03` (`v2_f0059 R c7`) |
| `QUARANTINED` | 8 | `4` Wave 4 `co_than` (`EX-FF-01`) + `4` Wave 13 Xiaoer (`bac_si:menh`, `quan_phu_1ee7:menh`, `thanh_long:menh`, `tu_phu:menh`) remain `QUARANTINED` |
| **Audited Subtotal** | **592** | **`0` overlaps, `0` omissions** (`+ 356` remaining canonical cells = `948`) |

---

## 2. Workstream F — Open Classical Archive Investigation (`400 NO_SOURCE` + `14 ACCESS_BLOCKED`)

### Open Archive & Catalog Results (`0/14` Blocked Editions Unlocked)

1. **`zh.wikisource.org` (*Chinese Wikisource*):** *Ziwei Doushu Quanshu* still contains Vols. 1–3 only (`卷四` and *Quanji* remain missing). Re-checking *Quanshu* Vols. 1–3, *Wanli Xu Daozang* 1607 (*Ziwei Doushu*, 3 *juan*), *Gujin Tushu Jicheng*, *Sanming Tonghui*, *Xingxue Dacheng*, *Zhangguo Xingzong*, and *Xingshi Yinyuan Zhuan* Ch. 61 yielded **`0`** missed compatible 12-palace readings for the `400` `NO_SOURCE` cells.
2. **`dl.ndl.go.jp` (*NDL*) & `digital.archives.go.jp` (*NAJ*):** NDL open web search returns only modern Japanese books (e.g., `info:ndljp/pid/14888589`, onsite-only `館内限定公開`), with `0` open Ming/Qing *Quanji* or *Jielan* scans. NAJ `子060-0001` (`file/1078787`) remains physically missing *Juan 4* ff. 1–3 (`11` `menh` cells blocked behind `PALEO-PKT-01` / `GATE-PLATE-NAJ-03`).
3. **`archive.org` (*Internet Archive*):** Open search surfaces borrow-restricted/garbled-OCR volumes (*Feixing Ziwei Doushu*, *Ming Kangjie Shuoyi Quanshu Ziwei Doushu*, etc.) plus already-excluded items (`ia:20260506_20260506_1217`, `ia:20210924_20210924_0431`); `0` clean open *Quanji* or *Jielan* replacements.
4. **Newly Recorded Catalog Leads (`shuge.org` & `aks.ac.kr`):**
   - `shuge.org`: Archives Ming woodblock *Quanshu* (`《新锓希夷陈先生紫微斗数全书》`) and community bibliographical discussions of 1581 *Jielan* (`《新刻纂集紫微斗数捷览》`, Anhui Museum / 2016 Xinyitang facsimile) and *Shiba Feixing Quanji*; requires manual plate/edition inspection (`rights: UNRESOLVED`, `sourceAuthentication: UNRESOLVED`).
   - `aks.ac.kr`: Catalog metadata for `《新刊希夷陳先生紫微斗數全集》`, `《紫微斗數補遺》` (Jangseogak), `《新刻合倂十八飛星策天紫微斗數全集》` (Hanyang Univ. Ilsa Collection), and `《古今命星圖》`; catalog metadata only (`ACCESS_BLOCKED` for automated full-text extraction).
5. **`14 ACCESS_BLOCKED` Targets ([`wave25-sources-and-handoffs.v1.json`](../archives-wave25-sources-and-handoffs/wave25-sources-and-handoffs.v1.json)):** `0/14` unlocked in accessible open archives (`ACCESS_BLOCKED_OR_REQUIRES_PHYSICAL_OR_PAYWALLED_EDITION`).

### Priority Star Families & 4-Bucket Triage Verdicts

- **`50 PARTIAL_PALACE_COVERAGE_SILENT_HERE` (`10` stars):**
  - `thien_ma` (`no_boc, tu_tuc`): *Quanshu* Vol. 1 `〈問天馬星所主若何〉` explicitly covers `身命`, `夫妻宮` (`寅申巳亥`), and `大限/小限`, while Vol. 3 covers `祿馬不落空亡`; `0` passages for `no_boc` or `tu_tuc`.
  - `kiep_sat` (`7` silent palaces): *Quanshu* Vol. 1 `〈增補太微賦〉` (`多學少成只為擎羊逢劫殺`) and `〈骨髓賦〉` (`運限逢劫殺`) are general/limit; generic `擎囚耗殺`/`耗殺` excluded (`EX-FF-04`).
  - `bach_ho` (`huynh_de, no_boc`), `tang_mon` (`thien_di`), `dieu_khach` (`7` cells), `tuong_quan` (`phu_mau, tat_ach`), `benh_phu` (`9` cells), `dia_vong` (`9` cells), `thien_la` (`9` cells), `thai_tue` (`dien_trach, no_boc`): Silent outside already-acquired palaces/limits.
- **`99 STAR_ABSENT_FROM_CHECKED_CLASSICS` (`10` stars):**
  - `pha_toai`, `thien_tai`, `thien_quan`, `quoc_an`, `luu_ha`, `thien_giai`, `dia_giai`, `thieu_am`, `thieu_duong`, `duong_phu`: Confirmed absent as 12-palace prose in *Quanshu* Vols. 1–3 & *Wanli 1607*. Wikisource hits for `破碎`, `天官`, `天才`, `天解`, `地解`, `流霞` belong to *Qizheng Siyu* / *Ziping* / *Liuren* works (*Xingxue Dacheng*, *Zhangguo Xingzong*); `唐符` (`duong_phu`) has `0` hits.
- **`139 GENERAL_GLOSS_OR_FORMULA_ONLY` (`18` stars):**
  - `bac_si` (`10` cells), `thien_hy` (`5` cells), `an_quang`, `giai_than`, `hi_than`, `long_duc`, `long_tri`, `luc_si`, `nguyet_duc`, `phi_liem`, `phong_cao`, `phuc_binh`, `phuong_cac`, `tau_thu`, `thanh_long`, `thien_duc`, `truc_phu`, `tue_pha`: Placement formulas (`安紅鸞天喜訣`, `安天德月德解神訣`), Doctor-12 universal glosses (`博士屬水主聰明…`), or Vol. 3 Xiaoer physiognomy only; cannot be promoted to 12-palace readings without an owner universal-vs-contextual rule.
- **`112 HOMONYM_OR_PALACE_NAME_COLLISION_ONLY` (`14` stars):**
  - `co_than` (`3` cells) & `qua_tu` (`3` cells): *Quanshu* `七殺` epithet / *Wanli 1607* `孤神` (`紫微`) / `女命骨髓賦` (`武曲之宿為寡宿`) + *Ziping/Bazi* `孤辰寡宿` (*Gujin Tushu Jicheng*, *Xingxue Dacheng*).
  - `hoa_cai` (`6` cells): `兩重華蓋` formation name (`EX-FF-03`), not `Tướng Tinh` ring Hoa Cái.
  - `thien_khong` (`4` cells): *Quanshu* `天空` = hour-based `dia_khong`; *Wanli 1607* `天空` omits `五男女宮`, `六奴僕宮`, `十官祿宮`, `十二相貌宮`.
  - `bat_toa` (`6`), `tam_thai` (`7`), `phuc_duc` (`11`), `quan_phu_1ee7` (`10`), `quan_phu_f9` (`8`), `thai_phu` (`10`), `thien_tru` (`12`), `thien_y` (`9`), `tu_phu` (`11`), `van_tinh` (`12`): All homonym/alias collisions preserved.
- **Note on non-`NO_SOURCE` brief stars:** `thien_tho` (`0` `NO_SOURCE`, all `12` in W20/W21), `tieu_hao` & `dai_hao` (`0` `NO_SOURCE`, `11` authored/gated + `1` `huynh_de` in `BARRED_TAN_BIEN`), `dao_hoa` (`0` `NO_SOURCE`, `5` authored/gated + `1` locator-only + `6` `BARRED_TAN_BIEN`), and `hong_loan` (`0` `NO_SOURCE`, `2` authored/gated + `2` W20/W21 + `8` `BARRED_TAN_BIEN`).

---

## 3. Workstream G — Audit of All `184` Barred & `8` Quarantined Cells (`192` Total)

1. **`171` `BARRED_TAN_BIEN_OD_SRC_TB_01` (`44` stars, [`OD-SRC-TB-01`](../../../planning/adoption/OD-SRC-TB-01.decision.md) preserved):**
   - Zero paraphrasing evasion attempted; `OD-SRC-TB-01` remains 100% intact.
   - Identified **`26` independent pre-1956 cross-school antecedents** in *Wanli Xu Daozang* 1607 (`EXT_WANLI_XU_DAOZANG_ZWDSS_1607`, `zh.wikisource.org/wiki/紫微斗數`):
     - `hong_loan` (`8/8` barred cells: `dien_trach, huynh_de, phu_mau, phuc_duc, quan_loc, tai_bach, tat_ach, thien_di` — placement conflicts on 10/12 birth years + `十二相貌宮` `PALACE_SCOPE_CONFLICT` on `phu_mau`)
     - `thien_quy` (`6/8` observed: `dien_trach, huynh_de, phuc_duc, quan_loc, tai_bach, tu_tuc` — placement conflict: year-branch vs B3 hour+day)
     - `thien_hu` (`4/6` observed: `dien_trach, phuc_duc, quan_loc, tu_tuc` — `CONDITIONAL_EQUIVALENCE` behind 1607 geometry isolation)
     - `thien_khoc` (`4/6` observed: `dien_trach, no_boc, quan_loc, tu_tuc` — placement conflict)
     - `thien_dieu` (`3/7` observed: `dien_trach, quan_loc, tat_ach` — `CONDITIONAL_EQUIVALENCE`, note 1607 equates `天姚` with `咸池`)
     - `thien_hinh` (`1/1` observed: `phuc_duc` — `CONDITIONAL_EQUIVALENCE` with `天刃`)
   - All `26` remain strictly `INERT` / `WITHHELD` behind `OD-WANLI-1607-SCHOOL-PROFILE` + `GATE-RIGHTS-WIKISOURCE-02` + `GATE-HIST-AUTH-04` (see [`wave21-shiba-feixing-25-compatibility.v1.json`](../school-mapping-wave21-shiba-feixing/wave21-shiba-feixing-25-compatibility.v1.json)) and **never** override `OD-SRC-TB-01` or Nam Phái. For `tieu_hao:huynh_de`, `dai_hao:huynh_de`, `dao_hoa` (`6`), `co_than` (`5`), `qua_tu` (`9`), `pha_toai` (`1`), `thien_hy` (`5`), `hoa_cai` (`4`), etc., `0` independent pre-1956 12-palace antecedents were found in checked open archives.
2. **`13` `OD-SUP-KV-01` (`12` Clause 2 + `1` Clause 4):** All `12` pair-subject `魁鉞` cells and `thien_khoi:tat_ach` (`痼疾烟霞 / 痼疾尤多`) remain strictly barred under [`OD-SUP-KV-01`](../../../planning/adoption/OD-SUP-KV-01.decision.md).
3. **`8` `QUARANTINED`:** `4` Wave 4 `co_than` (`EX-FF-01` major-star epithet + Ziping/Bazi mismatch) and `4` Wave 13 Xiaoer (`bac_si:menh`, `quan_phu_1ee7:menh`, `thanh_long:menh`, `tu_phu:menh` — Vol. 3 pediatric physiognomy) remain `QUARANTINED`.

---

## 4. Verification Commands

```bash
node docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/verify.mjs --check
node --test docs/engineering/release-preparation/supporting-open-source-acquisition-and-recovery/verify.test.mjs
node scripts/check-doc-links.mjs
```
