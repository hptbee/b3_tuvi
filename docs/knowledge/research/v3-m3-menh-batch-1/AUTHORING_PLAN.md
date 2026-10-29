# Mệnh batch 1: authoring plan

Research only (`method: NONE`, `releaseAuthority: NONE`). This plan lists **which J2 clauses to encode first** for the 14 `menh:<star>` cells, and what each needs. It writes no meaning, gloss or interpretation. Every row below is a citation: the J2 line, a short anchor (at most six characters), and the operands the line literally names. The authoritative data is [menh-batch.authored.json](menh-batch.authored.json). The validator recomputes every row from the pinned text.

Read with [README.md](README.md) (method, rubric, limits) and [LEDGER_REVIEW.md](LEDGER_REVIEW.md).

## 1. Priority (source quality, not unit count)

Rubric: W witness breadth, D research depth, S textual stability (capped at 2 without a cross-witness comparison), C clause clarity. Each is 0–3; total 0–12. Ties go to the higher clarity share, then catalog order.

| Rank | Cell | Lane | Wave | W | D | S | C | Total | Clarity (determinate / rows) | First clauses |
|---:|---|---|---|---:|---:|---:|---:|---:|---|---:|
| 1 | tu_vi (Tử Vi) | MIGRATE_EXISTING | PARALLEL_EXISTING | 2 | 3 | 1 | 3 | 9 | 11 / 22 (0.5) | 0 |
| 2 | thien_co (Thiên Cơ) | NEW_AUTHORING | 2 | 2 | 3 | 0 | 3 | 8 | 9 / 17 (0.529) | 8 |
| 3 | thien_phu (Thiên Phủ) | GAP_FILL_EXISTING | PARALLEL_EXISTING | 2 | 3 | 1 | 2 | 8 | 7 / 17 (0.412) | 0 |
| 4 | pha_quan (Phá Quân) | NEW_AUTHORING | 1 | 1 | 2 | 1 | 3 | 7 | 14 / 24 (0.583) | 10 |
| 5 | vu_khuc (Vũ Khúc) | NEW_AUTHORING | 1 | 0 | 2 | 2 | 3 | 7 | 9 / 17 (0.529) | 6 |
| 6 | cu_mon (Cự Môn) | NEW_AUTHORING | 1 | 0 | 2 | 2 | 3 | 7 | 11 / 22 (0.5) | 9 |
| 7 | thien_luong (Thiên Lương) | NEW_AUTHORING | 2 | 2 | 3 | 0 | 2 | 7 | 8 / 17 (0.471) | 6 |
| 8 | thien_tuong (Thiên Tướng) | NEW_AUTHORING | 1 | 0 | 2 | 2 | 2 | 6 | 8 / 17 (0.471) | 4 |
| 9 | liem_trinh (Liêm Trinh) | NEW_AUTHORING | 2 | 0 | 2 | 2 | 2 | 6 | 13 / 28 (0.464) | 9 |
| 10 | thien_dong (Thiên Đồng) | MIGRATE_EXISTING | PARALLEL_EXISTING | 1 | 2 | 1 | 2 | 6 | 7 / 17 (0.412) | 0 |
| 11 | thai_am (Thái Âm) | NEW_AUTHORING | 2 | 1 | 2 | 1 | 2 | 6 | 5 / 16 (0.313) | 2 |
| 12 | that_sat (Thất Sát) | NEW_AUTHORING | 2 | 0 | 2 | 2 | 2 | 6 | 6 / 20 (0.3) | 4 |
| 13 | thai_duong (Thái Dương) | NEW_AUTHORING | 2 | 1 | 2 | 2 | 1 | 6 | 4 / 24 (0.167) | 0 |
| 14 | tham_lang (Tham Lang) | NEW_AUTHORING | 2 | 0 | 2 | 2 | 1 | 5 | 5 / 17 (0.294) | 4 |

Lanes:
- **NEW_AUTHORING**: no Ref001 unit and no contextual SPECS candidate.
- **MIGRATE_EXISTING**: contextual-stars-v2 SPECS candidates already encode the cell (tu_vi 27, thien_dong 33). Move them through the existing P1 migration (H-P1-3) instead of re-authoring.
- **GAP_FILL_EXISTING**: thien_phu has 20 Ref001 units. Every determinate J2 line already has a primary candidate, so it has no first clauses.

