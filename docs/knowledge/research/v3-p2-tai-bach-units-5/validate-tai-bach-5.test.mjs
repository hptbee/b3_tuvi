// node:test for the Tài Bạch batch-5 packet: exact regeneration, verbatim clauses, node mapping, solo gate and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-tai-bach-units-2/lib.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tai-bach-units-5.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tai-bach-5.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause is verbatim and whole in J2:643 and its qualifier follows it directly', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_phu:tai_bach:2', 643, '天府富足']]);
    assert.equal(lines[642].split('天府富足').length, 2);
    assert.ok(lines[642].startsWith('天府富足，見羊陀火鈴空劫有成敗'));
});
test('solo gate on Thiên Phủ alone; every node has one provenance record; every alternative maps to a convention node', () => {
    for (const u of build().units) {
        assert.deepEqual(u.condition, { op: 'host_stars', target: 'tai_bach', stars: ['thien_phu'], mode: 'exact' });
        assert.equal(u.cohostStarId, null);
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path)), u.unitId);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天府不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
