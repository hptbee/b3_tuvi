import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { resolveRuleE } from '../src/knowledge/semantics/interpretationV3/peers.js';
import { evaluateV3Batch } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { loadApplicabilityCorpus } from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
import { chartContext, cast, REF001, rawUnit, prepared } from './fixtures/v3Applicability.mjs';
import { prepareV3Unit } from '../src/knowledge/semantics/interpretationV3/applicability.js';
const root = fileURLToPath(new URL('../../', import.meta.url));
const corpus = loadApplicabilityCorpus(root), handles = corpus.entries.map(e => e.handle);
const context = chartContext();
const batch = (input = REF001, hs = handles) => evaluateV3Batch(hs, chartContext(cast(input)).handle);
const find = (b, id) => { assert.equal(b.valid, true, JSON.stringify(b.errors)); return b.results.find(r => r.unitId === id); };

test('literal Rule E matrix uses normative effect and intrinsic peer outcomes, never valence', () => {
    const statuses = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'EXCLUDED', 'DOES_NOT_APPLY', 'NOT_EVALUABLE'];
    for (const own of statuses) for (const result of statuses) for (const peerEffect of ['LIVE_PEER', 'SHOWN_TOGETHER', 'NONE']) {
        const expected = ['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(own) && peerEffect === 'LIVE_PEER' && ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'].includes(result) ? 'CONTESTED' : own;
        // Explicit synthetic cross-star peer decision, not an invented production relation or chart.
        assert.equal(resolveRuleE(own, [{ result, peerEffect, host: 'other_star', polarity: 'favourable' }]), expected);
        assert.equal(resolveRuleE(own, [{ result, peerEffect, host: 'same_star', polarity: 'unfavourable' }]), expected);
    }
});

test('Ref001 CSI-D-027 retains reciprocal contested clauses and complete unresolved relation evidence', () => {
    const b = batch();
    for (const suffix of ['05', '06']) {
        const row = find(b, `CSI-v1-tu_vi-phu_the-${suffix}`);
        assert.equal(row.intrinsicResult, 'APPLIES'); assert.equal(row.result, 'CONTESTED');
        const peer = row.peers.find(p => p.relationId === 'REL-R-01');
        assert.equal(peer.result, 'APPLIES'); assert.equal(peer.live, true);
        assert.equal(peer.relationStatus, 'UNRESOLVED'); assert.equal(peer.relationType, null);
        assert.ok(peer.relation.packetRefs.some(ref => ref.includes('CSI-D-027')));
        assert.ok(row.cellDisputes.some(d => d.id === 'CSI-D-027'));
        assert.ok(peer.relation.rationale.includes('does not prove'));
        assert.equal(Object.isFrozen(peer.relation.evidence), true);
    }
    const reversed = batch(REF001, [...handles].reverse());
    assert.deepEqual(new Map(b.results.map(r => [r.unitId, r])), new Map(reversed.results.map(r => [r.unitId, r])));
});

test('nonapplicable male-gated peer never contests female Ref001; dispute remains disclosed', () => {
    const b = batch({ ...REF001, gender: -1 });
    const row = find(b, 'CSI-v1-tu_vi-phu_the-05');
    assert.equal(row.result, 'APPLIES');
    const peer = row.peers.find(p => p.relationId === 'REL-R-01');
    assert.equal(peer.result, 'DOES_NOT_APPLY'); assert.equal(peer.live, false);
    assert.ok(row.cellDisputes.some(d => d.id === 'CSI-D-027'));
});

test('same-star compatible and nonlive lint peers preserve results and decisive conventions', () => {
    const b = batch();
    const dong = find(b, 'CSI-v2-thien_dong-no_boc-10');
    assert.equal(dong.result, 'APPLIES');
    assert.ok(dong.peers.some(p => p.relationId === 'REL-R-08' && p.peerEffect === 'SHOWN_TOGETHER' && p.result === 'APPLIES'));
    assert.ok(dong.peers.some(p => p.relationStatus === 'UNVERIFIED_LINT' && p.result === 'DOES_NOT_APPLY' && !p.live));
    for (const id of ['CSI-v1-thien_phu-menh-12', 'CSI-v2-thien_phu-menh-01']) {
        const row = find(b, id);
        assert.equal(row.result, 'APPLIES_UNDER_CONVENTION'); assert.ok(row.conventions.length);
        assert.ok(row.peers.some(p => p.relationId === 'REL-R-05' && p.peerEffect === 'SHOWN_TOGETHER'));
    }
});

