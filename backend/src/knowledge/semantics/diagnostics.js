// Internal semantic diagnostics runner (EXPERIMENTAL_NOT_APPROVED).
// Spec: docs/engineering/semantic-engine/F_DIAGNOSTICS.md
//
// For one claim and one chart this evaluates every candidate reading of the claim's scenario file
// (backend/src/knowledge/semantics/scenarios/<claimId>.json) with the semantic condition engine (A),
// the qualifier engine (B, hypothetical view: every scenario qualifier is inactive) and, where a
// reading names one, a source-scoped brightness profile (D). It compares the result with the
// current runtime eligibility, which it reads by calling the existing pipeline and never changes.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes or app.js.
// runClaimDiagnostics does nothing unless it is called with `enabled: true`. It holds no global
// state and never mutates its inputs. No reading here is an owner decision, an approval or a release.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpretChart } from '../../interpretation/pipeline.js';
import { evaluateSemanticCondition, factsForChart } from './condition.js';
import { applyQualifiers, validateQualifier } from './qualifiers.js';
import { evaluateBrightnessLeaf } from './brightnessProfiles.js';
import { ownData, snapshotData } from './plainSnapshot.js';
import { types } from 'node:util';

export const DIAGNOSTICS_GATE = 'internal-semantic-diagnostics/v1';
export const SCENARIO_SCHEMA_VERSION = 'semantic-scenario/v1';
export const DIAGNOSTIC_LABEL = 'EXPERIMENTAL_NOT_APPROVED';
export const COMPOSITIONS = Object.freeze(['REPLACES_CONDITION_TREE', 'CONJOINS_RUNTIME_GATE']);
export const COMPARISONS = Object.freeze(['SAME', 'GAINED', 'LOST', 'UNRESOLVED']);
export const DEFAULT_SCENARIO_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'scenarios');

// Eligibility reasons of the condition gate. Under REPLACES_CONDITION_TREE the reading's condition stands in for
// `conditions_not_met` only; every other runtime reason still applies unchanged (NOT_APPLICABLE).
// `conditions_not_evaluated` is also emitted for data-integrity failures (eligibility.js sourcePalaceConditions:
// missing_or_ambiguous_palace, inconsistent_star_index), so it is never overridden: the reading is UNRESOLVED.
const RUNTIME_NOT_EVALUATED = 'conditions_not_evaluated';
const CONDITION_GATE_REASONS = new Set(['conditions_not_met', RUNTIME_NOT_EVALUATED]);
const FUNCTION_PALACES = new Set(['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
    'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de']);
const TUPLE = /^\d{4}-\d{2}-\d{2} h\d{1,2} g-?1$/;
const DECISION_ID = /^(?:D-\d{2}|X-\d{2}|Q-BR-\d{2})$/;
const FILE_KEYS = ['schemaVersion', 'label', 'status', 'claimId', 'n', 'palace', 'sourceProfile', 'sourceRef', 'sourceEdition', 'composition',
    'compositionNote', 'adjudication', 'baselineReadingId', 'readings', 'unrepresentableReadings'];
const READING_KEYS = ['id', 'description', 'sourceRef', 'adjudicationRef', 'dependsOnDecisions', 'representable', 'brightnessProfile',
    'condition', 'qualifiers', 'encodingNote', 'witnesses'];
