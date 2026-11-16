// In-memory compile / prepare dry-run of P2:cu_mon:tu_tuc:2 (research tooling; grants nothing, writes nothing, edits no shared file).
// The proposed registration (PROPOSED_PATCHES.md patches 1-2; tools/registration-patch.mjs) is applied to module source text in memory by
// tools/in-memory-registration-hooks.mjs: the palace pins gain the proposed `tutuccm2` family (computed as registerPalaceUnits.mjs does)
// and PREPARED_PALACE_SOURCES gains the proposed tu-tuc-cm2-cohort entry. Then:
//  - compileP2Placement: valid, wave 5, pendingDecisions = the four MDC-P2SETS/1 keys;
//  - derivePreparedPalaceCohort(readRaw, 'tu-tuc-cm2-cohort'): the real loader (pair anchor ALL_OF, source scope and spans, sentence map,
//    SOURCE_CLAUSE, palaceServedUnder on the AUTHORITY_V2 P2-SETS record) returns one record;
//  - loadP2Palaces and loadPublishedP2Palaces (the published dispute closure check) load with the new family.
//   node docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tools/dry-run.mjs [--json]
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { FAMILY, COHORT_ENTRY } from './registration-patch.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const B = p => pathToFileURL(resolve(ROOT, 'backend/src', p)).href;
const readRaw = p => { try { return readFileSync(ROOT + p, 'utf8'); } catch { return null; } };
const lf = p => readRaw(p).replaceAll('\r\n', '\n');
const json = p => JSON.parse(lf(p));
const sha = t => createHash('sha256').update(t).digest('hex');

export async function dryRun() {
    const { reviewedDigest } = await import(B('knowledge/semantics/interpretationV3/reviewedPacket.js'));
    const pins = json('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json');
    if (pins.families.some(f => f.id === FAMILY.id)) throw Error('CM2_ALREADY_REGISTERED');
    const packet = json(FAMILY.packetRef), source = json(pins.specsRef).sources.J2;
    pins.families.push({ id: FAMILY.id, palace: FAMILY.palace, packetRef: FAMILY.packetRef, stars: [...new Set(packet.units.map(u => u.starId))].sort(),
        packet: reviewedDigest(packet), source: reviewedDigest(source), p1Conventions: reviewedDigest(json(pins.p1Ref)), p2Conventions: reviewedDigest(json(pins.p2Ref)),
        units: Object.fromEntries(packet.units.map(u => [u.unitId, reviewedDigest(u)])) });
    pins.files[FAMILY.packetRef] = sha(lf(FAMILY.packetRef));
    globalThis.__CM2_PINS__ = pins;
    register(new URL('./in-memory-registration-hooks.mjs', import.meta.url), { data: { entry: COHORT_ENTRY() } });
    const { compileP2Placement } = await import(B('knowledge/semantics/interpretationV3/p2Encoding.js'));
    const { derivePreparedPalaceCohort } = await import(B('knowledge/v3Release/v3Inputs.js'));
    const { loadP2Palaces, loadPublishedP2Palaces } = await import(B('knowledge/semantics/interpretationV3/p2Palaces.js'));
    const descriptor = json('docs/knowledge/research/contextual-stars-v2/SPECS.json').sources.J2;
    const context = { source: descriptor, sourceText: lf(descriptor.path), p1Conventions: json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json'), p2Conventions: json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json') };
    const out = { compile: [], prepare: null, load: null, failed: 0 };
    for (const u of packet.units) {
        const r = compileP2Placement({ ...context, raw: u });
        out.compile.push({ unitId: u.unitId, valid: r.valid, wave: r.unit ? 5 : null, pendingDecisions: r.pendingDecisions ?? null, errors: r.valid ? [] : r.errors });
        if (!r.valid) out.failed++;
    }
    try {
        const { records } = derivePreparedPalaceCohort(readRaw, 'tu-tuc-cm2-cohort');
        out.prepare = records.map(r => ({ unitId: r.definition.unitId, anchors: r.definition.anchors, servedUnder: r.editorialDefinition.servedUnder, sourceIds: r.definition.lineage.sourceRefs.map(s => s.id), contentDigest: r.contentDigest }));
    } catch (e) { out.prepare = { error: e.message }; out.failed++; }
    try {
        const inv = loadP2Palaces(ROOT).inventory, pub = loadPublishedP2Palaces(ROOT).inventory ?? [];
        const row = inv.find(x => x.unitId === 'P2:cu_mon:tu_tuc:2');
        out.load = { ok: !!row, unitCount: inv.length, includesCm2: !!row, publishedUnitCount: pub.length, publishedIncludesCm2: pub.some(x => x.unitId === 'P2:cu_mon:tu_tuc:2'), row };
        if (!out.load.ok) out.failed++;
    } catch (e) { out.load = { error: e.message }; out.failed++; }
    return out;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const r = await dryRun();
    if (process.argv[2] === '--json') console.log(JSON.stringify(r, null, 1));
    else {
        for (const c of r.compile) console.log(`compile ${c.unitId}: ${c.valid ? `valid, pendingDecisions ${JSON.stringify(c.pendingDecisions)}` : `INVALID ${JSON.stringify(c.errors)}`}`);
        console.log(r.prepare?.error ? `prepare tu-tuc-cm2-cohort: FAILED ${r.prepare.error}` : r.prepare.map(p => `prepare tu-tuc-cm2-cohort ${p.unitId}: ok, anchors ${JSON.stringify(p.anchors)}, servedUnder ${JSON.stringify(p.servedUnder.decisions)}, contentDigest ${p.contentDigest}`).join('\n'));
        console.log(r.load?.error ? `loadP2Palaces: FAILED ${r.load.error}` : `loadP2Palaces: units ${r.load.unitCount}, includes P2:cu_mon:tu_tuc:2 ${r.load.includesCm2}; loadPublishedP2Palaces (dispute closure): units ${r.load.publishedUnitCount}, includes ${r.load.publishedIncludesCm2}`);
    }
    process.exit(r.failed ? 1 : 0);
}
