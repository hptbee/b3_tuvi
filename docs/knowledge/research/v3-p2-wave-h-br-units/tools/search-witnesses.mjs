// Witness search for the wave-H packets (research tooling; no release authority).
// Charts: solar days 3 / 15 / 25 x years 1984-1995 x months 1-12 x hours 0/6/12/18 x gender -1/+1 (3456, the P2_IMPACT grid), cast as
// solarToLunar -> hourBranchIndex -> calculateTuVi -> normalizeChart (the same grid as ../../v3-p2-wave-g2-br-successor/tools/equivalence.mjs).
// Brightness leaves use the production palace hook (createD1Hook, MDC-P2BR/1 palace scope) with the synthetic in-memory approval of
// simulation.js, the only way to see decided seats in tooling; it creates no record, adoption or pin. Trees are evaluated in Kleene logic as
// applicability.js does. `expected` is the intrinsic result of the encoded trees under that simulated approval; on the trusted runtime the
// unit stays UNRESOLVED until it is registered and its decisions are active.
//   node docs/knowledge/research/v3-p2-wave-h-br-units/tools/search-witnesses.mjs [--write] [--summary]
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../../backend/src/engine/normalizeChart.js';
import { createD1Hook } from '../../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { MAIN } from '../../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, APPLY_SEATS, clean } from '../units.src.mjs';

