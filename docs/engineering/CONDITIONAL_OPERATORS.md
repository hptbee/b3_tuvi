# Conditional operators (E-06)

Internal only. Covers the Sprint 3B grammar in `backend/src/knowledge/conditional/contract.js`. The grammar validates the whole tree first, then hands it to `backend/src/engine/conditionEval.js` through `evaluate.js`. Nothing here changes the public API, any claim, or release. A structural `MATCH` still has `release.allowed: false` unless trusted evidence is bound to the condition, and no such evidence exists today (`CONDITION_EVIDENCE_BINDING_MISSING`).

Branch geometry uses Tý = 1 … Hợi = 12, and `step(b, k) = ((b − 1 + k) mod 12) + 1`.

## Operator table

| Operator | conditionEval | contract | Contract shape | Semantics (conditionEval) | Independent definition used by tests | Tests |
| --- | --- | --- | --- | --- | --- | --- |
| `and` / `or` / `not` | yes | yes | `items` 1..8 / `item` | Fail-closed three-valued logic | Boolean logic over each leaf's verdict | conditionalFoundation, conditionalOperators (cross-palace) |
| `star_present` / `star_absent` | yes | yes | `target`, `starId` | Star is in (or not in) the target palace | Membership in `palace.starIds` | conditionalFoundation, conditionalOperators |
| `same_palace` | yes | yes | `target`, `starIds` 1..8 | Every star is in the target palace | Same | conditionalFoundation |
| `opposite` | yes | yes | `target`, `starIds` 1..8 | Every star is in the xung chiếu palace | `step(b, 6)` | conditionalFoundation, integration |
| `branch` | yes | yes | `target`, `branchIds` 1..12, distinct | The target's branch is in the list | `palace.branchId` | conditionalFoundation |
| `tam_hop` | yes | **added in E-06** | `target`, `starIds` 1..8 | Every star is somewhere in {b, b±4} (the target palace included) | `[b, step(b,4), step(b,-4)]` | conditionalOperators |
| `tam_phuong_tu_chinh` | yes | **added in E-06** | `target`, `starIds` 1..8 | Every star is somewhere in {b, b±4, b+6} | `tam_hop ∪ {step(b,6)}` | conditionalOperators, integration |
| `nhi_hop` | yes | **added in E-06** | `target`, `starId` | The star is in the lục hợp partner (Tý is not Tỵ) | The partner x with x + b ≡ 3 (mod 12) | conditionalOperators, integration |
| `flank_split` | yes | **added in E-06** | `target`, `starIds` exactly 2, distinct | One star is on each neighbouring palace, either way round | `{step(b,-1), step(b,1)}` | conditionalOperators |
| `unresolved` | no | yes (placeholder) | `operand` enum | Always `UNSUPPORTED_OPERAND` | — | conditionalFoundation, evaluatorBoundary |
| `brightness` | yes | **blocked** | — | — | — | evaluatorBoundary, conditionalOperators |
| `marker` | yes | **blocked** | — | — | — | evaluatorBoundary, conditionalOperators, integration |
| `tu_hoa` | yes | **blocked** | — | — | — | evaluatorBoundary, conditionalOperators |

The rules for every star operand are the same. It must be a catalog `starId`. It must not have the `marker` category, so `tuan` and `triet` are rejected. Duplicates are rejected. The keys must match exactly: extra fields such as `zone`, `partner` or approval flags give `INVALID_CONDITION`. `target` must be a function-palace id. The tree is bounded by `LIMITS` (depth 8, nodes 64, children 8). Any unknown operator id gives `UNKNOWN_OPERATOR` and is never evaluated. `LEAF_OPERATORS` is exported from `contract.js`, and `evaluatorBoundary.test.mjs` pins it.

### Why the four were admitted
Each one depends only on branch arithmetic and on where stars sit, which the adapter already exposes (`branchId`, `starIds`). No school, source edition or brightness/hóa table changes the set of palaces involved. What these relations *mean* for interpretation is still a matter for evidence, and evidence binding and release gates are not changed. Ám hợp is left out: `palaceRelation.js` has no settled rule for it.

## What stays blocked and why

| Operator | Blocker | Kind |
| --- | --- | --- |
| `brightness` | The miếu/vượng/đắc/bình/hãm grade tables differ between schools and editions. `chartFacts.js` does not expose brightness, so the evaluator would always return `unknown`. | Evidence: a source-bound brightness table is needed, then an owner decision on which profile |
| `tu_hoa` | Hóa assignments by year stem differ between traditions (for example the Canh/Nhâm/Mậu variants). The adapter does not record source-star associations. | Evidence plus an owner decision on the profile |
| `marker` (Tuần/Triệt) | `chartFacts.js` drops `isTuan`/`isTriet` (see SP-01/#113). The placement convention and the "half-strength" semantics are disputed. Marker star ids stay rejected in every star predicate. | Evidence: an adapter fact contract is needed, then an owner decision |

Unblocking any of these needs a profile-scoped fact in `chartFacts.js`, a source-bound record, and an update to `evaluatorBoundary.test.mjs`.

## Cross-palace evaluation and contradictions
- Each leaf resolves its own `target` palace (`palaceFor`) and its own zone. The palaces are never merged. `and`, `or` and `not` combine the leaf verdicts: in `and`, `not_satisfied` takes precedence over `not_implemented`, which takes precedence over `unknown`; in `or`, `satisfied` wins. A multi-palace tree is therefore the boolean function of independent per-palace checks. The tests compute that function from the geometry above and never call the evaluator to get the expected value.
- Validation covers the whole tree. One blocked leaf anywhere (for example a marker star under an `or` sibling that would match) makes the whole condition `INVALID_CONDITION`.
- Contradiction inside a chart, such as `and(X, not X)`, is just `NO_MATCH`. It is not a conflict signal.
- Contradiction in the evidence is reported by `evidence.js`. When a record is `CONFLICTING` or has `contradicts`, it adds `SOURCE_CONFLICT` to `reasonCodes` and `release.reasons` and denies release. The chart verdict (`evaluation`) stays separate, so a cross-palace `MATCH` can sit next to `SOURCE_CONFLICT` (see `conditionalFoundation.integration.test.mjs`). Evidence is never merged or resolved automatically.
