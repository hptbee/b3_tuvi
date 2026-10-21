# G: shadow evaluation and claim condition adapter (internal, not wired)

**Gate:** `internal-shadow-evaluation/v1`. **Adapter:** `claim-condition-adapter/v1`. **Status:** internal engineering tooling on branch `claude/shadow-eval` from main `9d3e1e4` (Semantic Engine V1), 2026-10-21, AI engineering (model `claude-opus-5-5`). It is not an owner decision, Source Review score, human or expert verification, approval or release. It changes no claim, `interpretation-claims.json`, eligibility rule, `releasePermission`, `RECORD_GRANTS`, `pipeline.js`, `publicAnalysis.js`, route, `app.js`, Tứ Hóa or calendar code. R-CO, R-ZONE, tails, owner sex and brightness are never active here.

Inputs: [A condition](A_CONDITION.md) (the engine evaluated), [F diagnostics](F_DIAGNOSTICS.md) (how the runtime gate is read without changing it), [CODEX_HANDOFF.md](CODEX_HANDOFF.md) (cohort counts).

## 1. Files

| File | Role |
| --- | --- |
| `backend/src/knowledge/semantics/claimConditionAdapter.js` | `adaptClaimCondition`, `adaptConditionTree`, `CLAIM_CONDITION_ADAPTER_VERSION` |
| `backend/src/knowledge/semantics/shadow.js` | `runShadowEvaluation`, `SHADOW_GATE`, `SHADOW_CLASSIFICATIONS` |
| `backend/test/shadowEvaluation.test.mjs` | tests (11) |

Nothing under `backend/src` or `backend/scripts` outside these two files refers to either of them (tested). `shadow.js` imports the unchanged `interpretChart` (which calls `claimEligibility`), the unchanged formula runtime `evaluateNormalizedFormulas`, `condition.js` and the adapter. The pipeline imports nothing from here, so the shadow cannot reach legacy or public output.

## 2. Adapter `claim-condition-adapter/v1`

```js
adaptClaimCondition(claim)
// { status: 'ADAPTED', version, node, placeholders }        semantic-condition/v1 tree
// { status: 'FORMULA_BOUND', version, formula }              { catalogId, target, sourceProfile, yearStem }
// { status: 'UNSUPPORTED', version, reasons, problems }      reasons: sorted codes; problems: [{ path, op, code }]
```

Pure and deterministic. It reads own data properties only, copies every value with `copyData` (getters, cycles and non-plain objects give `INVALID_INPUT`), and returns a deep-frozen object.

**Claim level.**

