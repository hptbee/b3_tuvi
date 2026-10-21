# B: Qualifier (modifier/exclusion) engine

Module: `backend/src/knowledge/semantics/qualifiers.js`. Tests: `backend/test/semanticQualifiers.test.mjs`.
Internal only. It is not wired into routes, public analysis, the pipeline, eligibility, claims or `RECORD_GRANTS`. No claim carries a qualifier today.

Source of the kinds: [CLAIM_SEMANTICS_CONTRACT §2](../CLAIM_SEMANTICS_CONTRACT.md) and [CONTRADICTION_FRAMEWORK §3.2](../CONTRADICTION_FRAMEWORK.md). This module defines a **runtime shape for evaluating** qualifiers. The reserved claim field `semanticQualifiers` (contract §2) is unchanged; mapping a stored entry to this shape is a later activation step.

## API

- `QUALIFIER_KINDS`: the six kinds (frozen).
- `validateQualifier(q) -> {ok, errors[]}`.
- `applyQualifiers(baseStatus, qualifiers, facts, {evaluate, ctx?}) -> {activeApplicability, hypotheticalApplicability, perQualifier[], reasons[]}`.

The condition evaluator is injected as `options.evaluate(node, facts, ctx) -> {status}` (`status` in `MATCH|NO_MATCH|UNRESOLVED`; a bare status string is also accepted). The module imports nothing. A missing evaluator, a throwing evaluator or any other status gives `UNRESOLVED` (reasons `NO_EVALUATOR`, `EVALUATOR_ERROR`, `EVALUATOR_BAD_RESULT`).

## Qualifier schema

`{id, kind, condition, activation: 'inactive'|'approved', sourceRef: {sourceId, locator}, approval?, note?, precedence?, direction?, clauseRef?, ambiguityRefs?}`

- `approval` is required iff `activation` is `approved` (rejected otherwise): `{decisionRef, reviewers, evidenceTuple}` per contract 4.2/4.3. `decisionRef` matches `D-nn`, `X-nn` or `Q-BR-nn`; `reviewers` has at least 2 distinct non-empty names; `evidenceTuple` is `[year, month, day, hour, gender]` (integers, gender 1 or -1). This replaces the earlier bare `approvalRef` string.
- `direction`: `SAME|OPPOSITE|NONE` (contract §2 `same|opposite|none`). An `OPTIONAL_INTENSIFIER` with `OPPOSITE` is invalid; opposite-direction tails are EXCLUSION or ALTERNATIVE_CASE candidates.
- `clauseRef`: `{spanFile, anchor}`, anchor 1 to 4 characters. `ambiguityRefs`: distinct non-empty axis ids (contract §5).
- `condition` may be `null` for `CONTEXTUAL_NOTE` only (contract: no predicate). It is not evaluated (`conditionStatus: 'NOT_EVALUATED'`, effect `NOTE`).

Rejected: unknown keys (also inside `sourceRef`, `precedence`, `approval`, `clauseRef`), unknown kind, non-object or missing `condition` (except the note case), missing or incomplete `sourceRef`, a missing or malformed `approval` on an approved qualifier, `approval` on an `inactive` qualifier, non-string `note`. `precedence` is allowed only on `ALTERNATIVE_CASE`: `{decision: 'ALTERNATIVE_OVERRIDES'|'BASE_PREVAILS', sourceId}` and `sourceId` must equal `sourceRef.sourceId` (source-scoped: a ruling from one source never settles another). Duplicate ids in one set are invalid.

## Semantics

Applicability values: `APPLIES`, `EXCLUDED`, `UNRESOLVED`, `NOT_APPLICABLE`.

1. Base `NO_MATCH` gives `NOT_APPLICABLE`. Base `UNRESOLVED` gives `UNRESOLVED`. Qualifiers cannot change either (they are still traced in `perQualifier`).
2. Base `MATCH` is folded with the qualifiers in view. Each yields a verdict `EXCLUDE` (determinate removal), `UNRESOLVE` or none:

