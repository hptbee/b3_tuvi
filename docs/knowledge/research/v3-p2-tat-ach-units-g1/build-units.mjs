// Builds tat-ach-units-g1.json (g1: decision-gated Thiên Đồng × Cự Môn pair clause J2:669) from units.src.mjs, witness-inputs.json and the pinned J2 text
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
const OUT = here('tat-ach-units-g1.json');
export function build({ decided = false } = {}) {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Tật Ách (疾厄宮) g1: the Thiên Đồng × Cự Môn pair clause of the Thiên Đồng entry (J2:669 巨門同心氣疾), gated on MDC-D3/1#L-10 (bare 忌 = natal 化忌, agreement table only; recorded at the AUTHORITY_V2 base). The co-host Cự Môn tails 加羊火酒免之疾 and 加忌有耳目之憂 (J2:674) withhold the reading (UNRESOLVED), never serve it weakened; CO-1 arms J2:678-685 as in the d2 packet. J2:664 is a reading order (R-P2-3). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review; not a release; never a medical prediction.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) {
        if (!decided) { u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = [...BLOCKERS].sort(); }
        for (const w of u.witnesses) { const c = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role); w.evaluatedPendingOverlay = c.evaluatedPendingOverlay; w.registeredToday = c.registeredToday; }
    }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAT_ACH_G1_UNITS_STALE'); process.exit(1); }
    console.log(`tat-ach-units-g1.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
