// Builds phuc-duc-units-d2.json from units.src.mjs, witness-inputs.json and the pinned J2 text (../v3-p2-palace-units-lib/lib.mjs buildPacket).
// Decision gating (MDC-P2SETS/1, merged in #499/#501): lib.mjs hard-codes encodeStatus READY and blockers []. This builder post-processes
// each unit to encodeStatus READY_PENDING_DECISION with the exact sorted decision keys it needs (requires-closure listed: P2-JI -> P2-KIAN).
//   node build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACE, DECISION_ALTERNATIVES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('phuc-duc-units-d2.json');
const REQUIRES = { 'MDC-P2SETS/1#P2-JI': ['MDC-P2SETS/1#P2-KIAN'], 'MDC-P2SETS/1#P2-SHA': ['MDC-P2SETS/1#P2-SISHA'] };
export function closure(keys) { const s = new Set(keys); for (const k of keys) for (const r of REQUIRES[k] ?? []) s.add(r); return [...s].sort(); }
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: PALACE,
        about: 'Phúc Đức (福德宮) decision-gated batch d2: the Thái Dương opening J2:792 and female clause J2:793, and the Thiên Phủ opening J2:798, each with its entry tail (six malefics, 化忌 under MDC-D3/1 L-10, 耗 under MDC-P2SETS/1 P2-HAO) and the CO-1 supporting-star arms J2:806-814. Every unit is READY_PENDING_DECISION; the decisions are not active. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release.',
        units: UNITS, notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
    const byId = new Map(UNITS.map(u => [u.id, u]));
    for (const u of packet.units) {
        const blockers = closure(byId.get(u.unitId).blockers);
        if (!blockers.length) throw Error(`NO_BLOCKERS:${u.unitId}`);
        u.encodeStatus = 'READY_PENDING_DECISION'; u.blockers = blockers; u.decisionAlternatives = DECISION_ALTERNATIVES;
        // Witness extras recorded by the search tool (shadow-READY would-be result) are kept beside the engine expectation.
        for (const w of u.witnesses) { const c = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role); if (c) { w.registeredPathToday = c.registeredPathToday; w.engineLiftedNoD3Hook = c.engineLiftedNoD3Hook; } }
    }
    return packet;
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('PHUC_DUC_D2_UNITS_STALE'); process.exit(1); }
    console.log(`phuc-duc-units-d2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
