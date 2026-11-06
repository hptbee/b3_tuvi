// Deterministic witness search: REAL engine casts (castLocalChart) found over a fixed grid, never invented.
//   node tools/search-witnesses.mjs --check   verify the committed witness-inputs.json is exactly what the search finds
//   node tools/search-witnesses.mjs --write   regenerate it
// Expected outcomes are derived from the recorded placement FACTS and the literal clause (host and co-host both in Quan Lộc),
// never from the evaluator under test. Evidence class: ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { UNITS, PALACE } from '../units.src.mjs';

const OUT = fileURLToPath(new URL('../witness-inputs.json', import.meta.url));
export const EVIDENCE_CLASS = 'ENGINE_DISCOVERED_ENGINE_CAST_NOT_INDEPENDENT_GOLDEN';
// Calendar-uncertain input (lunar boundary): the evaluator must answer NOT_EVALUABLE, never a result (precedent: p2-palaces-cohort-2).
export const UNCERTAIN_INPUT = { year: 1967, month: 7, day: 20, hour: 0, gender: 1 };

/** Placement facts of a cast: the Quan Lộc branch and star ids, and the opposite palace. */
export function factsOf(cast) {
    const palaces = cast.normalizedChart.palaces, host = palaces.find(p => p.functionId === PALACE);
    const opposite = palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opposite.branchId, oppositeStars: opposite.stars.map(s => s.starId) };
}
/** Literal predicate of the clause on recorded facts: independent of the evaluator. */
export const literalExpected = (facts, host, cohost) => facts.stars.includes(host) && facts.stars.includes(cohost) ? 'APPLIES' : 'DOES_NOT_APPLY';

function* grid() {
    for (let year = 1950; year <= 2009; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3)
        for (let hour = 0; hour < 24; hour += 2) yield { year, month, day, hour, gender: (year + month + day + hour) % 4 < 2 ? 1 : -1 };
}
// Role predicates over facts, evaluated per unit. `positive` roles are keyed by the Quan Lộc branch (one cast per branch of the pair).
const ROLES = (u) => [
    ...u.branches.map((b, i) => ({ role: i === 0 ? 'positive_a' : 'positive_b', want: f => f.branchId === b && f.stars.includes(u.host) && f.stars.includes(u.cohost) })),
    { role: 'negative_host_only', want: f => f.stars.includes(u.host) && !f.stars.includes(u.cohost) && !f.oppositeStars.includes(u.cohost) },
    { role: 'negative_cohost_opposite', want: f => f.stars.includes(u.host) && !f.stars.includes(u.cohost) && f.oppositeStars.includes(u.cohost) },
    { role: 'negative_host_absent', want: f => !f.stars.includes(u.host) && f.stars.includes(u.cohost) },
];
export function search() {
    const need = new Map(UNITS.flatMap(u => ROLES(u).map(r => [`${u.id}|${r.role}`, { u, ...r, found: null }])));
    for (const input of grid()) {
        if ([...need.values()].every(n => n.found)) break;
        let cast; try { cast = castLocalChart(input); } catch { continue; }
        if (cast.calendar.certainty !== 'COMPUTED') continue;
        const facts = factsOf(cast);
        for (const n of need.values()) if (!n.found && n.want(facts)) n.found = { input, facts };
    }
    const cases = [];
    for (const u of UNITS) {
        for (const r of ROLES(u)) {
            const n = need.get(`${u.id}|${r.role}`);
            if (!n.found) { cases.push({ id: `${u.id}#${r.role}`, unitId: u.id, role: r.role, status: 'NOT_FOUND_IN_GRID' }); continue; }
            cases.push({ id: `${u.id}#${r.role}`, unitId: u.id, role: r.role, evidenceClass: EVIDENCE_CLASS, input: n.found.input, facts: n.found.facts,
                expected: literalExpected(n.found.facts, u.host, u.cohost) });
        }
        cases.push({ id: `${u.id}#uncertain`, unitId: u.id, role: 'uncertain', evidenceClass: EVIDENCE_CLASS, input: UNCERTAIN_INPUT, expected: 'NOT_EVALUABLE' });
    }
    return { schema: 'b3.p2-quan-loc-witness-inputs/1', evidenceClass: EVIDENCE_CLASS,
        about: 'Real castLocalChart casts found by a deterministic grid search (years 1950-2009, months 1-12, days 1,4,..,28, even hours, gender by (y+m+d+h)%4). Expected results follow the literal clause (host and co-host both in Quan Lộc) on the recorded facts, not the evaluator. Placements are engine output: not an independently audited golden.',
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
