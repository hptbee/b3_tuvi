// Deterministic witness search for the r2 successor: REAL engine casts (castLocalChart) found over a fixed grid, never invented.
//   node tools/search-witnesses.mjs --check   verify the committed witness-inputs.json is exactly what the search finds
//   node tools/search-witnesses.mjs --write   regenerate it
// Expected outcomes are derived from the recorded placement FACTS and the literal encoding (clause predicate plus the CO-1 arms),
// never from the evaluator under test. Evidence class: ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { SUCCESSORS, PALACE, MALEFICS, MINORS } from '../units.src.mjs';

const OUT = fileURLToPath(new URL('../witness-inputs.json', import.meta.url));
export const EVIDENCE_CLASS = 'ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN';
export const UNCERTAIN_INPUT = { year: 1967, month: 7, day: 20, hour: 0, gender: 1 };
// The batch-1 positive_b of P2:that_sat:quan_loc:2 (Mùi, Kình Dương + Hỏa Tinh in Quan Lộc), served as plain APPLIES by the held
// encoding. Pinned here so the successor's verdict on exactly that chart is recorded.
export const FORMER_POSITIVE_B = { year: 1960, month: 1, day: 10, hour: 20, gender: -1 };
// Liêm–Sát shares Quan Lộc only at Sửu (2) and Mùi (8) on the engine.
const BRANCHES = [2, 8];

/** Placement facts of a cast: the Quan Lộc branch and star ids, and the opposite palace. */
export function factsOf(cast) {
    const palaces = cast.normalizedChart.palaces, host = palaces.find(p => p.functionId === PALACE);
    const opposite = palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opposite.branchId, oppositeStars: opposite.stars.map(s => s.starId) };
}
/**
 * Literal result of the successor on recorded facts (independent of the evaluator):
 * clause not met → DOES_NOT_APPLY; a determinate CO-1 arm (Hỏa Tinh; a minor with a malefic) → EXCLUDED; a brightness- or
 * set-keyed arm (Hữu Bật, Kình Dương, Đà La, Linh Tinh) → UNRESOLVED; a minor in the host with a malefic only in the opposite
 * palace → APPLIES_UNDER_CONVENTION (B3-ADJ-v1-016 decisive); otherwise APPLIES.
 */
export function literalExpected(facts, host, cohost) {
    const has = s => facts.stars.includes(s), opp = s => facts.oppositeStars.includes(s);
    if (!has(host) || !has(cohost)) return 'DOES_NOT_APPLY';
    const minor = MINORS.some(has);
    if (has('hoa_tinh') || (minor && MALEFICS.some(has))) return 'EXCLUDED';
    if (['huu_bat', 'kinh_duong', 'da_la', 'linh_tinh'].some(has)) return 'UNRESOLVED';
    if (minor && MALEFICS.some(opp)) return 'APPLIES_UNDER_CONVENTION';
    return 'APPLIES';
}

