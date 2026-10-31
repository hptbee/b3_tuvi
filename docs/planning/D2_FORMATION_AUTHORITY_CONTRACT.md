# D-2 decision contract: formation interpretive authority

**Contract identity:** `D2-FORMATION-AUTHORITY/v1`. **Status: `RECOMMENDED_PENDING_OWNER_ADOPTION`.** The machine-readable form is [d2-d4-d5-contracts.v1.json](d2-d4-d5-contracts.v1.json) (`contracts[0]`). Where the two differ, this text governs; any difference is a defect to fix before adoption.

**Prepared by:** an AI governance agent (Lead B, Claude Opus 5.5, `claude-opus-5-5`) at baseline `e30e0987`.

This contract adopts nothing. D-2 stays open, listed in `ownerDecisionsNotTaken` of the unblocking rulings ([M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md](M3_DOMAIN_BLOCKER_DECISION_PACKAGE.md) §3.12). Adoption needs a signed owner commit ([OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) §4).

## 1. Sources read

| Tag | Source | What it shows |
| --- | --- | --- |
| OPTIONS | [OWNER_DECISION_OPTIONS.md D-2](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-2-conflicting-formation-definitions) | Options D2-A, D2-B, D2-C (D2-C recommended there) |
| RESEARCH63 | [combination-research.json](../knowledge/combination-research.json) (version 1, 63 entries) | Decision tallies recounted here: AI_ACCEPTED 14 (formula MATCH 3, PARTIAL 6, CONFLICT 3, NOT_IMPLEMENTED 2), PASSAGE_NOT_LOCATED 39, CONFLICT 9, UNRESOLVED 1. `expertVerified: false` throughout. |
| DISCREPANCIES | [FORMATION_FORMULA_DISCREPANCIES.md](../knowledge/research/knowledge-wave-2/FORMATION_FORMULA_DISCREPANCIES.md) | 167 source-vs-runtime observations. For example combo_01: the source exclusion 無殺湊 (WS3:304, T1 p.57) is modelled by neither runtime layer. |
| FD | `backend/src/knowledge/semantics/formationsV3/definitions.js` | FD-01..FD-06 source-bound (Tân Biên, `tan-bien-retypeset-277-cover-1956`) and FD-P58 unsourced peer; conventions CONV-HOI-HOP-ZONE and CONV-HOP-CHIEU-ZONE `UNAPPROVED`; qualifier Q-19.5 `DIMINISHES` |
| STATUS | `backend/src/knowledge/semantics/formationsV3/status.js` | Seven structural statuses; `mergeReadings` never picks a winner; `capBySource` blocks positives without COMPLETE evidence |
| T1 19.5 | [nguyet-lang-thien-mon/span.txt](../knowledge/reviews/nguyet-lang-thien-mon/span.txt) | "rất cần phải xa lánh Tuần, Triệt, Sát tinh và Bại tinh … chiết giảm" with exemptions 19.2.9, 19.2.16 and 19.2.22, a strengthening clause for bright Sát, and "rất cần gặp Khoa, Quyền, Lộc … mới được toàn mỹ" |
| M5P3 | [M5_P3_ADAPTER_HANDOFF.md](../engineering/M5_P3_ADAPTER_HANDOFF.md) | The interpretation boundary, the FormationRef/StarUnitRef union and Rule E requirements 1–6 |

## 2. Decision

**Select D2-C, refined as D2-C/v1.** Every source reading is kept as its own `variant_of` definition, and no winner is chosen. Structural applicability is evidence only.

| Rejected | Reason |
| --- | --- |
| D2-A (runtime wins) | The runtime formula is not a source. It would silently settle 167 recorded discrepancies in favour of unsourced code. |
| D2-B (source wins) | There is no single settled source definition to let win: <ul><li>9 formations are `CONFLICT` because the cross-reviewers disagreed about the located passage.</li><li>39 have no passage located.</li><li>Every located definition rests on one secondary edition (the Tân Biên retypeset). None is expert-verified.</li></ul> Letting "the source" win would freeze one reviewer's reading and one edition as the school, and choosing a school is not delegated. (combo_54's CONFLICT is between its source span and the runtime formula. It is a reason to reject D2-A, not evidence that sources disagree with each other.) |

## 3. Rules

