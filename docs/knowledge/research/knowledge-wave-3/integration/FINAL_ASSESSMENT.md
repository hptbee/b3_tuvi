# Wave 3 final assessment

## How to read this

**Reproducing the figures.** Every number below is printed by one of these, run from the repository root:

- `node docs/knowledge/research/knowledge-wave-3/integration/counts.mjs` (it recounts the temporal rows and checks them against the stored totals);
- `formation/counts.mjs`;
- `supporting/counts.mjs` (it re-derives its values and exits non-zero on any mismatch).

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

Each track had its own critic and fix round. C finalized its Source Review packs only after it received A's and B's positions. A consolidated adversarial audit followed, and each track then had a final fix round. Conflicts between tracks are in [CROSS_DOMAIN_CONFLICT_REGISTER.md](CROSS_DOMAIN_CONFLICT_REGISTER.md).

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

- **combo_30 and combo_48 can never fire.** Their formulaV1 default predicates are unsatisfiable on valid charts. This was shown three ways: by the placement algebra (in `formation/counts.mjs`), by a 0/144 check, and by an engine sweep of 259,200 charts with 0 matches. The sweep was run by the formation critic with a scratch script outside the repository. Wave 2 and PR #86 had not found this for combo_30.
- **combo_17 is a profile difference, not a bug.** The modern split encodes 合祿拱祿. Its Ming witness (W1 G:94) is AI-only.
- **combo_41: placement narrows the candidate readings without settling them.** Thiên Mã and Kình never share a palace, Kình at Ngọ needs a Bính or Mậu year, and Đà is never at Ngọ.
- **combo_20 and combo_50 are the same configuration at Mùi with opposite polarity.** 朝垣 is the modern title (108s/213), and 朝元 is the 全書 name.

**Remaining blockers and review needs.**

- The 13 HW3-A requests.
- Formula review for W3-F1…F7 in [CODEX_HANDOFF.md](CODEX_HANDOFF.md).
- No formation is expert-verified.

## B. Supporting-star maturity

| Measure | Value |
| --- | --- |
| Stars covered | 30 identities (17 at full depth), plus 1 operand class (空亡) |
| Relationship definitions with a source locator | 59 (41 defined, 15 partly defined, 3 not defined by the source). Of these, 23 rest only on AI-read Ming text. |
| Placement statements | 64: 16 in both Ming and Qing, 15 Qing WS2 only, 9 T1, 9 iztro, 9 runtime, 2 where the Ming text is untranscribed, 4 referring to the Tứ Hóa matrix |
| Brightness | The runtime 14-star table equals T1 §3 in 168/168 cells. The supporting rows have 17 hard conflicts with a 全書 or T1 witness (in the Văn Xương, Văn Khúc and Hóa Kỵ rows), 3 text-claim conflicts and 13 conflicts with V1/H1 only. 4 marks sit at branches where Lộc Tồn can never stand. |
| Tứ Hóa | 4 of 40 cells differ by profile (庚科, 庚忌, 辛權, 壬科). The runtime equals iztro in 40/40. |
| Profile knobs compared | 25 |

**Coverage model.** `supporting/COVERAGE_MODEL.md` is a proposal only. It is separate from the 168-cell index, and 0 supporting-star records are indexed.

**Evidence gains over wave 2.**

- Wave 2 had the 全書 placement chapter but never applied it (Qing WS2 L36–219, and the Ming 卷三, read by AI, for 天空/地劫, the 火鈴 starts and 旬空/截路). Wave 2's "no 全書 rule" claims are corrected in this packet, and wave 2 itself is unchanged.
- In the 全書, 天空 is the hour-placed star, the same position as the runtime Địa Không. The Ming half is still pending HW3-B-02.
- Rules for 昌曲, 輔弼, 魁鉞 (including 庚 = 丑未), 天馬 and 長生 are tagged as Qing only.

**Missing evidence.**

- Ming frames 75 and 78 are untranscribed.
- No witness read states the counting direction for Hỏa/Linh.
- Which of 寅/午 is Khôi for 辛 is unstated.
- The 反背 lists are unsettled (HW3-B-12).
- WS2 L52 丙丁 is probably a copy error (HW3-B-01).

## C. Temporal maturity

| Measure | Value |
| --- | --- |
| Calculation rows | 52: 9 Ming, 9 Qing, 11 both, 14 T1, 2 V1, 4 iztro, 3 runtime |
| Interpretation rows | 32: 16 Ming + Qing, 9 Qing, 6 T1, 1 Ming |
| Unsupported claims listed | 16 |

**Calculation rules backed by a source.**

- **Đại hạn.** The 全書 rule names the palace of the first decade (父母 or 兄弟). It gives **no starting age**, so no calendar year can be assigned under the 全書 alone.
- **Tiểu hạn.** Anchors and direction are attested.
- **Monthly rules, three distinct profiles:**
  - the 全書 斗君 counts from the flowing-year 太歲 palace;
  - T1 §8.35 Đẩu Quân counts from the natal Thái Tuế palace, as the runtime does;
  - T1 §10.4 lưu nguyệt hạn counts from the tiểu hạn palace. This is a separate rule, not a 斗君 rule.
