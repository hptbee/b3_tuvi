#!/usr/bin/env node
// Research CI validator for the Tài Bạch batch-1 packet: exact regeneration from units.src.mjs + witness-inputs.json and the
// pinned J2 text, packet scope (tai_bach, READY, RESEARCH_ONLY, no release authority) and witness role coverage.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    if (readFileSync(here('tai-bach-units.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(built, null, 2) + '\n') problems.push('tai-bach-units.json is stale');
    if (built.scope !== 'RESEARCH_ONLY' || built.releaseAuthority !== 'NONE' || built.method !== 'NONE') problems.push('packet must be RESEARCH_ONLY with no release authority');
    for (const u of built.units) {
        if (u.palace !== 'tai_bach' || u.encodeStatus !== 'READY' || u.blockers.length) problems.push(`${u.unitId}: scope or status`);
        for (const role of ['positive', 'negative_wrong_cohost', 'negative_solo_host']) if (!u.witnesses.some(w => w.role === role)) problems.push(`${u.unitId}: missing ${role} witness`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-tai-bach-units: OK');
