// node:test for the batch-G packets: exact regeneration, verbatim clauses, decision gate, the EX-1 adjacency rule, intrinsic witness
// results on fresh engine casts, and tamper rejection.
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
    assert.match(execFileSync(process.execPath, [here('validate-batch-g.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 4);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('EX-1 adjacency: only the Thiên Cơ pair of J2:752 has a tail directly after its clause', () => {
    const lines = loadSource(ROOT);
    const after = u => lines[u.line - 1].split(u.clause)[1].replace(/^[，。]/, '');
    // Hand-checked: 加羊陀火鈴空劫平 follows 天機同崢嶸貴顯; 天機同… follows 天同同權貴不小; 廉貞武曲同… follows 紫微同文武聲名; 破軍同三人 ends J2:605.
    for (const u of UNITS) {
        if (u.adjacent) assert.match(after(u), /^加羊陀火鈴空劫平/, u.id);
        else assert.doesNotMatch(after(u), /^(加|見|再加)/, u.id);
    }
    assert.deepEqual(UNITS.filter(u => u.adjacent).map(u => u.id), ['P2:thien_luong:quan_loc:1']);
    assert.equal(lines[604].split('破軍同三人')[1], '，');
});
test('tail positions: J2:752 加…平 and J2:745 見空劫平常 end their entries; J2:738 加羊陀火鈴平常 and J2:605 加…只一雙 are mid-entry', () => {
    const lines = loadSource(ROOT);
    assert.match(lines[751], /加羊陀火鈴空劫平。$/);
    assert.match(lines[744], /見空劫平常。$/);
    assert.match(lines[737], /軒勝位至封候伯，加羊陀火鈴平常，天府同/);
    assert.match(lines[604], /加左右昌曲有五人，加羊陀火鈴空劫只一雙，不然偏室生者多，或招祀子居長，破軍同三人，$/);
    assert.match(lines[744], /文武皆吉，無羊陀火鈴空耗全美，紫微同文武聲名/);
});
test('decision gate: pending units carry exactly the closed keys p2Encoding accepts; presence-only units are READY', () => {
    const units = Object.values(build()).flatMap(p => p.units);
    for (const u of units) {
        if (u.encodeStatus === 'READY_PENDING_DECISION') assert.deepEqual(palacePendingDecisions(u), u.blockers, u.unitId);
        else { assert.equal(u.encodeStatus, 'READY', u.unitId); assert.deepEqual(u.blockers, []); assert.deepEqual(palacePendingDecisions(u), []); }
    }
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN']), ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN']);
    assert.deepEqual(units.filter(u => u.encodeStatus === 'READY').map(u => u.unitId), ['P2:thien_luong:quan_loc:1', 'P2:thien_luong:quan_loc:2']);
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
    const saved = UNITS[0].clause; UNITS[0].clause = '天機不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
