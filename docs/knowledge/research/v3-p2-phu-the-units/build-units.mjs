// Builds phu-the-units.json from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('phu-the-units.json');
const KIN = Object.fromEntries(UNITS.map(u => [u.id, u.kinRole]));
export function build() {
    const packet = buildRaw();
    // kinRole (SPOUSE_KIN, as the released P2:pha_quan:phu_the:* specs) is read by the P2 compiler; the shared lib does not emit it.
    packet.units = packet.units.map(u => { const { unitId, source, coverage, starId, palace, supporting, kind, locator, clause, gloss, valence, domains, ...rest } = u;
        return { unitId, source, coverage, starId, palace, supporting, kind, locator, clause, gloss, valence, domains, kinRole: KIN[unitId], ...rest }; });
    return packet;
}
function buildRaw() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    return buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Phu Thê (夫妻宮) batch 1: four pair clauses, one per newly covered star (J2:583 Liêm Trinh + Thất Sát, J2:590 Thất Sát + Liêm Trinh, J2:578 Thiên Cơ + Thiên Lương, J2:589 Thiên Lương + Thiên Cơ) with the own / co-host six-malefic end tails and the CO-1 supporting-star arms of J2:592-597 (release precondition H4). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('PHU_THE_UNITS_STALE'); process.exit(1); }
    console.log(`phu-the-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
