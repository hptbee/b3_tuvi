# Engine compatibility of the Vietnamese editorial decisions (A8)

AI research only. No code, table, frozen file or protected text was changed or reproduced. No human or expert verification took place. A structural `MATCH` is diagnostic and is never interpretive approval. Every record carries `humanGateUnchanged: true`; c7 and c9 stay NOT_MET.

Machine-readable results: [DECISIONS.json](DECISIONS.json), [RUNTIME_IMPACT_MATRIX.json](RUNTIME_IMPACT_MATRIX.json), [SAFE_IMPLEMENTATION_CANDIDATES.json](SAFE_IMPLEMENTATION_CANDIDATES.json), [ESCALATIONS.json](ESCALATIONS.json).

## 1. Ranked unlock list

"Unlock" means: a candidate predicate becomes expressible by the Sprint 3B conditional evaluator. It does not mean sourced, approved or releasable. The 26 candidate specs hold 111 clauses (tags are an AI reading of each clause's `when` field; see Limits).

| Rank | Unlock | Gated by a sibling decision? | Clauses unlocked | New operand needed |
| --- | --- | --- | --- | --- |
| 0 | Already expressible with the 5 structural operators | no | 43 of 111 | none. The blocker is the evidence binding, not the engine |
| 1 | Zone operators (tam hợp, tam phương tứ chính, flank) | none of A1-A7 | 11 alone, up to 15 with ranks 3 and 4 | new contract operators. Semantics already exist in `conditionEval.js` |
| 2 | T1-scoped brightness operand (A3-R7 + Q-BR-01.C, provisional) | yes | 6 (7 with zones) | new profile-scoped operand on the M/V/Đ/B/H table |
| 3 | Identity-by-id for the two kong stars (A7 TXV-03/02) | yes, and blocked by ESC-A8-02 | 2 (5 with zones) | none in the evaluator; needs a reviewed binding table |
| 4 | Year-stem / year-branch fact | none | 8 (9 with zones) | new fact class; the public fact view exposes no birth data |
| 5 | Explicit per-spec star rosters (sát tinh, cát tinh) | none (policy: no universal roster) | 5 (13 with stems, 18 with zones) | none; each spec lists its own stars |
| 6 | A2 HW-10 (keep runtime table as the VN editorial row) | yes | 0 (1 with zones) | none; Hóa stars are catalog ids |
| 7 | A4 R10, A6 wording, A7 placement keep-decisions, A1 default retention | yes | 0 | none; they protect current behaviour (measured 0 change) |

Reading the table:
- Most decisions unlock almost nothing at the engine level. Their value is that no served row changes.
- The 14 source-text brightness clauses stay blocked **by the A3 decision itself** (same-profile binding). Only the T1 clauses benefit from rank 2.
- Rank 1 looks like the largest unlock but carries an interpretive risk: the word-to-zone mapping changes verdicts (section 4). A reviewed per-clause zone definition must come first.
- Six more T1 clauses are expressible today only by copying a hãm set into branch lists. That would duplicate a grade table and is not recommended.

## 2. What the evaluator does and does not accept

| Operand | State in `contract.js` | In `conditionEval.js` | After A1-A7 |
| --- | --- | --- | --- |
| `star_present`, `star_absent`, `same_palace`, `opposite`, `branch`, `and`, `or`, `not` | executable | yes | unchanged |
| `brightness` | `unresolved` | yes (leaf) | stays unresolved; a T1-scoped version is the only candidate (rank 2) |
| `tu_hoa` | `unresolved` | yes (leaf) | stays unresolved. Also unreachable today: `chartFacts.js` builds the chart without `lunarInfo`, so no star carries an association (probed) |
| `formation`, `r10`, `xian_gong` | `unresolved` | no | stay unresolved |
| `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split`, `marker` | absent | yes | absent. Bare name gives UNKNOWN_OPERATOR, with operand keys INVALID_CONDITION. Both fail closed |

- An unresolved operand inside an `or` with a satisfied sibling still returns `UNSUPPORTED` (probed). Existing tests do not pin this (SIC-01).
- Hóa stars are catalog ids (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`), so their presence is expressible and correct, but it reflects only the runtime table (P-VN-EDITORIAL).
- **Defect found (ESC-A8-03).** `tuan` and `triet` are accepted as star ids but the fact index ignores the Tuần/Triệt flags. When Mệnh carries the marker, `star_present` returns NO_MATCH and `star_absent` returns MATCH (both wrong). No production consumer exists, so the defect is latent.
- Profile: a condition profile is a registered `{sourceId, editionId, schoolId}`. P-VN-EDITORIAL is a labelled synthesis with none, so it can be a calculation convention but never an evidence profile.
- Release: `CONDITION_EVIDENCE_BINDING_MISSING` still applies to every non-staging use. Nothing here changes `RECORD_GRANTS` or `publicRelease`.

## 3. Formula V1 (63 rows), per decision family

Counts below come from the 63-row table in the matrix (categories can overlap). Baseline matches are on the measurement grid of 259,200 charts (60 years × 12 months × days 1-30 × 12 hours, gender 1; uniform, **not** a birth distribution).

**Recommended decisions: 0 chart or formula output changes.** Alternatives, measured:

| Alternative (A2) | Charts with any formula output change | Rows |
| --- | --- | --- |
| P-T1-TEXT-LAYER | 1,650 (0.64%) | 16 `tam_ky_gia_hoi` (1,536), 43 `giap_de_dang_khoa` (498) |
| P-QING-QUANSHU | 4,476 (1.73%) | 18 `khoa_minh_loc_am` (3,252), 43 (2,064) |
| P-MING-AI-READ | 6,354 (2.45%) | 18 (4,116), 43 (2,064), 24 `kinh_da_hiep_ky` (504), 37 `van_tinh_cung_menh` grade met/not_met (708) |
| P-SCOPED-QUANSHU | 0 (display unchanged; needs a second fact source, ESC-A8-04) | none |

A2 measured display impact (8.49% to 19.18% of a solar-calendar universe) but left formula impact unexecuted. The formula-level figure is roughly 5 to 13 times smaller, on a different universe; compare only as indications.

| Row group | Rows |
| --- | --- |
| Affected only under an alternative Tứ Hóa table | 16, 18, 24, 37 (grade), 43 |
| Consume Hóa stars, no change measured under any alternative | 8, 15 (grade), 17, 19, 22, 33 |
| Affected only under an alternative placement reading (A7, inherited measurements, not re-run) | 13, 18, 27, 35, 36, 43, 49, 63 |
| Read the M/V/Đ brightness marks (unchanged under all A3 options) | 33, 34, 54, 59 |
| Blocked operand (A3 OP-07) | 20 (DISABLED), 50 (INTERNAL_ONLY) |
| Disabled, not evaluated | 20, 25, 31, 42, 44, 52, 53, 56 |
| Special: grade rule differs from the source reading (section 4) | 15 |
| No decision operand | 30 rows |

`rulesV2.json` (58 rules) and the legacy `require_ham` path are shadowed: all 63 catalog names resolve through `formulaByName`, and the combination route passes no `useV2`. Brightness or Tứ Hóa decisions cannot reach them.

**School keys.** Only `vanTinhNham` (boxes change on 10% of charts) and `chuMenhBy` (the Chủ Mệnh label changes on 84.7%) affect any chart. All 9 keys leave formula output unchanged (86,400 charts). The other seven are inert labels.

## 4. ESC-A6-01: does the Thạch Trung grade rule transcribe 卷一 L663?

**No.** The committed material for L663 is a 6-code-point span (R850734-004 and -020, spanIndex 1; textSha256 `c3cc961b…efd8`), the line hash and length (35 code points), and the section heading. No protected text is reproduced here.

| Aspect | Code (`formulaV1.mjs:378-387`) | Committed L663 evidence |
| --- | --- | --- |
| Branch | Tí only | base formation and L661: Tí and Ngọ |
| Where the Hóa must sit | the Mệnh palace itself (`target`) | the tam phương zone |
| Khoa | not counted | named (with Lộc) |
| Quyền | counted | not named in the span |
| Sát clause | absent over tam phương tứ chính (7 stars incl. Hóa Kỵ) | not in the span; resembles the negative layer A6 places in 卷二 |
| Section | no gender condition | heading is the female-chart rhapsody |

Ruling (V1, ESC-A8-01): the rule is a B3 engineering predicate whose 108s source is uncaptured; the stored L663 covers both 子 and 午, places the host in 身命 and names no 權, 祿存 or sát clause. Which reading the product follows stays UNRESOLVED_CONFLICT (owner). From committed evidence only the zone and the missing Khoa are firm (Ngọ comes from L661); 29 of 35 code points are known by hash only here. The 108s article the rule cites (`sourceRef`) was never re-read in this packet, so the rule may be a faithful 108s transcription.

Measured (259,200 grid charts; formation = Cự Môn sole in Mệnh at Tí/Ngọ):
- formation 3,600 (1.39%); code grade `met` 36 (1.0% of formation).
- `gradeStatus` is a public DTO field (`combinationPublic.js:50`) on a public-eligible row.

| Reading tested | Verdict differs from code on (of 3,600) |
| --- | --- |
| Code with only the sát clause removed | 396 (11.0%) |
| Code with only Ngọ added | 36 (1.0%) |
| Code with only the location widened to tam hợp | 48 (1.3%) |
| S_A Khoa **and** Lộc, tam hợp, Tí/Ngọ | 126 (3.5%) |
| S_B same, tam phương tứ chính | 588 (16.3%) |
| S_C Khoa **or** Lộc, tam hợp | 1,638 (45.5%) |
| S_D any of Khoa/Quyền/Lộc, tam hợp | 1,854 (51.5%) |
| S_E same, tam phương tứ chính | 2,844 (79.0%) |
| S_F S_E plus the sát clause | 132 (3.7%) |

The code verdict is a strict subset of every "either" reading and disjoint from the "both" readings. Whatever the exact clause, the verdict would move for at least 3.5% of formation charts under the narrowest tested reading. Readings S_A..S_F are bracketed assumptions, **not** a transcription. Nothing is changed (`SEPARATE_PR_REQUIRED`); the question is escalated as ESC-A8-01. Product text must not cite L663 for the grade predicate.

## 5. Formation identities (63)

No id, name, state or profile changes. ACTIVE 29, VARIANT 24, DISABLED 8, INTERNAL_ONLY 2; 68 variant entries, 67 runnable; 9 rows have no default profile (20, 22, 25, 31, 42, 44, 52, 53, 56).

- **TXV-03 (kong stars).** Formula rows already bind by star id: Địa Không in 15 (grade), 23, 26, 37 (grade), 49, 57; Thiên Không only in 63 (UNRESOLVED_IDENTITY, non-public). Keeping the two ids separate needs no change. A name-bound mistake would alter only row 63 (A7: 1,848 of 103,680, non-public).
- **Collision (ESC-A8-02).** `KNOWLEDGE_PROJECTION_CONTRACT.md:291` says the adapter creates no alias merge or 天空→地空 mapping. A7 selects the equivalence tiankong_hour = Địa Không. It can only live in a new, reviewed binding table.
- combo_63 stays `school-specific`, non-public. combo_41 keeps `notASynonymOf`. combo_30 stays `sprint9c-span`.

## 6. Interpretation conflicts

The engine selects no winner. `contradictionResolution` returns `unresolved` with `winner: null`, and `SOURCE_CONFLICT` fails release closed. Chủ Mệnh keying, 閑宮 referent, R10 scope (SA-02) and TXV-09/13/15 stay unresolved in the engine; the VN editorial picks are research labels only.

## 7. Safe internal-only candidates

See [SAFE_IMPLEMENTATION_CANDIDATES.json](SAFE_IMPLEMENTATION_CANDIDATES.json). Six candidates (SIC-01..06) are test-only or script-only and behaviour-neutral. Five items are listed as not safe now (marker fix, new operands, the tiankong binding table, alternative-table data files, production-data relabels).

## 8. Limits

- The grid is uniform over lunar parameters. It is not a birth distribution and not A2's solar-calendar universe.
- Clause expressibility tags (111 clauses) are hand-assigned from the `when` field; a few clauses (CIS-A-16 c1, CIS-A-23 c1, CIS-A-25 c3) could move between same-palace and zone readings.
- A7's alternative-placement counts are inherited, with their own denominators. They were not re-run.
- Only the default formula profiles and the 67 runnable variants were measured. The route lets a client pick a variant name via `sourceProfile`; that switch is not a Tứ Hóa or school selector.
- The stored wikitext of 卷一 is not committed, so the unseen part of L663 cannot be examined.
- No HTTP request was executed; route behaviour is from code.
