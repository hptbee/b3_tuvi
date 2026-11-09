#!/usr/bin/env node
// Research CI validator for the Phúc Đức decision-gated d2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the
// pinned J2 text; packet scope (phuc_duc, READY_PENDING_DECISION, RESEARCH_ONLY, no release authority); exact sorted decision blockers
// accepted by p2Encoding.palacePendingDecisions (requires-closure listed); the decided operands encoded explicitly (耗 = 大耗|小耗, 忌 =
// 化忌, 吉星 = the P2-JI members with 祿存 UNRESOLVED); the whole entry tail kept; the CO-1 arms J2:806-814 (H4); witness role coverage,
// with intrinsic (decided-semantics) expectations and every registered-path-today value UNRESOLVED.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { HAO, JI } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
const BLOCKERS = {
    'P2:thai_duong:phuc_duc:1': ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO'],
    'P2:thai_duong:phuc_duc:2': ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-KIAN'],
    'P2:thien_phu:phuc_duc:1': ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO'],
};
const ROLES = {
    SOLO_OPENING: { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', hao_dai_hao: 'EXCLUDED', hao_tieu_hao: 'EXCLUDED', ji_hoa_ky: 'EXCLUDED', opposite_only: 'APPLIES_UNDER_CONVENTION', listed_cohost: 'DOES_NOT_APPLY', wrong_host: 'DOES_NOT_APPLY' },
    CONDITIONAL_CLAUSE: { positive: 'APPLIES', male: 'DOES_NOT_APPLY', ji_zone_only: 'UNRESOLVED', ji_wider_loc_ton: 'UNRESOLVED', no_ji: 'DOES_NOT_APPLY', excluded_hao: 'EXCLUDED', excluded_malefic: 'EXCLUDED', ji_hoa_ky: 'EXCLUDED', wrong_host: 'DOES_NOT_APPLY' },
};
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('phuc-duc-units-d2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('phuc-duc-units-d2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    if (JSON.stringify(built.units.map(u => u.unitId)) !== JSON.stringify(Object.keys(BLOCKERS))) problems.push('unit set');
    for (const u of built.units) {
        if (u.palace !== 'phuc_duc' || u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: scope or status`);
        if (JSON.stringify(u.blockers) !== JSON.stringify(BLOCKERS[u.unitId])) problems.push(`${u.unitId}: blockers ${u.blockers}`);
        try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(BLOCKERS[u.unitId])) problems.push(`${u.unitId}: pending decisions`); } catch (e) { problems.push(`${u.unitId}: palacePendingDecisions ${e.message}`); }
        const tail = u.exclusion.items[0], ex = JSON.stringify(u.exclusion);
        if (JSON.stringify(tail.items[2]) !== JSON.stringify({ op: 'or', items: HAO.map(s => ({ op: 'star_present', target: 'phuc_duc', starId: s })) })) problems.push(`${u.unitId}: 耗 operand`);
        if (JSON.stringify(tail.items[1]) !== JSON.stringify({ op: 'star_present', target: 'phuc_duc', starId: 'hoa_ky' })) problems.push(`${u.unitId}: 忌 operand`);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'ta_phu', 'huu_bat', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (ex.includes('"pha_quan"')) problems.push(`${u.unitId}: 破軍 is never 耗`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([806, 807, 808, 809, 811, 812, 813, 814])) problems.push(`${u.unitId}: CO-1 arm lines`);
        if (!u.decisionAlternatives?.some(a => a.alternative.startsWith('HAO-B'))) problems.push(`${u.unitId}: HAO-B disclosure`);
        if (!u.notes.includes('HAO-B') || !u.notes.includes('陀羅')) problems.push(`${u.unitId}: disclosures in notes`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
        if (u.kind === 'CONDITIONAL_CLAUSE') {
            const c = JSON.stringify(u.condition);
            if (!c.includes('"native_sex","sex":"female"')) problems.push(`${u.unitId}: 女人 gate`);
            for (const s of JI) if (!c.includes(`"${s}"`)) problems.push(`${u.unitId}: JI member ${s}`);
            if (c.includes('"thai_duong","thai_duong"') || JSON.stringify(u.condition.items[2]).includes('"thai_duong"')) problems.push(`${u.unitId}: host counted as 吉`);
            if (!JSON.stringify(u.condition.items[2].items[2]).includes('"unresolved"')) problems.push(`${u.unitId}: 祿存 wider arm must be UNRESOLVED`);
        }
        const roles = ROLES[u.kind];
        for (const [role, lifted] of Object.entries(roles)) {
            const w = u.witnesses.find(x => x.role === role);
            if (!w) { problems.push(`${u.unitId}: missing ${role} witness`); continue; }
            if (w.registeredPathToday !== 'UNRESOLVED') problems.push(`${u.unitId}: ${role} registered path today must be UNRESOLVED, got ${w.registeredPathToday}`);
            if (w.expected !== lifted) problems.push(`${u.unitId}: ${role} intrinsic ${w.expected}, want ${lifted}`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phuc-duc-units-d2: OK');
