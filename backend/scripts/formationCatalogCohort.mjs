#!/usr/bin/env node
// Read-only cohort oracle behind the figures in docs/engineering/p3-formation-catalog/README.md §3. It writes nothing and is not
// a test: it casts 1,152 engine charts (years 1960-2007 x months 1/4/7/10 x hours 1/9/17 x both sexes, day 15), evaluates every
// trusted formation definition, and prints status tallies, structure.js exclusion checks and three placement facts as JSON.
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../src/knowledge/semantics/formationsV3/sources.js';
import { evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { analyzeFormationSet } from '../src/knowledge/semantics/formationsV3/structure.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const sources = loadFormationSources(ROOT, TRUSTED_FORMATION_DEFINITIONS);
const ids = TRUSTED_FORMATION_DEFINITIONS.map(d => d.definitionId);
const bump = (map, key) => { map[key] = (map[key] ?? 0) + 1; };
const gap = (a, b) => ((b - a) % 12 + 12) % 12;
const tallies = {}, facts = {}, violations = {};
let charts = 0, invalid = 0;
for (let year = 1960; year < 2008; year++) for (const month of [1, 4, 7, 10]) for (const hour of [1, 9, 17]) for (const gender of [0, 1]) {
    const lunar = solarToLunar(15, month, year);
    const tuviInfo = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hourBranchIndex(hour), gender, lunar.isLeapMonth);
    const chart = normalizeChart({ tuviInfo, lunarInfo: lunar });
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prepared.valid) { invalid++; continue; }
    charts++;
    const at = id => Number(chart.byStarId[id][0].palaceId);
    bump(facts, `thien_phu->thien_tuong:${gap(at('thien_phu'), at('thien_tuong'))}`);
    bump(facts, `tham_lang->cu_mon:${gap(at('tham_lang'), at('cu_mon'))}`);
    bump(facts, `kinh_duong<->da_la:${Math.min(gap(at('kinh_duong'), at('da_la')), gap(at('da_la'), at('kinh_duong')))}`);
    const batch = evaluateFormationBatch(ids, prepared.handle, { sources });
    if (!batch.valid) throw Error(JSON.stringify(batch.errors));
    for (const r of batch.results) {
        if (r.interpretationAllowed !== false) throw Error(`interpretationAllowed on ${r.definitionId}`);
        bump(tallies, `${r.definitionId}:${r.status}`);
    }
    for (const c of analyzeFormationSet(batch.results).exclusionChecks) bump(violations, `${c.exclusionId}:${c.state}`);
}
console.log(JSON.stringify({ charts, invalid, tallies, exclusionChecks: violations, placementFacts: facts }, null, 2));
