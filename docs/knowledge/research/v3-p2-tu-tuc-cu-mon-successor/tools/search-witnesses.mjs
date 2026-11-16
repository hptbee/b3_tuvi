// Witness search for the Tử Tức Cự Môn successor packet (research tooling; no release authority). Same grid and engine casts as
// ../../v3-p2-batch-e-units/tools/search-witnesses.mjs (castLocalChart, gender 1 / -1, COMPUTED calendars only).
//  - expected: the INTRINSIC result of the unit's own encoded trees on the cast (evaluateV3Condition + classifyApplicability);
//  - registeredToday: the result the registered path would give with no domain capability once registered: the unit is
//    READY_PENDING_DECISION, so it is withheld (UNRESOLVED, P2_DECISION_PENDING) for every role by design.
//   node docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tools/search-witnesses.mjs [--write]
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const DIR = fileURLToPath(new URL('../', import.meta.url));
const B = p => pathToFileURL(resolve(ROOT, 'backend/src', p)).href;
const { castLocalChart, LOCAL_PROFILE } = await import(B('knowledge/semantics/interpretationV3/natalCast.js'));
const { prepareV3Chart, evaluateV3Condition, classifyApplicability } = await import(B('knowledge/semantics/interpretationV3/applicability.js'));
const { hourBranchIndex } = await import(B('engine/hourBranch.js'));
const { MAIN } = await import(pathToFileURL(resolve(ROOT, 'docs/knowledge/research/v3-p2-palace-units-lib/lib.mjs')).href);
const { UNITS, ROLE_WHY } = await import(pathToFileURL(resolve(DIR, 'units.src.mjs')).href);
const { build } = await import(pathToFileURL(resolve(DIR, 'build-units.mjs')).href);
const built = Object.values(build()).flatMap(p => p.units);
export const factsOf = (c, palace) => { const host = c.palaces.find(p => p.functionId === palace), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) }; };
export const prep = input => { const cast = castLocalChart(input); return { cast, prepared: prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) }) }; };
export function intrinsic(unit, handle) {
    const c = evaluateV3Condition(unit.condition, handle), x = evaluateV3Condition(unit.exclusion, handle);
    if (c.invalid || x.invalid) throw Error(`INVALID_TREE:${unit.unitId}`);
    return classifyApplicability(c.status, x.status);
}
export function search() {
    const want = new Map(), found = new Map();
    for (const u of UNITS) for (const [role, [pred, expected]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred, expected });
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 1) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender }; let chart;
        try { chart = castLocalChart(input).normalizedChart; } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
        const f = factsOf(chart, 'tu_tuc'), ms = f.stars.filter(s => MAIN.includes(s));
        const hits = [...want].filter(([k, w]) => !found.has(k) && w.pred(f, ms));
        if (!hits.length) continue;
        const { cast, prepared } = prep(input); if (!prepared.valid || cast.calendar.certainty !== 'COMPUTED') continue;
        for (const [k, w] of hits) {
            const unit = built.find(x => x.unitId === w.u.id), actual = intrinsic(unit, prepared.handle);
            found.set(k, { id: k, unitId: w.u.id, role: w.role, input, facts: f, expected: w.expected, actual, registeredToday: 'UNRESOLVED', why: ROLE_WHY(w.u, w.role) });
        }
    }
    return [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    let bad = 0;
    const cases = search();
    for (const c of cases) { console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual ?? '');
        if (c.status || c.expected !== c.actual) { bad++; console.error('MISMATCH', c.id, c.status ?? c.actual, 'expected', c.expected); } }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        evaluationState: 'expected = INTRINSIC result of the encoded trees on the engine cast (evaluateV3Condition + classifyApplicability); registeredToday = registered path with no domain capability (READY_PENDING_DECISION: UNRESOLVED / P2_DECISION_PENDING for every role by design)',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, registeredToday: c.registeredToday, why: c.why })) }, null, 2) + '\n');
}
