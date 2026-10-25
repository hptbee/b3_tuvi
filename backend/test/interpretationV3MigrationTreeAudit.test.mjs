// Independent engineering audit of recorded ASTs, not a source-authenticated meaning oracle.
// These tests read approved packets only; they do not evaluate interpretations or activate records.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const specs = read('../../docs/knowledge/research/contextual-stars-v2/SPECS.json');
const pilot = read('../../docs/knowledge/research/contextual-stars-v1/PILOT_SPECS.json');
const registry = read('../../docs/knowledge/research/v3-domain-rulings-p1/node-origins.json');
const profile = read('../src/knowledge/semantics/profiles/b3-contextual-stars.v2.json');
const rows = registry.units.flatMap(unit => unit.nodes.map(node => ({ ...node, unit: unit.unit })));
const identity = node => [node.unit, node.side, node.path, node.op];
const EXPECTED_ROOTS = [
    ['CSI-v1-thien_phu-thien_di-03', 'exclusion', '$.items[3].items[1]', 'or'],
    ['CSI-v1-thien_phu-thien_di-03', 'exclusion', '$.items[3].items[2]', 'unresolved'],
    ['CSI-v1-thien_phu-thien_di-04', 'exclusion', '$.items[2].items[1]', 'or'],
    ['CSI-v1-thien_phu-thien_di-04', 'exclusion', '$.items[2].items[2]', 'unresolved'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5]', 'and'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5].items[0]', 'not'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5].items[0].item', 'or'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5].items[0].item.items[0]', 'or'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5].items[0].item.items[1]', 'or'],
    ['CSI-v2-thien_dong-tai_bach-02', 'exclusion', '$.items[5].items[1]', 'or'],
];
function walk(node, depth = 1, out = []) {
    if (!node) return out;
    out.push({ node, depth });
    for (const child of node.items ?? []) walk(child, depth + 1, out);
    if (node.item) walk(node.item, depth + 1, out);
    return out;
}

test('tree-limit audit identifies three units, ten recorded fragment roots and 26 affected nodes', () => {
    const affected = rows.filter(node => node.classId === 'C01');
    assert.equal(affected.length, 26);
    assert.deepEqual([...new Set(affected.map(node => node.unit))].sort(), [...new Set(EXPECTED_ROOTS.map(root => root[0]))].sort());
    assert.deepEqual(affected.filter(node => node.conventions.includes('TREE-LIMIT')).map(identity), EXPECTED_ROOTS);
    assert.equal(affected.filter(node => node.withinConventions?.includes('TREE-LIMIT')).length, 16);
});

test('available approved trees contain the recorded coarsening, not an alternate reconstruction', () => {
    for (const id of ['CSI-v1-thien_phu-thien_di-03', 'CSI-v1-thien_phu-thien_di-04']) {
        const before = pilot.candidates.find(candidate => candidate.id === id);
        const current = specs.candidates.find(candidate => candidate.id === id);
        assert.ok(before && current, id);
        assert.deepEqual(before.exclusion, current.exclusion, id);
    }
    assert.equal(pilot.candidates.some(candidate => candidate.id === 'CSI-v2-thien_dong-tai_bach-02'), false);
    const drafted = specs.candidates.filter(candidate => candidate.entryDraft);
    assert.equal(drafted.length, 161);
    for (const candidate of drafted) {
        for (const side of ['condition', 'exclusion']) assert.deepEqual(candidate.entryDraft[side] ?? null, candidate[side] ?? null, `${candidate.id}:${side}`);
    }
});

test('all 161 legacy profile ASTs equal their recorded SPECS counterparts', () => {
    assert.equal(profile.entries.length, 161);
    for (const entry of profile.entries) {
        const candidate = specs.candidates.find(candidate => candidate.id === entry.entryId);
        assert.ok(candidate, entry.entryId);
        for (const side of ['condition', 'exclusion']) assert.deepEqual(entry[side] ?? null, candidate[side] ?? null, `${entry.entryId}:${side}`);
    }
});

test('recorded corpus bounds are measured independently of cached treeStats', () => {
    const trees = specs.candidates.flatMap(candidate => ['condition', 'exclusion'].map(side => candidate[side]).filter(Boolean)).map(tree => walk(tree));
    assert.equal(specs.candidates.length, 242);
    assert.equal(trees.length, 400);
    assert.equal(trees.reduce((sum, tree) => sum + tree.length, 0), 4690);
    assert.equal(Math.max(...trees.map(tree => tree.length)), 61);
    assert.equal(Math.max(...trees.flatMap(tree => tree.map(({ depth }) => depth))), 8);
    assert.equal(Math.max(...trees.flatMap(tree => tree.map(({ node }) => node.items?.length ?? 0))), 8);
});

// Exact metadata classification: no inference from prose, bare operand or classId.
// READING_OPEN takes precedence over RU.ERSHA on research-unresolved rows.
function placeholderReason(node) {
    if (node.origin === 'PROJECT_CONVENTION') return 'CONVENTION_OPEN';
    assert.equal(node.origin, 'RESEARCH_UNRESOLVED', `unmapped origin: ${JSON.stringify(identity(node))}`);
    if (node.conventions.includes('RU.READING_OPEN')) return 'READING_OPEN';
    if (node.conventions.includes('RU.UNDEFINED_SET') || node.conventions.includes('RU.ERSHA')) return 'FORMATION_UNDEFINED';
    assert.fail(`no approved placeholder mapping: ${JSON.stringify(identity(node))}`);
}

test('all 129 unresolved rows have explicit mappings: 91 convention, 28 formation, ten reading', () => {
    const placeholders = rows.filter(node => node.op === 'unresolved');
    assert.equal(placeholders.length, 129);
    const counts = { CONVENTION_OPEN: 0, FORMATION_UNDEFINED: 0, READING_OPEN: 0 };
    for (const node of placeholders) counts[placeholderReason(node)]++;
    assert.deepEqual(counts, { CONVENTION_OPEN: 91, FORMATION_UNDEFINED: 28, READING_OPEN: 10 });
    const marker = placeholders.filter(node => node.conventions.includes('RU.MARKER'));
    assert.deepEqual(marker.map(node => [node.unit, node.side, node.path]), [
        ['CSI-v1-tu_vi-phu_the-01', 'exclusion', '$.items[4].items[1].items[2]'],
        ['CSI-v1-tu_vi-phu_the-02', 'exclusion', '$.items[4].items[1]'],
        ['CSI-v1-tu_vi-phu_the-04', 'exclusion', '$.items[4].items[1]'],
        ['CSI-v1-thien_phu-phu_the-03', 'exclusion', '$.items[4].items[1]'],
    ]);
    for (const node of marker) assert.equal(placeholderReason(node), 'READING_OPEN');
    // The independent reason mapping deliberately has no catch-all default.
    assert.throws(() => placeholderReason({ unit: 'SYN', side: 'condition', path: '$', op: 'unresolved', origin: 'RESEARCH_UNRESOLVED', conventions: [] }));
});
