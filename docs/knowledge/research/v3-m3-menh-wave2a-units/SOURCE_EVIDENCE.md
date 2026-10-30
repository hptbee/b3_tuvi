# Source evidence: M3 Mệnh wave 2a (Thiên Cơ, Thiên Lương)

AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision. Source authentication and rights stay UNRESOLVED. Anchors in this file are at most six characters; the literal clauses are in [units.src.mjs](units.src.mjs).

## 1. Pin

| Item | Value |
| --- | --- |
| J2 file | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` |
| LF file SHA-256 | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` (recomputed from bytes, 849 lines) |
| Edition | `iztro-juan2-2f00e2ab0c80` (KRB records cite the same lines in `foundational-single-star-packet/derived-juan2.txt`; line numbers agree) |
| Plan | `v3-m3-menh-batch-1/menh-batch.authored.json`: 17 + 17 plan rows; every plan line hash recomputes |

Line hashes (LF, UTF-8, first 16 hex shown; the builder checks the full value against the plan):

| J2 | SHA-256 (prefix) | Anchor | Role |
| ---: | --- | --- | --- |
| 59 | 9bbefa9e1cc6450d | 天梁在巳酉 | 閑 list (other entry; seat evidence only) |
| 146 | f59708013a8d87ba | 天機 | heading |
| 147 | 9aa38fe0464983a6 | 天機屬木， | Thiên Cơ prose |
| 148–153 | 5d82d6a4…, b8dcce00…, 52eb6f1c…, 176be2a7…, eeb175c5…, 244f24b7… | 子午宮入廟 … 丑未宮陷地 | Thiên Cơ table |
| 154, 157 | 7e0dee88…, 7aaa4b8c… | 天機入男命 / 天機入女命 | headings |
| 155, 156 | 0dfec174…, 6d82b481… | 機月天梁合 / 天機化忌落 | 男命 verses |
| 158, 159 | c68f3e8b…, 4cbe3a22… | 天機女命吉 / 天機星與太 | 女命 verses |
| 160–162 | a324f54c1a0cb8fb (span) | 入限 | TEMPORAL, excluded |
| 331 | df15e079c8102d01 | 天梁 | heading |
| 332, 333 | 65e4466d…, 09d73134… | 天梁屬土， / 女命有男子 | Thiên Lương prose |
| 334–338 | a6520529…, 497e5a0e…, c1cb4cdb…, 3a538f27…, 5cc110a8… | 子午宮入廟 … 寅宮入廟申 | Thiên Lương table |
| 339 | 9268ac075edb3a06 | 天梁入男命 | heading (no 女命 block) |
| 340–343 | 5c2e0b46…, 978059cc…, f7830b04…, 4322ab16… | 天梁之曜數 … 辰戌機梁非 | 男命 verses |
| 344–347 | 5e47146338a3e873 (span) | 入限 | TEMPORAL, excluded |
| 166, 204, 214, 254, 255, 257, 295 | 7b1a17dd…, 94a808a2…, 16379ad8…, 4a6fbee6…, ce4e60fa…, 83985766…, ce91e719… | cross-entry rows | relations only (by line and clause hash) |

## 2. Clause inventory

Every plan row is covered: a unit, an identity record, or (for none here) a recorded exclusion. Split rows are EDITORIAL_SPLIT parts; each part's clause is a literal substring of the plan row.

### Thiên Cơ (17 plan rows → 21 units, 1 identity)

| Plan row | J2 | Units | Class |
| --- | ---: | --- | --- |
| thien_co-01 | 147 | — | STAR_IDENTITY (木, 南斗, 化善, 為兄弟主: "governs" Huynh Đệ) |
| thien_co-02 | 147 | 02a, 02b | grade-keyed prose; 02b trailing remark (ATT-CONT) |
| thien_co-03 | 147 | 03a, 03b, 03c | three conditions (會合 Lương; stems + 廟 + 遇之; seat list + quorum) |
| thien_co-04 | 147 | 04 | adverse 加-list at 巳酉丑亥 |
| thien_co-05 | 147 | 05 | female, grade-keyed |
| thien_co-06 | 147 | 06 | female (RD-10), **OTHER_PALACE-conditioned** (沖合財帛) |
| thien_co-07 … -13 | 148–153 | 07 … 13 | branch table rows (seat-label precedent) |
| thien_co-14 | 155 | 14a, 14b | 男命 verse; second couplet continues (ATT-CONT) |
| thien_co-15 | 156 | 15 | 男命 counter-verse (化忌 + 閑宮) |
| thien_co-16 | 158 | 16a, 16b | 女命 verse; second couplet continues |
| thien_co-17 | 159 | 17 | 女命 counter-verse |
| (outside plan) | 160–162 | — | TEMPORAL (入限) |

### Thiên Lương (17 plan rows → 23 units, 1 identity)

