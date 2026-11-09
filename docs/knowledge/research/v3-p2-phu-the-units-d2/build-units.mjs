// Builds phu-the-units-d2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket).
// Decision gating (MDC-P2SETS/1): lib.mjs emits encodeStatus READY / blockers []; this packet post-processes every unit to
// READY_PENDING_DECISION with its exact sorted decision keys (backend p2Encoding.palacePendingDecisions accepts only that form).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('phu-the-units-d2.json');
export const PACKET_REF = 'docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json';
export const REACHABLE = ['MDC-P2SETS/1#P2-JI', 'MDC-P2SETS/1#P2-SISHA', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI', 'MDC-P2SETS/1#P2-HAO',
    'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-RECIPROCAL', 'MDC-D3/1#L-10'];
// Requires-closure: P2-JI needs P2-KIAN; P2-SHA needs P2-SISHA.
export const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export function closed(keys) {
    const out = new Set(keys);
    for (const k of keys) for (const r of REQUIRES[k] ?? []) out.add(r);
    return [...out].sort();
}
const KIN = Object.fromEntries(UNITS.map(u => [u.id, u.kinRole]));

/** variant 'READY' (intrinsic, witness tooling only) or 'PENDING' (the committed packet). */
export function build({ variant = 'PENDING' } = {}) {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Phu Thê (夫妻宮) decision-gated packet d2: the Thiên Đồng solo entry opening (J2:582) under SCOPE-1 (D-8a), excluded by its 加四殺 tail as decided by MDC-P2SETS/1 P2-SISHA (presence scope) and by the CO-1 supporting-star arms of J2:592-597. READY_PENDING_DECISION: the decisions are recommended, not activated. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    packet.units = packet.units.map(u => { const { unitId, source, coverage, starId, palace, supporting, kind, locator, clause, gloss, valence, domains, encodeStatus, blockers, ...rest } = u;
        const keys = UNITS.find(x => x.id === unitId).blockers;
        if (!keys.length || keys.some(k => !REACHABLE.includes(k)) || JSON.stringify(closed(keys)) !== JSON.stringify(keys)) throw Error(`BLOCKERS_INVALID:${unitId}`);
        return { unitId, source, coverage, starId, palace, supporting, kind, locator, clause, gloss, valence, domains, kinRole: KIN[unitId], ...rest,
            encodeStatus: variant === 'READY' ? 'READY' : 'READY_PENDING_DECISION', blockers: variant === 'READY' ? [] : [...keys] }; });
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('PHU_THE_UNITS_D2_STALE'); process.exit(1); }
    console.log(`phu-the-units-d2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
