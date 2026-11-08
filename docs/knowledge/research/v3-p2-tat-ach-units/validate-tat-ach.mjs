#!/usr/bin/env node
// Research CI validator for the Tật Ách batch-1 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned J2
// text, packet scope (tat_ach, READY, RESEARCH_ONLY, no release authority, HEALTH domain only), witness role coverage, and the exclusion
// precondition: every unit names all six malefics and Lộc Tồn; OPEN units also name the four other supporting stars of J2:678-681.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { WITNESS_PLAN } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tat-ach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tat-ach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const plan = WITNESS_PLAN[u.unitId], fav = plan?.tailStars.length > 0;
        if (u.palace !== 'tat_ach' || u.encodeStatus !== 'READY' || u.blockers.length || !plan || JSON.stringify(u.domains) !== '["HEALTH"]' || u.cohostStarId !== null) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton', ...(fav ? [] : ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'])]) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line).slice(-8)) !== JSON.stringify([678, 679, 680, 681, 682, 683, 684, 685])) problems.push(`${u.unitId}: CO-1 arm lines`);
        const expect = fav
            ? { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', supporting_arm: 'UNRESOLVED', support_agrees: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', listed_cohost: 'DOES_NOT_APPLY' }
            : { positive: 'APPLIES', malefic_open: 'UNRESOLVED', supporting_arm: 'UNRESOLVED', opposite_only_malefic: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', listed_cohost: 'DOES_NOT_APPLY' };
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const s of plan.openCohosts) if (!u.witnesses.some(w => w.role === `open_cohost_${s}` && w.expected === 'UNRESOLVED')) problems.push(`${u.unitId}: missing open_cohost_${s} witness`);
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tat-ach-units: OK');
