#!/usr/bin/env node
// Research CI validator for the Phu Thê batch-1 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (phu_the, READY, RESEARCH_ONLY, no release authority), kinRole, witness role coverage, and release
// precondition H4: every unit carries the CO-1 supporting-star arms of J2:592-597 (Văn Xương / Văn Khúc / Lộc Tồn / Kình Dương /
// Đà La / Hỏa Tinh / Linh Tinh; Tả Phù / Hữu Bật for the adverse units), beside any own or co-host six-malefic end tail.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('phu-the-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('phu-the-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'phu_the' || u.encodeStatus !== 'READY' || u.blockers.length || u.kinRole !== 'SPOUSE_KIN') problems.push(`${u.unitId}: scope or status`);
        const adverse = u.valence === 'UNFAVOURABLE', tail = u.exclusionArms.length === 2, ex = JSON.stringify(u.exclusion);
        const stars = ['van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...(adverse ? ['ta_phu', 'huu_bat'] : ['dia_khong', 'dia_kiep'])];
        for (const s of stars) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (adverse === tail) problems.push(`${u.unitId}: adverse units carry no tail, favourable / neutral units carry the six`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([592, 593, 594, 595, 596, 597])) problems.push(`${u.unitId}: CO-1 arm lines`);
        const roles = ['positive', 'unresolved_support', 'wrong_host', 'wrong_cohost', 'solo_host', ...(tail ? ['excluded_malefic', 'opposite_only_malefic', 'ta_huu_only'] : ['unresolved_grade', 'khong_kiep_only'])];
        for (const role of roles) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', unresolved_support: 'UNRESOLVED', unresolved_grade: 'UNRESOLVED',
            ta_huu_only: 'APPLIES', khong_kiep_only: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY', solo_host: 'DOES_NOT_APPLY' };
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phu-the-units: OK');
