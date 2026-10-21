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

`{id, kind, condition, activation: 'inactive'|'approved', sourceRef: {sourceId, locator}, approvalRef?, note?, precedence?}`

Rejected: unknown keys (also inside `sourceRef` and `precedence`), unknown kind, non-object or missing `condition`, missing or incomplete `sourceRef`, `approved` without a non-empty `approvalRef`, `approvalRef` on an `inactive` qualifier, non-string `note`. `precedence` is allowed only on `ALTERNATIVE_CASE`: `{decision: 'ALTERNATIVE_OVERRIDES'|'BASE_PREVAILS', sourceId}` and `sourceId` must equal `sourceRef.sourceId` (source-scoped: a ruling from one source never settles another). Duplicate ids in one set are invalid.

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
4. `activeApplicability` folds only qualifiers with `activation: 'approved'`. `hypotheticalApplicability` folds all. With no approved qualifier, `activeApplicability` equals the base mapping (`MATCH`->`APPLIES`, `NO_MATCH`->`NOT_APPLICABLE`, `UNRESOLVED`->`UNRESOLVED`). This is true of all current data.
5. `perQualifier[i] = {id, kind, activation, conditionStatus, effect}` in input order. `effect` is what the qualifier does assuming base `MATCH` and is independent of the view.

## Fail closed

An invalid qualifier is never ignored: it appears in `perQualifier` (`effect: 'INVALID'`, `conditionStatus: 'NOT_EVALUATED'`), contributes `UNRESOLVE`, and adds reason `{code: 'INVALID_QUALIFIER'}`. It taints the hypothetical view always, and the active view unless it declares `activation: 'inactive'` itself (so a malformed proposal cannot change the active result, but a malformed or unreadable "approved" one cannot be bypassed). A non-array `qualifiers` and an unknown `baseStatus` fail closed (`INVALID_QUALIFIER`, `INVALID_BASE_STATUS`). A base `NO_MATCH` stays `NOT_APPLICABLE` but still reports invalid qualifiers.

`reasons` entries are `{view: 'active'|'hypothetical'|'both', code, qualifierId}`, in deterministic order (active view, hypothetical view, then evaluator problems).

## Purity

Inputs are not mutated (tests run on deep-frozen inputs), results are fresh objects, and output depends only on arguments and the evaluator.
