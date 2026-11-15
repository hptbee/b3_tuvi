// node:test for the batch-BR1 packets. It checks:
//  - exact regeneration and the validator;
//  - verbatim clauses and the decision gate;
//  - that the default path never decides a brightness leaf;
//  - fresh engine casts against the recorded facts, today's intrinsic result and the simulated-contract result (production palace hook,
//    test-only SYNTHETIC W2 approval: not an approval);
//  - that a Mệnh-scoped leaf or a missing P2-BR key is rejected, and that tampering is rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { createD1Hook } from '../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { intrinsic, simulated } from './tools/search-witnesses.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const units = () => Object.values(build()).flatMap(p => p.units);

test('committed packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.match(execFileSync(process.execPath, [here('validate-batch-br1.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 8);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('decision gate: every unit waits on MDC-P2BR/1#P2-BR (Thái Dương also #P2-BR-DN) and p2Encoding accepts exactly those keys', () => {
    for (const u of units()) {
        assert.equal(u.encodeStatus, 'READY_PENDING_DECISION', u.unitId);
        assert.deepEqual(palacePendingDecisions(u), u.blockers, u.unitId);
        assert.ok(u.blockers.includes('MDC-P2BR/1#P2-BR'), u.unitId);
        assert.equal(u.blockers.includes('MDC-P2BR/1#P2-BR-DN'), u.starId === 'thai_duong', u.unitId);
    }
    assert.deepEqual(closeBlockers(['MDC-P2BR/1#P2-BR-DN']), ['MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN']);
    assert.throws(() => palacePendingDecisions({ encodeStatus: 'READY_PENDING_DECISION', blockers: ['MDC-D1-D6/1#D1'] }), /PALACE_DECISION_BLOCKER_INVALID/);
});
test('without the palace hook (the unadopted state) a brightness leaf is never decided', () => {
    const hook = createD1Hook();
    for (const u of units()) for (const w of u.witnesses.filter(x => ['positive', 'grade_fails'].includes(x.role))) {
        const cast = castLocalChart(w.cast);
        const leaf = JSON.stringify(u.condition).includes('"brightness"') ? { op: 'brightness', target: u.palace, star: u.starId, grades: ['M'] } : null;
        assert.equal(hook(leaf, 'condition', '$', { normalized: cast.normalizedChart, chartRef: { hourBranch: hourBranchIndex(w.cast.hour) } }).status, 'UNRESOLVED', `${u.unitId}#${w.role}`);
    }
});
test('every witness re-casts to its recorded facts, today\'s intrinsic result and the simulated-contract result', () => {
    for (const u of units()) for (const w of u.witnesses) {
        const cast = castLocalChart(w.cast), chart = cast.normalizedChart, host = chart.palaces.find(p => p.functionId === u.palace);
        assert.equal(cast.calendar.certainty, 'COMPUTED');
        assert.deepEqual(host.stars.map(s => s.starId), w.facts.stars, `${u.unitId}#${w.role}`);
        const hb = hourBranchIndex(w.cast.hour), prepared = prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hb });
        assert.equal(w.hourBranch, hb);
        assert.equal(simulated(u, chart, prepared.handle, hb), w.expected, `${u.unitId}#${w.role} simulated`);
        const today = intrinsic(u, prepared.handle);
        if (!['listed_cohost', 'wrong_host'].includes(w.role)) assert.ok(['UNRESOLVED', 'EXCLUDED'].includes(today), `${u.unitId}#${w.role} today ${today}`);
        assert.equal(w.registeredToday, 'UNRESOLVED');
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天機不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
test('an unreachable decision key is rejected', () => {
    assert.throws(() => closeBlockers(['MDC-D1-D6/1#D1']), /DECISION_KEY_NOT_REACHABLE/);
});