- **喪門.** That it counts forward is an interpretive hypothesis. Whether it sits one or two palaces on is open.

**Interpretation rules.** A limit-scoped clause is tested against the natal stars of the palace the limit pointer occupies. The Ming and Qing texts differ for combo_24 and combo_27.

**Not attested in any source read.**

- Decadal or annual Tứ Hóa, and flying (飛星) 四化.
- Which hours count as day or night (TC-51). The runtime has no convention for it either.
- What 歲限 denotes (undefined).

## D. Source Review readiness

**BLOCKED: 0 of 19 candidates can enter formal Source Review** (the 16 from wave 2 plus 3 new temporal ones). Criteria 7 (profile compatibility) and 9 (independent reachable examples) are NOT_MET for every candidate. No criterion is MET anywhere.

**No score was raised in wave 3.** The one raise proposed in Phase 2 was combo_57 criterion 3. The audit reverted it: WS2 l.88 reads 逆向, and the 回 reading exists only in the AI-read Ming text.

| Candidate | MET / PARTLY / NOT_MET / N_A | Pack |
| --- | --- | --- |
| Tứ Hóa 壬 天府化科 | 0 / 5 / 2 / 3 | SR-C-03 (shortlist) |
| combo_41 | 0 / 5 / 5 / 0 | SR-C-08 (shortlist) |
| combo_07 Cự Nhật Đồng Cung | 0 / 5 / 5 / 0 | SR-C-07 (shortlist) |
| combo_57 Không Kiếp Giáp Mệnh | 0 / 5 / 5 / 0 | SR-C-06 (shortlist) |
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

**Examples.** The 8 packs hold 48 **proposed** examples: 18 positive, 12 negative and 18 boundary.

- Each example is derived from the source rule, not from engine output.
- Each was checked for reachability with the placement algebra; the audit found three unreachable ones, which were replaced.
- None is a golden case.

**Missing.**

- There is no formal review decision for any candidate.
- Human verification needs are listed in [HUMAN_REVIEW_QUEUE.md](HUMAN_REVIEW_QUEUE.md).
- The scoring rule itself awaits the standard owner (HW3-C-08).

## E. Gap progress (PR #83's 94 gaps)

Source: [GAP_PROGRESS.json](GAP_PROGRESS.json).

`wave3Contribution` records what this wave added to each gap's exact remaining question. Wave 2's state is kept beside it. The two are reported as a pair and not merged, because the labels are not a ranking.

| wave3Contribution | Gaps |
| --- | ---: |
| RESOLVED | **0** |
| MATERIAL_EVIDENCE_GAIN | 9 |
| NARROWED | 4 |
| HUMAN_VERIFICATION_REQUIRED | 5 |
| CODEX_HANDOFF | 6 |
| ACCESS_BLOCKED | 0 |
| STILL_OPEN (wave 3 added nothing) | 70 |

Wave 2's states are unchanged and kept beside these:

| Wave-2 state | Gaps |
| --- | ---: |
| RESOLVED_BY_SOURCE_EVIDENCE | 1 |
| MATERIAL_EVIDENCE_GAIN | 33 |
| PARTIALLY_NARROWED | 19 |
| HUMAN_VERIFICATION_REQUIRED | 17 |
| ACCESS_OR_RIGHTS_BLOCKED | 12 |
| CODEX_HANDOFF | 6 |
| STILL_OPEN | 2 |
| Other (2 STANDARDIZED_WITHOUT_NEW_EVIDENCE, 2 NOT_APPLICABLE) | 4 |

The cross-tabulation of the two is in `counts.crossTabWave2ByWave3`.

- **Resolved.** Wave 3 resolved no gap. Every new Ming reading is AI-only, and the structural proofs do not answer any gap's exact question.
- **Where wave 3 contributed.** 24 gaps, 16 of them formation gaps (16 of 41).
- **Audit adjustments.** Five labels were changed after the audit, each recorded in `leadAdjustment`. Three were lowered as inflated (FKA-FOR-21, FKA-TRM-003, FKA-TMP-001); two were aligned for consistency (FKA-FOR-44, FKA-FOR-50).

## F. Engineering handoff

There is one deduplicated handoff, [CODEX_HANDOFF.md](CODEX_HANDOFF.md), with 28 items:

- 10 on formations;
- 4 on supporting-star identity;
- 3 on brightness provenance;
- 2 on Tứ Hóa;
- 6 on temporal profiles;
- 2 on schema and index;
- 1 on validation, detailed in [CODEX_VALIDATOR_REQUEST.md](CODEX_VALIDATOR_REQUEST.md).

Six items are marked RUNTIME and need separate authorization; W3-F3 joins them if its operand set changes. Items that refine a wave-2 H-* item say "extends", and nothing PR #85 or #86 already did is repeated.

## G. Validation

See [VALIDATION.md](VALIDATION.md). It separates passing, failing and skipped checks, and engineering blockers from human or source blockers.
