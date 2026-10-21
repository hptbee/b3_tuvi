# Adjudication board, round 2: Member G (adversarial domain reviewer)

> **AI review, not a decision.** Model `claude-opus-5-5` (Member G). This is not human, classical-expert or owner approval, a Source Review score or a release. Every claim stays `releasePermission: withheld`. Nothing in the repository was changed; all scripts ran read-only from the scratchpad. No T1, V1 or H1 text is quoted. Han runs are at most 4 characters (紫微斗數全書 excepted); longer strings are described.

**Inputs.** `claude/adjudication-board` @ `4b25306`: `DECISIONS.json` and `round1/{A,B,C}.md`. Source text: `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (W2, cited `W2:n`), `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt`, `.../w1_tongyuan_D.txt`, `docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt`, `docs/knowledge/research/evidence-integration/blind-reading-archive-route.json`, `docs/knowledge/passages/tu-phu-dong-cung/span.txt` (read, not quoted), `docs/engineering/CLAIM_SEMANTICS_CONTRACT.md:80-86`, `backend/src/engine/tuviRules.mjs`.

## 0. Cohort reproduction (own predicates)

Script `boardG/cohortG.mjs` and `boardG/cohortG2.mjs`: charts are cast by the engine (`castChart` and `fixedCoverageInputs`, the 1152-chart cohort `solar-1984-1995-monthly15-hours0-6-12-18-sex-v1`). Every predicate is written fresh as host-palace star sets. The scenario files are **not** used. Cross-check: `node backend/scripts/semanticDiagnosticsReport.mjs --check` on `main` `fc7278b` exits 0 (61 readings: 51 MATCH, 4 BOUNDED_UNRESOLVED, 0 MISMATCH, 6 NOT_REPRESENTABLE; synthetic-approval check 4/4 MATCH). It wrote nothing, and the git status is unchanged.

| Claim / reading | Board figure | G reproduced |
| --- | --- | --- |
| #2 I2-A → I2-B | 22 → 28 | **22 → 28** (I2-C with Thiên Không 34; solo Tử Vi 5) |
| #9 9B | 92 → 74 | **92 → 74** (9D 70; the Cơ co-host falls at Thìn 12 and Tuất 6) |
| #12 12B-host | 88 → 45 | **88 → 45** (host+opp 22; four stars only 57) |
| #13 13B-host | 96 → 56 | **96 → 56** (host+opp 34) |
| #14 tail, then + Vũ | 114 → 62 → 56 | **114 → 62 → 56** (Vũ alone 86; host+opp+V 30; Liêm excluded (L) 41) |

Other counts:
- The 6 charts gained under I2-B are all co-host charts. Two are Tử+Sát at Hợi with both Không and Kiếp. They have no auspicious star in the palace, so the favourable Sát branch (Sát with auspicious stars) is not met. The other four are Tử+Phủ at Thân with Kiếp.
- #14 has 18 Liêm co-host charts (all at Tý/Ngọ). 15 of them survive tail+V.
- Local-scope counter-readings (tail tied only to the clause just before it): #12 Phá-scoped 74; #13 Cơ-scoped 88; #14 Liêm-scoped 111 (83 with V).
- A "Vũ meets in the tam phương tứ chính" reading of the #14 Vũ clause would hit 82 of 114.

## 1. Cross-cutting findings

**F1. W2 punctuation (B's E1).** I confirmed the misplaced comma after 加 at W2:567 and W2:583. Effect on each decision:
- **D3** (#9): unaffected. Clause boundaries are fixed lexically by 同 (W2:724).
- **D4, D5**: unaffected. The tail starts at 加 and ends at the end of the entry. Its entry-wide scope rests on clause order and section habit (E5), not on commas.
- **D7**: the boundary is fixed. The Vũ clause sits between two 同 clauses.
- **D6**: affected. W1 is unpunctuated and runs the Liêm clause straight into the tail, ending 也尅 (`blind-reading-archive-route.json`, case for leaf n133-n134). That matches the chained pattern of W2:577 (亦刑 after a Phá co-host clause) and W2:582 (亦克, Cự-scoped). So a Liêm-scoped reading of the #14 tail is a real counter-reading (114 → 111), and only the section habit argues against it. The same leaf note records that the reader could not confirm the Liêm column belongs to the Thiên Tướng entry at all.
- **D9** (#7): this is exactly where E1 bites. It supports labelling D9 as an abstention.

**F2. Consensus by copying.** All three members read the prior AI packets, and all are Claude models (A, B and the Lead are the same model).
- Every one of the 11 PROVISIONAL outcomes coincides with an earlier AI recommendation or register option, except D14, which departs from the prior male-owner gate.
- Members did add evidence the packets lacked, which counts against pure echo:
  - A: the reciprocal entries. The prior file `CLAIMS_09_12_13_14.md:82` explicitly left them unadjudicated.
  - A: host+opp counts.
  - B: the W1 and WS2 placement rule for 天空地劫 (E3), and the W1 variants 終 and 也尅.
  - C: a lexical count of the lead-in particle. I reproduced 加 = 153 in W2:553-850.
- **D7 is the most echo-like.** A's support is literally "part of the 56 reading", which is the prior 14P-T.
- Also, the "per-claim" outcomes of D3 to D7 land exactly where the prior global R-CO would put them. D17's rejection of a global R-CO therefore changes the rationale, not any outcome.

**F3. Internal consistency.**
- **D2 versus D3 and D7.** The distinction is principled under A's strict-specificity test. Tử+co-host and Tử+sát are not ordered by specificity, while Lương+Cơ and Tướng+Vũ strictly refine the opening. It is also principled under the fail-closed asymmetry: withhold favourable excerpts, keep cautions. Neither principle is stated by the source.
- **C's votes conflict with each other.** C excludes #13 for a harmony tail (不和順) at 0.55, but abstains on #14 Vũ (少和) because "harmony is another dimension" (0.40), and on #9 for the same reason. These are the same dimension. D5 and D7 must stand or fall together, and the board keeps both, which is the consistent choice.
- **D1 rationales disagree.**
  - A relies on a collation note saying no 全書 witness gives a placement rule for 天空, 地劫 or 地空. B's E3 contradicts that: W1 卷三 and WS2 (rev lines 86-90) both give the birth-hour rule. Kiếp counts forward from Hợi and 天空 backward, which equals `tuviRules.mjs` Địa Không and Địa Kiếp (lines 163-164). Thiên Không is year-placed (line 226).
  - C argues that because W2:642 writes 耗劫天空 in full, a bare 空 is not Thiên Không. That treats 天空 as the year star, which contradicts E3.
  - The conclusion survives on B's evidence, not on A's or C's premise.
- **D8 versus D18.** B's D8 abstention leans on the Ming table (Tướng 得地 at Ngọ). Under D18 (C-STRICT, which B itself proposes), a W2 clause reads only W2, where Tướng is 入廟 at Tý/Ngọ (W2:314) and Liêm is 和平 (W2:220). The residual D8 question is grammatical only.
- **D1 and D4-D6 are linked.** D4 to D6 count the six stars with 空劫 = Địa Không + Địa Kiếp, so they inherit D1's identity reading. The reversal conditions should cross-reference this.

## 2. PROVISIONAL decisions

### B3-ADJ-v1-001 (#2, 空劫 = Địa Không + Địa Kiếp): **UPHOLD** (MEDIUM)
- **Strongest counter:** reading C (year-placed Thiên Không). It is based on the literal 天空 at W2:92, 506 and 642, and on V1's claim that the roster lacks Địa Không.
- **Locators verified:**
  - W2:92 gives the pair as 天空地劫.
  - W2:505-511 has the 地空 heading with 天空 inside the same entry.
  - W2:640 lists 四殺 and then 空劫 separately.
  - W2:642 has 耗劫天空.
  - The W1 卷三 and WS2 hour rule is described in F3. It matches the runtime Địa Không exactly. This defeats C.
- **Gains:** all +6 charts are co-host charts.
  - The 4 Tử+Phủ charts are corroborated by the reciprocal W2:643 (six stars → 有成敗).
  - The 2 Tử+Sát charts do not meet the favourable Sát branch (no auspicious star).
- **Caveat:** the gain depends entirely on D2. Under I2-D or I2-E it would be zero. W1 and WS2 reads are AI reads.

### B3-ADJ-v1-003 (#9, 9B): **UPHOLD** (LOW-MEDIUM)
- **Counter:** 9A. 不一心 qualifies unity, not number or help (C).
- **Against the counter:** the same 卷二 uses 不一心 as an adverse relational descriptor. W2:555 has it on a 陷地 case, and W2:563 pairs it with 乖違. The reciprocal Cơ entry (W2:714) gives only 晚招 for the pair, while Đồng (W2:717) supports the opening. So the clause conflicts with the opening in its own dimension: servant loyalty and help.
- **Locators verified:** W2:724, W2:714, W2:717.

### B3-ADJ-v1-004 (#12, 12B-host): **UPHOLD** (MEDIUM)
- **Counter:** the tail is tied only to the Phá or different-mother clause just before it (74).
- **Against the counter:** E5 holds strongly in the sibling section. Every entry from W2:554 to W2:567 closes with a sát clause that governs the whole entry. Each Tử Vi co-host's reciprocal entry also ends adversely (W2:560, 562, 564, 567).
- **Note:** 克害 and 欠和 negate the "reliance" image directly.

### B3-ADJ-v1-005 (#13, 13B-host): **UPHOLD at LOW** (the record's LOW-MEDIUM should be lowered)
- **Counter:** the tail is tied to the Cơ clause (88), or discord is independent of the spouse image (13A).
- **Why LOW:** A (R1: "weak conflict") and C (principle (b) "not met") each say their own stated test is not satisfied. They adopt exclusion on a genre or anti-selectivity ground.
- **Recording:** record the basis as an editorial anti-selectivity rule: withhold a favourable excerpt when a met clause of the same entry states adverse valence for the same relationship. Do not record it as source-stated precedence.
- **Locators verified:** W2:589. The W1 variant 終 for the corrupt 朵 is confirmed in `blind-reading-archive-route.json`. W2:578 and W2:582 (reciprocals) were also checked.

### B3-ADJ-v1-006 (#14 tail, 14B-host): **UPHOLD at LOW-MEDIUM** (the record's MEDIUM should be lowered)
- **Counter (F1):** a Liêm-scoped tail (111; 83 with V).
  - The unpunctuated W1 reads Liêm clause + tail + 也尅 as one run.
  - W2:577 and W2:582 show 加 clauses scoped to the co-host clause they follow, marked by 亦.
- **Kept anyway:** the single sát clause of a Phu Thê entry is otherwise read entry-wide wherever it sits (W2:578, 584, 587). The board should still record the Liêm-scoped reading as the named reversal.

### B3-ADJ-v1-007 (#14 Vũ clause, 14V): **UPHOLD** (LOW)
- **Counter:** there is no 同 in W2 or W1, so 少和 might mean "Vũ meeting the palace" (82 of 114 under tam phương tứ chính) or be an additive gloss.
- **New support not cited by any member:** 卷二 writes co-host clauses without 同 elsewhere.
  - W2:583: 府諧老 inside the Liêm spouse entry (Liêm+Phủ).
  - W2:609: 貪狼晚招 inside the Vũ children entry (Vũ+Tham).
  - This makes host co-presence the best-attested operand.
- **Other locators verified:** W2:588, W1 leaf n133, and W2:581 (Vũ's own entry has no Tướng clause).
- **Consistency:** this decision stands or falls with D5. Echo risk is the highest of all decisions (F2).

### B3-ADJ-v1-010 (#1, verse governs; no flanks): **UPHOLD** (MEDIUM)
- **Counter:** the commentary is an independent gloss. Its other-stem sentence is unconditioned.
- **Locators verified:**
  - T1 span lines 1-2 (read, not quoted): the commentary refers back to the verse's formation.
  - W1 `w1_tongyuan_D.txt` line with 無殺湊: the interlinear gloss restates the placement and the Giáp outcome without repeating the condition.
  - Flanks: Giáp puts Lộc Tồn at Dần, so Kình and Đà always flank Dần. Counting flanks voids the verse's own case.

### B3-ADJ-v1-012 (#1, certainty wording): **UPHOLD** (MEDIUM)
- T1 line 2 carries the certainty markers, which I verified privately. The Ming gloss for the same verse has none of them.
- This decision only removes deterministic phrasing from B3's voice, so there is nothing to break.

### B3-ADJ-v1-014 (#13/#14, gendered wording with a perspective disclosure): **UPHOLD** (MEDIUM), with two conditions
1. `CLAIM_SEMANTICS_CONTRACT.md` G-3 (line 84) says choosing among A, B and C "is an owner decision". D14 can only be a provisional editorial recommendation of option A plus a disclosure. It is not the choice itself.
2. The disclosure must be claim-specific.
   - #13 names 妻 explicitly.
   - #14's 夫宜年長 is relational, as C notes.
   - The section mixes perspectives: W2:585 and W2:586 address 男女.

### B3-ADJ-v1-016 (zone for bare 加 tails = host): **UPHOLD with scope correction**
- **Counter:** host+opposite (#12 22, #13 34, #14 30).
  - W2:601, the only explicit method statement in the palace layer, checks 本宮 for 加 malefics and then 對宮 for 沖刑.
  - A rates host versus host+opp LOW-MEDIUM. C voted only "host as a sufficient subset".
- **Correction to the record:**
  - Record host as the agreed sufficient gate, not as the established zone.
  - List host+opp as unresolved, not rejected.
  - Keep a reworded "wider zones not evaluated" disclosure.
- **Still rejected:** tam phương tứ chính and Thiên Không. The text marks those zones explicitly when it means them (W2:601, 603).

### B3-ADJ-v1-018 (C-STRICT brightness): **UPHOLD** (MEDIUM)
- **Locators verified:** W2:220, W2:314, W2:294-299 (no 陷 cell for Cự Môn).
- **Caveat:** W2 is an unauthenticated iztro transcription that carries iztro modernisations (for example the 地空 heading). C-STRICT therefore binds to a transcription's table, not to an authenticated 全書 table. That is acceptable only because no profile is approved and no predicate reads it today.

## 3. ABSTAIN, KEEP and REJECT decisions (brief)

- **D2 KEEP (every co-host): UPHOLD.** The distinction from D3 and D7 is principled (F3). But the reciprocal W2:643 also carries 巨積 for the Tử co-host, so it shows the same unresolved shape. It corroborates that the sát clause is star-level; it does not settle precedence.
- **D8 ABSTAIN: UPHOLD, and it has no practical effect.** The count is 56 under T, under abstention, and under L read without its converse. Only "L plus inferred converse" gives 41. The edition argument for abstaining is void under D18; only the grammatical referent is open. It is not decidable without a reader.
- **D9 KEEP_CURRENT: relabel to ABSTAIN_INSUFFICIENT_EVIDENCE.** A and B both abstained. The board's own rule says two or more abstentions means ABSTAIN. The status quo I7-A is retained (18), so there is no count change. Additional point: W2:748 has a mildly negative Dậu clause (無始終) between the Mão note and 更不美, which weakens the 更 argument further.
- **D11 ABSTAIN: UPHOLD.** The Ming glosses split. `w1_tongyuan_D.txt` equates no-殺湊 with no 加四殺 (four stars, 加). B cites a six-star gloss in the same chapter.
- **D13 REJECT sex gate: UPHOLD the outcome, but relabel the reason.** G-2 makes the gate unrepresentable today. G-3 still lists B and C as owner options. The correct label is "owner-reserved; not adoptable by the board", not a HIGH-confidence rejection on the merits.
- **D15 REJECT notes, D17 REJECT global R-CO, D19 ABSTAIN: UPHOLD.** For D17, the record should acknowledge that the per-claim outcomes coincide with R-CO's fail-closed limb.

## 4. Summary

| Decision | G position | Confidence change |
| --- | --- | --- |
| 001 | UPHOLD | none (MEDIUM); rationale should rest on B's E3 placement rule |
| 003 | UPHOLD | none |
| 004 | UPHOLD | none |
| 005 | UPHOLD | LOW-MEDIUM → LOW; basis recorded as editorial anti-selectivity |
| 006 | UPHOLD | MEDIUM → LOW-MEDIUM; Liêm-scoped tail (111) recorded as reversal |
| 007 | UPHOLD | LOW; new 同-omission precedents W2:583, W2:609 |
| 010 | UPHOLD | none |
| 012 | UPHOLD | none |
| 014 | UPHOLD | conditions: owner-reserved under G-3; claim-specific disclosure |
| 016 | UPHOLD | correction: host = sufficient gate; host+opp unresolved, not rejected |
| 018 | UPHOLD | none |
| 009 (non-provisional) | relabel KEEP_CURRENT → ABSTAIN (procedural) | n/a |
| 013 (non-provisional) | relabel rationale to owner-reserved | n/a |

No PROVISIONAL decision is DOWNGRADE_TO_ABSTAIN or REVERSE. My most serious attempts to break one were the Liêm-scoped tail for D6 and the anti-selectivity basis of D5 and D7. Both reduce confidence but do not defeat the reading.
