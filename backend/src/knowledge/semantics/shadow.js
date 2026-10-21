// Internal shadow evaluation (not wired). Spec: docs/engineering/semantic-engine/G_SHADOW.md
//
// For one normalized chart this runs, side by side and for every claim, the current runtime eligibility
// (read by calling the unchanged pipeline, which calls claimEligibility) and the semantic condition engine
// on the claim's adapted condition. It classifies each pair. The result is a separate frozen object holding
// claim ids and reason codes only: it is never merged into the legacy output and carries no birth input,
// chart payload, wording or source locator.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes or app.js. The gate is off
// unless the caller passes an own data property `enabled: true`. No module state; inputs are never mutated.
import combinations from '../../data/combinations.json' with { type: 'json' };
import interpretationClaims from '../../../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { interpretChart } from '../../interpretation/pipeline.js';
import { evaluateNormalizedFormulas } from '../../engine/combinationMatch.js';
import { SEMANTIC_CONDITION_VERSION, evaluateSemanticCondition, factsForChart } from './condition.js';
import { CLAIM_CONDITION_ADAPTER_VERSION, adaptClaimCondition } from './claimConditionAdapter.js';

export const SHADOW_GATE = 'internal-shadow-evaluation/v1';
export const SHADOW_CLASSIFICATIONS = Object.freeze(['PARITY', 'EXPECTED_UNRESOLVED', 'CONTRACT_GAP', 'IMPLEMENTATION_DEFECT', 'SOURCE_DECISION_REQUIRED']);
/** Basis of a PARITY record: an independent semantic comparison, or delegation to the formula runtime. */
export const PARITY_BASES = Object.freeze(['ADAPTED_PARITY', 'FORMULA_DELEGATED']);

// Runtime eligibility reasons of the condition layer (eligibility.js). Every other reason is a non-condition gate.
const CONDITION_REASONS = new Set(['conditions_not_met', 'conditions_not_evaluated']);
// Runtime reasons of a formula-as-condition claim (formula runtime hit on the host palace, year stem).
const FORMULA_REASONS = new Set(['formula_runtime_not_matched', 'year_stem_not_met']);
const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';
const UNRESOLVED = 'UNRESOLVED';

const plain = (v) => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const sortedUnique = (items) => [...new Set(items)].sort();

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

/** Own enumerable data property of a plain object; getters are never invoked. */
function ownValue(obj, key) {
    if (!plain(obj)) return undefined;
    const d = Object.getOwnPropertyDescriptor(obj, key);
    return d && d.enumerable && Object.hasOwn(d, 'value') ? d.value : undefined;
}

function stringOrNull(v) {
    return typeof v === 'string' && v.length > 0 ? v : null;
}

/** The legacy gate must be { eligible: boolean, reasons: string[] }; anything else is unavailable. */
function legacyGate(raw) {
    if (!plain(raw)) return null;
    const eligible = ownValue(raw, 'eligible');
    const reasons = ownValue(raw, 'reasons');
    if (typeof eligible !== 'boolean' || !Array.isArray(reasons) || !reasons.every((r) => typeof r === 'string')) return null;
    if (eligible !== (reasons.length === 0)) return null;
    return { eligible, reasons: [...reasons] };
}

function hostOf(claim) {
    const palaces = ownValue(claim, 'relatedPalaces');
    return Array.isArray(palaces) && typeof palaces[0] === 'string' ? palaces[0] : null;
}

/**
 * Default legacy evaluator: one unchanged interpretChart call per run, gate of each claim read from its host
 * palace statement (not the Thân overlay). Claims that are not in the shipped catalog are passed through the
 * pipeline's own `claims` option. A catalog id whose content differs, or an id that occurs twice on the host
 * statement, is ambiguous and reported as unavailable.
 */
function defaultLegacyEvaluator(chart, claims) {
    const catalog = new Map(interpretationClaims.claims.map((c) => [c.claimId, JSON.stringify(c)]));
    const extras = [];
    const ambiguous = new Set();
    for (const claim of claims) {
        const id = ownValue(claim, 'claimId');
        if (!catalog.has(id)) { if (plain(claim)) extras.push(claim); continue; }
        let same = false;
        try { same = JSON.stringify(claim) === catalog.get(id); } catch { same = false; }
        if (!same) ambiguous.add(id);
    }
    let reading;
    try { reading = interpretChart(chart, extras.length ? { claims: extras } : {}); } catch { reading = null; }
    return (claim) => {
        const id = ownValue(claim, 'claimId');
        const host = hostOf(claim);
        if (!reading?.ok || !Array.isArray(reading.statements) || ambiguous.has(id) || !host) return null;
        const statement = reading.statements.find((s) => s.functionId === host && !s.thanOverlay);
        const gates = (statement?.claimApplicability || []).filter((g) => g.claimId === id);
        return gates.length === 1 ? gates[0] : null;
    };
}

