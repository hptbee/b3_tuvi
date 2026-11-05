// node --test docs/knowledge/research/v3-p2-quan-loc-units/validate-quan-loc.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validate } from './validate-quan-loc.mjs';
import { verify } from './tools/verify-witnesses.mjs';
import { search } from './tools/search-witnesses.mjs';
import { build } from './build-units.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { compileP2Placement } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { loadQuanLocSources, loadP2QuanLoc } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import { loadWave2Sources } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Sources.js';
import { loadP2EncodingInputs } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = fileURLToPath(new URL('./', import.meta.url));
const lf = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const packet = () => JSON.parse(lf(HERE + 'quan-loc-units.json'));
const codes = errors => errors.map(e => e.code);

test('the committed packet validates', () => assert.deepEqual(validate(), []));
test('committed derived files equal their deterministic builds', () => {
    assert.equal(lf(HERE + 'quan-loc-units.json'), JSON.stringify(build(), null, 2) + '\n');
    assert.equal(lf(HERE + 'witness-inputs.json'), JSON.stringify(search(), null, 2) + '\n');
});
test('batch 1 scope: seven units, Thiên Cơ 天梁同 recorded as not authored', () => {
    const p = packet();
    assert.equal(p.units.length, UNITS.length);
    assert.deepEqual(p.units.map(u => u.unitId).sort(), ['P2:liem_trinh:quan_loc:1', 'P2:liem_trinh:quan_loc:2', 'P2:tu_vi:quan_loc:1', 'P2:thai_am:quan_loc:1', 'P2:thai_duong:quan_loc:1', 'P2:that_sat:quan_loc:1', 'P2:that_sat:quan_loc:2'].sort());
    assert.equal(NOT_AUTHORED.length, 1);
    assert.equal(NOT_AUTHORED[0].clause, '天梁同文武之材');
    assert.ok(!p.units.some(u => u.starId === 'thien_co'));
});

// ---- tamper tests: each mutation must be caught by the static validator
const mutate = fn => { const p = packet(); fn(p); return validate({ packet: p }); };
test('tamper: clause text', () => assert.ok(codes(mutate(p => { p.units[0].clause = '武曲同權X'; })).includes('CLAUSE_NOT_UNIQUE_IN_LINE')));
test('tamper: locator line hash', () => assert.ok(codes(mutate(p => { p.units[0].locator.lfLineSha256 = '0'.repeat(64); })).includes('LINE_HASH')));
test('tamper: locator line outside the entry', () => assert.ok(codes(mutate(p => { p.units[0].locator.line = 700; })).includes('LOCATOR')));
test('tamper: co-host not the clause co-host', () => assert.ok(codes(mutate(p => { p.units[0].cohostStarId = 'liem_trinh'; })).includes('COHOST_NOT_IN_CLAUSE')));
test('tamper: condition co-host', () => assert.ok(codes(mutate(p => { p.units[0].condition.items[1].starIds[1] = 'tham_lang'; })).includes('CONDITION_SHAPE')));
test('tamper: an exclusion appears', () => assert.ok(codes(mutate(p => { p.units[0].exclusion = p.units[0].condition; })).includes('EXCLUSION_OR_CONVENTION')));
test('tamper: node origin', () => assert.ok(codes(mutate(p => { p.units[0].nodes[2].origin = 'PROJECT_CONVENTION'; })).includes('NODES')));
test('tamper: witness expectation flipped', () => assert.ok(codes(mutate(p => { p.units[0].witnesses[0].expected = 'DOES_NOT_APPLY'; })).includes('EXPECTED_NOT_LITERAL')));
test('tamper: witness facts no longer a positive', () => assert.ok(codes(mutate(p => { p.units[0].witnesses[0].facts.stars = p.units[0].witnesses[0].facts.stars.filter(s => s !== 'vu_khuc'); })).includes('WITNESS_SHAPE')));
test('tamper: witness label', () => assert.ok(codes(mutate(p => { p.units[0].witnesses[0].evidenceClass = 'INDEPENDENT_GOLDEN'; })).includes('WITNESS_LABEL')));
test('tamper: an unit changes (registry pin)', () => assert.ok(codes(mutate(p => { p.units[0].gloss = 'changed'; })).includes('REGISTRY_PIN_DIGEST')));
test('tamper: a unit is dropped (packet pin)', () => assert.ok(codes(mutate(p => { p.units.pop(); p.counts.units -= 1; p.counts.witnesses -= 6; })).includes('PACKET_PIN')));
test('tamper: duplicated source identity', () => assert.ok(codes(mutate(p => { p.units[1] = { ...p.units[1], clause: p.units[0].clause, unitId: p.units[1].unitId }; })).length > 0));
test('tamper: the withheld clause cannot be smuggled in', () => assert.ok(codes(mutate(p => { Object.assign(p.units[0], { clause: '天梁同文武之材', cohostStarId: 'thien_luong', locator: { ...p.units[0].locator, line: 739 } }); })).length > 0));

