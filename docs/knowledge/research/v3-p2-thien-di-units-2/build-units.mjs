// Builds thien-di-units-2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (lib.mjs buildPacket).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from './lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('thien-di-units-2.json');
export function build() {
    const inputs = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    return buildPacket({ root: ROOT, schema: 'b3.p2-thien-di-units-2/1',
        about: 'Thiên Di (遷移宮) batch 2: four solo entry openings of Juan 2 (J2:689 Thiên Cơ, 697 Cự Môn, 698 Thiên Tướng, 699 Thiên Lương): four-malefic own-tail exclusions (J2:689, 698) or six malefics UNRESOLVED where no exclusion-type tail exists (J2:697, 699), with the CO-1 supporting-star arms (J2:702, 705, 706). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('THIEN_DI_UNITS_2_STALE'); process.exit(1); }
    console.log(`thien-di-units-2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