| Claim shape | Result |
| --- | --- |
| `conditionTree` and none of `formulaCatalogId`, `yearStem`, `conditions`, `relatedStars`, `rule` | the tree is translated (ADAPTED or UNSUPPORTED) |
| `conditionTree` plus any of those | UNSUPPORTED `MIXED_CONDITION_SOURCES`: the runtime would apply them too, so the tree alone is not the whole condition |
| no tree, `formulaCatalogId`, none of `conditions` / `relatedStars` / `rule` (the runtime's formula-as-condition case) | FORMULA_BOUND. Requires exactly one function palace in `relatedPalaces`, an id-shaped catalog id, and a `yearStem` from `THIEN_CAN` if present. The grammar has no formula or year-stem operand, so the binding is returned as data; it is never mapped to a source condition |
| no tree, no formula | UNSUPPORTED `LEGACY_CONDITION_PATH_NOT_ADAPTED` (relatedStars / conditions / rule) or `NO_CONDITION` |
| not a plain object, no `claimId` | UNSUPPORTED `INVALID_CLAIM` |

**Tree translation** (runtime form of `conditionEval.js` to the contract form of `conditional/contract.js` plus `host_stars`):

| Runtime node | Semantic node |
| --- | --- |
| `{op: and\|or, items}`, `{op: not, item}` | same, exact keys only |
| `{op: star_present\|nhi_hop, target, star}` | `{op, target, starId}` |
| `{op: star_absent, target, star}` or with `zone: 'target'` | `{op: star_absent, target, starId}`; any other zone `UNSUPPORTED_ZONE` |
| `{op: same_palace\|opposite\|tam_hop\|tam_phuong_tu_chinh, target, stars}` (1..8) | `{op, target, starIds}` |
| `{op: flank_split, target, stars}` (exactly 2) | `{op, target, starIds}` |
| `{op: branch, target, branches}` | `{op, target, branchIds}` (1..12) |
| `{op: brightness, target, star, marks}`, `{op: tu_hoa, target, hoa, source}` | `{op: 'unresolved', operand: 'brightness'\|'tu_hoa'}` after the names and shape are checked. The placeholder is always UNRESOLVED; nothing is evaluated or defaulted |
| `marker` | `NO_CONTRACT_OPERAND` |
| anything else | `UNKNOWN_OPERATOR` |

- **Star names** must be an exact catalog display name (`resolveStar` known, `canonicalName === name`, no brightness suffix, no trimming). Aliases, `Tử Vi (M)`, ids in the `star` field and marker "stars" (Tuần, Triệt) are rejected (`UNKNOWN_STAR_NAME`, `MARKER_NOT_A_STAR`).
- **Branch names** must be a `DIA_CHI` entry or one of the two unambiguous accented spellings `Tý` (1) and `Tỵ` (6), untrimmed. The runtime alias table `CHI_ALIASES` also maps unaccented `Ty` and `Tỵ.`; the adapter does not use that table. `Ty` can be read as Tý or Tỵ, so it is UNSUPPORTED `AMBIGUOUS_BRANCH_NAME`; `Tỵ.` and every other spelling are `UNKNOWN_BRANCH_NAME`.
- **Target** must be present and a function palace id. The runtime defaults a missing target to `menh`; the adapter does not (`MISSING_TARGET`).
- Extra keys (for example the runtime's scope keys `schoolId`, `profile`) give `UNEXPECTED_KEYS`; duplicates give `DUPLICATE_OPERAND`; counts outside the contract give `OPERAND_COUNT`; more than 8 levels or 64 nodes give `TREE_LIMIT`.
- Every problem in the tree is collected. One problem anywhere makes the whole claim UNSUPPORTED; no partial tree is returned.
- **Final gate:** the translated tree is compiled by `evaluateSemanticCondition` on the failure facts snapshot. A grammar-valid tree is evaluated there (leaves `INSUFFICIENT_FACTS`); a tree the engine's compiler rejects returns `evaluated: []` and becomes UNSUPPORTED `SEMANTIC_GRAMMAR_<reason>`.

Real claims: 13 ADAPTED (exact trees asserted literally in the test), #1 `interp-tu-phu-dong-cung-giap-menh` FORMULA_BOUND `{ catalogId: 'tu_phu_dong_cung', target: 'menh', sourceProfile: 'tan-bien', yearStem: 'Giáp' }`, 0 UNSUPPORTED. None of the 13 uses a placeholder.

## 3. Shadow runner

```js
runShadowEvaluation(normalizedChart)                                  // { enabled: false, gate }  (no work)
runShadowEvaluation(normalizedChart, { enabled: true, claims?, legacyEvaluate? })
// { enabled: true, gate, adapterVersion, conditionVersion, ok, errors, records: [...] }   deep-frozen
```

- **Gate.** Only an own data property `enabled` exactly `true` turns it on. `'true'`, `1`, a getter, an inherited property, `null` or missing options return `{ enabled: false, gate }` and touch neither the chart nor the claims (the test uses recording proxies with every trap and finds no access).
- **Claims.** Default: the shipped `interpretation-claims.json` claims. A non-array `claims` or a non-function `legacyEvaluate` gives `ok: false` and no records.
- **Legacy side.** Default: one unchanged `interpretChart(chart)` call per run; the gate of each claim is read from its host palace statement (`relatedPalaces[0]`, not the Thân overlay), exactly as F reads it. Claims not in the catalog are passed through the pipeline's own `claims` option. A catalog id with different content, or an id that occurs twice on the host statement, is unavailable (ambiguous). `legacyEvaluate(claim, chart)` can be injected; a throw or anything other than `{ eligible: boolean, reasons: string[] }` with `eligible === (reasons.length === 0)` is unavailable. Reasons are copied, never shared or mutated.
- **Semantic side.** ADAPTED: `evaluateSemanticCondition(node, factsForChart(chart))`. FORMULA_BOUND: delegated gate, see below. UNSUPPORTED: not evaluated.
- **Delegated formula gate (FORMULA_BOUND).** The unchanged formula runtime `evaluateNormalizedFormulas(chart, combinations)` (called as the pipeline calls it) must have a hit for `catalogId` on the host palace with the claim's `sourceProfile`, and `chart.lunar.canName` must equal `yearStem`. Misses are reported with the runtime's own codes (`formula_runtime_not_matched`, `year_stem_not_met`) so they compare one to one. No host palace or a throwing formula runtime gives `UNRESOLVED`.

### 3.1 Record

| Field | Meaning |
| --- | --- |
| `claimId` | claim id (string or `null`) |
| `adapterStatus` | `ADAPTED`, `FORMULA_BOUND`, `UNSUPPORTED` |
| `legacyEligible` | runtime `eligible`, or `null` when the legacy gate is unavailable |
| `legacyReasons` | runtime reason codes (copy) |
| `semanticStatus` | `MATCH` / `NO_MATCH` / `UNRESOLVED`; for FORMULA_BOUND the delegated gate; `null` when UNSUPPORTED |
| `classification` | one of the five below |
| `parityBasis` | for a PARITY record: `ADAPTED_PARITY` (semantic engine on an adapted tree, an independent comparison) or `FORMULA_DELEGATED` (FORMULA_BOUND: the delegated gate restates the runtime's own formula + year-stem check, eligibility.js lines 151-161, so it is not an independent comparison); `null` for every other classification |
| `unresolvedConditions` | `[{ path, op, reason }]` from the semantic engine (no names, no values) |
| `sourceProfile` | claim source profile or `null` |
| `reasonCodes` | sorted: classification codes, semantic reasons, `ADAPTER_<code>` for UNSUPPORTED |

Records hold claim ids and codes only: no birth input, no chart payload, no number, no wording, no source locator (tested by scanning the output for birth keys, input values, lunar values, approved wording, source ids, editions, sections and decision refs).

### 3.2 Classification rules

Condition layer of the runtime gate, from its reasons: `unsatisfied` if `conditions_not_met`, `not_evaluated` if `conditions_not_evaluated`, else `satisfied`. A *non-condition* reason is any other reason (school, source review, binding, formula status, approval, breaking, ...).

ADAPTED:

| Semantic | Legacy | Classification | Codes |
| --- | --- | --- | --- |
| any | gate unavailable | IMPLEMENTATION_DEFECT | `LEGACY_GATE_UNAVAILABLE` |
| UNRESOLVED, every reason `UNSUPPORTED_OPERAND` (placeholder: brightness, tu_hoa) | any | SOURCE_DECISION_REQUIRED | `SOURCE_OPERAND_UNRESOLVED` |
| UNRESOLVED (other) | `not_evaluated` | EXPECTED_UNRESOLVED | `LEGACY_CONDITIONS_NOT_EVALUATED` |
| UNRESOLVED (other) | evaluated | IMPLEMENTATION_DEFECT | `SEMANTIC_UNRESOLVED_LEGACY_EVALUATED` |
| MATCH | eligible | PARITY | - |
| NO_MATCH | `unsatisfied` | PARITY | - |
| MATCH | not eligible, `satisfied` (only non-condition reasons) | PARITY | `NON_CONDITION_GATE` |
| NO_MATCH | not eligible, `satisfied` | IMPLEMENTATION_DEFECT | `CONDITION_DISAGREEMENT` (the runtime condition held; a gate only hid the disagreement) |
| MATCH / NO_MATCH | `not_evaluated` plus a non-condition reason | EXPECTED_UNRESOLVED | `NOT_COMPARABLE`, `NON_CONDITION_GATE`, `LEGACY_CONDITIONS_NOT_EVALUATED`. The runtime never evaluated the condition (for example an unverified binding makes eligibility.js skip the tree, lines 143-147), so the condition layers were not compared. Never PARITY |
| MATCH / NO_MATCH | `not_evaluated` alone | IMPLEMENTATION_DEFECT | `LEGACY_NOT_EVALUATED_SEMANTIC_RESOLVED` (data-integrity disagreement between the two fact paths) |
| MATCH | `unsatisfied` | IMPLEMENTATION_DEFECT | `CONDITION_DISAGREEMENT` |
| NO_MATCH | eligible | IMPLEMENTATION_DEFECT | `CONDITION_DISAGREEMENT` |

FORMULA_BOUND (every record carries `FORMULA_BOUND_DELEGATED`):

| Delegated gate | Legacy | Classification | Extra codes |
| --- | --- | --- | --- |
| any | gate unavailable | IMPLEMENTATION_DEFECT | `LEGACY_GATE_UNAVAILABLE` |
| UNRESOLVED | any | IMPLEMENTATION_DEFECT | `DELEGATED_GATE_UNRESOLVED` |
| formula reasons differ from the legacy formula reasons | any | IMPLEMENTATION_DEFECT | `DELEGATION_DISAGREEMENT` |
| MATCH | eligible | PARITY | - |
| NO_MATCH (same formula reasons) | not eligible | PARITY | - |
| MATCH | not eligible (non-formula reasons only) | PARITY | `NON_CONDITION_GATE` |

UNSUPPORTED: always CONTRACT_GAP (`ADAPTER_UNSUPPORTED` plus `ADAPTER_<code>`), whatever the legacy says.

The rules are strict on the condition layer: PARITY needs the two condition layers to have actually been compared. A NO_MATCH that disagrees with a runtime condition that held is a defect even when a non-condition gate withholds the claim anyway, and a runtime that never evaluated the condition is NOT_COMPARABLE, not PARITY. Nothing is forced to PARITY.

## 4. Results on the 1152-chart cohort

`cohort: 16,128 decisions ...` in the test (14 claims x 1152 charts, default claims and default legacy evaluator):

| Adapter | Classification | Codes | Decisions |
| --- | --- | --- | --- |
| ADAPTED (13 claims) | PARITY, `parityBasis` **ADAPTED_PARITY** | - | 14,976 |
| FORMULA_BOUND (#1) | PARITY, `parityBasis` **FORMULA_DELEGATED** | `FORMULA_BOUND_DELEGATED` | 1,152 |
| | EXPECTED_UNRESOLVED, CONTRACT_GAP, IMPLEMENTATION_DEFECT, SOURCE_DECISION_REQUIRED | | 0 |

Headline: **ADAPTED_PARITY 14,976** (an independent semantic comparison) and **FORMULA_DELEGATED 1,152** (#1: the delegated gate restates the runtime's own formula + year-stem check, so these decisions compare the runtime with itself). They are reported separately everywhere: the record field `parityBasis`, this table, and `parityBasis` in [shadow-parity-report.json](shadow-parity-report.json) (top level and per claim). No decision is `NOT_COMPARABLE` on the cohort.

`semanticStatus === 'MATCH'` equals `legacyEligible` on every record; every non-eligible ADAPTED record has exactly `['conditions_not_met']`; no record has an unresolved condition. Runtime fires per claim equal the handoff (#1 2, #2 22, #7 18, #9 92, #12 88, #13 96, #14 114), every claim has both outcomes, and the cohort totals stay 647 charts and 770 claim hits. No finding: no expected value was changed to obtain this.

The other classes are exercised synthetically (injected legacy gates, a brightness clause, a `marker` clause, a chart without facts, a school mismatch through the real pipeline, an extra claim through the pipeline's `claims` option, a catalog id with changed content).

## 5. Tests

`cd backend && node --test test/shadowEvaluation.test.mjs` (11 tests): adapter exact on the 14 real claims; adapter negatives (names, aliases, ops, keys, zones, counts, duplicates, limits, cycles, getters, claim shapes); cohort parity and counts; gate off with recording proxies; output privacy scan; determinism, deep-frozen output, deep-frozen chart / claims / injected legacy results; every classification rule; FORMULA_BOUND delegation (fire, stem-only miss, formula-only miss, each disagreement); default legacy evaluator (school mismatch, extra claim, ambiguous id); byte-identical `interpretChart` / `synthesize` / `publicAnalysis` output with the shadow running (144-chart sample in child processes, plus same process); no file under `backend/src` or `backend/scripts` outside the two modules refers to them.

Registered in `backend/scripts/runTests.mjs` `unitTests` and `docs/engineering/TEST_FIXTURES.md`. The committed parity report is regenerated with `node backend/scripts/shadowParityReport.mjs --write` and checked with `--check`.

## 6. Limits

- Parity shows the semantic engine and the adapter reproduce the current runtime on this cohort. It says nothing about whether any claim is correct for its source.
- The FORMULA_BOUND gate is delegation to the formula runtime, not a semantic evaluation; the structural core of #1 is not restated here (F's `CONJOINS_RUNTIME_GATE` scenario covers that as an experiment).
- Brightness and Tứ Hóa clauses are only ever unresolved placeholders; they await an approved profile and an owner decision.
- The default legacy evaluator runs the whole pipeline once per chart. It is a test and audit tool, not a request-path component.

## Gate scope (engineering review note)

The gate turns on for any in-process options object with an own data property `enabled: true`. That includes null-prototype objects and a Proxy whose `getOwnPropertyDescriptor` trap reports it. Inherited or prototype-polluted values, strings, numbers and arrays do not turn it on. Only in-process callers can reach it: no route, request body, query or environment variable can set it, and the import graph from `backend/server.js` contains no `semantics/` module.
