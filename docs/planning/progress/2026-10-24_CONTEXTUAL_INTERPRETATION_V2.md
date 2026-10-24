# Progress report: Contextual Interpretation V2: classical fidelity, policy update and pilot expansion (2026-10-24)

**Base:** `main` at `f90fb2a` (#177 merged), re-merged with the current `main`. **Branch:** `claude/contextual-interpretation-v2`. **Plan:** [CONTEXTUAL_INTERPRETATION_V2_PLAN](../CONTEXTUAL_INTERPRETATION_V2_PLAN.md).

**Governing policy:** [INTERPRETATION_EDITORIAL_POLICY](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md), owner decision OD-INTERP-01. It was committed first, in `2b69683`.

**Release state:** internal only, and everything is WITHHELD.
- All 161 contextual entries are disabled.
- No route, public response or contract changed.
- No ledger, reviewer list, grant, the 14 claims, chart calculation or calendar changed.
- The frozen V1 packet is unchanged.
- All reviews in this sprint are AI reviews, not human or expert approval.

## 1. Permanent policy

- **Canonical file:** `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`. Rules A–H; the classification vocabulary (§3); release gates kept separate (§4); acceptable and unacceptable rewrite examples (§5); where it is enforced (§6).
- **What it revokes:** the V1 ruling that moral, character and fate images may only be counter-conditions.
- **Earlier no-deterministic-prediction contracts:** kin, health, longevity and fertility content remains research-eligible. It carries a `publicationRestriction` flag for release reviewers, which is not a new gate.
- **Entry points:** `AGENTS.md` (product interpretation policy section), `docs/README.md`, `CANONICAL_SOURCES.md`, and the scoped Cursor rule `.cursor/rules/tuvi-interpretation-policy.mdc`.
- **Portable B3 rules:** untouched.

## 2. V1 exclusion reclassification

`contextual-stars-v2/RECLASSIFICATION.json` and `.md` record the 9 required fields for each of the 59 V1 exclusions.

**Topic-driven exclusions.** 29 of the 59 were topic-driven. The rest cite evidence or operand blockers.

**Revised classifications:**

| Classification | Count |
| --- | ---: |
| OPERAND_BLOCKED | 28 |
| POLICY_RESTRICTED_FROM_PUBLICATION | 13 |
| CONDITIONAL_CANDIDATE | 5 |
| EVIDENCE_INSUFFICIENT | 5 |
| SOURCE_DISPUTED | 3 |
| UNCHANGED_DUPLICATE | 3 |
| ELIGIBLE_CONTEXTUAL_CANDIDATE | 2 |

**Promotions.**
- 23 candidates were promoted, every one of them a former topic exclusion. None was promoted because of its topic alone; each needed evidence and evaluable conditions.
- A later ruling (DSP-55: clauses that differ only in onset are not opposed) promoted 2 former brightness exclusions. This is recorded as a later ruling.

**Brightness.** The remaining brightness exclusions stay OPERAND_BLOCKED. Their J2 seat grades are kept as `sourceSeatGrade` facts with `approved: false` and no effect.

## 3. Corrected Vietnamese editorial

`EDITORIAL_AUDIT.md` found 61 problems in 50 of the 88 V1 entries, in both directions:
- counter-verses hidden behind "a verse runs the other way";
- wealth grades lowered;
- unfavourable verdicts turned into "reminders";
- unsupported glosses;
- impossible conflict notes;
- unattributed reading choices.

`inputs/editorial-vi.json` (`b3.contextual-editorial-vi/2`) now holds one entry for each of the 161 drafts. Each entry carries polarity, attribution, the conditions (including nam mệnh or nữ mệnh), the cautions and the conflict notes.

Unfavourable, moral, monastic and short-life readings are stated as the source states them, attributed and at the source's strength. One example: J2:201 女命 若居巳亥 雖美而淫 is rendered "tuy đẹp mà dâm" and attributed to the old society's view. No certain personal prediction appears (Rule G).

The text is an AI draft with `secondReview: pending`; a human Vietnamese editor must review it.

## 4. V2 candidates (Layer B)

The specs (`SPECS.json` revision 7) hold 242 candidates and 161 disabled entries:

| Star | Eligible | Conditional | Disputed | Restricted | Operand blocked | Insufficient |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tử Vi | 31 | 0 | 22 | 12 | 19 | 5 |
| Thiên Phủ | 31 | 2 | 9 | 5 | 10 | 3 |
| Thiên Đồng (new) | 15 | 1 | 24 | 9 | 37 | 7 |

**Polarity of all candidates:** 157 favourable, 50 unfavourable, 15 mixed, 20 neutral.

**V1 → V2:**
- 88 → 161 disabled entries.
- Unfavourable entries rose from 12 to 39 and mixed entries from 4 to 10.
- 28 entries carry a publication restriction: kin 24, health 3, longevity 1.

**Rulings this sprint:**
- **DSP-58, sex scope.** A 男命 or 女命 verse applies only to charts of that sex (Rule C). It uses a new `native_sex` leaf; an unknown sex gives UNRESOLVED.
- **ML-1 / ML-1b (DSP-59, DSP-64), one meeting-zone rule for both sides.** A meeting verb with no named zone reads tam phương tứ chính:
  - two or more listed stars: MATCH, or EXCLUDED where the clause is a favourable reading;
  - exactly one star: UNRESOLVED.
  - Base rates are in SPECS.md §14. Narrowing the zone is left to the owner as OQ-ML1.
- **DSP-55, onset.** Clauses that differ only in onset are not opposed.
- **DSP-65 (revised after pass 3), one 權祿 convention for every line.** 祿 may be Hóa Lộc or Lộc Tồn, and MATCH needs a Quyền carrier and both readings of 祿; anything partial is UNRESOLVED. Consequences:
  - `thien_phu-tai_bach-05` is structurally unsatisfiable in its seat and has left the profile.
  - `thien_phu-menh-15` is blocked as an unresolved reading of 祿, no longer as unsatisfiable.
- **Cross-text readings.** A reading from another text is never imported as an exclusion. It is recorded as a dispute instead (DSP-57, DSP-63).
- **Exclusion cycles.** Every exclusion cycle was replaced by REPORT_BOTH or a declared dispute. A structural check (`EXCLUSION_CYCLE_HIDES_BOTH`) now prevents new ones.

**Thiên Đồng in Mệnh.** On male charts the favourable table lines stay UNRESOLVED, because of the L211 落閑宮 seat grade (brightness is not approved). On female charts the male verse does not apply, so they are evaluable.

## 5. Engine (reused; no second evaluator)

- **Profile:** `b3-contextual-stars/v2`, generated from SPECS and pinned to its digest. It has 161 entries and about 30,000 data nodes, with the contextual-kind bounds set to 320 entries and 49,152 nodes. The V1 profile file was retired, and its behaviour is still evidenced by the golden cases that run against the frozen V1 drafts.
- **Fields:** each entry carries `classification`, `polarity`, `publicationRestriction` and `claimRef`.
- **Resolver output:** a candidate with a restriction adds the reason `PUBLICATION_RESTRICTED_<CODE>`.
- **New leaf:** `native_sex`.
- **Linter (`contextual-quality/v2`).**
  - Topic terms are informational only (`TOPIC_TERM`).
  - New BLOCKERs:
    - `CERTAIN_PERSONAL_PREDICTION` (ages including number words, lifespan caps, declarative statements about the native, fertility, bodily harm);
    - `POLARITY_MISMATCH`, `POLARITY_TEXT_MISMATCH`, `EDITORIAL_LABEL_MISMATCH`;
    - `PRECONDITION_DROPPED` (stem, branch, co-host or sex, with a negation guard);
    - `UNATTRIBUTED_CLAIM`, `TOPIC_EXCLUSION_REASON`, `RAW_ID_IN_TEXT`, `EXCLUSION_CYCLE_HIDES_BOTH`;
    - `CAUTION_DROPPED`, when the caution names no trigger star of a malefic exclusion.
  - New WARNING: `OVERSTATED_STRENGTH`.
  - Catalog clauses are scoped by sex.

## 6. Tests

| Test | Count |
| --- | --- |
| Golden cases (`contextualGolden.json`) | 298, hand-derived from the source line and the spec tree |
| Editorial fidelity fixtures (`contextualEditorialFidelity.json`) | 75: 32 acceptable, 43 unacceptable, each asserting its finding code |

**Golden coverage:**
- every Thiên Đồng entry, positive and negative;
- every promoted entry;
- polarity retention;
- sex gating, as male, female and unknown triples;
- ML-1b symmetry;
- conflicts for every REPORT_BOTH group and declared dispute;
- the L211 sweep.

**Fidelity fixtures:** they cover strong favourable and unfavourable readings, wealth, poverty, character, monastic and short-life readings, stem conditions, disputes, and mild versus strong wording.

The required behaviour tests from the sprint instruction are all present.

## 7. Measurements

Knowledge coverage, kept separate from code coverage. The fixed 1,152-chart engineering cohort is evaluated as if enabled; these figures are not prevalence.

| Measure | Value |
| --- | --- |
| Entries | 161 (V1: 88) |
| MATCH / EXCLUDED / UNRESOLVED | 1,391 / 887 / 579 |
| Unfavourable MATCH | 342 |
| UNRESOLVED reasons | brightness 364, formation placeholder 406, Tứ Hóa school variant 29 |
| Charts with any contextual MATCH | 761 (937 including claims and domain candidates) |
| Conflicts | 101, all explained: 44 mutual exclusion, 39 opposite valence, 18 declared dispute |
| Duplicates | 0 |
| Lint | 0 blockers; 3 explained warnings, 36 classified qualifier warnings, 43 informational topic tags |
| Default cohort | unchanged, 647 / 770, applicability sha `f6ba17c8…` |

## 8. Review (AI, Opus; not human approval)

**Reviewer D, pass 1** ([note](reviews/CIV2_D_REVIEW.md)): release safety passed; evidence and polarity failed.

| Finding | Problem | Fix |
| --- | --- | --- |
| H1 | 男命 verses applied to every chart | DSP-58 and `native_sex` |
| H2 | the Rule G linter had false negatives | new patterns |
| H3 | polarity was checked by label only | text-level check |
| H4 | systematic unfavourable skew: one-sided disputes, Thiên Đồng Mệnh, quorum and onset treatment | symmetric fixes and disclosure |

There were also 14 MEDIUM findings, all fixed: exclusion cycles, an unsatisfiable entry, clauses omitted on both sides, gaps in the topic-reason check, negation, and others.

**Pass 2:**
- H1–H3 and most MEDIUM findings passed.
- H4d still failed; it was fixed with ML-1 for `menh-03`, and DSP-65 for `thien_phu-menh-15`.
- New findings:
  - N1, HIGH: the zone was asymmetric between the matching side and the exclusion side. Fixed by ML-1b.
  - N2, MEDIUM: the female clause 雖美而淫 was missing. Encoded as `menh-08`.
  - N4: linter gaps. Closed.
  - N5: editorial wording. Fixed.
  - N6: recorded.
- Release safety passed again: no imports from public code, 0 entries enabled, everything WITHHELD, and empty diffs on all protected paths.

**Pass 3:**
- N1, H4d (`menh-03`), N2, N4 and N5 all pass.
- ML-1b introduced no error in either direction. Charts only move between EXCLUDED and UNRESOLVED; no MATCH appears or disappears.
- P3-1, MEDIUM: DSP-65 read 祿 more narrowly than M10 did. Fixed by the revised DSP-65 (one convention).
- P3-2, LOW: linter false negatives. Closed.
- P3-3: a doc numbering slip. Fixed.

**Worker B against Worker A:** the reviewer sided with B on the kin R-GRADE and Phu Thê cases. Neither was right on `thien_phu-huynh_de-02`, which is structurally unsatisfiable and now blocked.

## 9. Remaining genuine evidence gaps

- **Brightness.** There is no approved basis, so 364 cohort evaluations and most of Thiên Đồng in Mệnh on male charts stay UNRESOLVED. The source seat grades (the F-7 proposal) remain unapproved, and the Tham Lang pairs flip polarity depending on which basis is chosen.
- **Undefined sets and formations.** The auspicious set, 二殺, quorums outside ML-1 and Tuần/Triệt account for 406 placeholder evaluations.
- **Single transcription.** All palace-section clauses rest on one Qing/iztro transcription. The Ming W1 text is an AI transcription whose images have not been checked (HW-09).
- **Open owner questions.**
  - OQ-ML1: should the meeting zone be narrowed?
  - DSP-65: should a disjunctive or single-reading 權祿 be accepted? Under the Lộc Tồn reading alone, `thien_phu-menh-15` would match 14 grid charts.
  - DSP-66: should 若居巳亥 be read as a standalone condition (98 grid matches for `menh-08`)?
  - Whether `TRADITIONAL_NEUTRAL` stays a polarity label.
- **Human review.** Vietnamese editorial review, a second-witness check of the cited J2 lines, and every publication gate.

## 10. Owner and human dependencies

Publication of anything requires the human gates in the policy (§4). The policy authorizes faithful research and candidate development only.
