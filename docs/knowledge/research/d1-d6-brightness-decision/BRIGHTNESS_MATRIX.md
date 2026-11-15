# Brightness matrix (14 × 12, per witness)

Generated from `brightness-matrix.json`; `validate.mjs` re-derives every non-TB status from committed repository files and the TB codes from `backend/src/data/starStatus.json`. Research only: nothing here is adopted, approved or served.

Each witness keeps its own labels. Miếu and Vượng, and 廟 and 旺, are never merged, and no crosswalk maps one scale onto another. The detection classes in the rules below only find contradictions.

## Legend

| Mark | Meaning |
|---|---|
| `M V Đ B H` | TB code for Miếu địa, Vượng địa, Đắc địa, Bình hòa, Hãm địa (the codes only; no TB text is reproduced) |
| `—` | the witness prints nothing for the cell |
| `—(無陷)` | the list states only that the star is not 陷 here |
| `~x` | printed but not explicit (uncertain glyph, duplicate or ambiguous cell) |
| `^x` | WQC 日/月 cell, star identity inferred by elimination (INF-WQC-01) |
| `+閑` | the J2 cell is also in the 落閑 list (J2:56-60) |
| `*` | J2 BR-CONTEST cell (two J2 lines grade it) |
| Class | AGREE = LABEL_AGREEMENT, POL-ONLY = POLARITY_AGREEMENT_LABEL_DIFFERS (TB grade word differs; class-level only), VARIANT, HARD = HARD_CONFLICT, INSUFF = INSUFFICIENT_EVIDENCE |

TB locators (line, page, section, line sha256) and every other witness's file:line locator are in `brightness-matrix.json`, per cell.

## Counts

| Class | Cells |
|---|---:|
| LABEL_AGREEMENT | 50 |
| POLARITY_AGREEMENT_LABEL_DIFFERS | 39 |
| VARIANT | 60 |
| HARD_CONFLICT | 17 |
| INSUFFICIENT_EVIDENCE | 2 |
| **Total** | **168** |

- Cells with at least one hard pair: 19. Of these, 17 are HARD_CONFLICT and 2 are INSUFFICIENT_EVIDENCE because the conflict rests on one AI-read Ming cell.
- Hard pairs of TB against each witness, inferred WQC cells included: TB~IZ3 12, TB~J2 17, TB~W1C 13, TB~W1V 10, TB~WQC 16. These reproduce the frozen counts (WQC 16, W2 17, W1C 13, WS3 12, W1V 10).
- Hard-conflict kinds (a cell can have several): SCHOOL 19, EDITION 3, INTRA_MING 1, INTRA_QING 0.
- Explicit cells per witness: TB 168, WQC 144, W1C 160, J2 159, IZ3 126, W1V 129.
- J2: 15 cells carry the 閑 overlay, 9 are UNRESOLVED in the W2 profile, and 8 are BR-CONTEST cells.

## Rules

- **Explicit.** a witness counts only when it prints one certain status for the cell: NOT_STATED, uncertain glyphs, duplicate or ambiguous cells and the 24 inferred WQC 日/月 cells are not explicit.
- **Detection classes.** + 廟 入廟 庙 旺 旺地 旺宮 得地 地 Miếu Vượng Đắc; +? 利 利益; 0 平 平和 和平 Bình hòa; 0? 不得地; - 陷 陷地 陷宮 落陷 Hãm (BRIGHTNESS_PROFILES.md §0). Used only to detect contradictions; it is not a grade mapping and asserts no equivalence.
- **Chinese label key.** Chinese labels compared after the profile fold (入廟/庙→廟, 旺地/旺宮→旺, 陷地/陷宮→陷, 和平→平和) and the abbreviation fold (得地/地→得, 利益→利, 平和→平, 不得地→不, 落陷→陷). 廟 and 旺 stay distinct. TB labels are never compared with Chinese labels, only their detection class.
- **Classification.**
  - `INSUFFICIENT_EVIDENCE`: explicit witnesses from fewer than two families, or every hard pair rests on one non-TB witness alone on its side.
  - `HARD_CONFLICT`: at least one hard pair not resting on a single non-TB witness.
  - `VARIANT`: no hard pair, but detection classes differ or Chinese label keys differ (for example 廟 against 旺).
  - `LABEL_AGREEMENT`: all explicit witnesses share one detection class, all Chinese ones share one label key, and the TB grade name is the same grade word (its Sino-Vietnamese reading: Miếu 廟, Vượng 旺, Đắc 得, Bình 平, Hãm 陷). Re-derived from the committed text layers by AI, not human or expert verification.
  - `POLARITY_AGREEMENT_LABEL_DIFFERS`: as LABEL_AGREEMENT for the Chinese witnesses, but the TB grade word is a different rung (for example TB Vượng địa against Chinese 廟). This is agreement in detection class only, not label agreement; it is never counted as agreement on the grade.

