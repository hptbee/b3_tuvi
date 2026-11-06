// node:test for the Tài Bạch batch-1 packet: exact regeneration, verbatim clauses, and rejection of tampered inputs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, loadSource } from './build-units.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tai-bach-units.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tai-bach.mjs')], { encoding: 'utf8' }), /OK/);
});

test('every clause is verbatim in its J2 line; dropped units are recorded with their reason', () => {
    const lines = loadSource();
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:tu_vi:tai_bach:1', 635, '天府同富足終身保守'], ['P2:thien_phu:tai_bach:1', 643, '紫微同巨積']]);
    for (const n of NOT_AUTHORED.filter(n => n.clause)) { assert.ok(lines[n.line - 1].includes(n.clause)); assert.match(n.reason, /Hóa Kỵ/); }
    for (const u of build().units) { assert.equal(u.exclusion, null); assert.deepEqual(u.condition.items[1].starIds, [u.starId, u.cohostStarId]); }
});

test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天府同富足終身';
    try { assert.doesNotThrow(() => build()); UNITS[0].clause = '天府同不存在'; assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); }
    finally { UNITS[0].clause = saved; }
});
