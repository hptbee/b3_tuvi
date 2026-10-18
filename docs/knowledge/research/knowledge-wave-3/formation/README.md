# Wave 3, Track A: classical formation adjudication

This track turns wave 2's 167 source-vs-runtime observations into a source-scoped decision framework for all 63 formations. It is research only. No runtime file, catalog, formula, claim or earlier packet is changed. `expertVerified` is never set, and no golden case is declared. Every W1 (Ming print) reading is an AI transcription and has not been human-verified.

## Checkpoint status

| Checkpoint | State |
| --- | --- |
| A0 inputs (contract, wave-2 packet, PR #86 FORMATION_REMEDIATION.md, read-only formulaV1/combinations.json) | done |
| A1 structural model and reachability of formulaV1 variants | done (`counts.mjs`; scratch engine sweep of 10,080 charts) |
| A2 adjudication of all 63 formations | done |
| A3 triage of all 167 observations | done |
| A4 high-impact conflicts and predicate specifications | done |
| A5 human review requests, Codex proposals, self-critique | done |
| Validation | the 3 JSON files parse; LF only; `counts.mjs` runs from the repository root; write scope limited to this directory |

**Last completed unit:** A5. **Remaining:** none for this checkpoint. Follow-up depends on Agents B and C and on human review (below).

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

- **Adjudication.** Spec possible: YES_SOURCE_SCOPED 37, PARTIAL 16, NO 10. Semantic clarity: DEFINED 25, PARTLY_DEFINED 20, UNDEFINED 8, AMBIGUOUS 5, CONTRADICTORY 5. Runtime predicate class: SOURCE_VARIANT 23, EXACT_NAMED 16, MODERN_CONVENTION_ONLY 8, NOT_FOUND 5, UNRESOLVED 5, PARTIAL_CONDITION 4, RELATED_DIFFERENT_SEMANTICS 1, VIETNAMESE_AUTHORED_ONLY 1. One title class changed from wave 2 (combo_20).
- **Triage (167).** SOURCE_VARIANT_PROFILE_DIFFERENCE 78, CATALOG_TEXT_ONLY 33, RUNTIME_DEVIATES_FROM_ALL_SOURCES 19, STRUCTURAL 14, SOURCE_CONFIRMS_RUNTIME 10, UNRESOLVED 5, ALREADY_HANDLED_BY_PR86 4, NEEDS_HUMAN_READING 4, DUPLICATE_OF 0. By priority: P1 58, P2 85, P3 24.
- **Specs.** 45 proposals covering 43 formations (7 PARTIAL). There are 13 human review requests.

## Evidence paths

- Wave 2: `../../knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json`, `FORMATION_FORMULA_DISCREPANCIES.md`, `OPERAND_TERMINOLOGY_COLLATION.json`, `w1-transcriptions/*.txt` (cited as W1 X:line).
- PR #86: `docs/engineering/quality/FORMATION_REMEDIATION.md`. Sprint 9C spans: `docs/knowledge/research/sprint-9c/passages/`.
- IZ3: `docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`.
- Runtime, read only: `backend/src/data/formulaV1.mjs`, `backend/src/data/combinations.json`, `backend/src/engine/ruleEngine.js`.

## Cross-domain dependencies

On **Agent B** (supporting stars, brightness, Tứ Hóa):

1. **The 殺 / 四殺 operand set.** W1 D:23 and WS1:247 give 羊陀火鈴, with 劫空 outside. Blocks the exclusions of combo_01, 11, 19, 20, 34, 40, 43 and 54, and combo_49 itself.
2. **天空 / 地空 / Thiên Không identity (H-S3).** Blocks combo_23, 31, 57 and 63, and 兩重華蓋 (combo_17).
3. **空亡 / 截路空亡 / Tuần; 正 vs 傍 Triệt (H-S4).** Bears on combo_19, 26 and 45.
4. **刑 and 忌 per clause** (擎羊/天刑; 化忌/陀羅). Bears on combo_22, 29 and 48. Also 天刑 placement for PS-A-35.
5. **Tứ Hóa table variants (庚, 壬; HW-01).** Bear on combo_15, 16, 18, 33, 43 and 44, including which stems put Quyền/Lộc on Tử Vi.
6. **Brightness tables.** Hỏa/Linh (combo_13, 14), Cự Môn 陷 (combo_49), Thiên Cơ (combo_47), the luminary 反背 lists (combo_30; two conflicting W1 lists).
7. **The Khôi/Việt Canh variant (H-S7).** Changes the stem reach of combo_35.
8. **耗 identity** for 文耗 (combo_56).

On **Agent C** (temporal, Source Review):

1. **Day/night birth boundary** for 合局 conditions: combo_09, 10 and 61 (PS-A-07, 08, 42); the 日月同垣 qualifier (combo_38).
2. **Limit-scope evaluation** (限至 / 二限): combo_21, 27 and 25 (limit variant), and 命歲 in combo_24.
3. **Source Review readiness.** Specs resting on single AI-read W1 commentary (PS-A-03, 04, 13, 15, 18, 20, 21, 26, 27, 33, 34) cannot enter Source Review until HW3-A or HW-04 checks are done.

## Open questions

- Which profile each catalog title binds to (HW3-A-01, 02, 04): a policy question for the domain lead (HW-10).
- The unsatisfiable defaults (combo_30, combo_48): what Codex does with an ACTIVE/VARIANT default that can never match (C-A1).
- Research CI: since PR #85 a packet with JSON or MJS expects `validate*.mjs` and `*.test.mjs`, which this track may not add (C-A10).
