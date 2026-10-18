# Source Review entry standard — reassessment

Read-only assessment of the ten-criterion entry standard as it is written (Batch 36 `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L13–22; Batch 33 `knowledge-first-batch-33/SOURCE_REVIEW_PREFLIGHT.md` L15–26; origin Batch 17 `source-review-preparation.json` L26–78) and as wave 2 applied it (`knowledge-wave-2/SOURCE_REVIEW_READINESS.md` §1, §4). Nothing here changes the standard. Proposals go to the human owner (HW3-C-08). Phase 2 (Checkpoint 3) results are in §6.

## 1. Is the standard applied consistently?

| # | Finding | Evidence | Effect |
|---|---|---|---|
| F1 | **No canonical definition.** The criteria live only as per-scope tables. Batch 17 used a different order and two different criteria ("conflicts outside scope", "no unsupported generalization"); Batches 33/36 renamed and reordered them. | SOURCE_REVIEW_READINESS §1 | Criterion numbers cannot be compared across batches without a mapping. |
| F2 | **Two vocabularies.** Batches 33/36 use descriptive result labels (EXACT_RETAINED_PIN_AVAILABLE, RETAINED_CONTEXT_AVAILABLE, PARTIAL, INCOMPLETE, NOT_SATISFIED, NOT_APPROVED_FOR_NEW_SCOPE, BOUNDED_RESEARCH_PROVENANCE). Wave 2 collapsed these into MET/PARTLY/NOT_MET/N_A. In Batch 36 only criteria 9–10 are ever NOT_SATISFIED; 3, 5, 6 are INCOMPLETE. | Batch 36 label counts: INCOMPLETE 15, NOT_SATISFIED 10, PARTIAL 5 | The mapping INCOMPLETE → PARTLY is a wave-2 choice, not part of the standard. |
| F3 | **PARTLY and NOT_MET overlap in wave 2's convention.** PARTLY = "evidence present but needs an acceptance judgment"; NOT_MET includes "every case that needs a human, expert, independent-author or formal decision that has not happened". Both describe a pending decision. | SOURCE_REVIEW_READINESS §1 "Scoring convention" | Criterion 1 (needs a formal acceptability judgment) is scored PARTLY everywhere, while criterion 7 (needs a formal decision) is NOT_MET everywhere. Same kind of gap, two scores. |
| F4 | **Criteria 1 and 7 overlap.** Both require formal acceptance of the source/profile for the wording. | Batch 36 L13 "Formal acceptability judgment…", L19 "Actual future review decision…" | One missing decision is counted twice. |
| F5 | **Criterion 10 re-counts 3–6.** The ambiguities listed under 10 are the ones already scored under 3, 4, 5 and 6. | e.g. combo_11 §4.1 rows 3, 6, 10 | Tallies are not independent; summing them overstates differences between candidates. |
| F6 | **Silence in the source is scored three ways under criterion 6.** combo_61 "none stated" = PARTLY; combo_55 "no source exclusion" = PARTLY; combo_41 "no exclusion is stated" = NOT_MET; đại hạn = N_A. | READINESS §4.5, §4.7, §4.11 | Batch 33 L18 says "an excerpt boundary is not proof that qualifications are absent", which supports NOT_MET. |
| F7 | **Ming AI-only evidence is scored PARTLY even when it is decisive.** 庚 武同相 is a Ming-only AI reading, and wave 2 itself says only human verification can decide it, yet criterion 1 is PARTLY. | READINESS §4.9 | A reading that cannot stand without human paleography is missing evidence, not pending ratification. |
| F8 | **Criterion 2 MET is more generous than Batch 36.** Batch 36 never calls criterion 2 satisfied ("Complete retention does not itself settle governing scope"); Batch 33 does ("No missing retained palace lines"). Wave 2 gives MET to combo_07/11/54. | Batch 36 L14; Batch 33 L18 | Ambiguous at source. Kept as MET where a pinned-digital scope has one governing passage and no rival passage. |
| F9 | **"Independent" in criterion 9 is undefined.** Batch 33 reads it as independent of the implementation ("independently check source geometry after semantics are settled"); it could also mean independent of the researcher. | Batch 33 L25 | The examples in this packet are derived from the source rule without any engine run, but the same AI wrote the research. They cannot satisfy criterion 9 under the stricter reading. |
| F10 | **The standard was built for palace-interpretation claims.** For a calculation rule (đại hạn anchor) "endpoints" means the anchor relation, "modifiers" holds missing parameters (start age, step), and "exclusions" holds scope limits (童限 handover). Wave 2 scored start age under 5 and exclusions as N_A. | READINESS §4.11 | Workable, but the mapping must be stated each time. |

## 2. Ambiguous criteria

- **1** mixes a factual part (is the witness identified and pinned?) with a decision (is it acceptable for this wording?). Only the factual part can be researched.
- **2** — whether "full governing text" requires that no rival passage exists (F8, combo_48).
- **6** — whether silence counts (F6).
- **9** — the meaning of "independent" (F9).
- **10** — whether it is a separate test or a summary of 3–6 (F5).

## 3. Rule used for the Wave 3 rescoring (W3-C strict, S1–S6)

This is a stricter reading of the same ten criteria, chosen to remove F3, F6 and F7. It is a proposal (HW3-C-08), not an amendment.

- **S1 MET** — the evidence the criterion asks for exists and no further act is needed.
- **S2 PARTLY** — all source evidence exists and only a ratifying act remains, with **no recorded rival reading**.
- **S3 NOT_MET** — evidence is missing; or the decisive evidence is a Ming AI-only reading; or a rival reading is recorded; or the criterion needs a positive statement and the source is silent.
- **S4 N_A** — the criterion has no object for this scope's predicate.
- **S5** — no score is raised because another AI agrees, because the same witness is re-read, or because another agent concurs. A raise needs new non-AI evidence or a demonstrable logical equivalence, and is flagged.
- **S6** — criteria 7 and 9 stay NOT_MET until the decision or the independent design exists.

Wave-2 scores are kept beside the W3-C scores in [SOURCE_REVIEW_CANDIDATES.md](SOURCE_REVIEW_CANDIDATES.md). Criterion 1 for a Qing-scoped claim stays PARTLY (pin exists, acceptance pending, no rival identity); it becomes NOT_MET only where the scope's decisive reading is Ming-only AI.

## 4. Results in one line each (Phase 1, superseded by §6)

- Lowered under S3 in Phase 1: 12 candidates (combo_05, 07, 11, 38, 41, 48, 54, 55, 57, 61, 庚, and đại hạn on criterion 6). Unchanged: 壬, B4D03, B4D08, B10D18. (Phase 1 text said 11; corrected.)
- One raise under S5: đại hạn criterion 3 (陰陽 basis cannot change the output, TEMPORAL_PROFILES §2.5). The same candidate loses criterion 6 (N_A → NOT_MET) because the 童限 handover is a real scope exclusion. **Reverted in Phase 2** (§6).
- Eligible: 0 of 16, unchanged. Overall state: **BLOCKED**.

## 5. Proposals to the standard's owner

1. Write one canonical criteria file with a fixed order, the Batch 36 labels and an explicit result vocabulary.
2. Split criterion 1 into 1a (identity evidence, researchable) and 1b (acceptance), and fold 1b into criterion 7 to stop double counting.
3. Report criterion 10 as the list of open predicate-affecting items (with owner: human paleography, policy, new source), not as an extra tally point.
4. State that silence in the governing text does not satisfy criterion 6.
5. Define "independent" in criterion 9 as independent of both the implementation and the researcher who prepared the pack.
6. Add a short mapping note for calculation-rule scopes (F10).

## 6. Phase 2 (Checkpoint 3): rule applied evenly

The independent critic found the rule unevenly applied (MAJOR 1–2). Corrections:

- **Criterion 2 is never MET.** Every MET was lowered to PARTLY because each governing passage has a witness variant or a rival passage (combo_07, 11, 54; NC-01/02/03). This matches Batch 36, which never scores criterion 2 satisfied.
- **Decisive Ming AI-only evidence → NOT_MET on criterion 2** where the passage is identified or completed only by a W1 AI reading or has a rival Qing reading: combo_05, combo_38 (見前批注 filled only by W1), 庚. Rival governing passages: B4D03 (W2 L341), B4D08 (辰戌 廟 vs 利益).
- **Đại hạn criterion 3 reverted** to NOT_MET (critic MAJOR 1, accepted): the year boundary still decides the 陰陽 of the year.
- **One raise with attributable evidence, reverted at Checkpoint 4:** combo_57 criterion 3 (NOT_MET → PARTLY → NOT_MET). Agent B cites the Qing placement rule WS2 l.86–90, which defines 天空 as the hour star paired with 地劫; the in-scope rival reading is gone (Thiên Không by year is a T1/iztro profile). This was source evidence, not agreement, but the quoted WS2 l.88 reads 逆向 (逆回 is the W1 AI reading), and the printed example (命 亥, 劫 子, 空 亥) is an in-scope conflict on the 空 operand, so S3 gives NOT_MET.
- **Rejected, with evidence:** combo_38 criterion 4 stays PARTLY. The Qing line itself names both branches (IZ3 L337 / WS3 L397 日月同未命安丑), so the opposite-palace endpoint for the Qing scope does not rest on W1.
- **Ranking rule refined:** share of NOT_MET among applicable criteria other than 7 and 9, so N_A does not count as strength (critic MINOR 9 asked that the shortlist follow the stated rule).

Result: 0 of 16 eligible; no MET anywhere; tallies in SOURCE_REVIEW_CANDIDATES.md. No final score is higher than its wave-2 score on any criterion except N_A → NOT_MET changes (đại hạn criterion 6), which are lowerings. combo_57 criterion 3 ends at NOT_MET (Checkpoint 4).
