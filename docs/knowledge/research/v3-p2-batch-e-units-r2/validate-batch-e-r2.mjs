#!/usr/bin/env node
// Research CI validator for the batch-E r2 successor packets: exact regeneration, scope (RESEARCH_ONLY, no release authority), each unit
// the same id / star / palace / condition / encode status / blockers as its frozen base unit with supersedes = the base unit digest,
// no brightness leaf, the fix each rejection asked for, witness role coverage and expectations.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNITS, PALACES, FIX } from './units.src.mjs';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const nodes = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(nodes) : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];
const problems = [];
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    for (const [file, packet] of Object.entries(built)) {
        if (readFileSync(here(file), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE') problems.push(`${file}: scope`);
        const palace = Object.keys(PALACES).find(p => PALACES[p].file === file), base = json(PALACES[palace].base);
        for (const u of packet.units) {
            const b = base.units.find(x => x.unitId === u.unitId), src = UNITS.find(x => x.id === u.unitId);
            if (!b || !src) { problems.push(`${u.unitId}: base`); continue; }
            if (u.supersedes?.unitDigest !== reviewedDigest(b)) problems.push(`${u.unitId}: supersedes`);
            for (const k of ['starId', 'palace', 'clause', 'valence', 'encodeStatus', 'cohostStarId']) if (JSON.stringify(u[k]) !== JSON.stringify(b[k])) problems.push(`${u.unitId}: ${k} changed`);
            if (JSON.stringify(u.condition) !== JSON.stringify(b.condition) || JSON.stringify(u.blockers) !== JSON.stringify(b.blockers)) problems.push(`${u.unitId}: condition / blockers changed`);
            if (nodes([u.condition, u.exclusion, u.alternatives]).some(n => n.op === 'brightness')) problems.push(`${u.unitId}: brightness leaf`);
            const ex1 = u.alternatives.find(a => a.convention === 'EX-1');
            if (FIX[u.unitId].includes('a') && JSON.stringify(ex1.exclusion.items?.[0]) !== JSON.stringify(u.exclusion.items[0])) problems.push(`${u.unitId}: EX-1 alternative must keep the host tail`);
            if (u.unitId === 'P2:thien_dong:no_boc:2' && !JSON.stringify(u.exclusion.items[3] ?? null).includes('"branchIds":[7]')) problems.push(`${u.unitId}: Thái Âm Ngọ arm`);
            if (u.unitId === 'P2:vu_khuc:dien_trach:3' && !JSON.stringify(u.exclusion.items[3] ?? null).includes('"dai_hao"')) problems.push(`${u.unitId}: Đại Hao arm`);
            for (const [role, [, expected]] of Object.entries(src.roles)) {
                const w = u.witnesses.find(x => x.role === role);
                if (!w) problems.push(`${u.unitId}: missing ${role}`); else if (w.expected !== expected) problems.push(`${u.unitId}: ${role} expected ${w.expected}`);
            }
            if (u.witnesses.find(w => w.role === 'positive')?.expected !== 'APPLIES') problems.push(`${u.unitId}: positive`);
        }
    }
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-e-units-r2: OK');
