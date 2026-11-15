// Compile / prepare dry-run of the CLEAN successor packets (research tooling). It needs the coordinator's registration patch to be applied
// IN THE WORKING TREE ONLY (see PROPOSED_PATCHES.md: registerPalaceUnits.mjs families + palace-registry-pins.v1.json regenerated, and the
// PREPARED_PALACE_SOURCES entries in v3Inputs.js); the author applies it temporarily, runs this, and restores those files before committing.
// For every clean unit: compileP2Placement (P2 compiler, wave 5, pendingDecisions) and derivePreparedPalaceCohort (the prepared-cohort
// loader, including the solo-gate check and palaceServedUnder) on the wave-g2-br-<palace> cohort. Prints one line per unit; exits 1 on any
// failure. Grants nothing and writes nothing.
//   node docs/knowledge/research/v3-p2-wave-g2-br-successor/tools/dry-run.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileP2Placement } from '../../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { derivePreparedPalaceCohort } from '../../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { PACKETS } from '../units.src.mjs';
import { cohortIdOf } from '../../../../engineering/release-preparation/wave-g2-br-successor/build-candidates.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const readRaw = p => { try { return readFileSync(ROOT + p, 'utf8'); } catch { return null; } };
const lf = p => readRaw(p).replaceAll('\r\n', '\n');
const descriptor = JSON.parse(lf('docs/knowledge/research/contextual-stars-v2/SPECS.json')).sources.J2;
const context = { source: descriptor, sourceText: lf(descriptor.path), p1Conventions: JSON.parse(lf('docs/knowledge/research/v3-domain-rulings-p1/conventions.json')),
    p2Conventions: JSON.parse(lf('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')) };
let failed = 0;
for (const [file, cfg] of Object.entries(PACKETS).filter(([, c]) => c.clean)) {
    const packet = JSON.parse(lf(`docs/knowledge/research/v3-p2-wave-g2-br-successor/${file}`));
    for (const u of packet.units) {
        const r = compileP2Placement({ ...context, raw: u });
        console.log(`compile ${u.unitId}: ${r.valid ? `valid, wave ${r.wave}, pendingDecisions ${JSON.stringify(r.pendingDecisions)}` : `INVALID ${JSON.stringify(r.errors)}`}`);
        if (!r.valid) failed++;
    }
    try {
        const out = derivePreparedPalaceCohort(readRaw, cohortIdOf(cfg.palace));
        for (const rec of out.records ?? out) console.log(`prepare ${cohortIdOf(cfg.palace)} ${rec.definition.unitId}: ok, contentDigest ${rec.contentDigest}`);
    } catch (e) { console.log(`prepare ${cohortIdOf(cfg.palace)}: FAILED ${e.message}`); failed++; }
}
if (failed) process.exit(1);
