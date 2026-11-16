// Builds the batch-BR1 r3 successor packet huynh-de-units-br1r3.json (one unit, P2:thien_co:huynh_de:1) from units.src.mjs,
// witness-inputs.json (the r2 casts; results re-derived by tools/equivalence.mjs) and the pinned J2 text. The unit keeps the r2 unit's
// encode status, decision keys and cohost lists, and carries supersedes {unitDigest} of the r2 unit as registered in
// palace-registry-pins.v1.json (family huynhdebr1r2). Registration: backend/scripts/registerPalaceSuccessors.mjs (palace-successor-pins.v1.json).
//   node docs/knowledge/research/v3-p2-batch-br1-units-r3/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket, conventionsOf } from '../v3-p2-palace-units-lib/lib.mjs';
import { cleanTree, nodesOf } from '../v3-p2-wave-g2-br-successor/units.src.mjs';
import { UNITS, NOT_AUTHORED, PACKETS, R2_PACKET, R2_DIR, BASE_FAMILY } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const ABOUT = 'Batch BR1 r3 huynh_de packet: same-ID source successor of P2:thien_co:huynh_de:1 of the r2 packet ../v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json (not edited). Only the negated grade arm changes: 廟旺 negates to not(or(廟, 旺)) instead of not-廟; see units.src.mjs. Brightness leaves under MDC-P2BR/1; READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review; not a release.';
export function build() {
    // Before tools/equivalence.mjs --write has run, the r2 inputs are used (bootstrap only).
    const inputs = JSON.parse(readFileSync(existsSync(here('witness-inputs.json')) ? here('witness-inputs.json') : ROOT + R2_DIR + 'witness-inputs.json', 'utf8'));
    const pins = json('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json');
    const family = pins.families.find(f => f.id === BASE_FAMILY), r2 = json(R2_PACKET);
    if (!family || family.packetRef !== R2_PACKET) throw Error('BR1R3_BASE_FAMILY');
    return Object.fromEntries(Object.entries(PACKETS).map(([file, c]) => {
        const units = UNITS.filter(u => c.ids.includes(u.id));
        if (units.length !== c.ids.length || units.some(u => u.palace !== c.palace)) throw Error('BR1R3_PACKET_SCOPE ' + file);
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace: c.palace, about: ABOUT, units,
            notAuthored: NOT_AUTHORED.filter(n => units.some(u => n.cell === `${u.palace}:${u.host}`)), witnessCases: inputs.cases.filter(k => c.ids.includes(k.unitId)) });
        for (const u of packet.units) {
            // The lib's clean / nodesOf do not descend into a `not` node's `item`; the wave-G2 successor helpers do (same rules otherwise).
            const src = units.find(x => x.id === u.unitId);
            u.exclusion = cleanTree(src.exclusion);
            u.nodes = [...nodesOf(src.condition, 'condition'), ...nodesOf(src.exclusion, 'exclusion')];
            u.conventions = conventionsOf(u.nodes);
            const b = r2.units.find(x => x.unitId === u.unitId);
            if (!b || !family.units[u.unitId]) throw Error('BR1R3_BASE_UNIT ' + u.unitId);
            u.encodeStatus = b.encodeStatus; u.blockers = [...b.blockers];
            u.listedCohostStarIds = b.listedCohostStarIds; u.openCohostStarIds = b.openCohostStarIds;
            for (const w of u.witnesses) {
                const k = inputs.cases.find(x => x.unitId === u.unitId && x.role === w.role);
                w.hourBranch = k.hourBranch; w.expectedUnderSimulatedContract = k.expectedUnderSimulatedContract; w.registeredToday = k.registeredToday; if (k.frozenExpected !== undefined) w.frozenExpected = k.frozenExpected;
            }
            u.supersedes = { unitDigest: family.units[u.unitId] };
        }
        return [file, packet];
    }));
}
const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        if (mode === '--write') writeFileSync(here(f), t);
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_BR1R3_UNITS_STALE ${f}`); stale++; }
        console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${JSON.parse(t).counts.units} units, ${JSON.parse(t).counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
