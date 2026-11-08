// Deterministic engine-cast witness search for the solo-opening units of this packet (research tooling; no release authority).
//   node docs/knowledge/research/v3-p2-phu-the-units-2/search-witnesses.mjs [--write]
// The shared ../v3-p2-palace-units-lib/tools/search-witnesses.mjs roles assume a co-host; solo openings need solo roles, so this
// packet carries its own role table and reuses the shared evaluator (production engine as placement oracle, nothing hand-placed).
// Each role's expected result is fixed here before the search; a mismatch fails.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluator } from '../v3-p2-palace-units-lib/tools/search-witnesses.mjs';
import { MAIN, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, PALACE, SUPPORT, OPEN_COHOSTS, LISTED_COHOSTS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const factsOf = (c) => { const host = c.palaces.find(p => p.functionId === PALACE), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) }; };
const GRADE4 = SAT6.slice(0, 4), KK = ['dia_khong', 'dia_kiep'], VVL = ['van_xuong', 'van_khuc', 'loc_ton'], TH = ['ta_phu', 'huu_bat'];
// ta_huu_khong_kiep is searched but optional: the 1960-2010 grid may not place Tả / Hữu with Không / Kiếp beside a solo Tử Vi.
const OPTIONAL = new Set(['ta_huu_khong_kiep']);
const has = (list, xs) => list.some(s => xs.includes(s));
export function roles(u) {
    const mains = f => f.stars.filter(s => MAIN.includes(s));
    const solo = f => { const ms = mains(f); return ms.length === 1 && ms[0] === u.host; };
    const tail = u.tailStars, oppTail = f => has(f.oppositeStars, tail.length ? tail : SAT6);
    const r = { positive: [f => solo(f) && !has(f.stars, [...SAT6, ...SUPPORT]) && !has(f.oppositeStars, SAT6), 'APPLIES'] };
    if (tail.length) {
        r.excluded_malefic = [f => solo(f) && has(f.stars, tail), 'EXCLUDED'];
        r.opposite_only_malefic = [f => solo(f) && !has(f.stars, [...SAT6, ...SUPPORT]) && has(f.oppositeStars, tail), 'APPLIES_UNDER_CONVENTION'];
        r.unresolved_support = [f => solo(f) && has(f.stars, VVL) && !has(f.stars, SAT6) && !has(f.oppositeStars, tail), 'UNRESOLVED'];
    } else {
        r.unresolved_grade = [f => solo(f) && has(f.stars, GRADE4), 'UNRESOLVED'];
        r.unresolved_support = [f => solo(f) && has(f.stars, SUPPORT), 'UNRESOLVED'];
        r.khong_kiep_only = [f => solo(f) && has(f.stars, KK) && !has(f.stars, [...GRADE4, ...SUPPORT]), 'APPLIES'];
    }
    if (u.taHuu === 'KK') {
        r.ta_huu_khong_kiep = [f => solo(f) && has(f.stars, TH) && has(f.stars, KK) && !has(f.stars, [...GRADE4, ...VVL]) && !oppTail(f), 'UNRESOLVED'];
        r.khong_kiep_only = [f => solo(f) && has(f.stars, KK) && !has(f.stars, [...GRADE4, ...SUPPORT]) && !oppTail(f), 'APPLIES'];
    }
    if (u.taHuu === null) r.ta_huu_only = [f => solo(f) && has(f.stars, TH) && !has(f.stars, [...VVL, ...SAT6]) && !has(f.oppositeStars, SAT6), 'APPLIES'];
    r.wrong_host = [f => !f.stars.includes(u.host) && mains(f).length > 0, 'DOES_NOT_APPLY'];
    r.listed_cohost = [f => mains(f).includes(u.host) && has(mains(f), LISTED_COHOSTS(u.host)), 'DOES_NOT_APPLY'];
    if (OPEN_COHOSTS(u.host).length) r.open_cohost = [f => mains(f).includes(u.host) && has(mains(f), OPEN_COHOSTS(u.host)) && !has(f.stars, [...SAT6, ...SUPPORT]) && !has(f.oppositeStars, SAT6), 'UNRESOLVED'];
    return r;
}
const WHY = {
    positive: 'The host is the only main star in Phu Thê at a stated seat, with no malefic there or opposite and no supporting star of the CO-1 arms: APPLIES.',
    excluded_malefic: 'The host is alone and a malefic named by the entry tail sits in Phu Thê: EXCLUDED.',
    opposite_only_malefic: 'The host is alone; a malefic of the tail sits only in the opposite palace. HOST_PLUS_OPPOSITE (B3-ADJ-v1-016) is decisive: APPLIES_UNDER_CONVENTION, never served.',
    unresolved_support: 'The host is alone with a supporting star of the J2:592-595 lines in Phu Thê (grade, 忌星, 空亡 / 相生 open, or a contrary 諧老 verdict): UNRESOLVED, withheld.',
    unresolved_grade: 'The host is alone with Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Phu Thê: the 入廟 / 陷地 clauses of J2:596-597 need D-1: UNRESOLVED, withheld.',
    khong_kiep_only: 'The host is alone with only Địa Không / Địa Kiếp among the malefics and no supporting star: the entry names no such exclusion for this clause: APPLIES.',
    ta_huu_khong_kiep: 'The host is alone with Tả Phù / Hữu Bật and Địa Không / Địa Kiếp in Phu Thê: the J2:595 malefic limb is open: UNRESOLVED, withheld.',
    ta_huu_only: 'The host is alone with only Tả Phù / Hữu Bật among the arm stars and no malefic: 諧老 runs the same way: APPLIES.',
    wrong_host: 'The host star is not in Phu Thê: the unit does not apply.',
    listed_cohost: 'The host shares Phu Thê with a co-host its entry names: that pair clause governs, the solo opening does not apply.',
    open_cohost: 'The host shares Phu Thê with a co-host its entry does not name (SCOPE-1 under D-8a): UNRESOLVED, withheld.',
};
export async function search() {
    const ev = evaluator(PALACE, UNITS.map(u => u.id)), found = new Map(), want = new Map();
    for (const u of UNITS) for (const [role, [pred, expected]] of Object.entries(roles(u))) want.set(`${u.id}#${role}`, { u, role, pred, expected });
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender }; let f;
        try { f = factsOf(castLocalChart(input).normalizedChart); } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue; }
        const hits = [...want].filter(([k, w]) => !found.has(k) && w.pred(f)); if (!hits.length) continue;
        const r = ev(input); if (!r.results || r.cast.calendar.certainty !== 'COMPUTED') continue;
        for (const [k, w] of hits) { const a = r.results[w.u.id];
            found.set(k, { id: k, unitId: w.u.id, role: w.role, input, facts: f, expected: w.expected, actual: a ? a.result : null, why: WHY[w.role] }); }
    }
    return [...want].filter(([k, w]) => found.has(k) || !OPTIONAL.has(w.role)).map(([k]) => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const cases = await search(); let bad = 0;
    for (const c of cases) { console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual, JSON.stringify(c.facts?.stars), JSON.stringify(c.facts?.oppositeStars));
        if (c.status || c.expected !== c.actual) { bad++; console.error('MISMATCH', c.id, c.status ?? c.actual, 'expected', c.expected); } }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(here('witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, why: c.why })) }, null, 2) + '\n');
}
