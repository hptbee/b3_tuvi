// Builds tu-tuc-units.json (decision-gated cell tu_tuc:thien_tuong) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket). lib.mjs writes encodeStatus READY and blockers []; this packet post-processes each unit to
// READY_PENDING_DECISION with the exact sorted MDC-P2SETS/1 decision keys it needs (contract MDC-P2SETS/1, p2Encoding.palacePendingDecisions).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE, DECISION_BLOCKERS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tu-tuc-units.json');
// Requires-closure (MDC-P2SETS/1): P2-JI needs P2-KIAN, P2-SHA needs P2-SISHA.
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export function closeBlockers(keys) {
    const out = new Set(keys);
    for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r);
    return [...out].sort();
}
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Tử Tức (子女宮) decision-gated cell tu_tuc:thien_tuong: the Thiên Tướng solo opening J2:618 天相無羊陀火鈴同有二子成器 with its 有殺 limb (P2-SHA/P2-SISHA), the entry end tail 見羊陀火鈴空劫必克 J2:619 (P2-KIAN; J2:601 對宮 named zone) and the CO-1 supporting-star arms J2:623-630; J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604) are presentation notices. READY_PENDING_DECISION on MDC-P2SETS/1 (not active). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) { u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(DECISION_BLOCKERS); }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TU_TUC_D2_UNITS_STALE'); process.exit(1); }
    console.log(`tu-tuc-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
