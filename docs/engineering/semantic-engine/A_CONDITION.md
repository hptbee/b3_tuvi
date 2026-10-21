# Semantic engine A: condition evaluator

**Version:** `semantic-condition/v1`. **Status:** internal engineering module, not wired into eligibility, the pipeline, `publicAnalysis` or any route. Branch `claude/se-condition` from `claude/reland-semantics-contract` (main `0161af3` plus [CLAIM_SEMANTICS_CONTRACT](../CLAIM_SEMANTICS_CONTRACT.md)), 2026-10-21, AI engineering (model `claude-opus-5-5`). It is not a Source Review score, an owner decision, human or expert verification, or a release. It activates no reserved field of the contract.

Code: `backend/src/knowledge/semantics/condition.js`. Tests: `backend/test/semanticCondition.test.mjs`.

## API

```js
import { SEMANTIC_CONDITION_VERSION, evaluateSemanticCondition, factsForChart } from './knowledge/semantics/condition.js';

const facts = factsForChart(normalizedChart);           // normalizeChart() output
const r = evaluateSemanticCondition(tree, facts, { resolvers: { brightness_in: (leaf, facts, { path }) => 'UNRESOLVED' } });
// r = { version, status: 'MATCH'|'NO_MATCH'|'UNRESOLVED', evaluated: [{path, op, status}], unresolved: [{path, op, reason}], reasons: [code] }
```

- `factsForChart(chart)` rebuilds the engine boxes with `toLegacyBoxes` and passes them to `adaptChartFacts` (`chartFacts.js`). The test checks that the resulting facts equal `adaptChartFacts` on the raw engine output for all 1152 cohort charts. Anything that is not a 12-palace normalized chart gives the adapter's failure snapshot.
- Pure and deterministic. The tree is copied with `copyData` (no getters, `toJSON`, inherited properties or cycles) and never mutated. Facts snapshots are frozen. A resolver receives a deep-frozen copy of its leaf.
- **Throws** only on programmer misuse: `facts` is `null`, `undefined` or not an object (`TypeError`). Every bad tree, bad `ctx`, failure snapshot or forged facts object returns a result instead.
- `path` is `$`, `$.items[i]`, `$.item`, and so on. `evaluated` is pre-order and lists every node (no short-circuit). `reasons` is the sorted set of `unresolved[].reason`.

## Logic

Three-valued (Kleene) with the order `NO_MATCH < UNRESOLVED < MATCH`: `and` is the minimum, `or` the maximum, `not` swaps MATCH and NO_MATCH and keeps UNRESOLVED.

Two failure classes are kept apart:

| Class | Examples | Effect |
| --- | --- | --- |
| Grammar (authoring) | malformed node, unknown operator, blocked operator without a resolver, invalid leaf, depth > 8, > 64 nodes, > 8 children, uncopyable input | **Whole tree** `UNRESOLVED`, `evaluated: []`, every problem listed. Never evaluated, so `or(MATCH, bad)` is also `UNRESOLVED`. This matches the Sprint 3B contract, where one blocked leaf anywhere invalidates the whole condition. |
| Evidence (runtime) | `unresolved` placeholder leaf, missing facts, resolver says `UNRESOLVED` or returns junk or throws | That leaf is `UNRESOLVED`; Kleene logic propagates it. `or(MATCH, unknown) = MATCH`, `and(NO_MATCH, unknown) = NO_MATCH`. |

## Leaves

| Operator | Evaluation |
| --- | --- |
| The 13 Sprint 3B operators (`and`, `or`, `not`, `star_present`, `star_absent`, `same_palace`, `opposite`, `branch`, `tam_hop`, `tam_phuong_tu_chinh`, `nhi_hop`, `flank_split`, `unresolved`) | Each structural leaf is validated by `validateInternalCondition` (contract shape: `starId`/`starIds` catalog ids, `branchIds` 1..12, exact keys) and evaluated by `conditionEval.evaluateCondition` on the adapter's normalized chart. Validation failure is `INVALID_LEAF`. `unresolved` is always `UNRESOLVED` (`UNSUPPORTED_OPERAND`). |
| `host_stars` (new) | `{ op, target, stars, mode }`. `target` is a function palace id, `stars` distinct catalog ids of the 14 main stars (`chinh_tinh`). `includes`: every listed star is in the palace (1..14 stars). `exact`: the palace's set of main stars equals the list (0..14; `[]` means no main star). Minor stars are ignored. Covers single-star and multi-star hosts (contract §1). |
| Resolver ops | An op in `ctx.resolvers` that is not built in (for example `brightness_in`, or the blocked `brightness`, `marker`, `tu_hoa`) is delegated. The result must be exactly `MATCH`, `NO_MATCH` or `UNRESOLVED`; anything else is `RESOLVER_INVALID_RESULT`, a throw is `RESOLVER_ERROR`. Built-in operators (logic, the 13 above, `host_stars`) cannot be overridden. Only own data properties of a plain `ctx.resolvers` object are read; getters are never invoked. |

Reason codes: `TREE_LIMIT`, `INVALID_INPUT`, `MALFORMED_NODE`, `UNKNOWN_OPERATOR`, `BLOCKED_OPERATOR`, `INVALID_LEAF`, `UNSUPPORTED_OPERAND`, `INSUFFICIENT_FACTS`, `LEAF_UNKNOWN`, `LEAF_NOT_IMPLEMENTED`, `RESOLVER_UNRESOLVED`, `RESOLVER_INVALID_RESULT`, `RESOLVER_ERROR`.

## Stored claim trees

Stored `conditionTree`s use the runtime form (display names `star`/`stars`, branch names). They are not in contract form, so the parity test translates them (catalog name to id, branch name to 1..12) before evaluation. 13 of the 14 claims translate. **#1 `interp-tu-phu-dong-cung-giap-menh` is not representable**: it is `FORMULA_BOUND` (formula `tu_phu_dong_cung` plus `yearStem`), and the grammar has no formula or year-stem operand.

Parity (test): for the 13 trees, `MATCH` equals `eligible` and `MATCH`/`NO_MATCH` equals `runtimeConditions` `satisfied`/`unsatisfied` on all 1152 cohort charts, with zero `UNRESOLVED`. The cohort totals stay 647 charts and 770 claim hits, and each tree has both outcomes.

## Not done

No change to eligibility, the pipeline, claims, bindings, Tứ Hóa, brightness defaults or the calendar. No brightness resolver is provided here.
