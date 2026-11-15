// Builds the wave-G2 brightness packets (one per function palace) from units.src.mjs and the pinned J2 text
// (../v3-p2-palace-units-lib/lib.mjs buildPacket), then applies the decision gate: every unit is READY_PENDING_DECISION with its exact
// sorted keys (MDC-P2BR/1#P2-BR, plus MDC-P2SETS/1#P2-J2-604 for the Tử Tức unit), checked against the production
// palacePendingDecisions (P2_REACHABLE_DECISION_KEYS). Research only: nothing is registered, reviewed, adopted or released.
//   node docs/knowledge/research/v3-p2-wave-g2-br-units/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { UNITS, NOT_AUTHORED, PALACES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const ABOUT = p => `${PALACES[p].label} wave G2: grade-keyed J2 clause(s) whose only committed blocker is D-1, encoded with brightness leaves answered by the inactive palace brightness contract MDC-P2BR/1#P2-BR (owner decision OD-D1D6-P2-01, clarification OD-D1D6-P2-01a, profile W2_FOLD_P2). READY_PENDING_DECISION: UNRESOLVED until MDC-P2BR/1 is adopted and pinned on the trusted base. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not reviewed; not registered; not a release.`;
export function build() {
    return Object.fromEntries(Object.entries(PALACES).map(([palace, cfg]) => {
        const units = UNITS.filter(u => u.palace === palace);
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace, about: ABOUT(palace), units,
            notAuthored: NOT_AUTHORED.filter(n => n.palace === palace), witnessCases: [] });
        packet.inputs.witnessInputs = null;
        for (const u of packet.units) {
            u.encodeStatus = 'READY_PENDING_DECISION';
            u.blockers = [...UNITS.find(x => x.id === u.unitId).keys].sort();
            if (palacePendingDecisions(u).join('|') !== u.blockers.join('|')) throw Error(`PENDING_KEYS:${u.unitId}`);
        }
        return [cfg.file, packet];
    }));
}
const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        if (mode === '--write') writeFileSync(here(f), t);
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`WAVE_G2_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.notAuthored} not authored`);
    }
    if (stale) process.exit(1);
}
