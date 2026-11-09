// Builds huynh-de-units-d2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket),
// then applies the decision gate (contract MDC-P2SETS/1, not active): every unit is READY_PENDING_DECISION with its sorted, closed blockers.
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE, DECISIONS } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('huynh-de-units-d2.json');
// Requires-closure of MDC-P2SETS/1 (P2_DECISION_CONTRACT_SETS.md): JI needs KIAN, SHA needs SISHA.
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export function closeBlockers(keys) {
    const out = new Set(keys);
    for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r);
    return [...out].sort();
}
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: "Huynh Đệ (兄弟宮) decision-gated packet d2: the Thiên Tướng entry opening with its own clause 見殺全無 (J2:564), the EX-1 end tail and the CO-1 arms of J2:568-572. Decided operands under MDC-P2SETS/1 (P2-SHA, P2-SISHA, P2-KIAN; NOT ACTIVE): READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.",
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) { u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = closeBlockers(DECISIONS); }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('HUYNH_DE_UNITS_D2_STALE'); process.exit(1); }
    console.log(`huynh-de-units-d2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
