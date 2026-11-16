// Equivalence witness (research tooling; no release authority): every successor unit against its frozen original on engine-cast charts.
// Charts: solar days 3 / 15 / 25 x years 1984-1995 x months 1-12 x hours 0/6/12/18 x gender -1/+1 (3456, the P2_IMPACT grid), cast as
// solarToLunar -> hourBranchIndex -> calculateTuVi -> normalizeChart. Brightness leaves use the production palace hook (createD1Hook,
// MDC-P2BR/1 palace scope) with the SYNTHETIC in-memory approval of simulation.js, which is the only way to see decided seats in tooling; it
// creates no record. Trees are evaluated in Kleene logic exactly as applicability.js does (and / or / not / leaves).
// Outcome: DOES_NOT_APPLY if the condition is NO_MATCH; EXCLUDED if the exclusion is MATCH; APPLIES if condition MATCH and exclusion
// NO_MATCH; UNRESOLVED otherwise. Required: APPLIES and UNRESOLVED chart sets identical per unit; DOES_NOT_APPLY u EXCLUDED identical.
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/tools/equivalence.mjs [--json]
import { fileURLToPath } from 'node:url';
import { solarToLunar } from '../../../../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../../../../backend/src/engine/hourBranch.js';
import { calculateTuVi } from '../../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../../backend/src/engine/normalizeChart.js';
import { createD1Hook } from '../../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { MAIN } from '../../v3-p2-palace-units-lib/lib.mjs';
import { UNITS as ORIGINAL } from '../../v3-p2-wave-g2-br-units/units.src.mjs';
import { UNITS, cleanTree } from '../units.src.mjs';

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
const palaceOf = (c, fn) => c.normalized.palaces.find(p => p.functionId === fn);
const starsIn = p => p.stars.map(s => s.starId);
export function evaluate(node, c) {
    switch (node.op) {
        case 'and': { const s = node.items.map(n => evaluate(n, c)); return s.includes(N) ? N : s.includes(U) ? U : M; }
        case 'or': { const s = node.items.map(n => evaluate(n, c)); return s.includes(M) ? M : s.includes(U) ? U : N; }
        case 'not': { const s = evaluate(node.item, c); return s === M ? N : s === N ? M : U; }
        case 'unresolved': return U;
        case 'host_stars': { const ms = starsIn(palaceOf(c, node.target)).filter(s => MAIN.includes(s)); return ms.length === node.stars.length && node.stars.every(s => ms.includes(s)) ? M : N; }
        case 'same_palace': { const st = starsIn(palaceOf(c, node.target)); return node.starIds.every(s => st.includes(s)) ? M : N; }
        case 'star_present': return starsIn(palaceOf(c, node.target)).includes(node.starId) ? M : N;
        case 'opposite': { const h = palaceOf(c, node.target), o = c.normalized.palaces.find(p => p.branchId === (h.branchId + 5) % 12 + 1); return node.starIds.every(s => starsIn(o).includes(s)) ? M : N; }
        case 'brightness': { const r = HOOK(node, 'condition', '$', { normalized: c.normalized, chartRef: { hourBranch: c.hourBranch }, inputMissing: false }); return r.status === M || r.status === N ? r.status : U; }
        default: throw Error('EQ_UNSUPPORTED_OP ' + node.op);
    }
}
export function outcome(condition, exclusion, c) {
    const cs = evaluate(condition, c);
    if (cs === N) return 'DOES_NOT_APPLY';
    const es = exclusion ? evaluate(exclusion, c) : N;
    if (es === M) return 'EXCLUDED';
    return cs === M && es === N ? 'APPLIES' : 'UNRESOLVED';
}
export function compare(grid = charts()) {
    return UNITS.map(s => {
        const o = ORIGINAL.find(x => x.id === s.id);
        const oc = cleanTree(o.condition), oe = cleanTree(o.exclusion), sc = cleanTree(s.condition), se = cleanTree(s.exclusion);
        const hosted = grid.filter(c => starsIn(palaceOf(c, s.palace)).includes(s.host));
        const tally = { APPLIES: 0, UNRESOLVED: 0, DOES_NOT_APPLY: 0, EXCLUDED: 0 }, moved = { DOES_NOT_APPLY_TO_EXCLUDED: 0 }, mismatches = [];
        let positive = null;
        for (const c of hosted) {
            const a = outcome(oc, oe, c), b = outcome(sc, se, c);
            tally[b]++;
            if (a === 'APPLIES' && !positive) positive = { input: c.input, branchId: palaceOf(c, s.palace).branchId };
            const same = a === b || (a === 'DOES_NOT_APPLY' && b === 'EXCLUDED') || (a === 'EXCLUDED' && b === 'DOES_NOT_APPLY');
            if (a === 'DOES_NOT_APPLY' && b === 'EXCLUDED') moved.DOES_NOT_APPLY_TO_EXCLUDED++;
            if (!same) mismatches.push({ input: c.input, original: a, successor: b });
        }
        return { unitId: s.id, charts: hosted.length, successor: tally, moved, positive, mismatches };
    });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const r = compare();
    if (process.argv[2] === '--json') console.log(JSON.stringify(r, null, 1));
    else for (const x of r) console.log(`${x.unitId}: ${x.charts} charts, successor ${JSON.stringify(x.successor)}, DNA->EXCLUDED ${x.moved.DOES_NOT_APPLY_TO_EXCLUDED}, mismatches ${x.mismatches.length}${x.positive ? `, positive ${JSON.stringify(x.positive.input)} @${x.positive.branchId}` : ''}`);
    if (r.some(x => x.mismatches.length || !x.positive)) process.exit(1);
}
