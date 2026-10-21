// Claim condition adapter (internal only). Spec: docs/engineering/semantic-engine/G_SHADOW.md
//
// Translates the condition a stored interpretation claim carries today (the runtime `conditionTree`
// with display names, or a formula binding) into the semantic-condition/v1 grammar of condition.js.
// The translation is a deterministic table lookup. Any name, operator, key or shape the tables do not
// cover makes the whole claim UNSUPPORTED: nothing is guessed, defaulted or approximated.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes or app.js. It changes
// no claim and no eligibility rule, and it activates nothing.
import { resolveStar } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { DIA_CHI, THIEN_CAN } from '../../engine/constants.js';
import { LIMITS, copyData, isId } from '../conditional/contract.js';
import { adaptChartFacts } from '../conditional/chartFacts.js';
import { evaluateSemanticCondition } from './condition.js';

export const CLAIM_CONDITION_ADAPTER_VERSION = 'claim-condition-adapter/v1';
export const ADAPTER_STATUSES = Object.freeze(['ADAPTED', 'FORMULA_BOUND', 'UNSUPPORTED']);

const SINGLE_STAR = new Set(['star_present', 'star_absent', 'nhi_hop']);
const MULTI_STAR = new Set(['same_palace', 'opposite', 'tam_hop', 'tam_phuong_tu_chinh', 'flank_split']);
// Executable in the runtime evaluator, but the semantic grammar has no evaluable operand for them. They
// become the grammar's own `unresolved` placeholder (always UNRESOLVED, never evaluated or approximated).
const PLACEHOLDER_OPERAND = Object.freeze({ brightness: 'brightness', tu_hoa: 'tu_hoa' });
// Runtime-only operator with no operand in the semantic contract at all.
const NO_CONTRACT_OPERAND = new Set(['marker']);
const NO_FACTS = adaptChartFacts({});

const plain = (v) => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const keysAre = (node, keys) => Object.keys(node).length === keys.length && keys.every((k) => Object.hasOwn(node, k));

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

/** Own enumerable data property, or `undefined`. A getter or symbol trick is reported, never invoked. */
function own(obj, key, problems, path) {
    const d = Object.getOwnPropertyDescriptor(obj, key);
    if (!d) return undefined;
    if (!Object.hasOwn(d, 'value') || !d.enumerable) { problems.push({ path, op: null, code: 'INVALID_INPUT' }); return undefined; }
    try { return copyData(d.value, { nodes: 4096, depth: 40 }); } catch { problems.push({ path, op: null, code: 'INVALID_INPUT' }); return undefined; }
}

/** Exact catalog display name only (no brightness suffix, alias or trimming); markers are not ordinary stars. */
function starIdOf(name) {
    if (typeof name !== 'string') return { code: 'INVALID_STAR_NAME' };
    const r = resolveStar(name);
    if (r.status !== 'known' || r.canonicalName !== name || r.brightnessStatus !== 'none') return { code: 'UNKNOWN_STAR_NAME' };
    if (r.category === 'marker') return { code: 'MARKER_NOT_A_STAR' };
    return { id: r.starId };
}

// Unambiguous accented spellings of Tí and Tị only. The runtime alias table also maps unaccented `Ty` (and `Tỵ.`),
// but `Ty` can be read as Tý (1) or Tỵ (6), so it is not accepted: an ambiguous name is never resolved.
const BRANCH_SPELLINGS = Object.freeze({ 'Tý': 1, 'Tỵ': 6 });
const AMBIGUOUS_BRANCH = new Set(['Ty']);

/** Exact DIA_CHI name or an unambiguous accented spelling; otherwise null. Never trimmed or normalized. */
function branchIdOf(name) {
    if (typeof name !== 'string' || AMBIGUOUS_BRANCH.has(name)) return null;
    if (Object.hasOwn(BRANCH_SPELLINGS, name)) return BRANCH_SPELLINGS[name];
    const i = DIA_CHI.indexOf(name);
    return i >= 1 ? i : null;
}

