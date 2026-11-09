#!/usr/bin/env node
// Research CI validator for the phu-mau batch-2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned J2
// text, packet scope (phu_mau, READY, RESEARCH_ONLY, no release authority), solo gate, exclusion contents, witness role expectations,
// and alternative binding. The section clause is a presentation notice (OD-H5-SCOPE-01), never a predicate.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('phu-mau-units-2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('phu-mau-units-2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', supporting_arm: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY' };
    for (const u of built.units) {
        if (u.palace !== 'phu_mau' || u.encodeStatus !== 'READY' || u.blockers.length || u.kind !== 'SOLO_OPENING' || u.valence !== 'UNFAVOURABLE') problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['van_xuong', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        const tail = u.unitId !== 'P2:pha_quan:phu_mau:1';
        if (tail) for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        for (const role of ['positive', 'supporting_arm', 'wrong_host', 'wrong_cohost', ...(tail ? ['excluded_malefic', 'opposite_only_malefic'] : [])]) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phu-mau-units-2: OK');
