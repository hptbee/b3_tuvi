# 陷, 閑宮 and Hãm: resolution for the Vietnamese profile (A3)

Data: [DECISIONS.json](DECISIONS.json), [OPERAND_SUPPORT.json](OPERAND_SUPPORT.json), [ESCALATIONS.json](ESCALATIONS.json) (empty). Self-check: `node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a3-brightness/counts.mjs`.

This packet builds on R3 ([BRIGHTNESS_DECISION.md](../../human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md)). It does not repeat R3's options, admissibility rules, witness families or validation properties. Everything here is AI research and engineering readiness. Nothing is human-verified, and no human gate changes.

## 1. Answer in one table

| Pair | Historical reading (per witness) | Strength |
| --- | --- | --- |
| 陷 / 落陷 vs Hãm | **Partial overlap.** Same term (Hãm is the Hán-Việt reading of 陷) and same role as the lowest grade, but each witness assigns it to different cells. | Reproducible counts (WQC vs RT) |
| 閑 list vs 陷 | **Separate cell sets** in the list layer | Reproducible counts |
| 閑宮 in verse and commentary vs 陷 | **Unresolved.** The layers pull in opposite directions. | Conflict is reproducible; resolution needs a human |
| 閑宮 vs Hãm | **Equated by T1 only.** T1 is the modern Vietnamese source of the runtime table, and it glosses nhàn cung as hãm địa at all 3 of its occurrences. The 全書 list matches RT H in only 5 of 15 cells. | Text-layer locators |

These are three separate questions. The historical reading is what each witness says. The product convention is in §4. No scientific claim is made.

## 2. Measured evidence

All counts are cell-level over the 14 major stars (168 star x branch cells).

- **WQC vs RT.** WQC is the 7-grade chart in the committed excerpt `ws2-1963110.txt:112-160`. Its range sha256 `ed5647a4…` equals EXCERPT_INDEX.
  - WQC grades 21 cells 落陷. RT grades 50 cells H.
  - 18 cells are both. Only 3 落陷 cells are not H: 天機 丑, 天機 未, 天梁 申.
  - 32 H cells are not 落陷. In WQC they are 平和 11, 不得地 6, 旺 6, 得地 5, 利益 2 and 庙 2.
  - 16 cells have opposite polarity: 13 are WQC 庙/旺/得地 with RT H, and 3 are WQC 落陷 with RT Đ or V. This matches R3's count of 16.
  - **Reading:** Hãm in the runtime is a broader "weak" class. It contains most WQC 落陷 cells but also many middle grades that the 5-grade Vietnamese scale has no slot for.
- **The 閑 list.** The 15 cells were re-parsed from W2:57-60.
  - WQC grades them 平和 5, 得地 6, 庙 2, 旺 1 and 落陷 1 (天梁 巳).
  - RT grades them V 7, H 5, B 2 and Đ 1.
  - The W2 grade rows give 0 陷 among the 15. R3's W1V column (AI) gives 2.
- **The verse and commentary layer.**
  - **For overlap with 陷:**
    - W2:229 and :552 put 落陷 and 閑宮 in the same clause.
    - 擎羊 at 卯 and 酉 is called 閑宮 in IZ3:158 and in Ming I:175 (AI), and is graded 陷地 in W2:455.
    - The Ming 骨髓賦 commentary (G:103-104, AI) pairs 武曲 閑宮 with 貪狼 陷地 and glosses both as 巳亥.
  - **Against:** the list layer of the same book.
- **T1.** nhàn cung occurs at L2309, L2474 and L3076. Each is followed by a gloss with hãm địa (L2310, L2475, L3078). These are locators only, and no T1 text is reproduced. R3 cited only L2310.
- **G1 and G2 (七殺, 武曲).**
  - W2:184-189 and W2:350-355 contain no 陷. The Ming 卷五 rows (AI) print 無失陷 for 武曲 (D:182). For 七殺, E:97 prints （無）（陷） as two separate brackets, so reading it as 無陷 is an interpretation.
  - W2:183, :349 and :803 use 入廟 and 陷地 as a contrast inside one paragraph.
  - W2:742, cited for G2, continues the 武曲 sentence of W2:741.
- **G3 (the 路上埋屍 note).** 廉貞 and 七殺 share a palace only at 丑 and 未. RT grades both stars Đ there, and WQC grades them 利益 and 庙. The 陷地 aggravator therefore cannot be reached on any table, RT included.

## 3. Runtime facts that constrain the choice

- **ACTIVE brightness rows.** Four ACTIVE formula rows are keyed on brightness, with 12 clause instances in total. All have the `tan-bien` profile and are evaluated on the T1-equal table:
  - combo_33 am_loc: `brightHost`, formulaV1.mjs:755-756. **R3 missed this row.**
  - combo_34: formulaV1.mjs:773-776.
  - combo_54: formulaV1.mjs:1139-1142.
  - combo_59: formulaV1.mjs:1219.
- **Shadowed rules.** The 4 brightness rules in rulesV2.json and the catalog `require_ham` are never read in the served path, because the formula row wins (combinationMatch.js:240-248).
- **Legacy rules.** TV-23, TV-24, TD-15 and TD-17 are not served. RT has 0 H cells for Tử Vi, so TV-24 can never fire on the Vietnamese table.
- **The internal conditional engine** has no executable brightness operator. `brightness` and `xian_gong` exist only as unresolved operands that return `UNSUPPORTED_OPERAND` (contract.js:65). A profile mismatch returns `PROFILE_MISMATCH` (evaluate.js:21).
- **The parser** accepts only M/V/Đ/B/H (`brightnessOf`, starNames.js:37). Any new code would be shown as `unparsed`.

