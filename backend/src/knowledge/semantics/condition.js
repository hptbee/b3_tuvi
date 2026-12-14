import { types } from 'node:util';
import { evaluateCondition } from '../../engine/conditionEval.js';
import { getStarById } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { toLegacyBoxes } from '../../engine/normalizeChart.js';
import { CONDITION_VERSION, LEAF_OPERATORS, LIMITS, copyData, exactKeys, isId, validateInternalCondition } from '../conditional/contract.js';
import { adaptChartFacts, normalizedFacts } from '../conditional/chartFacts.js';

/**
 * Semantic condition engine (internal only, not wired into eligibility or any route).
 * See docs/engineering/semantic-engine/A_CONDITION.md.
 */
export const SEMANTIC_CONDITION_VERSION = 'semantic-condition/v1';

const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';
const UNRESOLVED = 'UNRESOLVED';
const STATUSES = new Set([MATCH, NO_MATCH, UNRESOLVED]);
const LOGIC = new Set(['and', 'or', 'not']);
const PLACEHOLDER = 'unresolved';
const HOST_STARS = 'host_stars';
/** Operators the engine owns. A resolver can never override them. */
const BUILT_IN = new Set([...LOGIC, ...LEAF_OPERATORS, PLACEHOLDER, HOST_STARS]);
/** Executable in conditionEval but rejected by the Sprint 3B contract; only a resolver may answer them. */
const BLOCKED = new Set(['brightness', 'marker', 'tu_hoa']);
const MAIN_STAR_CATEGORY = 'chinh_tinh';
const MAIN_STAR_COUNT = 14;
const LEAF_ENVELOPE = Object.freeze({ sourceId: 'semantic-condition', editionId: 'v1', schoolId: null });
const TRACE_STATUS = Object.freeze({ satisfied: MATCH, not_satisfied: NO_MATCH });

function plain(value) {
    return value !== null && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value));
}

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

const RESOLVER_CACHE = new WeakMap(); // frozen plain ctx -> WeakMap(frozen plain resolvers -> Map(op -> fn))
const CACHED_RESOLVER_MAPS = new WeakSet();
const VERIFIED_FROZEN_LEAF = new WeakSet();
const BUILTIN_LEAF_COMPILE_CACHE = new WeakMap();
const RESOLVER_LEAF_COMPILE_CACHE = new WeakMap();
function isPrimitiveLeafVal(v) {
    return v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 256);
}
function isVerifiedFrozenLeaf(node) {
    if (node === null || typeof node !== 'object' || Array.isArray(node) || types.isProxy(node) || !Object.isFrozen(node)) return false;
    if (VERIFIED_FROZEN_LEAF.has(node)) return true;
    if (!plain(node)) return false;
    const keys = Reflect.ownKeys(node);
    if (keys.length > 16) return false;
    for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (typeof k !== 'string' || k === 'items' || k === 'item') return false;
        const d = Object.getOwnPropertyDescriptor(node, k);
        if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return false;
        const v = d.value;
        if (isPrimitiveLeafVal(v)) continue;
        if (Array.isArray(v)) {
            if (types.isProxy(v) || !Object.isFrozen(v) || Object.getPrototypeOf(v) !== Array.prototype || v.length > 64 || Reflect.ownKeys(v).length !== v.length + 1) return false;
            for (let j = 0; j < v.length; j += 1) {
                const ed = Object.getOwnPropertyDescriptor(v, String(j));
                if (!ed || !ed.enumerable || !Object.hasOwn(ed, 'value') || !isPrimitiveLeafVal(ed.value)) return false;
            }
            continue;
        }
        return false;
    }
    VERIFIED_FROZEN_LEAF.add(node);
    return true;
}