## tu_vi (紫微)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | B | 平和 | 平和 | —+閑 | 平 | 平 | ping | AGREE | — | DR-T06, DR-T11 |
| 丑 Sửu | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 寅 Dần | M | 旺 | 廟 | 旺地 | 旺 | 廟 | wang | VARIANT | — | DR-T15 |
| 卯 Mão | B | 旺 | 旺 | — | 旺 | 旺 | wang | VARIANT | — | DR-T11, DR-T22 |
| 辰 Thìn | V | 得地 | 得地 | 得地+閑 | —(無陷) | —(無陷) | de | POL-ONLY | — | DR-T06 |
| 巳 Tị | M | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 午 Ngọ | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 未 Mùi | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 申 Thân | M | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 酉 Dậu | B | 旺 | 旺 | — | 旺 | —(無陷) | wang | VARIANT | — | DR-T11, DR-T22 |
| 戌 Tuất | V | 得地 | 得地 | 得地 | —(無陷) | —(無陷) | de | POL-ONLY | — | — |
| 亥 Hợi | B | 旺 | 旺 | 旺地+閑 | 旺 | 旺 | wang | VARIANT | — | DR-T06, DR-T22 |

## thien_co (天機)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 丑 Sửu | Đ | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H01 |
| 寅 Dần | H | 得地 | 得地 | 得地 | — | — | de | HARD | TB~WQC, TB~W1C, TB~J2 | DR-H02 |
| 卯 Mão | M | 旺 | 旺 | 旺地 | — | 旺 | wang | POL-ONLY | — | — |
| 辰 Thìn | M | 利益 | 利益 | 利益 | 旺 | 廟 | li | VARIANT | — | DR-T16, DR-T17, DR-T22 |
| 巳 Tị | V | 平和 | 平和 | 和平+閑 | — | — | ping | VARIANT | — | DR-T06, DR-T22 |
| 午 Ngọ | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 未 Mùi | Đ | 落陷 | — | 陷地 | 陷 | 陷 | xian | HARD | TB~WQC, TB~J2, TB~IZ3, TB~W1V | DR-H03 |
| 申 Thân | V | 得地 | 得地 | 得地 | — | — | de | POL-ONLY | — | — |
| 酉 Dậu | M | 旺 | 廟 | 旺地 | 旺 | 旺 | wang | VARIANT | — | DR-T15, DR-T16 |
| 戌 Tuất | M | 利益 | 利益 | 利益 | — | 廟 | li | VARIANT | — | DR-T16, DR-T22 |
| 亥 Hợi | H | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |

## thai_duong (太陽)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | H | ^落陷 | 落陷 | 陷 | 陷 | 陷 | xian | AGREE | — | DR-T12 |
| 丑 Sửu | Đ | ^不得地 | 不得地 | 陷 | — | 陷 | bu | HARD | TB~J2, TB~W1V | DR-H04, DR-T12, DR-T16, DR-T17 |
| 寅 Dần | V | ^旺 | 旺 | 旺 | 旺 | 旺 | wang | AGREE | — | DR-T12 |
| 卯 Mão | V | ^庙 | 廟 | 廟 | 廟 | 廟 | miao | POL-ONLY | — | DR-T12 |
| 辰 Thìn | V | ^旺 | 旺 | 旺 | 旺 | 旺 | wang | AGREE | — | DR-T12 |
| 巳 Tị | M | ^旺 | 旺 | 旺 | 旺 | 旺 | wang | POL-ONLY | — | DR-T12 |
| 午 Ngọ | M | ^旺 | 旺 | 旺 | 旺 | 廟 | wang | VARIANT | — | DR-T12, DR-T16 |
| 未 Mùi | Đ | ^得地 | 得地 | 得地 | — | — | de | AGREE | — | DR-T12 |
| 申 Thân | H | ^得地 | 得地 | 得地 | — | — | de | HARD | TB~W1C, TB~J2 | DR-H05, DR-T12 |
| 酉 Dậu | H | ^平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T12, DR-T22 |
| 戌 Tuất | H | ^不得地 | 不得地 | 陷 | — | 陷 | bu | VARIANT | — | DR-T12, DR-T16, DR-T17, DR-T22 |
| 亥 Hợi | H | ^落陷 | ~落陷 | 陷 | — | 陷 | xian | AGREE | — | DR-T12 |