const OUT = fileURLToPath(new URL('../witness-inputs.json', import.meta.url));
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
const HOOK = createD1Hook({ profiles: simulatedApprovedProfiles(true), palace: { dn: false } });
export function charts() {
    const out = [];
    for (const day of [3, 15, 25]) for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) {
        const l = solarToLunar(day, month, year), hb = hourBranchIndex(hour);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, gender, l.isLeapMonth);
        const n = normalizeChart({ tuviInfo: t, lunarInfo: l, input: {} });
        out.push({ input: { day, month, year, hour, gender }, normalized: n.chart ?? n, hourBranch: hb });
    }
    return out;
}
let SUPP = null;
/** Supplementary grid: every solar day 1-28 of 1984-1995, hours 0/6/12/18, gender -1/+1; used only for a missing positive seat. */
export function supplementary() {
    if (SUPP) return SUPP;
    SUPP = [];
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (let day = 1; day <= 28; day++) for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) {
        const l = solarToLunar(day, month, year), hb = hourBranchIndex(hour);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, gender, l.isLeapMonth);
        const n = normalizeChart({ tuviInfo: t, lunarInfo: l, input: {} });
        SUPP.push({ input: { day, month, year, hour, gender }, normalized: n.chart ?? n, hourBranch: hb });
    }
    return SUPP;
}
export const palaceOf =(c, fn) => c.normalized.palaces.find(p => p.functionId === fn);
const starsIn = p => p.stars.map(s => s.starId);
const oppositeOf = (c, h) => c.normalized.palaces.find(p => p.branchId === (h.branchId + 5) % 12 + 1);
export function evaluate(node, c, side = 'condition') {
    switch (node.op) {
        case 'and': { const s = node.items.map(n => evaluate(n, c, side)); return s.includes(N) ? N : s.includes(U) ? U : M; }
        case 'or': { const s = node.items.map(n => evaluate(n, c, side)); return s.includes(M) ? M : s.includes(U) ? U : N; }
        case 'not': { const s = evaluate(node.item, c, side); return s === M ? N : s === N ? M : U; }
        case 'unresolved': return U;
        case 'host_stars': { const ms = starsIn(palaceOf(c, node.target)).filter(s => MAIN.includes(s)); return ms.length === node.stars.length && node.stars.every(s => ms.includes(s)) ? M : N; }
        case 'same_palace': { const st = starsIn(palaceOf(c, node.target)); return node.starIds.every(s => st.includes(s)) ? M : N; }
        case 'star_present': return starsIn(palaceOf(c, node.target)).includes(node.starId) ? M : N;
        case 'opposite': { const o = oppositeOf(c, palaceOf(c, node.target)); return node.starIds.every(s => starsIn(o).includes(s)) ? M : N; }
        case 'brightness': { const r = HOOK(node, side, '$', { normalized: c.normalized, chartRef: { hourBranch: c.hourBranch }, inputMissing: false }); return r.status === M || r.status === N ? r.status : U; }
        default: throw Error('WHB_UNSUPPORTED_OP ' + node.op);
    }
}
export function outcome(condition, exclusion, c) {
    const cs = evaluate(condition, c, 'condition');
    if (cs === N) return 'DOES_NOT_APPLY';
    const es = exclusion ? evaluate(exclusion, c, 'exclusion') : N;
    if (es === M) return 'EXCLUDED';
    return cs === M && es === N ? 'APPLIES' : 'UNRESOLVED';
}
/** Which exclusion arm decides (the first MATCH arm, else the first UNRESOLVED arm), as an index into exclusion.items. */
function decidingArm(exclusion, c) {
    const items = exclusion.op === 'or' ? exclusion.items : [exclusion];
    const s = items.map(n => evaluate(n, c, 'exclusion'));
    const i = s.indexOf(M); return i >= 0 ? i : s.indexOf(U);
}
function facts(c, palace, host) {
    const p = palaceOf(c, palace), o = oppositeOf(c, p);
    return { branchId: p.branchId, palaceStars: starsIn(p).sort(), oppositeStars: starsIn(o).sort(), hostIsSoloMain: starsIn(p).filter(s => MAIN.includes(s)).join(',') === host };
}
/** Every unit: tallies over the grid and one witness per (outcome, branch, deciding arm) role. */
export function search(grid = charts()) {
    const cases = [], summary = [];
    for (const u of UNITS) {
        const cond = clean(u.condition), ex = clean(u.exclusion);
        const tally = { APPLIES: 0, UNRESOLVED: 0, DOES_NOT_APPLY: 0, EXCLUDED: 0 }, seen = new Set(), applyBranches = new Set();
        for (const c of grid) {
            const p = palaceOf(c, u.palace);
            if (!starsIn(p).includes(u.host)) continue;
            const o = outcome(cond, ex, c); tally[o]++;
            if (o === 'APPLIES') applyBranches.add(p.branchId);
            const arm = o === 'EXCLUDED' || o === 'UNRESOLVED' ? decidingArm(ex, c) : null;
            const condUnresolved = o === 'UNRESOLVED' && evaluate(cond, c) === U;
            const role = `${o.toLowerCase()}@${p.branchId}${condUnresolved ? ':pair-open' : arm !== null && arm >= 0 ? ':arm' + arm : ''}`;
            if (seen.has(role)) continue;
            seen.add(role);
            const why = o === 'APPLIES' ? 'solo host at a deciding seat, no exclusion arm matches'
                : o === 'DOES_NOT_APPLY' ? 'condition NO_MATCH (another main star the entry names shares the palace)'
                : condUnresolved ? 'pair seat the entry does not name (SCOPE-1): UNRESOLVED'
                : `${o === 'EXCLUDED' ? 'excluded' : 'withheld'} by ${u.arms[arm]?.path ?? '$'}: ${(u.arms[arm]?.rule ?? '').slice(0, 120)}`;
            cases.push({ unitId: u.id, role, input: c.input, facts: facts(c, u.palace, u.host), expected: o, why });
        }
        // A required APPLIES seat not met on the main grid: scan the supplementary grid (every solar day) for one positive chart.
        const extra = [];
        for (const b of APPLY_SEATS[u.host].filter(b => !applyBranches.has(b))) {
            const c = supplementary().find(c => { const p = palaceOf(c, u.palace); return p.branchId === b && starsIn(p).includes(u.host) && outcome(cond, ex, c) === 'APPLIES'; });
            if (!c) throw Error(`WHB_NO_POSITIVE ${u.id} @${b}`);
            extra.push(b);
            cases.push({ unitId: u.id, role: `applies@${b}:supplementary`, input: c.input, facts: facts(c, u.palace, u.host), expected: 'APPLIES', why: 'solo host at a deciding seat, no exclusion arm matches (supplementary grid: no positive at this seat on the main grid)' });
        }
        summary.push({ unitId: u.id, tally, applyBranches: [...applyBranches].sort((a, b) => a - b), supplementaryApplyBranches: extra });
    }
    cases.sort((a, b) => a.unitId.localeCompare(b.unitId) || a.role.localeCompare(b.role));
    return { cases, summary };
}
export function document(r = search()) {
    return { schema: 'b3.p2-witness-inputs/1', about: 'Wave-H engine-cast witnesses (research only). expected = intrinsic outcome of the encoded trees with brightness from the production palace hook under the synthetic in-memory approval of simulation.js (no record). Registered today: UNRESOLVED for every role (the units are not registered).',
        grid: 'days 3/15/25 x years 1984-1995 x months 1-12 x hours 0/6/12/18 x gender -1/+1', summary: r.summary, cases: r.cases };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const d = document(), text = JSON.stringify(d, null, 1) + '\n';
    if (process.argv.includes('--summary')) for (const s of d.summary) console.log(s.unitId, JSON.stringify(s.tally), 'APPLIES at', s.applyBranches.join(','));
    if (process.argv.includes('--write')) {
        if (existsSync(OUT) && readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== text && process.env.WHB_ALLOW_REWRITE !== '1') { console.error('WHB_FROZEN witness-inputs.json'); process.exit(1); }
        writeFileSync(OUT, text); console.log(`witness-inputs.json written: ${d.cases.length} cases`);
    } else if (!process.argv.includes('--summary')) {
        const ok = existsSync(OUT) && readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') === text;
        console.log(ok ? 'witness-inputs.json reproduces' : 'WHB_WITNESS_STALE'); if (!ok) process.exit(1);
    }
}