/** Own data-property functions only; built-in operator names are ignored. Getters are never invoked. */
function readResolvers(ctx) {
    if (!plain(ctx) || types.isProxy(ctx)) return new Map();
    const holder = Object.getOwnPropertyDescriptor(ctx, 'resolvers');
    if (!holder || !Object.hasOwn(holder, 'value') || !plain(holder.value) || types.isProxy(holder.value)) return new Map();
    const resolversObj = holder.value;
    const canCache = Object.isFrozen(ctx) && Object.isFrozen(resolversObj);
    if (canCache) {
        const hit = RESOLVER_CACHE.get(ctx)?.get(resolversObj);
        if (hit) return hit;
    }
    const out = new Map();
    for (const [op, d] of Object.entries(Object.getOwnPropertyDescriptors(resolversObj))) {
        if (isId(op) && !BUILT_IN.has(op) && d.enumerable && Object.hasOwn(d, 'value') && typeof d.value === 'function') out.set(op, d.value);
    }
    if (canCache) {
        CACHED_RESOLVER_MAPS.add(out);
        let byResolvers = RESOLVER_CACHE.get(ctx);
        if (!byResolvers) RESOLVER_CACHE.set(ctx, (byResolvers = new WeakMap()));
        byResolvers.set(resolversObj, out);
    }
    return out;
}

function validHostStars(node) {
    if (!exactKeys(node, ['op', 'target', 'stars', 'mode']) || getPalaceById(node.target)?.kind !== 'function') return false;
    if (!['includes', 'exact'].includes(node.mode) || !Array.isArray(node.stars)) return false;
    const min = node.mode === 'includes' ? 1 : 0;
    if (node.stars.length < min || node.stars.length > MAIN_STAR_COUNT || new Set(node.stars).size !== node.stars.length) return false;
    return node.stars.every(id => isId(id) && getStarById(id)?.category === MAIN_STAR_CATEGORY);
}

const VALIDATE_LEAF_CACHE = new Map();
const VALIDATE_LEAF_MAX = 4096;
function validateLeaf(node) {
    const cacheKey = JSON.stringify(node);
    if (VALIDATE_LEAF_CACHE.has(cacheKey)) return VALIDATE_LEAF_CACHE.get(cacheKey);
    const checked = validateInternalCondition({ schemaVersion: CONDITION_VERSION, conditionId: 'semantic-leaf', profile: LEAF_ENVELOPE, evidenceRefs: [], expression: node });
    const res = checked.ok ? deepFreeze(checked) : null;
    if (cacheKey.length <= 4096 && VALIDATE_LEAF_CACHE.size < VALIDATE_LEAF_MAX) VALIDATE_LEAF_CACHE.set(cacheKey, res);
    return res;
}

/**
 * Pass 1: compile the copied tree. Any grammar problem anywhere is collected; a tree with one
 * problem is never evaluated (whole-tree fail-closed, as the Sprint 3B contract validates).
 */
function compile(root, resolvers) {
    const problems = [];
    let nodes = 0;
    let limited = false;
    const visit = (node, path, depth) => {
        const op = plain(node) && typeof node.op === 'string' ? node.op : null;
        if (++nodes > LIMITS.nodes || depth > LIMITS.depth) {
            if (!limited) problems.push({ path, op, reason: 'TREE_LIMIT' });
            limited = true;
            return null;
        }
        if (op === null) { problems.push({ path, op, reason: 'MALFORMED_NODE' }); return null; }
        if (op === 'and' || op === 'or') {
            if (!exactKeys(node, ['op', 'items']) || !Array.isArray(node.items) || node.items.length < 1 || node.items.length > LIMITS.children) {
                problems.push({ path, op, reason: 'MALFORMED_NODE' }); return null;
            }
            return { kind: op, path, op, items: node.items.map((item, i) => visit(item, `${path}.items[${i}]`, depth + 1)) };
        }
        if (op === 'not') {
            if (!exactKeys(node, ['op', 'item'])) { problems.push({ path, op, reason: 'MALFORMED_NODE' }); return null; }
            return { kind: 'not', path, op, item: visit(node.item, `${path}.item`, depth + 1) };
        }
        if (op === HOST_STARS) {
            if (!validHostStars(node)) { problems.push({ path, op, reason: 'INVALID_LEAF' }); return null; }
            return { kind: 'host', path, op, target: node.target, stars: [...node.stars], mode: node.mode };
        }
        if (op === PLACEHOLDER || LEAF_OPERATORS.includes(op)) {
            const checked = validateLeaf(node);
            if (!checked) { problems.push({ path, op, reason: 'INVALID_LEAF' }); return null; }
            if (checked.unsupported.length) return { kind: 'placeholder', path, op, codes: checked.unsupported };
            return { kind: 'leaf', path, op, expression: checked.expression };
        }
        if (resolvers.has(op)) {
            let leaf;
            try { leaf = deepFreeze(copyData(node)); } catch { problems.push({ path, op, reason: 'INVALID_LEAF' }); return null; }
            return { kind: 'resolver', path, op, node: leaf, resolve: resolvers.get(op) };
        }
        problems.push({ path, op, reason: BLOCKED.has(op) ? 'BLOCKED_OPERATOR' : 'UNKNOWN_OPERATOR' });
        return null;
    };
    const compiled = visit(root, '$', 1);
    return { compiled, problems };
}

