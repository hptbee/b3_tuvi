// Builds tat-ach-units.json (d2: decision-gated Cự Môn opening J2:674) from units.src.mjs, witness-inputs.json and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket). buildPacket hard-codes encodeStatus READY / blockers []; this packet post-processes each
// unit to READY_PENDING_DECISION with its exact sorted decision keys (MDC-P2SETS/1 contract; p2Encoding.palacePendingDecisions), and
// carries each witness's intrinsic (decided-semantics) result in `expected` and the registered-path result today (`registeredToday`: UNRESOLVED, P2_DECISION_PENDING) beside it.
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE, BLOCKERS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tat-ach-units.json');
export function build({ decided = false } = {}) {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Tật Ách (疾厄宮) d2: the Cự Môn solo entry opening of Juan 2 (J2:674 巨門少年膿血之厄), gated on MDC-D3/1#L-10 (bare 忌 = natal 化忌, agreement table only). The end tail 加忌有耳目之憂 and the tail 加羊火酒免之疾 withhold the reading (UNRESOLVED), never serve it weakened; CO-1 supporting-star arms of J2:678-685 as in batch 1. J2:664 is a reading order (R-P2-3), not a condition. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release; never a medical prediction.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) {
        if (!decided) { u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = [...BLOCKERS].sort(); }
        for (const w of u.witnesses) { const c = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role); w.registeredToday = c.registeredToday; }
    }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAT_ACH_D2_UNITS_STALE'); process.exit(1); }
    console.log(`tat-ach-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
