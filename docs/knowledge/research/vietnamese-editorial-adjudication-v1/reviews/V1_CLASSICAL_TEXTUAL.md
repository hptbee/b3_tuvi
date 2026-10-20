# V1 — classical textual accuracy (independent review)

| Item | Value |
| --- | --- |
| Reviewer | V1 |
| Model | `claude-opus-5-5`, effort high (requested and configured; the effort actually used is UNKNOWN). The model id is self-reported from the system prompt. |
| Scope | A2, A3, A6 and A7, and the escalation rulings that turn on textual readings. Ruling on ESC-A8-01. |
| Mode | Read-only, no git |

The Lead wrote this summary of the reviewer's final report. Every finding went back to the owning worker, and the follow-up review re-checked them.

**Result: BLOCKER 0, MAJOR 4, MINOR 8.**

## MAJOR (all fixed)

| Id | Finding | Fix |
| --- | --- | --- |
| V1-01 | ESC-A1-03(b), Khôi Việt for Canh, was inverted. The engine's Sửu/Mùi is the 全書 reading: Qing ws2-1963110.txt:9, the Ming frame 75 L (AI) at w1_frames_75_76R_B.txt:32, and iztro. T1 is the outlier, and a glyph check of the 2014 T1 PDF confirms it prints Dần. | E1 rewrote the ruling as engine = 全書, T1 differs, MULTIPLE_VALID_PROFILES, no change. A1 reclassified the item. |
| V1-02 | TXV-25: a glyph-code check of the pinned T1 PDF shows the Hợi/Mão/Mùi Hỏa cell printed as Dần, so the text-layer-error hypothesis is excluded for that file. | A7: TEXTUALLY_SUPPORTED for the 2014 file, INSUFFICIENT_EVIDENCE for other printings, routed to READER_VN. The VN editorial choice (Dậu, the 全書 reading and the engine) is unchanged. |
| V1-03 | TXV-12a: the W2 L367 "stem-pair parallel" actually reads 丙戊寅, and WS2 L958 is the same. | A7 records it as printed, treats it as ambiguous support, and sets confidence LOW. |
| V1-04 | A6 called Vietnamese usage "general knowledge, not re-verified", but T1 transmits both layers (L2455/L2460-2461, L2860/L2865, L3277). | A6 cites the T1 locators. The 卷三 layer is no longer presented as a mere variant, and it stays non-gating. |

## MINOR (all fixed)

- **V1-05:** ESC-A1-01 now cites the non-AI Qing witness WS2 L185-189 and corrects the table to 7 entries, not 8.
- **V1-06:** E-A5-03 now states that K:67 is a transcriber note.
- **V1-07:** A8's README now distinguishes what is firm from the committed span from what is not.
- **V1-08:** A6's section naming is corrected; the 女命 poem closes at L637.
- **V1-09:** TXV-03 cites T1 L4315 and L7318, with confidence split between placement and binding.
- **V1-10:** E-A9-01 cites WS3 L96 as the Qing witness and IZ3 as a dependent copy.
- **V1-11:** A6 no longer calls the two 卷一 statements "independent".
- **V1-12:** A3 notes that （無）（陷） is printed as two separate brackets.

## Ruling on ESC-A8-01 (combo_15 grade)

The runtime grade rule (`formulaV1.mjs:378-387`) is **not a transcription of 卷一 L663**.

- **From the committed 6-code-point span alone:** L663 names a 三方 zone, a 科 operand and a 祿 operand. The rule instead targets the Mệnh palace and omits 化科.
- **From the stored, out-of-repo line:** it covers 子 and 午 and places the host in 身命. It names no 權, no 祿存 and no sát clause.

**Ruling:** treat the rule as a B3 engineering predicate whose 108s source is uncaptured.
- Product text must never cite L663 for it.
- Which reading the product follows is UNRESOLVED_CONFLICT, and the decision belongs to the owner.
- There is no runtime change in this PR (SEPARATE_PR_REQUIRED). The current behaviour is pinned by a characterization test.

## Independently reproduced

- A2's 辛權 = 天梁 glyph equality in the 2014 T1 PDF.
- A3's WQC/runtime overlap (21/50/18/3/32) and the three T1 nhàn-cung glosses.
- A6's G1, G2, G3 and G6 hashes and counts.
- A7's TXV-03, 09, 11, 12 and 25 loci.

**Residual uncertainty:**
- Every Ming reading is single-pass AI.
- T1 was checked only in the 2014 file, by machine glyph check, not by a human reading.
- Whether 三方 includes 對宮 is open.
