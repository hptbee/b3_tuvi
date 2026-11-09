#!/usr/bin/env node
// Research CI validator for the Huynh Đệ d2 packet: exact regeneration from units.src.mjs + witness-inputs.json and the pinned J2 text,
// packet scope (huynh_de, RESEARCH_ONLY, no release authority), decision gate (READY_PENDING_DECISION, closed sorted MDC-P2SETS/1 blockers
// accepted by p2Encoding.palacePendingDecisions), the decided operands encoded explicitly, witness coverage and expected outcomes, and the
// release precondition H4 (CO-1 supporting-star arms of J2:568-572 beside the six-malefic end tail).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS } from './units.src.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
const BLOCKERS = ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA'];
if (built) {
    if (readFileSync(here('huynh-de-units-d2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('huynh-de-units-d2.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        const src = UNITS.find(x => x.id === u.unitId);
        if (u.palace !== 'huynh_de' || u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: scope or status`);
        try { if (JSON.stringify(palacePendingDecisions(u)) !== JSON.stringify(BLOCKERS)) problems.push(`${u.unitId}: blockers`); } catch (e) { problems.push(`${u.unitId}: ${e.message}`); }
        const own = JSON.stringify(u.exclusion.items[0]);
        for (const s of ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']) if (!own.includes(`"${s}"`)) problems.push(`${u.unitId}: own clause lacks ${s}`);
        if (!own.includes('"opposite"') || !own.includes('"unresolved"')) problems.push(`${u.unitId}: own clause lacks the KIAN opposite-only or SHA wider UNRESOLVED arm`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([568, 569, 570, 571, 572])) problems.push(`${u.unitId}: CO-1 arm lines`);
        for (const [role, [, expected]] of Object.entries(src.roles)) {
            const w = u.witnesses.find(x => x.role === role);
            if (!w) problems.push(`${u.unitId}: missing ${role} witness`); else if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
        }
        if (!u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$')) problems.push(`${u.unitId}: solo gate`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-huynh-de-units-d2: OK');
