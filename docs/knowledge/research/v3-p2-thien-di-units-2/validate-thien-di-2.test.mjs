// node:test for the Thiên Di batch-2 packet: exact regeneration, verbatim clauses, node mapping and tamper rejection.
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
    assert.equal(readFileSync(here('thien-di-units-2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-thien-di-2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_co:thien_di:1', 689, '天機出外遇貴居家有是非'], ['P2:cu_mon:thien_di:1', 697, '巨門出外勞心不安，與人不足多是非'], ['P2:thien_tuong:thien_di:1', 698, '天相出外貴人提撕'], ['P2:thien_luong:thien_di:1', 699, '天梁出外近貴貴人成就']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has exactly one provenance record; every alternative names a recorded convention', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path)), u.unitId);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天機不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
