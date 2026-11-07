// Builds tai-bach-units-4.json from units.src.mjs, witness-inputs.json and the pinned J2 text (v3-p2-tai-bach-units-2/lib.mjs buildPacket).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-tai-bach-units-2/lib.mjs';
import { UNITS, NOT_AUTHORED } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tai-bach-units-4.json');
export function build() {
    const inputs = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    return buildPacket({ root: ROOT, schema: 'b3.p2-tai-bach-units/2',
        about: 'Tài Bạch (財帛宮) batch 4: the Cự Môn pairs read from both entries (J2:636 Thiên Cơ + Cự Môn, J2:647 Cự Môn + Thiên Cơ / Thiên Đồng, J2:640 Thiên Đồng + Cự Môn), six-malefic exclusion and the CO-1 supporting-star arms. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. Earlier packets are unchanged.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAI_BACH_UNITS_STALE'); process.exit(1); }
    console.log(`tai-bach-units-4.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
