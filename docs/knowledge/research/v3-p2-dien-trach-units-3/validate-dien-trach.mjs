#!/usr/bin/env node
// Research CI validator for the Điền Trạch batch-3 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (dien_trach, READY, RESEARCH_ONLY, no release authority), witness role coverage, and release precondition H4:
// every unit carries the CO-1 supporting-star arms of J2:780-787 (Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn / Kình Dương / Đà La /
// Hỏa Tinh / Linh Tinh) beside any own or co-host six-malefic end tail.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('dien-trach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('dien-trach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'dien_trach' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'ta_phu', 'van_khuc', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        const arms = u.exclusionArms.at(-1).lines.map(l => l.line);
        if (JSON.stringify(arms) !== JSON.stringify([780, 781, 782, 783, 784, 785, 786, 787])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const role of ['positive', 'excluded_da_linh', 'wrong_host', 'wrong_cohost', 'solo_host']) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        const tail = u.exclusionArms.length === 2;
        for (const role of tail ? ['excluded_malefic', 'opposite_only_malefic'] : ['unresolved_kinh_hoa', 'excluded_support_malefic', 'opposite_support_malefic']) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', excluded_da_linh: 'EXCLUDED', unresolved_kinh_hoa: 'UNRESOLVED',
            excluded_support_malefic: 'EXCLUDED', opposite_support_malefic: 'APPLIES_UNDER_CONVENTION', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY', solo_host: 'DOES_NOT_APPLY' };
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-dien-trach-units-3: OK');
