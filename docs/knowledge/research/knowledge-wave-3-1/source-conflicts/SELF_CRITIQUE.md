# Self-critique (Wave 3.1, Agent B)

An adversarial pass over this packet. Each weakness says whether it was fixed or how it limits the result.

## Weaknesses that limit the findings

1. **AI re-reads are not independence.** The image re-reads of frames 56 L, 72 R, 55 R, 76 L, 77 R, 89 R and 冊2 44 R are by the same model family as the Wave-2 W1 transcriptions. Agreement between them is not corroboration. The packet says so in every topic. No status was raised because of a re-read.

2. **The new transcription (frames 75 R/L, 76 R) is a single pass.** It was made with knowledge of WS2 and of the runtime values. That breaks the blind protocol of `dl/TRANSCRIBE_TASK.md`, and expectation bias is possible. The bias would favour exactly the values that now "agree" with the runtime: 丙丁 猪鷄 and 辛 馬虎. Mitigations:
   - the 鷄 and 馬虎 glyphs were read at 3000 px in an isolated crop;
   - the transcription keeps the Ming wordings that differ from WS2 elsewhere (生月; 多不利).

   It still needs HW31-B-01/02 before any reliance.

3. **The page check in T01 went through an AI summariser.** WebFetch returns a model's rendering of the page, so the quoted sentences may be paraphrased. The retained Sprint 9C span (a hashed passage) is the authoritative text. The page fetch is used only for two points: the garble is present on the page, and the page operationalises 見 as 同宮. If the procedure sentence was paraphrased, T01's separation of meaning and defect still stands, because the structural result does not depend on the page.

4. **The T07 pair count is coarse.** Grouped entries such as 「天同廉貞丁庚」 were expanded as every star × every stem. This inflates the number of pairs and deflates the 化忌 share. The true share of intended pairs is therefore likely higher than 39/95, so the direction of the argument is not affected. Two further limits:
   - The baseline 5.7% (8 major 化忌 pairs out of 140 major-star × stem pairs) treats the lists as random draws. It is an illustration, not a test.
   - The argument rests on the clean 戌 list. That list is a single locus, though both editions have it.

5. **T07 does not decide HW-01.** It shows that the Ming print is inconsistent. It does not show which part is the error. A compiler of 卷五 working from a different table than the engraver of 卷三 would produce the same pattern. The disposition stays UNRESOLVED.

6. **The T06 deduction depends on which tables count.** "Never 陷 at Sửu/Mùi" holds for W1V, W1C, WQC, WS3, W2, T1 and V1 as recorded in the wave-2 matrix. W1C is blank for 七殺 未; that blank does not create a 陷. A table outside this set could differ.

7. **T10's 魁/鉞 order argument is a convention inference.** The verse does not say which star of a pair is 魁. The claim that Ming 馬虎 = runtime 辛 Khôi Ngọ assumes the order convention of the other four pairs.

8. **The B10D18 link (T09) compares unlike layers.** 反背 is a luminary-specific notion that also involves day/night and the crescent (WS1:306 rider). Equal branch sets do not show that 反背 and 陷 mean the same. The packet records the link as a list-layer observation, not as a grade.

9. **Scratch scripts are outside the repository.** `reach.mjs` and `xiong.mjs` live in the session scratchpad, as Wave 3's critic sweep did. Every number they produce is restated in CONFLICT_DOSSIER, and the derivations can be redone from the placement model in `knowledge-wave-3/formation/counts.mjs`. No `validate*.mjs` or `*.test.mjs` was added, by contract.

## Checks performed

- The JSON parses. All files are UTF-8 with LF line endings.
- Every W1 locator cited was checked against the transcription file. Corrections made during the pass: J:177–181, J:132 and E:100 frame 56 L.
- The formulaV1 line references were checked: 10, 686–716, 1020–1054 and 1029.
- No file outside `source-conflicts/` was written. Images and scripts went to the scratchpad, apart from the one frame fetch (frame 75), which went to `dl/img` through the shared `get.sh`.
- No git command was run.

## What this pass deliberately did not do

- **It chose no Tứ Hóa table, brightness table or profile.**
- **It proposed no replacement predicate for combo_30 or combo_48.**
- **It did not raise any Source Review criterion.**
- **It did not re-adjudicate what Wave 3 settled.** combo_41, combo_49, combo_53 and 天空 are marked CONFIRMATION.

