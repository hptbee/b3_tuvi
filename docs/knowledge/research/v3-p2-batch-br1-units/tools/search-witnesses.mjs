// Witness search for the batch-BR1 packets (research tooling; no release authority). Same engine casts as the batch-H tool
// (castLocalChart, gender 1 / -1, COMPUTED calendars only), hours 0..22 step 2 so that the 子 (hour 0) and 午 (hour 12) branches occur.
// Three results per witness:
//  - expected: the role's expected result under the contract SIMULATED active (as role predicates state it);
//  - expectedUnderSimulatedContract: the encoded trees evaluated with the PRODUCTION palace hook createD1Hook({palace:{dn}}) on a
//    SYNTHETIC in-memory W2 approval covering INF-W2-FOLD-01 (simulatedApprovedProfiles(true), "SIMULATED_ADOPTION_TEST_ONLY": not an
//    approval, adoption or record); structural leaves by evaluateV3Condition; Kleene and/or; it must equal `expected`;
//  - registeredToday: UNRESOLVED for every role (the units are READY_PENDING_DECISION and not registered; MDC-P2BR/1 is not adopted);
//    intrinsicToday (the default path, no hook: every brightness leaf UNRESOLVED) is recorded beside it.
//   node docs/knowledge/research/v3-p2-batch-br1-units/tools/search-witnesses.mjs [--write]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = fileURLToPath(new URL('../', import.meta.url));
const B = p => pathToFileURL(resolve(ROOT, 'backend/src', p)).href;
const { castLocalChart, LOCAL_PROFILE } = await import(B('knowledge/semantics/interpretationV3/natalCast.js'));
const { prepareV3Chart, evaluateV3Condition, classifyApplicability } = await import(B('knowledge/semantics/interpretationV3/applicability.js'));
const { hourBranchIndex } = await import(B('engine/hourBranch.js'));
const { createD1Hook } = await import(B('knowledge/semantics/domainContracts/d1Brightness.js'));
const { simulatedApprovedProfiles } = await import(B('knowledge/semantics/domainContracts/simulation.js'));
const { MAIN } = await import(pathToFileURL(resolve(ROOT, 'docs/knowledge/research/v3-p2-palace-units-lib/lib.mjs')).href);
const { UNITS, ROLE_WHY } = await import(pathToFileURL(resolve(DIR, 'units.src.mjs')).href);
const { build } = await import(pathToFileURL(resolve(DIR, 'build-units.mjs')).href);
const built = Object.values(build()).flatMap(p => p.units);
const SIM = simulatedApprovedProfiles(true);
const factsOf = (c, palace) => { const host = c.palaces.find(p => p.functionId === palace), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) }; };
const prep = input => { const cast = castLocalChart(input); return { cast, prepared: prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) }) }; };
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
function kleene(node, leaf) {
    if (node === null) return null;
    if (node.op === 'and') { const r = node.items.map(n => kleene(n, leaf)); return r.includes(N) ? N : r.includes(U) ? U : M; }
    if (node.op === 'or') { const r = node.items.map(n => kleene(n, leaf)); return r.includes(M) ? M : r.includes(U) ? U : N; }
    return leaf(node);
}
export function simulated(unit, normalized, handle, hourBranch) {
    const dn = unit.blockers.includes('MDC-P2BR/1#P2-BR-DN');
    const hook = createD1Hook({ profiles: SIM, palace: { dn } });
    const env = { normalized, chartRef: { hourBranch }, inputMissing: false };
    const leaf = node => {
        if (node.op === 'brightness') return hook(node, 'condition', '$', env).status;
        const r = evaluateV3Condition(node, handle); if (r.invalid) throw Error(`INVALID_LEAF:${unit.unitId}:${node.op}`); return r.status;
    };
    return classifyApplicability(kleene(unit.condition, leaf), kleene(unit.exclusion, leaf));
}
export function intrinsic(unit, handle) {
    const c = evaluateV3Condition(unit.condition, handle), x = evaluateV3Condition(unit.exclusion, handle);
    if (c.invalid || x.invalid) throw Error(`INVALID_TREE:${unit.unitId}`);
    return classifyApplicability(c.status, x.status);
}
export function search() {
    const want = new Map(), found = new Map();
    for (const u of UNITS) for (const [role, [pred, expected]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred, expected });
    const palaces = [...new Set(UNITS.map(u => u.palace))];
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender }; let chart;
        try { chart = castLocalChart(input).normalizedChart; } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
        const hb = hourBranchIndex(hour);
        const facts = Object.fromEntries(palaces.map(p => [p, factsOf(chart, p)]));
        const hits = [...want].filter(([k, w]) => { if (found.has(k)) return false; const f = facts[w.u.palace]; return w.pred(f, f.stars.filter(s => MAIN.includes(s)), hb); });
        if (!hits.length) continue;
        const { cast, prepared } = prep(input); if (!prepared.valid || cast.calendar.certainty !== 'COMPUTED') continue;
        for (const [k, w] of hits) {
            const unit = built.find(x => x.unitId === w.u.id);
            found.set(k, { id: k, unitId: w.u.id, role: w.role, input, hourBranch: hb, facts: facts[w.u.palace], expected: w.expected,
                expectedUnderSimulatedContract: simulated(unit, cast.normalizedChart, prepared.handle, hb), intrinsicToday: intrinsic(unit, prepared.handle),
                registeredToday: 'UNRESOLVED', why: ROLE_WHY(w.u, w.role) });
        }
    }
    return [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    let bad = 0;
    const cases = search();
    for (const c of cases) { console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.expectedUnderSimulatedContract ?? '', c.intrinsicToday ?? '');
        if (c.status || c.expected !== c.expectedUnderSimulatedContract) { bad++; console.error('MISMATCH', c.id, c.status ?? c.expectedUnderSimulatedContract, 'expected', c.expected); } }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        evaluationState: 'expected = role expectation once MDC-P2BR/1 is active; expectedUnderSimulatedContract = encoded trees under the production palace hook with a SYNTHETIC in-memory W2 approval (SIMULATED_ADOPTION_TEST_ONLY, not an approval or adoption), equal to expected for every case; intrinsicToday = default path without a hook; registeredToday = UNRESOLVED (not registered; READY_PENDING_DECISION)',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, hourBranch: c.hourBranch, facts: c.facts, expected: c.expected,
            expectedUnderSimulatedContract: c.expectedUnderSimulatedContract, intrinsicToday: c.intrinsicToday, registeredToday: c.registeredToday, why: c.why })) }, null, 2) + '\n');
}