const UNREP_KEYS = ['id', 'description', 'sourceRef', 'adjudicationRef', 'dependsOnDecisions', 'representable', 'unsupportedOperand',
    'reason', 'witnesses'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const sortedUnique = (items) => [...new Set(items)].sort();

// Scenario documents are bounded plain data: a scenario file is ~600-900 nodes at depth ~10, so these limits leave
// ample headroom while keeping validator cost independent of caller input. The condition engine applies its own,
// tighter, tree limits later (condition.js / conditional/contract.js LIMITS).
export const SCENARIO_LIMITS = Object.freeze({ nodes: 65536, depth: 48, keys: 8192, string: 1 << 16 });
export const INVALID_SCENARIO_DATA = 'scenario must be acyclic bounded data: plain data with no accessors, Proxies, holes, symbols, cycles or over-limit size';

// Operator discovery over an already-snapshotted (bounded, acyclic, accessor-free) tree: iterative, no recursion.
function treeOps(root) {
    const out = new Set();
    const stack = [root];
    while (stack.length) {
        const node = stack.pop();
        if (Array.isArray(node)) stack.push(...node);
        else if (isObj(node)) {
            if (typeof node.op === 'string') out.add(node.op);
            for (const v of Object.values(node)) if (v && typeof v === 'object') stack.push(v);
        }
    }
    return out;
}

function validSourceRef(ref) {
    return isObj(ref) && Object.keys(ref).length === 2 && isStr(ref.sourceId) && isStr(ref.locator);
}

function validWitnesses(w) {
    return isObj(w) && Object.keys(w).sort().join() === 'negative,positive'
        && ['positive', 'negative'].every((k) => Array.isArray(w[k]) && w[k].every((t) => typeof t === 'string' && TUPLE.test(t)));
}

/**
 * Structural validation of one scenario document. Returns { ok, errors[] }.
 * A scenario may not carry an approved qualifier: diagnostics never activate anything.
 */
export function validateScenario(input) {
    const errors = [];
    const err = (m) => errors.push(m);
    if (!isObj(input)) return { ok: false, errors: ['scenario must be an object'] };
    // Snapshot first: nothing below reads the caller's object, so no getter, Proxy trap or deep/cyclic structure
    // can run or recurse before the resource limits apply.
    const snap = snapshotData(input, SCENARIO_LIMITS);
    if (!snap.ok) return { ok: false, errors: [INVALID_SCENARIO_DATA] };
    const doc = snap.value;
    for (const k of Object.keys(doc)) if (!FILE_KEYS.includes(k)) err(`unknown key: ${k}`);
    if (doc.schemaVersion !== SCENARIO_SCHEMA_VERSION) err(`schemaVersion must be ${SCENARIO_SCHEMA_VERSION}`);
    if (doc.label !== DIAGNOSTIC_LABEL) err(`label must be ${DIAGNOSTIC_LABEL}`);
    if (!isStr(doc.claimId)) err('claimId required');
    if (!FUNCTION_PALACES.has(doc.palace)) err('palace must be a function palace id');
    if (!isStr(doc.sourceProfile)) err('sourceProfile required');
    if (!validSourceRef(doc.sourceRef)) err('sourceRef must be {sourceId, locator}');
    // The claim's own source and edition: a brightness_in leaf may read only a profile of exactly this edition.
    if (!(isObj(doc.sourceEdition) && Object.keys(doc.sourceEdition).sort().join() === 'editionId,sourceId'
        && isStr(doc.sourceEdition.sourceId) && isStr(doc.sourceEdition.editionId))) err('sourceEdition must be {sourceId, editionId}');
    else if (validSourceRef(doc.sourceRef) && doc.sourceEdition.sourceId !== doc.sourceRef.sourceId) err('sourceEdition.sourceId must equal sourceRef.sourceId');
    if (!COMPOSITIONS.includes(doc.composition)) err(`composition must be one of ${COMPOSITIONS.join('|')}`);
    if (!Array.isArray(doc.readings) || doc.readings.length === 0) err('readings must be a non-empty array');
    if (!Array.isArray(doc.unrepresentableReadings)) err('unrepresentableReadings must be an array');
    const ids = [];
    (Array.isArray(doc.readings) ? doc.readings : []).forEach((r, i) => {
        const at = `readings[${i}]`;
        if (!isObj(r)) { err(`${at} must be an object`); return; }
        for (const k of Object.keys(r)) if (!READING_KEYS.includes(k)) err(`${at} unknown key: ${k}`);
        if (!isStr(r.id)) err(`${at}.id required`); else ids.push(r.id);
        if (!isStr(r.description)) err(`${at}.description required`);
        if (!validSourceRef(r.sourceRef)) err(`${at}.sourceRef must be {sourceId, locator}`);
        if (!isStr(r.adjudicationRef)) err(`${at}.adjudicationRef required`);
        if (!Array.isArray(r.dependsOnDecisions) || !r.dependsOnDecisions.every((d) => DECISION_ID.test(d))) err(`${at}.dependsOnDecisions must list register ids`);
        if (r.representable !== true) err(`${at}.representable must be true (unsupported readings go in unrepresentableReadings)`);
        if (!(r.brightnessProfile === null || isStr(r.brightnessProfile))) err(`${at}.brightnessProfile must be null or a profile id`);
        if (!isObj(r.condition)) err(`${at}.condition must be a condition node`);
        if (!Array.isArray(r.qualifiers)) err(`${at}.qualifiers must be an array`);
        else {
            const qids = new Set();
            r.qualifiers.forEach((q, j) => {
                const v = validateQualifier(q);
                if (!v.ok) err(`${at}.qualifiers[${j}]: ${v.errors.join('; ')}`);
                if (isObj(q) && q.activation !== 'inactive') err(`${at}.qualifiers[${j}] must be inactive`);
                if (isObj(q) && qids.has(q.id)) err(`${at}.qualifiers[${j}] duplicate id`);
                if (isObj(q)) qids.add(q.id);
            });
        }
        const ops = treeOps([r.condition, ...(Array.isArray(r.qualifiers) ? r.qualifiers.map((q) => q?.condition) : [])]);
        const usesBrightness = ops.has('brightness_in');
        if (usesBrightness && !isStr(r.brightnessProfile)) err(`${at} uses brightness_in without a brightnessProfile`);
        if (!usesBrightness && r.brightnessProfile !== null) err(`${at} names a brightnessProfile but has no brightness_in leaf`);
        if (!validWitnesses(r.witnesses)) err(`${at}.witnesses must be {positive[], negative[]} of tuples`);
    });
    (Array.isArray(doc.unrepresentableReadings) ? doc.unrepresentableReadings : []).forEach((r, i) => {
        const at = `unrepresentableReadings[${i}]`;
        if (!isObj(r)) { err(`${at} must be an object`); return; }
        for (const k of Object.keys(r)) if (!UNREP_KEYS.includes(k)) err(`${at} unknown key: ${k}`);
        if (!isStr(r.id)) err(`${at}.id required`); else ids.push(r.id);
        if (!isStr(r.description)) err(`${at}.description required`);
        if (!validSourceRef(r.sourceRef)) err(`${at}.sourceRef must be {sourceId, locator}`);
        if (!isStr(r.adjudicationRef)) err(`${at}.adjudicationRef required`);
        if (!Array.isArray(r.dependsOnDecisions) || !r.dependsOnDecisions.every((d) => DECISION_ID.test(d))) err(`${at}.dependsOnDecisions must list register ids`);
        if (r.representable !== false) err(`${at}.representable must be false`);
        if (!isStr(r.unsupportedOperand)) err(`${at}.unsupportedOperand required`);
        if (!isStr(r.reason)) err(`${at}.reason required`);
        if (!validWitnesses(r.witnesses)) err(`${at}.witnesses must be {positive[], negative[]} of tuples`);
    });
    if (new Set(ids).size !== ids.length) err('reading ids must be unique');
    if (!(Array.isArray(doc.readings) && doc.readings.some((r) => r?.id === doc.baselineReadingId))) err('baselineReadingId must name a representable reading');
    return { ok: errors.length === 0, errors };
}

/** Reads every <claimId>.json in a scenario directory; throws on an invalid file or a name/claimId mismatch. */
export function loadScenarios(dir = DEFAULT_SCENARIO_DIR) {
    const out = {};
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
        const doc = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
        const v = validateScenario(doc);
        if (!v.ok) throw new Error(`invalid scenario ${file}: ${v.errors.join('; ')}`);
        if (`${doc.claimId}.json` !== file) throw new Error(`scenario ${file} names claimId ${doc.claimId}`);
        out[doc.claimId] = doc;
    }
    return out;
}

