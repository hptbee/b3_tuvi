// Witness search for batch G3 (research tooling; no release authority). Same grid and engine cast as
// ../../v3-p2-batch-e-units/tools/search-witnesses.mjs. The packets are not registered (palace-registry-pins is shared and not touched).
//
// SIMULATED APPROVAL — TEST-ONLY, RESEARCH-TOOL-LOCAL. The approved W2 profile set below is built in memory by
// simulatedApprovedProfiles(true) (backend/src/knowledge/semantics/domainContracts/simulation.js; its approval block carries
// ref/note 'SIMULATED_ADOPTION_TEST_ONLY' and reviewers 'simulated-reviewer-a/b'). It is held only in the module-local constant
// SIMULATED_W2_APPROVAL_TEST_ONLY of this tool, is never serialised, never written to docs/planning/adoption or any profile / pin / loader
// path, and is never passed to the runtime authority loader. The committed witness-inputs.json records only evaluation results.
// Oracle. Every non-brightness leaf is answered by the SAME V3 evaluator (evaluateUnboundV3Condition, school guard on). Every brightness
// leaf is answered by the production createD1Hook in its MDC-P2BR/1 palace scope (palace: { dn: false }) over the SIMULATED in-memory
// W2 approval of domainContracts/simulation.js (simulatedApprovedProfiles(true): test-only, never an approval or adoption record). The
// tree is combined with the evaluator's own three-valued and/or rule and classified with classifyApplicability. This is the intrinsic
// result of the unit once MDC-P2BR/1#P2-BR (and the W2 profile approval) are active.
// `todayTree` is the same trees with the hook over the committed (unapproved) profiles: every brightness leaf is UNRESOLVED
// (PROFILE_NOT_APPROVED). `registeredToday` is UNRESOLVED for every role by design (P2_DECISION_NOT_ACTIVE).
//   node docs/knowledge/research/v3-p2-batch-g3-br-units-r2/tools/search-witnesses.mjs [--write]
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { castLocalChart, LOCAL_PROFILE } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareV3Chart, evaluateUnboundV3Condition, classifyApplicability } from '../../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import { createD1Hook } from '../../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { hourBranchIndex } from '../../../../../backend/src/engine/hourBranch.js';
import { MAIN, clean } from '../../v3-p2-palace-units-lib/lib.mjs';

