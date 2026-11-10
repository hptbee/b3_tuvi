// node:test for the decision-gated Tử Tức packet: exact regeneration, verbatim clause, node mapping, decision gate and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tu-tuc-units.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tu-tuc-d2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause and the not-authored limbs are verbatim and whole in their J2 lines', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_tuong:tu_tuc:1', 618, '天相無羊陀火鈴同有二子成器']]);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
    assert.ok(lines[618].includes('見羊陀火鈴空劫必克'));
});
test('decision gate: READY_PENDING_DECISION with the exact closed, sorted keys accepted by p2Encoding.palacePendingDecisions', () => {
    for (const u of build().units) {
        assert.equal(u.encodeStatus, 'READY_PENDING_DECISION');
        assert.deepEqual(palacePendingDecisions(u), u.blockers);
        assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-SHA']), ['MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA']);
        assert.ok(u.blockers.includes('MDC-P2SETS/1#P2-SISHA') && u.blockers.includes('MDC-P2SETS/1#P2-SHA'));
    }
});
test('every tree node has exactly one provenance record; the solo gate is exact; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
        assert.ok(JSON.stringify(u.condition).includes('"op":"host_stars"'), u.unitId);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天相不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
