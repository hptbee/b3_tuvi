// Per-witness applicability equivalence between the r2 unit P2:thien_co:huynh_de:1 and its r3 successor (research tooling; no release
// authority). Every r2 witness cast is re-cast and both trees are evaluated the way the frozen BR1 tool's `simulated` does (the production
// palace hook createD1Hook on the SYNTHETIC in-memory W2 approval simulatedApprovedProfiles(true), "SIMULATED_ADOPTION_TEST_ONLY": not an
// approval, adoption or record; structural leaves by evaluateV3Condition), with Kleene and / or / NOT (the frozen tool has no `not`, which
// the r3 arm uses; `not` flips MATCH / NO_MATCH and keeps UNRESOLVED, as applicability.js does). `intrinsic` gives the default path today.
// Rule: r3 === r2 on every witness (no solo seat the gate admits is graded 旺, so the corrected negation changes no witness result).
// It also checks the negated arm alone on all twelve W2 seats of Thiên Cơ: MATCH exactly where the folded grade is neither 廟 nor 旺.
//   node docs/knowledge/research/v3-p2-batch-br1-units-r3/tools/equivalence.mjs [--write]
// --write writes equivalence.json and witness-inputs.json (the r2 cases of the unit, results re-derived for the r3 tree; r2Expected keeps
// the r2 value; frozenExpected is carried from r2).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = fileURLToPath(new URL('../', import.meta.url));
const imp = p => import(pathToFileURL(resolve(ROOT, p)).href);
const { castLocalChart, LOCAL_PROFILE } = await imp('backend/src/knowledge/semantics/interpretationV3/natalCast.js');
const { prepareV3Chart, evaluateV3Condition, classifyApplicability } = await imp('backend/src/knowledge/semantics/interpretationV3/applicability.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { createD1Hook } = await imp('backend/src/knowledge/semantics/domainContracts/d1Brightness.js');
const { simulatedApprovedProfiles } = await imp('backend/src/knowledge/semantics/domainContracts/simulation.js');
const { build } = await import(pathToFileURL(resolve(DIR, 'build-units.mjs')).href);
const { UNIT_ID, R2_DIR, R2_PACKET } = await import(pathToFileURL(resolve(DIR, 'units.src.mjs')).href);
const SIM = simulatedApprovedProfiles(true);
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
function kleene(node, leaf) {
    if (node === null) return null;
    if (node.op === 'and') { const r = node.items.map(n => kleene(n, leaf)); return r.includes(N) ? N : r.includes(U) ? U : M; }
    if (node.op === 'or') { const r = node.items.map(n => kleene(n, leaf)); return r.includes(M) ? M : r.includes(U) ? U : N; }
    if (node.op === 'not') { const r = kleene(node.item, leaf); return r === M ? N : r === N ? M : U; }
    return leaf(node);
}
const leafOf = (unit, normalized, handle, hourBranch) => {
    const hook = createD1Hook({ profiles: SIM, palace: { dn: unit.blockers.includes('MDC-P2BR/1#P2-BR-DN') } });
    const env = { normalized, chartRef: { hourBranch }, inputMissing: false };
    return node => {
        if (node.op === 'brightness') return hook(node, 'condition', '$', env).status;
        const r = evaluateV3Condition(node, handle); if (r.invalid) throw Error(`INVALID_LEAF:${unit.unitId}:${node.op}`); return r.status;
    };
};
export function simulated(unit, normalized, handle, hourBranch) {
    const leaf = leafOf(unit, normalized, handle, hourBranch);
    return classifyApplicability(kleene(unit.condition, leaf), kleene(unit.exclusion, leaf));
}
export function intrinsic(unit, handle) {
    const c = evaluateV3Condition(unit.condition, handle), x = evaluateV3Condition(unit.exclusion, handle);
    if (c.invalid || x.invalid) throw Error(`INVALID_TREE:${unit.unitId}`);
    return classifyApplicability(c.status, x.status);
}
const r2Unit = JSON.parse(readFileSync(ROOT + R2_PACKET, 'utf8')).units.find(u => u.unitId === UNIT_ID);
const r3Unit = Object.values(build()).flatMap(p => p.units).find(u => u.unitId === UNIT_ID);
const r2Inputs = JSON.parse(readFileSync(ROOT + R2_DIR + 'witness-inputs.json', 'utf8'));
const cases = r2Inputs.cases.filter(c => c.unitId === UNIT_ID);
export function compare() {
    return cases.map(c => {
        const cast = castLocalChart(c.input), hb = hourBranchIndex(c.input.hour);
        const prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hb });
        const oldSim = simulated(r2Unit, cast.normalizedChart, prepared.handle, hb), newSim = simulated(r3Unit, cast.normalizedChart, prepared.handle, hb);
        const oldToday = intrinsic(r2Unit, prepared.handle), newToday = intrinsic(r3Unit, prepared.handle);
        return { id: c.id, unitId: c.unitId, role: c.role, hourBranch: hb, simulated: { r2: oldSim, r3: newSim }, today: { r2: oldToday, r3: newToday },
            equivalent: oldSim === newSim && oldToday === newToday && c.expectedUnderSimulatedContract === oldSim };
    });
}
// The negated arm alone at every seat of the host: a synthetic one-palace chart, Thiên Cơ in the Huynh Đệ palace at branch b.
export function seats() {
    const W2 = JSON.parse(readFileSync(ROOT + 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json', 'utf8'));
    const arm = r3Unit.exclusion.items[3];
    return Array.from({ length: 12 }, (_, i) => i + 1).map(b => {
        const cell = W2.cells.thien_co[String(b)], g = cell.foldedGrade ?? cell.grade;
        const normalized = { palaces: [{ functionId: 'huynh_de', branchId: b, stars: [{ starId: 'thien_co' }] }] };
        const leaf = leafOf(r3Unit, normalized, null, 1), got = kleene(arm, leaf);
        const want = (cell.overlay ?? []).length ? U : ['廟', '旺'].includes(g) ? N : M;
        return { branch: b, grade: cell.grade, overlay: cell.overlay ?? [], negatedArm: got, expected: want, exact: got === want };
    });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const rows = compare(), bad = rows.filter(r => !r.equivalent), seatRows = seats(), inexact = seatRows.filter(r => !r.exact);
    for (const r of rows) console.log(r.id, r.simulated.r2, '->', r.simulated.r3, '| today', r.today.r2, '->', r.today.r3, r.equivalent ? '' : 'NOT_EQUIVALENT');
    for (const r of seatRows) console.log(`seat ${r.branch} ${r.grade}${r.overlay.length ? '+' + r.overlay.join('') : ''}: negated arm ${r.negatedArm} (expected ${r.expected})${r.exact ? '' : ' NOT_EXACT'}`);
    console.log(`witnesses ${rows.length}; not equivalent ${bad.length}; seats ${seatRows.length}; not exact ${inexact.length}`);
    if (bad.length || inexact.length) process.exit(1);
    if (process.argv[2] === '--write') {
        writeFileSync(resolve(DIR, 'equivalence.json'), JSON.stringify({ schema: 'b3.p2-witness-equivalence/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
            rule: 'r3 === r2 per witness under the simulated contract and on the default path today; the negated grade arm is MATCH exactly where the W2 grade of Thiên Cơ is neither 廟 nor 旺 (UNRESOLVED at a 閑 seat); simulation = production palace hook with a SYNTHETIC in-memory W2 approval (SIMULATED_ADOPTION_TEST_ONLY)',
            counts: { witnesses: rows.length, identical: rows.length - bad.length, notEquivalent: bad.length, seats: seatRows.length, seatsNotExact: inexact.length }, rows, seats: seatRows }, null, 2) + '\n');
        writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ ...r2Inputs,
            evaluationState: `${r2Inputs.evaluationState}. r3: the r2 cases of ${UNIT_ID} only, results re-derived for the r3 tree (tools/equivalence.mjs); r2Expected keeps the r2 value`,
            cases: cases.map(c => { const r = rows.find(x => x.id === c.id);
                return { ...c, expected: r.simulated.r3, expectedUnderSimulatedContract: r.simulated.r3, intrinsicToday: r.today.r3, r2Expected: c.expected }; }) }, null, 2) + '\n');
    }
}