function translate(root) {
    const problems = [];
    let nodes = 0;
    const fail = (path, op, code) => { problems.push({ path, op, code }); return null; };
    const target = (node, path, op) => {
        if (!Object.hasOwn(node, 'target')) return fail(path, op, 'MISSING_TARGET');
        if (typeof node.target !== 'string' || getPalaceById(node.target)?.kind !== 'function') return fail(path, op, 'UNKNOWN_TARGET');
        return node.target;
    };
    const stars = (names, path, op) => {
        const ids = [];
        let ok = true;
        names.forEach((name) => {
            const r = starIdOf(name);
            if (r.code) { fail(path, op, r.code); ok = false; } else ids.push(r.id);
        });
        if (ok && new Set(ids).size !== ids.length) { fail(path, op, 'DUPLICATE_OPERAND'); ok = false; }
        return ok ? ids : null;
    };
    const visit = (node, path, depth) => {
        if (++nodes > LIMITS.nodes || depth > LIMITS.depth) return fail(path, null, 'TREE_LIMIT');
        if (!plain(node) || typeof node.op !== 'string') return fail(path, null, 'MALFORMED_NODE');
        const op = node.op;
        if (op === 'and' || op === 'or') {
            if (!keysAre(node, ['op', 'items'])) return fail(path, op, 'UNEXPECTED_KEYS');
            if (!Array.isArray(node.items) || node.items.length < 1 || node.items.length > LIMITS.children) return fail(path, op, 'MALFORMED_NODE');
            const items = node.items.map((item, i) => visit(item, `${path}.items[${i}]`, depth + 1));
            return items.every(Boolean) ? { op, items } : null;
        }
        if (op === 'not') {
            if (!keysAre(node, ['op', 'item'])) return fail(path, op, 'UNEXPECTED_KEYS');
            const item = visit(node.item, `${path}.item`, depth + 1);
            return item ? { op, item } : null;
        }
        if (SINGLE_STAR.has(op)) {
            // The runtime star_absent also takes a zone. Only the default zone (the target palace) has a contract form.
            const zoned = op === 'star_absent' && Object.hasOwn(node, 'zone');
            if (!keysAre(node, zoned ? ['op', 'target', 'star', 'zone'] : ['op', 'target', 'star'])) return fail(path, op, 'UNEXPECTED_KEYS');
            if (zoned && node.zone !== 'target') return fail(path, op, 'UNSUPPORTED_ZONE');
            const t = target(node, path, op);
            const ids = stars([node.star], path, op);
            return t && ids ? { op, target: t, starId: ids[0] } : null;
        }
        if (MULTI_STAR.has(op)) {
            if (!keysAre(node, ['op', 'target', 'stars'])) return fail(path, op, 'UNEXPECTED_KEYS');
            const [min, max] = op === 'flank_split' ? [2, 2] : [1, 8];
            if (!Array.isArray(node.stars) || node.stars.length < min || node.stars.length > max) return fail(path, op, 'OPERAND_COUNT');
            const t = target(node, path, op);
            const ids = stars(node.stars, path, op);
            return t && ids ? { op, target: t, starIds: ids } : null;
        }
        if (op === 'branch') {
            if (!keysAre(node, ['op', 'target', 'branches'])) return fail(path, op, 'UNEXPECTED_KEYS');
            if (!Array.isArray(node.branches) || node.branches.length < 1 || node.branches.length > 12) return fail(path, op, 'OPERAND_COUNT');
            const t = target(node, path, op);
            const ids = node.branches.map(branchIdOf);
            if (node.branches.some((b) => AMBIGUOUS_BRANCH.has(b))) return fail(path, op, 'AMBIGUOUS_BRANCH_NAME');
            if (ids.includes(null)) return fail(path, op, 'UNKNOWN_BRANCH_NAME');
            if (new Set(ids).size !== ids.length) return fail(path, op, 'DUPLICATE_OPERAND');
            return t ? { op, target: t, branchIds: ids } : null;
        }
        if (Object.hasOwn(PLACEHOLDER_OPERAND, op)) {
            // Shape and names are still checked exactly; the operand itself is never evaluated.
            const keys = op === 'brightness' ? ['op', 'target', 'star', 'marks'] : ['op', 'target', 'hoa', 'source'];
            if (!keysAre(node, keys)) return fail(path, op, 'UNEXPECTED_KEYS');
            const t = target(node, path, op);
            const names = op === 'brightness' ? [node.star] : [node.hoa, node.source];
            const ids = stars(names, path, op);
            if (op === 'brightness' && (!Array.isArray(node.marks) || node.marks.length === 0 || !node.marks.every((m) => typeof m === 'string' && m.length > 0))) {
                return fail(path, op, 'OPERAND_COUNT');
            }
            return t && ids ? { op: 'unresolved', operand: PLACEHOLDER_OPERAND[op] } : null;
        }
        if (NO_CONTRACT_OPERAND.has(op)) return fail(path, op, 'NO_CONTRACT_OPERAND');
        return fail(path, op, 'UNKNOWN_OPERATOR');
    };
    const node = visit(root, '$', 1);
    return { node: problems.length ? null : node, problems };
}

function unsupported(problems) {
    return deepFreeze({
        status: 'UNSUPPORTED',
        version: CLAIM_CONDITION_ADAPTER_VERSION,
        reasons: [...new Set(problems.map((p) => p.code))].sort(),
        problems: problems.map((p) => ({ path: p.path, op: p.op, code: p.code }))
    });
}

/**
 * Adapt one stored condition tree (runtime form) to a semantic-condition/v1 node.
 * @returns {{ status: 'ADAPTED', version, node, placeholders: string[] } | { status: 'UNSUPPORTED', version, reasons, problems }}
 */
