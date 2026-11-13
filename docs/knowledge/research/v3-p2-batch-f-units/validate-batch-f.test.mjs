// node:test for the batch-F packets: exact regeneration, verbatim clauses, decision gate, the EX-1 adjacency rule, intrinsic witness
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
    assert.match(execFileSync(process.execPath, [here('validate-batch-f.mjs')], { encoding: 'utf8' }), /OK/);
});
test('every clause and not-authored clause is verbatim and unique in its J2 line', () => {
    const lines = loadSource(ROOT);
    assert.equal(UNITS.length, 10);
    for (const u of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[u.line - 1].split(u.clause).length, 2, u.clause);
});
test('EX-1 adjacency: a unit marked adjacent has an end tail directly after its clause in the J2 line', () => {
    const lines = loadSource(ROOT);
    const after = u => lines[u.line - 1].split(u.clause)[1];
    // Hand-checked: the text right after each adjacent clause opens with a malefic tail (加 / 見); after each non-adjacent clause it does not.
    for (const u of UNITS) {
        const next = after(u).replace(/^[，。]/, '');
        if (u.adjacent && u.line !== 622) assert.match(next, /^加/, u.id);
        if (u.adjacent && u.line === 622) assert.match(next, /^見羊陀/, u.id);
        if (!u.adjacent) assert.doesNotMatch(next, /^(加|見|再加)/, u.id);
    }
});
test('decision gate: pending units carry exactly the closed keys p2Encoding accepts; presence-only units are READY', () => {
    const units = Object.values(build()).flatMap(p => p.units);
    for (const u of units) {
        if (u.encodeStatus === 'READY_PENDING_DECISION') assert.deepEqual(palacePendingDecisions(u), u.blockers, u.unitId);
        else { assert.equal(u.encodeStatus, 'READY', u.unitId); assert.deepEqual(u.blockers, []); assert.deepEqual(palacePendingDecisions(u), []); }
    }
    assert.deepEqual(closeBlockers(['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN']), ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN']);
    assert.deepEqual(units.filter(u => u.encodeStatus === 'READY').map(u => u.unitId), ['P2:tham_lang:phu_the:1', 'P2:tham_lang:phu_the:2']);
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
