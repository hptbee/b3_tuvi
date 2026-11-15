#!/usr/bin/env node
// Research CI validator for the Tật Ách g1 packet (Thiên Đồng × Cự Môn pair clause, J2:669). It checks:
//  - exact regeneration from units.src.mjs, witness-inputs.json and the pinned J2 text;
//  - packet scope: tat_ach, RESEARCH_ONLY, no release authority, HEALTH only;
//  - the decision gate: READY_PENDING_DECISION with exactly [MDC-D3/1#L-10];
//  - the pair seat: same_palace with Cự Môn, and no brightness leaf;
//  - the exclusion: six malefics, five supporting stars, and a tu_hoa hoa_ky leaf for every registered Kỵ carrier; the Kỵ arm ends in
//    UNRESOLVED, so the ear/eye tail withholds the reading and never excludes into a weaker one;
//  - witness role coverage, with decided = expected and registeredToday UNRESOLVED (the unit is not registered).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { WITNESS_PLAN, JI_CARRIERS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const problems = [];
const KEYS = ['MDC-D3/1#L-10'];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tat-ach-units-g1.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tat-ach-units-g1.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const wi = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    for (const u of built.units) {
        const plan = WITNESS_PLAN[u.unitId];
        if (u.palace !== 'tat_ach' || u.starId !== 'thien_dong' || u.cohostStarId !== 'cu_mon' || u.encodeStatus !== 'READY_PENDING_DECISION' || JSON.stringify(u.blockers) !== JSON.stringify(KEYS) || !plan || JSON.stringify(u.domains) !== '["HEALTH"]' || u.valence !== 'UNFAVOURABLE') problems.push(`${u.unitId}: scope or status`);
        const all = nodes([u.condition, u.exclusion, u.alternatives]);
        if (all.some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf (MDC-P2BR/1 is not a blocker of this unit)`);
        if (!JSON.stringify(u.condition).includes('"same_palace"') || !JSON.stringify(u.condition).includes('"cu_mon"')) problems.push(`${u.unitId}: pair seat`);
        if (all.some(n => ['dai_hao', 'tieu_hao'].includes(n.starId))) problems.push(`${u.unitId}: undecided 耗 operand`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        const open = u.exclusion.items?.[0], ji = u.exclusion.items?.[1];
        if (u.exclusion.op !== 'or' || u.exclusion.items.length !== 2) problems.push(`${u.unitId}: exclusion layout`);
        if (open?.op !== 'and' || open.items.at(-1)?.op !== 'unresolved') problems.push(`${u.unitId}: the CO-1 / 加羊火 arm must withhold (UNRESOLVED)`);
        const leaves = ji?.items?.[0]?.items?.flatMap(o => o.items) ?? [];
        if (ji?.op !== 'and' || ji.items[1]?.op !== 'unresolved') problems.push(`${u.unitId}: the 加忌 arm must withhold (and(Kỵ, unresolved))`);
        if (JSON.stringify(leaves.map(l => [l.op, l.target, l.hoa, l.star]).sort()) !== JSON.stringify(JI_CARRIERS.map(s => ['tu_hoa', 'tat_ach', 'hoa_ky', s]).sort())) problems.push(`${u.unitId}: Kỵ carrier leaves`);
        const expect = { positive: 'APPLIES', ji_on_host: 'UNRESOLVED', malefic_open: 'UNRESOLVED', tail_yang_huo: 'UNRESOLVED', supporting_arm: 'UNRESOLVED', opposite_only_malefic: 'APPLIES', opposite_only_ji: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', other_seat: 'DOES_NOT_APPLY' };
        for (const [role, e] of Object.entries(expect)) {
            const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
            if (!w || !c) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
            if (w.expected !== e || c.expected !== e) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
            if (w.registeredToday !== 'UNRESOLVED' || c.registeredToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} registeredToday must be UNRESOLVED (not registered)`);
            if (![1, -1].includes(c.input.gender)) problems.push(`${u.unitId}: ${role} gender`);
        }
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
        if (!u.alternatives.some(a => a.convention === 'SCH.TU_HOA' && JSON.stringify(a.exclusion).includes('"da_la"'))) problems.push(`${u.unitId}: Đà La minority alternative missing`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tat-ach-units-g1: OK');
