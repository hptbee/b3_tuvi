#!/usr/bin/env node
// Research CI validator for the Tài Bạch d2 packet: exact regeneration, scope (tai_bach, RESEARCH_ONLY, no release authority), the
// decision gate (READY_PENDING_DECISION, blockers = sorted, closed, P2-reachable decision keys), the decided members encoded explicitly
// (耗 = dai_hao | tieu_hao; 忌 = hoa_ky; 羊陀火鈴空劫), release precondition H4 (CO-1 arms J2:653-656), witness roles and outcomes.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closure } from './build-units.mjs';
import { UNITS } from './units.src.mjs';
import { P2_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tai-bach-units-d2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tai-bach-units-d2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const src = UNITS.find(x => x.id === u.unitId);
        if (u.palace !== 'tai_bach' || u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: scope or status`);
        if (JSON.stringify(u.blockers) !== JSON.stringify(closure(u.blockers)) || !u.blockers.every(k => P2_REACHABLE_DECISION_KEYS.includes(k))) problems.push(`${u.unitId}: blockers`);
        try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: pending decisions`); } catch (e) { problems.push(`${u.unitId}: ${e.message}`); }
        const tail = JSON.stringify(u.exclusion.items[0]);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'dai_hao', 'tieu_hao', 'hoa_ky']) if (!tail.includes(`"${s}"`)) problems.push(`${u.unitId}: tail lacks ${s}`);
        const co = JSON.stringify(u.exclusion.items[1]);
        for (const s of ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton']) if (!co.includes(`"${s}"`)) problems.push(`${u.unitId}: CO-1 arms lack ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([653, 654, 655, 656])) problems.push(`${u.unitId}: CO-1 arm lines`);
        if (JSON.stringify(u.decisionDisclosures.map(x => x.decision).sort()) !== JSON.stringify(u.blockers)) problems.push(`${u.unitId}: one disclosure per decision key`);
        if (u.decisionDisclosures.find(x => x.decision.endsWith('P2-HAO'))?.alternative?.id !== 'HAO-B') problems.push(`${u.unitId}: HAO-B alternative`);
        for (const [role, [, expected]] of Object.entries(src.roles)) {
            const w = u.witnesses.find(x => x.role === role);
            if (!w) problems.push(`${u.unitId}: missing ${role} witness`); else if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
        }
        if (u.kind === 'SOLO_OPENING' && !u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$')) problems.push(`${u.unitId}: solo gate`);
        if (!u.alternatives.every(a => u.conventions.filter(c => c.id === a.convention && c.path === a.path && c.side === (a.condition ? 'condition' : 'exclusion')).length === 1)) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tai-bach-units-d2: OK');
