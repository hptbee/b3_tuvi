import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validate, validatePointers, validateIdentity } from './validate-ledger.mjs';
import { checkPins, buildLedger, loadInputs, serialize } from './build-ledger.mjs';

// Independent reads: plain fs + JSON.parse, no builder helpers.
const root = new URL('../../../../', import.meta.url);
const raw = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const here = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const ledger = here('./cell-ledger.generated.json'), summary = here('./summary.generated.json'), method = here('./ledger-method.authored.json');

test('committed ledger validates: pins, regeneration, identity and every pointer', () => {
    const { problems, pointers } = validate();
    assert.deepEqual(problems, []);
    assert.ok(pointers > 168);
});

test('axis counts match an independent recomputation from the raw inputs', () => {
    const kri = raw('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json');
    const specs = raw('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json');
    const nav = raw('docs/knowledge/research/knowledge-first-batch-2/major-star-palace-index.json');
    const v3 = raw('backend/src/knowledge/v3Release/v3-release.v1.json');
    const ctx = raw('backend/src/knowledge/contextualRelease/contextual-release.v1.json');
    const majors = new Set(nav.stars.map((s) => s.starId));
    const all = nav.cells.map((c) => c.cellId);
    assert.equal(new Set(all).size, 168);
    const located = new Set(kri.cells.map((c) => c.cellId).filter((id) => all.includes(id)));
    assert.equal(summary.perAxis.SOURCE_LOCATED.LOCATED, located.size);
    assert.equal(summary.perAxis.SOURCE_LOCATED.NOT_LOCATED, 168 - located.size);
    assert.deepEqual(summary.notLocatedCells, all.filter((id) => !located.has(id)));
    const authored = new Set(specs.units.filter((u) => majors.has(u.starId)).map((u) => `${u.palace}:${u.starId}`));
    assert.equal(summary.perAxis.UNIT_AUTHORED.AUTHORED, authored.size);
    assert.equal(summary.units.inMajorCells, specs.units.filter((u) => majors.has(u.starId)).length);
    const conflicting = kri.cells.filter((c) => c.researchStatesObserved.includes('CONFLICTING')).length;
    assert.equal(summary.disputeTagCells.CONFLICTING, conflicting);
    const released = [...v3.candidates, ...ctx.candidates].filter((c) => c.publication === 'released').length;
    assert.equal(summary.releaseCandidates.released, released);
    assert.equal(summary.perAxis.RELEASED.NOT_RELEASED ?? 0, released ? 168 - summary.perAxis.RELEASED.RELEASED : 168);
    assert.equal(summary.releaseCandidates.inMajorCells, v3.candidates.length + ctx.candidates.length);
    for (const axis of Object.keys(summary.perAxis)) assert.equal(Object.values(summary.perAxis[axis]).reduce((a, b) => a + b, 0), 168, axis);
});

test('baseline facts at this checkpoint', () => {
    assert.equal(summary.perAxis.SOURCE_LOCATED.LOCATED, 167);
    assert.deepEqual(summary.notLocatedCells, ['tai_bach:that_sat']);
    assert.equal(summary.perAxis.UNIT_AUTHORED.AUTHORED, 14);
    assert.equal(summary.perAxis.RELEASED.NOT_RELEASED, 168);
    assert.equal(summary.perAxis.NO_SOURCE.SOURCE_EVIDENCE_PRESENT, 168);
});

const tamper = (fn) => { const x = structuredClone(ledger); fn(x); return validatePointers(x).problems; };
test('a tampered pointer index fails', () => {
    const p = tamper((x) => { const e = x.cells.find((c) => c.cellId === 'menh:thien_phu').UNIT_AUTHORED.units[0].evidence; e.pointer = e.pointer.replace(/\d+$/, (n) => String(Number(n) + 1)); });
    assert.ok(p.some((m) => m.startsWith('menh:thien_phu:')));
});
test('a pointer to a missing location fails', () => {
    assert.ok(tamper((x) => { x.cells[0].SOURCE_LOCATED.evidence[0].pointer = '/cells/9999'; }).some((m) => m.includes('unresolved')));
});
test('a tampered asserted state fails', () => {
    assert.ok(tamper((x) => { const r = x.cells.find((c) => c.RELEASED.candidates).RELEASED.candidatesDetail[0]; r.evidence.assert.publication = 'released'; }).length > 0);
});
test('a tampered scalar evidence value fails', () => {
    assert.ok(tamper((x) => { const s = x.cells.flatMap((c) => c.DISPUTED.signals).find((s) => s.tag === 'D-8a'); s.evidence.equals = 'D-1'; }).length > 0);
});
test('a tampered path fails', () => {
    assert.ok(tamper((x) => { x.cells[0].NAVIGATION_LITERAL.evidence[0].path = 'docs/knowledge/research/none.json'; }).some((m) => m.includes('unreadable')));
});
test('a changed input pin fails', () => {
    const m = structuredClone(method); m.inputSha256LF.starSpecs = '0'.repeat(64);
    assert.ok(checkPins(m).some((p) => p.includes('starSpecs')));
});
test('a promoted cell state is detected as stale', () => {
    const { ledger: fresh } = buildLedger(loadInputs());
    const x = structuredClone(ledger); x.cells.find((c) => c.cellId === 'tai_bach:that_sat').SOURCE_LOCATED.state = 'LOCATED';
    assert.notEqual(serialize(x), serialize(fresh));
    assert.equal(serialize(ledger), serialize(fresh));
});
test('an out-of-vocabulary state or a release-authority claim fails identity', () => {
    const nav = raw(method.inputs.navigationIndex);
    const x = structuredClone(ledger); x.cells[0].EXECUTABLE.state = 'RELEASE_READY'; x.releaseAuthority = 'GRANTED';
    const p = validateIdentity(x, method, nav);
    assert.ok(p.some((m) => m.includes('releaseAuthority')) && p.some((m) => m.includes('RELEASE_READY')));
});
