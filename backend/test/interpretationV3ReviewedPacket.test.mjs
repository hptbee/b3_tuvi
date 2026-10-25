// Source-comparative metadata tests; synthetic mutations are not valid chart witnesses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annotateReviewedTree, validateReviewedTree, validateReviewedPacket, unresolvedReason } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const read = path => JSON.parse(readFileSync(new URL(`../../docs/knowledge/research/${path}`, import.meta.url)));
const packet = { nodeOrigins: read('v3-domain-rulings-p1/node-origins.json'), conventions: read('v3-domain-rulings-p1/conventions.json'), relations: read('v3-domain-rulings-p1/relations.json'), specs: read('contextual-stars-v2/SPECS.json') };
const sliced = id => ({ ...packet, nodeOrigins: { units: packet.nodeOrigins.units.filter(u => u.unit === id) }, specs: { sources: packet.specs.sources } });
const metadata = ['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions'];
const projection = node => node === null ? null : Object.fromEntries(Object.entries(node).filter(([key]) => !metadata.includes(key)).map(([key, value]) => [key,
    key === 'items' ? value.map(projection) : key === 'item' ? projection(value) : key === 'operand' && node.op === 'unresolved' ? value.operand : value]));
test('all 4690 nodes join by unit/side/path with unchanged AST projection', () => {
    assert.deepEqual(validateReviewedPacket({ ...packet, specs: { sources: packet.specs.sources } }), { valid: true, errors: [] });
    let nodes = 0;
    for (const source of packet.specs.candidates) {
        const p = sliced(source.id); nodes += p.nodeOrigins.units[0].nodes.length;
        for (const side of ['condition', 'exclusion']) {
            const tree = annotateReviewedTree(source.id, side, source[side] ?? null, p);
            assert.deepEqual(projection(tree), source[side] ?? null, `${source.id}/${side}`);
            assert.deepEqual(validateReviewedTree(source.id, side, tree, p), { valid: true, errors: [] });
        }
    }
    assert.equal(nodes, 4690);
});
test('real origin totals and placeholder reasons include all unresolved and marker combinations', () => {
    const nodes = packet.nodeOrigins.units.flatMap(u => u.nodes);
    const counts = nodes.reduce((o, n) => ({ ...o, [n.origin]: (o[n.origin] ?? 0) + 1 }), {});
    assert.deepEqual(counts, { SOURCE_STATED: 2854, PROJECT_CONVENTION: 1402, SCHOOL_RULE: 369, RESEARCH_UNRESOLVED: 65 });
    const reasons = {}, extra = [];
    for (const node of nodes.filter(n => n.op === 'unresolved')) { const r = unresolvedReason(node); reasons[r.reasonCode] = (reasons[r.reasonCode] ?? 0) + 1; if (r.additionalReasons.length) extra.push(r); }
    assert.deepEqual(reasons, { CONVENTION_OPEN: 91, FORMATION_UNDEFINED: 28, READING_OPEN: 10 }); assert.equal(extra.length, 4);
    for (const r of extra) assert.deepEqual(r, { reasonCode: 'READING_OPEN', additionalReasons: ['PREDICATE_UNSUPPORTED'] });
    assert.throws(() => unresolvedReason({ origin: 'RESEARCH_UNRESOLVED', conventions: [] }), /No reviewed/);
});
test('same rule text has distinct reviewed origins and several conventions without coarse fallback', () => {
    const groups = new Map();
    for (const u of packet.nodeOrigins.units) for (const n of u.nodes) { const a = groups.get(n.rule) ?? new Set(); a.add(JSON.stringify([n.origin, n.conventions])); groups.set(n.rule, a); }
    assert.equal([...groups.values()].filter(v => v.size > 1).length, 181);
    assert.ok(packet.nodeOrigins.units.some(u => u.nodes.some(n => n.conventions.length > 1)));
});
test('every reviewed relation is represented including 95 null and 22 fail-closed lint pairs', () => {
    const rows = packet.relations.relations; assert.equal(rows.length, 170); assert.equal(rows.filter(r => r.type === null).length, 95);
    const lint = rows.filter(r => r.status === 'UNVERIFIED_LINT'); assert.equal(lint.length, 22);
    assert.ok(lint.every(r => r.type === null && r.peerEffect === 'LIVE_PEER'));
    const changed = structuredClone({ ...packet, specs: { sources: packet.specs.sources } }); changed.relations.relations.find(r => r.status === 'UNRESOLVED').peerEffect = 'NONE'; assert.equal(validateReviewedPacket(changed).valid, false);
});
test('missing, duplicate and extra paths, wrong metadata, params, alternatives and evidence fail closed', () => {
    const source = packet.specs.candidates[0], p = sliced(source.id), tree = annotateReviewedTree(source.id, 'condition', source.condition, p);
    for (const mutate of [n => { n.origin = 'RESEARCH_UNRESOLVED'; }, n => { n.originRef.path = '$.item'; }, n => { n.ruleCode += ' '; }, n => { n.evidence[0].hash = 'a'.repeat(64); }, n => { n.conventions.push('UNKNOWN'); }, n => { n.items.pop(); }, n => { n.schoolRef = { schoolId: 'SYN', profileId: 'SYN' }; }, n => { n.items[0].starId = 'thien_phu'; }]) {
        const n = structuredClone(tree); mutate(n); assert.equal(validateReviewedTree(source.id, 'condition', n, p).valid, false);
    }
    for (const mutate of [q => { q.nodeOrigins.units[0].nodes.shift(); }, q => { q.nodeOrigins.units[0].nodes.push(q.nodeOrigins.units[0].nodes[0]); }, q => { q.nodeOrigins.units[0].nodes.push({ ...q.nodeOrigins.units[0].nodes[0], path: '$.items[99]' }); }]) {
        const q = structuredClone(p); mutate(q); assert.equal(validateReviewedTree(source.id, 'condition', tree, q).valid, false);
    }
    const q = structuredClone(p); delete q.conventions.conventions.find(c => c.id === 'DSP-59').alternatives; assert.equal(validateReviewedPacket(q).valid, false);
});

