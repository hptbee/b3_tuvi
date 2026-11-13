// Builds the three batch-E r2 successor packets (one per function palace) from units.src.mjs, witness-inputs.json and the pinned J2
// text. Each unit keeps the frozen base unit's encode status and decision keys and carries supersedes {unitDigest} of the base unit
// (registered in palace-registry-pins.v1.json). Registration: backend/scripts/registerPalaceSuccessors.mjs (palace-successor-pins.v1.json).
//   node docs/knowledge/research/v3-p2-batch-e-units-r2/build-units.mjs --check | --write
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildPacket } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS, NOT_AUTHORED, PALACES } from './units.src.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const json = p => JSON.parse(readFileSync(ROOT + p, 'utf8'));
const ABOUT = 'Batch E r2: same-ID source successors of rejected batch-E palace units (frozen ../v3-p2-batch-e-units); see units.src.mjs for the change to each unit. No brightness leaf. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review, approval or release.';
export function build() {
    const inputs = existsSync(here('witness-inputs.json')) ? JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')) : { cases: [] };
    const pins = json('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json');
    return Object.fromEntries(Object.entries(PALACES).map(([palace, cfg]) => {
        const family = pins.families.find(f => f.id === cfg.family), base = json(cfg.base);
        if (!family || family.packetRef !== cfg.base) throw Error('BASE_FAMILY');
        const packet = buildPacket({ root: ROOT, schema: 'b3.p2-palace-units/1', palace, about: ABOUT,
            units: UNITS.filter(u => u.palace === palace), notAuthored: NOT_AUTHORED, witnessCases: inputs.cases });
        for (const u of packet.units) {
            const b = base.units.find(x => x.unitId === u.unitId);
            if (!b || !family.units[u.unitId]) throw Error(`BASE_UNIT:${u.unitId}`);
            u.encodeStatus = b.encodeStatus; u.blockers = [...b.blockers];
            for (const w of u.witnesses) w.registeredToday = inputs.cases.find(c => c.unitId === u.unitId && c.role === w.role).registeredToday;
            u.supersedes = { unitDigest: family.units[u.unitId] };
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
        else if (!existsSync(here(f)) || readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') !== t) { console.error(`BATCH_E_R2_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses`);
    }
    if (stale) process.exit(1);
}
