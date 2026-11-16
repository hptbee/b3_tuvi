// Compile / prepare dry-run of the wave-H packets (research tooling; grants nothing, writes nothing).
// Compile: compileP2Placement on every unit. It reports wave 5 only when the coordinator's registration patch (PROPOSED_PATCHES.md:
// registerPalaceUnits.mjs families + regenerated palace-registry-pins.v1.json) is applied in the working tree; without it the unit is not
// in the registry and the compiler says so. Prepare (--prepare): derivePreparedPalaceCohort on each wave-h-br-<palace> cohort, which also
// needs the PREPARED_PALACE_SOURCES entries of PROPOSED_PATCHES.md in v3Inputs.js. The author applies the patch temporarily, runs this, and
// restores those shared files with git checkout -- before committing.
//   node docs/knowledge/research/v3-p2-wave-h-br-units/tools/dry-run.mjs [--prepare]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileP2Placement } from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { PALACES } from '../units.src.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const readRaw = p => { try { return readFileSync(ROOT + p, 'utf8'); } catch { return null; } };
const lf = p => readRaw(p).replaceAll('\r\n', '\n');
const descriptor = JSON.parse(lf('docs/knowledge/research/contextual-stars-v2/SPECS.json')).sources.J2;
const context = { source: descriptor, sourceText: lf(descriptor.path), p1Conventions: JSON.parse(lf('docs/knowledge/research/v3-domain-rulings-p1/conventions.json')),
    p2Conventions: JSON.parse(lf('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')) };
let failed = 0;
for (const [palace, cfg] of Object.entries(PALACES)) {
    const packet = JSON.parse(lf(`docs/knowledge/research/v3-p2-wave-h-br-units/${cfg.file}`));
    for (const u of packet.units) {
        const r = compileP2Placement({ ...context, raw: u });
        console.log(`compile ${u.unitId}: ${r.valid ? `valid, wave ${r.wave}, pendingDecisions ${JSON.stringify(r.pendingDecisions)}` : `INVALID ${JSON.stringify(r.errors)}`}`);
        if (!r.valid) failed++;
    }
    if (process.argv.includes('--prepare')) {
        const { derivePreparedPalaceCohort } = await import('../../../../../backend/src/knowledge/v3Release/v3Inputs.js');
        const id = `wave-h-br-${palace.replace('_', '-')}`;
        try {
            const out = derivePreparedPalaceCohort(readRaw, id);
            for (const rec of out.records ?? out) console.log(`prepare ${id} ${rec.definition.unitId}: ok, contentDigest ${rec.contentDigest}`);
        } catch (e) { console.log(`prepare ${id}: FAILED ${e.message}`); failed++; }
    }
}
if (failed) process.exit(1);
