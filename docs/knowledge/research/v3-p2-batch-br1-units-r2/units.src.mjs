// Batch BR1 r2: SUCCESSOR research packets of ../v3-p2-batch-br1-units (frozen, not edited). AI domain research by Claude (claude-opus-5-5);
// not a human, expert or owner decision; not a review; not a release.
//
// Why. Registering the frozen BR1 packets failed in two ways.
//  - PALACE_PREPARATION_FAILED:...:UNKNOWN_CONVENTION. p2ExecutionPlan.js p2AlternativePlan requires the first token of every
//    notComputable entry to be a convention of v3-domain-rulings-p1/conventions.json or v3-p2-ref001-star-specs/p2-conventions.json.
//    INF-W2-FOLD-01 (an inference of the W2 profile, approved through MDC-P2BR/1 S1), R-P2-3 (a recorded reading-order ruling) and
//    DN-AGREE/1 (part of the MDC-P2BR/1#P2-BR-DN decision) are not conventions.
//  - Packets register whole, so a unit with a CSI cell dispute outside the published closure fails its whole packet.
//
// What changes, and nothing else. The units, ids, clauses, conditions, exclusions, alternatives, exclusion arms, keys and witnesses are
// taken unchanged from ../v3-p2-batch-br1-units/units.src.mjs and its witness-inputs.json; validate-batch-br1-r2.mjs proves tree identity
// against the frozen packets. Only the notComputable disclosures are re-keyed:
//  - the INF-W2-FOLD-01 and R-P2-3 entries move verbatim into `notes`: they are an approved inference and a ruling, not conventions;
//  - the DN-AGREE/1 entry stays as a SCH.BRIGHTNESS disclosure (prefix `SCH.BRIGHTNESS/DN-AGREE`), with the same text.
// The units are then split into packets: CLEAN (no cell dispute outside the published closure) and DISPUTED. DISPUTED packets stay
// research only and are not for registration until the dispute is closed, or admitted by its own review.
import { UNITS as FROZEN, NOT_AUTHORED as FROZEN_NA, PALACES as FROZEN_PALACES } from '../v3-p2-batch-br1-units/units.src.mjs';

export const FROZEN_DIR = 'docs/knowledge/research/v3-p2-batch-br1-units/';
const MOVE_TO_NOTES = ['INF-W2-FOLD-01 ', 'R-P2-3 '];
const RENAME = { 'DN-AGREE/1 ': 'SCH.BRIGHTNESS/DN-AGREE (' };
export function rekey(nc, notes) {
    const kept = [], moved = [];
    for (const d of nc) {
        if (MOVE_TO_NOTES.some(p => d.startsWith(p))) { moved.push(d); continue; }
        const r = Object.keys(RENAME).find(p => d.startsWith(p));
        kept.push(r ? `${RENAME[r]}${d.slice(r.length)})` : d);
    }
    return { notComputable: kept, notes: moved.length ? `${notes} Recorded inference / ruling (not a convention): ${moved.join('; ')}.` : notes };
}
// Cell disputes outside the published closure (coordinator registration report, main 57735648).
export const DISPUTED = { 'P2:thai_duong:no_boc:1': 'CSI-D-047', 'P2:thai_duong:no_boc:2': 'CSI-D-047', 'P2:thien_co:quan_loc:1': 'CSI-D-052',
    'P2:thien_co:quan_loc:2': 'CSI-D-052', 'P2:thai_duong:tai_bach:1': 'CSI-D-035' };
export const PACKETS = {
    'huynh-de-units-br1r2.json': { palace: 'huynh_de', ids: ['P2:thien_co:huynh_de:1'], clean: true },
    'no-boc-units-br1r2.json': { palace: 'no_boc', ids: ['P2:thien_co:no_boc:1'], clean: true },
    'tat-ach-units-br1r2.json': { palace: 'tat_ach', ids: ['P2:thien_co:tat_ach:1'], clean: true },
    'quan-loc-units-br1r2-disputed.json': { palace: 'quan_loc', ids: ['P2:thien_co:quan_loc:1', 'P2:thien_co:quan_loc:2'], clean: false },
    'no-boc-units-br1r2-disputed.json': { palace: 'no_boc', ids: ['P2:thai_duong:no_boc:1', 'P2:thai_duong:no_boc:2'], clean: false },
    'tai-bach-units-br1r2-disputed.json': { palace: 'tai_bach', ids: ['P2:thai_duong:tai_bach:1'], clean: false },
};
export const PALACES = FROZEN_PALACES;
export const UNITS = FROZEN.map(u => ({ ...u, ...rekey(u.notComputable, u.notes) }));
export const NOT_AUTHORED = FROZEN_NA;
