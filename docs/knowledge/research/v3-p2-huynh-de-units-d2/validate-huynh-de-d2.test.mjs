// node:test for the Huynh Đệ d2 packet: exact regeneration, verbatim clause, node mapping, decision gate, witness re-evaluation and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
import { evaluate } from './tools/search-witnesses.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('huynh-de-units-d2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-huynh-de-d2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause is verbatim and whole in J2:564', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_tuong:huynh_de:1', 564, '天相和平有二三人，見殺全無']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('every tree node has one provenance record; solo gate; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
        assert.ok(JSON.stringify(u.condition).includes('"op":"host_stars"'), u.unitId);
    }
});
test('decision gate: requires-closure and sorted blockers', () => {
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-SHA']), ['MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA']);
    for (const u of build().units) { assert.equal(u.encodeStatus, 'READY_PENDING_DECISION'); assert.deepEqual(u.blockers, [...u.blockers].sort()); }
});
test('every witness re-evaluates to its expected result', () => {
    for (const u of build().units) for (const w of u.witnesses) assert.equal(evaluate(UNITS.find(x => x.id === u.unitId), w.cast).result, w.expected, `${u.unitId}#${w.role}`);
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天相不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
