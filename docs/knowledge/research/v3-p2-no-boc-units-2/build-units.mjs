// Builds no-boc-units-2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (lib.mjs buildPacket).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-no-boc-units/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('no-boc-units-2.json');
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return buildPacket({ root: ROOT, schema: 'b3.p2-no-boc-units/1',
        about: 'Nô Bộc (奴仆宮) batch 2: the Thất Sát solo entry opening of Juan 2 (J2:725) with its six-malefic end tail and the CO-1 supporting-star arms (J2:728-731). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('NO_BOC_2_UNITS_STALE'); process.exit(1); }
    console.log(`no-boc-units-2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
