// Modifier/exclusion (qualifier) engine. Internal and pure.
// Spec: docs/engineering/semantic-engine/B_QUALIFIERS.md
// Contract: docs/engineering/CLAIM_SEMANTICS_CONTRACT.md section 2.
//
// The condition evaluator is injected (`options.evaluate`); this module imports nothing.
// Nothing here is wired into routes, the pipeline, eligibility or public output.

export const QUALIFIER_KINDS = Object.freeze([
  'MANDATORY_CONDITION',
  'OPTIONAL_INTENSIFIER',
  'EXCLUSION',
  'ALTERNATIVE_CASE',
  'CONTEXTUAL_NOTE',
  'SOURCE_AMBIGUITY',
]);

const ACTIVATIONS = ['inactive', 'approved'];
const BASE_STATUSES = ['MATCH', 'NO_MATCH', 'UNRESOLVED'];
const PRECEDENCE_DECISIONS = ['ALTERNATIVE_OVERRIDES', 'BASE_PREVAILS'];
const ALLOWED_KEYS = ['id', 'kind', 'condition', 'activation', 'sourceRef', 'approvalRef', 'note', 'precedence'];

const isPlainObject = (v) => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

export function validateQualifier(q) {
  const errors = [];
  if (!isPlainObject(q)) return { ok: false, errors: ['qualifier must be a plain object'] };

  for (const key of Object.keys(q)) {
    if (!ALLOWED_KEYS.includes(key)) errors.push(`unknown key: ${key}`);
  }
  if (!isNonEmptyString(q.id)) errors.push('id must be a non-empty string');
  if (!QUALIFIER_KINDS.includes(q.kind)) errors.push(`unknown kind: ${String(q.kind)}`);
  if (!isPlainObject(q.condition)) errors.push('condition must be a condition node (plain object)');
  if (!ACTIVATIONS.includes(q.activation)) errors.push(`activation must be one of ${ACTIVATIONS.join('|')}`);

  let sourceIdOk = false;
  if (!isPlainObject(q.sourceRef)) {
    errors.push('sourceRef is required: {sourceId, locator}');
  } else {
    for (const key of Object.keys(q.sourceRef)) {
      if (key !== 'sourceId' && key !== 'locator') errors.push(`unknown sourceRef key: ${key}`);
    }
    sourceIdOk = isNonEmptyString(q.sourceRef.sourceId);
    if (!sourceIdOk) errors.push('sourceRef.sourceId must be a non-empty string');
    if (!isNonEmptyString(q.sourceRef.locator)) errors.push('sourceRef.locator must be a non-empty string');
  }

  const hasApproval = Object.hasOwn(q, 'approvalRef');
  if (q.activation === 'approved') {
    if (!hasApproval || !isNonEmptyString(q.approvalRef)) errors.push('approved qualifier requires a non-empty approvalRef');
  } else if (hasApproval) {
    errors.push('approvalRef is only allowed when activation is approved');
  }

  if (Object.hasOwn(q, 'note') && typeof q.note !== 'string') errors.push('note must be a string');

  if (Object.hasOwn(q, 'precedence')) {
    const p = q.precedence;
    if (q.kind !== 'ALTERNATIVE_CASE') {
      errors.push('precedence is only allowed on ALTERNATIVE_CASE');
    } else if (!isPlainObject(p)) {
      errors.push('precedence must be {decision, sourceId}');
    } else {
      for (const key of Object.keys(p)) {
        if (key !== 'decision' && key !== 'sourceId') errors.push(`unknown precedence key: ${key}`);
      }
      if (!PRECEDENCE_DECISIONS.includes(p.decision)) errors.push(`precedence.decision must be one of ${PRECEDENCE_DECISIONS.join('|')}`);
      if (!isNonEmptyString(p.sourceId)) errors.push('precedence.sourceId must be a non-empty string');
      else if (sourceIdOk && p.sourceId !== q.sourceRef.sourceId) errors.push('precedence is source-scoped: precedence.sourceId must equal sourceRef.sourceId');
    }
  }
  return { ok: errors.length === 0, errors };
}

// Evaluate one condition through the injected evaluator; never throws, fails closed.
function evaluateCondition(condition, facts, evaluate, ctx) {
  if (typeof evaluate !== 'function') return { status: 'UNRESOLVED', reason: 'NO_EVALUATOR' };
  let result;
  try {
    result = evaluate(condition, facts, ctx);
  } catch {
    return { status: 'UNRESOLVED', reason: 'EVALUATOR_ERROR' };
  }
  const status = result && typeof result === 'object' ? result.status : result;
  if (!BASE_STATUSES.includes(status)) return { status: 'UNRESOLVED', reason: 'EVALUATOR_BAD_RESULT' };
  return { status };
}

