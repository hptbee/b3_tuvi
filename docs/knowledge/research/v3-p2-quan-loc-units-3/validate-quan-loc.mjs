#!/usr/bin/env node
// Research CI validator for the Quan Lộc batch-3 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (quan_loc, READY, RESEARCH_ONLY, no release authority), witness role coverage, and the exclusion: both
// mid-entry tails 加羊陀火鈴平常 (J2:738 / J2:754) plus the CO-1 supporting-star arms of J2:756-763.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('quan-loc-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('quan-loc-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'quan_loc' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_khuc', 'ta_phu', 'huu_bat']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.map(a => a.lines.map(l => l.line))) !== JSON.stringify([u.locator.line === 738 ? [738, 754] : [754, 738], [756, 757, 758, 760, 761, 762, 763]])) problems.push(`${u.unitId}: arm lines`);
        const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', excluded_support_khong_kiep: 'EXCLUDED', unresolved_huu_bat: 'UNRESOLVED',
            support_without_malefic: 'APPLIES', opposite_support_malefic: 'APPLIES_UNDER_CONVENTION', khong_kiep_only: 'APPLIES', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY', solo_host: 'DOES_NOT_APPLY' };
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-quan-loc-units-3: OK');
