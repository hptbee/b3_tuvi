# NC-01 pilot: Tiểu hạn anchor and direction (A11)

Worker A11. Rows: NC01-SCOPE, NC01-AGE-CONV, NC01-WV-1, NC01-WV-2, NC-01.c7, HW3-C-06.

Files in this folder:

- [DECISIONS.json](DECISIONS.json): records and dispositions.
- [CANDIDATE_SPEC.json](CANDIDATE_SPEC.json): the candidate specification.
- [AI_DESIGNED_CASES.json](AI_DESIGNED_CASES.json): the AI-designed cases.
- [ESCALATIONS.json](ESCALATIONS.json): empty.
- [counts.mjs](counts.mjs): the self-check.

All states here describe AI research and engineering readiness only, and `humanGateUnchanged: true` holds for every row. No gate status changes. Nothing is pre-marked N_A, and nothing here is human or expert verified. Three questions stay separate throughout:

1. what WS2 says;
2. what the Vietnamese product should prefer;
3. scientific validity, which is not claimed.

Paths are relative to `docs/knowledge/research/` unless they start with `backend/` or `docs/`.

## 1. Recommendation: S-B (anchor and direction only), provisional

| Option | What the committed text supports | Verdict |
| --- | --- | --- |
| S-A, ages included | Nothing. The governing lines `ws2-1963110.txt:82,84` contain no numeral, no age word and no 年. The check looked for 17 tokens and found 0. | Not supportable from the 全書 (S3) |
| S-B, anchor and direction | All of it. L84 gives the four triad-to-start-palace clauses, and L82 says direction depends on sex alone, with 陰陽 irrelevant. | **AI_SELECTED_PROVISIONAL** |
| S-C, plus a step, no absolute ages | 數 ("count") implies a sequence but names no unit. The step is implied only (IH, TC-10). | Possible later, given HW3-C-06 or a new witness |
| S-X, ages from T1/iztro | A different profile, already present as the opt-in modern runtime | Outside NC-01 |

S-B is the widest scope the text states without any invented value. Every element it claims is in the committed lines, so nothing is filled in where the source is silent. A narrower anchor-only scope would also be supported, but it would drop the direction that L82 states.

**Counterargument.** 小限 is an annual limit, and 順數 means "count forward". A direction without a step therefore has nothing to act on, and S-B adds only a provenance label to anchors that the modern profile already gives. A panel could read the step as implicit and choose S-C instead.

**Confidence.** MEDIUM. The recorded c10 act and the research title already assume S-B (OBS-1). This recommendation was checked against the text, not copied from them. The PANEL still chooses the scope (PQ-NC01-01).

## 2. Witness variants and age questions

| Row | Finding | Class |
| --- | --- | --- |
| NC01-WV-1 | WS2 has 自 and W1 (AI) has 起, but both name 戌. Inclusive 自 matches the three sibling 起 clauses (L84) and the 从…起 wording of the 大限 line (L80, committed bytes). No witness reads 自 exclusively. AI gloss only; READER_QING is still pending. | SOURCE_SPECIFIC_CHOICE |
| NC01-WV-2 | WS2 reads 巳, and WS2 governs, so this variant has no effect. Only 巳 lets the clauses cover all 12 branches; the stem 己 would leave 巳 in no triad. The variant matters only if W1 is ever relied on. | LOW_PRIORITY_NO_PRODUCT_IMPACT |
| NC01-AGE-CONV | The 全書 is silent on age. Age 1 at the anchor (T1/iztro) belongs to another profile and must not fill the gap. Under S-B the question has no object. | UNRESOLVED_EVIDENCE |
| HW3-C-06 | WS2 181–183 are uncommitted and the Ming text is AI-only, so no reading is possible. See the note below. | UNRESOLVED_EVIDENCE |
| NC-01.c7 | S-B is a strict sub-claim of the modern profile and of T1; the AI finds them compatible and separate. The decision itself is a PANEL decision with OWNER prerequisites, and no edition is registered. | RIGHTS_OR_POLICY_BLOCKER |

**HW3-C-06 consistency note.** This is an AI check for the human reader, not a reading. In the engine layout, the six named 童限 palaces sit at offsets 0, +8, +7, +10, +2 and +4 from Mệnh, so no single step generates them. Option (a) puts age 15 on 命 only if age 7 is counted on 官祿 itself, which is an inclusive count. That ties option (a) to HW3-C-04.