## vu_khuc (武曲)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 丑 Sửu | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 寅 Dần | V | 得地 | 得地 | 得地 | —(無失陷) | —(無失陷) | de | POL-ONLY | — | — |
| 卯 Mão | Đ | 利益 | 利益 | 利益 | —(無失陷) | —(無失陷) | li | VARIANT | — | DR-T22 |
| 辰 Thìn | M | 庙 | 廟 | 入廟 | 廟 | ~廟 | miao | AGREE | — | DR-T16 |
| 巳 Tị | H | 平和 | 平和 | 和平 | 平 | 平 | ping | VARIANT | — | DR-T22 |
| 午 Ngọ | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 未 Mùi | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 申 Thân | V | 得地 | 得地 | 得地+閑 | —(無失陷) | —(無失陷) | de | POL-ONLY | — | DR-T06 |
| 酉 Dậu | Đ | 利益 | 利益 | 利益 | —(無失陷) | —(無失陷) | li | VARIANT | — | DR-T22 |
| 戌 Tuất | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 亥 Hợi | H | 平和 | 平和 | 和平 | 平 | 平 | ping | VARIANT | — | DR-T22 |

## thien_dong (天同)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 丑 Sửu | H | 不得地 | 不得地 | 不得地 | — | 陷 | bu | VARIANT | — | DR-T16, DR-T22 |
| 寅 Dần | M | 利益 | 利益 | 利 | — | — | li | VARIANT | — | DR-T09, DR-T22 |
| 卯 Mão | Đ | 平和 | 廟 | 和平 | — | 廟 | ping | VARIANT | — | DR-T15, DR-T22 |
| 辰 Thìn | H | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 巳 Tị | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 午 Ngọ | H | 落陷 | 落陷 | 陷 | 陷 | 陷 | xian | AGREE | — | — |
| 未 Mùi | H | 不得地 | 不得地 | 不得地 | — | 陷 | bu | VARIANT | — | DR-T16, DR-T22 |
| 申 Thân | M | 旺 | 旺 | 旺 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 酉 Dậu | H | 平和 | 平和 | 和平 | — | 陷 | ping | VARIANT | — | DR-T16, DR-T22 |
| 戌 Tuất | H | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T19, DR-T22 |
| 亥 Hợi | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |

## liem_trinh (廉貞)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 丑 Sửu | Đ | 利益 | 利益 | 利益 | 利 | 利 | li | VARIANT | — | DR-T22 |
| 寅 Dần | V | 庙 | 平和 | 和平 | 廟 | 廟 | miao | VARIANT | — | DR-T15, DR-T16, DR-T17, DR-T22 |
| 卯 Mão | H | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 辰 Thìn | M | 利益 | 利益 | 利益 | 利 | 利 | li | VARIANT | — | DR-T22 |
| 巳 Tị | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |
| 午 Ngọ | V | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 未 Mùi | Đ | 利益 | 利益 | 利益 | 利 | 利 | li | VARIANT | — | DR-T22 |
| 申 Thân | V | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 酉 Dậu | H | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 戌 Tuất | M | 利益 | 利益 | 利益 | 利 | 利 | li | VARIANT | — | DR-T22 |
| 亥 Hợi | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |

## thien_phu (天府)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | M | 庙 | 廟 | — | 廟 | 廟 | miao | AGREE | — | DR-T11 |
| 丑 Sửu | B | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | VARIANT | — | DR-T22 |
| 寅 Dần | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 卯 Mão | B | 得地 | 得地 | 入廟 | 地 | 地 | de | VARIANT | — | DR-T17, DR-T22 |
| 辰 Thìn | V | 庙 | 廟 | 入廟 | 廟 | 旺 | miao | VARIANT | — | DR-T16 |
| 巳 Tị | Đ | 得地 | 得地 | 得地 | 地 | 地 | de | AGREE | — | — |
| 午 Ngọ | M | 旺 | 旺 | — | 旺 | 旺 | wang | POL-ONLY | — | DR-T11 |
| 未 Mùi | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 申 Thân | M | 得地 | 得地 | 得地 | 地 | 地 | de | POL-ONLY | — | — |
| 酉 Dậu | B | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | VARIANT | — | DR-T22 |
| 戌 Tuất | V | 庙 | 廟 | 入廟 | 廟 | 旺 | miao | VARIANT | — | DR-T16 |
| 亥 Hợi | Đ | 得地 | 得地 | 得地 | 地 | 地 | de | AGREE | — | — |

