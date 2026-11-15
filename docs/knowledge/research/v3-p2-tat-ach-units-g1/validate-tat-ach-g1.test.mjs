// node:test for the Tật Ách g1 packet. It checks exact regeneration, the verbatim clause and co-host tails, node mapping, the decision
// gate, fresh engine casts against the recorded facts, and rejection of a tampered clause.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
import { loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');

test('committed packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('tat-ach-units-g1.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-tat-ach-g1.mjs')], { encoding: 'utf8' }), /OK/);
});
test('the clause is verbatim and unique in J2:669, and the co-host tails are in J2:674', () => {
    const lines = loadSource(ROOT);
    assert.deepEqual(UNITS.map(u => [u.id, u.line, u.clause]), [['P2:thien_dong:tat_ach:1', 669, '巨門同心氣疾']]);
    for (const n of [...UNITS, ...NOT_AUTHORED]) assert.equal(lines[n.line - 1].split(n.clause).length, 2, n.clause);
    assert.ok(lines[673].includes('天同同下部主有瘋癥，加羊火酒免之疾，加忌有耳目之憂'));
});
test('the unit waits on exactly MDC-D3/1#L-10 and the production hook accepts it', () => {
    for (const u of build().units) assert.deepEqual(palacePendingDecisions(u), ['MDC-D3/1#L-10'], u.unitId);
});
test('every tree node has exactly one provenance record; every alternative names a recorded convention', () => {
    for (const u of build().units) {
        const paths = u.nodes.map(n => `${n.side}:${n.path}`); assert.equal(new Set(paths).size, paths.length, u.unitId);
        assert.ok(u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path)), u.unitId);
    }
});
test('every witness re-casts to its recorded palace facts', () => {
    for (const u of build().units) for (const w of u.witnesses) {
        const cast = castLocalChart(w.cast), host = cast.normalizedChart.palaces.find(p => p.functionId === 'tat_ach');
        assert.equal(cast.calendar.certainty, 'COMPUTED');
        assert.deepEqual(host.stars.map(s => s.starId), w.facts.stars, `${u.unitId}#${w.role}`);
    }
});
test('a clause absent from its line is rejected', () => {
    const saved = UNITS[0].clause; UNITS[0].clause = '天同不存在';
    try { assert.throws(() => build(), /CLAUSE_NOT_UNIQUE_IN_LINE/); } finally { UNITS[0].clause = saved; }
});