/** Current runtime gate for the claim on its host palace, read from the unchanged pipeline. */
function runtimeGate(claimId, palace, chart) {
    let reading;
    try { reading = interpretChart(chart); } catch { return null; }
    if (!reading?.ok || !Array.isArray(reading.statements)) return null;
    const statement = reading.statements.find((s) => s.functionId === palace && !s.thanOverlay);
    const gate = statement?.claimApplicability?.find((g) => g.claimId === claimId);
    if (!gate || typeof gate.eligible !== 'boolean' || !Array.isArray(gate.reasons)) return null;
    return { eligible: gate.eligible, reasons: [...gate.reasons] };
}

/**
 * Evaluate one tree; brightness_in leaves go to the reading's single named profile (no fallback), bound to the
 * claim's source edition (`expected`), so a profile of any other edition is PROFILE_MISMATCH.
 */
function evaluateTree(node, facts, profileId, profiles, expected, scope) {
    const brightness = [];
    const ctx = profileId ? {
        resolvers: {
            brightness_in: (leaf, f, info) => {
                const r = evaluateBrightnessLeaf(profileId, leaf, f, { profiles, expected });
                if (r.result === 'UNRESOLVED') brightness.push({ path: info.path, reasons: [...r.reasons] });
                return r.result;
            }
        }
    } : {};
    const result = evaluateSemanticCondition(node, facts, ctx);
    const unresolved = result.unresolved.map((u) => {
        const b = brightness.find((x) => x.path === u.path);
        return { scope, path: u.path, op: u.op, reason: u.reason, ...(b ? { profileId, detail: b.reasons } : {}) };
    });
    return { result, ctx, unresolved, evaluated: result.evaluated.map((e) => ({ scope, ...e })) };
}

