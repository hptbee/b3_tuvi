#!/usr/bin/env node
// Research CI validator for the decision-gated Tử Tức packet (cell tu_tuc:thien_tuong): exact regeneration from units.src.mjs +
// witness-inputs.json and the pinned J2 text, packet scope (tu_tuc, READY_PENDING_DECISION, RESEARCH_ONLY, no release authority), the exact
// sorted MDC-P2SETS/1 blockers with requires-closure, the decided operands encoded explicitly, witness role coverage and both the
// repository-today and encoded-tree outcomes, and the CO-1 supporting-star arms J2:623-630.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, closeBlockers } from './build-units.mjs';
import { UNITS, SISHA, SHA_OPEN } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const KEYS = ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-SISHA', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-RECIPROCAL', 'MDC-D3/1#L-10'];
const EXPECTED_BLOCKERS = ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA'];
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tu-tuc-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tu-tuc-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    const wi = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    for (const u of built.units) {
        const src = UNITS.find(x => x.id === u.unitId);
        if (u.palace !== 'tu_tuc' || u.encodeStatus !== 'READY_PENDING_DECISION') problems.push(`${u.unitId}: scope or status`);
        if (JSON.stringify(u.blockers) !== JSON.stringify(EXPECTED_BLOCKERS) || JSON.stringify(closeBlockers(u.blockers)) !== JSON.stringify(u.blockers) || u.blockers.some(k => !KEYS.includes(k))) problems.push(`${u.unitId}: blockers`);
        const ex = JSON.stringify(u.exclusion);
        for (const s of [...SISHA, ...SHA_OPEN, 'ta_phu', 'loc_ton']) if (!ex.includes(`"${s}"`)) problems.push(`${u.unitId}: exclusion lacks ${s}`);
        if (JSON.stringify(u.exclusion.items[2]).split('"opposite"').length !== 7) problems.push(`${u.unitId}: end tail must keep every opposite-only malefic (KIAN, J2:601 named zone)`);
        if (JSON.stringify(u.exclusion.items[0]).split('"opposite"').length !== 5) problems.push(`${u.unitId}: 四殺 presence scope`);
        if (JSON.stringify(u.exclusionArms.at(-1).lines.map(l => l.line)) !== JSON.stringify([623, 624, 625, 626, 627, 628, 629, 630])) problems.push(`${u.unitId}: CO-1 arm lines`);
        if (!u.conventions.some(c => c.id === 'SCOPE-1' && c.path === '$')) problems.push(`${u.unitId}: solo gate`);
        if (!u.alternatives.every(a => u.conventions.some(c => c.id === a.convention && c.path === a.path))) problems.push(`${u.unitId}: alternative binding`);
        for (const [role, [, expected, encoded]] of Object.entries(src.roles)) {
            const w = u.witnesses.find(x => x.role === role), c = wi.cases.find(x => x.id === `${u.unitId}#${role}`);
            if (!w) problems.push(`${u.unitId}: missing ${role} witness`); else if (w.expected !== encoded) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
            if (c?.registeredToday !== expected) problems.push(`${u.unitId}: ${role} registeredToday ${c?.registeredToday}`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tu-tuc-units-d2: OK');
