# Wave 3, Track A: classical formation adjudication

This track turns wave 2's 167 source-vs-runtime observations into a source-scoped decision framework for all 63 formations. It is research only. No runtime file, catalog, formula, claim or earlier packet is changed. `expertVerified` is never set, and no golden case is declared. Every W1 (Ming print) reading is an AI transcription and has not been human-verified.

## Checkpoint status

| Checkpoint | State |
| --- | --- |
| A0 inputs (contract, wave-2 packet, PR #86 FORMATION_REMEDIATION.md, read-only formulaV1/combinations.json) | done |
| A1 structural model and reachability of formulaV1 variants | done (`counts.mjs`) |
| A2 adjudication of all 63 formations | done |
| A3 triage of all 167 observations | done |
| A4 high-impact conflicts and predicate specifications | done |
| A5 human review requests, Codex proposals, self-critique | done (committed by the Lead as 2359199) |
| A6 fix round: critic findings M1–M3, MINOR 1–10, NITs; Agent B inputs (9ed09d1) and the Lead correction | done; see SELF_CRITIQUE.md, "Fix round" |
| Validation | the 3 JSON files parse; LF only; `counts.mjs` runs from the repository root and matches the MD/JSON; write scope limited to this directory; no git commands in A6 |

**Last completed unit:** A6. **Remaining:** none for this checkpoint. Follow-up depends on Agent B, Agent C and human review (below).

## Files

| File | Content |
| --- | --- |
| [FORMATION_ADJUDICATION.json](FORMATION_ADJUDICATION.json) / [.md](FORMATION_ADJUDICATION.md) | 63 entries: title class and runtime-predicate class, sourceSupport and semanticClarity recorded separately, operands, relation, conditions, per-profile comparison (Ming W1 / Qing / T1 / modern), read-only runtime comparison, structural checks, gaps, spec possibility, unverified claims |
| [OBSERVATION_TRIAGE.json](OBSERVATION_TRIAGE.json) | 167 observations (ids combo_XX-oN in file order) with category, kind, priority, disposition and evidence; overlaps |
| [HIGH_IMPACT_CONFLICTS.md](HIGH_IMPACT_CONFLICTS.md) | combo_17, 20, 38, 41, 48, 49 and 53 in depth, plus combo_30 and combo_58 |
| [PREDICATE_SPECIFICATIONS.json](PREDICATE_SPECIFICATIONS.json) / [.md](PREDICATE_SPECIFICATIONS.md) | 45 profile-scoped PROPOSALS with majors-only reachability |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW3-A-01…13 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | C-A1…10 (leaving out what PRs #85 and #86 did) |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | the adversarial pass, fixes made, corrections to wave 2, residual weaknesses |
| [counts.mjs](counts.mjs) | read-only; prints every count, the placement invariants and the formulaV1 reachability |

## Counts (from counts.mjs)

- **Adjudication.** Spec possible: YES_SOURCE_SCOPED 37, PARTIAL 16, NO 10. Semantic clarity: DEFINED 25, PARTLY_DEFINED 20, UNDEFINED 8, AMBIGUOUS 5, CONTRADICTORY 5. Runtime predicate class: SOURCE_VARIANT 24, EXACT_NAMED 15, MODERN_CONVENTION_ONLY 8, NOT_FOUND 5, UNRESOLVED 5, PARTIAL_CONDITION 4, RELATED_DIFFERENT_SEMANTICS 1, VIETNAMESE_AUTHORED_ONLY 1. One title class changed from wave 2 (combo_20).
- **Triage (167).** SOURCE_VARIANT_PROFILE_DIFFERENCE 80, CATALOG_TEXT_ONLY 33, RUNTIME_DEVIATES_FROM_ALL_SOURCES 17, STRUCTURAL 14, SOURCE_CONFIRMS_RUNTIME 10, UNRESOLVED 5, ALREADY_HANDLED_BY_PR86 4, NEEDS_HUMAN_READING 4, DUPLICATE_OF 0. By priority: P1 58, P2 85, P3 24. Flag UNSATISFIABLE_DEFAULT on combo_30-o2 and combo_48-o1. Category definitions are in the JSON meta.
- **Specs.** 45 proposals covering 43 formations (7 PARTIAL). There are 13 human review requests.

## Evidence paths

- Wave 2: `../../knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json`, `FORMATION_FORMULA_DISCREPANCIES.md`, `OPERAND_TERMINOLOGY_COLLATION.json`, `w1-transcriptions/*.txt` (cited as W1 X:line).
- PR #86: `docs/engineering/quality/FORMATION_REMEDIATION.md`. Sprint 9C spans: `docs/knowledge/research/sprint-9c/passages/`.
- IZ3: `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`.
- Runtime, read only: `backend/src/data/formulaV1.mjs`, `backend/src/data/combinations.json`, `backend/src/engine/ruleEngine.js`.

## Cross-domain dependencies

Positions after Agent B's packet (`../supporting/`, commit 9ed09d1) and the Lead's correction. Witness tags: **Q** = Qing (WS*; IZ3/W2 are copies of the same family); **M-AI** = Ming W1 read by AI only; **T1**; **mod** = modern span. Each item has one position: AGREE_WITH_B, DISAGREE or STILL_DEPENDENT.

| # | Item | Formations | B record | Witnesses | Position |
| --- | --- | --- | --- | --- | --- |
| 1 | 四殺 = 羊陀火鈴, with 劫空 outside | 49; exclusions of 01, 11, 19, 20, 34, 40, 43, 54 | PROFILE_COMPATIBILITY knob 「四殺 roster」 | Q (WS3:302, WS1:247); M-AI (D:23); T1 p.89 (B: T1 rosters inconsistent) | AGREE_WITH_B on the 全書 roster. STILL_DEPENDENT for the generic 殺 in 無殺 clauses (01, 11, 20, 40, 43, 54), which may be wider than 四殺. |
| 2 | 全書 天空 = the hour star = runtime Địa Không; Thiên Không (Thái Tuế + 1) is T1/iztro only | 23, 31, 57, 63; 兩重華蓋 (17) | SUPPORTING_STAR_SEMANTICS tiankong_hour, tiankong_year; HW3-B-02, HW3-B-09 | Q (WS2 L88–90); M-AI (K:61–63) | AGREE_WITH_B, still subject to HW3-B-02. combo_23: the formulaV1 空 operand is then right, and only its added Địa Kiếp is unsupported. combo_57: the formulaV1 operands are then the 全書 ones. |
| 3 | 半天折翅 = 劫空 both in 命 | 31 | SUPPORTING_STAR_SEMANTICS dijie; HW3-B-08 | M-AI (G:40 names 天空 坐守 with hour examples; shisi A/B:15 says 劫空俱在命; A and B are two AI reads of one passage) | AGREE_WITH_B. The G:40 hour examples are the hours at which the hour 空 and 劫 both fall in Mệnh (Tỵ/Hợi), so the two Ming loci agree. |
| 4 | combo_57 flank possible only for Mệnh 亥/巳; the 卷五 example contradicts the book's own placement example | 57 | SUPPORTING_STAR_SEMANTICS dijie / tiankong_hour | Q + M-AI | AGREE_WITH_B (counts.mjs gives the same result). |
| 5 | 祿馬交馳: same palace in the 全書, opposite palace in T1 | 19 | PROFILE_COMPATIBILITY knob 「祿馬交馳 geometry」 | Q (WS1:419); M-AI (C:86); T1 p.42 | AGREE_WITH_B. |
| 6 | 庚 Khôi/Việt = 丑/未 (= runtime); T1 午/寅 | 35, 59 | PROFILE_COMPATIBILITY knob 「天魁/天鉞, 庚 stem」 | **Q only (WS2)**: QING_WS2_ONLY; the Ming frames are untranscribed | AGREE_WITH_B, recorded as QING_WS2_ONLY, not as 全書. The stem reach of combo_35 holds for the WS2/runtime table. |
| 7 | 魁鉞 flank only 辰/戌 | (35 related; 夾貴) | being re-qualified by B (WS2 L52 丙丁猪狗 vs M-AI F:30) | Q vs M-AI | STILL_DEPENDENT. Track A states no 魁鉞-flank result. |
| 8 | 左右同宮 only at 丑 (month 10) / 未 (month 4); the 辰戌 cases are opposite-palace; the Ming note is consistent and the Qing note garbled | 36 | SUPPORTING_STAR_SEMANTICS.md:29; HW3-B-05 | M-AI (E:170); Q (WS3:582) | AGREE_WITH_B. B's packet cites both HW3-B-05 and HW3-B-09 for this note (SUPPORTING_STAR_SEMANTICS.md:111); Track A cites HW3-B-05, whose frame matches. |
| 9 | Hỏa/Linh start and counting direction | 13, 14 | PROFILE_COMPATIBILITY knobs 「火星/鈴星 start, 亥卯未 years」 and 「火星/鈴星 counting direction」 (CONFLICT) | no source read states the 全書 direction | STILL_DEPENDENT. |
| 10 | 截路空亡 / 旬空; 正 vs 傍 Triệt | 19, 26, 45 | PROFILE_COMPATIBILITY knobs 「截路空亡 (Triệt) pairs」, 「旬中空亡 (Tuần)」 and 「馬 + 空亡」 | Q (WS2); M-AI (C f55 R) | AGREE_WITH_B on the placements. STILL_DEPENDENT on 正/傍 and on what 空亡 means in combo_45. |
| 11 | 刑 / 忌 per clause; 天刑 placement | 22, 29, 48 | SUPPORTING_STAR_SEMANTICS tianxing | Q; M-AI | STILL_DEPENDENT. Track A keeps one record per clause. |
| 12 | Tứ Hóa variants (庚, 壬) | 15, 16, 18, 33, 43, 44 | TU_HOA_VARIANT_MATRIX | M-AI vs Q vs T1 | STILL_DEPENDENT (HW-01). |
| 13 | Brightness: Cự Môn 陷, Thiên Cơ, 反背 lists | 30, 47, 49 | BRIGHTNESS_PROVENANCE | Q; M-AI | STILL_DEPENDENT. |
| 14 | 耗 identity (文耗) | 56 | SUPPORTING_STAR_SEMANTICS dahao / xiaohao | Q; M-AI | STILL_DEPENDENT. |
| 15 | Wave 2's "no 全書 placement rule" claims for 天空/地劫, 火鈴, 昌曲, 魁鉞 and 旬空 are wrong | all | SUPPORTING_STAR_SEMANTICS.md §1 | Q (WS2 L36–219); M-AI (K) | AGREE_WITH_B. No Track A entry relied on those claims. The placement model in counts.mjs uses rules that B records as equal to the runtime, with these witness scopes: Kình/Đà = Lộc Tồn ±1 in Ming and Qing; the 天馬 triad, the 祿存 stem list and Tả/Hữu by month QING_WS2_ONLY (knobs 「天馬, 祿存, 擎羊/陀羅 placement」 and 「左輔/右弼 placement (month)」); the hour-placed 空/劫 in Ming (AI) and Qing. |

There are no DISAGREE positions.

On **Agent C** (all STILL_DEPENDENT):
- the day/night birth boundary for the 合局 conditions (combo_09, 10, 61; PS-A-07, 08, 42) and the 日月同垣 qualifier (combo_38);
- limit-scope evaluation (combo_21, 25, 27; 命歲 in combo_24);
- Source Review: specs resting on single AI-read W1 commentary (PS-A-03, 04, 13, 15, 18, 20, 21, 26, 27, 33, 34) cannot enter Source Review until HW3-A or HW-04 checks are done.

## Open questions

- Which profile each catalog title binds to (HW3-A-01, 02, 04): a policy question for the domain lead (HW-10).
- The unsatisfiable defaults (combo_30, combo_48): what Codex does with an ACTIVE/VARIANT default that can never match (C-A1).
- Research CI: since PR #85 a packet with JSON or MJS expects `validate*.mjs` and `*.test.mjs`, which this track may not add (C-A10).
