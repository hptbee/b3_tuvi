# Anti 2 Handoff — Supporting-Star Coverage Roadmap (`418 -> 500/948`), `W1` Restorations & Guardrails

- **Package:** `evidence-candidates-and-handoffs-v1` | **Baseline commit:** `c1c817b2f208f402b55e95090a00fe439477d3c9`
- **Audience:** **Anti 2** (Supporting-Star Contextual Coverage & Wave 12 Intake)
- **Machine Payload:** [structured-candidates.json](./structured-candidates.json) (validated by [validate-classical-candidates.mjs](../../../../scripts/research/validate-classical-candidates.mjs))
- **Status Guard:** All candidates remain `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `editorialRelease: "WITHHELD"`, `sourceFidelity: "NOT_REVIEWED"`, `traditionalValidation: "NONE"`. Never contaminate B3 with homonyms or quarantined `Renhuai123` / `CC BY-NC-SA 4.0` sources.

---

## 1. Exact Wave 11 Census & `82`-Cell Gap Arithmetic (`418 -> 500/948`)

From [COVERAGE_REPORT.md](../../../../docs/engineering/supporting-campaign/contextual-wave-11/COVERAGE_REPORT.md), [supporting-campaign/README.md](../../../../docs/engineering/supporting-campaign/README.md), and `census-wave11.generated.json` (`79` stars × `12` function palaces = `948` cells):

| Operational Bucket | Count | Share of `948` | Exact Meaning for Anti 2 |
|---|--:|---:|---|
| **`RELEASED`** | **11** | `12` units (`11` cells) | Published, runtime-authorized, and chart-witnessed. |
| **`REGISTERED_WITHHELD`** | **4** | `4` cells | `P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2` (now eligible for `default`-tier review via `carbon-high-editorial` under `OD-REV-DEFAULT-AGY-01`), plus `P2:loc_ton:dien_trach:1` (`HOLD_DO_NOT_SUBMIT`). |
| **`SOURCE_READY` (unregistered)** | **99** | `52` `AUTHORED` + `47` unauthored | Computable under existing policy; needs authoring/review, NOT new source hunting. |
| **`BLOCKED_WITH_EVIDENCE`** | **304** | `94` W2/W3 + `43` W4–W8 + `167` W9–W11 | Already `SOURCE_RESEARCHED`! Unblocked for authoring by adopting `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` (does NOT shrink `NO_SOURCE`). |
| **Subtotal `SOURCE_RESEARCHED`** | **418** | `11 + 4 + 99 + 304 = 418` | Reflects Wave 10 (`373`) − P0 retraction (`2`: `hoa_cai:no_boc`, `hong_loan:no_boc`) + Wave 11 (`+47`). |
| **`NO_SOURCE` (`31` Priority-3 stars)** | **100** | across `17` stars (`14` stars have `0` `NO_SOURCE`) | High-priority missing cells (`thien_hy` `8`, `thien_khong` `10`, `thai_phu` `11`, `phong_cao` `11`, `tam_thai` `10`, `bat_toa` `10`, `hoa_cai` `6`, `an_quang` `5`, `thien_quy` `5`, etc.). |
| **`NO_SOURCE` (`48` other stars)** | **430** | across all `48` stars (`10` at `12/12` `NO_SOURCE`) | Largest pool toward the **`82`-cell gap** (`418 -> 500/948`). |
| **Total `NO_SOURCE`** | **530** | `100 + 430 = 530` | **Only adding `>= 82` verified cells from this `530`-cell `NO_SOURCE` pool reaches `500/948`!** |

> **Contract-Unlock vs. Source-Gap Boundary:** Adopting [MDC-SUPCTX/1](../../../../docs/planning/adoption/pending/MDC-SUPCTX/README.md), [MDC-SUPBR/1](../../../../docs/planning/adoption/pending/MDC-SUPBR/README.md), [MDC-SUPGRP/1](../../../../docs/planning/adoption/pending/MDC-SUPGRP/README.md), and [MDC-SUPSET/1](../../../../docs/planning/adoption/pending/MDC-SUPSET/README.md) unlocks authoring/registration of the `304` `BLOCKED_WITH_EVIDENCE` cells (including `30` prepared cohort units: `19` `SUPCTX`, `7` `SUPBR`/`SUPBR+SUPCTX`, `4` `Khốc–Hư` `SUPGRP`, plus `171` Tân Biên `GROUP`/`CONDITIONAL` cells across Waves 9–11 and `16` Wave 3 `吉星`/`煞星` cells + `loc_ton:dien_trach` `J2:783`), **NOT** the `82`-cell `NO_SOURCE -> SOURCE_RESEARCHED` target.

---

## 2. Immediate NAJ `W1 卷之四` Primary Restorations (Stream B)

Stream B's collation of NAJ `W1` (`子060-0001`, `卷之四` `v2_f0002`–`0028`) against `WS2` and [derived-juan2.txt](../../../../docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) uncovered **two omitted/fused supporting-star palace entries** and **one interpolation boundary**:

1. **`phuc_duc:van_khuc` (`RF-P3-phuc_duc-van_khuc-W1-restoration`):**
   - `WS2:1613–1614` / `DJ2:806–807` completely omits `文曲` between `文昌` and `左輔`.
   - NAJ `W1` `v2_f0025 L` (`crop_v2_f0025_vankhuc.jpg`) preserves the full Ming entry: **`文曲廟旺享福一世安逸加吉星福壽雙全見羊陀火鈴空劫心身也不寧靜`**.
   - Action: Capture & commit `v2_f0025 L` transcription into local research; upgrades `van_khuc:phuc_duc` from `J2`-omitted/verse-only to full `卷之四` entry (gated on `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1`).
2. **`phu_the:thien_ma` (`RF-P3-phu_the-thien_ma-W1-restoration`):**
   - `WS2:1368` / `DJ2:598` fused `天馬` onto the tail of `天魁天鉞`: `天魁天鉞多主夫婦美麗，坐妻宮必主得妻財，加吉星同主貴美夫婦`.
   - NAJ `W1` `v2_f0006 L5–6` preserves two separate headings: **`天魁天鉞多主夫婦美麗`** and **`天馬坐妻宮必主得妻才加吉星同主貴美夫婦`**.
   - Action: Commit `v2_f0006 L5–6` separation; disentangles solo `thien_ma:phu_the` from the `OD-SUP-KV-01` Point 2 bar on `thien_khoi`/`thien_viet`!
3. **`huynh_de:liem_trinh` Modern Gloss Boundary (`RF-P2-huynh_de-liem_trinh-W1-gloss-boundary`):**
   - NAJ `W1` `v2_f0003 R3–4` terminates cleanly at `見羊陀火鈴空劫有尅且不和`, confirming `DJ2:559` `兄弟感情融洽，但兄弟不多。` is a post-Ming interpolation.

---

## 3. Untapped Committed B3 Primary Leads & Next Un-Transcribed `W1` Targets

All `17` Stream F Priority-3 packages in [structured-candidates.json](./structured-candidates.json) are ready for immediate Anti 2 Wave 12 indexing/intake:

### 3.1 Priority 3A — Untapped Classical Leads Currently Unindexed in Waves 3–11

| Candidate ID | Star(s) | Palace / Scope | Exact Committed B3 Source Anchor | Immediate Impact & Required Gate |
|---|---|---|---|---|
| `RF-P3-thien_dieu-fawei` | `thien_dieu` | `三宮` (unresolved) | [juan1-fawei-excerpt.txt#L14](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L14) (`玄媼三宮，則邪淫而耽酒。(即天姚星)`) | First Toàn Thư palace lead for `thien_dieu`; needs domain ruling on `三宮` (`Phu Thê` / `Huynh Đệ` / 3 palaces / `Dần` graphic variant). |
| `RF-P3-thien_hinh-tu_tuc-phu_mau-fawei` | `thien_hinh`, `that_sat` | `tu_tuc` (`子宮`), `phu_mau` (`相貌`) | [juan1-fawei-excerpt.txt#L16](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L16), [#L20](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L20) | Resolves Wave 4 `HOST_PALACE_ATTACHMENT_OPEN` for `phu_mau` (`相貌加刑殺`) and indexes `tu_tuc`; needs `MDC-SUPSET`/`SUPGRP` ruling on compound `刑殺`. |
| `RF-P3-hong_loan-tham_lang-fawei` | `hong_loan`, `tham_lang` | Co-host pair (palace unspecified) | [juan1-fawei-excerpt.txt#L13](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L13) (`淫奔大行，紅鸞差逢貪宿`) | Attests classical Hồng Loan + Tham Lang pair; needs unspecified-palace scope ruling. |
| `RF-P3-thien_hy-hong_loan-f79` | `thien_hy`, `hong_loan` | `phu_the` / age-phase | [w1_juan3_f79_C.txt#L8-L9](../../../../docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt#L8-L9) (`對宮天喜不差移 年少婚姻喜事奇...三十年前為吉曜 五十年後不相宜`) | `thien_hy` currently has **`8 NO_SOURCE`** cells and `0` Toàn Thư prose; capture `W1` frame `78` + `WS2:132–138` to recover opening placement lines. |
| `RF-P3-thien_khoc-tang_mon-fawei` | `thien_khoc`, `tang_mon` | `temporal_luu_nien` | [juan1-fawei-excerpt.txt#L10](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L10) (`天哭喪門流年莫遇，遇之實防破害`) | Temporal `流年` pair lead (requires `D-7` + `MDC-SUPGRP/1`; never assign to natal Mệnh). |
| `RF-P3-dao_hoa-thien_hinh-tai_bach-dien_trach-W1_variant` | `dao_hoa`, `thien_hinh` | `tai_bach`, `dien_trach` (female) | [w1_juan5a_I.txt#L66-L69](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt#L66-L69) vs [derived-juan3.txt#L99](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L99) | Adds Ming `W1` primary variant alongside Wave 9–11 Tân Biên cells; preserves `W1 為吉` vs `WS3 為兇` conflict visibly. |
| `RF-P3-non31-w1-untapped-minor-stars` | `14` stars (`bac_si..thai_tue`, `thien_thuong`, `quan_phu_f9`/`1ee7`) | `menh` (`小兒命`), `phu_mau`, `thien_di`, temporal | [w1_juan5a_I.txt#L72-L75](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt#L72-L75), [w1_tongyuan_H.txt#L24-L25](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L24-L25), [#L77-L78](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L77-L78) | Directly targets the `48`-star pool (`430 NO_SOURCE` cells!): covers `12` stars in `小兒命` physiognomy/pediatric verse (`I:73–75`) + `H:25` `天傷` + `H:78` `四殺遷移父母宮`. |

### 3.2 Priority 3B — Independent `W1` Corroborations & Variants for Existing `BLK`/`READY` Cells

- **`dia_khong` / `dia_kiep` (`tai_bach`, `phuc_duc`):** [w1_gusui_F.txt#L59](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt#L59) + [w1_tongyuan_H.txt#L23](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L23) / [#L66](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L66) + [juan1-fawei-excerpt.txt#L20](../../../../docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L20) (`福德遇空劫` resolves single-palace `phuc_duc` without the `財福` compound!).
- **`ta_phu` / `huu_bat` (`tai_bach`):** [w1_tongyuan_D.txt#L30](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt#L30) + [w1_tongyuan_H.txt#L54](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L54), [#L58](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L58) (`左右財宮兼夾拱` flanking + `紫微輔弼` co-star variants).
- **`van_xuong` / `van_khuc` (`phuc_duc`, `quan_loc`, `phu_the`):** Exposes **internal `W1` contradiction** on *Ngọc Tụ Thiên Hương* (`玉袖天香`) between [w1_tongyuan_D.txt#L169](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt#L169) (`昌曲吉星居福德謂之玉袖天香`) and [w1_gusui_G.txt#L219-L222](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt#L219-L222) (`玉袖天香太陽會文昌於官祿`), plus `H:80–86` (`卷之五` closing 6 palaces truncated in `WS3:668`!).
- **`loc_ton` (`thien_di`, `phu_the`, `tai_bach`, `dien_trach`):** [w1_shisi_A.txt#L74](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt#L74) (`對面在遷移 子午`) vs [w1_tongyuan_E.txt#L182](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt#L182) / [w1_tongyuan_H.txt#L74](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L74) (`子午位遷移`) vs unrestricted `J2:708`.
- **`kinh_duong` / `da_la` / `linh_tinh`:** Surfaces critical `W1` textual split `E:124` `破耗羊鈴官祿位` vs `H:84` `破耗羊陀官祿位` and `E:89` (`身命疾厄`) vs `H:92` (`疾厄`).

### 3.3 Next Un-Transcribed NAJ `W1` & Wikisource Acquisition Targets

1. **Transcribe NAJ `W1 冊1` frames `75` & `78 R–L`:** Frame `75` holds `安文昌文曲`, `安左輔右弼`, `安天魁天鉞`, `安天馬`; frame `78 R–L` holds `安天刑天姚`, `安三台八座`, `安天哭天虛`, `安龍池鳳閣`, `安台輔`, `安封誥`, `安長生`, `安紅鸞天喜` (noted in [w1_juan3_K.txt#L14-L22](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt#L14-L22)), plus inspect frames `78–84` to test whether `恩光天貴` appears anywhere in `W1`.
2. **Capture Full Wikisource `卷一` / `卷二` Star Q&A Texts:** Commit verbatim `問天梁`, `問天相`, `問巨門`, etc. alongside `W1 卷一` verification.
3. **Wave 12 Tân Biên Ch 3–15 Re-Sweep:** Target the `430 NO_SOURCE` cells among the `48` non-Priority-3 stars (highest-yield targets already showing Ch 3–15 presence in `census-wave11.generated.json`: `giai_than` `9 NS`, `luu_ha` `8 NS`, `kiep_sat` `7 NS`, `pha_toai` `10 NS`, `quan_phu_f9` `8 NS`, `quan_phu_1ee7` `11 NS`, `thanh_long` `8 NS`, `long_tri` `5 NS`, `phuong_cac` `6 NS`, `tang_mon` `5 NS`, `bach_ho` `6 NS`, `thien_quan` `9 NS`, `thien_phuc` `9 NS`, `dieu_khach` `10 NS`, `benh_phu` `9 NS`, `luc_si` `9 NS`, `tau_thu` `9 NS`, `hi_than` `9 NS`, `phi_liem` `9 NS`, `thien_y` `10 NS`, plus the `10` stars still at `12/12 NO_SOURCE`: `dia_vong`, `duong_phu`, `long_duc`, `nguyet_duc`, `thien_la`, `thien_tai`, `thien_tho`, `thien_tru`, `tu_phu`, `van_tinh`).

---

## 4. Mandatory Homonym Guardrails & Stream C Placement Insights

Every automated scanner and Wave 12 author MUST enforce these **six zero-tolerance guardrails** (documented in [structured-candidates.json](./structured-candidates.json) `RF-P3-thien_khong-vs-dia_khong-homonym`, `RF-P3-hoa_cai-qua_tu-homonyms`, `RF-P3-thai_phu-phong_cao-tam_thai-bat_toa-rank-homonyms`, `RF-P3-an_quang-thien_quy-silence`, and Stream B/C):

1. **`天空` in *Toàn Thư* = `dia_khong`, NEVER `thien_khong` (`10 NO_SOURCE` + `1 BLK`):**
   - [w1_juan3_K.txt#L60-L61](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt#L60-L61) (`○天空地劫訣〔論本生時〕: 亥上起子順安劫 逆回便是天空鄉`) and Stream B's check of 1581 *紫微斗數捷覽* (`地空` count = `0` across ALL `W1` and `WS*` files!) prove every *Toàn Thư* prose occurrence of `天空` (`W1 G:40`, `G:78`, `J2:506`, `J2:642`, `WS1:40`) is hour-based `dia_khong`, NEVER year-branch `thien_khong`.
2. **`兩重華蓋` ≠ `hoa_cai` (`6 NO_SOURCE`):**
   - [w1_dingju_C.txt#L55](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt#L55) defines `兩重華蓋` as `祿存化祿坐命遇空劫是也` (double Lộc + Không Kiếp), NOT minor star Hoa Cái (`hoa_cai`; also keep Wave 11 P0 retraction of `hoa_cai:no_boc` intact!).
3. **`武曲寡宿` ≠ `qua_tu` (`4 NO_SOURCE`):**
   - [w1_tongyuan_E.txt#L26](../../../../docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt#L26) (`武曲之星為寡宿`) and [derived-juan3.txt#L386](../../../../docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt#L386) use `寡宿` solely as a classical epithet for `Vũ Khúc`, NEVER minor star Quả Tú (`qua_tu`).
4. **`台輔` / `三台` / `八座` Office-Rank & 6-Palace Homonyms (`42 NO_SOURCE`):**
   - Every prose occurrence in committed `W1` / `J3` / `QA` (`位居台輔`, `位列三台`, `尊居八座`, `身命遷移財官福德六宮名曰八座`) denotes an office rank or 6-palace set — **NEVER** `thai_phu`, `tam_thai`, or `bat_toa` (`11+11+10+10 = 42 NO_SOURCE` cells).
5. **`an_quang` / `thien_quy` Bounded Silence (`10 NO_SOURCE` + `14 BLK`):**
   - Verified `0` prose hits across all 11 `W1` files, `f79`, `f75`, `J2`, `J3`, `WS1`, `WS2`, and `QA` excerpts (`w1_juan3_K.txt` frame `78` TOC even omits `安恩光天貴`). Never confuse `DZ1485` `天乙=天貴` (`NON_APPLICABLE_STAR_SYSTEM`) with `an_quang`/`thien_quy`.
6. **External License Quarantine:** `Renhuai123` `docs/tianji-ziwei/` (`CC BY-NC-SA 4.0`, covers ONLY `2` `NO_SOURCE` cells: `thien_ma:no_boc`, `thien_ma:tu_tuc`), `lib/nihai/*`, and `lib/classics/data/*` MUST NEVER be used for Wave 12 intake.

### Stream C Placement & Brightness Discrepancy Notes for Anti 2 Placement Docs

When updating [supporting-campaign/placement/README.md](../../../../docs/engineering/supporting-campaign/placement/README.md) or future placement evidence packets, preserve these exact Stream C cross-checks (`d4ae2ac231a47146d9e2801fc9a017d712cb3289` vs B3 `tuviRules.mjs`):
- **`Thiên Quý` (`60/360` days `1,7,13,19,25`):** B3 uses `vanKhuc - day + 2` (reverse) vs upstream `vanKhuc + day - 2` (forward); `Ân Quang` matches `360/360`. Remains `SOURCE_AMBIGUOUS`.
- **`Thiên Trù` (`9/10` stems):** B3 `Quý -> Tuất` (`T1 §8.32`) vs upstream `SCHOOL_AX.TC` / `iztro` `Quý -> Hợi` (`Quý Trư Đường` variant).
- **`Bác Sĩ 12` (`12/12` coordinates):** Upstream `BOSHI_SHEN` ends at `官府` vs B3 `bsArray.json` `Quan Phủ` (`quan_phu_1ee7`) vs `T1` `Quan Phù` (`SOURCE_AMBIGUOUS`).
- **`SB_QS` `鈴星` Bug & Unsourced B3 Supporting Brightness:** Upstream `SB_QS` copies `火星` brightness verbatim onto `鈴星`; meanwhile B3 `starStatus.json` carries `8` unsourced supporting-star brightness rows (requiring `"chưa có nguồn"` disclosure under `D6-B`, never promoted as classical).
- **`Phong Cáo` (`12/12` code parity):** Upstream code matches B3 `vanKhuc - 2` (`2 + hour`), even though upstream `setup.txt §19` prose erroneously claims reverse direction.