Waves:
- Wave 1 is the four highest-ranked NEW_AUTHORING cells whose S ≥ 1.
- menh:thien_co (rank 2) and menh:thien_luong are CONFLICTING (S = 0). They wait in wave 2 until their conflicts (B4D08, and B4D03 with DSP-40) are scoped to rows.

## 2. Wave 1: exact clause lists

Each clause is one row of the cell's `clauses[]`:
- **Seats** and **co-host** are what the row names. The geometry check confirms every named co-host at every seat.
- **Stems** are the birth stems written before 生人.
- **Tags** are the decisions or disputes the row depends on.
- DETERMINATE_SEAT_LABEL rows follow the seat-label precedent (`CSI-v1-tu_vi-menh-03`): the grade word is a label of the seat, not a brightness leaf. If D-1 reads it as a condition, they become D-1-dependent.

### pha_quan (Phá Quân), rank 4

- **Located:** KRB35-MENH-PHA-QUAN (CONTEXT_MAPPED). The natal block is J2:367–382; the 入限 lines J2:383–386 are excluded.
- **Witnesses:** PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER. DSP-61 SOURCE_CONFLICT: J2:367 (with Văn Khúc) against the Tử–Phá grades J2:134/J2:372; DSP-22 at J2:372. No cross-witness comparison of its own entry; QA excerpt retained but not compared.
- **Disputes on its own lines:** DSP-22 (PARTIAL_AGREEMENT, J2:372), DSP-61 (SOURCE_CONFLICT, J2:367/372). The ledger says NONE_RECORDED.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-pha_quan-05 | 367 | 六癸甲生人， | PROSE | DETERMINATE | — | — | as written | — |
| M3B1-pha_quan-07 | 367 | 丙戊生人，命 | PROSE | DETERMINATE | — | 紫微 | as written | — |
| M3B1-pha_quan-11 | 369 | 子午宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ, Quý | D-1, DSP-29 |
| M3B1-pha_quan-12 | 369 | 子午宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Bính, Mậu | D-1, DSP-29 |
| M3B1-pha_quan-13 | 370 | 卯酉宮陷地與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | liem_trinh | Ất, Tân, Quý | D-1, DSP-29 |
| M3B1-pha_quan-14 | 370 | 卯酉宮陷地與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | liem_trinh | Giáp, Canh, Bính | D-1, DSP-29 |
| M3B1-pha_quan-15 | 371 | 辰戌宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | — | Giáp, Quý | D-1, DSP-29 |
| M3B1-pha_quan-16 | 372 | 丑未宮旺地與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | tu_vi | Bính, Mậu, Ất | D-1, DSP-29 |
| M3B1-pha_quan-17 | 373 | 寅申宮得地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | — | Giáp, Canh, Đinh, Kỷ | D-1, DSP-29 |
| M3B1-pha_quan-18 | 374 | 巳亥宮與武曲 | BRANCH_TABLE | DETERMINATE | Tị, Hợi | vu_khuc | Mậu | — |

Deferred rows (not first targets), by class:

- DETERMINATE (4): 01@367, 02@367, 03@367, 09@367
- NOT_COMPUTABLE (1): 04@367
- PREDICATE_NEEDED (2): 06@367, 22@379
- DECISION_DEPENDENT (5): 08@367, 19@376, 20@377, 23@381, 24@382
- PLACEHOLDER_ONLY (2): 10@368, 21@378

### vu_khuc (Vũ Khúc), rank 5

- **Located:** KRB25-MENH-VU-KHUC (CONTEXT_MAPPED). The natal block is J2:183–195; the 入限 lines J2:196–199 are excluded.
- **Witnesses:** PINNED_TRANSCRIPTION_J2. Only cross-entry coding/label disputes (DSP-22 PARTIAL_AGREEMENT at J2:184, DSP-29 seat labels). J2 is the only witness; capped at 2.
- **Disputes on its own lines:** DSP-22 (PARTIAL_AGREEMENT, J2:184), DSP-29 (BRIGHTNESS, J2:184). The ledger says NONE_RECORDED.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-vu_khuc-08 | 184 | 子午宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | thien_phu | Đinh, Kỷ, Canh | D-1, DSP-29 |
| M3B1-vu_khuc-09 | 185 | 卯酉宮利益， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | that_sat | Ất, Tân | D-1, DSP-29 |
| M3B1-vu_khuc-10 | 186 | 寅申宮得地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | thien_tuong | Đinh, Kỷ, Giáp, Canh | D-1, DSP-29 |
| M3B1-vu_khuc-11 | 187 | 巳亥宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tị, Hợi | pha_quan | Nhâm, Mậu | D-1, DSP-29 |
| M3B1-vu_khuc-12 | 188 | 辰戌宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | — | Giáp, Ất | D-1, DSP-29 |
| M3B1-vu_khuc-13 | 189 | 丑未宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | tham_lang | Mậu, Tân | D-1, DSP-29 |

