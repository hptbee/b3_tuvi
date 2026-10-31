// Offline reviewed-data joins only: no chart evaluation or publication authority.
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { snapshotData } from '../plainSnapshot.js';

const pins = JSON.parse(readFileSync(new URL('./reviewed-registry-pins.v1.json', import.meta.url), 'utf8'));
export function reviewedDigest(value) {
    // Same canonical shape as the former Object.fromEntries(Object.keys(x).sort().map(...)) form, without the intermediate entry arrays.
    // Arrays keep `map` (species-aware, exactly as before). Assignment and CreateDataProperty differ only for a key that already exists on a
    // fresh object (`__proto__`, `constructor`, `toString`, anything inherited or polluted); such objects keep the original construction.
    const ordered = x => {
        if (Array.isArray(x)) return x.map(ordered);
        if (!x || typeof x !== 'object') return x;
        const keys = Object.keys(x).sort(), out = {};
        if (keys.some(k => k in out)) return Object.fromEntries(keys.map(k => [k, ordered(x[k])])); // decided up front: children are visited once
        for (let i = 0; i < keys.length; i++) out[keys[i]] = ordered(x[keys[i]]);
        return out;
    };
    return createHash('sha256').update(JSON.stringify(ordered(value))).digest('hex');
}

export const REVIEWED_TREE_LIMITS = Object.freeze({ nodes: 256, depth: 16, children: 16 });
const origins = new Set(['SOURCE_STATED', 'PROJECT_CONVENTION', 'SCHOOL_RULE', 'RESEARCH_UNRESOLVED', 'EDITORIAL_SPLIT']);
const metadata = new Set(['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions', 'schoolRef', 'decisionRef', 'alternativeRefs']);
const fail = (code, message) => { throw Object.assign(new Error(message), { code }); };
const equal = (a, b, code, message) => { if (!isDeepStrictEqual(a, b)) fail(code, message); };
const plain = input => {
    const s = snapshotData(input, { nodes: 262144, depth: 64, keys: 8192, string: 24000 });
    if (!s.ok) fail('INVALID_DATA', 'Expected bounded plain reviewed JSON data.');
    return s.value;
};
export function unresolvedReason(record) {
    let reasonCode;
    if (record.origin === 'PROJECT_CONVENTION') reasonCode = 'CONVENTION_OPEN';
    else if (record.origin === 'RESEARCH_UNRESOLVED' && record.conventions.includes('RU.READING_OPEN')) reasonCode = 'READING_OPEN';
    else if (record.origin === 'RESEARCH_UNRESOLVED' && record.conventions.some(c => ['RU.UNDEFINED_SET', 'RU.ERSHA'].includes(c))) reasonCode = 'FORMATION_UNDEFINED';
    else fail('UNSUPPORTED_DOMAIN_MAPPING', 'No reviewed unresolved-operand mapping.');
    return { reasonCode, additionalReasons: record.conventions.includes('RU.MARKER') ? ['PREDICATE_UNSUPPORTED'] : [] };
}
function unitRegistry(unit, side, packet) {
    if (!['condition', 'exclusion'].includes(side)) fail('INVALID_NODE_PATH', 'Unknown tree side.');
    const matches = packet.nodeOrigins.units.filter(r => r.unit === unit);
    if (matches.length !== 1) fail('MISSING_NODE_MAPPING', 'Expected one reviewed unit registry.');
    const row = matches[0], records = row.nodes.filter(r => r.side === side), map = new Map();
    for (const r of records) {
        if (map.has(r.path)) fail('AMBIGUOUS_NODE_MAPPING', 'Duplicate unit/side/path identity.');
        map.set(r.path, r);
    }
    return { row, map };
}
function evidenceOf(row, record, packet) {
    return record.evidence.map(id => {
        const e = row.evidence[id], source = e && packet.specs.sources[e.source];
        if (!e || !source || typeof source.path !== 'string') fail('MISSING_NODE_EVIDENCE', 'Unbound reviewed source evidence.');
        return { file: source.path, startLine: e.startLine, endLine: e.endLine, hash: e.lfSha256, hashMethod: 'LF_SPAN_SHA256' };
    });
}
function checkConventions(record, packet) {
    if (!origins.has(record.origin)) fail('UNSUPPORTED_DOMAIN_MAPPING', 'Unknown reviewed node origin.');
    for (const id of [...record.conventions, ...(record.withinConventions ?? [])]) {
        const found = packet.conventions.conventions.filter(c => c.id === id);
        if (found.length !== 1 || !Array.isArray(found[0].alternatives)) fail('UNKNOWN_CONVENTION', 'Convention or alternatives missing.');
    }
}
function processTree(unit, side, input, packet, annotated) {
    const { row, map } = unitRegistry(unit, side, packet), used = new Set();
    let count = 0;
    const visit = (node, path, depth) => {
        if (++count > REVIEWED_TREE_LIMITS.nodes || depth > REVIEWED_TREE_LIMITS.depth) fail('TREE_LIMIT', 'V3 tree exceeds bounded node/depth limits.');
        if (!node || typeof node !== 'object' || Array.isArray(node)) fail('INVALID_CONDITION', 'Expected a condition node.');
        const r = map.get(path);
        if (!r) fail('MISSING_NODE_MAPPING', `Missing reviewed node: ${unit}/${side}/${path}`);
        used.add(path); checkConventions(r, packet);
        equal(node.op, r.op, 'INVALID_CONDITION', 'Operator differs from reviewed node.');
        const params = Object.fromEntries(Object.entries(node).filter(([k]) => !['op', 'items', 'item'].includes(k) && !metadata.has(k)));
        if (annotated && node.op === 'unresolved') params.operand = node.operand?.operand;
        equal(params, r.params ?? {}, 'INVALID_CONDITION', `Parameters differ at ${unit}/${side}/${path}`);
        const expected = { origin: r.origin, originRef: { unit, side, path }, ruleCode: r.rule,
            conventions: r.conventions, withinConventions: r.withinConventions ?? [], evidence: evidenceOf(row, r, packet) };
        if (annotated && ['schoolRef', 'decisionRef', 'alternativeRefs'].some(key => Object.hasOwn(node, key))) fail('INVALID_NODE_MAPPING', 'Do not assert unreviewed node metadata; reviewed conventions retain all alternatives and decisions.');
        if (annotated) for (const [key, value] of Object.entries(expected)) equal(node[key], value, 'INVALID_NODE_MAPPING', `Reviewed metadata mismatch: ${path}/${key}`);
        const out = { ...node, ...expected };
        if (node.op === 'unresolved') {
            out.operand = { operand: r.params.operand, ...unresolvedReason(r), blocker: 'v3-domain-rulings-p1' };
            if (annotated) equal(node.operand, out.operand, 'UNSUPPORTED_DOMAIN_MAPPING', 'Unresolved reason differs from the reviewed mapping.');
        }
        if (['and', 'or'].includes(node.op)) {
            if (!Array.isArray(node.items) || node.items.length < 1 || node.items.length > REVIEWED_TREE_LIMITS.children || Object.hasOwn(node, 'item')) fail('INVALID_CONDITION', 'Invalid bounded conjunction/disjunction.');
            out.items = node.items.map((n, i) => visit(n, `${path}.items[${i}]`, depth + 1));
        } else if (node.op === 'not') {
            if (!Object.hasOwn(node, 'item') || Object.hasOwn(node, 'items')) fail('INVALID_CONDITION', 'Invalid negation.');
            out.item = visit(node.item, `${path}.item`, depth + 1);
        } else if (Object.hasOwn(node, 'items') || Object.hasOwn(node, 'item')) fail('INVALID_CONDITION', 'Leaf cannot carry child nodes.');
        return out;
    };
    const result = input === null ? null : visit(input, '$', 1);
    if (used.size !== map.size) fail('MISSING_NODE_MAPPING', 'Reviewed node paths were omitted from the tree.');
    return result;
}
export function annotateReviewedTree(unit, side, tree, packet) {
    return processTree(unit, side, plain(tree), plain(packet), false);
}
export function validateReviewedTree(unit, side, tree, packet) {
    try { processTree(unit, side, plain(tree), plain(packet), true); return { valid: true, errors: [] }; }
    catch (e) { return { valid: false, errors: [{ path: `/${side}`, code: e.code ?? 'INVALID_REGISTRY', message: e.message }] }; }
}

