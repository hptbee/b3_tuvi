#!/usr/bin/env node
// Research CI validator for the Phu Thê d2 r2 successor packet (phu-the-units-d2-r2.json): exact regeneration by build-units.mjs,
// scope (RESEARCH_ONLY, no release authority), and the single unit is the same-ID successor of its frozen d2 base unit: same id / star /
// palace / clause / valence / encode status / blockers, supersedes = the base unit digest, its own digest = the registered successor digest.
// Validation only: it adds, changes, reviews or releases nothing.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, BASE_PACKET, BASE_UNIT_DIGEST, SUCCESSOR_UNIT_DIGEST } from './build-units.mjs';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const problems = [];
let packet;
try { packet = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (packet) {
    if (readFileSync(here('phu-the-units-d2-r2.json'), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push('phu-the-units-d2-r2.json is stale');
    if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE') problems.push('scope');
    const base = JSON.parse(readFileSync(ROOT + BASE_PACKET, 'utf8'));
    if (!Array.isArray(packet.units) || packet.units.length !== 1) problems.push('exactly one successor unit');
    for (const u of packet.units ?? []) {
        const b = base.units.find(x => x.unitId === u.unitId);
        if (!b) { problems.push(`${u.unitId}: base`); continue; }
        if (reviewedDigest(b) !== BASE_UNIT_DIGEST || u.supersedes?.unitDigest !== BASE_UNIT_DIGEST) problems.push(`${u.unitId}: supersedes`);
        if (reviewedDigest(u) !== SUCCESSOR_UNIT_DIGEST) problems.push(`${u.unitId}: successor digest`);
        for (const k of ['starId', 'palace', 'clause', 'valence', 'encodeStatus', 'blockers']) if (JSON.stringify(u[k]) !== JSON.stringify(b[k])) problems.push(`${u.unitId}: ${k} changed`);
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-phu-the-units-d2-r2: OK');