Deferred rows (not first targets), by class:

- DETERMINATE (3): 01@183, 02@183, 17@195
- DECISION_DEPENDENT (3): 03@183, 06@183, 16@194
- PLACEHOLDER_ONLY (4): 04@183, 07@183, 14@191, 15@192
- NOT_COMPUTABLE (1): 05@183

### cu_mon (Cự Môn), rank 6

- **Located:** KRB35-MENH-CU-MON (CONTEXT_MAPPED). The natal block is J2:292–306; the 入限 lines J2:307–310 are excluded.
- **Witnesses:** PINNED_TRANSCRIPTION_J2. No dispute recorded on its Mệnh lines; J2 is the only witness, so stability is unassessed; capped at 2.
- **Disputes on its own lines:** none recorded. The ledger says NONE_RECORDED.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-cu_mon-04 | 292 | 六庚六丁生人 | PROSE | DETERMINATE | — | — | as written | — |
| M3B1-cu_mon-05 | 292 | 子午宮安命， | PROSE | DETERMINATE | — | — | as written | — |
| M3B1-cu_mon-09 | 294 | 子午宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ, Quý, Tân | D-1, DSP-29 |
| M3B1-cu_mon-10 | 294 | 子午宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Bính, Mậu | D-1, DSP-29 |
| M3B1-cu_mon-11 | 295 | 卯酉宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | thien_co | Ất, Tân, Kỷ, Bính | D-1, DSP-29 |
| M3B1-cu_mon-12 | 295 | 卯酉宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | thien_co | Đinh, Mậu | D-1, DSP-29 |
| M3B1-cu_mon-13 | 296 | 寅申宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | thai_duong | Canh, Quý, Tân | D-1, DSP-29 |
| M3B1-cu_mon-15 | 298 | 辰戌宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | — | Quý, Tân | D-1, DSP-29 |
| M3B1-cu_mon-16 | 298 | 辰戌宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | — | Đinh | D-1, DSP-29 |

Deferred rows (not first targets), by class:

- DETERMINATE (1): 01@292
- DECISION_DEPENDENT (7): 02@292, 03@292, 06@292, 08@293, 20@303, 21@305, 22@306
- PREDICATE_NEEDED (2): 07@292, 14@297
- DETERMINATE_SEAT_LABEL (1): 17@299
- PLACEHOLDER_ONLY (2): 18@301, 19@302

### thien_tuong (Thiên Tướng), rank 8

- **Located:** KRB35-MENH-THIEN-TUONG (CONTEXT_MAPPED). The natal block is J2:312–326; the 入限 lines J2:327–330 are excluded.
- **Witnesses:** PINNED_TRANSCRIPTION_J2. Only DSP-22 (J2:316 vs the Tử Vi entry J2:133); J2 only; capped at 2.
- **Disputes on its own lines:** DSP-22 (PARTIAL_AGREEMENT, J2:316). The ledger says NONE_RECORDED.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-thien_tuong-06 | 314 | 子午宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | liem_trinh | Đinh, Kỷ, Quý, Giáp | D-1, DSP-29 |
| M3B1-thien_tuong-07 | 315 | 卯酉宮陷地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | — | Ất, Tân | D-1, DSP-29 |
| M3B1-thien_tuong-11 | 318 | 寅申宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | vu_khuc | Đinh, Giáp, Canh | D-1, DSP-29 |
| M3B1-thien_tuong-12 | 319 | 巳亥宮得地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tị, Hợi | — | Bính, Mậu, Nhâm | D-1, DSP-29 |

Deferred rows (not first targets), by class:

- DETERMINATE (3): 01@312, 02@312, 16@325
- DECISION_DEPENDENT (6): 03@312, 04@312, 05@313, 08@315, 15@323, 17@326
- DETERMINATE_SEAT_LABEL (1): 09@316
- PLACEHOLDER_ONLY (2): 10@317, 14@322
- PREDICATE_NEEDED (1): 13@321

