#!/usr/bin/env node
// Research CI validator for the Thiên Di batch-2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (thien_di, READY, RESEARCH_ONLY, no release authority), witness role coverage, and the per-mode exclusion
// precondition (EX4: four malefics + Lộc Tồn + Không/Kiếp arm; OPEN: six malefics UNRESOLVED + Lộc Tồn).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { WITNESS_PLAN } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('thien-di-units-2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('thien-di-units-2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const plan = WITNESS_PLAN[u.unitId];
        if (u.palace !== 'thien_di' || u.encodeStatus !== 'READY' || u.blockers.length || !plan) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton', ...(plan.mode === 'EX4' ? ['van_xuong', 'huu_bat'] : [])]) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        const expect = plan.mode === 'EX4'
            ? { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', supporting_arm: 'UNRESOLVED', khong_kiep_only: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY' }
            : { positive: 'APPLIES', malefic_open: 'UNRESOLVED', opposite_only_malefic: 'APPLIES', supporting_arm: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY' };
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const s of plan.openCohosts) if (!u.witnesses.some(w => w.role === `open_cohost_${s}` && w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: missing open_cohost_${s} witness`);
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-thien-di-units-2: OK');
