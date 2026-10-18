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
