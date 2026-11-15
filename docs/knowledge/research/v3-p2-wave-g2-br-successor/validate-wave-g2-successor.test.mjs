// node:test for the wave-G2 successor packets: validator pass, solo-gate condition root, not(grade) exclusion arm, equivalence with the
// frozen originals, scope (clean / research-only / left out), null-digest bundles, and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { PACKETS, LEFT_OUT, UNITS } from './units.src.mjs';
import { validate } from './validate-wave-g2-successor.mjs';
import { compare, outcome } from './tools/equivalence.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));

test('the validator passes on the committed files', () => {
    assert.deepEqual(validate(), []);
    assert.match(execFileSync(process.execPath, [here('validate-wave-g2-successor.mjs')], { encoding: 'utf8' }), /OK/);
});
test('scope: 7 clean units, 3 research-only, 2 left out', () => {
    const clean = Object.values(PACKETS).filter(p => p.clean).flatMap(p => p.ids), research = Object.values(PACKETS).filter(p => !p.clean).flatMap(p => p.ids);
    assert.deepEqual(clean.sort(), ['P2:cu_mon:huynh_de:1', 'P2:thai_am:tai_bach:3', 'P2:thai_am:tat_ach:1', 'P2:tham_lang:dien_trach:1', 'P2:tham_lang:huynh_de:1', 'P2:tham_lang:tai_bach:2', 'P2:tham_lang:tu_tuc:1']);
    assert.deepEqual(research.sort(), ['P2:cu_mon:dien_trach:5', 'P2:thai_am:quan_loc:2', 'P2:thai_am:thien_di:1']);
    assert.deepEqual(Object.keys(LEFT_OUT).sort(), ['P2:thai_am:huynh_de:1', 'P2:thai_am:no_boc:1']);
});
test('every successor unit: solo gate root, brightness only in exclusion $.items[0] = not(grade)', () => {
    for (const u of Object.values(build()).flatMap(p => p.units)) {
        const root = u.condition.op === 'or' ? u.condition.items[0] : u.condition;
        assert.equal(root.op, 'host_stars', u.unitId); assert.equal(root.mode, 'exact'); assert.deepEqual(root.stars, [u.starId]);
        assert.equal(u.exclusion.items[0].op, 'not', u.unitId);
        assert.equal(JSON.stringify(u.condition).includes('"brightness"'), false, u.unitId);
    }
});
test('equivalence with the frozen originals on 3456 engine charts (palace hook, synthetic approval)', () => {
    const r = compare();
    assert.equal(r.length, UNITS.length);
    for (const x of r) { assert.deepEqual(x.mismatches, [], x.unitId); assert.ok(x.positive, x.unitId); assert.ok(x.successor.APPLIES > 0, x.unitId); }
});
test('Kleene outcome: an UNRESOLVED grade under not() withholds, never applies', () => {
    const U = { op: 'unresolved' };
    assert.equal(outcome(U, { op: 'not', item: U }, null), 'UNRESOLVED');
    assert.equal(outcome(U, { op: 'or', items: [{ op: 'not', item: U }, U] }, null), 'UNRESOLVED');
});
test('tamper: an `and` condition root (the original layout) is rejected', () => {
    const u = UNITS.find(x => x.id === 'P2:thai_am:tat_ach:1'), saved = u.condition;
    try {
        u.condition = { op: 'and', items: [saved, saved], m: { origin: 'SOURCE_STATED', conventions: [] } };
        const problems = validate({ equivalence: false });
        assert.ok(problems.some(p => /condition root is not the solo gate/.test(p)));
    } finally { u.condition = saved; }
});
