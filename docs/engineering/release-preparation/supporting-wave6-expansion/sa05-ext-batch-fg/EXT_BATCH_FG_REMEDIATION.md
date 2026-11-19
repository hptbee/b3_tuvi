# SA-05 — Extended Batch F/G Semantic Blocker & Minimal Source-Bound AST Resolution Audit

- **Schema / Artifact:** [`ext-batch-fg-ast-resolutions.v1.json`](ext-batch-fg-ast-resolutions.v1.json) (`b3.wave6-sa05-ext-fg-resolutions/1`)
- **Batch F Source Artifact:** [`batch-f-supctx-ext-gated/batch.v1.json`](../../supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json) (`10` cohorts / `10` cells, `34` `ENGINE_CAST` witness controls)
- **Batch G Source Artifact:** [`batch-g-supbr-ext-gated/batch.v1.json`](../../supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json) (`7` cohorts / `7` cells, `33` `ENGINE_CAST` witness controls)
- **Primary Witness & Verb/Hao Matrices:**
  - [`supbr-ext-primary-witness-matrix.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json) (`OD-SUPBR-EXT-01`, 24 extended brightness-gated cells across `J2`, `WQC`, `W1C`, `W1V`, and `WS3`)
  - [`verb-hao-18-clause-decomposition.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json) (`OD-SUP-VERB-HAO-01`, 18 extended verb / `耗忌` / odd-token clauses across `VH-1`, `VH-2`, and `VH-3`)
  - [`supporting-extended-blockers-spec.v1.draft.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json) and [`DECISION_MEMO_AND_SPECS.md`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md)
- **Text Anchor:** [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`zwds-quanshu-1550:juan2` LF verbatim line spans)

---

## 1. Governance & State Boundary

All **17 extended SUPCTX/SUPBR cohorts** across Batch F (`10`) and Batch G (`7`) remain strictly **`INERT`**, **`WITHHELD`**, and **`registeredInV3Release: false`**:

1. **No Unilateral Release or Decision Adoption:** Neither `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `OD-SUPBR-EXT-01`, nor `OD-SUP-VERB-HAO-01` is adopted by this remediation packet. Under live `AUTHORITY_V2` (`loadPublishedDomainAuthority(ROOT)`), all 17 cohorts evaluate to `UNRESOLVED` on every host-matching chart.
2. **No Prohibited Interpretation Prose:** `interpretationAllowed: false`. All candidates carry empty `interpretation: {}` and contain zero unreviewed prose or commentary synthesis.
3. **Preserved Fail-Closed Invariants:** Every single `op: "unresolved"` leaf in Batch F and Batch G is preserved verbatim. None of the 5 forbidden brightness stars (`FORBIDDEN_BRIGHTNESS_5`: `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`) emits an `op: "brightness"` predicate or depends on `MDC-SUPBR/1#SUP-BR`.
4. **Source & Rights Posture:** `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.

| Cohort Partition | Batch F (`batch-f-supctx-ext-gated`) | Batch G (`batch-g-supbr-ext-gated`) | Total Cohorts | Total `ENGINE_CAST` Controls |
| --- | ---: | ---: | ---: | ---: |
| **`or`-Branching Partial-Match Cohorts** (Clean Limb `MATCH` + Contested Limb `UNRESOLVED`) | `1` | `2` | **`3`** | `20` |
| **All-Host Fail-Closed Cohorts** (Every Host-Matching Non-Excluded Witness `UNRESOLVED`) | `9` | `5` | **`14`** | `47` |
| **Combined Extended F/G Total** | **`10`** | **`7`** | **`17`** | **`67`** |

---

## 2. The 3 `or`-Branching Partial-Match Cohorts (Clean Limb `MATCH` vs. Contested Limb `UNRESOLVED`)

Three cohorts in Batch F and Batch G use top-level or nested `op: "or"` branching where **one source-grounded limb is already 100% resolved under `MDC-SUPCTX/1` (plus `MDC-SUPBR/1` for `van_khuc`)** and evaluates to **`MATCH`** on positive `ENGINE_CAST` witnesses once the base supporting contracts are closed, while the **sibling contested limb preserves its explicit `op: "unresolved"` leaf** and evaluates to **`UNRESOLVED`** on charts that enter only the contested branch:

### 2.1 Summary Comparison of the 3 Partial-Match Cohorts

| Unit ID (`cell`) | Batch | `J2` Line & Verbatim Clause | Clean `MATCH` Limb (Under `MDC-SUPCTX/1` / `MDC-SUPBR/1`) | Contested `UNRESOLVED` Limb (Preserved Fail-Closed Leaf) | Positive `MATCH` Controls | Contested `UNRESOLVED` Controls | Negative / `EXCLUDED` Controls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `P2:linh_tinh:huynh_de:1` (`linh_tinh:huynh_de`) | Batch F | `J2:574` (`27eb3b44…`): `鈴星入廟及加吉與寅宮有生氣主有兄弟，外宮縱有不和，加羊陀火空劫剋害孤立。` | Adverse malefic tail limb `加羊陀火空劫剋害孤立`: `supctx_zone_tail(verb: "gia", mode: "adverse_only", tailStars: ["kinh_duong","da_la","hoa_tinh","dia_khong","dia_kiep"])` | Auspicious / `寅宮有生氣` / `外宮` limbs: `supctx_xiangsheng` paired with `unresolved(key: "BRIGHTNESS_NO_J2_TABLE")` (`OD-SUPBR-EXT-01` cell `#20`) | `positive` (`1984-01-05 h2 nam`, branch `12` Hợi -> `MATCH`) | `yinCleanUnresolved` (branch `3` Dần), `nonYinCleanUnresolved` (branch `9` Thân), `oppositeMaleficUnresolved` (branch `6` Tị) -> `UNRESOLVED` | `negative` (`1984-01-02 h0 nam` -> `NO_MATCH`) |
| `P2:van_khuc:quan_loc:1` (`van_khuc:quan_loc`) | Batch G | `J2:756` (`7c45f64c…`): `文曲入廟武職更吉，文人加吉星要紫府相朝為上，若獨守只宜僧道，陷宮要與天機太陰同行亦吉，見羊陀火鈴空劫，蹭蹬不吉。` | `入廟`/`旺地` (`丑巳酉卯未亥` under `supbr-j2-wave3`) + `supctx_zone_tail(verb: "gia")` (with `要紫府相朝` trine limb) or `supctx_solo` (`獨守`) | `陷宮要與天機太陰同行亦吉`: `brightness(grades: ["陷地"])` (`午, 戌`) paired with `unresolved(key: "COSTAR_RELATION_SCOPE", reason: "COSTAR_RELATION_SCOPE:XIAN_THIEN_CO_THAI_AM")` (`OD-P3-COSTARS`) | `positive` (branch `4` Mão), `miaoSolo` (branch `10` Dậu), `soloWithZiFuTrine` (branch `4` Mão) -> `MATCH` | `negative` (branch `7` Ngọ, 陷地), `xianCoStar` (branch `7` Ngọ, 陷地 + `thien_co`), `miaoWithMinorOnly` (branch `10` Dậu, `OTHER_MINOR_PRESENT`) -> `UNRESOLVED` | `miaoWithMalefic` (`EXCLUDED`), `miaoWithMainStar` (`NO_MATCH`), `deDiClean` (`NO_MATCH`), `hostAbsent` (`NO_MATCH`) |
| `P2:van_khuc:tat_ach:1` (`van_khuc:tat_ach`) | Batch G | `J2:679` (`17488029…`): `文曲加吉一世少災，加羊陀火鈴忌星，陷宮多災。` | Non-`陷地` `文曲加吉一世少災` limb: `supctx_zone_tail(verb: "gia")` + `brightness(grades: ["入廟","旺地","得地","和平"])` | `加羊陀火鈴忌星，陷宮多災` limb: `brightness(grades: ["陷地"])` (`午, 戌`) paired with `unresolved(key: "CLAUSE_ATTACHMENT_OPEN", reason: "CLAUSE_ATTACHMENT_OPEN:GIA_MALEFIC_COMMA_XIAN_GONG")` (`OD-SUP-CLAUSE-01`) | `positive` (branch `6` Tị, 入廟), `positiveGiaJi` (branch `8` Mùi, 旺地) -> `MATCH` | `xianCleanUnresolved` (branch `11` Tuất, 陷地), `oppositeUnresolved` (branch `1` Tí, `OPPOSITE_ONLY`) -> `UNRESOLVED` | `negative` (`NO_MATCH`), `exclusion` (`EXCLUDED`), `xianWithMalefic` (`EXCLUDED`) |

### 2.2 Partial-Match Extraction Mechanics

- Why **`or` evaluation succeeds cleanly on the positive limb:** In the V3 contextual rule evaluator, `op: "or"` returns `MATCH` as soon as at least one child branch evaluates to `MATCH` (provided the enclosing `and` preconditions — host `star_present`, `supctx_ex1` main-star absence, and `supctx_zone_tail` malefic-6 exclusion where applicable — also hold).
- Why **non-positive host charts remain fail-closed:** When the clean limb evaluates to `NO_MATCH` (e.g., `linh_tinh` in `huynh_de` without host malefics, or `van_khuc` in `quan_loc` / `tat_ach` at `陷地` branches `午`/`戌`), `op: "or"` evaluates the contested sibling limb, encounters the preserved `op: "unresolved"` leaf (`BRIGHTNESS_NO_J2_TABLE`, `COSTAR_RELATION_SCOPE`, or `CLAUSE_ATTACHMENT_OPEN`), and returns `UNRESOLVED` (`NO_MATCH || UNRESOLVED === UNRESOLVED`).

---

## 3. The 14 All-Host Fail-Closed Cohorts (`9` in Batch F, `5` in Batch G)

In the remaining 14 cohorts, a top-level `op: "and"` (or both branches of a brightness split) includes at least one preserved `op: "unresolved"` leaf gated on **`OD-SUPBR-EXT-01`**, **`OD-SUP-VERB-HAO-01`**, and/or **`OD-P3-COSTARS`**. Consequently, **every host-matching non-excluded chart evaluates to `UNRESOLVED`** even when all 9 base decisions in `MDC-SUPCTX/1` and `MDC-SUPBR/1` are closed.

### 3.1 Batch F All-Host Fail-Closed Cohorts (`9` Cohorts, `FORBIDDEN_BRIGHTNESS_5` & Verb/Hao Blockers)

| Unit ID (`cell`) | `J2` Line | Preserved `op: "unresolved"` Key (`reason`) | `OD-SUPBR-EXT-01` Matrix Cell & Primary Witness Status (`J2` / `WQC` / `W1C` / `W1V` / `WS3`) | `OD-SUP-VERB-HAO-01` Clause ID (`Sub-Question` & Tokens) | Minimal Source-Bound AST Resolution & Decision Dependency |
| --- | --- | --- | --- | --- | --- |
| `P2:hoa_tinh:quan_loc:1` (`hoa_tinh:quan_loc`) | `763` | `BRIGHTNESS_NO_J2_TABLE` (`BRIGHTNESS_NO_J2_TABLE:HOA_TINH_QUAN_LOC_MIAO_WANG_PLUS_COSTAR_ZIFU`) | Cell `#18` (`hoa_tinh`, `FORBIDDEN_BRIGHTNESS_5`): `J2` no table (`J2:425-427` prose only); `WQC` tabular; `W1C` omitted; `W1V` tabular (`丑寅辰巳未申戌亥` positive vs. `子卯午酉` `Hãm`); `WS3` 7-grade (`卯` conflict: `WQC` `旺` vs. `W1V`/`WS3` `Hãm`/`陷`) | None (co-blocked on `OD-P3-COSTARS` for `會紫府`) | Must remain fail-closed under Option A (`OD-SUPBR-EXT-01`); Option B is **INELIGIBLE** due to `卯` polarity conflict across witnesses and unapproved `會紫府` co-star operator (`COSTAR_RELATION_SCOPE`). |
| `P2:huu_bat:no_boc:1` (`huu_bat:no_boc`) | `730` | `HAO_KY_IDENTITY` (`LEXICAL_IDENTITY_OPEN:HAO_KY`) | None (`huu_bat` uses no brightness token on `J2:730`) | `VH-B2-02` (`VH-2`, token `耗忌`) | Keep `HAO_KY_IDENTITY` fail-closed under Option A. Under `VH-2` Option B, decompose `見羊陀火鈴空劫耗忌` into `supctx_zone_tail` (`malefic_6`) + `SUP-HAO` (`song_hao`) + `L-10` `hoa_ky` on the 7 unanimous Tứ Hóa stems (`甲乙丙丁己辛癸`; `戊庚壬` stay `UNRESOLVED`). |
| `P2:huu_bat:quan_loc:1` (`huu_bat:quan_loc`) | `758` | `HUU_BAT_BRIGHTNESS_NO_REPO_TABLE` (`BRIGHTNESS_UNAPPROVED:HUU_BAT_NO_REPO_TABLE`) | Cell `#12` (`huu_bat`, `FORBIDDEN_BRIGHTNESS_5`, tokens `廟地`/`陷宮`): **`0/5` primary witnesses carry a 12-branch table** (`J2` prose only, `WQC` omitted, `W1C` omitted, `W1V` no table, `WS3` no table) | `VH-B2-05` (`VH-1` + `VH-2`, tokens `紫府同宮`, `耗忌`) | Permanently fail-closed on `HUU_BAT_BRIGHTNESS_NO_REPO_TABLE` (Option B is **IMPOSSIBLE** because zero repository primary witness defines a 12-branch brightness table for `huu_bat`; also co-blocked on `紫府同宮` and `耗忌`). |
| `P2:linh_tinh:tai_bach:1` (`linh_tinh:tai_bach`) | `659` | `BRIGHTNESS_NO_J2_TABLE` (`BRIGHTNESS_NO_J2_TABLE:LINH_TINH_TAI_BACH_MIAO_WANG_XIAN`) | Cell `#22` (`linh_tinh`, `FORBIDDEN_BRIGHTNESS_5`, tokens `入廟`/`旺`/`陷地`): `J2` no table (`J2:425-427` prose only); `WQC` tabular; `W1C` omitted; `W1V` tabular; `WS3` 7-grade (`丑`, `未`, `亥` polarity conflict: `W1V` positive vs. `WQC`/`WS3` `陷`) | None | Keep `BRIGHTNESS_NO_J2_TABLE` fail-closed under Option A. Under `OD-SUPBR-EXT-01` Option B (`SUPBR-EXT-CONSENSUS`), only the 9 consensus branches (`寅卯辰巳午申酉戌` positive, `子` negative) could resolve while `丑/未/亥` must remain `UNRESOLVED`. |
| `P2:loc_ton:phu_the:1` (`loc_ton:phu_the`) | `596` | `COMPOUND_TAIL_EXPRESSION` (`CLAUSE_SCOPE_UNRESOLVED:HUO_LING_KONG_JIE_JIE_KONG_HE_TONG`) | None (`loc_ton` has no brightness token on `J2:596`) | `VH-B1-06` (`VH-3`, tokens `截空`, `合仝`) | Keep `COMPOUND_TAIL_EXPRESSION` fail-closed because `截空` (`triet_lo`) has no active star emitter in `backend/src/engine/` (`ENGINE_STAR_EMITTER_MISSING:TRIET_LO`) and `合仝` (`합동`) has no adopted zone rule. |
| `P2:ta_phu:no_boc:1` (`ta_phu:no_boc`) | `729` | `TA_PHU_BRIGHTNESS_NO_REPO_TABLE` (`BRIGHTNESS_UNAPPROVED:TA_PHU_NO_REPO_TABLE`) | Cell `#10` (`ta_phu`, `FORBIDDEN_BRIGHTNESS_5`, token `旺相`): **`0/5` primary witnesses carry a 12-branch table** (`J2` prose only, `WQC` omitted, `W1C` omitted, `W1V` no table, `WS3` no table) | `VH-B2-02` (`VH-2`, token `耗忌`) | Permanently fail-closed on `TA_PHU_BRIGHTNESS_NO_REPO_TABLE` (Option B is **IMPOSSIBLE** because zero repository primary witness defines a 12-branch table for `ta_phu`; also co-blocked on `耗忌`). |
| `P2:ta_phu:quan_loc:1` (`ta_phu:quan_loc`) | `757` | `TA_PHU_BRIGHTNESS_NO_REPO_TABLE` (`BRIGHTNESS_UNAPPROVED:TA_PHU_NO_REPO_TABLE`) | Cell `#9` (`ta_phu`, `FORBIDDEN_BRIGHTNESS_5`, token `入廟`): **`0/5` primary witnesses carry a 12-branch table** (`J2` prose only, `WQC` omitted, `W1C` omitted, `W1V` no table, `WS3` no table) | None | Permanently fail-closed on `TA_PHU_BRIGHTNESS_NO_REPO_TABLE` (Option B is **IMPOSSIBLE** without an out-of-repo source table). |
| `P2:van_xuong:no_boc:1` (`van_xuong:no_boc`) | `727` | `VAN_XUONG_BRIGHTNESS_NO_J2_TABLE` (`BRIGHTNESS_UNAPPROVED:VAN_XUONG_NO_J2_TABLE`) | Cell `#5` (`van_xuong`, `FORBIDDEN_BRIGHTNESS_5`, token `入廟`): `J2` no table (`J2:409` prose `巳酉丑宮入廟`); `WQC` tabular (`丑巳酉` `廟`); `W1C` partial (`巳酉丑` `得地`); `W1V` tabular (`丑巳酉` `Miếu`); `WS3` 7-grade (`丑巳酉` `廟`, `寅` conflict) | None | Keep `VAN_XUONG_BRIGHTNESS_NO_J2_TABLE` fail-closed under Option A. Under `OD-SUPBR-EXT-01` Option B (`SUPBR-EXT-CONSENSUS`), `van_xuong` `入廟` resolves on consensus triad `丑, 巳, 酉` (`J2:409` prose + `WQC` + `W1V` + `WS3`) while `寅` stays fail-closed. |
| `P2:van_xuong:phu_the:1` (`van_xuong:phu_the`) | `597` | `VAN_XUONG_BRIGHTNESS_NO_J2_TABLE` (`BRIGHTNESS_UNAPPROVED:VAN_XUONG_NO_J2_TABLE`) | Cell `#7` (`van_xuong`, `FORBIDDEN_BRIGHTNESS_5`, tokens `入廟`/`陷`): Same witness matrix as cell `#5` (`寅` conflict between `W1V` `Đắc` and `WQC`/`WS3` `陷`), plus co-star blocker `與太陰太陽同` | None (co-blocked on `OD-P3-COSTARS` for `與太陰太陽同`) | Must remain fail-closed under both Option A and Option B because even with consensus `van_xuong` `入廟` (`丑, 巳, 酉`), `J2:597` also requires `COSTAR_RELATION_SCOPE` (`與太陰太陽同`). |

### 3.2 Batch G All-Host Fail-Closed Cohorts (`5` Cohorts, `MDC-SUPBR/1` + `OD-SUP-VERB-HAO-01`)

All 5 all-host fail-closed cohorts in Batch G have an approved `J2` brightness profile under `MDC-SUPBR/1` (`supbr-j2-wave3` for `van_khuc` at `J2:509-510`, or `supbr-j2-wave4` for `kinh_duong` at `J2:515`), so their non-matching brightness grades already evaluate cleanly to `NO_MATCH`. However, their matching brightness grades are gated on `OD-SUP-VERB-HAO-01` (`VH-1`, `VH-2`, or `VH-3`):

| Unit ID (`cell`) | `J2` Line | Bound `MDC-SUPBR/1` Profile & Grades | Preserved `op: "unresolved"` Key (`reason`) | `OD-SUP-VERB-HAO-01` Clause ID (`Sub-Question` & Tokens) | Minimal Source-Bound AST Resolution & Decision Dependency |
| --- | --- | --- | --- | --- | --- |
| `P2:kinh_duong:phuc_duc:1` (`kinh_duong:phuc_duc`) | `796` | `supbr-j2-wave4` (`J2:515`): `入廟` (`丑辰未戌`) vs. `陷地` (`子卯午酉`); `寅申巳亥` missing -> `UNRESOLVED` | `UNAPPROVED_TAIL_VERB_GONG` (`TAIL_VERB_UNAPPROVED:GONG_JIXING`) | `VH-B1-03` (`VH-1`, token `拱`) | Keep `UNAPPROVED_TAIL_VERB_GONG` fail-closed under `VH-1` Option A. Under `VH-1` Option B (`SUP-ZONE-EXT-VERBS`), map `拱吉星` to `trine_or_opposite` (`tam_phuong_tu_chinh` excluding host palace) over `SUP-JI`. |
| `P2:van_khuc:dien_trach:1` (`van_khuc:dien_trach`) | `704` | `supbr-j2-wave3` (`J2:509-510`): `入廟`/`旺地` (`丑巳酉卯未亥`) vs. `得地`/`陷地` (`寅申午戌`); `和平` (`子辰`) -> `NO_MATCH` | `UNAPPROVED_TAIL_VERB_FEN` (`TAIL_VERB_UNAPPROVED:FEN`) | `VH-B1-02` (`VH-1`, token `分`) | Keep `UNAPPROVED_TAIL_VERB_FEN` fail-closed under both `VH-1` Option A and Option B because `分` in `陷地更加凶星分祖業` is an outcome verb ("divide ancestral property") attached after `更加凶星`, not a spatial zone tail operator (`CLAUSE_ATTACHMENT_OPEN`). |
| `P2:van_khuc:menh:1` (`van_khuc:menh`) | `551–552` | `supbr-j2-wave3` (`J2:509-510`): `入廟` (`丑巳酉`), `旺地`/`得地` (`卯未亥寅申`), `陷地` (`午戌`); `和平` (`子辰`) -> `NO_MATCH` | `UNAPPROVED_TAIL_VERB_XIANGGONG` (`TAIL_VERB_UNAPPROVED:XIANGGONG`) | `VH-B3-05` (`VH-1`, tokens `相拱`, `會`, `同宮`, plus `文昌武曲`/`太陽`/gender scope) | Keep `UNAPPROVED_TAIL_VERB_XIANGGONG` fail-closed under both `VH-1` Option A and Option B because `J2:551-552` also depends on multi-star co-presence (`文昌武曲相拱`, `與太陽同宮`) and gender-conditioned `女人不宜` scope (`COSTAR_RELATION_SCOPE`). |
| `P2:van_khuc:tai_bach:1` (`van_khuc:tai_bach`) | `654–655` | `supbr-j2-wave3` (`J2:509-510`): `入廟` (`丑巳酉`) vs. `旺地`/`得地`/`和平`/`陷地` (`NO_MATCH` unless malefic/hao) | `HAO_KY_IDENTITY` (`LEXICAL_IDENTITY_OPEN:HAO_KY_JIA_JI`) | `VH-B2-04` (`VH-2`, tokens `耗忌`, `家忌`) | Keep `HAO_KY_IDENTITY` fail-closed under `VH-2` Option A. Even under `VH-2` Option B (`SUP-HAO` + `L-10` unanimous stems for `耗忌` on `J2:655`), `J2:654` contains the distinct text-critical token `家忌` (`LEXICAL_IDENTITY_OPEN:JIA_JI`), requiring an explicit textual emendation ruling before unlock. |
| `P2:van_khuc:tu_tuc:1` (`van_khuc:tu_tuc`) | `626` | `supbr-j2-wave3` (`J2:509-510`): `入廟`/`旺地` (`丑巳酉卯未亥`) and `陷地` (`午戌`); `得地`/`和平` (`子寅辰申`) -> `NO_MATCH` | `ODD_TOKEN_LUO_TUO` (`TEXT_VARIANT_UNRESOLVED:LUO_TUO`) | `VH-B1-08` (`VH-3`, token `羅陀`) | Keep `ODD_TOKEN_LUO_TUO` fail-closed (including `daLaControlUnresolved` when `da_la` is present without `kinh_duong`/`hoa_tinh`/`linh_tinh`) under `VH-3` Option A. Under `VH-3` Option B item 1, adopt the textual inversion emendation `羅陀 -> 陀羅` (`da_la`) inside the fixed formula `擎羊陀羅火鈴`. |

---

## 4. Three-Anti Handoff & Verification Commands

### 4.1 Cross-Anti Handoff Matrix

- **Anti 2 -> Anti 1 (Domain Authority & Editorial Scope):**
  - The **3 `or`-branching partial-match cohorts** (`P2:linh_tinh:huynh_de:1`, `P2:van_khuc:quan_loc:1`, `P2:van_khuc:tat_ach:1`) require **zero new extended blocker rulings** to evaluate their clean limb to `MATCH` once `MDC-SUPCTX/1` (and `MDC-SUPBR/1` for `van_khuc`) are adopted; their contested limb remains safely fail-closed (`UNRESOLVED`).
  - The **14 all-host fail-closed cohorts** are mapped 1:1 to `OD-SUPBR-EXT-01` ([`supbr-ext-primary-witness-matrix.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json)) and `OD-SUP-VERB-HAO-01` ([`verb-hao-18-clause-decomposition.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json)) in [`ext-batch-fg-ast-resolutions.v1.json`](ext-batch-fg-ast-resolutions.v1.json).
- **Anti 2 <-> Anti 3 (Runtime / UI / Release Isolation):**
  - `registeredInV3Release: false`, `releaseStatus: "WITHHELD"`, `batchState: "INERT"`.
  - Preflight runner [`preflight-supporting-batches.mjs`](../../../../../scripts/release/preflight-supporting-batches.mjs) confirms `0` errors, `0` conflicts, `17` distinct cells across Batch F and Batch G, and `promotionAuthorized: false`.

### 4.2 Focused Verification Command

```bash
node --test backend/test/supportingWave6Sa05ExtBatchFg.test.mjs
```
