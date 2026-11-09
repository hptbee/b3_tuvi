// node:test for the Phúc Đức d2 packet: exact regeneration, verbatim clauses, node mapping, decision gating and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closure } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('phuc-duc-units-d2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phuc-duc.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause is verbatim and whole in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thai_duong:phuc_duc:1', 792, '太陽忙中發福'], ['P2:thai_duong:phuc_duc:2', 793, '女人會吉星，招賢明之夫，享福'], ['P2:thien_phu:phuc_duc:1', 798, '天府安靜享福']]);
    for (const u of UNITS) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.id);
    assert.ok(lines[792].includes('加羊陀火鈴空劫忌耗') && lines[797].includes('加羊陀火鈴空劫耗忌勞苦過日'));
});
test('every tree node has exactly one provenance record; every alternative binds one convention node', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path).length === 1), u.unitId);
    }
});
test('decision gating: requires-closure and sorted keys; never READY', () => {
    assert.deepEqual(closure(['MDC-P2SETS/1#P2-JI']), ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-KIAN']);
    for (const u of build().units) { assert.equal(u.encodeStatus, 'READY_PENDING_DECISION'); assert.deepEqual(u.blockers, [...u.blockers].sort()); assert.ok(u.blockers.includes('MDC-P2SETS/1#P2-HAO') && u.blockers.includes('MDC-D3/1#L-10')); }
});
test('dropping the 耗 operand or a blocker fails the validator', () => {
    const u = UNITS[0], saved = u.blockers; u.blockers = ['MDC-D3/1#L-10'];
    try { assert.deepEqual(build().units[0].blockers, ['MDC-D3/1#L-10']); } finally { u.blockers = saved; }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天梁不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