/** Capability token for the offline structure-only mode. Only wave2Reconciliation.js and tests may reference it (enforced by a test); production paths always pin. */
export const OFFLINE_NO_PINS = Symbol('b3.offline-no-pins');
export function validateReviewedPacket(input, { pins: pinMode = true } = {}) {
    if (pinMode !== true && pinMode !== OFFLINE_NO_PINS) return { valid: false, errors: [{ path: '/', code: 'PINS_BYPASS_NOT_PERMITTED', message: 'Only the offline capability token may skip pin comparison.' }] };
    const checkPins = pinMode === true;
    try {
        const p = plain(input), keys = new Set();
        // These are reviewed research pins, not source authentication or a human decision.
        // A new domain packet requires an explicit compatibility review and a new pin version.
        // the OFFLINE_NO_PINS token is offline-only (patched overlays that cannot match the committed pins by construction): every
        // structural check below still runs, only the digest comparison against the committed pin version is skipped.
        if (checkPins) {
            if (reviewedDigest(p.conventions) !== pins.conventions || reviewedDigest(p.relations) !== pins.relations
                || reviewedDigest(p.specs.sources) !== pins.sources) fail('INVALID_REGISTRY', 'Reviewed conventions, relations or source bindings differ from the merged packet.');
            for (const u of p.nodeOrigins.units) if (reviewedDigest(u) !== pins.units[u.unit]) fail('INVALID_NODE_MAPPING', 'Reviewed node registry differs from the merged unit record.');
            for (const r of p.migrationRegister?.rows ?? []) if (reviewedDigest(r) !== pins.register[r.unit]) fail('INVALID_REGISTRY', 'Migration-register row differs from the merged packet.');
        }
        for (const u of p.nodeOrigins.units) for (const n of u.nodes) {
            const key = `${u.unit}|${n.side}|${n.path}`;
            if (keys.has(key)) fail('AMBIGUOUS_NODE_MAPPING', 'Duplicate reviewed node identity.');
            keys.add(key); checkConventions(n, p); evidenceOf(u, n, p);
            if (!['condition', 'exclusion'].includes(n.side) || !/^\$(?:\.items\[\d+\]|\.item)*$/.test(n.path)) fail('INVALID_NODE_PATH', 'Noncanonical node path.');
            if (n.op === 'unresolved') unresolvedReason(n);
        }
        for (const r of p.relations.relations) {
            const valid = ['UNRESOLVED', 'UNVERIFIED_LINT'].includes(r.status) ? r.type === null && r.peerEffect === 'LIVE_PEER'
                : r.status === 'DISJOINT_NO_RELATION' ? r.type === null && r.peerEffect === 'NONE'
                    : r.status === 'COMPATIBLE_NO_RELATION' ? r.type === null && ['NONE', 'SHOWN_TOGETHER'].includes(r.peerEffect)
                        : ['PACKET_RULED', 'DOMAIN_OWNER_RULED'].includes(r.status) && ['supports', 'contradicts', 'qualifies', 'variant_of', 'supersedes'].includes(r.type) && ['NONE', 'SHOWN_TOGETHER', 'LIVE_PEER', 'REPLACES_RIGHT'].includes(r.peerEffect);
            if (!valid || r.left === r.right) fail('INVALID_RELATION_REFERENCE', 'Invalid reviewed relation status/type/peer effect.');
        }
        return { valid: true, errors: [] };
    } catch (e) { return { valid: false, errors: [{ path: '/reviewedPacket', code: e.code ?? 'INVALID_REGISTRY', message: e.message }] }; }
}
