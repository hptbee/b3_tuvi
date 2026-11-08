// node:test for the Phu Thê batch-1 packet: exact regeneration, verbatim clauses, node mapping and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('phu-the-units.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phu-the.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:liem_trinh:phu_the:1', 583, '七殺同亦刑，且欠和'], ['P2:that_sat:phu_the:1', 590, '廉貞主生離'], ['P2:thien_co:phu_the:1', 578, '天梁同宜年長'], ['P2:thien_luong:phu_the:1', 589, '天機招美淑']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has exactly one provenance record; every unit is a same-palace pair; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
        assert.deepEqual(u.condition.items[1].starIds, [u.starId, u.cohostStarId]);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '七殺不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