## 3. Profile identity and expressibility

Profile identity:

- **Source.** `ziwei-quanshu-tradition` is registered as an unverified attribution, with no edition.
- **Edition.** None is registered for Wikisource 卷二 rev 1963110.
- **No substitute edition.** The registered 卷二 transcription `iztro-juan2-2f00e2ab0c80` lacks 安小限訣, so it cannot stand in (`juan2-palace/README.md:34`, measured).
- **School.** `schoolId` is null.
- **Label.** `QUANSHU_CLASSICAL_MINOR_ANCHOR` is a research label and is not registered.

Expressibility:

- **Sprint 3B (`b3.internal-condition/1`).** The rule cannot be expressed as a whole.
  - Chart facts contain no birth-year branch and no sex (`chartFacts.js:41`).
  - The syntax evaluates predicates over function palaces, while NC-01 maps inputs to a branch and a direction.
  - Measured: a temporal target gives INVALID_CONDITION, a bare temporal operator gives UNKNOWN_OPERATOR, and `unresolved:'temporal'` gives INVALID_CONDITION.
  - Only the output encoding (branch 1–12, 1 = Tí) is shared.
  - Implementing the rule needs a new natal operand family and a value-producing rule type. That is SEPARATE_PR_REQUIRED.
- **Sprint 12.** S-B cannot unblock `tieu_han`, which still lacks `age_on_start_palace` and `step_size`. S-B is a natal annotation, not a fortune for a given year.
- **Modern profile.** At nominalAge 1 it already gives the same start branch for 24 of 24 branch × sex combinations, and its next palace moves in the S-B direction for 24 of 24.

## 4. Calendar dependence (inherits A9)

The only operand that depends on the calendar is the birth-year branch, which uses the Tết-based lunar year (A9-02 and A9-03; OWNER HW3-C-10 is still pending).

- **Every year disagreement changes the output.** No two adjacent branches share a triad (0 of 12 pairs). So whenever two year-boundary conventions give different years, the start palace changes.
- **Tết vs 立春.** The years differ on 1,486 of 73,414 days (A9).
- **Tết vs civil 1 January.** The years differ on 6,963 of 18,139 January–March days in 1900–2100, and the triad changes on every one.
- **Hour rollover.** It matters only at Tết eve, under the 23:00 day-change alternative (A9-07).
- **No effect.** Leap month and age do not affect the output.

## 5. AI-designed cases (AI_DESIGNED_NOT_C9)

There are 26 cases, each with full solar inputs, the lunar year from the existing converter, and expected values taken from the WS2 table, not from any runtime:

- **12 positive.** All 12 branches, with every triad tested for both sexes.
- **6 negative.**
  - Two show 陰陽 has no effect; these discriminate only in yin years.
  - One tests the WV-2 rival reading, and one the AI-built rival reading of WV-1.
  - One is an out-of-scope request for an age, and one has the sex missing.
- **8 boundary.**
  - Tết eve and Tết day 2024.
  - The window between 立春 and Tết.
  - 23:30 on Tết eve.
  - A leap-month and ordinary-month pair.
  - Both sides of the converter's lower edge.

Not covered: wrap-around, the age on the start palace and the 童限 handover, all out of scope. A human DESIGNER must not see these cases before designing (IND-05).

## 6. Observations (recorded, not acted on)

- **OBS-A11-1.** The R8 dossier gives "chars" 61/97 for the governing lines. These are UTF-8 bytes; the code-point counts are 21/33.
- **OBS-A11-2.** The WV-2 locator in the R8 dossier is L85, but the glyph is on line 84 of `w1_juan3_K.txt`.
- **OBS-A11-3.** For 1200-01-30, `solarToLunar` returns lunar year 0 but still gives a branch. `chartInput` checks the year only, while `TIME_CALENDAR_RANGE` starts on 1200-01-31.
- **OBS-A11-4.** All members of a triad share 陰陽.
- **OBS-A11-5.** The iztro verse states a one-year step and writes 戍 for 戌. It is another profile's text, so it cannot supply the 全書 step.
