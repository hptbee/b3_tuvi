// node:test for the wave-H packets: validator pass, cohort-registrable shape, witness outcomes and positives, tamper rejection.
// Not run by the author (owner-directed development mode); for the coordinator / CI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS, APPLY_SEATS } from './units.src.mjs';
import { validate } from './validate-wave-h.mjs';
import { outcome, charts } from './tools/search-witnesses.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));

test('the validator passes on the committed files', () => {
    assert.deepEqual(validate(), []);
    assert.match(execFileSync(process.execPath, [here('validate-wave-h.mjs')], { encoding: 'utf8' }), /OK/);
});
test('scope: three solo units in three cells, one per palace', () => {
    assert.deepEqual(UNITS.map(u => u.id).sort(), ['P2:thien_co:phu_mau:1', 'P2:thien_dong:tu_tuc:1', 'P2:vu_khuc:tat_ach:1']);
    assert.deepEqual(Object.keys(build()).sort(), ['phu-mau-units-whb.json', 'tat-ach-units-whb.json', 'tu-tuc-units-whb.json']);
});
test('every unit: solo gate root, cohostStarId null, no brightness in the condition, P2-BR pending', () => {
    for (const u of Object.values(build()).flatMap(p => p.units)) {
        const root = u.condition.op === 'or' ? u.condition.items[0] : u.condition;
        assert.equal(root.op, 'host_stars', u.unitId); assert.equal(root.mode, 'exact'); assert.deepEqual(root.stars, [u.starId]);
        assert.equal(u.cohostStarId, null);
        assert.equal(JSON.stringify(u.condition).includes('"brightness"'), false, u.unitId);
        assert.equal(u.encodeStatus, 'READY_PENDING_DECISION'); assert.ok(u.blockers.includes('MDC-P2BR/1#P2-BR'));
    }
});
test('graded units: exclusion $.items[0] is not(grade)', () => {
    const packets = Object.values(build()).flatMap(p => p.units);
    for (const id of ['P2:thien_co:phu_mau:1', 'P2:thien_dong:tu_tuc:1']) {
        const u = packets.find(x => x.unitId === id);
        assert.equal(u.exclusion.items[0].op, 'not'); assert.match(JSON.stringify(u.exclusion.items[0]), /"brightness"/);
    }
});
test('witnesses: a positive at every APPLY_SEATS seat', () => {
    for (const u of Object.values(build()).flatMap(p => p.units))
        for (const b of APPLY_SEATS[u.starId]) assert.ok(u.witnesses.some(w => w.expected === 'APPLIES' && w.facts.branchId === b), `${u.unitId} @${b}`);
});
test('tamper: an exclusion with the tail removed changes an EXCLUDED witness', () => {
    const u = Object.values(build()).flatMap(p => p.units).find(x => x.unitId === 'P2:thien_dong:tu_tuc:1');
    const w = u.witnesses.find(x => x.expected === 'EXCLUDED' && x.why.includes('EX-1'));
    const c = charts().find(x => JSON.stringify(x.input) === JSON.stringify(w.cast));
    const cut = { ...u.exclusion, items: u.exclusion.items.filter((_, i) => i !== 1) };
    assert.notEqual(outcome(u.condition, cut, c), 'EXCLUDED');
});
