#!/usr/bin/env node
// Research CI validator for the Điền Trạch batch-4 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned
// J2 text, packet scope (dien_trach, READY, RESEARCH_ONLY, no release authority), witness role coverage and expected outcomes, and
// release precondition H4: every unit carries the CO-1 supporting-star arms of J2:780-787 beside any own six-malefic tail.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('dien-trach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('dien-trach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const src = UNITS.find(x => x.id === u.unitId);
        if (u.palace !== 'dien_trach' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'ta_phu', 'van_khuc', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([780, 781, 782, 783, 784, 785, 786, 787])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const [role, [, expected]] of Object.entries(src.roles)) {
            const w = u.witnesses.find(x => x.role === role);
            if (!w) problems.push(`${u.unitId}: missing ${role} witness`); else if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
        }
        if (u.kind === 'SOLO_OPENING' && !u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$')) problems.push(`${u.unitId}: solo gate`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-dien-trach-units-4: OK');