function compare(baselineEligible, applicability) {
    if (typeof baselineEligible !== 'boolean' || applicability === 'UNRESOLVED') return 'UNRESOLVED';
    const fires = applicability === 'APPLIES';
    if (fires === baselineEligible) return 'SAME';
    return fires ? 'GAINED' : 'LOST';
}

function diagnoseReading(doc, reading, gate, facts, profiles) {
    const base = {
        claimId: doc.claimId,
        readingId: reading.id,
        label: DIAGNOSTIC_LABEL,
        sourceProfile: doc.sourceProfile,
        brightnessProfile: reading.brightnessProfile ?? null,
        representable: reading.representable === true,
        baselineEligible: gate ? gate.eligible : null
    };
    if (reading.representable !== true) {
        return {
            ...base,
            baseStatus: 'UNRESOLVED',
            hypotheticalApplicability: 'UNRESOLVED',
            evaluatedConditions: [],
            unresolvedOperands: [{ scope: 'reading', path: null, op: null, reason: 'UNSUPPORTED_OPERAND', operand: reading.unsupportedOperand }],
            qualifiers: [],
            alternativeNotes: [],
            reasonCodes: sortedUnique(['NOT_REPRESENTABLE', `UNSUPPORTED_OPERAND_${reading.unsupportedOperand.toUpperCase()}`, ...(gate ? [] : ['BASELINE_UNAVAILABLE'])]),
            comparison: 'UNRESOLVED'
        };
    }
    const profileId = reading.brightnessProfile ?? null;
    const expected = { sourceId: doc.sourceEdition.sourceId, editionId: doc.sourceEdition.editionId };
    const cond = evaluateTree(reading.condition, facts, profileId, profiles, expected, 'condition');
    const evaluated = [...cond.evaluated];
    const unresolved = [...cond.unresolved];
    // Qualifier traces: each condition is evaluated once more on its own for the trace (pure, same result).
    for (const q of reading.qualifiers) {
        const t = evaluateTree(q.condition, facts, profileId, profiles, expected, q.id);
        evaluated.push(...t.evaluated);
        unresolved.push(...t.unresolved);
    }
    const q = applyQualifiers(cond.result.status, reading.qualifiers, facts, {
        evaluate: (node, f, ctx) => evaluateSemanticCondition(node, f, ctx),
        ctx: cond.ctx
    });
    const reasons = [...cond.result.reasons];
    for (const r of q.reasons) if (r.view !== 'active') reasons.push(r.code);
    for (const u of unresolved) if (u.detail) reasons.push(...u.detail);
    let applicability = q.hypotheticalApplicability;
    if (!gate) { applicability = 'UNRESOLVED'; reasons.push('BASELINE_UNAVAILABLE'); }
    else if (doc.composition === 'CONJOINS_RUNTIME_GATE') {
        if (!gate.eligible) { applicability = 'NOT_APPLICABLE'; reasons.push('RUNTIME_GATE_NOT_MET'); }
    } else {
        const other = gate.reasons.filter((r) => !CONDITION_GATE_REASONS.has(r));
        if (other.length) { applicability = 'NOT_APPLICABLE'; reasons.push('NON_CONDITION_GATE_FAILED', ...other); }
        else if (gate.reasons.includes(RUNTIME_NOT_EVALUATED)) {
            // The runtime could not evaluate the source predicate on this chart (missing or ambiguous palace,
            // inconsistent star index, ...). That is a data-integrity failure, not a condition outcome: fail closed.
            applicability = 'UNRESOLVED';
            reasons.push('RUNTIME_CONDITIONS_NOT_EVALUATED');
        }
    }
    const alternativeNotes = applicability === 'APPLIES'
        ? reading.qualifiers.filter((x, i) => x.kind === 'ALTERNATIVE_CASE' && x.precedence?.decision === 'BASE_PREVAILS'
            && q.perQualifier[i].conditionStatus === 'MATCH').map((x) => x.id)
        : [];
    return {
        ...base,
        baseStatus: cond.result.status,
        hypotheticalApplicability: applicability,
        evaluatedConditions: evaluated,
        unresolvedOperands: unresolved,
        qualifiers: q.perQualifier,
        alternativeNotes,
        reasonCodes: sortedUnique(reasons),
        comparison: compare(gate ? gate.eligible : null, applicability)
    };
}