## 3. Wave 2 and the parallel lane

### tu_vi (Tử Vi), rank 1, MIGRATE_EXISTING, wave PARALLEL_EXISTING

- Located: KRB3-M-ZIWEI (COMPARED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER, SEPARATE_ATTRIBUTION_NOT_RETAINED.
- Disputes: DSP-07, DSP-08, DSP-10, DSP-11, DSP-22, DSP-26, DSP-29, DSP-31, DSP-32, DSP-58, DSP-64, DSP-59, DSP-61. Ledger: NONE_RECORDED.
- Stability: CROSS_TEXT (DSP-07/08/31: J2 vs IZQA), CROSS_EDITION (DSP-26) and SOURCE_CONFLICT (DSP-61) disputes cite its own Mệnh lines.
- Existing encodings: 0 Ref001 units, 27 SPECS candidates (ELIGIBLE_CONTEXTUAL_CANDIDATE 6, SOURCE_DISPUTED 13, POLICY_RESTRICTED_FROM_PUBLICATION 2, OPERAND_BLOCKED 4, EVIDENCE_INSUFFICIENT 2), 21 release candidates (all withheld). J2 lines with a primary candidate: 127, 128, 129, 130, 131, 132, 133, 134, 137, 138, 139, 274, 316, 355, 367, 372, 406.

Deferred rows, by class:

- DETERMINATE (5): 01@127, 05@127, 08@128, 09@128, 12@130
- DECISION_DEPENDENT (5): 02@127, 03@127, 04@127, 19@138, 20@139
- PLACEHOLDER_ONLY (5): 06@127, 07@127, 18@137, 21@141, 22@142
- DETERMINATE_SEAT_LABEL (6): 10@129, 11@129, 13@131, 14@132, 15@133, 16@134
- PREDICATE_NEEDED (1): 17@136

### thien_co (Thiên Cơ), rank 2, NEW_AUTHORING, wave 2

- Located: KRB4-M-CO (CONFLICTING); KRB5-M-CO-COLLATION (CONTEXT_MAPPED); KRB6-M-CO-SCAN (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SEPARATE_ATTRIBUTION_NOT_RETAINED, SAME_FAMILY_DIGITAL_REVISION_NOT_RETAINED, SAME_FAMILY_SCAN_BOUNDED_TRANSCRIPT.
- Disputes: none in SPECS; dispositions B4D08 (INTERPRETATION_DIFFERENCE). Ledger: DISPUTED.
- Stability: KRI researchStatus CONFLICTING: J2:148–153 seat grades differ from the Hàm Số table (B4D08), unresolved across three same-family/attributed witnesses.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-thien_co-07 | 148 | 子午宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ, Quý, Giáp, Canh, Nhâm | D-1, DSP-29 |
| M3B1-thien_co-08 | 149 | 卯酉宮旺地與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | cu_mon | Ất, Tân, Mậu, Quý | D-1, DSP-29 |
| M3B1-thien_co-09 | 150 | 寅申宮得地與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | thai_am | Đinh, Kỷ, Quý, Giáp, Canh, Nhâm | D-1, DSP-29 |
| M3B1-thien_co-10 | 151 | 巳亥宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tị, Hợi | — | Bính, Nhâm, Mậu | D-1, DSP-29 |
| M3B1-thien_co-11 | 152 | 辰戌宮利益與 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | thien_luong | Nhâm, Canh, Đinh | D-1, DSP-29 |
| M3B1-thien_co-12 | 153 | 丑未宮陷地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | — | Bính, Mậu, Đinh, Nhâm | D-1, DSP-29 |
| M3B1-thien_co-13 | 153 | 丑未宮陷地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | — | Ất, Nhâm | D-1, DSP-29 |
| M3B1-thien_co-17 | 159 | 天機星與太陰 | VERSE_FEMALE | DETERMINATE | — | 太陰 | — | DSP-58 |

Deferred rows, by class:

- DETERMINATE (1): 01@147
- DECISION_DEPENDENT (5): 02@147, 04@147, 05@147, 06@147, 14@155
- PLACEHOLDER_ONLY (3): 03@147, 15@156, 16@158

### thien_phu (Thiên Phủ), rank 3, GAP_FILL_EXISTING, wave PARALLEL_EXISTING

- Located: KRB3-M-PHU (COMPARED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER, SEPARATE_ATTRIBUTION_NOT_RETAINED.
- Disputes: DSP-04, DSP-11, DSP-12, DSP-22, DSP-26, DSP-58, DSP-64, DSP-65, DSP-59. Ledger: NONE_RECORDED.
- Stability: CROSS_EDITION dispute DSP-26 and the J2/QA Tứ Hóa variant DSP-01 touch the entry; the rest are coding/reading disputes.
- Existing encodings: 20 Ref001 units, 20 SPECS candidates (ELIGIBLE_CONTEXTUAL_CANDIDATE 9, SOURCE_DISPUTED 4, OPERAND_BLOCKED 3, CONDITIONAL_CANDIDATE 2, EVIDENCE_INSUFFICIENT 1, POLICY_RESTRICTED_FROM_PUBLICATION 1), 16 release candidates (all withheld). J2 lines with a primary candidate: 184, 224, 237, 238, 239, 240, 241, 242, 243, 245, 246, 249.

Deferred rows, by class:

- DETERMINATE (5): 01@237, 02@237, 05@237, 06@237, 08@238
- DECISION_DEPENDENT (8): 03@237, 04@237, 07@237, 09@239, 10@240, 14@245, 15@246, 17@249
- DETERMINATE_SEAT_LABEL (2): 11@241, 12@242
- PLACEHOLDER_ONLY (1): 13@243
- PREDICATE_NEEDED (1): 16@248

### thien_luong (Thiên Lương), rank 7, NEW_AUTHORING, wave 2

- Located: KRB3-M-LUONG (CONFLICTING).
- Witnesses: PINNED_TRANSCRIPTION_J2, SEPARATE_ATTRIBUTION_NOT_RETAINED.
- Disputes: DSP-40; dispositions B4D03 (SOURCE_VARIANT). Ledger: DISPUTED.
- Stability: KRI researchStatus CONFLICTING: within J2, line 338 申陷 vs line 341 申入廟 (B4D03 SOURCE_VARIANT); DSP-40 attachment at J2:338.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-thien_luong-03 | 332 | 與天機同行居 | PROSE | DETERMINATE | — | 天機 | — | — |
| M3B1-thien_luong-08 | 334 | 子午宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ, Quý | D-1, DSP-29 |
| M3B1-thien_luong-10 | 336 | 辰戌宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | thien_co | Đinh, Kỷ, Nhâm, Canh | D-1, DSP-29 |
| M3B1-thien_luong-11 | 337 | 丑未宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | — | Nhâm, Ất | D-1, DSP-29 |
| M3B1-thien_luong-12 | 337 | 丑未宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Sửu, Mùi | — | Mậu | D-1, DSP-29 |
| M3B1-thien_luong-17 | 343 | 辰戌機梁非小 | VERSE_MALE | DETERMINATE | — | 破軍 機梁 | — | DSP-58 |

Deferred rows, by class:

- DETERMINATE (2): 01@332, 02@332
- DECISION_DEPENDENT (6): 04@332, 05@332, 09@335, 13@338, 14@340, 15@341
- PLACEHOLDER_ONLY (3): 06@332, 07@333, 16@342

### liem_trinh (Liêm Trinh), rank 9, NEW_AUTHORING, wave 2

- Located: KRB25-MENH-LIEM-TRINH (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2.
- Disputes: DSP-22, DSP-29. Ledger: NONE_RECORDED.
- Stability: Only DSP-22 (J2:224 stem list vs the Thiên Phủ entry) and DSP-29 labels; J2 only; capped at 2.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-liem_trinh-05 | 219 | 與擎羊同是非 | PROSE | DETERMINATE | — | 擎羊 | — | — |
| M3B1-liem_trinh-08 | 219 | 六甲生人命坐 | PROSE | DETERMINATE | — | — | as written | — |
| M3B1-liem_trinh-09 | 219 | 六丙生人命坐 | PROSE | DETERMINATE | — | — | as written | — |
| M3B1-liem_trinh-16 | 220 | 子午宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | thien_tuong | Đinh, Kỷ, Giáp | D-1, DSP-29 |
| M3B1-liem_trinh-17 | 221 | 卯酉宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | pha_quan | Ất, Tân, Quý | D-1, DSP-29 |
| M3B1-liem_trinh-18 | 222 | 寅宮和平，甲 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần | — | Giáp, Canh, Kỷ | D-1, DSP-29 |
| M3B1-liem_trinh-19 | 222 | 申宮入廟甲庚 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thân | — | Giáp, Canh, Mậu | D-1, DSP-29 |
| M3B1-liem_trinh-20 | 222 | 申宮入廟甲庚 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thân | — | Bính | D-1, DSP-29 |
| M3B1-liem_trinh-22 | 224 | 辰戌宮利益， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | thien_phu | Giáp, Canh | D-1, DSP-29 |

Deferred rows, by class:

- DETERMINATE (3): 01@219, 02@219, 24@227
- DECISION_DEPENDENT (7): 03@219, 04@219, 06@219, 07@219, 11@219, 13@219, 28@232
- PLACEHOLDER_ONLY (8): 10@219, 12@219, 14@219, 15@219, 23@225, 25@228, 26@229, 27@231
- DETERMINATE_SEAT_LABEL (1): 21@223

### thien_dong (Thiên Đồng), rank 10, MIGRATE_EXISTING, wave PARALLEL_EXISTING

- Located: KRB19-M-DONG (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER, SAME_FAMILY_JUAN3.
- Disputes: DSP-40, DSP-41, DSP-43, DSP-52, DSP-53, DSP-57, DSP-58, DSP-63, DSP-66; dispositions B19D19 (STILL_UNRESOLVED). Ledger: DISPUTED.
- Stability: B19D19 (J2:201 Hợi vs QA5 Dậu, STILL_UNRESOLVED), DSP-43/DSP-57 J2 vs J3 cross-text, DSP-44 J3 text problem, DSP-52 J2 vs J3 seat grades.
- Existing encodings: 0 Ref001 units, 33 SPECS candidates (OPERAND_BLOCKED 13, SOURCE_DISPUTED 12, CONDITIONAL_CANDIDATE 1, POLICY_RESTRICTED_FROM_PUBLICATION 2, ELIGIBLE_CONTEXTUAL_CANDIDATE 3, EVIDENCE_INSUFFICIENT 2), 18 release candidates (all withheld). J2 lines with a primary candidate: 201, 202, 203, 204, 205, 206, 207, 209, 210, 211, 213, 214, 338.

Deferred rows, by class:

- DETERMINATE (2): 01@201, 17@214
- DECISION_DEPENDENT (7): 02@201, 03@201, 04@201, 06@202, 08@204, 13@209, 16@213
- PLACEHOLDER_ONLY (3): 05@201, 14@210, 15@211
- DETERMINATE_SEAT_LABEL (5): 07@203, 09@205, 10@206, 11@206, 12@207

### thai_am (Thái Âm), rank 11, NEW_AUTHORING, wave 2

- Located: KRB25-MENH-THAI-AM (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER.
- Disputes: DSP-40; dispositions B10D18 (SOURCE_VARIANT). Ledger: NONE_RECORDED.
- Stability: B10D18 SOURCE_VARIANT: J2:257 未 利益 vs QA 陷 (the cell record itself names B10D18); DSP-40 two-seat attachment at J2:257.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-thai_am-08 | 256 | 卯辰巳宮陷地 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Thìn, Tị | — | Ất, Nhâm, Mậu | D-1, DSP-29 |
| M3B1-thai_am-10 | 258 | 酉戌亥宮入廟 | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dậu, Tuất, Hợi | — | Bính, Đinh | D-1, DSP-29 |

Deferred rows, by class:

- DETERMINATE (2): 01@254, 02@254
- PLACEHOLDER_ONLY (5): 03@254, 13@262, 14@263, 15@265, 16@266
- DECISION_DEPENDENT (5): 04@254, 05@254, 06@254, 09@257, 12@261
- DETERMINATE_SEAT_LABEL (1): 07@255
- PREDICATE_NEEDED (1): 11@260

### that_sat (Thất Sát), rank 12, NEW_AUTHORING, wave 2

- Located: KRB35-MENH-THAT-SAT (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2.
- Disputes: DSP-22. Ledger: NONE_RECORDED.
- Stability: Only DSP-22 (J2:355 vs the Tử Vi entry J2:132); J2 only; capped at 2.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-that_sat-10 | 350 | 子午宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ, Giáp | D-1, DSP-29 |
| M3B1-that_sat-11 | 351 | 卯酉宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Mão, Dậu | vu_khuc | Ất, Tân | D-1, DSP-29 |
| M3B1-that_sat-14 | 354 | 寅申宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | — | Giáp, Canh, Đinh, Kỷ | D-1, DSP-29 |
| M3B1-that_sat-15 | 355 | 巳亥宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tị, Hợi | tu_vi | Bính, Mậu, Nhâm | D-1, DSP-29 |

Deferred rows, by class:

- DETERMINATE (2): 01@349, 02@349
- DECISION_DEPENDENT (6): 03@349, 04@349, 08@349, 09@349, 16@357, 20@362
- PLACEHOLDER_ONLY (6): 05@349, 12@352, 13@353, 17@358, 18@359, 19@361
- NOT_COMPUTABLE (1): 06@349
- PREDICATE_NEEDED (1): 07@349

### thai_duong (Thái Dương), rank 13, NEW_AUTHORING, wave 2

- Located: KRB25-MENH-THAI-DUONG (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2, SAME_FAMILY_QA_LAYER.
- Disputes: none in SPECS. Ledger: NONE_RECORDED.
- Stability: No dispute recorded on its Mệnh lines, but no cross-witness comparison either (B25C01 is a same-file reciprocal line); stability unassessed, capped at 2.

Deferred rows, by class:

- DETERMINATE (1): 01@164
- PREDICATE_NEEDED (2): 02@164, 05@164
- DECISION_DEPENDENT (11): 03@164, 06@164, 08@164, 09@165, 10@165, 11@166, 12@166, 13@167, 19@172, 21@174, 24@178
- PLACEHOLDER_ONLY (7): 04@164, 07@164, 15@168, 18@170, 20@173, 22@176, 23@177
- DETERMINATE_SEAT_LABEL (3): 14@168, 16@169, 17@169

### tham_lang (Tham Lang), rank 14, NEW_AUTHORING, wave 2

- Located: KRB35-MENH-THAM-LANG (CONTEXT_MAPPED).
- Witnesses: PINNED_TRANSCRIPTION_J2.
- Disputes: DSP-22. Ledger: NONE_RECORDED.
- Stability: Only DSP-22 (J2:274 vs the Tử Vi entry J2:130); J2 only; capped at 2.

| Clause | J2 | Anchor | Layer | Class | Seats | Co-host | Stems | Tags |
|---|---|---|---|---|---|---|---|---|
| M3B1-tham_lang-06 | 273 | 子午宮旺地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tí, Ngọ | — | Đinh, Kỷ | D-1, DSP-29 |
| M3B1-tham_lang-09 | 275 | 寅申宮和平， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Dần, Thân | — | Canh | D-1, DSP-29 |
| M3B1-tham_lang-10 | 276 | 巳亥宮陷地， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Tị, Hợi | liem_trinh | Bính, Mậu, Nhâm | D-1, DSP-29 |
| M3B1-tham_lang-11 | 277 | 辰戌宮入廟， | BRANCH_TABLE | DETERMINATE_SEAT_LABEL | Thìn, Tuất | — | Mậu, Kỷ | D-1, DSP-29 |

Deferred rows, by class:

- DETERMINATE (1): 01@272
- DECISION_DEPENDENT (8): 02@272, 03@272, 04@272, 05@272, 08@274, 12@278, 14@281, 17@285
- PREDICATE_NEEDED (1): 07@273
- PLACEHOLDER_ONLY (3): 13@280, 15@282, 16@284

## 4. Predicate needs (from the rows, not from general knowledge)

| Need | Cells (rows) | Status |
|---|---|---|
| `birth_year_branch` | thai_duong 1; liem_trinh 1; tham_lang 1; that_sat 1; pha_quan 1 | New; birth_stem exists, the year branch does not |
| `birthplace_region (not computable)` | vu_khuc 1; that_sat 1; pha_quan 1 | Not computable from chart data; stays UNRESOLVED |
| `body_palace` | tu_vi 2; thien_phu 1; thai_duong 1; liem_trinh 1; thai_am 3; cu_mon 1; thien_tuong 1; pha_quan 1 | New; no evaluator op yet (身命 / 命身 / 身宮) |
| `day_night_birth` | thai_duong 1 | H-P2-1 list |
| `four_tombs_definition` | liem_trinh 1; tham_lang 3 | Term 四墓 needs a source definition before use |
| `idle_palace_definition` | thien_dong 1; liem_trinh 2; thien_co 1; thien_luong 1; that_sat 1 | No source definition of 閑宮 (DSP-52 notes that no seat carries it) |
| `solo_host` | cu_mon 1 | H-P2-1 list; SOLO-DEF convention |
| `void_marker_definition` | that_sat 1 | 空亡 is undefined (Tuần/Triệt or Không); placeholder |
| `brightness_any_palace` | Not detected by the token flags. Rows such as J2:254 name a grade after another star's name, so they may need it once D-1 is decided | H-P2-1 list; D-1 |
| `vo_chinh_dieu` | None: the host main star is present in every `menh:<star>` cell | Not needed for this batch |

Existing ops cover the first clauses: `star_present`, `branch`, `birth_stem`, `same_palace`, `native_sex`, `opposite`.

## 5. Engine-cast witnesses Codex P/B will need

For every first clause (all waves),`authoringPlan.engineCastWitnesses[]` gives:
- one **positive**: Mệnh at one of the seats, holding the host and the named co-host, with a birth stem from the list;
- two **negatives**: the same seat with a stem outside the list, and the host in Mệnh at another branch.

Codex finds real cast charts that satisfy these `requiredFacts`. No birth date is invented here. Rules:
- Check `requiredFacts` against the cast chart before using it.
- Label every witness `ENGINE_CAST`. These are not independent goldens: placements come from the production engine (F-01).
- Prose and verse first clauses carry a generic note. Their facts come from the encoded tree, not from this plan.
- A male- or female-heading row is gated by `native_sex` (DSP-58 ruling); with sex unknown the result is UNRESOLVED.
- Seat-label rows are DETERMINATE only under the seat-label precedent. If D-1 reads the label as a condition, the positive witness stays UNRESOLVED.

Counts:
- vu_khuc (wave 1): 6 clauses → 18 witnesses
- liem_trinh (wave 2): 9 clauses → 27 witnesses
- thai_am (wave 2): 2 clauses → 6 witnesses
- tham_lang (wave 2): 4 clauses → 12 witnesses
- cu_mon (wave 1): 9 clauses → 27 witnesses
- thien_tuong (wave 1): 4 clauses → 12 witnesses
- thien_co (wave 2): 8 clauses → 24 witnesses
- thien_luong (wave 2): 6 clauses → 18 witnesses
- that_sat (wave 2): 4 clauses → 12 witnesses
- pha_quan (wave 1): 10 clauses → 30 witnesses

Total: 62 first clauses, 186 witnesses (positive + 2 negatives each).

## 6. Blockers

| Blocker | Effect on this batch |
|---|---|
| D-1 brightness | Every grade word outside a table row is UNRESOLVED (BRIGHTNESS_UNAPPROVED). Table rows are encodable only under the seat-label precedent. |
| D-3 Tứ Hóa | Rows naming 化祿/化權/化科/化忌, 忌 or 權祿 keep school-variant tu_hoa leaves and the transformed-operand guard. DSP-65 is the 權祿 reading. |
| D-8a / SCOPE-1 | Host-only openings report SCOPE-1. Six table rows name seats where another main star is always present but do not name it; their co-host scope is SCOPE-1. These are thai_duong-11/-12, thien_dong-06, liem_trinh-21, thai_am-07/-09 and cu_mon-17. |
| DSP-11 / DSP-59 / DSP-64 | Meeting verbs and unframed malefic names have no ruled zone or quorum. They stay placeholders. |
| DSP-58 | Verses under 男命 and 女命 headings are sex-gated. Thiên Lương has no 女命 heading: J2:343 is female text inside the male verses. |
| DSP-22 | When two entries give the same pair different stem lists, each line is its own candidate. Never take the union or intersection. |
| DSP-61 | Phá Quân J2:367 (with Văn Khúc) runs against the Tử–Phá rows J2:134 and J2:372. Report both. |
| B4D08, B4D03, B10D18, B19D19 | Open source variants: Thiên Cơ grades, Thiên Lương at Thân, Thái Âm at Mùi, Thiên Đồng's Canh branch. Keep both readings. They are the reason for the wave-2 placement. |
| D-5 VCD, R-P2-2, RB-607 | Not decisive for these cells. A host is always present; R-P2-2 and RB-607 belong to other palaces; the geometry check found no unreachable row. |
| Rights / authentication | J2 is an unauthenticated reproduction. Publication needs the registered editorial process. This plan clears nothing. |