test('real engine-cast cross-host compatible pair shares function palace without false contest', () => {
    const b = batch({ name: '', day: 15, month: 6, year: 1990, hour: 0, gender: -1 });
    for (const star of ['tu_vi', 'thien_phu']) {
        const row = find(b, `CSI-v1-${star}-phuc_duc-02`);
        assert.equal(row.result, 'APPLIES');
        assert.ok(row.peers.some(p => p.relationId === 'REL-0056' && p.result === 'APPLIES' && p.peerEffect === 'SHOWN_TOGETHER'));
    }
});

test('missing LIVE encoding or omitted batch member is explicit unknown, never silently inapplicable', () => {
    const row = find(batch(), 'CSI-v1-tu_vi-tai_bach-01');
    const missing = row.peers.find(p => p.relationId === 'REL-0109');
    assert.equal(missing.unitId, 'CSI-v1-tu_vi-tai_bach-10');
    assert.equal(missing.availability, 'MISSING_ENCODING_OR_BATCH_MEMBER');
    assert.equal(missing.result, 'UNRESOLVED'); assert.equal(missing.live, true);
    const one = batch(REF001, [prepared('CSI-v1-tu_vi-phu_the-05').handle]);
    assert.equal(find(one, 'CSI-v1-tu_vi-phu_the-05').result, 'CONTESTED');
});

test('batch handles and bounds fail closed, and relation mutation cannot spoof prepared metadata', () => {
    for (const hs of [[], Array(513).fill(handles[0]), [handles[0], handles[0]], [{}], [null]]) assert.equal(evaluateV3Batch(hs, context.handle).valid, false);
    assert.equal(evaluateV3Batch(handles, {}).valid, false);
    const raw = structuredClone(rawUnit('CSI-v1-tu_vi-phu_the-05'));
    const p = prepareV3Unit(raw.unit, raw.registry); assert.equal(p.valid, true);
    raw.registry.reviewedPacket.relations.relations.find(r => r.id === 'REL-R-01').peerEffect = 'NONE';
    assert.equal(prepareV3Unit(raw.unit, raw.registry).valid, false);
    const row = find(evaluateV3Batch([p.handle], context.handle), raw.unit.unitId);
    assert.equal(row.result, 'CONTESTED');
});

test('batch containers reject hostile descriptors and iterators without executing caller code (B001)', () => {
    const handle = prepared('CSI-v1-tu_vi-phu_the-05').handle;
    let calls = 0;
    const trap = () => { calls++; throw Error('caller code must not run'); };
    const proxy = new Proxy([handle], { get: trap, ownKeys: trap, getOwnPropertyDescriptor: trap, getPrototypeOf: trap });
    const revocable = Proxy.revocable([handle], {}); revocable.revoke();
    const getter = Object.defineProperty([handle], '0', { enumerable: true, get: trap });
    const iterator = Object.defineProperty([handle], Symbol.iterator, { value: trap });
    const iteratorGetter = Object.defineProperty([handle], Symbol.iterator, { get: trap });
    const nonEnumerable = Object.defineProperty([handle], '0', { value: handle, enumerable: false });
    const extra = Object.assign([handle], { extra: true });
    const inherited = Object.setPrototypeOf([handle], { [Symbol.iterator]: trap });
    const sparse = Array(1);
    const lengthGetter = Object.defineProperty({}, 'length', { get: trap });
    class HandleArray extends Array {}
    for (const input of [proxy, revocable.proxy, getter, iterator, iteratorGetter, nonEnumerable, extra, inherited, sparse, lengthGetter, new HandleArray(handle)]) {
        let result;
        assert.doesNotThrow(() => { result = evaluateV3Batch(input, context.handle); });
        assert.equal(result.valid, false); assert.deepEqual(result.results, []);
    }
    assert.equal(calls, 0);
    const handleProxy = new Proxy(handle, { get: trap, ownKeys: trap, getPrototypeOf: trap });
    assert.equal(evaluateV3Batch([handleProxy], context.handle).valid, false);
    const chartProxy = new Proxy(context.handle, { get: trap, ownKeys: trap, getPrototypeOf: trap });
    assert.equal(evaluateV3Batch([handle], chartProxy).valid, false);
    assert.equal(calls, 0);
    assert.equal(evaluateV3Batch(Object.freeze([handle]), context.handle).valid, true, 'descriptor validation retains original opaque handle identity');
});

