#!/usr/bin/env node
// Research CI validator for the Huynh Đệ batch-2 packet (Thất Sát, J2:566): exact regeneration from units.src.mjs + witness-inputs.json
// and the pinned J2 text, packet scope (huynh_de, READY, RESEARCH_ONLY, no release authority), witness role coverage, the branch scope
// Tý / Ngọ / Dần / Thân and release precondition H4 (CO-1 arms of the own tail and J2:568-574).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('huynh-de-units-2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('huynh-de-units-2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const expect = { positive: 'APPLIES', uncited_malefic: 'APPLIES', unresolved_support: 'UNRESOLVED', unresolved_graded: 'UNRESOLVED', other_branch: 'EXCLUDED', paired_seat: 'DOES_NOT_APPLY', wrong_host: 'DOES_NOT_APPLY' };
    for (const u of built.units) {
        if (u.palace !== 'huynh_de' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        if (JSON.stringify(u.exclusion.items[0].branchIds) !== '[2,4,5,6,8,10,11,12]' || u.condition.op !== 'host_stars') problems.push(`${u.unitId}: branch scope`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'kinh_duong', 'hoa_tinh', 'linh_tinh']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([566, 568, 569, 570, 571, 572, 573, 574])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const role of Object.keys(expect)) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        for (const w of u.witnesses) if (w.expected !== expect[w.role]) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-huynh-de-units-2: OK');
