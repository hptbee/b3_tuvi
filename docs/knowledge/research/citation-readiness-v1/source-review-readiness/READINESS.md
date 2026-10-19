# Source Review readiness (Agent C3, citation-readiness-v1)

This file follows [CONTRACT.md](../CONTRACT.md). The machine-readable matrix is [READINESS.json](READINESS.json). Every number below can be re-derived with `counts.mjs`.

**Result.** 0 of 19 candidates are eligible for formal Source Review.

- No score and no gate state changed.
- No recorded human process exists for any gate.
- `RELEASE_AUTHORIZED` is NO for every candidate, and `ENGINEERING_READY` is false for every candidate.
- Committed text has not been treated as eligibility.
- Nothing here is SOURCE_VERIFIED, and no AI review is human review.

## Standard

The standard is the ten criteria in `knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` L13–22, scored under the W3-C strict rules S1–S6. The recorded gate results come from the frozen Wave 3 `finalScores`. They equal the v3 `currentScores` and, for the five Wave 3.1 dossiers, the `wave31Score` values; `counts.mjs` checks all three.

I found no separate release-policy file for Source Review in `docs/`. The batch-36 preflight is the operative contract. Wave-2 `SOURCE_REVIEW_READINESS.md` §1 records the same conclusion.

## Recorded gates

Key: M = MET, P = PARTLY, N = NOT_MET, – = N_A. "Qing lines" is the number of Qing governing lines committed out of those listed by v3; the committed flag is re-derived from the `EXCERPT_INDEX.json` ranges. "Proposals" counts researcher-written example proposals. None of them is a criterion-9 design.

| id | pack | c1 … c10 | rank share | Qing lines | proposals |
| --- | --- | --- | --- | --- | --- |
| combo_11 | SR-C-04 | P P N P N N N P N N | 0.5 | 0/1 | 6 |
| combo_38 | — | P N N P N N N P N N | 0.625 | 0/1 | 0 |
| combo_05 | — | N N N P N N N P N N | 0.75 | 0/1 | 0 |
| combo_54 | SR-C-05 | P P N P N N N P N N | 0.5 | 0/1 | 6 |
| combo_41 | SR-C-08 | P P N P P N N P N N | 0.375 | 1/2 | 6 |
| combo_48 | — | P N N N N N N P N N | 0.75 | 1/2 | 0 |
| combo_07 | SR-C-07 | P P P N P N N P N N | 0.375 | 0/3 | 9 |
| combo_55 | — | P P N N N N N P N N | 0.625 | 0/2 | 0 |
| combo_57 | SR-C-06 | P P N P P N N P N N | 0.375 | 2/4 | 10 |
| combo_61 | — | P P N – N N N P N N | 0.571 | 0/2 | 0 |
| tuhoa_nham | SR-C-03 | P P P – – – N P N P | 0 | 2/2 | 5 |
| tuhoa_canh | — | N N P – – – N P N N | 0.6 | 1/1 | 0 |
| B4D03 | — | P N P – N – N P N N | 0.5 | 1/1 | 0 |
| B4D08 | — | P N P – N – N P N N | 0.5 | 0/0 | 0 |
| B10D18 | — | P N P – N – N P N N | 0.5 | 0/0 | 0 |
| dai_han_anchor | SR-C-01 | P P N P N N N P N N | 0.5 | 1/1 | 10 |
| NC-01 | SR-C-02 | P P P P N N N P N N | 0.375 | 1/1 | 7 |
| NC-02 | — | P P N P N N N P N N | 0.5 | 0/0 | 0 |
| NC-03 | — | P P N P N N N P N N | 0.5 | 0/0 | 0 |

**Totals.**

- There are 190 gates: 177 are unmet (PARTLY or NOT_MET), 13 are N_A, and 0 are MET.
- c7 is NOT_MET for 19 candidates, c9 is NOT_MET for 19, and c8 is PARTLY for 19.
- Qing governing lines: 10 of 25 are committed, and the re-derivation agrees with v3 on all 25.
- There are 59 example proposals across 8 candidates. For the five shortlisted candidates the count uses Wave 3.1, which replaces Wave 3; for SR-C-01, SR-C-04 and SR-C-05 it uses the Wave 3 packs. None of the 59 is a criterion-9 design.