| Id | Topic | Rule |
| --- | --- | --- |
| D2-R1 | Definition identity | A definition is identified by `(formationId, definitionId, sourceId, editionId, locator, passageDigest, definitionDigest)`. Definitions never merge by name, alias or identical text. |
| D2-R2 | Source conflicts | Readings that disagree for a chart give `UNRESOLVED` (`SOURCE_DISAGREEMENT_OPEN`) or `CONTESTED` (`GENUINE_CONTRADICTION_READINGS`), and no winner is chosen. **A formation whose own definition is disputed is never positive, even when its readings happen to agree on a chart.** That covers four cases: <ul><li>its research decision is `CONFLICT`;</li><li>its `formulaComparison` is `CONFLICT`;</li><li>it has a non-null `readingRelation`;</li><li>it has an open dispute record.</li></ul> A structurally positive result becomes `UNRESOLVED` (`DEFINITION_DISPUTE`); negative results keep their status. (OPTIONS D2-C clause; this tightens the current `mergeReadings`, which returns a shared outcome.) |
| D2-R3 | **Structural APPLIES is not meaning** | `APPLIES` and `APPLIES_UNDER_CONVENTION` state only that a source-defined configuration is present. They grant no meaning, polarity, strength, grade, score or sentence. Meaning needs a separately reviewed interpretation unit bound to the `definitionDigest`, released under [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md). |
| D2-R4 | Breaking conditions | A defined, source-stated exclusion that matches gives `EXCLUDED`. An exclusion whose set, zone or stars the source leaves undefined always gives `UNRESOLVED` while the condition is not `NO_MATCH`. With the set undefined, nothing can show that the exclusion does not match, so it never defaults to `DOES_NOT_APPLY` or `APPLIES`. A breaking condition removes structural status only and never produces an adverse meaning. |
| D2-R5 | Qualifier effects | This rule keeps the current runtime behaviour (`evaluate.js:99-102`). A consulted qualifier that is `MATCH` or `UNRESOLVED` keeps the structural result `UNRESOLVED` (`QUALIFIER_EFFECT_REQUIRES_D2` / `QUALIFIER_UNRESOLVED`). A qualifier never raises a result to positive and never turns one into `EXCLUDED`. Its interpretive effect is `NOT_AUTHORIZED` until a successor qualifier-effect contract is adopted for that qualifier. Nothing is weakened, strengthened or graded. This applies to: <ul><li>T1 19.5 "chiết giảm" (weakening);</li><li>its exemption list;</li><li>its strengthening clauses (bright Sát, Khoa/Quyền/Lộc).</li></ul> Q-19.5's Sát tinh and Bại tinh sets are undefined, so FD-04 and FD-05 stay `UNRESOLVED` today. |
| D2-R6 | Formation vs star-unit peers | Formation results and natal star units are peers with no precedence. Neither suppresses, overrides, nets or re-weights the other, except through a source-stated relation bound by explicit `FormationRef`/`StarUnitRef` ids under an adopted Rule E contract (M5P3 requirements 1–6). Missing or unknown peers stay live or unknown, never absent. |
| D2-R7 | Formation-to-palace anchoring | A formation attaches only to the function palaces its definition lists as `anchors`. A physical branch is an operand, never a function palace. With several anchors, the result records which anchor matched. Opposite-palace or tam-hợp geometry never relocates a formation result. |
| D2-R8 | Unapproved formations and conditions | These are never positive (`capBySource`): PASSAGE_NOT_LOCATED (39), CONFLICT (9), UNRESOLVED (1), unsourced peers (FD-P58), and anything without COMPLETE evidence. A decisive `UNAPPROVED` convention gives `UNRESOLVED` (`CONVENTION_UNAPPROVED:<id>`), and non-decisive conventions are disclosed. |
| D2-R9 | Runtime change | A runtime formula change (`formulaV1.mjs`, `combinations.json`) needs one reviewed PR per formation that cites a located definition. This contract authorises none. |

## 4. Counterexamples (expected behaviour)

| Id | Case | Expected |
| --- | --- | --- |
| D2-CX1 | combo_54 Phủ Tướng Triều Viên: AI_ACCEPTED, `formulaComparison: CONFLICT` (no FD definition yet, so the case is prospective) | Never positive. A structurally positive result becomes `UNRESOLVED` (`DEFINITION_DISPUTE`); negatives keep their status. |
| D2-CX2 | FD-01 Tử Phủ at Dần (any chart) | `UNRESOLVED`. The readings REVIEW_A and REVIEW_B disagree (`SOURCE_DISAGREEMENT_OPEN`), and the exclusion "Sát" is an undefined set (`UNDEFINED_SOURCE_SET`). Not `EXCLUDED`, not `APPLIES`. |
| D2-CX3 | FD-04 Nguyệt Lãng Thiên Môn: Thái Âm at Mệnh/Hợi, Q-19.5 consulted | `UNRESOLVED` (`QUALIFIER_UNRESOLVED`, or `QUALIFIER_EFFECT_REQUIRES_D2` when Tuần/Triệt is present); effect `NOT_AUTHORIZED`; no "weakened" wording |
| D2-CX4 | FD-P58 Kình Đà Giáp Mệnh, geometry matches | Never positive; negatives carry `FORMULA_GEOMETRY_ONLY` |
| D2-CX5 | FD-06 Cơ Nguyệt Đồng Lương, where tam hợp and tam phương tứ chính disagree | `UNRESOLVED`, `CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE` |
| D2-CX6 | Formation APPLIES, and an adverse star unit is in the same palace | Both retained; no precedence, no netting, and no contradiction inferred from polarity |

## 5. Holds for engineering (now and after adoption)

- `D2_NOT_ADOPTED` stays on every result until a signed owner adoption exists.
- Every structural status keeps interpretation `UNAVAILABLE / OWNER_DECISION_BLOCKED`, content `null`, method `NONE` and publication `WITHHELD`, until a reviewed interpretation unit exists. Adoption does not lift this hold.
- Qualifier effects stay `NOT_AUTHORIZED`, and no result is attached outside its anchors.
- D2-R2's "disputed definition is never positive" is stricter than today's `mergeReadings`. Implementing it is a separate engineering PR; until then, the existing `capBySource` and `D2_NOT_ADOPTED` holds already keep every interpretation unavailable.

**What adoption unblocks:** registering source-scoped definitions as `variant_of` units and evaluating them structurally under these rules. It does not unblock meaning, prose or publication.

## 6. Owner action

A signed owner commit that states: "Adopt `D2-FORMATION-AUTHORITY/v1` as written" (or with named edits).
