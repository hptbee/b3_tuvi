# Source Review dossiers (Phase 1, CP2)

Data: [SOURCE_REVIEW_DOSSIERS.json](SOURCE_REVIEW_DOSSIERS.json). Examples: [EXAMPLE_PROPOSALS.json](EXAMPLE_PROPOSALS.json). Algebra: [reachability-algebra.mjs](reachability-algebra.mjs).

**State.** BLOCKED: 0 of 19 candidates can enter formal Source Review. Criteria 7 and 9 are NOT_MET for all 5 reassessed candidates.

The ten-criterion standard is `docs/knowledge/research/knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13-22 (ten criteria); Wave 3 scoring rule S1-S6 (knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md §3)`. The Wave 3 shortlist (rank share ≤ 0.375): tuhoa_nham, combo_41, combo_07, combo_57, NC-01. The other 14 candidates are not reassessed and remain BLOCKED as in Wave 3.

## Common findings

- The 天府 mirror rule is stated in the verse 安天府星訣 (docs/knowledge/research/fortune/modern-minor/review-context.txt:2463-2468: 丑卯相更叠，未酉互為根，往來午與戌，蹀躞子和辰，已亥交馳騁，同位在寅申). evidence-integration/STRUCTURAL_PLACEMENT_VERIFICATION.md:12 says the verses do not state it. Earlier packets are not edited; the correction is recorded here and in CODEX_PROPOSALS.md.
- The placement algebra (reachability-algebra.mjs) is encoded from the verses alone and self-checks the day-1 紫微 anchors, the mirror pairs, the 納音 worked examples and the 火鈴 worked example.
- Criterion 9 cannot be met by this track: every example here is researcher-written. The examples are now specified to the level of a full lunar birth input, so an independent designer can check or replace them.

## Tallies

Reassessed: 5. BLOCKED: 5. Eligible: 0. PRELIMINARY_AWAITING_SYNC: 4 (all cross-domain). Scores raised: 0. Downgrades proposed but not applied: 1.

| Pack | Candidate | Sync state | c1–c10 (unchanged from Wave 3) | MET/PARTLY/NOT_MET/N_A | Examples (reachable / structural) |
| --- | --- | --- | --- | --- | --- |
| SR-C-03 | tuhoa_nham | PRELIMINARY_AWAITING_SYNC | P P P – – – N P N P | 0/5/2/3 | 5 (5 / 0) |
| SR-C-06 | combo_57 | PRELIMINARY_AWAITING_SYNC | P P N P P N N P N N | 0/5/5/0 | 10 (8 / 2) |
| SR-C-02 | NC-01 | TEMPORAL_ONLY_NO_SYNC_NEEDED | P P P P N N N P N N | 0/5/5/0 | 7 (6 / 0) |
| SR-C-07 | combo_07 | PRELIMINARY_AWAITING_SYNC | P P P N P N N P N N | 0/5/5/0 | 8 (7 / 1) |
| SR-C-08 | combo_41 | PRELIMINARY_AWAITING_SYNC | P P N P P N N P N N | 0/5/5/0 | 6 (5 / 1) |

Key: P = PARTLY, N = NOT_MET, – = N_A.

## SR-C-03: Tứ Hóa 壬 row: 天府化科 (全書 profile variant, natal)

Wave 3 pack: `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:2675`. Status **BLOCKED**, sync state **PRELIMINARY_AWAITING_SYNC**.

**Criterion 7 (profile compatibility): NOT_MET.**

- QUANSHU_TU_HOA: 全書 row 壬梁紫府武 (W1-K L10, AI; WS2 l.82)
- NANPAI: 壬梁紫左武, which the iztro page itself labels 南派 (docs/knowledge/research/fortune/modern-minor/review-context.txt:2533, :2535)
- runtime: backend/src/data/tuHoaMap.json key "8" = Thiên Lương, Tử Vi, Tả Phù, Vũ Khúc (engineering observation, not evidence)

The two rows cannot both be the default. The candidate is compatible only as a separately named, birth-stem-keyed natal profile. The new attributable point is that the iztro page names its own row 南派, so the runtime row is a school variant, not the 全書 text. That narrows c1/c7 but decides nothing: no profile selector exists and no review decision exists. In 22,968 of 25,056 壬 inputs (91.7%) 天府 and 左輔 sit in different palaces, so the 化科 palace differs between profiles (example B1). The two agree at palace level only in 2,088 inputs (B2, exactly 1/12).

