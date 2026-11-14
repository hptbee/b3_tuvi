// node:test for the batch-H packets: exact regeneration, verbatim clauses, decision gate, the EX-1 adjacency rule, tail positions,
// the R-GRADE seat, intrinsic witness results on fresh engine casts, and tamper rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build, closeBlockers } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart } from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { intrinsic } from './tools/search-witnesses.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packets regenerate exactly and the validator passes', () => {
    for (const [f, p] of Object.entries(build())) assert.equal(readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(p, null, 2) + '\n', f);
    assert.match(execFileSync(process.execPath, [here('validate-batch-h.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 2);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('EX-1 adjacency: only the Thiên Cơ / Thái Âm clause of J2:607 has a tail directly after it; 天同同極美 ends J2:828', () => {
    const lines = loadSource(ROOT);
    const after = u => lines[u.line - 1].split(u.clause)[1];
    // Hand-checked: 加羊陀火鈴空劫全無子 directly follows 太陰同二三人 and ends J2:607; 天同同極美 is the last clause of J2:828.
    assert.equal(after(UNITS.find(u => u.id === 'P2:thien_co:tu_tuc:7')), '，加羊陀火鈴空劫全無子。');
    assert.equal(after(UNITS.find(u => u.id === 'P2:thai_am:phu_mau:6')), '。');
    assert.deepEqual(UNITS.filter(u => u.adjacent).map(u => u.id), ['P2:thien_co:tu_tuc:7']);
});
test('tail positions: J2:828 加…克母 and J2:825 加四殺… are mid-entry right after the openings; J2:825 加…父母不全 and J2:615 加…子少 end their entries', () => {
    const lines = loadSource(ROOT);
    assert.match(lines[827], /^太陰入廟無克，加羊陀火鈴克母，不然過房棄祖，太陽同/);
    assert.match(lines[824], /^天同獨守廟旺無刑，加四殺重拜父母，巨門同/);
    assert.match(lines[824], /天梁同無刑或退祖業，加羊陀火鈴空劫父母不全。$/);
    assert.match(lines[614], /天機同二人，天同同五人，廟地無克，陷宮有克，加羊陀火鈴空劫子少。$/);
    assert.match(lines[827], /天機同無刑天同同極美。$/);
});
test('decision gate: both units are pending on exactly the closed keys p2Encoding accepts', () => {
    const units = Object.values(build()).flatMap(p => p.units);
    for (const u of units) { assert.equal(u.encodeStatus, 'READY_PENDING_DECISION', u.unitId); assert.deepEqual(palacePendingDecisions(u), u.blockers, u.unitId); }
    assert.deepEqual(units.map(u => [u.unitId, u.blockers]), [['P2:thai_am:phu_mau:6', ['MDC-P2SETS/1#P2-SISHA']], ['P2:thien_co:tu_tuc:7', ['MDC-P2SETS/1#P2-J2-604']]]);
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-J2-604']), ['MDC-P2SETS/1#P2-J2-604']);
});
test('R-GRADE: only the Tử Tức unit is gated, at Dần only', () => {
    assert.deepEqual(UNITS.map(u => [u.id, u.grade?.branches ?? null]), [['P2:thai_am:phu_mau:6', null], ['P2:thien_co:tu_tuc:7', [3]]]);
});
test('every witness re-casts to its recorded facts and intrinsic result', () => {
    const units = Object.values(build()).flatMap(p => p.units);
    for (const u of units) for (const w of u.witnesses) {
        const cast = castLocalChart(w.cast), chart = cast.normalizedChart, host = chart.palaces.find(p => p.functionId === u.palace);
        assert.equal(cast.calendar.certainty, 'COMPUTED');
        assert.deepEqual(host.stars.map(s => s.starId), w.facts.stars, `${u.unitId}#${w.role}`);
        const prepared = prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(w.cast.hour) });
        assert.equal(intrinsic(u, prepared.handle), w.expected, `${u.unitId}#${w.role}`);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天同不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
