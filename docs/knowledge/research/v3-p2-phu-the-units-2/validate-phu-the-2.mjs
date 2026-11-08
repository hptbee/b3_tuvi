#!/usr/bin/env node
// Research CI validator for the Phu Thê batch-2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (phu_the, READY, RESEARCH_ONLY, no release authority), kinRole, the SCOPE-1 solo gate, solo witness role
// coverage, and release precondition H4: every unit carries the CO-1 supporting-star arms of J2:592-597.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('phu-the-units-2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('phu-the-units-2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'phu_the' || u.encodeStatus !== 'READY' || u.blockers.length || u.kinRole !== 'SPOUSE_KIN' || u.kind !== 'SOLO_OPENING' || u.cohostStarId !== null) problems.push(`${u.unitId}: scope or status`);
        const cond = JSON.stringify(u.condition);
        if (!cond.includes('"host_stars"') || !cond.includes('"exact"')) problems.push(`${u.unitId}: solo gate`);
        const adverse = u.valence === 'UNFAVOURABLE', ex = JSON.stringify(u.exclusion);
        for (const s of ['van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (adverse && (u.exclusionArms.length !== 1 || !ex.includes('"ta_phu"'))) problems.push(`${u.unitId}: adverse unit carries only the CO-1 arms with Tả / Hữu`);
        if (!adverse && u.exclusionArms.length !== 2) problems.push(`${u.unitId}: favourable unit carries its malefic tail`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([592, 593, 594, 595, 596, 597])) problems.push(`${u.unitId}: CO-1 arm lines`);
        const roles = ['positive', 'unresolved_support', 'wrong_host', 'listed_cohost', ...(adverse ? ['unresolved_grade', 'khong_kiep_only'] : ['excluded_malefic', 'opposite_only_malefic'])];
        for (const role of roles) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
        const expect = { positive: 'APPLIES', excluded_malefic: 'EXCLUDED', opposite_only_malefic: 'APPLIES_UNDER_CONVENTION', unresolved_support: 'UNRESOLVED', unresolved_grade: 'UNRESOLVED',
            ta_huu_only: 'APPLIES', khong_kiep_only: 'APPLIES', ta_huu_khong_kiep: 'UNRESOLVED', wrong_host: 'DOES_NOT_APPLY', listed_cohost: 'DOES_NOT_APPLY', open_cohost: 'UNRESOLVED' };
        for (const w of u.witnesses) if (expect[w.role] !== w.expected) problems.push(`${u.unitId}: ${w.role} expected ${w.expected}`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phu-the-units-2: OK');
