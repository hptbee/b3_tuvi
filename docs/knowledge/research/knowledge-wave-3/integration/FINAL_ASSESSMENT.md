# Wave 3 final assessment

## How to read this

**Reproducing the figures.** Every number below is printed by one of these, run from the repository root:

- `node docs/knowledge/research/knowledge-wave-3/integration/counts.mjs`;
- the track scripts `formation/counts.mjs` and `supporting/counts.mjs` (the latter re-derives its values and exits non-zero on any mismatch).

**Scope.** This is research only. No runtime file, catalog, formula, index, claim, disposition or decision was changed. No figure here measures prediction accuracy, and no B3 research measures it.

**Baseline.** See [BASELINE_AND_CONTRACT.md](BASELINE_AND_CONTRACT.md) (`main` = `788c4cb`). These baseline values are **unchanged by this wave**:

- 187 records;
- 167/168 contextual cells;
- 20 dispositions;
- 14 claims;
- 0 human-verified W1 readings.

**How it was produced.** Three agents worked concurrently, each in its own directory:

- A — `formation/`;
- B — `supporting/`;
- C — `temporal/`.

Each track then had an independent critic at high effort and a fix round. C finalized its Source Review packs only after receiving the integrated A/B positions. Conflicts between tracks are in [CROSS_DOMAIN_CONFLICT_REGISTER.md](CROSS_DOMAIN_CONFLICT_REGISTER.md).

## A. Formation maturity

| Measure | Value |
| --- | --- |
| Formations with an engineering-neutral disposition | 63 / 63 (`formation/FORMATION_ADJUDICATION.json`) |
| Can a source-scoped predicate be specified? | 37 yes, 16 partially, 10 no |
| How clearly the sources define each formation (recorded separately from source support) | 25 defined, 20 partly defined, 8 undefined, 5 ambiguous, 5 contradictory |
| Title evidence class | 35 EXACT_NAMED, 14 SAME_CONFIGURATION_OTHER_NAME, 6 PARTIAL_CONDITION, 4 RELATED_DIFFERENT_SEMANTICS, 1 SOURCE_VARIANT, 1 NOT_FOUND, 1 MODERN_CONVENTION_ONLY, 1 VIETNAMESE_AUTHORED_ONLY |
| How the runtime predicate compares with the sources | 24 source variants, 15 exact, 8 modern convention only, 5 unresolved, 5 not found, 4 partial condition, 1 related, 1 Vietnamese-authored only |
| Wave-2 observations triaged | 167 / 167, no duplicates. By category: 80 source-variant profile differences, 33 catalog text only, 17 runtime deviates from all sources, 14 structural, 10 source confirms runtime, 5 unresolved, 4 already handled by PR #86, 4 need a human reading. By priority: 58 P1, 85 P2, 24 P3. |
| Source-scoped predicate specifications | 45 proposals (7 partial). None is a runtime authorization. |

**Clarifications with sources.**

- **combo_30 and combo_48 can never fire.** Their formulaV1 default predicates are unsatisfiable on valid charts. This was shown three ways: by the placement algebra, by a 0/144 check, and by the critic's 259,200-chart engine sweep. Wave 2 and PR #86 had not found this for combo_30.
- **combo_17 is a profile difference, not a bug.** The modern split encodes 合祿拱祿.
- **combo_41.** Placement rules exclude two of the three Ming readings of 馬頭帶劍.
- **combo_20 and combo_50 are the same configuration at Mùi with opposite polarity.** 朝垣 is the modern title (108s/213), and 朝元 is the 全書 name.

**Remaining blockers.** These are 13 HW3-A requests. Formula review is needed for C-A1…C-A7, listed as W3-F1…F7 in [CODEX_HANDOFF.md](CODEX_HANDOFF.md). No formation is expert-verified.

## B. Supporting-star maturity

| Measure | Value |
| --- | --- |
| Stars covered | 30 identities (17 at full depth), plus 1 operand class (空亡) |
| Relationship definitions with a source locator | 59 (41 defined, 15 partly defined, 3 not defined by the source). Of these, 23 rest only on AI-read Ming text. |
| Placement statements | 64: 16 in both Ming and Qing, 15 Qing-only, 9 T1, 9 iztro, 9 runtime, 2 where the Ming text is untranscribed, 4 referring to the Tứ Hóa matrix |
| Brightness | The runtime 14-star table equals T1 §3 in 168/168 cells (confirmed by an independent re-parse). The supporting rows have 17 hard conflicts with a 全書 or T1 witness, 3 text-claim conflicts and 13 conflicts with V1/H1 only. 4 marks sit at branches where Lộc Tồn can never stand. |
| Tứ Hóa | 4 of 40 cells differ by profile (庚科, 庚忌, 辛權, 壬科). The runtime equals iztro in 40/40. |
| Profile knobs compared | 25 |

**Coverage model.** `supporting/COVERAGE_MODEL.md` is a proposal only. It is separate from the 168-cell index, and 0 supporting-star records are indexed.

**Evidence gains over wave 2.**

- Wave 2 had the 全書 placement chapter but never applied it (WS2 L36–219, plus the Ming 卷三 read by AI). Wave 2's "no 全書 rule" claims are corrected in this packet, and wave 2 itself is unchanged.
- 天空 in the 全書 is the hour-placed star, the same position as the runtime Địa Không.
- Several rules first described as "全書" turned out to be Qing-only, and are tagged that way: 昌曲, 輔弼, 魁鉞 (including 庚 = 丑未), 天馬 and 長生.

**Missing evidence.**

- Ming frames 75 and 78 have not been transcribed.
- No witness read states the counting direction for Hỏa/Linh.
- Which of 寅/午 is Khôi for 辛 is unstated.
- The 反背 lists are not settled (HW3-B-12).