## thai_am (太陰)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | ^庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | DR-T12 |
| 丑 Sửu | Đ | ^庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | DR-T12 |
| 寅 Dần | H | ^旺 | 落陷 | 入廟 | 旺 | 陷 | wang | HARD | TB~J2, TB~IZ3, W1C~J2, W1C~IZ3, J2~W1V, IZ3~W1V | DR-H06, DR-T12, DR-T15, DR-T17 |
| 卯 Mão | H | ^落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | DR-T12 |
| 辰 Thìn | H | ^落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | DR-T12 |
| 巳 Tị | H | ^落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | DR-T12 |
| 午 Ngọ | H | ^不得地 | 不得地 | 陷 | — | 陷 | bu | VARIANT | — | DR-T12, DR-T16, DR-T17, DR-T22 |
| 未 Mùi | Đ | ^不得地 | 得地 | 利益 | — | — | bu | VARIANT | — | DR-T01, DR-T12, DR-T15, DR-T17, DR-T22 |
| 申 Thân | V | ^利益 | 利益 | 利益 | — | — | li | VARIANT | — | DR-T12, DR-T22 |
| 酉 Dậu | M | ^旺 | 旺 | 入廟* | 旺 | 旺 | wang | VARIANT | — | DR-T07, DR-T12, DR-T17 |
| 戌 Tuất | M | ^旺 | 旺 | 入廟* | 旺 | 旺 | wang | VARIANT | — | DR-T07, DR-T12, DR-T17 |
| 亥 Hợi | M | ^庙 | ~廟/落陷 | 入廟* | 廟 | 廟 | miao | AGREE | — | DR-T07, DR-T12, DR-T16 |

## tham_lang (貪狼)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | H | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H07, DR-T05 |
| 丑 Sửu | M | 庙 | 利益 | 入廟* | 廟 | ~廟 | miao | VARIANT | — | DR-T08, DR-T15, DR-T16, DR-T22 |
| 寅 Dần | Đ | 平和 | 平和 | 和平+閑 | — | — | ping | VARIANT | — | DR-T06, DR-T22 |
| 卯 Mão | H | 利益 | 得地 | 利益 | — | — | li | INSUFF | TB~W1C | DR-H08, DR-T05, DR-T15 |
| 辰 Thìn | V | 庙 | 廟 | 入廟+閑* | 廟 | 廟 | miao | POL-ONLY | — | DR-T08, DR-T06 |
| 巳 Tị | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |
| 午 Ngọ | H | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H09, DR-T05 |
| 未 Mùi | M | 庙 | 廟 | 入廟* | 廟 | 廟 | miao | AGREE | — | DR-T08 |
| 申 Thân | Đ | 平和 | 平和 | 和平 | — | — | ping | VARIANT | — | DR-T22 |
| 酉 Dậu | H | 利益 | 利益 | 利益 | — | — | li | VARIANT | — | DR-T05, DR-T22 |
| 戌 Tuất | V | 庙 | 廟 | 入廟* | 廟 | 廟 | miao | POL-ONLY | — | DR-T08 |
| 亥 Hợi | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |

## cu_mon (巨門)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 丑 Sửu | H | 不得地 | 不得地 | 不得地 | — | 旺 | bu | INSUFF | TB~W1V | DR-H10, DR-T16 |
| 寅 Dần | V | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 卯 Mão | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 辰 Thìn | H | 落陷 | 平和 | 和平 | 陷 | 平 | xian | VARIANT | — | DR-T04, DR-T15, DR-T17, DR-T22 |
| 巳 Tị | H | 旺 | — | 旺宮 | 旺 | 平 | wang | HARD | TB~WQC, TB~J2, TB~IZ3 | DR-H11 |
| 午 Ngọ | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 未 Mùi | H | 不得地 | 平和 | 不得地 | — | 平 | bu | VARIANT | — | DR-T15, DR-T22 |
| 申 Thân | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 酉 Dậu | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 戌 Tuất | H | 落陷 | 平和 | 和平 | 陷 | 平 | xian | VARIANT | — | DR-T04, DR-T15, DR-T17, DR-T22 |
| 亥 Hợi | Đ | 旺 | 旺 | 旺宮 | 旺 | 旺 | wang | POL-ONLY | — | — |

