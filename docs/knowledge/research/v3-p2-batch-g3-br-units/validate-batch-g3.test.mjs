// node:test for the batch-G3 packets: exact regeneration and validator, verbatim clauses, decision gate (MDC-P2BR/1#P2-BR, never the
// Mệnh-scoped D-1 key), brightness leaves never resolved while MDC-P2BR/1 is unadopted, fail-closed arms, decided intrinsic witness
// results on fresh engine casts, confinement of the simulated test-only approval, and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { validate, SIM_CONST, SIM_HOME, P2BR_RECORD_PATHS } from './validate-batch-g3.mjs';
import { evaluate } from './tools/search-witnesses.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const packets = () => Object.values(build()).flatMap(p => p.units);

test('committed packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.deepEqual(validate(), []);
    assert.match(execFileSync(process.execPath, [here('validate-batch-g3.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 8);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('decision gate: every unit waits on MDC-P2BR/1#P2-BR and never on the Mệnh-scoped D-1 key', () => {
    for (const u of packets()) {
        assert.equal(u.encodeStatus, 'READY_PENDING_DECISION', u.unitId);
        assert.ok(u.blockers.includes('MDC-P2BR/1#P2-BR'), u.unitId);
        assert.ok(!u.blockers.includes('MDC-D1-D6/1#D1'), u.unitId);
        assert.deepEqual(palacePendingDecisions(u), u.blockers, u.unitId);
    }
    assert.throws(() => closeBlockers(['MDC-D1-D6/1#D1']), /DECISION_KEY_NOT_REACHABLE/);
    assert.throws(() => closeBlockers(['MDC-P2SETS/1#P2-KIAN']), /DECISION_KEY_NOT_REACHABLE/);
});
test('brightness leaves are never resolved while MDC-P2BR/1 is unadopted', { skip: P2BR_RECORD_PATHS.some(p => existsSync(ROOT + p)) && 'MDC-P2BR/1 record present' }, () => {
    for (const u of packets()) for (const w of u.witnesses) {
        const today = evaluate(u, w.cast, 'today');
        assert.ok(today.leaves.length > 0, `${u.unitId}#${w.role}`);
        assert.ok(today.leaves.every(l => l.status === 'UNRESOLVED'), `${u.unitId}#${w.role}`);
        assert.equal(w.registeredToday, 'UNRESOLVED');
    }
});
test('fail-closed arms stay UNRESOLVED: SOLO-DEF female, J2:652 空劫, Phúc Đức 羊陀火鈴, Thiên Không', () => {
    const by = id => packets().find(u => u.unitId === id);
    const role = (id, r) => by(id).witnesses.find(w => w.role === r);
    assert.equal(role('P2:that_sat:phuc_duc:1', 'female_chart').expected, 'UNRESOLVED');
    assert.equal(role('P2:that_sat:phuc_duc:1', 'tail_unresolved').expected, 'UNRESOLVED');
    assert.equal(role('P2:pha_quan:tai_bach:1', 'tail_unresolved').expected, 'UNRESOLVED');
    assert.equal(role('P2:pha_quan:tai_bach:2', 'tail_unresolved').expected, 'UNRESOLVED');
    assert.equal(role('P2:thien_luong:tai_bach:1', 'thien_khong').expected, 'UNRESOLVED');
    // Re-cast: the female witness is a female chart, decided result UNRESOLVED; the same chart flipped to male is not withheld by the arm.
    const f = role('P2:that_sat:phuc_duc:1', 'female_chart');
    assert.equal(f.cast.gender, -1);
    assert.equal(evaluate(by('P2:that_sat:phuc_duc:1'), f.cast).result, 'UNRESOLVED');
});
test('every witness re-casts to its recorded facts and decided intrinsic result', () => {
    for (const u of packets()) for (const w of u.witnesses) {
        const cast = castLocalChart(w.cast), host = cast.normalizedChart.palaces.find(p => p.functionId === u.palace);
        assert.equal(cast.calendar.certainty, 'COMPUTED');
        assert.deepEqual(host.stars.map(s => s.starId), w.facts.stars, `${u.unitId}#${w.role}`);
        assert.equal(evaluate(u, w.cast).result, w.expected, `${u.unitId}#${w.role}`);
    }
});
test('the simulated test-only approval constant lives only in the witness tool', () => {
    assert.ok(readFileSync(ROOT + SIM_HOME, 'utf8').includes(SIM_CONST));
    for (const f of ['README.md', 'units.src.mjs', 'build-units.mjs', 'witness-inputs.json', 'validate-batch-g3.mjs'])
        assert.ok(!readFileSync(here(f), 'utf8').includes(SIM_CONST), f);
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '破軍不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