function hostStars(node, chart) {
    const hosts = chart.palaces.filter(p => p.functionId === node.target);
    if (hosts.length !== 1) return { status: UNRESOLVED, reason: 'INSUFFICIENT_FACTS' };
    const main = new Set(hosts[0].stars.filter(s => s.category === MAIN_STAR_CATEGORY && s.starId).map(s => s.starId));
    const all = node.stars.every(id => main.has(id));
    const hit = node.mode === 'includes' ? all : all && main.size === node.stars.length;
    return { status: hit ? MATCH : NO_MATCH };
}

function kleene(op, statuses) {
    if (op === 'and') return statuses.includes(NO_MATCH) ? NO_MATCH : statuses.includes(UNRESOLVED) ? UNRESOLVED : MATCH;
    return statuses.includes(MATCH) ? MATCH : statuses.includes(UNRESOLVED) ? UNRESOLVED : NO_MATCH;
}

/**
 * Evaluate a condition tree against chart facts with three-valued (Kleene) logic.
 *
 * @param {unknown} node  Condition tree (JSON data). Never mutated; a bounded copy is evaluated.
 * @param {object} facts  A snapshot from factsForChart()/adaptChartFacts(). A failure or forged
 *                        snapshot makes fact leaves UNRESOLVED (INSUFFICIENT_FACTS).
 * @param {{ resolvers?: Record<string, (leaf, facts, info) => 'MATCH'|'NO_MATCH'|'UNRESOLVED'> }} ctx
 * @returns {{ version: string, status: 'MATCH'|'NO_MATCH'|'UNRESOLVED', evaluated: {path,op,status}[], unresolved: {path,op,reason}[], reasons: string[] }}
 * @throws {TypeError} only when `facts` is missing or not an object (programmer misuse).
 */