## thien_tuong (天相)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 丑 Sửu | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 寅 Dần | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 卯 Mão | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |
| 辰 Thìn | V | 得地 | 平和 | 得地+閑 | 地 | — | de | VARIANT | — | DR-T06, DR-T15, DR-T22 |
| 巳 Tị | Đ | 得地 | 得地 | 得地 | 地 | 地 | de | AGREE | — | — |
| 午 Ngọ | V | 庙 | 得地 | 入廟 | 廟 | — | miao | VARIANT | — | DR-T15 |
| 未 Mùi | Đ | 得地 | 得地 | 得地 | 地 | 地 | de | AGREE | — | — |
| 申 Thân | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 酉 Dậu | H | 落陷 | 落陷 | 陷地 | 陷 | 陷 | xian | AGREE | — | — |
| 戌 Tuất | V | 得地 | 得地 | 得地+閑 | 地 | — | de | POL-ONLY | — | DR-T06 |
| 亥 Hợi | Đ | 得地 | 得地 | 得地 | 地 | 地 | de | AGREE | — | — |

## thien_luong (天梁)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | V | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 丑 Sửu | Đ | 旺 | 旺 | 入廟 | 旺 | ~廟/旺 | wang | VARIANT | — | DR-T16, DR-T17 |
| 寅 Dần | V | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 卯 Mão | V | 庙 | 廟 | 入廟 | 廟 | 地 | miao | VARIANT | — | DR-T16 |
| 辰 Thìn | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 巳 Tị | H | 落陷 | 平和 | —+閑 | 陷 | 陷 | xian | VARIANT | — | DR-T06, DR-T11, DR-T15, DR-T16, DR-T22 |
| 午 Ngọ | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 未 Mùi | Đ | 旺 | 旺 | 入廟 | 旺 | 旺 | wang | VARIANT | — | DR-T17 |
| 申 Thân | V | 落陷 | 落陷 | 陷地* | 陷 | 陷 | xian | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H12, DR-T02 |
| 酉 Dậu | H | 得地 | 得地 | 得地+閑 | 地 | — | de | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3 | DR-H13, DR-T06 |
| 戌 Tuất | M | 庙 | 廟 | 入廟 | 廟 | 地 | miao | VARIANT | — | DR-T16 |
| 亥 Hợi | H | 落陷 | 落陷 | — | 陷 | 陷 | xian | AGREE | — | DR-T11 |

## that_sat (七殺)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | M | 旺 | — | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 丑 Sửu | Đ | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 寅 Dần | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 卯 Mão | H | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H14 |
| 辰 Thìn | H | 庙 | 得地 | 入廟+閑 | 廟 | —(無陷) | miao | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3 | DR-H15, DR-T06, DR-T15 |
| 巳 Tị | V | 平和 | 平和 | 和平 | 平 | 平 | ping | VARIANT | — | DR-T22 |
| 午 Ngọ | M | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 未 Mùi | Đ | 庙 | — | 入廟 | 廟 | 廟 | miao | POL-ONLY | — | — |
| 申 Thân | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 酉 Dậu | H | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H16 |
| 戌 Tuất | H | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | HARD | TB~WQC, TB~W1C, TB~J2, TB~IZ3, TB~W1V | DR-H17 |
| 亥 Hợi | V | 平和 | 平和 | 和平+閑 | 平 | 平 | ping | VARIANT | — | DR-T06, DR-T22 |

## pha_quan (破軍)

| Branch | TB | WQC | W1C | J2 | IZ3 | W1V | iztro (dep.) | Class | Hard pairs | Disputes |
|---|---|---|---|---|---|---|---|---|---|---|
| 子 Tí | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 丑 Sửu | V | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | — |
| 寅 Dần | H | 得地 | 得地 | 得地 | — | 陷 | de | HARD | TB~WQC, TB~W1C, TB~J2, WQC~W1V, W1C~W1V, J2~W1V | DR-H18, DR-T16 |
| 卯 Mão | H | 落陷 | 落陷 | 陷地 | 陷 | — | xian | AGREE | — | — |
| 辰 Thìn | Đ | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 巳 Tị | H | 平和 | 平和 | —+閑 | — | — | ping | VARIANT | — | DR-T06, DR-T11, DR-T22 |
| 午 Ngọ | M | 庙 | 廟 | 入廟 | 廟 | 廟 | miao | AGREE | — | — |
| 未 Mùi | V | 旺 | ~廟/旺 | 旺地 | 旺 | 旺 | wang | AGREE | — | DR-T16 |
| 申 Thân | H | 得地 | — | 得地+閑 | — | 陷 | de | HARD | TB~WQC, TB~J2, WQC~W1V, J2~W1V | DR-H19, DR-T06 |
| 酉 Dậu | H | 落陷 | 落陷 | 陷地 | 陷 | — | xian | AGREE | — | — |
| 戌 Tuất | Đ | 旺 | 旺 | 旺地 | 旺 | 旺 | wang | POL-ONLY | — | — |
| 亥 Hợi | H | 平和 | 平和 | — | — | — | ping | VARIANT | — | DR-T11, DR-T22 |

