// Per-witness applicability equivalence between the frozen BR1 units and the r2 units (research tooling; no release authority).
// Every frozen witness cast is re-cast. Both trees are evaluated with the production palace hook createD1Hook({palace:{dn}}) on the
// SYNTHETIC in-memory W2 approval (simulatedApprovedProfiles(true), "SIMULATED_ADOPTION_TEST_ONLY": not an approval, adoption or record).
// The evaluator is the frozen tool's `simulated`; `intrinsic` gives the default path today.
//   node docs/knowledge/research/v3-p2-batch-br1-units-r2/tools/equivalence.mjs [--write]
// --write writes equivalence.json and witness-inputs.json (the frozen cases with expected / expectedUnderSimulatedContract / intrinsicToday
// re-derived for the r2 trees; frozenExpected keeps the frozen value).
// Equivalence rule: new === old, except a frozen DOES_NOT_APPLY that came from the grade (the role grade_fails) may become EXCLUDED.
// Both results are "not served".
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = fileURLToPath(new URL('../', import.meta.url));
const FROZEN = 'docs/knowledge/research/v3-p2-batch-br1-units/';
const imp = p => import(pathToFileURL(resolve(ROOT, p)).href);
const { simulated, intrinsic } = await imp(FROZEN + 'tools/search-witnesses.mjs');
const { castLocalChart, LOCAL_PROFILE } = await imp('backend/src/knowledge/semantics/interpretationV3/natalCast.js');
const { prepareV3Chart } = await imp('backend/src/knowledge/semantics/interpretationV3/applicability.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { build } = await import(pathToFileURL(resolve(DIR, 'build-units.mjs')).href);
const frozenUnits = ['quan-loc', 'no-boc', 'tat-ach', 'huynh-de', 'tai-bach'].flatMap(f => JSON.parse(readFileSync(ROOT + FROZEN + `${f}-units-br1.json`, 'utf8')).units);
const newUnits = Object.values(build()).flatMap(p => p.units);
const frozenInputs = JSON.parse(readFileSync(ROOT + FROZEN + 'witness-inputs.json', 'utf8'));
export const allowed = (role, oldR, newR) => newR === oldR || (role === 'grade_fails' && oldR === 'DOES_NOT_APPLY' && newR === 'EXCLUDED');
export function compare() {
    return frozenInputs.cases.map(c => {
        const cast = castLocalChart(c.input), hb = hourBranchIndex(c.input.hour);
        const prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hb });
        const o = frozenUnits.find(u => u.unitId === c.unitId), n = newUnits.find(u => u.unitId === c.unitId);
        const oldSim = simulated(o, cast.normalizedChart, prepared.handle, hb), newSim = simulated(n, cast.normalizedChart, prepared.handle, hb);
        const oldToday = intrinsic(o, prepared.handle), newToday = intrinsic(n, prepared.handle);
        return { id: c.id, unitId: c.unitId, role: c.role, hourBranch: hb, simulated: { frozen: oldSim, r2: newSim }, today: { frozen: oldToday, r2: newToday },
            equivalent: allowed(c.role, oldSim, newSim) && c.expectedUnderSimulatedContract === oldSim };
    });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const rows = compare();
    const changed = rows.filter(r => r.simulated.frozen !== r.simulated.r2), bad = rows.filter(r => !r.equivalent);
    for (const r of rows) console.log(r.id, r.simulated.frozen, '->', r.simulated.r2, r.equivalent ? '' : 'NOT_EQUIVALENT');
    console.log(`witnesses ${rows.length}; identical ${rows.length - changed.length}; grade DOES_NOT_APPLY -> EXCLUDED ${changed.length}; not equivalent ${bad.length}`);
    if (bad.length) process.exit(1);
    if (process.argv[2] === '--write') {
        writeFileSync(resolve(DIR, 'equivalence.json'), JSON.stringify({ schema: 'b3.p2-witness-equivalence/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
            rule: 'r2 === frozen per witness under the simulated contract, except a grade_fails DOES_NOT_APPLY may become EXCLUDED (both not served); simulation = production palace hook with a SYNTHETIC in-memory W2 approval (SIMULATED_ADOPTION_TEST_ONLY)',
            counts: { witnesses: rows.length, identical: rows.length - changed.length, gradeDoesNotApplyToExcluded: changed.length, notEquivalent: bad.length }, rows }, null, 2) + '\n');
        writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ ...frozenInputs,
            evaluationState: `${frozenInputs.evaluationState}. r2: results re-derived for the r2 trees (tools/equivalence.mjs); frozenExpected keeps the frozen value`,
            cases: frozenInputs.cases.map(c => { const r = rows.find(x => x.id === c.id);
                return { ...c, expected: r.simulated.r2, expectedUnderSimulatedContract: r.simulated.r2, intrinsicToday: r.today.r2, frozenExpected: c.expected }; }) }, null, 2) + '\n');
    }
}
