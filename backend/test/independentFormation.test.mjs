import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { cohortInputs } from './fixtures/independentContracts.mjs';

// RULE_DERIVED_ORACLE for samePalace conjunction; placements are observations.
const pairs = [
    { names: ['Tử Vi', 'Thiên Phủ'], ids: ['tu_vi', 'thien_phu'] },
    { names: ['Thiên Cơ', 'Cự Môn'], ids: ['thien_co', 'cu_mon'] }
];
const counts = pairs.map(() => ({ both: 0, leftOnly: 0, rightOnly: 0, neither: 0 }));
for (const input of cohortInputs()) {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    assert.equal(chart.ok, true);
    const host = chart.palaces.find(p => p.functionId === 'menh');
    const stars = new Set(host.stars.map(s => s.starId));
    pairs.forEach((pair, i) => {
        const left = stars.has(pair.ids[0]), right = stars.has(pair.ids[1]);
        const hit = evaluateRule(chart, { id: 'independent-host-conjunction', target: 'menh', samePalace: pair.names });
        assert.equal(Boolean(hit), left && right, `${pair.ids}: ${JSON.stringify(input)}`);
        if (hit) assert.equal(String(hit.evidence.palaceId), host.id);
        counts[i][left ? (right ? 'both' : 'leftOnly') : (right ? 'rightOnly' : 'neither')]++;
    });
}
for (const c of counts) for (const n of Object.values(c)) assert.ok(n > 0, 'missing real conjunction boundary');
console.log('independent formation conjunctions:', JSON.stringify(counts));
