#!/usr/bin/env node
// Research CI validator for the Tật Ách d2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned J2 text,
// packet scope (tat_ach, READY_PENDING_DECISION with exactly [MDC-D3/1#L-10], RESEARCH_ONLY, no release authority, HEALTH only), the
// exclusion precondition (six malefics, five supporting stars, a tu_hoa hoa_ky leaf for every registered Kỵ carrier, the Kỵ arm
// UNRESOLVED-terminated so the ear/eye tail withholds and never excludes into a weaker reading), and witness role coverage in both states.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { WITNESS_PLAN, JI_CARRIERS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
const KEYS = ['MDC-D3/1#L-10'];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tat-ach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tat-ach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const plan = WITNESS_PLAN[u.unitId];
        if (u.palace !== 'tat_ach' || u.encodeStatus !== 'READY_PENDING_DECISION' || JSON.stringify(u.blockers) !== JSON.stringify(KEYS) || !plan || JSON.stringify(u.domains) !== '["HEALTH"]' || u.cohostStarId !== null) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        const ji = u.exclusion.items[1];
        const leaves = ji?.items?.[0]?.items?.flatMap(o => o.items) ?? [];
        if (ji?.op !== 'and' || ji.items[1]?.op !== 'unresolved') problems.push(`${u.unitId}: the 加忌 arm must withhold (and(Kỵ, unresolved))`);
        if (JSON.stringify(leaves.map(l => [l.op, l.target, l.hoa, l.star]).sort()) !== JSON.stringify(JI_CARRIERS.map(s => ['tu_hoa', 'tat_ach', 'hoa_ky', s]).sort())) problems.push(`${u.unitId}: Kỵ carrier leaves`);
        if (ex.includes('"hoa_ky"') && !leaves.length) problems.push(`${u.unitId}: hoa_ky must be a tu_hoa leaf`);
        const expect = { positive: 'APPLIES', ji_on_host: 'UNRESOLVED', malefic_open: 'UNRESOLVED', tail_yang_huo: 'UNRESOLVED', supporting_arm: 'UNRESOLVED', opposite_only_malefic: 'APPLIES', opposite_only_ji: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', listed_cohost: 'DOES_NOT_APPLY' };
        for (const s of plan.openCohosts) expect[`open_cohost_${s}`] = 'UNRESOLVED';
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) {
            if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
            if (w.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${w.role} registeredToday must be UNRESOLVED (pending downgrade), got ${w.registeredToday}`);
        }
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
        if (!u.alternatives.some(a => a.convention === 'SCH.TU_HOA' && JSON.stringify(a.exclusion).includes('"da_la"'))) problems.push(`${u.unitId}: Đà La minority alternative missing`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tat-ach-units-d2: OK');
