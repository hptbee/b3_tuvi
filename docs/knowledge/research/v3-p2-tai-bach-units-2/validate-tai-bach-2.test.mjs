// node:test for the Tài Bạch batch-2 packet: exact regeneration, verbatim clauses, node mapping and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from './lib.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tai-bach-units-2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tai-bach-2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line (the Cự Môn adverse limb included)', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:tu_vi:tai_bach:2', 634, '紫微豐足倉箱'], ['P2:thien_co:tai_bach:1', 636, '天機勞心費力生財'],
        ['P2:thien_dong:tai_bach:1', 640, '天同白手生財晚發'], ['P2:cu_mon:tai_bach:1', 646, '巨門白手生財成家，宜鬧中取，氣高之人橫破']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has exactly one provenance record; open co-hosts stay UNRESOLVED arms', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`);assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path)), u.unitId);
    }
    const tv = build().units[0];assert.equal(tv.condition.op, 'or');assert.equal(tv.condition.items[1].items[1].op, 'unresolved');
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '紫微不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