Each unmet gate in the JSON carries `work` (the exact act needed) and `who` (a v3 role). It also carries `states`, drawn only from the contract vocabulary.

## The three focus gates

### c7: profile and panel decision (19 of 19 NOT_MET)

Every candidate needs a PANEL decision for its exact scope: named profile, subject, wording and accepted conditions. For several candidates an OWNER policy has to come first:

| Candidates | OWNER decision needed first |
| --- | --- |
| tuhoa_nham, tuhoa_canh | HW-10: the Tứ Hóa profile |
| B4D03, B4D08, B10D18, combo_07 | HW-02: the brightness profile |
| dai_han_anchor | HW3-C-03 (the reading) and HW3-C-10 (the year boundary) |
| NC-02 | The leap-month rule |
| combo_38, combo_61 | TC-51: day/night hours |
| combo_48 | Which of the two formations the title binds to |
| combo_41 | Whether the schools.json:75 variant is in scope |

Immutable binding to the runtime needs separate engineering authorization. In particular, `tuHoaMap.json` has no profile selector.

### c9: independent human-designed cases (19 of 19 NOT_MET)

Each candidate needs a DESIGNER: a human who did not write the research packets, working from the source text and the accepted operands. The designer writes reachable positive, negative and boundary inputs after c3 is accepted.

Eleven candidates have no proposals at all. Where proposals exist, they show what is still missing:

- **combo_41.** No unconditional positive can exist until the 吉 roster is defined.
- **combo_48.** Under the literal reading the positive may be unreachable (HW3-A-05).
- **combo_57.** S1 and B1 are unreachable under one 空 operand only.
- **tuhoa_nham.** B1 is the only discriminating design.
- **NC-01.** The age boundary is undetermined.

### c8: source and image rights (19 of 19 PARTLY)

c8 stays PARTLY for every candidate. C2 has since AI-observed all three sets of terms (`rights-readiness/RIGHTS_MATRIX.json`, 2026-10-19), so each is EVIDENCE_AVAILABLE. None has been recorded by the owner (v3 OD-5).

- **NAJ 子060-0001 secondary-use terms: EVIDENCE_AVAILABLE** (EV-NAJ-SECONDARY-USE, entry NAJ-IMAGES). They are AI-observed, not owner-recorded, and no NAJ image is copied.
- **Wikisource: EVIDENCE_AVAILABLE** (EV-WS1-RENDER, EV-WS2-RENDER, EV-WS3-RENDER). The rendered revisions carry a site-wide CC BY-SA 4.0 footer and no public-domain template. Revisions 1963110 (2020) and 2268626 (2023) predate the June 2023 Terms and may fall under 3.0.
  - When v3 was written, its statement that "Wikisource CC BY-SA is already known" was unsupported. `qing-excerpts/LICENSE_AND_ATTRIBUTION.md` facts 2–3 record that the footers had not been viewed.
  - C2 has observed them since.
- **iztro: EVIDENCE_AVAILABLE** (EV-IZTRO-LICENSE: MIT LICENSE at pin 2f00e2ab). `sources.json` L248 and L267 record the MIT notice and that the footer separately says all rights are reserved. That conflict is unresolved, and it affects the IZ3, W2 and IZQA copies.
- **Uncommitted Qing governing lines: 15.** Committing them would need a new OWNER decision. OD-4 covers other rows, and HWF-09 covered only the trimmed set.

No legal conclusion is made here.

## Groupings

1. **Closest to reviewable** (closeness is not eligibility):
   - **tuhoa_nham.** Only c7 and c9 are NOT_MET. Both governing lines are committed. It needs one Ming cell (HW-01) and one owner policy (HW-10).
   - **NC-01.** Its governing lines are committed, and no witness conflicts on the anchors. Besides c7 and c9, its NOT_MET items c5, c6 and c10 all concern ages; they would be excluded if the PANEL scopes ages out.
   - **dai_han_anchor.** It shares the committed range with NC-01 but needs two owner decisions.
   - **combo_57, combo_07, combo_41.** Their rank share is 0.375, but each has a heavier open item: an in-text 空 contradiction (combo_57); the question of one formation or several, plus brightness (combo_07); and no 吉 roster (combo_41).
