// node:test for the Tật Ách d2 packet: exact regeneration, verbatim clause, node mapping, decision gating and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tat-ach-units.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tat-ach-d2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause is verbatim and whole in J2:674, and the 加忌 tail is in the same line', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:cu_mon:tat_ach:1', 674, '巨門少年膿血之厄']]);
    assert.equal(lines[673].split('巨門少年膿血之厄').length, 2);
    assert.ok(lines[673].includes('加忌有耳目之憂') && lines[673].includes('加羊火酒免之疾'));
});
test('every unit waits on exactly MDC-D3/1#L-10 and the production hook accepts it', () => {
    for (const u of build().units) assert.deepEqual(palacePendingDecisions(u), ['MDC-D3/1#L-10'], u.unitId);
});
test('every tree node has exactly one provenance record; every alternative names a recorded convention', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path)), u.unitId);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '巨門不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