/**
 * Diagnose every candidate reading of one claim on one normalized chart.
 *
 * @param {string} claimId
 * @param {object} normalizedChart  normalizeChart() output (with lunar info, as the pipeline receives it)
 * @param {{ enabled?: boolean, scenarios?: Record<string, object>, profiles?: object }} options
 *        enabled must be exactly true; otherwise nothing is read or evaluated.
 *        scenarios: claimId -> scenario document (see loadScenarios). profiles: brightness profiles
 *        (see loadBrightnessProfiles); a missing profile makes brightness leaves UNRESOLVED.
 * @returns {{ enabled: false, gate } | { enabled: true, gate, claimId, label, ok, errors, baseline, records[] }}
 */
export function runClaimDiagnostics(claimId, normalizedChart, options = {}) {
    if (!isObj(options) || Object.getOwnPropertyDescriptor(options, 'enabled')?.value !== true) {
        return { enabled: false, gate: DIAGNOSTICS_GATE };
    }
    // Options are read as own data properties only: a getter or Proxy on the options, the scenario map or the
    // scenario never runs, and an unreadable one is an INVALID_SCENARIO, not a throw.
    const scenariosProp = ownData(options, 'scenarios');
    const profilesProp = ownData(options, 'profiles');
    const profiles = profilesProp.data ? profilesProp.value : undefined;
    const scenarios = scenariosProp.data ? scenariosProp.value : undefined;
    const out = { enabled: true, gate: DIAGNOSTICS_GATE, claimId, label: DIAGNOSTIC_LABEL, ok: false, errors: [], baseline: null, records: [] };
    const invalid = (...more) => { out.errors.push('INVALID_SCENARIO', ...more); return out; };
    if (types.isProxy(options) || (scenariosProp.found && !scenariosProp.data) || (isObj(scenarios) && types.isProxy(scenarios))) return invalid(INVALID_SCENARIO_DATA);
    const entry = isObj(scenarios) && typeof claimId === 'string' ? ownData(scenarios, claimId) : null;
    if (!entry || !entry.found) { out.errors.push('NO_SCENARIO'); return out; }
    if (!entry.data) return invalid(INVALID_SCENARIO_DATA);
    if (!entry.value) { out.errors.push('NO_SCENARIO'); return out; }
    const v = validateScenario(entry.value);
    if (!v.ok) return invalid(...v.errors);
    // Evaluate the validated snapshot, never the caller's live object.
    const doc = snapshotData(entry.value, SCENARIO_LIMITS).value;
    if (doc.claimId !== claimId) return invalid(...v.errors);
    const gate = runtimeGate(claimId, doc.palace, normalizedChart);
    const facts = factsForChart(normalizedChart);
    out.ok = true;
    out.baseline = gate ? { eligible: gate.eligible, reasons: gate.reasons } : null;
    out.records = [...doc.readings, ...doc.unrepresentableReadings].map((r) => diagnoseReading(doc, r, gate, facts, profiles));
    return out;
}
