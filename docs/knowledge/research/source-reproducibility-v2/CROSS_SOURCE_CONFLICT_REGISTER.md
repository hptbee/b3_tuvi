# Cross-source conflict register (Lead)

No position overwrites another. When the evidence cannot resolve an item, it stays open.

## Conflicts between tracks

| # | Topic | Tracks | Finding | State |
| --- | --- | --- | --- | --- |
| X1 | 叠/迭: script pair, or a textual difference? | D vs E | D treated the pair as script and E as textual. **Lead ruling:** it is a `DISPUTED_PAIR`, because 迭 and 叠 are different words. Both tracks now record it that way, and WS3:546 is marked HUMAN_REVIEW_REQUIRED. | **OPEN_HUMAN** (HV-05) |
| X2 | Does T1 L2311 place the verse at Tỵ/Hợi? | F vs B | F's "coincides with (d)" is now qualified. The verse line L2311 reads Tý; only the glosses (L2312, L2318) read Tỵ. This is B's row-5 anomaly. | **RESOLVED_AS_RECORDED**; the T1-internal anomaly itself stays open (HV-01) |
| X3 | Status of the WS2:80/82 and WS1:843 dependencies (SR-C-03 / SR-C-08) | F vs D | F was written before D's results. It now records that these rows rest on pinned, sha1-checked revisions that are **not committed in the repo**. | **RESOLVED_AS_RECORDED** |
| X4 | Reference axis | E vs B/C/D | E measures against repository copies; B, C and D measure against the source copy. The matrix now records `referenceAxis` for every row. | **RESOLVED_AS_RECORDED** |
| X5 | Input hashes taken from CRLF working-tree files | A, D, F | The hashes are now taken over LF-normalised content, which equals the committed blob. | **RESOLVED** |

## Research conflicts (Agent F; all OPEN)

| ID | Topic | Unit of analysis | State |
| --- | --- | --- | --- |
| CR-01 | **R10**: whole entry vs individual attribute (TD-08, TD-09, TA-07, TA-08) | Each position holds within its own unit. The TA-07 locator W2:74 does not support its attribute, and no repo text says 太陰 = moon outright. | **OPEN**: ready for human adjudication (HWF-01–03) |
| CR-02 | 陷 vs 閑宮 (W2:56–60) | W2 never grades the 閑宮 list as 陷, and three cells in it are strong. The Ming chart (AI) puts 7 of 15 cells at 平和. Ming G:104 (AI) puts 武曲閑宮 at 巳亥, against the list's 申. The evidence supports "not strong"; it does not establish 閑 = 陷. T1:2310 glosses nhàn = hãm, but T1 is a different profile. | **OPEN** (HWF-04–06) |
| CR-03 | V1 locator errors SC-04 and SC-05 | Both confirmed. SC-04 misses 2 places; SC-05 misses 6. | **OPEN** (HWF-07–08) |
| CR-04 | SR-C-03 / SR-C-08 dependencies | Their Qing governing rows can be re-fetched from pinned revisions but are not in the repo. | **OPEN** (HWF-09: whether bounded excerpts may be kept) |
| CR-05 | Brightness and Tứ Hóa disputes (B4D03, B4D08, B10D18, 庚) | The 全書 sides survive in the repo; the T1 sides do not. The Qing 庚 戌 list is at IZ3:237. | **OPEN** |
| CR-06 | Dependencies on the rows re-checked in parallel | All passed: T1 rows 5–7 and 53–54, WS1:590 and the revision bindings. | No change to the CR-02 to CR-04 conclusions |

## Wave 3.1 R10

R10 stays **open**. This wave adds evidence for each position at its own unit. It does not settle which unit governs; that is a rule decision.