| Kind | Condition MATCH | NO_MATCH | UNRESOLVED |
| --- | --- | --- | --- |
| MANDATORY_CONDITION | SATISFIED, none | EXCLUDES, EXCLUDE | UNRESOLVED, UNRESOLVE |
| EXCLUSION | EXCLUDES, EXCLUDE | NONE, none | UNRESOLVED, UNRESOLVE |
| OPTIONAL_INTENSIFIER | INTENSIFIES, none | NONE, none | NONE, none (status visible in `conditionStatus`) |
| CONTEXTUAL_NOTE | NOTE, none | NOTE, none | NOTE, none |
| ALTERNATIVE_CASE | ALTERNATIVE_APPLIES; UNRESOLVE unless `precedence`: `ALTERNATIVE_OVERRIDES` gives EXCLUDE, `BASE_PREVAILS` gives none | NONE, none | UNRESOLVED, UNRESOLVE |
| SOURCE_AMBIGUITY | AMBIGUOUS, UNRESOLVE | AMBIGUOUS, UNRESOLVE | AMBIGUOUS, UNRESOLVE |

SOURCE_AMBIGUITY flags regardless of its condition status: the ambiguity concerns the source, not the chart.

3. Precedence between verdicts: **any determinate EXCLUDE wins over UNRESOLVE** (an exclusion counts only when its condition status is determinate: EXCLUSION MATCH, MANDATORY NO_MATCH, or an overriding ALTERNATIVE MATCH). Otherwise any UNRESOLVE gives `UNRESOLVED`. Otherwise `APPLIES`. Note this deliberately resolves the contract's ordering sentence (SOURCE_AMBIGUITY first) in favour of the determinate exclusion, as the claim is removed whatever the ambiguity.
   **EXCLUDED_UNDER_AMBIGUITY.** When a determinate exclusion and a valid `SOURCE_AMBIGUITY` are both in the same view, the applicability stays `EXCLUDED` (never `APPLIES`) and that view additionally gets a reason `{view, code: 'EXCLUDED_UNDER_AMBIGUITY', qualifierId: null, ambiguityQualifierIds: [...]}`. The engine cannot tell whether the ambiguity concerns the exclusion's scope, so it flags any co-present ambiguity. What-if counts should treat `EXCLUDED` without this code as a firm removal and `EXCLUDED` with it as a removal conditional on how the ambiguity is ruled.
4. `activeApplicability` folds only qualifiers with `activation: 'approved'`. `hypotheticalApplicability` folds all. With no approved qualifier, `activeApplicability` equals the base mapping (`MATCH`->`APPLIES`, `NO_MATCH`->`NOT_APPLICABLE`, `UNRESOLVED`->`UNRESOLVED`). This is true of all current data.
5. `perQualifier[i] = {id, kind, activation, conditionStatus, effect}` in input order. `effect` is what the qualifier does assuming base `MATCH` and is independent of the view.

## Fail closed

An invalid qualifier is never ignored: it appears in `perQualifier` (`effect: 'INVALID'`, `conditionStatus: 'NOT_EVALUATED'`), contributes `UNRESOLVE`, and adds reason `{code: 'INVALID_QUALIFIER'}`. It taints the hypothetical view always, and the active view unless it declares `activation: 'inactive'` itself (so a malformed proposal cannot change the active result, but a malformed or unreadable "approved" one cannot be bypassed). A non-array `qualifiers` and an unknown `baseStatus` fail closed (`INVALID_QUALIFIER`, `INVALID_BASE_STATUS`). A base `NO_MATCH` stays `NOT_APPLICABLE` but still reports invalid qualifiers.

`reasons` entries are `{view: 'active'|'hypothetical'|'both', code, qualifierId}`, in deterministic order (active view, hypothetical view, then evaluator problems).

## Snapshot first

Each qualifier is deep-copied once into plain data before it is validated or evaluated; only the copy is read afterwards. The copy accepts null, booleans, finite numbers, strings, plain objects and dense arrays whose properties are enumerable data properties. It rejects accessors, Proxies (a Proxy `qualifiers` list too), symbol keys, class instances, cycles, `__proto__`/`constructor`/`prototype` keys, holes in arrays, and over-limit size. An entry that cannot be copied is an invalid entry (`effect: 'INVALID'`, `id/kind/activation: null`, reason `INVALID_QUALIFIER`) that taints both views, because its activation cannot be read. So a getter that changes `activation` or `kind` between reads cannot change a result. `validateQualifier` snapshots too. The evaluator receives the copied `condition`, not the caller's object. This is the same policy as `conditional/contract.js` `copyData`, kept local so the module imports no project code (only `node:util`).

## Purity

Inputs are not mutated (tests run on deep-frozen inputs), results are fresh objects, and output depends only on arguments and the evaluator.
