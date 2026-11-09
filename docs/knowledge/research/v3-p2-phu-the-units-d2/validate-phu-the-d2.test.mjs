// node:test for the Phu Thê d2 packet: exact regeneration, verbatim clause, decision gating, node mapping and tamper rejection.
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
    assert.equal(readFileSync(here('phu-the-units-d2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phu-the-d2.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause is verbatim and whole in J2:582', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_dong:phu_the:1', 582, '天同遲娶諧老，夫宜長妻宜少']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
});
test('decision gating: READY_PENDING_DECISION with the exact sorted keys; the READY variant is witness tooling only', () => {
    const [u] = build().units;
    assert.equal(u.encodeStatus, 'READY_PENDING_DECISION');
    assert.deepEqual(u.blockers, ['MDC-P2SETS/1#P2-SISHA']);
    const [r] = build({ variant: 'READY' }).units;
    assert.equal(r.encodeStatus, 'READY');
    assert.deepEqual(r.blockers, []);
});
test('every tree node has one provenance record; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`);
        assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
    }
});
test('a clause absent from its line, or an unclosed / unknown / empty blocker list, is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天同不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
    const b = UNITS[0].blockers;
    for (const bad of [['MDC-P2SETS/1#P2-SHA'], ['MDC-P2SETS/1#P2-NOPE'], []]) {
        UNITS[0].blockers = bad;
        try { assert.throws(() => build(), /BLOCKERS_INVALID/); } finally { UNITS[0].blockers = b; }
    }
});
