#!/usr/bin/env node
// Research CI validator for the batch-BR1 r2 successor packets. It checks:
//  - exact regeneration, and RESEARCH_ONLY with no release authority;
//  - every convention id and every notComputable head token is a registered convention: the p1 / p2 registries that
//    p2Encoding.js (UNKNOWN_CONVENTION) and p2ExecutionPlan.js check;
//  - semantic identity with the frozen ../v3-p2-batch-br1-units packets: same unit ids, clause, locator, condition, exclusion, alternatives,
//    exclusion arms, keys, encodeStatus and witnesses; notComputable differs only by the recorded re-keying, and moved entries are in notes;
//  - the packet split: CLEAN packets carry no unit with a dispute outside the published closure, DISPUTED packets only such units;
//  - the decision gate: READY_PENDING_DECISION with MDC-P2BR/1#P2-BR, and registeredToday UNRESOLVED for every witness.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { PACKETS, DISPUTED, FROZEN_DIR, rekey } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const REGISTERED = new Set([...json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json').conventions, ...json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json').conventions].map(c => c.id));
const FROZEN = ['quan-loc', 'no-boc', 'tat-ach', 'huynh-de', 'tai-bach'].flatMap(f => json(`${FROZEN_DIR}${f}-units-br1.json`).units);
const SAME = ['unitId', 'starId', 'palace', 'kind', 'locator', 'clause', 'gloss', 'valence', 'domains', 'condition', 'exclusion', 'conventions', 'alternatives', 'nodes', 'cohostStarId', 'engineObservedBranchIds', 'exclusionArms', 'witnesses', 'encodeStatus', 'blockers', 'listedCohostStarIds', 'openCohostStarIds'];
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
            for (const k of SAME) if (JSON.stringify(u[k]) !== JSON.stringify(f[k])) problems.push(`${u.unitId}: ${k} differs from the frozen packet`);
            const r = rekey(f.notComputable, f.notes);
            if (JSON.stringify(u.notComputable) !== JSON.stringify(r.notComputable) || u.notes !== r.notes) problems.push(`${u.unitId}: notComputable / notes are not the recorded re-keying`);
            for (const d of f.notComputable.filter(d => /^(INF-W2-FOLD-01|R-P2-3) /.test(d))) if (!u.notes.includes(d)) problems.push(`${u.unitId}: moved disclosure missing from notes`);
            if (u.encodeStatus !== 'READY_PENDING_DECISION' || !u.blockers.includes('MDC-P2BR/1#P2-BR')) problems.push(`${u.unitId}: decision gate`);
            if (u.witnesses.some(w => w.registeredToday !== 'UNRESOLVED')) problems.push(`${u.unitId}: registeredToday must stay UNRESOLVED`);
        }
    }
    if (seen.size !== FROZEN.length || FROZEN.some(u => !seen.has(u.unitId))) problems.push('every frozen BR1 unit must appear exactly once');
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-br1-units-r2: OK');
