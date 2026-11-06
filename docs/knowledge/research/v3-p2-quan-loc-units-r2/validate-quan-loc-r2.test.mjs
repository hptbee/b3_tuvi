// node --test docs/knowledge/research/v3-p2-quan-loc-units-r2/validate-quan-loc-r2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validate } from './validate-quan-loc-r2.mjs';
import { verify } from './tools/verify-witnesses.mjs';
import { search } from './tools/search-witnesses.mjs';
import { build } from './build-units.mjs';
import { compileP2Placement } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { loadQuanLocSources, loadQuanLocR2Packets, loadP2QuanLoc } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import { applyQuanLocUnitSuccessors } from '../../../../backend/src/knowledge/semantics/interpretationV3/quanLocSuccessors.js';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = fileURLToPath(new URL('./', import.meta.url));
const lf = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const packet = () => JSON.parse(lf(HERE + 'quan-loc-units-r2.json'));
const basePins = () => JSON.parse(lf(ROOT + 'backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json'));
const codes = errors => errors.map(e => e.code);
const ID = 'P2:that_sat:quan_loc:2';

test('the committed packet validates', () => assert.deepEqual(validate(), []));
test('committed derived files equal their deterministic builds', () => {
    assert.equal(lf(HERE + 'quan-loc-units-r2.json'), JSON.stringify(build(), null, 2) + '\n');
    assert.equal(lf(HERE + 'witness-inputs.json'), JSON.stringify(search(), null, 2) + '\n');
});
test('scope: one successor (same id, bound to the frozen batch-1 digest) and Phá Quân :3 authored but not registered', () => {
    const p = packet();
    assert.deepEqual(p.units.map(u => u.unitId), [ID]);
    assert.equal(p.units[0].supersedes.unitDigest, basePins().families[0].units[ID]);
    assert.deepEqual(p.blocked.map(b => [b.unitId, b.status, b.registered, b.releaseCandidate]), [['P2:pha_quan:quan_loc:3', 'AUTHORED_BUT_BLOCKED_PENDING_R2_RULING', false, false]]);
});

// ---- tamper tests: each mutation must be caught by the static validator
const mutate = fn => { const p = packet(); fn(p); return validate({ packet: p }); };
const has = (errors, code) => assert.ok(codes(errors).includes(code), `${code} in ${codes(errors).join()}`);
test('tamper: the condition (a field the successor may not change)', () => has(mutate(p => { p.units[0].condition.items[1].starIds[1] = 'vu_khuc'; }), 'SUCCESSOR_SCOPE'));
test('tamper: the clause', () => has(mutate(p => { p.units[0].clause = '武曲同權貴'; }), 'SUCCESSOR_SCOPE'));
test('tamper: an arm is dropped', () => has(mutate(p => { p.units[0].exclusion.items.pop(); }), 'EXCLUSION_SHAPE'));
test('tamper: the Hỏa Tinh arm becomes a brightness leaf', () => has(mutate(p => { p.units[0].exclusion.items[0] = { op: 'and', items: [p.units[0].exclusion.items[0], { op: 'brightness', target: 'quan_loc', star: 'hoa_tinh', grades: ['H'] }] }; }), 'EXCLUSION_SHAPE'));
test('tamper: an arm cites a line outside the supporting entries', () => has(mutate(p => { p.units[0].exclusionArms[0].lines = [753]; }), 'ARM_LINES'));
test('tamper: an exclusion source line hash', () => has(mutate(p => { p.units[0].exclusionSourceLines[0].lfLineSha256 = '0'.repeat(64); }), 'EXCLUSION_LINE_HASH'));
test('tamper: the CO-1 tag is removed from the union', () => has(mutate(p => { p.units[0].nodes.find(n => n.side === 'exclusion' && n.path === '$').conventions = []; }), 'NODE_CONVENTIONS'));
test('tamper: the host gate is untagged', () => has(mutate(p => { p.units[0].nodes.find(n => n.path === '$.items[1].items[1]').conventions = []; }), 'NODE_CONVENTIONS'));
test('tamper: the superseded digest', () => has(mutate(p => { p.units[0].supersedes.unitDigest = '0'.repeat(64); }), 'SUPERSEDES_BINDING'));
test('tamper: any successor byte (registry pin)', () => has(mutate(p => { p.units[0].notes += ' '; }), 'REGISTRY_PIN_DIGEST'));
test('tamper: a witness expectation flipped to APPLIES', () => has(mutate(p => { p.units[0].witnesses.find(w => w.role === 'excluded_hoa_tinh').expected = 'APPLIES'; }), 'EXPECTED_NOT_LITERAL'));
test('tamper: a required witness role is removed', () => has(mutate(p => { p.units[0].witnesses = p.units[0].witnesses.filter(w => w.role !== 'unresolved_linh_tinh'); }), 'WITNESS_ROLES'));
test('tamper: the former positive_b input', () => has(mutate(p => { p.units[0].witnesses.find(w => w.role === 'former_positive_b').cast.hour = 18; }), 'FORMER_POSITIVE_B'));
test('tamper: the blocked record cannot become a candidate', () => {
    has(mutate(p => { p.blocked[0].encodeStatus = 'READY'; }), 'BLOCKED_STATUS');
    has(mutate(p => { p.blocked[0].releaseCandidate = true; }), 'BLOCKED_STATUS');
    has(mutate(p => { delete p.blocked[0].readings.R2; }), 'BLOCKED_READING');
});

