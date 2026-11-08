#!/usr/bin/env node
// Research CI validator for the Huynh Đệ batch-1 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (huynh_de, READY, RESEARCH_ONLY, no release authority), witness role coverage, and release precondition H4:
// every unit carries its own six-malefic end tail (EX-1) and the CO-1 supporting-star arms of J2:568-572.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('huynh-de-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('huynh-de-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', unresolved_support: 'UNRESOLVED', listed_cohost: 'DOES_NOT_APPLY', open_cohost: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY' };
    for (const u of built.units) {
        if (u.palace !== 'huynh_de' || u.encodeStatus !== 'READY' || u.blockers.length || u.kind !== 'SOLO_OPENING') problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([568, 569, 570, 571, 572])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) if (w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-huynh-de-units: OK');