test('all 170 reviewed relations and 71 cell disputes are retained or explicitly external', () => {
    const b = batch(); assert.equal(b.valid, true, JSON.stringify(b.errors));
    const raw = corpus.inputs.documents.relations;
    const seen = new Set(b.results.flatMap(r => r.peers.map(p => p.relationId)));
    const ids = new Set(b.results.map(r => r.unitId));
    const expected = raw.relations.filter(r => ids.has(r.left) || ids.has(r.right));
    assert.equal(seen.size, expected.length);
    assert.equal(raw.relations.length, 170); assert.equal(raw.cellDisputes.length, 71);
    assert.equal(b.results.filter(r => r.result === 'CONTESTED').length, 2);
});


test('reproducible peer report compares all119 research expectations without forcing unencoded parity', async () => {
    const { buildPeerReport } = await import('../src/knowledge/semantics/interpretationV3/peerReport.js');
    const { readFileSync } = await import('node:fs');
    const actual = buildPeerReport(root);
    const stored = JSON.parse(readFileSync(new URL('../../docs/engineering/quality/V3_PEERS_REF001.json', import.meta.url), 'utf8'));
    assert.deepEqual(actual, stored);
    assert.deepEqual(actual.counts, { DOES_NOT_APPLY: 152, NOT_EVALUABLE: 84, CONTESTED: 2, APPLIES_UNDER_CONVENTION: 2, APPLIES: 2 });
    assert.equal(actual.relations.length, 170); assert.equal(actual.cellDisputes.length, 71);
    assert.equal(actual.p2.rows.filter(r => r.difference === null).length, 28);
    assert.equal(actual.p2.rows.filter(r => r.difference === 'P2_ENCODING_PENDING_SPRINT_C').length, 80);
    assert.equal(actual.p2.rows.filter(r => r.difference === 'MIGRATION_BLOCKER_PRESERVED').length, 11);
    assert.equal(actual.p2.rows.some(r => r.difference === 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE'), false);
});

test('three selected pure Rule E mutations are detected, not exhaustive coverage', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../src/knowledge/semantics/interpretationV3/peers.js', import.meta.url), 'utf8');
    const cases = [
        ['precedence', text => text.replace('positive.has(intrinsicResult)', 'true'), api => api.resolveRuleE('EXCLUDED', [{ peerEffect: 'LIVE_PEER', result: 'APPLIES' }]) === 'EXCLUDED'],
        ['effect', text => text.replace("peer.peerEffect === 'LIVE_PEER'", 'true'), api => api.resolveRuleE('APPLIES', [{ peerEffect: 'SHOWN_TOGETHER', result: 'APPLIES' }]) === 'APPLIES'],
        ['nonlive', text => text.replace("'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'", "'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'DOES_NOT_APPLY'"), api => api.resolveRuleE('APPLIES', [{ peerEffect: 'LIVE_PEER', result: 'DOES_NOT_APPLY' }]) === 'APPLIES'],
    ];
    for (const [id, change, witness] of cases) {
        const altered = change(source); assert.notEqual(altered, source, id);
        const api = await import(`data:text/javascript;base64,${Buffer.from(`${altered}\n// ${id}`).toString('base64')}`);
        assert.equal(witness(api), false, `${id}: selected mutant survived`);
    }
});