// ---- registration through the real compiler, successor binding and loader
test('the successor compiles through the real compiler under the r2 pin; the batch-1 bytes still compile under the batch-1 pin', () => {
    const s = loadQuanLocSources(ROOT), [r2] = loadQuanLocR2Packets(ROOT), raw = r2.units[0];
    const r = compileP2Placement({ ...s.context, raw });
    assert.equal(r.valid, true, JSON.stringify(r.errors));
    assert.equal(r.wave, 3);
    assert.equal(r.unit.provenance.unitDigest, reviewedDigest(raw));
    assert.equal(r.unit.statement.editorialRefs[0], 'v3-p2-quan-loc-units-r2');
    assert.deepEqual([...new Set(r.unit.exclusion.evidence.map(e => e.startLine))], [756, 757, 758, 760, 761, 762, 763]);
    const old = s.packets[0].units.find(u => u.unitId === ID), o = compileP2Placement({ ...s.context, raw: old });
    assert.equal(o.valid, true);assert.equal(o.unit.exclusion, null);
    assert.equal(compileP2Placement({ ...s.context, raw: { ...raw, notes: raw.notes + ' ' } }).errors[0].code, 'P2_REGISTRY_MISMATCH');
    // The blocked Phá Quân record is not registered anywhere.
    const blocked = { ...raw, unitId: 'P2:pha_quan:quan_loc:3' };
    assert.equal(compileP2Placement({ ...s.context, raw: blocked }).errors[0].code, 'P2_REGISTRY_MISMATCH');
});
test('successor substitution is opt-in, in place, and fails closed on any binding drift', () => {
    const plain = loadP2QuanLoc(ROOT), withSuccessor = loadP2QuanLoc(ROOT, { relationSuccessors: true, unitSuccessors: true });
    assert.equal(plain.handles.length, 7);assert.ok(plain.inventory.every(i => !i.supersedes));
    assert.deepEqual(withSuccessor.inventory.map(i => i.unitId), plain.inventory.map(i => i.unitId));
    assert.deepEqual(withSuccessor.inventory.filter(i => i.supersedes).map(i => [i.unitId, i.supersedes]), [[ID, basePins().families[0].units[ID]]]);
    const s = loadQuanLocSources(ROOT), r2 = loadQuanLocR2Packets(ROOT), pins = basePins();
    const tampered = structuredClone(s.packets);tampered[0].units.find(u => u.unitId === ID).gloss += ' ';
    assert.throws(() => applyQuanLocUnitSuccessors(tampered, r2, pins), /QUAN_LOC_R2_SUPERSEDES_BASE/);
    const r2t = structuredClone(r2);r2t[0].units[0].notes += ' ';
    assert.throws(() => applyQuanLocUnitSuccessors(s.packets, r2t, pins), /QUAN_LOC_R2_PACKET_MISMATCH/);
    const noBase = structuredClone(s.packets);noBase[0].units = noBase[0].units.filter(u => u.unitId !== ID);
    assert.throws(() => applyQuanLocUnitSuccessors(noBase, r2, pins), /QUAN_LOC_R2_SUCCESSOR_WITHOUT_BASE/);
});

// ---- real registry and real cross-wave evaluator over the literal witness expectations
test('all 14 engine-cast witnesses match the literal expected results on the real evaluator', () => {
    const { failures, doc } = verify();
    assert.deepEqual(failures, []);
    assert.equal(doc.counts.cases, 14);
    assert.equal(lf(HERE + 'witness-verification.json'), JSON.stringify(doc, null, 2) + '\n');
    const byRole = Object.fromEntries(doc.observations.map(o => [o.id.split('#')[1], o]));
    for (const role of ['positive_a', 'positive_b']) assert.deepEqual([byRole[role].actual, byRole[role].conventions], ['APPLIES', []], role);
    for (const role of ['excluded_hoa_tinh', 'excluded_minor_malefic', 'former_positive_b']) assert.equal(byRole[role].actual, 'EXCLUDED', role);
    for (const role of ['unresolved_kinh_duong', 'unresolved_linh_tinh', 'unresolved_da_la', 'unresolved_huu_bat']) assert.equal(byRole[role].actual, 'UNRESOLVED', role);
    assert.deepEqual([byRole.under_convention_opposite.actual, byRole.under_convention_opposite.conventions], ['APPLIES_UNDER_CONVENTION', ['B3-ADJ-v1-016']]);
    assert.equal(byRole.uncertain.state, 'not_evaluable');
});