/**
 * Delegated formula gate of a FORMULA_BOUND claim: the unchanged formula runtime (evaluateNormalizedFormulas,
 * called as the pipeline calls it) must have a hit for the catalog id on the host palace and source profile,
 * and the chart's year stem must equal the claim's. Reasons use the runtime's own codes so they compare 1:1.
 */
function delegatedFormulaGate(formula, chart, hitsOf) {
    const palaces = Array.isArray(chart?.palaces) ? chart.palaces : [];
    const hosts = palaces.filter((p) => p?.functionId === formula.target);
    const hits = hitsOf();
    if (hosts.length !== 1 || hits === null) return { status: UNRESOLVED, reasons: [] };
    const reasons = [];
    const bound = hits.some((m) => m?.catalogId === formula.catalogId && String(m?.evidence?.palaceId) === String(hosts[0].id)
        && (!formula.sourceProfile || m?.sourceProfile === formula.sourceProfile));
    if (!bound) reasons.push('formula_runtime_not_matched');
    if (formula.yearStem && (chart?.lunar?.canName || null) !== formula.yearStem) reasons.push('year_stem_not_met');
    return { status: reasons.length ? NO_MATCH : MATCH, reasons };
}

function conditionLayer(reasons) {
    if (reasons.includes('conditions_not_met')) return 'unsatisfied';
    if (reasons.includes('conditions_not_evaluated')) return 'not_evaluated';
    return 'satisfied';
}

/** Classification of an ADAPTED claim (rules in G_SHADOW.md section 3). */
function classifyAdapted(semantic, gate) {
    if (!gate) return { classification: 'IMPLEMENTATION_DEFECT', codes: ['LEGACY_GATE_UNAVAILABLE'] };
    const layer = conditionLayer(gate.reasons);
    const nonCondition = gate.reasons.some((r) => !CONDITION_REASONS.has(r));
    if (semantic.status === UNRESOLVED) {
        if (semantic.reasons.length > 0 && semantic.reasons.every((r) => r === 'UNSUPPORTED_OPERAND')) {
            return { classification: 'SOURCE_DECISION_REQUIRED', codes: ['SOURCE_OPERAND_UNRESOLVED'] };
        }
        if (layer === 'not_evaluated') return { classification: 'EXPECTED_UNRESOLVED', codes: ['LEGACY_CONDITIONS_NOT_EVALUATED'] };
        return { classification: 'IMPLEMENTATION_DEFECT', codes: ['SEMANTIC_UNRESOLVED_LEGACY_EVALUATED'] };
    }
    if (semantic.status === MATCH && gate.eligible) return { classification: 'PARITY', codes: [] };
    if (semantic.status === NO_MATCH && layer === 'unsatisfied') return { classification: 'PARITY', codes: [] };
    if (layer === 'satisfied' && !gate.eligible) {
        // The runtime condition held and a non-condition gate (school, source review, binding, ...) withheld the claim.
        return semantic.status === MATCH
            ? { classification: 'PARITY', codes: ['NON_CONDITION_GATE'] }
            : { classification: 'IMPLEMENTATION_DEFECT', codes: ['CONDITION_DISAGREEMENT'] };
    }
    if (layer === 'not_evaluated') {
        // The runtime did not evaluate the condition, so the two condition layers were never compared. With a
        // non-condition gate also failing (for example an unverified binding, which makes eligibility.js skip the
        // tree) this is NOT_COMPARABLE, never PARITY; without one it is a data-integrity disagreement between the
        // two fact paths.
        return nonCondition
            ? { classification: 'EXPECTED_UNRESOLVED', codes: ['NOT_COMPARABLE', 'NON_CONDITION_GATE', 'LEGACY_CONDITIONS_NOT_EVALUATED'] }
            : { classification: 'IMPLEMENTATION_DEFECT', codes: ['LEGACY_NOT_EVALUATED_SEMANTIC_RESOLVED'] };
    }
    // MATCH vs conditions_not_met, or NO_MATCH vs an eligible claim.
    return { classification: 'IMPLEMENTATION_DEFECT', codes: ['CONDITION_DISAGREEMENT'] };
}