2. **High-impact unresolved source conflicts:**
   - tuhoa_nham: 天府 vs 左輔. The 化科 palace differs in 91.7% of 壬 inputs.
   - tuhoa_canh: the Ming row vs the Qing rival WS2:80. The formulaV1 天相化忌 assumption depends on it.
   - B4D03 (tables vs the W2:341 verse), B4D08 (internal 辰戌) and B10D18 (得地 vs 不得地).
   - dai_han_anchor: Mệnh ±1 vs runtime Mệnh-first, which affects every chart.
   - NC-02: vs T1 §8.35, which matches the runtime.
   - combo_57: the printed example vs the placement rule.
   - combo_48: the literal flank is structurally impossible.
   - combo_11: an in-family branch-set variant.
   - combo_07: same palace vs opposite palace.
   - combo_05: the name is attested only by AI.
   - combo_38: the cross-reference is filled only by AI.
3. **Blocked mainly by human decisions:** tuhoa_nham, NC-01, dai_han_anchor, NC-02, combo_41, B4D03, B4D08 and combo_07. The text is in the repository or pinned. What remains is owner policy, panel rulings or a single human reading.
4. **Blocked by incomplete evidence:**
   - Ming-AI-only identity or text: combo_05, combo_38, tuhoa_canh.
   - Missing Ming Q&A transcription: B10D18.
   - Possibly unreachable positive: combo_48.
   - Undefined terms: combo_61 (TC-51), NC-03 (TC-50).
   - Operand questions with no Ming commentary: combo_55.
   - Operand questions answered only by AI commentary: combo_11, combo_54, combo_57.
   - No line-level locator: NC-02, NC-03 (and the WQC cells of B4D08 and B10D18).
5. **Blocked by usage permissions.** All 19 candidates are affected through c8, but no candidate is blocked by rights alone. Rights become decisive where the Ming witness carries the decisive reading: tuhoa_canh, combo_05, combo_38, tuhoa_nham, combo_57, combo_07, B4D08 and B10D18. Ten candidates also have uncommitted Qing governing lines.
6. **Proposed next batch: tuhoa_nham and NC-01** (dai_han_anchor is an optional third). This is not a minimality claim: a one-candidate batch would be smaller, and the pair does not minimise unmet gates.
   - **Selection rule:** take the candidates whose every listed Qing governing line is committed (re-derived), with no structural unreachability and a reachable researcher proposal set, in frozen rank-share order. That gives tuhoa_nham (0) and NC-01 (0.375). dai_han_anchor (0.5) comes next under the same rule.
   - **Disclosures:**
     - Unmet gates are 10 for NC-01, 7 for tuhoa_nham, 7 for tuhoa_canh, and 8 each for B4D03, B4D08 and B10D18.
     - tuhoa_nham has a HIGH conflict (the 化科 palace differs in 91.7% of 壬 inputs) and is Ming-decisive (HW-01).
     - tuhoa_nham's c2 act ratifies WS2:76–84, but only 76 and 82 are its listed governing lines. Of lines 77–84, lines 78, 80 and 84 are committed through other ranges, and lines 77, 79, 81 and 83 are not committed.
     - NC-01's c5, c6 and c10 would be excluded only if the PANEL scopes ages out.
   - **What it takes:** one PANEL session, one DESIGNER, one READER_MING item (HW-01), one READER_QING gloss (府 = 天府) or answer (HW3-C-06), and two OWNER acts (HW-10 and OD-5).
   - **Adding dai_han_anchor:** it reuses the same committed range and the same designer work, but adds HW3-C-03 and HW3-C-10.

## Observations recorded here, not acted on

- **NC-02 governing lines are unbound.** The frozen records cite only "WS2 (斗君 verse)", with no line number. The committed WS2 range 139–155 contains a 斗君 heading at WS2 145 and 147 (excerpt file lines 57 and 59). No record binds NC-02 to those lines, and doing so is LEAD work.
- **NC-03 has no line-level locator either.**
- **The tuhoa_nham dossier locator is wrong.** "W1-K L10" should read L51/L54 (v1 SC-05). It remains uncorrected in the frozen dossier.
