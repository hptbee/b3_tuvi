// Builds tat-ach-units.json (batch 1) from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tat-ach-units.json');
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Tật Ách (疾厄宮) batch 1: five solo entry openings of Juan 2 (J2:665 Tử Vi, 671 Thiên Phủ, 675 Thiên Tướng, 676 Thất Sát, 677 Phá Quân): own-tail malefic exclusions for the two favourable openings, every malefic and supporting star UNRESOLVED for the three openings with no exclusion-type tail, and the CO-1 supporting-star arms of J2:678-685. J2:664 is a reading order (R-P2-3), not a condition. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release; never a medical prediction.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAT_ACH_UNITS_STALE'); process.exit(1); }
    console.log(`tat-ach-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
