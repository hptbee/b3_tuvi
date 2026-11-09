#!/usr/bin/env node
// Research CI validator for the Phu Thê d2 decision-gated packet: exact regeneration from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (phu_the, RESEARCH_ONLY, no release authority), decision gating (READY_PENDING_DECISION with the exact
// sorted, closed MDC-P2SETS/1 keys accepted by backend p2Encoding.palacePendingDecisions), kinRole, the SCOPE-1 solo gate, the
// P2-SISHA tail (four members in Phu Thê; tam phương tứ chính zone arm UNRESOLVED; 空劫 not members), witness role coverage in both
// states, and release precondition H4 (the CO-1 supporting-star arms of J2:592-597).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closed } from './build-units.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
const SISHA = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const ACTIVE = { positive: 'APPLIES', sisha_kinh_duong: 'EXCLUDED', sisha_da_la: 'EXCLUDED', sisha_hoa_tinh: 'EXCLUDED', sisha_linh_tinh: 'EXCLUDED',
    sisha_opposite_only: 'UNRESOLVED', sisha_trine_only: 'UNRESOLVED', khong_kiep_not_member: 'APPLIES', unresolved_support: 'UNRESOLVED', ta_huu_only: 'APPLIES',
    ta_huu_khong_kiep: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', listed_cohost_thai_am: 'DOES_NOT_APPLY', listed_cohost_cu_mon: 'DOES_NOT_APPLY', listed_cohost_thien_luong: 'DOES_NOT_APPLY' };
const REQUIRED = Object.keys(ACTIVE).filter(r => r !== 'ta_huu_khong_kiep');
if (built) {
    if (readFileSync(here('phu-the-units-d2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('phu-the-units-d2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const wi = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    for (const u of built.units) {
        if (u.palace !== 'phu_the' || u.kinRole !== 'SPOUSE_KIN' || u.kind !== 'SOLO_OPENING' || u.cohostStarId !== null) problems.push(`${u.unitId}: scope`);
        if (u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: must be READY_PENDING_DECISION`);
        if (JSON.stringify(u.blockers) !== JSON.stringify(['MDC-P2SETS/1#P2-SISHA'])) problems.push(`${u.unitId}: blockers`);
        if (JSON.stringify(closed(u.blockers)) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: blockers not closed`);
        try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: backend pending keys differ`); } catch (e) { problems.push(`${u.unitId}: backend rejects blockers ${e.message}`); }
        const cond = JSON.stringify(u.condition);
        if (!cond.includes('"host_stars"') || !cond.includes('"exact"')) problems.push(`${u.unitId}: solo gate`);
        const tail = u.exclusion.items[0];
        if (JSON.stringify(tail.items[0].items.map(n => [n.op, n.starId])) !== JSON.stringify(SISHA.map(s => ['star_present', s]))) problems.push(`${u.unitId}: SISHA host arm`);
        const zone = tail.items[1];
        if (zone?.op !== 'and' || JSON.stringify(zone.items[0].items.map(n => [n.op, n.starIds])) !== JSON.stringify(SISHA.map(s => ['tam_phuong_tu_chinh', [s]])) || zone.items[1].op !== 'unresolved') problems.push(`${u.unitId}: SISHA zone arm`);
        if (/dia_khong|dia_kiep/.test(JSON.stringify(tail))) problems.push(`${u.unitId}: Không / Kiếp are not 四殺 members`);
        for (const s of ['van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat']) if (!JSON.stringify(u.exclusion.items[1]).includes(`"${s}"`)) problems.push(`${u.unitId}: CO-1 lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([592, 593, 594, 595, 596, 597])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const role of REQUIRED) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) if (ACTIVE[w.role] !== w.expected) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        for (const c of wi.cases.filter(c => c.unitId === u.unitId)) if (c.registeredTodayExpected !== 'UNRESOLVED') problems.push(`${u.unitId}: ${c.role} registered today must be UNRESOLVED`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phu-the-units-d2: OK');