## C. Temporal maturity

| Measure | Value |
| --- | --- |
| Calculation rows | 51: 9 Ming, 9 Qing, 11 both, 13 T1, 2 V1, 4 iztro, 3 runtime |
| Interpretation rows | 32: 16 Ming + Qing, 9 Qing, 6 T1, 1 Ming |
| Unsupported claims listed | 16 |

**Source-backed calculation rules.**

- The 全書 đại hạn rule names the palace of the first decade (父母 or 兄弟). It gives **no starting age**, so no calendar year can be assigned under the 全書 alone.
- Tiểu hạn anchors and direction.
- 斗君 counts from the flowing-year 太歲 palace in the 全書, and from the tiểu hạn palace in T1.
- 喪門 counts forward; whether it sits one or two palaces on is still open.

**Interpretation rules.** A limit-scoped clause is tested against the natal stars of the palace the limit pointer occupies. Ming and Qing differ in combo_24 and combo_27.

**Not attested in any source read.**

- Decadal or annual Tứ Hóa, and flying (飛星) 四化.
- The hours that count as day and night (TC-51).
- What 歲限 denotes (TC-50, undefined).

## D. Source Review readiness

**BLOCKED: 0 of 19 candidates can enter formal Source Review** (the 16 from wave 2 plus 3 new temporal ones). Criteria 7 (profile compatibility) and 9 (independent reachable examples) are NOT_MET for every candidate, and after the strict rule was applied evenly no criterion is MET anywhere.

| Candidate | MET / PARTLY / NOT_MET / N_A | Pack |
| --- | --- | --- |
| Tứ Hóa 壬 天府化科 | 0 / 5 / 2 / 3 | SR-C-03 (shortlist) |
| combo_57 Không Kiếp Giáp Mệnh | 0 / 6 / 4 / 0 | SR-C-06 (shortlist) |
| combo_41 | 0 / 5 / 5 / 0 | SR-C-08 (shortlist) |
| combo_07 Cự Nhật Đồng Cung | 0 / 5 / 5 / 0 | SR-C-07 (shortlist) |
| NC-01 tiểu hạn anchor | 0 / 5 / 5 / 0 | SR-C-02 (shortlist) |
| đại hạn anchor | 0 / 4 / 6 / 0 | SR-C-01 |
| combo_11 | 0 / 4 / 6 / 0 | SR-C-04 |
| combo_54 | 0 / 4 / 6 / 0 | SR-C-05 |
| NC-02, NC-03 | 0 / 4 / 6 / 0 each | — |
| B4D03, B4D08, B10D18 | 0 / 3 / 5 / 2 each | — |
| combo_61 | 0 / 3 / 6 / 1 | — |
| combo_38, combo_55 | 0 / 3 / 7 / 0 each | — |
| Tứ Hóa 庚 | 0 / 2 / 5 / 3 | — |
| combo_05, combo_48 | 0 / 2 / 8 / 0 each | — |

**Examples.** The 8 packs hold 47 **proposed** examples: 17 positive, 10 negative and 20 boundary. The combo_54 pack (SR-C-05) has no negative example. They are derived from the source rule, not from engine output. None is a golden case.

**Score changes.** Only one score was raised: combo_57 criterion 3, on the cited Qing placement rule WS2 l.86–90. No score was raised because another agent agreed.

**Missing.** No formal review decision exists for any candidate. Human verification is listed in [HUMAN_REVIEW_QUEUE.md](HUMAN_REVIEW_QUEUE.md), and the scoring rule itself awaits the standard owner (HW3-C-08).

## E. Gap progress (PR #83's 94 gaps)

Source: [GAP_PROGRESS.json](GAP_PROGRESS.json). `wave3Contribution` records what this wave added to each gap's exact remaining question. `cumulativeState` is that label where wave 3 added something; otherwise it is wave 2's state. The labels are not a ranking, so a move from MATERIAL_EVIDENCE_GAIN to HUMAN_VERIFICATION_REQUIRED is not a regression.

| | RESOLVED | MATERIAL_EVIDENCE_GAIN | NARROWED | HUMAN_VERIFICATION_REQUIRED | ACCESS_BLOCKED | CODEX_HANDOFF | STILL_OPEN | Other |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Wave-3 contribution | 0 | 12 | 2 | 5 | 0 | 4 | 71 | — |
| Cumulative state | 1 | 30 | 16 | 21 | 12 | 8 | 2 | 4 |

The "Other" column on the cumulative row is wave 2's two STANDARDIZED_WITHOUT_NEW_EVIDENCE gaps and two NOT_APPLICABLE gaps.

- **Resolved.** Wave 3 resolved no gap. Every new Ming reading is AI-only, and the structural proofs do not answer any gap's exact question. The one cumulative RESOLVED is wave 2's FKA-SUP-003.
- **Where wave 3 contributed.** 23 gaps got a contribution, mostly formations (14 of 41).

## F. Engineering handoff

There is one deduplicated handoff: [CODEX_HANDOFF.md](CODEX_HANDOFF.md). It has 28 items:

- 10 on formations;
- 4 on supporting-star identity;
- 3 on brightness provenance;
- 2 on Tứ Hóa;
- 6 on temporal profiles;
- 2 on schema and index;
- 1 on validation, detailed in [CODEX_VALIDATOR_REQUEST.md](CODEX_VALIDATOR_REQUEST.md).

Six are marked RUNTIME and need separate authorization; W3-F3 joins them if its operand set changes. The handoff leaves out everything PR #85 or #86 already did.

## G. Validation

See [VALIDATION.md](VALIDATION.md): it lists the passing, failing and skipped checks, and the engineering and human/source blockers separately.