// ---- registration through the real compiler / preparation boundary
const sources = () => loadQuanLocSources(ROOT);
test('every unit compiles through the real compiler as a Quan Lộc family unit (wave 3, STAGED_NOT_EXECUTABLE)', () => {
    const s = sources();
    for (const raw of s.packets[0].units) {
        const r = compileP2Placement({ ...s.context, raw });
        assert.equal(r.valid, true, raw.unitId + JSON.stringify(r.errors));
        assert.equal(r.wave, 3);
        assert.equal(r.unit.anchors.palace.functionPalaceId, 'quan_loc');
        assert.equal(r.unit.executionStatus, 'STAGED_NOT_EXECUTABLE');
        assert.equal(r.unit.status.editorialRelease.state, 'WITHHELD');
        assert.equal(r.interpretationAllowed, undefined);
        assert.equal(r.dependencies.length, 0);
    }
});
test('registry rejects any byte change, a foreign palace anchor and an unregistered id', () => {
    const s = sources(), raw = s.packets[0].units[0], compile = r => compileP2Placement({ ...s.context, raw: r });
    assert.equal(compile({ ...raw, gloss: raw.gloss + ' ' }).errors[0].code, 'P2_REGISTRY_MISMATCH');
    assert.equal(compile({ ...raw, palace: 'menh' }).errors[0].code, 'P2_REGISTRY_MISMATCH');
    assert.equal(compile({ ...raw, unitId: 'P2:that_sat:quan_loc:99' }).errors[0].code, 'P2_REGISTRY_MISMATCH');
});
test('the Menh-only wave anchors and existing Ref001 compilation are unchanged', () => {
    const { packet: refPacket, ...base } = loadP2EncodingInputs(ROOT), w2 = loadWave2Sources(ROOT);
    const ref = refPacket.units.find(u => u.unitId === 'P2:thien_tuong:quan_loc:5');
    const r = compileP2Placement({ ...base, raw: ref });
    assert.equal(r.valid, true);
    assert.equal(r.wave1, undefined);
    assert.equal(r.wave, undefined);
    const { family, packet: p, context } = w2.contexts[0];
    const menh = p.units.find(u => u.encodeStatus === 'READY');
    const rm = compileP2Placement({ ...context, raw: menh });
    assert.equal(rm.valid, true);
    assert.equal(rm.wave, 2);
    assert.equal(compileP2Placement({ ...context, raw: { ...menh, palace: 'quan_loc' } }).errors[0].code, 'P2_REGISTRY_MISMATCH');
});

// ---- real registry and real cross-wave evaluator over the literal witness expectations
test('registry loads: 7 units prepared, no existing id displaced', () => {
    const l = loadP2QuanLoc(ROOT);
    assert.equal(l.handles.length, 7);
    assert.ok(l.inventory.every(i => i.palaceId === 'quan_loc' && i.publication === 'WITHHELD' && i.interpretationAllowed === false));
});
test('all 42 engine-cast witnesses match the literal expected results on the real evaluator', () => {
    const { failures, doc } = verify();
    assert.deepEqual(failures, []);
    assert.equal(doc.counts.cases, 42);
    assert.equal(lf(HERE + 'witness-verification.json'), JSON.stringify(doc, null, 2) + '\n');
});