**Criterion 9 (independent reachable designs): NOT_MET.** Examples P1, N1, B1, B2 and N2 are reachable or abstract. B1 is the only discriminating design. All are researcher-written, so c9 stays NOT_MET.

**New findings.**

- iztro labels its 四化 row 南派 (review-context.txt:2535): attributable evidence that the runtime row is a named variant
- Wave 3 E3 (co-location) is now checked: reachable in 2,088 inputs

**Exact blockers (carried from Wave 3).**

- c7 profile compatibility: no formal review decision for this scope
- c9 independent designs: no independent positive/negative/boundary design

## SR-C-06: Không Kiếp Giáp Mệnh (Qing scope)

Wave 3 pack: `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:2798`. Status **BLOCKED**, sync state **PRELIMINARY_AWAITING_SYNC**.

**Criterion 7 (profile compatibility): NOT_MET.**

- QUANSHU_QING (IZ3 L532)
- placement 劫 = 亥 + hour, 空 = 亥 − hour: W1-K L60-63 (AI) = docs/knowledge/research/fortune/modern-minor/review-context.txt:2504, which names the star 地空亡
- runtime star label Địa Không (B: 天空 = runtime Địa Không for the Qing scope; Ming half HW3-B-02)

The placement is the same in every witness read, so the flank geometry is profile-independent: exactly four (命, hour) pairs (亥/丑, 亥/亥, 巳/巳, 巳/未). The operand identity 天空 versus 地空 is profile-dependent, and so are the AI-only Ming exceptions. No review decision exists.

**Criterion 9 (independent reachable designs): NOT_MET.** Four positives (P1–P4) cover all four flank pairs; two sitting negatives (N1, N2) and one structural negative (S1) are proven; the printed example (B1) is shown to be unreachable. The researcher wrote all of them, so c9 stays NOT_MET.

**New findings.**

- Structural proof: 劫 + 空 ≡ 10 (mod 12) for every hour, so a flank needs 2·命 ≡ 10, i.e. 命 at 巳 or 亥 only
- New ambiguity: 夾忌亦兇 can mean 忌 inside the flanked 命 or 忌 as a flanking star. Wave 3 E6 assumed the first
- Wave 3 E1 (month 11, 丑 hour) and E6 (甲 year, 紫微 寅 on day 6) are reproduced by the algebra; agreement raises no score

**Exact blockers (carried from Wave 3).**

- c3 operands: 空 operand: the printed example conflicts with the placement rule (in-scope rival)
- c6 exclusions: exceptions (羊陀空劫不並臨, 三方遇權祿) only in W1 F L39-40 (AI)
- c7 profile compatibility: no formal review decision for this scope
- c9 independent designs: no independent positive/negative/boundary design
- c10 predicate-affecting ambiguity: source example 命安在亥宮，劫在子宮，空在亥宮 contradicts the placement rule (A/B); precedence of exceptions

**Proposed downgrade (not applied).** 5 modifiers: PARTLY → NOT_MET. Basis: 夾忌 attachment is undefined (researcher inference from IZ3 L532 itself).

## SR-C-02: Tiểu hạn anchor and direction (全書; ages excluded)

Wave 3 pack: `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:2946`. Status **BLOCKED**, sync state **TEMPORAL_ONLY_NO_SYNC_NEEDED**.

**Criterion 7 (profile compatibility): NOT_MET.**

- QUANSHU_CLASSICAL_MINOR_ANCHOR (WS2 limits L9-10; W1-K L83-85 AI)
- iztro verse docs/knowledge/research/fortune/modern-minor/review-context.txt:2439-2443 (same lineage, same anchors)
- T1 / iztro age-1 convention

The anchors and the direction agree across MING, QING, T1 and iztro. The age attached to the anchor does not: 全書 is silent, while T1 and iztro use age 1. The candidate is compatible only as anchor-and-direction without ages. No review decision exists.

**Criterion 9 (independent reachable designs): NOT_MET.** Six abstract examples. Each derived sequence equals its expected value; the age boundary (B2) stays undetermined. The researcher wrote them, so c9 stays NOT_MET.