## CP2 fix round (critic findings, 2026-10-19)

All twelve findings were accepted; none was rejected. The critic found no BLOCKER and independently confirmed the algebra and the 75 L 魁鉞 reading.

| # | Finding | Action |
| --- | --- | --- |
| MAJOR 1 | HW3-A-12 declared answered on an AI-summarised fetch | Withdrawn. HW3-A-12 stays OPEN everywhere (dossier T01, HW31-B-04, README, CX-B31-01). The page is "AI-indicated"; the structural result rests only on the retained span. |
| MAJOR 2 | CX-B31-05 duplicated W3 C-A1 | Deleted. Its regression values are folded into CX-B31-01/02 as refinements of C-A1. |
| MAJOR 3 | 76 R column numbering | 76 R renumbered to 10 columns: cols 3–4 are full-size prose, not a 〔 〕 note, and the 羊陀 verse is col 10. The 75 R ink block is now col 6, so 75 R also has 10 columns. Locators were updated in HW31-B-02 and the JSON. |
| MINOR 4 | 75 R ink block and wording differences hidden | The ink block is recorded where WS2 L38's fourth hemistich would stand: the Ming verse has no visible 文曲 direction line. All wording differences are listed (此定/此是; 從宮/從戌宮; 如人生子時; 多/俱). |
| MINOR 5 | T07 statistics one-sided | Added 35/95 under the Ming table. "Built from" is now "enriched in". Four of the five 天同+庚 loci are marked weak; the argument rests on the clean 戌 list. |
| MINOR 6 | combo_58 overlap | Qualified as "Mệnh anchor only" (combo_48 also anchors Quan Lộc; combo_58 is Mệnh-only). |
| MINOR 7 | Defect class undefined | Defined in JSON `meta.causeDefinitions`, with subtype SOURCE_FAITHFUL. The name is kept because the Lead's brief prescribes it. |
| MINOR 8 | NEW overstated | T01 relabelled as mainly a confirmation of W3 §8. T10's 丙丁 result is labelled a confirmation of the W3 inference; only the Ming verse witness is new. |
| MINOR 9 | ENGINEERING_READY scope inconsistent | One scope for T01 and T02: flag, regression, and limitation/sourceRef text. |
| NIT 10 | Knob scopes | Knobs 4 and 6 are recorded as MIXED, knobs 1, 2, 3 and 5 as QING_WS2_ONLY. |
| NIT 11 | Missing grades | V1 bình thường and H1 đắc added in T06; none is 陷. |
| NIT 12 | Glyph forms | C:75 now reads 沖; WS1:436 is quoted in its printed simplified form (单). |

**Residual limits.** The critic did not complete four checks:

- the duplicate check against PR #85/#86/#88;
- the live jollen page;
- the ruleEngine `giap` semantics;
- B10D18 cells beyond f89 R.

Two are now covered:

- **ruleEngine `giap` semantics.** The structural impossibility of combo_48 does not depend on them: no `anchor_flanks` semantics can place Liêm beside Tướng.
- **B10D18 cells.** An extra re-read of f88 L checked 太陰寅 (落陷) and 破軍寅 (得地).

The PR #85/#86/#88 check was not repeated. CX-B31-01 … 04 touch only C-A1, CP-B3 and the Tứ Hóa provenance, none of which PR #86 FORMATION_REMEDIATION covers (Wave 3 C-A1 already lists what PR #86 handled).

## CP3 correction (Lead, 2026-10-19)

My CP2 AGREE on Agent A's "七殺/武曲 陷地 verses are inert under 全書 grades" was premature. It ignored the W2 閑宮 list (W2:56-60; W2:229 落陷入閑宮) and the generic 陷 senses for 七殺 (W2:349, WS1:342, IZ3:99, the WS3:515 note), all listed in wave-2 BRIGHTNESS_SOURCE_MATRIX.md:270/:691.

- The position is now QUALIFY.
- T06 made the same "no 陷 branch in the 全書" assumption. I re-checked it with 閑宮 treated as a weak grade, and it still holds: 七殺 is 閑 only at 辰亥, and 廉貞 is not in the list.
- T06 now states this explicitly and records that the generic 陷 senses name no 丑/未 branch as far as read.
- No other topic relies on "no 陷 branch": T09 makes no such claim, and T01/T02 are placement-only.
