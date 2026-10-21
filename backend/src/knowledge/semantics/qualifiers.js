// Modifier/exclusion (qualifier) engine. Internal and pure.
// Spec: docs/engineering/semantic-engine/B_QUALIFIERS.md
// Contract: docs/engineering/CLAIM_SEMANTICS_CONTRACT.md section 2.
//
// The condition evaluator is injected (`options.evaluate`); this module imports no project code.
// Nothing here is wired into routes, the pipeline, eligibility or public output.

import { types } from 'node:util';

export const QUALIFIER_KINDS =Object.freeze([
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
const DIRECTIONS = ['SAME', 'OPPOSITE', 'NONE'];
const DECISION_REF = /^(?:D|X|Q-BR)-\d{2,}$/;
const ALLOWED_KEYS = ['id', 'kind', 'condition', 'activation', 'sourceRef', 'approval', 'note', 'precedence', 'direction', 'clauseRef', 'ambiguityRefs'];

const isPlainObject = (v) => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

// Plain-data deep copy (same intent as conditional/contract.js copyData, kept
// local so this module has no project imports). Accepts only null, booleans,
// finite numbers, strings, plain objects and dense arrays whose own properties
// are enumerable data properties. Rejects accessors, Proxies, symbols, sparse
// arrays (holes), cycles, class instances and prototype-pollution keys.
// Never throws; returns {ok, value}.
function snapshotData(value, { nodes = 8192, depth = 32 } = {}) {
  let count = 0;
  const path = new Set();
  const copy = (v, level) => {
    if (++count > nodes || level > depth) throw new Error('limit');
    if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v;
    if (typeof v === 'string') return v;
    if (typeof v !== 'object' || types.isProxy(v) || path.has(v)) throw new Error('invalid');
    const isArr = Array.isArray(v);
    if (!isArr && !isPlainObject(v)) throw new Error('invalid');
    path.add(v);
    if (Reflect.ownKeys(v).some((k) => typeof k !== 'string')) throw new Error('symbol');
    const descriptors = Object.getOwnPropertyDescriptors(v);
    const keys = Object.keys(descriptors).filter((k) => !(isArr && k === 'length'));
    if (isArr && (keys.length !== v.length || keys.some((k, i) => k !== String(i)))) throw new Error('sparse');
    const out = isArr ? [] : {};
    for (const key of keys) {
      const d = descriptors[key];
      if (!d.enumerable || !Object.hasOwn(d, 'value') || key === '__proto__' || key === 'constructor' || key === 'prototype') throw new Error('property');
      out[key] = copy(d.value, level + 1);
    }
    path.delete(v);
    return out;
  };
  try {
    return { ok: true, value: copy(value, 0) };
  } catch {
    return { ok: false, value: undefined };
  }
}

// Contract 4.2/4.3: an approval carries an owner-decision id, two or more
// distinct reviewers and a cohort evidence tuple [year, month, day, hour, gender].
function validateApproval(a, errors) {
  if (!isPlainObject(a)) {
    errors.push('approval must be {decisionRef, reviewers, evidenceTuple}');
    return;
  }
  for (const key of Object.keys(a)) {
    if (key !== 'decisionRef' && key !== 'reviewers' && key !== 'evidenceTuple') errors.push(`unknown approval key: ${key}`);
  }
  if (typeof a.decisionRef !== 'string' || !DECISION_REF.test(a.decisionRef)) {
    errors.push('approval.decisionRef must match D-nn, X-nn or Q-BR-nn');
  }
  if (!Array.isArray(a.reviewers) || a.reviewers.length < 2 || !a.reviewers.every(isNonEmptyString)
      || new Set(a.reviewers.map((r) => r.trim())).size !== a.reviewers.length) {
    errors.push('approval.reviewers must list at least 2 distinct non-empty reviewers');
  }
  const t = a.evidenceTuple;
  if (!Array.isArray(t) || t.length !== 5 || !t.every(Number.isInteger) || (t[4] !== 1 && t[4] !== -1)) {
    errors.push('approval.evidenceTuple must be [year, month, day, hour, gender] with integers and gender 1 or -1');
  }
}

// Public validation. The input is snapshotted first so accessors, Proxies and
// other non-plain-data values are rejected rather than read repeatedly.
export function validateQualifier(q) {
  const snap = snapshotData(q);
  if (!snap.ok) return { ok: false, errors: ['qualifier must be plain data (no accessors, Proxies, holes, symbols or cycles)'] };
  return checkShape(snap.value);
}

function checkShape(q) {
  const errors = [];
  if (!isPlainObject(q)) return { ok: false, errors: ['qualifier must be a plain object'] };

  for (const key of Object.keys(q)) {
    if (!ALLOWED_KEYS.includes(key)) errors.push(`unknown key: ${key}`);
  }
  if (!isNonEmptyString(q.id)) errors.push('id must be a non-empty string');
  if (!QUALIFIER_KINDS.includes(q.kind)) errors.push(`unknown kind: ${String(q.kind)}`);
  if (q.kind === 'CONTEXTUAL_NOTE' && q.condition === null) {
    // Contract section 2: a CONTEXTUAL_NOTE carries no predicate.
  } else if (!isPlainObject(q.condition)) {
    errors.push('condition must be a condition node (plain object); only CONTEXTUAL_NOTE may use null');
  }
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

  const hasApproval = Object.hasOwn(q, 'approval');
  if (q.activation === 'approved') {
    if (!hasApproval) errors.push('approved qualifier requires an approval object');
    else validateApproval(q.approval, errors);
  } else if (hasApproval) {
    errors.push('approval is only allowed when activation is approved');
  }

  if (Object.hasOwn(q, 'direction')) {
    if (!DIRECTIONS.includes(q.direction)) errors.push(`direction must be one of ${DIRECTIONS.join('|')}`);
    else if (q.kind === 'OPTIONAL_INTENSIFIER' && q.direction === 'OPPOSITE') {
      errors.push('an OPTIONAL_INTENSIFIER cannot have direction OPPOSITE (opposite-direction tails are EXCLUSION or ALTERNATIVE_CASE)');
    }
  }
  if (Object.hasOwn(q, 'clauseRef')) {
    const c = q.clauseRef;
    if (!isPlainObject(c)) errors.push('clauseRef must be {spanFile, anchor}');
    else {
      for (const key of Object.keys(c)) {
        if (key !== 'spanFile' && key !== 'anchor') errors.push(`unknown clauseRef key: ${key}`);
      }
      if (!isNonEmptyString(c.spanFile)) errors.push('clauseRef.spanFile must be a non-empty string');
      if (!isNonEmptyString(c.anchor) || [...c.anchor].length > 4) errors.push('clauseRef.anchor must be 1 to 4 characters');
    }
  }
  if (Object.hasOwn(q, 'ambiguityRefs')) {
    const a = q.ambiguityRefs;
    if (!Array.isArray(a) || !a.every(isNonEmptyString) || new Set(a).size !== a.length) {
      errors.push('ambiguityRefs must be an array of distinct non-empty axis ids');
    }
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
  if (excluded) {
    // A removal made while a SOURCE_AMBIGUITY is also in view is reported
    // separately so what-if counts do not overstate firm removals.
    const ambiguityIds = rows.filter((r) => r.counts[view] && !r.invalid && r.kind === 'SOURCE_AMBIGUITY').map((r) => r.id);
    if (ambiguityIds.length > 0) reasons.push({ view, code: 'EXCLUDED_UNDER_AMBIGUITY', qualifierId: null, ambiguityQualifierIds: ambiguityIds });
    return 'EXCLUDED';
  }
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
  if (!Array.isArray(list) || types.isProxy(list)) {
    reasons.push({ view: 'both', code: 'INVALID_QUALIFIER', qualifierId: null });
    const failClosed = baseStatus === 'MATCH' ? 'UNRESOLVED' : baseStatus === 'NO_MATCH' ? 'NOT_APPLICABLE' : 'UNRESOLVED';
    return { activeApplicability: failClosed, hypotheticalApplicability: failClosed, perQualifier: [], reasons };
  }

  // Snapshot every entry once; everything below reads only the snapshot, never
  // the caller's live objects. Holes, accessors and Proxies give ok:false.
  const snaps = [];
  for (let i = 0; i < list.length; i += 1) {
    const d = Object.getOwnPropertyDescriptor(list, String(i));
    snaps.push(d && Object.hasOwn(d, 'value') ? snapshotData(d.value) : { ok: false, value: undefined });
  }

  const idCounts = new Map();
  for (const s of snaps) {
    if (s.ok && isPlainObject(s.value) && isNonEmptyString(s.value.id)) idCounts.set(s.value.id, (idCounts.get(s.value.id) ?? 0) + 1);
  }

  const rows = snaps.map((s) => {
    const q = s.value;
    const check = s.ok ? checkShape(q) : { ok: false };
    const duplicate = check.ok && idCounts.get(q.id) > 1;
    if (!check.ok || duplicate) {
      // An invalid qualifier that declares itself activation:'inactive' only
      // taints the hypothetical view; anything else (approved, or unreadable
      // activation including non-snapshottable entries) taints both views.
      const declaredInactive = s.ok && isPlainObject(q) && q.activation === 'inactive';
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
    const evaluated = q.condition === null
      ? { status: 'NOT_EVALUATED' }
      : evaluateCondition(q.condition, facts, evaluate, ctx);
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
