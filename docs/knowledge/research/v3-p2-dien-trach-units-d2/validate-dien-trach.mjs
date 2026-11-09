#!/usr/bin/env node
// Research CI validator for the Điền Trạch decision-gated batch D2: exact regeneration from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (dien_trach, RESEARCH_ONLY, no release authority), the decision gate (READY_PENDING_DECISION with the
// exact sorted blockers), the decided operands encoded explicitly, every adverse tail kept, witness role coverage and expected
// outcomes, and release precondition H4 (CO-1 supporting-star arms J2:780-787).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const EXPECT = {
    'P2:pha_quan:dien_trach:1': { blockers: ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO'], stars: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dai_hao', 'tieu_hao', 'hoa_ky'], disclose: ['HAO-B', 'Hóa Kỵ', '庚'] },
    'P2:thien_dong:dien_trach:1': { blockers: ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-KONG'], stars: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'hoa_ky'], disclose: ['KONG-B', 'Hóa Kỵ', '庚'] },
};
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('dien-trach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('dien-trach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    if (JSON.stringify(built.units.map(u => u.unitId).sort()) !== JSON.stringify(Object.keys(EXPECT).sort())) problems.push('unit set');
    for (const u of built.units) {
        const src = UNITS.find(x => x.id === u.unitId), e = EXPECT[u.unitId];
        if (u.palace !== 'dien_trach' || u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: scope or status`);
        if (JSON.stringify(u.blockers) !== JSON.stringify(e.blockers)) problems.push(`${u.unitId}: blockers ${JSON.stringify(u.blockers)}`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of [...e.stars, 'van_xuong', 'ta_phu', 'van_khuc', 'loc_ton', 'dia_kiep']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (!u.nodes.some(n => n.side === 'exclusion' && n.op === 'star_present' && n.origin === 'SCHOOL_RULE' && n.conventions.includes('SCH.TU_HOA'))) problems.push(`${u.unitId}: 化忌 leaf not SCH.TU_HOA`);
        if (ex.includes('"pha_quan"')) problems.push(`${u.unitId}: 破軍 must never be counted as 耗`);
        const text = u.notes + JSON.stringify(u.alternatives) + JSON.stringify(u.notComputable);
        for (const d of e.disclose) if (!text.includes(d)) problems.push(`${u.unitId}: disclosure ${d}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([780, 781, 782, 783, 784, 785, 786, 787])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const [role, [, expected]] of Object.entries(src.roles)) {
            const w = u.witnesses.find(x => x.role === role);
            if (!w) problems.push(`${u.unitId}: missing ${role} witness`); else if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
        }
        if (u.witnesses.find(w => w.role === 'positive')?.expected !== 'APPLIES') problems.push(`${u.unitId}: positive witness must be intrinsic APPLIES`);
        if (u.witnesses.some(w => w.registeredToday !== 'UNRESOLVED')) problems.push(`${u.unitId}: registeredToday must be UNRESOLVED for every role (pending unit)`);
        if (!u.notComputable.every(n => /^(SCOPE-1|SCH\.|SOLO-DEF|RU\.)/.test(n))) problems.push(`${u.unitId}: notComputable must start with a registered convention id`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-dien-trach-units-d2: OK');
