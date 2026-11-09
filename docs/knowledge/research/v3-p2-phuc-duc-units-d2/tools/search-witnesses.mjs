// Witness search for the Phúc Đức d2 packet (research tooling; no release authority). Same grid and engine oracle as the Điền Trạch
// batch-4 tool, run against a shadow registration (tools/shadow-engine.mjs) because this packet is not registered. Roles are fixed
// before the search (u.roles in units.src.mjs). `expected` = the 'pending' engine result (decisions not active: what the repository
// computes for a READY_PENDING_DECISION unit); `wouldBeWithBlockersLifted` = the 'lifted' result (same trees evaluated READY).
// A role whose declared would-be value is null records the lifted engine value as observed (the 化忌 leaf: the D-3 hook is not simulated).
//   node docs/knowledge/research/v3-p2-phuc-duc-units-d2/tools/search-witnesses.mjs [--write]
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { shadowRoot } from './shadow-engine.mjs';
import { MAIN } from '../../v3-p2-palace-units-lib/lib.mjs';
const imp = (root, p) => import(pathToFileURL(join(root, 'backend/src', p)).href);
async function evaluator(root, palace, ids) {
    const { loadP2Palaces } = await imp(root, 'knowledge/semantics/interpretationV3/p2Palaces.js');
    const { evaluateP2CrossWaveCells } = await imp(root, 'knowledge/semantics/interpretationV3/crossWave.js');
    const { castLocalChart, LOCAL_PROFILE } = await imp(root, 'knowledge/semantics/interpretationV3/natalCast.js');
    const { prepareV3Chart } = await imp(root, 'knowledge/semantics/interpretationV3/applicability.js');
    const { hourBranchIndex } = await imp(root, 'engine/hourBranch.js');
    const loaded = loadP2Palaces(root);
    const hosts = [...new Set(loaded.inventory.filter(i => ids.includes(i.unitId)).map(i => i.starId))];
    if (hosts.length === 0) throw Error('SHADOW_NOT_REGISTERED');
    return { castLocalChart, ev: input => {
        const cast = castLocalChart(input), prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) });
        if (!prepared.valid) return { cast, results: null };
        const out = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, hosts.map(starId => ({ starId, palaceId: palace })), { calendarCertainty: cast.calendar.certainty });
        const results = {};
        if (out.valid && out.state === 'evaluated') for (const c of out.cells) for (const x of c.units) if (ids.includes(x.unitId)) results[x.unitId] = x.applicability;
        return { cast, results };
    } };
}
const step = (b, k) => (b - 1 + k) % 12 + 1;
const factsOf = (c, palace) => {
    const host = c.palaces.find(p => p.functionId === palace), at = b => c.palaces.find(p => p.branchId === b).stars.map(s => s.starId);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: step(host.branchId, 6), oppositeStars: at(step(host.branchId, 6)),
        trineStars: [...at(step(host.branchId, 4)), ...at(step(host.branchId, 8))] };
};
export async function search(dir) {
    const { UNITS, PALACE, ROLE_WHY } = await import(pathToFileURL(resolve(dir, 'units.src.mjs')).href);
    const ids = UNITS.map(u => u.id);
    const pend = await evaluator(await shadowRoot('pending'), PALACE, ids), lift = await evaluator(await shadowRoot('lifted'), PALACE, ids);
    const want = new Map(), found = new Map();
    for (const u of UNITS) for (const [role, [pred, wouldBe]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred, wouldBe });
    want.set(`${PALACE}#vcd`, { u: null, role: 'vcd', pred: f => !f.stars.some(s => MAIN.includes(s)), wouldBe: null });
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender }; let f;
        try { const nc = pend.castLocalChart(input).normalizedChart; f = factsOf(nc, PALACE); f.female = gender === -1; f.stemNotCanh = nc.lunar.canName !== 'Canh'; /* real birth-year (lunar) stem */ } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
        const ms = f.stars.filter(s => MAIN.includes(s));
        const hits = [...want].filter(([k, w]) => !found.has(k) && w.pred(f, ms)); if (!hits.length) continue;
        const r = pend.ev(input); if (!r.results || r.cast.calendar.certainty !== 'COMPUTED') continue;
        const l = lift.ev(input);
        for (const [k, w] of hits) {
            const a = w.u ? r.results[w.u.id] : null, b = w.u ? l.results?.[w.u.id] : null;
            found.set(k, { id: k, unitId: w.u?.id ?? null, role: w.role, input, facts: f, expected: w.wouldBe ?? (b ? b.result : null), actual: a ? a.result : null,
                errors: a ? (a.errors ?? []).map(e => e.code) : null, wouldBeWithBlockersLifted: b ? b.result : null, wouldBeDeclared: w.wouldBe,
                why: w.u ? ROLE_WHY(w.u, w.role) : `No main star in the ${PALACE} palace (vô chính diệu): no unit of this packet can apply.` });
        }
    }
    return [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const dir = fileURLToPath(new URL('../', import.meta.url)); const cases = await search(dir); let bad = 0;
    for (const c of cases) {
        console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual, c.wouldBeWithBlockersLifted, JSON.stringify(c.errors), JSON.stringify(c.facts?.stars));
        if (c.status || (c.unitId && c.actual !== 'UNRESOLVED') || (c.unitId && c.wouldBeDeclared !== null && !c.wouldBeDeclared.startsWith('APPLIES') && c.role !== 'ji_hoa_ky' && c.wouldBeDeclared !== c.wouldBeWithBlockersLifted)) { bad++; console.error('MISMATCH', c.id, c.status ?? c.wouldBeWithBlockersLifted, 'declared', c.wouldBeDeclared); }
    }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(resolve(dir, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        state: 'expected = intrinsic result under the decided semantics (every listed key active, D-3 tables agreeing); registeredPathToday = the registered engine path on this branch (UNRESOLVED / P2_DECISION_PENDING by design); engineLiftedNoD3Hook = the trees evaluated READY without the D-3 hook (the 化忌 leaf stays UNRESOLVED)',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, registeredPathToday: c.actual, engineLiftedNoD3Hook: c.wouldBeWithBlockersLifted, why: c.why })) }, null, 2) + '\n');
}