export function evaluateSemanticCondition(node, facts, ctx = {}) {
    if (facts === null || typeof facts !== 'object') throw new TypeError('evaluateSemanticCondition: facts must be a chart facts snapshot');
    const resolvers = readResolvers(ctx);
    const result = (status, evaluated, unresolved) => ({
        version: SEMANTIC_CONDITION_VERSION, status, evaluated, unresolved,
        reasons: [...new Set(unresolved.map(u => u.reason))].sort()
    });
    let compiledResult = null;
    if (isVerifiedFrozenLeaf(node) && typeof node.op === 'string') {
        if (!resolvers.has(node.op)) {
            compiledResult = BUILTIN_LEAF_COMPILE_CACHE.get(node) ?? null;
            if (!compiledResult) {
                let tree;
                try { tree = copyData(node, { nodes: 2048, depth: 40 }); } catch { return result(UNRESOLVED, [], [{ path: '$', op: null, reason: 'INVALID_INPUT' }]); }
                compiledResult = compile(tree, resolvers);
                deepFreeze(compiledResult.problems);
                BUILTIN_LEAF_COMPILE_CACHE.set(node, compiledResult);
            }
        } else if (CACHED_RESOLVER_MAPS.has(resolvers)) {
            let byNode = RESOLVER_LEAF_COMPILE_CACHE.get(resolvers);
            compiledResult = byNode?.get(node) ?? null;
            if (!compiledResult) {
                let tree;
                try { tree = copyData(node, { nodes: 2048, depth: 40 }); } catch { return result(UNRESOLVED, [], [{ path: '$', op: null, reason: 'INVALID_INPUT' }]); }
                compiledResult = compile(tree, resolvers);
                deepFreeze(compiledResult.problems);
                if (!byNode) RESOLVER_LEAF_COMPILE_CACHE.set(resolvers, (byNode = new WeakMap()));
                byNode.set(node, compiledResult);
            }
        }
    }
    if (!compiledResult) {
        let tree;
        try { tree = copyData(node, { nodes: 2048, depth: 40 }); } catch { return result(UNRESOLVED, [], [{ path: '$', op: null, reason: 'INVALID_INPUT' }]); }
        compiledResult = compile(tree, resolvers);
    }
    const { compiled, problems } = compiledResult;
    if (problems.length) return result(UNRESOLVED, [], problems.map((p) => ({ ...p })));

    const chart = normalizedFacts(facts);
    const evaluated = [];
    const unresolved = [];
    const local = (entry, status, reason) => {
        if (status === UNRESOLVED) unresolved.push({ path: entry.path, op: entry.op, reason });
        return status;
    };
    const run = (entry) => {
        const slot = { path: entry.path, op: entry.op, status: null };
        evaluated.push(slot);
        let status;
        if (entry.kind === 'and' || entry.kind === 'or') status = kleene(entry.kind, entry.items.map(run));
        else if (entry.kind === 'not') {
            const inner = run(entry.item);
            status = inner === MATCH ? NO_MATCH : inner === NO_MATCH ? MATCH : UNRESOLVED;
        } else if (entry.kind === 'placeholder') status = local(entry, UNRESOLVED, 'UNSUPPORTED_OPERAND');
        else if (entry.kind === 'resolver') {
            let answer;
            let failed = false;
            try { answer = entry.resolve(entry.node, facts, Object.freeze({ path: entry.path })); } catch { failed = true; }
            if (failed) status = local(entry, UNRESOLVED, 'RESOLVER_ERROR');
            else if (typeof answer !== 'string' || !STATUSES.has(answer)) status = local(entry, UNRESOLVED, 'RESOLVER_INVALID_RESULT');
            else status = local(entry, answer, 'RESOLVER_UNRESOLVED');
        } else if (!chart) status = local(entry, UNRESOLVED, 'INSUFFICIENT_FACTS');
        else if (entry.kind === 'host') {
            const r = hostStars(entry, chart);
            status = local(entry, r.status, r.reason);
        } else {
            const trace = evaluateCondition(entry.expression, chart);
            status = TRACE_STATUS[trace.status] ?? local(entry, UNRESOLVED, trace.status === 'unknown' ? 'LEAF_UNKNOWN' : 'LEAF_NOT_IMPLEMENTED');
        }
        slot.status = status;
        return status;
    };
    const status = run(compiled);
    return result(status, evaluated, unresolved);
}

/**
 * Facts for a normalized chart (normalizeChart output). Delegates to the existing engine helpers:
 * toLegacyBoxes rebuilds the engine boxes, adaptChartFacts validates and indexes them.
 * Anything that is not a usable normalized chart yields the adapter's failure snapshot.
 */
export function factsForChart(normalizedChart) {
    const chart = normalizedChart;
    if (!plain(chart) || chart.ok !== true || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) return adaptChartFacts({});
    let boxes;
    try { boxes = toLegacyBoxes(chart); } catch { return adaptChartFacts(null); }
    return adaptChartFacts({ tuviInfo: { boxes, menh: Number(chart.menhPalaceId), than: Number(chart.thanPalaceId) } });
}