// Outcome of one valid qualifier given that the base MATCHES.
//   effect:  trace label
//   verdict: 'EXCLUDE' (determinate removal) | 'UNRESOLVE' (cannot decide) | 'NONE'
function qualifierOutcome(q, cond) {
  switch (q.kind) {
    case 'MANDATORY_CONDITION':
      if (cond === 'MATCH') return { effect: 'SATISFIED', verdict: 'NONE' };
      if (cond === 'NO_MATCH') return { effect: 'EXCLUDES', verdict: 'EXCLUDE' };
      return { effect: 'UNRESOLVED', verdict: 'UNRESOLVE' };
    case 'EXCLUSION':
      if (cond === 'MATCH') return { effect: 'EXCLUDES', verdict: 'EXCLUDE' };
      if (cond === 'NO_MATCH') return { effect: 'NONE', verdict: 'NONE' };
      return { effect: 'UNRESOLVED', verdict: 'UNRESOLVE' };
    case 'OPTIONAL_INTENSIFIER':
      return { effect: cond === 'MATCH' ? 'INTENSIFIES' : 'NONE', verdict: 'NONE' };
    case 'CONTEXTUAL_NOTE':
      return { effect: 'NOTE', verdict: 'NONE' };
    case 'ALTERNATIVE_CASE':
      if (cond === 'NO_MATCH') return { effect: 'NONE', verdict: 'NONE' };
      if (cond === 'UNRESOLVED') return { effect: 'UNRESOLVED', verdict: 'UNRESOLVE' };
      if (q.precedence?.decision === 'ALTERNATIVE_OVERRIDES') return { effect: 'ALTERNATIVE_APPLIES', verdict: 'EXCLUDE' };
      if (q.precedence?.decision === 'BASE_PREVAILS') return { effect: 'ALTERNATIVE_APPLIES', verdict: 'NONE' };
      return { effect: 'ALTERNATIVE_APPLIES', verdict: 'UNRESOLVE' };
    case 'SOURCE_AMBIGUITY':
      return { effect: 'AMBIGUOUS', verdict: 'UNRESOLVE' };
    default:
      return { effect: 'INVALID', verdict: 'UNRESOLVE' };
  }
}

// Fold the rows visible in one view into an applicability. Reasons are appended
// in input order. Invalid qualifiers are always reported, whatever the base.
function fold(view, baseStatus, rows, reasons) {
  let excluded = false;
  let unresolved = false;
  for (const row of rows) {
    if (!row.counts[view]) continue;
    if (row.invalid) {
      reasons.push({ view, code: 'INVALID_QUALIFIER', qualifierId: row.id });
      unresolved = true;
    } else if (baseStatus === 'MATCH' && row.verdict === 'EXCLUDE') {
      reasons.push({ view, code: `${row.kind}_EXCLUDES`, qualifierId: row.id });
      excluded = true;
    } else if (baseStatus === 'MATCH' && row.verdict === 'UNRESOLVE') {
      reasons.push({ view, code: `${row.kind}_UNRESOLVED`, qualifierId: row.id });
      unresolved = true;
    }
  }
  if (baseStatus === 'NO_MATCH') return 'NOT_APPLICABLE';
  if (baseStatus === 'UNRESOLVED') return 'UNRESOLVED';
  if (excluded) return 'EXCLUDED';
  return unresolved ? 'UNRESOLVED' : 'APPLIES';
}

export function applyQualifiers(baseStatus, qualifiers, facts, options = {}) {
  const evaluate = options?.evaluate;
  const ctx = options?.ctx ?? {};
  const reasons = [];

  if (!BASE_STATUSES.includes(baseStatus)) {
    reasons.push({ view: 'both', code: 'INVALID_BASE_STATUS', qualifierId: null });
    return { activeApplicability: 'UNRESOLVED', hypotheticalApplicability: 'UNRESOLVED', perQualifier: [], reasons };
  }
  const list = qualifiers === undefined || qualifiers === null ? [] : qualifiers;
  if (!Array.isArray(list)) {
    reasons.push({ view: 'both', code: 'INVALID_QUALIFIER', qualifierId: null });
    const failClosed = baseStatus === 'MATCH' ? 'UNRESOLVED' : baseStatus === 'NO_MATCH' ? 'NOT_APPLICABLE' : 'UNRESOLVED';
    return { activeApplicability: failClosed, hypotheticalApplicability: failClosed, perQualifier: [], reasons };
  }

  const idCounts = new Map();
  for (const q of list) {
    if (isPlainObject(q) && isNonEmptyString(q.id)) idCounts.set(q.id, (idCounts.get(q.id) ?? 0) + 1);
  }

  const rows = list.map((q) => {
    const check = validateQualifier(q);
    const duplicate = check.ok && idCounts.get(q.id) > 1;
    if (!check.ok || duplicate) {
      // An invalid qualifier that declares itself activation:'inactive' only
      // taints the hypothetical view; anything else (approved or unreadable
      // activation) taints both views.
      const declaredInactive = isPlainObject(q) && q.activation === 'inactive';
      return {
        id: isPlainObject(q) && isNonEmptyString(q.id) ? q.id : null,
        kind: isPlainObject(q) && typeof q.kind === 'string' ? q.kind : null,
        activation: isPlainObject(q) && typeof q.activation === 'string' ? q.activation : null,
        conditionStatus: 'NOT_EVALUATED',
        effect: 'INVALID',
        verdict: 'UNRESOLVE',
        invalid: true,
        counts: { active: !declaredInactive, hypothetical: true },
      };
    }
    const evaluated = evaluateCondition(q.condition, facts, evaluate, ctx);
    const out = qualifierOutcome(q, evaluated.status);
    return {
      id: q.id,
      kind: q.kind,
      activation: q.activation,
      conditionStatus: evaluated.status,
      effect: out.effect,
      verdict: out.verdict,
      invalid: false,
      counts: { active: q.activation === 'approved', hypothetical: true },
      evaluatorReason: evaluated.reason ?? null,
    };
  });

  const activeApplicability = fold('active', baseStatus, rows, reasons);
  const hypotheticalApplicability = fold('hypothetical', baseStatus, rows, reasons);
  for (const row of rows) {
    if (row.evaluatorReason) reasons.push({ view: 'both', code: row.evaluatorReason, qualifierId: row.id });
  }

  const perQualifier = rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    activation: r.activation,
    conditionStatus: r.conditionStatus,
    effect: r.effect,
  }));
  return { activeApplicability, hypotheticalApplicability, perQualifier, reasons };
}
