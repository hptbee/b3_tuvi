# Wave 6 SA-08 — Batch N Six Pre-`J2:553` `Mệnh` Candidates Deep Verification & Unlock Dossier

> **Status:** `VERIFIED_PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT` (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **Scope:** Deep verification of the **6** pre-`J2:553` supporting-star `Mệnh` candidates in Wave 5 **Batch N** ([batch.v1.json](../../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json)) and [wave5-ext-menh-cohorts.json](../../supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json), verified against [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), [validate-sup-ext-blockers.mjs](../../../../../scripts/research/validate-sup-ext-blockers.mjs), and [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs).
> **Machine-Readable Artifact:** [batch-n-menh-6-verification.v1.json](batch-n-menh-6-verification.v1.json) (`schema: "b3.wave6-sa08-batch-n-verification/1"`).

---

## 1. Executive Summary (`+6` Net-New `Mệnh` Cells)

Batch N closes the final **6** `J2` `SOURCE_READY` `Mệnh` cells from [source-ready-30-disposition.json](../../supporting-wave15-prepared-cohorts/source-ready-30-disposition.json), advancing the prepared supporting pool from `99` cohorts / `94` cells to **`105` cohorts / `100` cells** (`87 / 99` `SOURCE_READY` cells prepared; `0` unprepared `J2` cells remaining):

| # | `unitId` | Cell | `J2` Span (Batch N / Cohort) | Span LF SHA-256 (`batch.v1.json`) | Heading Provenance | `native_sex` | `FORBIDDEN_BRIGHTNESS_5` | Set & Self-Exclusion |
| :---: | --- | --- | --- | --- | --- | :---: | :---: | --- |
| 1 | `P2:van_xuong:menh:1` | `van_xuong:menh` | `J2:393-395` (`394-395`) | `f340152bc6eb21fc...` | `J2:393 文昌入男命吉兇訣` | `"male"` | **Yes** (`0` `brightness` / `0` `SUP-BR`) | `SUP-JI` (`van_xuong` excluded) |
| 2 | `P2:ta_phu:menh:1` | `ta_phu:menh` | `J2:418-420` (`419-420`) | `dfc8f6fc6bc406c3...` | `J2:418 左輔入男命吉兇訣` | `"male"` | **Yes** (`0` `brightness` / `0` `SUP-BR`) | `SUP-JI` (`ta_phu` excluded) |
| 3 | `P2:huu_bat:menh:1` | `huu_bat:menh` | `J2:429-431` (`430-431`) | `064b98fba6553fcd...` | `J2:429 右弼入男命吉兇訣` | `"male"` | **Yes** (`0` `brightness` / `0` `SUP-BR`) | `SUP-JI` (`huu_bat` excluded) |
| 4 | `P2:kinh_duong:menh:1` | `kinh_duong:menh` | `J2:456-459` (`458-459`) | `e0f39574cbf26645...` | `J2:456 擎羊入男命吉兇訣` | `"male"` | No (`SUP-BR` declared; `閑宮` unmapped) | `SUP-SISHA` (`kinh_duong` excluded) |
| 5 | `P2:hoa_tinh:menh:1` | `hoa_tinh:menh` | `J2:478-480` (`479-480`) | `841ba938716a2837...` | `J2:478 火星` (essay) | `null` (general + `女命`) | **Yes** (`0` `brightness` / `0` `SUP-BR`) | `SUP-SISHA` (`hoa_tinh` excluded) |
| 6 | `P2:linh_tinh:menh:1` | `linh_tinh:menh` | `J2:484-485` (`485`) | `0623fe263eb5b68c...` | `J2:484 鈴星` (essay) | `null` (general + `女命`) | **Yes** (`0` `brightness` / `0` `SUP-BR`) | `SUP-SISHA` (`linh_tinh` excluded) |

---

## 2. Exact `J2` Source Scope, Line Digests & Heading Provenance

All 6 candidates are bound to [derived-juan2.txt](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`fileLfSha256: b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`):

1. **`P2:van_xuong:menh:1` (`J2:393–395`):**
   - `J2:393` (`e4a248d7b36d0ef812e796f7b86d436c50f88b68e009dbf63eb2f7cea238340d`): `文昌入男命吉兇訣` (Male `Mệnh` verse heading).
   - `J2:394` (`6b988fff0f5e7615ab50b4912f4453ed6f54b3b100d6cfcb01341b8a2379f73d`): `文昌坐命旺宮臨，誌大財高抵萬金，文藝精華心壯大，須教平步上青雲。`
   - `J2:395` (`136e273ca96f6466a6bce9d780d8602bcd4a151bac02a62a88b790998a756dbd`): `文昌守命亦非常，限不夭傷福壽長，只怕限沖逢火忌，須教夭折帶刑傷。`
   - General essay `J2:388` and female verses `J2:396–398` (`文昌入女命吉兇訣`) are strictly separated.
2. **`P2:ta_phu:menh:1` (`J2:418–420`):**
   - `J2:418` (`8d0aa5a125469ec9f5e9899acbbc21477c3275d5eb3d3969566e5681e22cc510`): `左輔入男命吉兇訣` (Male `Mệnh` verse heading).
   - `J2:419` (`aeb4004ba601160007c9146e504dcf09daa2694bd721a7cd636e24e9d596bc84`): `左輔尊星能降福，風流敦厚通今古，紫府祿權貪武會，文官武職多清貴。`
   - `J2:420` (`043764297976098ae23a2eb8ee4d281769572d9edcaea5cda41cb7dc36ce10a0`): `羊陀火鈴三方照，縱有財官非吉兆，廉貞破巨更來沖，若不傷殘終是夭。`
   - General essay `J2:417` and female verses `J2:421–423` (`左輔入女命吉兇訣`) remain separate.
3. **`P2:huu_bat:menh:1` (`J2:429–431`):**
   - `J2:429` (`b54f79c287c15efe3080a71aa7a04ca612f95dfceef2487276bf35ccdce84f55`): `右弼入男命吉兇訣` (Male `Mệnh` verse heading).
   - `J2:430` (`ec8e50bb5ebbe10e308c43e7ad28287107c30bf1b1142543b4be01d702322472`): `右弼天機上宰星，命逢重厚最聰明，若無火忌羊陀會，加吉財官冠世英。`
   - `J2:431` (`c42a6bbf6dc88d722f1920cfbd61ee7c2b51d4a49061fcf1c24d74af40f160ef`): `右弼尊星入命宮，若還殺湊主常庸，羊陀空劫三方湊，須知帶疾免災兇。`
   - `J2` prints no separate `右弼入女命吉兇訣` (jumping directly to `J2:432 右弼入限吉兇訣`); general essay `J2:428` is kept separate.
4. **`P2:kinh_duong:menh:1` (`J2:456–459`):**
   - `J2:456` (`a0a572c95e22be3a2e1e42cd6bcd3ad1e4ed5b45777e762c8b4b554dc38c4d90`): `擎羊入男命吉兇訣` (Male `Mệnh` verse heading; distinct from duplicate heading `J2:462` which governs transit `擎羊守限細推詳`).
   - `J2:457` (`aebdebf0b65d6786956ebfb84e2e532fcafffa8fe53d80340534071ac1484150`): `祿前一位安擎羊，上將逢之福祿加，更得貴人相守照，兵權萬裏壯皇家。`
   - `J2:458` (`be9b578a00fee1797c9afa90c602088332b95c8bf5738e1467106480d47550ba`): `擎羊守命性剛強，四墓生人福壽長，若得紫府來會合，須知財谷富倉箱。`
   - `J2:459` (`8aeb0239257208df01ea9ee684ce4aa45b6c05177e1e2129820d2019862f0025`): `擎羊一曜落閑宮，陀火沖兮便是兇，更若身命同劫殺，定然夭絕在途中。`
5. **`P2:hoa_tinh:menh:1` (`J2:478–480`):**
   - `J2:478` (`dfbd8b22727ac5f4f7a8d8eb55b20d03dcb2747e4f9114c36173ac509b9662f6`): `火星` (General star essay heading; `J2` has no solo `火星入男命吉兇訣`, jumping to `J2:481 火星入限吉兇訣` and `J2:489 火鈴二星入男命吉兇訣`).
   - `J2:479` (`98789e9d889775eaf4b4c8fbece11647d9bfbd7a053a5a596fb53f97bc89ccbc`): General and `女命` clauses (`火星，南鬥浮星…女命心毒內狠外虛狡詐，淩夫克子，不守婦道，多是非，淫欲下賤。`).
   - `J2:480` (`cc4a91eb20f900012ff89062d4459fee6345d82aefb2aa1d11fdb7f52e1c98b3`): Birth-year triad line (`寅午戌人宜，申子辰人陷災吝困頓，巳酉丑人得地吉，亥卯未人利益，吉多發福。`).
6. **`P2:linh_tinh:menh:1` (`J2:484–485`):**
   - `J2:484` (`6133daf8ef5a2905e467415b973a391f0f606e9b098414d561a8173285045608`): `鈴星` (General star essay heading; `J2` has no solo `鈴星入男命吉兇訣`, jumping to `J2:486 鈴星入限吉兇訣` and `J2:489 火鈴二星入男命吉兇訣`).
   - `J2:485` (`366910fc5390945fda7253ae9567812165e8b51ad9a522152a253ba415050301`): General and `女命` clauses (`鈴星火，南鬥浮星…女命性剛背六親，傷夫克子，遇吉始能豐足。`).

---

## 3. Gender Restrictions, Female Negative Controls & `OD-INTERP-01` / `OD-INTERP-02` Audit

### 3.1 Four Male-Restricted Units (`入男命吉兇訣` -> `{ op: "native_sex", sex: "male" }`)
- **`P2:van_xuong:menh:1`**, **`P2:ta_phu:menh:1`**, **`P2:huu_bat:menh:1`**, and **`P2:kinh_duong:menh:1`** are authored under explicit `入男命吉兇訣` headings (`J2:393`, `J2:418`, `J2:429`, `J2:456`).
- Each encodes `{ "op": "native_sex", "sex": "male" }` in `p2Unit.predicate.items` and provides a real engine-cast `femaleControl` witness where the host star is present in `Mệnh` on a female chart (`gender: "nu"`).
- Under `evaluateSupportingPendingUnit` ([supportingPendingEval.js](../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js)) with required decisions active, all 4 `femaleControl` witnesses deterministically return `status: "NO_MATCH"` with `reasons: ["GENDER_MISMATCH:female"]` (semantic disposition: `DOES_NOT_APPLY`), proving male verses never leak onto female charts.

### 3.2 Two General + `女命` Essay Units (`OD-INTERP-01` & `OD-INTERP-02` Unsoftened Preservation)
- **`P2:hoa_tinh:menh:1`** (`J2:479–480`) and **`P2:linh_tinh:menh:1`** (`J2:485`) are general star essays that explicitly cover both general native clauses and trailing `女命` clauses. Neither unit restricts `native_sex`; both `unresolvedHostMatch` (`nam`) and `unresolvedFemaleHostMatch` (`nu`) evaluate to `UNRESOLVED`.
- Per [INTERPRETATION_EDITORIAL_POLICY.md](../../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (`OD-INTERP-01`, `OD-INTERP-02`), all adverse physical, kinship, longevity, and female morality/family clauses (`唇齒四肢有傷`, `繈褓災厄，孤克下局`, `女命心毒內狠外虛狡詐，淩夫克子，不守婦道，多是非，淫欲下賤` on `hoa_tinh`; `性毒形神破相`, `居陷地夭折破相延壽`, `女命性剛背六親，傷夫克子` on `linh_tinh`) are translated faithfully in `editorial.paragraphs[2]` and indexed in `sentenceMap` (`sentenceIndex: 3`) without omission or euphemism.

---

## 4. Brightness Ambiguity Handling (`FORBIDDEN_BRIGHTNESS_5` & Unmapped `閑宮`)

Cross-witness analysis in [supbr-ext-primary-witness-matrix.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) confirms:

1. **`FORBIDDEN_BRIGHTNESS_5` Non-Invocation (`van_xuong`, `ta_phu`, `huu_bat`, `hoa_tinh`, `linh_tinh`):**
   - None of these 5 stars has a valid, uncontested 12-branch palace brightness table in `J2` (`supbr-j2-wave3.v1.json` covers only `van_khuc`, `kinh_duong`, `da_la`).
   - Specifically: `van_xuong` `J2:394` names `旺宮臨`, yet `J2:389–392` has zero `旺` or `陷` and clashes with Ming/Qing tables at `寅午戌` and `卯`; `ta_phu` and `huu_bat` have zero 12-branch tables in any witness; `hoa_tinh` `J2:480` grades birth-year triads (`寅午戌人..亥卯未人`); `linh_tinh` `J2:485` names `入廟`/`陷地` with zero `J2` table and a 6-branch Ming `W1V` vs Qing `WQC`/`WS3` conflict.
   - All 5 candidates contain **zero** `{ "op": "brightness" }` leaves and **zero** `MDC-SUPBR/1#SUP-BR` keys in `requiredDecisions`.
2. **Unmapped `閑宮` on `P2:kinh_duong:menh:1` (`J2:459`):**
   - `kinh_duong` declares `MDC-SUPBR/1#SUP-BR` (since `kinh_duong` is in `supbr-j2-wave3.v1.json` for `入廟` at `辰戌丑未` and `陷地` at `子午卯酉`), but `J2:459` states `擎羊一曜落閑宮`.
   - Because `J2:56–60` (`落閑宮`) lists only 8 major stars and omits `擎羊`, `P2:kinh_duong:menh:1` omits any `brightness` leaf and fails closed via `UNMAPPED_BRIGHTNESS_TOKEN:XIAN_GONG`.

---

## 5. Set Membership & Mandatory `selfExclusionDisclosure`

All 6 Batch N candidates satisfy `EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH` enforced by [validate-sup-ext-blockers.mjs](../../../../../scripts/research/validate-sup-ext-blockers.mjs) and [preflight-supporting-batches.mjs](../../../../../scripts/release/preflight-supporting-batches.mjs):

- **`SUP-JI` Members (`hostMemberOfSupSetJi: true`):**
  - `P2:van_xuong:menh:1` (`van_xuong`)
  - `P2:ta_phu:menh:1` (`ta_phu`)
  - `P2:huu_bat:menh:1` (`huu_bat`)
- **`SUP-SISHA` Members (`hostMemberOfSupSetSisha: true`):**
  - `P2:kinh_duong:menh:1` (`kinh_duong`)
  - `P2:hoa_tinh:menh:1` (`hoa_tinh`)
  - `P2:linh_tinh:menh:1` (`linh_tinh`)

Every candidate includes a Han-free, code-free Vietnamese `selfExclusionDisclosure.disclosedVi`.

---

## 6. Per-Candidate Unlock Decomposition (`+6` Net-New `Mệnh` Cells)

Per [supporting-extended-blockers-spec.v1.draft.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json), [verb-hao-18-clause-decomposition.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json), and [than-and-w1-leads-audit.v1.json](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json), each candidate's unlock path decomposes into exact sub-rulings:

| `unitId` | Base `MDC-SUP*` Keys | Pre-`J2:553` & `Thân` Scope (`OD-SUP-THAN-01` / `VH-B3-05`) | Brightness Sub-Ruling (`OD-SUPBR-EXT-01`) | Verb / `耗忌` / Co-Star Sub-Ruling (`OD-SUP-VERB-HAO-01` / `OD-P3-COSTARS`) |
| --- | --- | --- | --- | --- |
| `P2:van_xuong:menh:1` | `SUP-ZONE`, `SUP-JI` | `ESSAY_BEFORE_J2_553_SCOPE`: bind paired male `Mệnh` verses `J2:394–395` (`文昌坐命`/`守命`) | Matrix `#1` (`BRIGHTNESS_NO_J2_TABLE:VAN_XUONG`): resolve `J2:394 旺宮` vs `J2:389–392` (`入廟`/`得地`/`利益` only) & `寅午戌` Ming/Qing conflict | `VH-1` (`逢` in `逢火忌`), `VH-2` (`HAO_KY_IDENTITY` on `火忌`), plus `TEMPORAL_XIAN_CHONG_SCOPE` (`限沖`) |
| `P2:ta_phu:menh:1` | `SUP-ZONE`, `SUP-JI` | `ESSAY_BEFORE_J2_553_SCOPE`: bind paired male `Mệnh` verses `J2:419–420` | Matrix `#8` (`BRIGHTNESS_NO_J2_TABLE:TA_PHU`): Option A confirm no brightness condition in `J2:419–420` (zero table in repo) | `VH-1` / `OD-P3-COSTARS`: `紫府祿權貪武會` (`COSTAR_RELATION_SCOPE`, `QUYEN_LOC_IDENTITY`) + `J2:420` `三方照` & `更來沖` (`SAN_FANG_ZHAO_AND_CHONG_SCOPE`) |
| `P2:huu_bat:menh:1` | `SUP-ZONE`, `SUP-JI`, `SUP-SHA`, `SUP-SISHA` | `ESSAY_BEFORE_J2_553_SCOPE`: bind paired male `Mệnh` verses `J2:430–431` (`命逢`/`入命宮`) | Matrix `#11` (`BRIGHTNESS_NO_J2_TABLE:HUU_BAT`): Option A confirm no brightness condition in `J2:430–431` (zero table in repo) | `VH-2` (`HAO_KY_IDENTITY` on `J2:430 若無火忌羊陀會`) + `VH-1` (`TAIL_VERB_COU_UNRESOLVED` on `J2:431 殺湊` & `羊陀空劫三方湊`) |
| `P2:kinh_duong:menh:1` | `SUP-BR`, `SUP-ZONE`, `SUP-SISHA` | `ESSAY_BEFORE_J2_553_SCOPE` (`J2:457–459`) + `OD-SUP-THAN-01#Q1b` (`THAN_SCOPE_SHEN_MING` on `J2:459 身命同劫殺`) | `KINH_DUONG_MENH_XIAN_GONG_GRADE_UNMAPPED` (`UNMAPPED_BRIGHTNESS_TOKEN:XIAN_GONG` at `J2:459 落閑宮`, absent from `J2:56–60`) | `VH-1` / `VH-3` / `OD-P3-COSTARS`: `四墓生人` (`BIRTH_YEAR_BRANCH_SI_MU`), `貴人相守照` & `紫府來會合` (`COSTAR_RELATION_SCOPE`), `同劫殺` (`VH-3`) |
| `P2:hoa_tinh:menh:1` | `SUP-ZONE`, `SUP-SISHA` | `ESSAY_BEFORE_J2_553_SCOPE`: bind solo essay `J2:478–480` to natal `hoa_tinh:menh` | Matrix `#13` (`BRIGHTNESS_NO_J2_TABLE:HOA_TINH`): Option A keep fail-closed, or Option B rule `J2:480` birth-year triads vs `WQC`/`WS3` 12-branch table | `VH-1` / `OD-P3-COSTARS`: `貪狼廟旺同度` & `與擎羊同垣` (`COSTAR_THAM_LANG_KINH_DUONG`), `BIRTH_YEAR_TRIAD_J2_480`, and non-chart `BIRTH_REGION_DONG_NAM_XI_BEI` |
| `P2:linh_tinh:menh:1` | `SUP-ZONE`, `SUP-JI`, `SUP-SISHA` | `ESSAY_BEFORE_J2_553_SCOPE`: bind solo essay `J2:484–485` to natal `linh_tinh:menh` | Matrix `#19` (`BRIGHTNESS_NO_J2_TABLE:LINH_TINH`): Option A keep fail-closed (Ming `W1V` vs Qing `WQC`/`WS3` 6-branch conflict) | `VH-1` / `OD-P3-COSTARS`: `遇貪狼武曲` & `會紫府左右` (`COSTAR_THAM_VU_TU_PHU_TA_HUU`), `BIRTH_YEAR_TRIAD_YIN_WU_XU`, and non-chart `BIRTH_REGION_DONG_NAM_XI_BEI` |

---

## 7. Verification Commands

```bash
node --test backend/test/supportingWave6Sa08BatchNMenh6.test.mjs
```
