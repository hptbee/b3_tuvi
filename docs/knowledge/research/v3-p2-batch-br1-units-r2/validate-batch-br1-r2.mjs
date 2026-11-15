#!/usr/bin/env node
// Research CI validator for the batch-BR1 r2 successor packets. It checks recorded data only; it does not cast charts.
//  - Exact regeneration, and RESEARCH_ONLY with no release authority.
//  - Every convention id, alternative convention and notComputable head token is a registered convention: the p1 / p2 registries
//    that p2Encoding.js (UNKNOWN_CONVENTION) and p2ExecutionPlan.js check.
//  - Identity with the frozen ../v3-p2-batch-br1-units packets: unit id, clause, locator, keys, encodeStatus, witness casts and facts.
//    notComputable / notes differ only by the recorded re-keying.
//  - DISPUTED units: condition, exclusion, alternatives, nodes and arms byte-identical to the frozen units.
//  - CLEAN units: restructured for the cohort solo gate. The condition is or([host_stars exact [host]]), the shape
//    v3Inputs.js derivePreparedPalaceCohort accepts. The exclusion is the frozen three arms unchanged plus the negated grade arm at
//    $.items[3] (exactness on every admitted seat checked against the pinned W2 profile), and cohostStarId stays null.
//  - Per-witness applicability equivalence (equivalence.json): r2 === frozen under the simulated contract, except a grade_fails
//    DOES_NOT_APPLY may become EXCLUDED (both not served); APPLIES, EXCLUDED and UNRESOLVED are otherwise identical. Recorded witness
//    results equal that table.
//  - The packet split: CLEAN packets contain no unit with a dispute outside the published closure.
//  - The decision gate: READY_PENDING_DECISION with MDC-P2BR/1#P2-BR, and registeredToday UNRESOLVED.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { PACKETS, DISPUTED, FROZEN_DIR, NEGATION, rekey } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const REGISTERED = new Set([...json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json').conventions, ...json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json').conventions].map(c => c.id));
const FROZEN = ['quan-loc', 'no-boc', 'tat-ach', 'huynh-de', 'tai-bach'].flatMap(f => json(`${FROZEN_DIR}${f}-units-br1.json`).units);
const W2 = json('backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json');
const fold = g => W2.normalisation.gradeFolds[g] ?? g;
const LETTER = { M: '廟', V: '旺', 'Đ': '得地', B: '平和', H: '陷' };
const ALWAYS = ['unitId', 'starId', 'palace', 'kind', 'locator', 'clause', 'gloss', 'valence', 'domains', 'cohostStarId', 'engineObservedBranchIds', 'encodeStatus', 'blockers', 'listedCohostStarIds', 'openCohostStarIds'];
const TREES = ['condition', 'exclusion', 'conventions', 'alternatives', 'nodes', 'exclusionArms'];
const EQ = json('docs/knowledge/research/v3-p2-batch-br1-units-r2/equivalence.json');
const allowed = (role, o, n) => n === o || (role === 'grade_fails' && o === 'DOES_NOT_APPLY' && n === 'EXCLUDED');
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    const seen = new Set();
    for (const [file, packet] of Object.entries(built)) {
        if (readFileSync(here(file), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push(`${file}: must be RESEARCH_ONLY with no release authority`);
        const cfg = PACKETS[file];
        for (const u of packet.units) {
            seen.add(u.unitId);
            if (cfg.clean === Object.hasOwn(DISPUTED, u.unitId)) problems.push(`${file}: ${u.unitId} is in the wrong (${cfg.clean ? 'CLEAN' : 'DISPUTED'}) packet`);
            const bad = [...u.conventions.map(c => c.id), ...u.alternatives.map(a => a.convention), ...u.notComputable.map(d => d.split(/[ /]/)[0])].filter(id => !REGISTERED.has(id));
            if (bad.length) problems.push(`${u.unitId}: unregistered convention ids ${[...new Set(bad)].join(', ')}`);
            const f = FROZEN.find(x => x.unitId === u.unitId);
            if (!f) { problems.push(`${u.unitId}: not in the frozen packets`); continue; }
            for (const k of ALWAYS) if (JSON.stringify(u[k]) !== JSON.stringify(f[k])) problems.push(`${u.unitId}: ${k} differs from the frozen packet`);
            const r = rekey(f.notComputable, f.notes);
            if (JSON.stringify(u.notComputable) !== JSON.stringify(r.notComputable) || u.notes !== r.notes) problems.push(`${u.unitId}: notComputable / notes are not the recorded re-keying`);
            if (u.encodeStatus !== 'READY_PENDING_DECISION' || !u.blockers.includes('MDC-P2BR/1#P2-BR')) problems.push(`${u.unitId}: decision gate`);
            if (!cfg.clean) { for (const k of TREES) if (JSON.stringify(u[k]) !== JSON.stringify(f[k])) problems.push(`${u.unitId}: ${k} differs from the frozen packet`); }
            else {
                // cohort solo gate shape (mirrors v3Inputs.js derivePreparedPalaceCohort gateOf, unchanged)
                const gateOf = n => n?.op === 'host_stars' && n.target === u.palace && n.mode === 'exact' && JSON.stringify(n.stars) === JSON.stringify([u.starId]);
                if (!(gateOf(u.condition) || u.condition?.op === 'or' && gateOf(u.condition.items?.[0])) || u.cohostStarId !== null) problems.push(`${u.unitId}: cohort solo gate shape`);
                if (JSON.stringify(u.condition).includes('"brightness"')) problems.push(`${u.unitId}: brightness must leave the condition`);
                if (u.exclusion.op !== 'or' || u.exclusion.items.length !== 4 || JSON.stringify(u.exclusion.items.slice(0, 3)) !== JSON.stringify(f.exclusion.items)) problems.push(`${u.unitId}: frozen exclusion arms must be kept unchanged at $.items[0..2]`);
                const neg = u.exclusion.items[3], leaves = neg?.op === 'brightness' ? [neg] : neg?.items ?? [];
                if (JSON.stringify(leaves.map(l => l.grades)) !== JSON.stringify(NEGATION[u.unitId].leaves) || leaves.some(l => l.op !== 'brightness' || l.target !== u.palace || l.star !== u.starId)) problems.push(`${u.unitId}: negated grade arm`);
                // exactness of the negation on every seat the gate admits (the frozen solo seats), against the pinned W2 row
                const words = new Set(NEGATION[u.unitId].of.map(l => LETTER[l]));
                for (const b of u.engineObservedBranchIds) {
                    const cell = W2.cells[u.starId][String(b)], g = fold(cell.grade);
                    const neg4 = leaves.length === 1 && leaves[0].grades.length === 4; // [V,Đ,B,H] = not 廟
                    const negHolds = neg4 ? g !== '廟' : leaves.some(l => LETTER[l.grades[0]] === g);
                    if (negHolds !== !words.has(g)) problems.push(`${u.unitId}: the negation is not exact at branch ${b} (W2 ${cell.grade})`);
                }
                if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
                if (u.alternatives.some(a => a.exclusion && !JSON.stringify(a.exclusion).includes(JSON.stringify(u.exclusion.items[3])))) problems.push(`${u.unitId}: an alternative drops the negated grade arm`);
            }
            for (const w of u.witnesses) {
                const fw = f.witnesses.find(x => x.role === w.role), e = EQ.rows.find(x => x.id === `${u.unitId}#${w.role}`);
                if (!fw || JSON.stringify(fw.cast) !== JSON.stringify(w.cast) || JSON.stringify(fw.facts) !== JSON.stringify(w.facts)) problems.push(`${u.unitId}: ${w.role} cast differs from the frozen witness`);
                if (!e || !e.equivalent || !allowed(w.role, e.simulated.frozen, e.simulated.r2) || e.simulated.frozen !== fw?.expected) problems.push(`${u.unitId}: ${w.role} not equivalent`);
                if (e && (w.expected !== e.simulated.r2 || w.expectedUnderSimulatedContract !== e.simulated.r2 || w.frozenExpected !== fw?.expected)) problems.push(`${u.unitId}: ${w.role} recorded result`);
                if (!cfg.clean && e && e.simulated.r2 !== e.simulated.frozen) problems.push(`${u.unitId}: ${w.role} disputed unit changed`);
                if (e && !['listed_cohost', 'wrong_host'].includes(w.role) && !['UNRESOLVED', 'EXCLUDED'].includes(e.today.r2)) problems.push(`${u.unitId}: ${w.role} decided today (${e.today.r2}) while brightness is not evaluated`);
                if (w.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: registeredToday must stay UNRESOLVED`);
            }
        }
    }
    if (seen.size !== FROZEN.length || FROZEN.some(u => !seen.has(u.unitId))) problems.push('every frozen BR1 unit must appear exactly once');
    if (EQ.rows.length !== FROZEN.reduce((n, u) => n + u.witnesses.length, 0) || EQ.counts.notEquivalent !== 0) problems.push('equivalence table incomplete or not equivalent');
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-br1-units-r2: OK');