test('synthetic reviewed tree bounds allow 255 nodes without truncation and reject excessive nodes, depth or fanout', () => {
    // Explicit synthetic registry, never asserted to be the pinned real corpus or a reachable chart.
    const source = packet.nodeOrigins.units[0];
    function setup(tree) {
        const nodes = [];
        const walk = (n, path) => {
            nodes.push({ side: 'condition', path, op: n.op, params: Object.fromEntries(Object.entries(n).filter(([k]) => !['op', 'items', 'item'].includes(k))),
                origin: 'SOURCE_STATED', rule: 'SYNTHETIC_RESOURCE_BOUND', conventions: [], evidence: ['J2:128'] });
            n.items?.forEach((x, i) => walk(x, `${path}.items[${i}]`)); if (n.item) walk(n.item, `${path}.item`);
        };
        walk(tree, '$');
        return { ...sliced(source.unit), nodeOrigins: { units: [{ unit: source.unit, evidence: source.evidence, nodes }] } };
    }
    const leaf = () => ({ op: 'star_present', target: 'menh', starId: 'tu_vi' });
    const binary = depth => depth === 0 ? leaf() : { op: 'and', items: [binary(depth - 1), binary(depth - 1)] };
    const tree = binary(7), p = setup(tree);
    const annotated = annotateReviewedTree(source.unit, 'condition', tree, p);
    assert.deepEqual(projection(annotated), tree);
    assert.deepEqual(validateReviewedTree(source.unit, 'condition', annotated, p), { valid: true, errors: [] });
    const oversized = { op: 'and', items: [tree, leaf()] };
    assert.throws(() => annotateReviewedTree(source.unit, 'condition', oversized, setup(oversized)), /bounded node\/depth/);
    let deep = leaf(); for (let i = 0; i < 16; i++) deep = { op: 'not', item: deep };
    assert.throws(() => annotateReviewedTree(source.unit, 'condition', deep, setup(deep)), /bounded node\/depth/);
    const wide = { op: 'and', items: Array.from({ length: 17 }, leaf) };
    assert.throws(() => annotateReviewedTree(source.unit, 'condition', wide, setup(wide)), /bounded conjunction/);
});