Counterfactual flips are counted as host-star x branch cells whose membership in BRIGHT = M/V/Đ changes:

| Scenario | combo_33 | combo_34 | combo_54 | combo_59 | H-keyed 太陽/太陰 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Recommended representation | 0 | 0 | 0 | 0 | 0 |
| S1: force the 15 閑 cells into H | 8 | 1 | 2 | 1 | 0 |
| S2: T1 nhàn = hãm, T1 clauses only | 0 | 0 | 0 | 0 | 0 |
| S3: replace RT by a WQC crosswalk | 42 | 6 | 3 | 3 | 5 |

## 4. Product representation (record A3-R7)

1. **One Vietnamese scale.** Miếu/Vượng/Đắc/Bình/Hãm from starStatus.json (Tân Biên) stays the only scale used for display and evaluation. It is unchanged.
2. **全書 grades as metadata.** 全書 grades, 落陷 included, are kept per witness as source-labelled metadata (OP-02). They are never written into starStatus.json and never crosswalked.
3. **The 閑 list as a label.** List membership is a source-labelled label (OP-03), with no grade, polarity or rank. It never yields Hãm.
4. **Blocked clauses.** Clauses keyed to 閑宮, or to 陷地 without a cell set defined by the witness, stay blocked as unresolved operands: no match and no adverse text (OP-04 to OP-11).
5. **T1 clauses.** T1 clauses, including T1's own nhàn cung = hãm địa reading, run on the runtime table under same-profile binding (OP-01, OP-12).
6. **Source labels.** User-facing wording keeps the source. "Hãm (Tân Biên)" is never relabelled 陷 / Toàn Thư. CP-B1 recommends relabelling the comment at tuviRules.mjs:28 in a separate, comment-only PR.

**Strongest counterargument.** Vietnamese readers of the Hán phú meet nhàn cung and lạc hãm as distinct words, and T1 itself equates nhàn cung with hãm địa. So one could argue that the Vietnamese convention is simply equivalence, and that blocking the 全書 clauses hides content users expect. **Answer:** the T1 equivalence is applied to T1 clauses. Only 全書-sourced clauses are blocked, because the 全書 list contradicts the equivalence in 10 of 15 cells.

## 5. Operand support (OPERAND_SUPPORT.json)

There are 80 clauses in the 19 linked CIS specs:

| Class | Clauses |
| --- | ---: |
| `SUPPORTED_VN_GRADE` | 7 (all T1-profile) |
| `SOURCE_SPECIFIC` | 18 |
| `UNSUPPORTED` | 8 |
| `NOT_BRIGHTNESS_KEYED` | 47 |

The CIS-A-08 link to G3 adds one more `UNSUPPORTED` entry.

**Unsupported, and blocked until Q-BR-01 is resolved:**
- CIS-A-01 c0, c1 and c4.
- CIS-A-03 c0.
- CIS-A-05 c5 and c6. These have no 巨門 陷 cell in W2 or the Ming row, and their scope belongs to SA-16.
- CIS-A-15 c3.
- CIS-A-22 c1.
- CIS-A-08 through G3, which also covers PS-A-17 (combo_20, DISABLED) and PS-A-45 (combo_50, INTERNAL_ONLY).
- TV-24, under a 全書 reading (OP-08).
- Any clause keyed on verse 閑宮, including clauses for unlisted stars (OP-04).

## 6. Dispositions

| Row | Disposition | States |
| --- | --- | --- |
| Q-BR-01.A | `UNRESOLVED_EVIDENCE` | `UNRESOLVED_CONFLICT` |
| Q-BR-01.B | `SOURCE_SPECIFIC_CHOICE` | `AI_SELECTED_PROVISIONAL`, `INSUFFICIENT_EVIDENCE` |
| Q-BR-01.C | `VN_EDITORIAL_CHOICE` | `AI_SELECTED_PROVISIONAL`, `REQUIRES_POLICY_CHANGE` |
| HWF-05 | `UNRESOLVED_EVIDENCE` | `INSUFFICIENT_EVIDENCE` |

What each row means:
- **Q-BR-01.B.** In the 全書 profile the provisional reading is B-c (a generic sense with no branch set). In the T1 profile, T1's own hãm cells apply. `statesScope`: `INSUFFICIENT_EVIDENCE` applies to the historical reading (no 全書 branch referent); `AI_SELECTED_PROVISIONAL` applies to the per-source product convention.
- **Q-BR-01.C.** The provisional binding is C-STRICT, which is the status quo and changes 0 served evaluations. TD-15 and TD-17 are provisionally labelled LB-LEGACY. The owner still decides.
- **All four rows.** `humanGateUnchanged: true`. Parts A and B still need a qualified human reader, and HWF-05 comes first. Part C still needs the owner.

## 7. Limits

- The Ming evidence comes from a single AI transcription pass.
- The WS3 and W1V cells are inherited from R3 and the wave-2 matrix. Only WQC and the 15 W2 list cells were re-derived here.
- The T1 locators were found in a scratch PDF text layer and were not checked against the page images. V1 and H1 were not researched.
- Flips are counted per cell, not per chart.