export function adaptConditionTree(tree) {
    let copy;
    // Bounded JSON copy first: getters, toJSON, inherited properties and cycles are never followed.
    try { copy = copyData(tree, { nodes: 4096, depth: 40 }); } catch { return unsupported([{ path: '$', op: null, code: 'INVALID_INPUT' }]); }
    const { node, problems } = translate(copy);
    if (!node) return unsupported(problems.length ? problems : [{ path: '$', op: null, code: 'MALFORMED_NODE' }]);
    // Final gate: the semantic engine's own compiler must accept the translated tree. On the failure facts snapshot a
    // grammar-valid tree is evaluated (leaves INSUFFICIENT_FACTS); a grammar problem is never evaluated.
    const check = evaluateSemanticCondition(node, NO_FACTS);
    if (check.evaluated.length === 0) {
        return unsupported(check.unresolved.map((u) => ({ path: u.path, op: u.op, code: `SEMANTIC_GRAMMAR_${u.reason}` })));
    }
    const placeholders = [];
    const walk = (n) => {
        if (n.op === 'unresolved') placeholders.push(n.operand);
        (n.items || []).forEach(walk);
        if (n.item) walk(n.item);
    };
    walk(node);
    return deepFreeze({ status: 'ADAPTED', version: CLAIM_CONDITION_ADAPTER_VERSION, node, placeholders: [...new Set(placeholders)].sort() });
}

/**
 * Adapt the condition of one stored interpretation claim.
 *
 * - `conditionTree` and nothing else that the runtime treats as a condition: ADAPTED (or UNSUPPORTED).
 * - No tree, a `formulaCatalogId`, and no `conditions` / `relatedStars` / `rule` (the runtime's
 *   formula-as-condition case): FORMULA_BOUND. The grammar has no formula or year-stem operand, so
 *   the formula binding is returned as data for delegation; it is never mapped to a source condition.
 * - Anything else (mixed condition sources, the legacy relatedStars / conditions / rule path, bad input): UNSUPPORTED.
 *
 * Pure: reads own data properties only, never mutates, returns a deep-frozen object.
 * @returns {{status:'ADAPTED', version, node, placeholders} | {status:'FORMULA_BOUND', version, formula} | {status:'UNSUPPORTED', version, reasons, problems}}
 */
export function adaptClaimCondition(claim) {
    if (!plain(claim)) return unsupported([{ path: 'claim', op: null, code: 'INVALID_CLAIM' }]);
    const problems = [];
    const read = (key) => own(claim, key, problems, `claim.${key}`);
    const claimId = read('claimId');
    const tree = read('conditionTree');
    const formulaCatalogId = read('formulaCatalogId');
    const yearStem = read('yearStem');
    const sourceProfile = read('sourceProfile');
    const relatedPalaces = read('relatedPalaces');
    const conditions = read('conditions');
    const relatedStars = read('relatedStars');
    const rule = read('rule');
    if (problems.length) return unsupported(problems);
    if (typeof claimId !== 'string' || claimId.trim() === '') return unsupported([{ path: 'claim.claimId', op: null, code: 'INVALID_CLAIM' }]);
    const legacyConditions = Boolean(conditions) || (Array.isArray(relatedStars) ? relatedStars.length > 0 : Boolean(relatedStars)) || Boolean(rule);

    if (tree !== undefined) {
        // The runtime would also apply these alongside the tree; the tree alone would not be the whole condition.
        const mixed = [];
        if (formulaCatalogId !== undefined) mixed.push('formulaCatalogId');
        if (yearStem !== undefined) mixed.push('yearStem');
        if (legacyConditions) mixed.push('legacyConditions');
        if (mixed.length) return unsupported(mixed.map((k) => ({ path: `claim.${k}`, op: null, code: 'MIXED_CONDITION_SOURCES' })));
        return adaptConditionTree(tree);
    }
    if (formulaCatalogId === undefined) {
        return unsupported([{ path: 'claim', op: null, code: legacyConditions ? 'LEGACY_CONDITION_PATH_NOT_ADAPTED' : 'NO_CONDITION' }]);
    }
    if (legacyConditions) return unsupported([{ path: 'claim', op: null, code: 'MIXED_CONDITION_SOURCES' }]);
    if (!isId(formulaCatalogId)) problems.push({ path: 'claim.formulaCatalogId', op: null, code: 'INVALID_FORMULA_ID' });
    if (!Array.isArray(relatedPalaces) || relatedPalaces.length !== 1 || typeof relatedPalaces[0] !== 'string'
        || getPalaceById(relatedPalaces[0])?.kind !== 'function') problems.push({ path: 'claim.relatedPalaces', op: null, code: 'UNKNOWN_TARGET' });
    if (yearStem !== undefined && !THIEN_CAN.includes(yearStem)) problems.push({ path: 'claim.yearStem', op: null, code: 'UNKNOWN_YEAR_STEM' });
    if (sourceProfile !== undefined && !isId(sourceProfile)) problems.push({ path: 'claim.sourceProfile', op: null, code: 'INVALID_SOURCE_PROFILE' });
    if (problems.length) return unsupported(problems);
    return deepFreeze({
        status: 'FORMULA_BOUND',
        version: CLAIM_CONDITION_ADAPTER_VERSION,
        formula: { catalogId: formulaCatalogId, target: relatedPalaces[0], sourceProfile: sourceProfile ?? null, yearStem: yearStem ?? null }
    });
}
