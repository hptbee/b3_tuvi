#!/usr/bin/env node
// Research CI validator for the Nô Bộc batch-2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (no_boc, READY, RESEARCH_ONLY, no release authority), witness role coverage, and the release precondition
// that every unit carries the CO-1 supporting-star arms (J2:728-731) beside its own six-malefic exclusion.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('no-boc-units-2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('no-boc-units-2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'no_boc' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton', 'van_khuc', 'ta_phu', 'huu_bat']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        for (const role of ['positive', 'excluded_malefic', 'opposite_only_malefic', 'wrong_host', 'wrong_cohost', ...(u.unitId === '__none__' ? [] : ['supporting_arm'])]) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const role of ['open_cohost_tu_vi']) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        const expect = { open_cohost_tu_vi: 'UNRESOLVED', positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', supporting_arm: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', wrong_cohost: 'DOES_NOT_APPLY' };
        for (const w of u.witnesses) if (expect[w.role] && w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-no-boc-units-2: OK');
