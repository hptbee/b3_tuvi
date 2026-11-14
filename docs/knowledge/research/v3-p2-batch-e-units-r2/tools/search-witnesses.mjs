// Witness search for the batch-E r2 successor packets (copied from ../../v3-p2-batch-e-units/tools/search-witnesses.mjs) (research tooling; no release authority). Same grid and engine casts as
// ../../v3-p2-dien-trach-units-d2/tools/search-witnesses.mjs (castLocalChart, gender 1 / -1, COMPUTED calendars only).
// Two results per witness:
//  - expected: the INTRINSIC result of the unit's own encoded trees on the cast (evaluateV3Condition + classifyApplicability);
//  - registeredToday: the result of the REGISTERED path (loadP2Palaces + evaluateP2CrossWaveCells, palace-registry-pins.v1.json) with no
//    domain capability: a READY_PENDING_DECISION unit is withheld (UNRESOLVED, P2_DECISION_PENDING) for every role by design, a READY
//    unit gives its intrinsic result. --registered re-checks every committed witness on the registered path (after registration).
//   node docs/knowledge/research/v3-p2-batch-e-units-r2/tools/search-witnesses.mjs [--write | --registered]
import { readFileSync, writeFileSync } from 'node:fs';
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
const factsOf = (c, palace) => { const host = c.palaces.find(p => p.functionId === palace), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) }; };
const prep = input => { const cast = castLocalChart(input); return { cast, prepared: prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) }) }; };
export function intrinsic(unit, handle) {
    const c = evaluateV3Condition(unit.condition, handle), x = evaluateV3Condition(unit.exclusion, handle);
    if (c.invalid || x.invalid) throw Error(`INVALID_TREE:${unit.unitId}`);
    return classifyApplicability(c.status, x.status);
}
async function registered(cases) {
    const { loadP2Palaces } = await import(B('knowledge/semantics/interpretationV3/p2Palaces.js'));
    const { evaluateP2CrossWaveCells } = await import(B('knowledge/semantics/interpretationV3/crossWave.js'));
    const loaded = loadP2Palaces(ROOT, { unitSuccessors: true });
    return cases.map(c => {
        const { cast, prepared } = prep(c.input);
        const [, starId, palaceId] = c.unitId.split(':');
        const out = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, [{ starId, palaceId }], { calendarCertainty: cast.calendar.certainty });
        const hit = out.valid && out.state === 'evaluated' ? out.cells.flatMap(x => x.units).find(x => x.unitId === c.unitId) : null;
        return { id: c.id, actual: hit?.applicability?.result ?? null };
    });
}
export function search() {
    const want = new Map(), found = new Map();
    for (const u of UNITS) for (const [role, [pred, expected]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred, expected });
    const palaces = [...new Set(UNITS.map(u => u.palace))];
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 1) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender }; let chart;
        try { chart = castLocalChart(input).normalizedChart; } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
        const facts = Object.fromEntries(palaces.map(p => [p, factsOf(chart, p)]));
        const hits = [...want].filter(([k, w]) => { if (found.has(k)) return false; const f = facts[w.u.palace]; return w.pred(f, f.stars.filter(s => MAIN.includes(s))); });
        if (!hits.length) continue;
        const { cast, prepared } = prep(input); if (!prepared.valid || cast.calendar.certainty !== 'COMPUTED') continue;
        for (const [k, w] of hits) {
            const unit = built.find(x => x.unitId === w.u.id), actual = intrinsic(unit, prepared.handle);
            found.set(k, { id: k, unitId: w.u.id, role: w.role, input, facts: facts[w.u.palace], expected: w.expected, actual,
                registeredToday: unit.encodeStatus === 'READY_PENDING_DECISION' ? 'UNRESOLVED' : w.expected, why: ROLE_WHY(w.u, w.role) });
        }
    }
    return [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    let bad = 0;
    if (process.argv[2] === '--registered') {
        const cases = JSON.parse(readFileSync(resolve(DIR, 'witness-inputs.json'), 'utf8')).cases;
        for (const r of await registered(cases)) { const c = cases.find(x => x.id === r.id);
            if (r.actual !== c.registeredToday) { bad++; console.error('REGISTERED_MISMATCH', r.id, r.actual, 'expected', c.registeredToday); } }
        console.log(`registered path: ${cases.length - bad}/${cases.length} witnesses match registeredToday`);
        process.exit(bad ? 1 : 0);
    }
    const cases = search();
    for (const c of cases) { console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual ?? '');
        if (c.status || c.expected !== c.actual) { bad++; console.error('MISMATCH', c.id, c.status ?? c.actual, 'expected', c.expected); } }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(resolve(DIR, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        evaluationState: 'expected = INTRINSIC result of the encoded trees on the engine cast (evaluateV3Condition + classifyApplicability); registeredToday = registered path with no domain capability (READY_PENDING_DECISION: UNRESOLVED / P2_DECISION_PENDING for every role by design; READY: the intrinsic result), re-checked with --registered (loadP2Palaces with unitSuccessors)',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, registeredToday: c.registeredToday, why: c.why })) }, null, 2) + '\n');
}
