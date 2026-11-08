// node:test for the phu-mau batch-2 packet: exact regeneration, verbatim clauses, solo gate and tamper rejection.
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
    assert.equal(readFileSync(here('phu-mau-units-2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phu-mau.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line', () => {
    const lines = loadSource(ROOT);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has one provenance record; every unit is solo-gated; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
        const gate = u.condition.op === 'host_stars' ? u.condition : u.condition.items[0];
        assert.deepEqual([gate.op, gate.stars, gate.mode], ['host_stars', [u.starId], 'exact']);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '不存在之句';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