const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
const SIMULATED_W2_APPROVAL_TEST_ONLY = simulatedApprovedProfiles(true);
if (SIMULATED_W2_APPROVAL_TEST_ONLY['w2-iztro-juan2']?.approval?.ref !== 'SIMULATED_ADOPTION_TEST_ONLY') throw Error('SIMULATED_APPROVAL_NOT_MARKED');
const DECIDED = createD1Hook({ profiles: SIMULATED_W2_APPROVAL_TEST_ONLY, palace: { dn: false } });
const TODAY = createD1Hook({ palace: { dn: false } });
const factsOf = (c, palace) => {
    const host = c.palaces.find(p => p.functionId === palace), opp = c.palaces.find(p => p.branchId === (host.branchId + 5) % 12 + 1);
    return { branchId: host.branchId, stars: host.stars.map(s => s.starId), oppositeBranchId: opp.branchId, oppositeStars: opp.stars.map(s => s.starId) };
};
function run(tree, side, handle, env, hook, leaves) {
    const visit = (node, path) => {
        if (node.op === 'and' || node.op === 'or') {
            const s = node.items.map((n, i) => visit(n, `${path}.items[${i}]`));
            return node.op === 'and' ? (s.includes(N) ? N : s.includes(U) ? U : M) : (s.includes(M) ? M : s.includes(U) ? U : N);
        }
        if (node.op === 'brightness') {
            const r = hook(node, side, path, env);
            leaves.push({ side, path, star: node.star, grades: node.grades, status: r.status, reasons: r.detail?.reasons ?? [], branch: r.detail?.branch ?? null });
            return r.status;
        }
        if (node.op === 'unresolved') return U;
        const r = evaluateUnboundV3Condition(node, handle, side);
        if (r.invalid) throw Error(`INVALID_LEAF ${path}`);
        return r.status;
    };
    return tree === null ? N : visit(tree, '$');
}
export function evaluate(u, input, which = 'decided') {
    const cast = castLocalChart(input), prepared = prepareV3Chart(cast.normalizedChart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour) });
    if (!prepared.valid) return { cast, result: null };
    const env = Object.freeze({ normalized: cast.normalizedChart, chartRef: { hourBranch: hourBranchIndex(input.hour) }, inputMissing: false });
    const hook = which === 'decided' ? DECIDED : TODAY, leaves = [];
    const c = run(clean(u.condition), 'condition', prepared.handle, env, hook, leaves), x = run(clean(u.exclusion), 'exclusion', prepared.handle, env, hook, leaves);
    return { cast, result: classifyApplicability(c, x), condition: c, exclusion: x, leaves };
}
export async function search(dir) {
    const { UNITS, ROLE_WHY } = await import(pathToFileURL(resolve(dir, 'units.src.mjs')).href);
    const want = new Map(), found = new Map();
    for (const u of UNITS) for (const [role, [pred, expected]] of Object.entries(u.roles)) want.set(`${u.id}#${role}`, { u, role, pred: f => pred(f, f.stars.filter(s => MAIN.includes(s))), expected });
    outer: for (let year = 1960; year <= 2010; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day += 3) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
        if (found.size >= want.size) break outer;
        const input = { year, month, day, hour, gender };
        const byPalace = new Map();
        for (const [k, w] of want) {
            if (found.has(k)) continue;
            let f = byPalace.get(w.u.palace);
            if (!f) {
                try { f = factsOf(castLocalChart(input).normalizedChart, w.u.palace); } catch (e) { if (e.message !== 'INVALID_CALENDAR_INPUT') throw e; continue outer; }
                f.female = gender === -1; // castLocalChart gender -1 = female (as in v3-p2-phuc-duc-units-d2)
                byPalace.set(w.u.palace, f);
            }
            if (!w.pred(f)) continue;
            const r = evaluate(w.u, input);
            if (r.result === null || r.cast.calendar.certainty !== 'COMPUTED') continue;
            const t = evaluate(w.u, input, 'today');
            found.set(k, { id: k, unitId: w.u.id, role: w.role, input, facts: f, expected: w.expected, actual: r.result,
                gradeLeaves: r.leaves.map(l => ({ side: l.side, path: l.path, grades: l.grades, status: l.status, reasons: l.reasons })),
                todayTree: t.result, why: ROLE_WHY(w.u, w.role, w.expected) });
        }
    }
    return [...want.keys()].map(k => found.get(k) ?? { id: k, status: 'NOT_FOUND' });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const dir = fileURLToPath(new URL('../', import.meta.url)); const cases = await search(dir); let bad = 0;
    for (const c of cases) {
        console.log(c.id, c.status ?? '', JSON.stringify(c.input ?? null), c.actual, c.todayTree, JSON.stringify(c.facts?.stars?.filter(s => MAIN.includes(s))), c.facts?.branchId);
        if (c.status || c.expected !== c.actual || c.todayTree !== 'UNRESOLVED' && c.actual !== 'DOES_NOT_APPLY' && c.actual !== 'EXCLUDED') { bad++; console.error('MISMATCH', c.id, c.status ?? c.actual, 'expected', c.expected, 'today', c.todayTree); }
    }
    if (bad) process.exit(1);
    if (process.argv[2] === '--write') writeFileSync(resolve(dir, 'witness-inputs.json'), JSON.stringify({ schema: 'b3.p2-engine-cast-witnesses/1', evidenceClass: 'ENGINE_CAST_NOT_INDEPENDENT_GOLDEN',
        oracle: 'UNBOUND_V3_EVALUATOR_INTRINSIC + createD1Hook MDC-P2BR/1 palace scope over SIMULATED in-memory W2 approval (simulation.js; not an approval or adoption record); alternatives not evaluated',
        registeredPathToday: 'UNRESOLVED for every role (pending unit: every determinate result becomes UNRESOLVED / P2_DECISION_NOT_ACTIVE while MDC-P2BR/1#P2-BR is inactive, by design); expected = intrinsic decided-semantics result; todayTree = the same trees with the committed unapproved W2 profile (brightness leaves PROFILE_NOT_APPROVED)',
        cases: cases.map(c => ({ id: c.id, unitId: c.unitId, role: c.role, input: c.input, facts: c.facts, expected: c.expected, gradeLeaves: c.gradeLeaves, todayTree: c.todayTree, registeredToday: 'UNRESOLVED', why: c.why })) }, null, 2) + '\n');
}
