// Builds tai-bach-units-d2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket),
// then applies the decision gate (contract MDC-P2SETS/1, p2Encoding.palacePendingDecisions): every unit becomes READY_PENDING_DECISION
// with the exact sorted decision keys it needs in `blockers`, and carries its decision disclosures. Nothing here activates a decision.
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tai-bach-units-d2.json');
// Requires-closure of the decision keys (P2-JI needs P2-KIAN; P2-SHA needs P2-SISHA).
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export const closure = keys => { const out = new Set(keys); for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r); return [...out].sort(); };
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Tài Bạch (財帛宮) decision-gated packet d2: the Thiên Tướng entry J2:648, solo opening 天相富足 and pair clause 紫微同財氣橫進, each with the whole end tail 加羊陀火鈴空劫耗忌 (耗 = 大耗|小耗, MDC-P2SETS/1 HAO-A; 忌 = 化忌, MDC-D3/1 L-10) and the Tài Bạch CO-1 supporting-star arms J2:653-656. Palace-family form (wave 5) so the units can be READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    for (const u of packet.units) {
        const src = UNITS.find(x => x.id === u.unitId);
        u.decisionDisclosures = src.decisionDisclosures;
        u.encodeStatus = 'READY_PENDING_DECISION';
        u.blockers = closure(src.blockers);
    }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAI_BACH_D2_UNITS_STALE'); process.exit(1); }
    console.log(`tai-bach-units-d2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