function* grid() {
    for (let year = 1950; year <= 2009; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3)
        for (let hour = 0; hour < 24; hour += 2) yield { year, month, day, hour, gender: (year + month + day + hour) % 4 < 2 ? 1 : -1 };
}
const ROLES = (u) => {
    const pair = f => f.stars.includes(u.host) && f.stars.includes(u.cohost), lit = f => literalExpected(f, u.host, u.cohost);
    const has = (f, s) => f.stars.includes(s);
    return [
        ...BRANCHES.map((b, i) => ({ role: i === 0 ? 'positive_a' : 'positive_b', want: f => f.branchId === b && lit(f) === 'APPLIES' })),
        { role: 'excluded_hoa_tinh', want: f => pair(f) && has(f, 'hoa_tinh') && ![...MINORS, 'kinh_duong', 'da_la', 'linh_tinh'].some(s => has(f, s)) },
        { role: 'excluded_minor_malefic', want: f => pair(f) && !has(f, 'hoa_tinh') && ['van_khuc', 'ta_phu'].some(s => has(f, s)) && ['dia_khong', 'dia_kiep'].some(s => has(f, s)) },
        { role: 'unresolved_kinh_duong', want: f => pair(f) && has(f, 'kinh_duong') && lit(f) === 'UNRESOLVED' && !['huu_bat', 'linh_tinh'].some(s => has(f, s)) },
        { role: 'unresolved_linh_tinh', want: f => pair(f) && has(f, 'linh_tinh') && lit(f) === 'UNRESOLVED' && !['huu_bat', 'kinh_duong', 'da_la'].some(s => has(f, s)) },
        { role: 'unresolved_da_la', want: f => pair(f) && has(f, 'da_la') && lit(f) === 'UNRESOLVED' && !['huu_bat', 'linh_tinh'].some(s => has(f, s)) },
        { role: 'unresolved_huu_bat', want: f => pair(f) && has(f, 'huu_bat') && lit(f) === 'UNRESOLVED' && !['kinh_duong', 'da_la', 'linh_tinh'].some(s => has(f, s)) },
        { role: 'under_convention_opposite', want: f => pair(f) && lit(f) === 'APPLIES_UNDER_CONVENTION' },
        { role: 'negative_host_only', want: f => f.stars.includes(u.host) && !f.stars.includes(u.cohost) && !f.oppositeStars.includes(u.cohost) },
        { role: 'negative_cohost_opposite', want: f => f.stars.includes(u.host) && !f.stars.includes(u.cohost) && f.oppositeStars.includes(u.cohost) },
        { role: 'negative_host_absent', want: f => !f.stars.includes(u.host) && f.stars.includes(u.cohost) },
    ];
};
export function search() {
    const need = new Map(SUCCESSORS.flatMap(u => ROLES(u).map(r => [`${u.id}|${r.role}`, { u, ...r, found: null }])));
    for (const input of grid()) {
        if ([...need.values()].every(n => n.found)) break;
        let cast; try { cast = castLocalChart(input); } catch { continue; }
        if (cast.calendar.certainty !== 'COMPUTED') continue;
        const facts = factsOf(cast);
        for (const n of need.values()) if (!n.found && n.want(facts)) n.found = { input, facts };
    }
    const cases = [];
    for (const u of SUCCESSORS) {
        for (const r of ROLES(u)) {
            const n = need.get(`${u.id}|${r.role}`);
            if (!n.found) { cases.push({ id: `${u.id}#${r.role}`, unitId: u.id, role: r.role, status: 'NOT_FOUND_IN_GRID' }); continue; }
            cases.push({ id: `${u.id}#${r.role}`, unitId: u.id, role: r.role, evidenceClass: EVIDENCE_CLASS, input: n.found.input, facts: n.found.facts,
                expected: literalExpected(n.found.facts, u.host, u.cohost) });
        }
        const former = castLocalChart(FORMER_POSITIVE_B), facts = factsOf(former);
        cases.push({ id: `${u.id}#former_positive_b`, unitId: u.id, role: 'former_positive_b', evidenceClass: EVIDENCE_CLASS, input: FORMER_POSITIVE_B, facts,
            expected: literalExpected(facts, u.host, u.cohost) });
        cases.push({ id: `${u.id}#uncertain`, unitId: u.id, role: 'uncertain', evidenceClass: EVIDENCE_CLASS, input: UNCERTAIN_INPUT, expected: 'NOT_EVALUABLE' });
    }
    return { schema: 'b3.p2-quan-loc-r2-witness-inputs/1', evidenceClass: EVIDENCE_CLASS,
        about: 'Real castLocalChart casts found by a deterministic grid search (years 1950-2009, months 1-12, days 1,4,..,28, even hours, gender by (y+m+d+h)%4), plus the pinned batch-1 positive_b input. Expected results follow the literal clause and the literal CO-1 arms on the recorded facts, not the evaluator. Placements are engine output: not an independently audited golden.',
        branchIndex: 'NORMALIZED_BRANCH_ID_1_BASED', cases };
}
const text = () => JSON.stringify(search(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('WITNESS_INPUTS_STALE'); process.exit(1); }
    const parsed = JSON.parse(out), missing = parsed.cases.filter(c => c.status);
    console.log(`witness inputs ${mode === '--write' ? 'written' : 'verified'}: ${parsed.cases.length} cases, ${missing.length} not found in grid`);
    for (const m of missing) console.log('  not found:', m.id);
}