| Plan row | J2 | Units | Class |
| --- | ---: | --- | --- |
| thien_luong-01 | 332 | — | STAR_IDENTITY (土, 南斗, 化蔭, 主壽星). The plan tags it DETERMINATE/SCOPE-1; it is a star attribute |
| thien_luong-02 … -04 | 332 | 02, 03, 04 | generic (SCOPE-1); co-travel with Thiên Cơ; meeting list |
| thien_luong-05 | 332 | 05a, 05b | 廟 vs 陷 halves (different conditions) |
| thien_luong-06 | 332 | 06a, 06b | 逢天機耗殺 (undefined set); 六壬 亥卯未 formula |
| thien_luong-07 | 333 | 07a, 07b, 07c | female: character; 廟; 陷 + 殺 |
| thien_luong-08 … -13 | 334–338 | 08 … 13 | branch table rows; 13 is **MIGRATION_PENDING** |
| thien_luong-14 | 340 | 14a, 14b | 男命 verse |
| thien_luong-15 | 341 | 15 | the B4D03 verse (子午寅申為入廟) |
| thien_luong-16 | 342 | 16 | counter-verse (遇火落閑宮; vocational remark kept in the unit) |
| thien_luong-17 | 343 | 17a, 17b, 17c | three hemistich conditions; 17c names 女人 under the 男命 heading |
| (outside plan) | 344–347 | — | TEMPORAL (入限) |

**Counts.** 34 plan rows: 2 STAR_IDENTITY, 32 authored as 44 units. Clauses by placement class: 42 Mệnh-placement, 1 OTHER_PALACE-conditioned Mệnh unit (thien_co:06), 1 cross-cell structural clause read through FDEF (thien_luong:17b). Temporal spans excluded: 2 (7 lines). Other-entry lines used only as evidence: J2:59.

## 3. Disputes kept (none resolved)

| Id | Kind | Lines | How it is kept |
| --- | --- | --- | --- |
| **B4D08** | INTERPRETATION_DIFFERENCE (Thiên Cơ grades; KRB4/5/6-M-CO) | 148–153 | The disposition compares J2 (Q148–153) with **V**, the attributed Tử Vi Hàm Số web witness (Nguyễn Phát Lộc attribution; comparison B4C01, family ham-so-attributed-web; not retained). The reassessment CR-05 states the non-全書 side as **T1**, the Tân Biên table (§3; H1 is a copy of T1); its Thiên Cơ cells (子午丑未 得地, 寅亥 陷) equal the runtime `rt-engine-convention` profile. These are separate witnesses and are not merged. None is bound to J2 clauses under the proposed source-bound D-1, so no J2 result changes; Ming W1C 酉 廟 (AI) vs J2 旺 is HWF-11. Every Thiên Cơ grade/seat unit names B4D08. |
| **B4D08 / S90 stems** | SOURCE_VARIANT (scan leaf 90, `knowledge-first-batch-6/scan-collation.json`, file SHA-256 `48bf103b…f5cb`) | 148, 150 | 壬 is in J2 but not in S90 for 子午 and 寅申: **M3W2A-WITNESS-VARIANT** keeps Nhâm UNRESOLVED; J2_TEXT and SCAN_S90 both recorded. Other rows: labels and stems agree. |
| **B4D03** | SOURCE_VARIANT (Thiên Lương at 申: J2:338 陷 vs J2:341 入廟; KRB3-M-LUONG) | 338, 341 | 申 is CONTESTED in SEAT_LABELS (both grades are referents; the leaf is UNRESOLVED there), which holds only if J2:341 is a grade statement; the SEAT_LIST reading (申 陷 only, as the W2 profile prints) is the generated variant `SEAT_LABEL_OWN_TABLE×M3W2A-341-READING/SEAT_LIST`, and every unit with a Thiên Lương brightness leaf carries the D-8 / HWF-10 blocker; thien_luong:13 keeps Thân UNRESOLVED (M3W2A-TWO-SEAT); thien_luong:15 keeps the reading open (M3W2A-341-READING, HWF-10). |
| **DSP-40** | ATTACHMENT, OPEN | 338 (and 335) | J2:338: INTERSECTION and BOTH_SEATS recorded, chosen form UNRESOLVED at Thân. J2:335 (卯入廟 / 酉得地): both favourable, both seats kept (wave 1b thien_tuong:10 precedent). |
| DSP-29 | BRIGHTNESS labels | all table rows | seat-label precedent; GRADE_AS_CONDITION not computable |
| DSP-22 pattern (unlisted pairs) | stem lists of the same pair | 149/295, 152/336, 204/338, 150/255,257, 335/166 | SHOWN_TOGETHER, or LIVE_PEER where verdicts are opposite (149/295 Mậu) |
| CR-02 | internal grade variant | 59 / 151 | 天機 巳: 閑 (J2:59) vs 和平 (J2:151); the SEAT_LABELS cell carries 和平 with the 閑 overlay |

## 4. Brightness evidence (source-bound, OD-D1-D6 proposal)

SEAT_LABELS in units.src.mjs is J2's own Mệnh table for each host. It equals profile `w2-iztro-juan2` v1 (file SHA-256 `3ee7bbdf…38d5`) cell by cell, with one deliberate difference:

| Host | Seats | J2 grade (folded) |
| --- | --- | --- |
| Thiên Cơ | Tí, Ngọ | 廟 |
| | Mão, Dậu | 旺 |
| | Dần, Thân | 得地 |
| | Tị (閑 overlay, J2:59), Hợi | 平和 |
| | Thìn, Tuất | 利益 (its own grade) |
| | Sửu, Mùi | 陷 |
| Thiên Lương | Tí, Ngọ, Mão, Thìn, Tuất, Sửu, Mùi, Dần | 廟 |
| | Dậu | 得地 with 閑 overlay (J2:59) |
| | **Thân** | **CONTESTED: 陷 (J2:338) / 廟 (J2:341)** under GRADE_TEMPLE; 陷 only under SEAT_LIST (generated variant). The profile prints 陷 only (OD-D1-D6 R11: 0 contested W2 cells). |
| | Tị | UNKNOWN (no row; 閑 overlay only) |
| | Hợi | UNKNOWN (no row) |

Consequences, verified with `seatValue` on all 12 seats (chosen table): a Thiên Lương 陷 leaf is never MATCH (NO_MATCH at the eight 廟 seats, UNRESOLVED at Thân, Dậu, Tị, Hợi); a Thiên Lương 廟 leaf is MATCH at eight seats, NO_MATCH at Dậu, UNRESOLVED at Thân, Tị, Hợi; a Thiên Cơ 廟 leaf is MATCH only at Tí/Ngọ; 閑 is UNRESOLVED everywhere. Under the SEAT_LIST variant a Thiên Lương 陷 leaf is MATCH at Thân and 廟 is NO_MATCH there. OD-D1-D6 item 3 gives a CONTESTED cell a CONTESTED leaf; the three-valued P2 tree evaluator receives UNRESOLVED for it (never NO_MATCH).

## 5. Tứ Hóa evidence (D-3, five complete profiles)

Profiles from `backend/src/knowledge/tuHoa/profiles.v1.json` (file SHA-256 `921fe061…34fa`); slots never mixed across profiles.

| Statement or leaf | Profile result |
| --- | --- |
| 03b 乙丙丁…化吉 | All five profiles: Thiên Cơ Lộc at Ất, Quyền at Bính, Khoa at Đinh. The statement agrees with every profile. |
| 15 天機化忌 (tu_hoa leaf) | All five: Thiên Cơ Kỵ at Mậu only. Determinate (TU_HOA_ALL_TABLES_AGREE). |
| 04 加…忌 (Hóa Kỵ in the palace) | The Canh carriers (Thiên Đồng; Thiên Tướng in the Ming AI profile) never share Thiên Cơ's palace, so the per-profile result agrees on every chart; the D-3 guard still keeps the leaf UNRESOLVED. |
| 14b 科權祿, 16b 權祿 (zone) | Carriers differ at Canh (Khoa: Thái Âm / Thiên Đồng), Tân (Quyền: Thái Dương / Thiên Lương, T1) and Nhâm (Khoa: Tả Phù / Thiên Phủ). Per-witness `tuHoaProfiles` records the carrier, its branch, and Mệnh/zone membership under each profile. |
| Thiên Lương clauses | No Tứ Hóa condition. T1 gives Thiên Lương Hóa Quyền at Tân (thien_luong:09 lists Tân); no result changes. |

## 6. Geometry facts used (engine, 7,401-chart pool, all 12 seats observed)

- Thiên Cơ co-hosts: Thái Âm at Dần/Thân, Cự Môn at Mão/Dậu, Thiên Lương at Thìn/Tuất; solo elsewhere. **Thái Dương is never in Thiên Cơ's tam phương tứ chính.**
- Thiên Lương co-hosts: Thiên Đồng at Dần/Thân, Thái Dương at Mão/Dậu, Thiên Cơ at Thìn/Tuất; solo elsewhere. **Phá Quân is never in its zone; Phá Quân is at Mão/Dậu exactly when Thiên Lương is at Tuất/Thìn.** Thiên Cơ and Thái Dương are both in the zone only at Tí/Ngọ.

## 7. Existing encodings (searched by primary line)

All J2 lines 146–162 and 331–347 were searched as `evidence[].role = primary` in `contextual-stars-v2/SPECS.json` and in `v3-p2-ref001-star-specs/star-specs.json`, and against the orchestrator's reconciliation inventory (`origin/claude/m3-menh-wave2-existing-reconciliation` @4f0260bf, `crossCellAnchors`/`duplicates`):

| Line | Candidate | Relation | Unit |
| --- | --- | --- | --- |
| J2:338 | CSI-v2-thien_dong-menh-24 (starId thien_dong, sourceEntry thien_luong; ELIGIBLE_CONTEXTUAL_CANDIDATE; H-P1-3 MIGRATED_UNRESOLVED) | SAME_LOCATOR | thien_luong:13 → MIGRATION_PENDING (encodeStatusIfNew READY_PENDING_DECISION) |

No other primary-line hit. star-specs.json has no unit on these lines. J3:313 (機月同梁, CSI-v2-thien_dong-menh-31/-32) co-anchors Thiên Lương but is J3, outside this J2 plan.