/** Classification of a FORMULA_BOUND claim: PARITY only through delegation to the formula runtime. */
function classifyFormulaBound(delegated, gate) {
    const codes = ['FORMULA_BOUND_DELEGATED'];
    if (!gate) return { classification: 'IMPLEMENTATION_DEFECT', codes: [...codes, 'LEGACY_GATE_UNAVAILABLE'] };
    if (delegated.status === UNRESOLVED) return { classification: 'IMPLEMENTATION_DEFECT', codes: [...codes, 'DELEGATED_GATE_UNRESOLVED'] };
    const legacyFormula = gate.reasons.filter((r) => FORMULA_REASONS.has(r)).sort();
    if (legacyFormula.join() !== [...delegated.reasons].sort().join()) {
        return { classification: 'IMPLEMENTATION_DEFECT', codes: [...codes, 'DELEGATION_DISAGREEMENT'] };
    }
    if (delegated.status === MATCH && !gate.eligible) return { classification: 'PARITY', codes: [...codes, 'NON_CONDITION_GATE'] };
    return { classification: 'PARITY', codes };
}

/**
 * Shadow-evaluate every claim on one normalized chart.
 *
 * @param {object} normalizedChart  normalizeChart() output, as the pipeline receives it
 * @param {{ enabled?: boolean, claims?: object[], legacyEvaluate?: (claim, chart) => {eligible, reasons} | null }} options
 *        enabled must be an own data property exactly `true`; otherwise nothing is read or evaluated.
 *        claims defaults to the shipped interpretation claims. legacyEvaluate defaults to the unchanged pipeline.
 * @returns {{ enabled: false, gate } | { enabled: true, gate, adapterVersion, conditionVersion, ok, errors, records[] }}
 */
export function runShadowEvaluation(normalizedChart, options = {}) {
    if (ownValue(options, 'enabled') !== true) return Object.freeze({ enabled: false, gate: SHADOW_GATE });
    const out = { enabled: true, gate: SHADOW_GATE, adapterVersion: CLAIM_CONDITION_ADAPTER_VERSION, conditionVersion: SEMANTIC_CONDITION_VERSION, ok: false, errors: [], records: [] };
    const given = ownValue(options, 'claims');
    const injected = ownValue(options, 'legacyEvaluate');
    if (given !== undefined && !Array.isArray(given)) out.errors.push('INVALID_CLAIMS');
    if (injected !== undefined && typeof injected !== 'function') out.errors.push('INVALID_LEGACY_EVALUATE');
    if (out.errors.length) return deepFreeze(out);
    const claims = given === undefined ? interpretationClaims.claims : [...given];

    const legacyOf = injected
        ? (claim) => { try { return injected(claim, normalizedChart); } catch { return null; } }
        : defaultLegacyEvaluator(normalizedChart, claims);
    const facts = factsForChart(normalizedChart);
    let formulaHits;
    const hitsOf = () => {
        if (formulaHits === undefined) {
            try { formulaHits = evaluateNormalizedFormulas(normalizedChart, combinations, {}); } catch { formulaHits = null; }
            if (!Array.isArray(formulaHits)) formulaHits = null;
        }
        return formulaHits;
    };

    for (const claim of claims) {
        const adapted = adaptClaimCondition(claim);
        const gate = legacyGate(legacyOf(claim));
        let semanticStatus = null;
        let unresolvedConditions = [];
        let semanticReasons = [];
        let verdict;
        if (adapted.status === 'ADAPTED') {
            const r = evaluateSemanticCondition(adapted.node, facts);
            semanticStatus = r.status;
            unresolvedConditions = r.unresolved.map((u) => ({ path: u.path, op: u.op, reason: u.reason }));
            semanticReasons = r.reasons;
            verdict = classifyAdapted(r, gate);
        } else if (adapted.status === 'FORMULA_BOUND') {
            const d = delegatedFormulaGate(adapted.formula, normalizedChart, hitsOf);
            semanticStatus = d.status;
            verdict = classifyFormulaBound(d, gate);
        } else {
            semanticReasons = adapted.reasons.map((r) => `ADAPTER_${r}`);
            verdict = { classification: 'CONTRACT_GAP', codes: ['ADAPTER_UNSUPPORTED'] };
        }
        out.records.push({
            claimId: stringOrNull(ownValue(claim, 'claimId')),
            adapterStatus: adapted.status,
            // What a PARITY rests on: the semantic engine on an adapted tree, or delegation to the formula runtime
            // (which restates the runtime's own formula + year-stem gate, so it is not an independent comparison).
            parityBasis: verdict.classification !== 'PARITY' ? null : adapted.status === 'FORMULA_BOUND' ? 'FORMULA_DELEGATED' : 'ADAPTED_PARITY',
            legacyEligible: gate ? gate.eligible : null,
            legacyReasons: gate ? [...gate.reasons] : [],
            semanticStatus,
            classification: verdict.classification,
            unresolvedConditions,
            sourceProfile: stringOrNull(ownValue(claim, 'sourceProfile')),
            reasonCodes: sortedUnique([...verdict.codes, ...semanticReasons])
        });
    }
    out.ok = true;
    return deepFreeze(out);
}