**New findings.**

- No new source evidence; the examples are made exhaustive over the four triads and both directions

**Exact blockers (carried from Wave 3).**

- c5 modifiers: age on the anchor and step
- c6 exclusions: 童限 handover
- c7 profile compatibility: no formal review decision
- c9 independent designs: no independent design
- c10 predicate-affecting ambiguity: age on the anchor

## SR-C-07: Cự Nhật Đồng Cung (Qing scope, same palace)

Wave 3 pack: `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:3087`. Status **BLOCKED**, sync state **PRELIMINARY_AWAITING_SYNC**.

**Criterion 7 (profile compatibility): NOT_MET.**

- QUANSHU_QING (IZ3 L424-431)
- MING (AI) W1-F L106-108 with grades and exclusions
- brightness: 太陽 at 申 is hãm in T1 (runtime) but 得地 in W2 L167 (BRIGHTNESS_SOURCE_MATRIX.md:204, :216)

Placement is profile-independent: the pair shares a palace only at 寅 or 申, as proven from the verses. Three things are profile-dependent: (a) the 四殺/劫空 exclusion roster (Ming, AI-only); (b) the 太陽 brightness at 申, which a 多方論日忌陷 reading would make decisive; (c) whether the opposite-palace and 巳/亥 clauses belong to the same formation. No review decision exists.

**Criterion 9 (independent reachable designs): NOT_MET.** Two clean positives (寅, 申) with no 羊陀火鈴劫空 in 命 and no 化忌 on the pair; two negatives (opposite palace, trine); three boundaries (陀羅, 太陽化忌, 巳/亥 opposition); one structural negative. The researcher wrote them, so c9 stays NOT_MET.

**New findings.**

- IZ3 L429-430 and W1-F L107-108 (AI) grade the 巳/亥 opposition (日巳巨亥 favourable, the reverse unfavourable). This is a third relation in the same block, which strengthens the c4 blocker
- Wave 3 E4 (乙 year, 紫微 巳 on day 8) is reproduced

**Exact blockers (carried from Wave 3).**

- c4 endpoints: same-palace vs opposite-palace clauses (IZ3 L424-428)
- c6 exclusions: W1 無劫空四殺 (AI); roster agreed by B for 四殺 only
- c7 profile compatibility: no formal review decision for this scope
- c9 independent designs: no independent positive/negative/boundary design
- c10 predicate-affecting ambiguity: see SOURCE_REVIEW_READINESS and Phase 1 notes

## SR-C-08: Kình Dương Nhập Miếu — WS1 定貴局 sub-scope (the catalog combo_41 "Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)" also covers Ngọ)

Wave 3 pack: `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json:3224`. Status **BLOCKED**, sync state **PRELIMINARY_AWAITING_SYNC**.

**Criterion 7 (profile compatibility): NOT_MET.**

- QUANSHU_QING WS1 l.843
- 擎羊 = 祿存 + 1 (docs/knowledge/research/fortune/modern-minor/review-context.txt:2512-2516)
- docs/knowledge/schools.json:75 variant calc-thien-luong-loc-kinh-da: the Thiên Lương school may place Lộc/Kình/Đà differently

Under the baseline placement 擎羊 reaches 辰戌丑未 only for 乙 (辰), 辛 (戌), 癸 (丑) and 丁/己 (未). A registered school variant may move 擎羊, so even the branch set is profile-dependent. The 吉 roster is undefined in every profile. No review decision exists.

**Criterion 9 (independent reachable designs): NOT_MET.** Two positives are conditional on the 吉 roster; two negatives (branch, not sitting); one boundary (no candidate 吉 in 三方四正); one structural negative. All positives are conditional, so no unconditional positive design is possible yet. c9 stays NOT_MET.

**New findings.**

- The school-variant dependency (schools.json:75) is new for this candidate

**Exact blockers (carried from Wave 3).**

- c3 operands: 遇吉 roster undefined
- c6 exclusions: no exclusion stated (silence, rule S3)
- c7 profile compatibility: no formal review decision for this scope
- c9 independent designs: no independent positive/negative/boundary design
- c10 predicate-affecting ambiguity: 馬頭帶劍 definitions (HW3-A-04) bear on scope
