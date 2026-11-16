#!/usr/bin/env node
// Research validator for the batch-BR1 r3 successor packet. It checks recorded data only; it does not cast charts.
//  - Exact regeneration, and RESEARCH_ONLY with no release authority.
//  - Identity with the r2 unit (../v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json): every field is identical except
//    the negated grade arm $.items[3] of the exclusion (and the same arm restated in each alternative), the node / convention records
//    of that arm, the appended r3 note and `supersedes`. The r3 arm is exactly not(or([M], [V])).
//  - supersedes.unitDigest equals the digest palace-registry-pins.v1.json (family huynhdebr1r2) pins for the r2 unit.
//  - Witnesses: casts and facts identical to r2; recorded results equal equivalence.json, which must show r3 === r2 on every witness
//    and an exact negation on all twelve W2 seats.
//   node docs/knowledge/research/v3-p2-batch-br1-units-r3/validate-batch-br1-r3.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './build-units.mjs';
import { UNIT_ID, R2_PACKET, BASE_FAMILY, R3_NOTE } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const problems = [];
const ARM = { op: 'not', item: { op: 'or', items: ['M', 'V'].map(g => ({ op: 'brightness', target: 'huynh_de', star: 'thien_co', grades: [g] })) } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let built;
try { built = build(); } catch (e) { problems.push(`build failed: ${e.message}`); }
if (built) {
    const r2 = json(R2_PACKET).units.find(u => u.unitId === UNIT_ID), EQ = json('docs/knowledge/research/v3-p2-batch-br1-units-r3/equivalence.json');
    const fam = json('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json').families.find(f => f.id === BASE_FAMILY);
    for (const [file, packet] of Object.entries(built)) {
        if (readFileSync(here(file), 'utf8').replaceAll('\r\n', '\n') !== JSON.stringify(packet, null, 2) + '\n') problems.push(`${file} is stale`);
        if (packet.scope !== 'RESEARCH_ONLY' || packet.releaseAuthority !== 'NONE' || packet.method !== 'NONE') problems.push(`${file}: must be RESEARCH_ONLY with no release authority`);
        if (packet.units.length !== 1 || packet.units[0].unitId !== UNIT_ID) { problems.push(`${file}: unit scope`); continue; }
        const u = packet.units[0];
        const CHANGED = ['exclusion', 'alternatives', 'nodes', 'conventions', 'notes', 'witnesses', 'supersedes'];
        for (const k of new Set([...Object.keys(r2), ...Object.keys(u)])) if (!CHANGED.includes(k) && !same(u[k], r2[k])) problems.push(`${UNIT_ID}: ${k} differs from r2`);
        if (u.exclusion.op !== 'or' || u.exclusion.items.length !== 4 || !same(u.exclusion.items.slice(0, 3), r2.exclusion.items.slice(0, 3))) problems.push('exclusion arms 0..2 must equal r2');
        if (!same(u.exclusion.items[3], ARM)) problems.push('negated grade arm must be not(or([M], [V]))');
        if (u.alternatives.length !== r2.alternatives.length) problems.push('alternatives count');
        u.alternatives.forEach((a, i) => {
            const b = r2.alternatives[i];
            if (!a.exclusion) { if (!same(a, b)) problems.push(`alternative ${i} differs from r2`); return; }
            if (!same({ ...a, exclusion: undefined }, { ...b, exclusion: undefined }) || !same(a.exclusion.items.slice(0, -1), b.exclusion.items.slice(0, -1)) || !same(a.exclusion.items.at(-1), ARM)) problems.push(`alternative ${i}: only the negated arm may change`);
        });
        const outside = n => !n.path.startsWith('$.items[3]') || n.side !== 'exclusion';
        if (!same(u.nodes.filter(outside), r2.nodes.filter(outside)) || !same(u.conventions.filter(outside), r2.conventions.filter(outside))) problems.push('nodes / conventions outside the negated arm must equal r2');
        if (u.notes !== r2.notes + R3_NOTE) problems.push('notes must be the r2 notes plus the r3 note');
        if (!fam || u.supersedes?.unitDigest !== fam.units[UNIT_ID]) problems.push('supersedes.unitDigest must equal the registered r2 unit digest');
        for (const w of u.witnesses) {
            const b = r2.witnesses.find(x => x.role === w.role), e = EQ.rows.find(x => x.id === `${UNIT_ID}#${w.role}`);
            if (!b || !same(b.cast, w.cast) || !same(b.facts, w.facts)) problems.push(`${w.role}: cast differs from r2`);
            if (!e || !e.equivalent || e.simulated.r3 !== e.simulated.r2 || w.expected !== e.simulated.r3 || w.expected !== b?.expected) problems.push(`${w.role}: result`);
            if (w.registeredToday !== 'UNRESOLVED') problems.push(`${w.role}: registeredToday must stay UNRESOLVED`);
        }
        if (u.witnesses.length !== r2.witnesses.length) problems.push('witness count');
    }
    if (EQ.counts.notEquivalent !== 0 || EQ.counts.seatsNotExact !== 0 || EQ.counts.seats !== 12) problems.push('equivalence table');
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log('v3-p2-batch-br1-units-r3: OK');
