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
export const NOT_AUTHORED = FROZEN_NA;

// ---- r2b: cohort-registrable shape of the CLEAN units (derivePreparedPalaceCohort, v3Inputs.js).
// The solo cohort gate accepts the exact host gate at the condition root, or as the first arm of a root `or`. The frozen units had
// and(gate, brightness) at the root. Following the G3 successor (v3-p2-batch-g3-br-units-r2), the CLEAN units get:
//  - condition: or([host_stars exact [host]]) (SCOPE-1 at the root);
//  - exclusion: the frozen arms unchanged at $.items[0..2], plus the NEGATED grade requirement appended as $.items[3]
//    ("not the graded word => EXCLUDED"). An UNRESOLVED leaf there (閑 seat, fold not approved, contract inactive, unknown cell) leaves
//    the unit UNRESOLVED, so it stays fail-closed.
// The negation uses only the leaf encodings the hook decodes (sourceBrightness.js decodeWave1Letters): [V,Đ,B,H] = "not 廟", or single
// letters. Exactness on the seats the gate admits (Thiên Cơ alone: Tý, Sửu, Tị, Ngọ, Mùi, Hợi; W2 入廟 / 陷地 / 和平 only) is checked by
// the validator against the pinned w2-iztro-juan2 profile:
//  - 廟 (no_boc:1) -> not 廟 = [V,Đ,B,H];
//  - 廟旺 (huynh_de:1) -> [V,Đ,B,H] as well; exact because no admitted seat is graded 旺 or 利益;
//  - 陷 (tat_ach:1) -> or([M],[V],[Đ],[B]); exact because every admitted seat is graded 廟, 陷 or 平和.
// Applicability per witness is unchanged, except that a seat whose grade fails the clause becomes EXCLUDED instead of DOES_NOT_APPLY.
// Neither result is served. validate-batch-br1-r2.mjs proves this mapping on every witness (equivalence.json).
// The DISPUTED packets keep the frozen shape: they are research only, and a Thái Dương set leaf has no decodable negation.
import { m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';
const S1 = ['SCOPE-1'], BR = ['SCH.BRIGHTNESS'];
export const NEGATION = { 'P2:thien_co:no_boc:1': { of: ['M'], leaves: [['V', 'Đ', 'B', 'H']] }, 'P2:thien_co:huynh_de:1': { of: ['M', 'V'], leaves: [['V', 'Đ', 'B', 'H']] },
    'P2:thien_co:tat_ach:1': { of: ['H'], leaves: [['M'], ['V'], ['Đ'], ['B']] } };
function negArm(u) {
    const { or } = trees(u.palace), leaf = g => m({ op: 'brightness', target: u.palace, star: u.host, grades: g }, 'SCHOOL_RULE', BR);
    const n = NEGATION[u.id].leaves;
    return n.length === 1 ? leaf(n[0]) : or(n.map(leaf), 'SCHOOL_RULE', BR);
}
function restructure(u) {
    const { or } = trees(u.palace);
    const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    const neg = negArm(u), negClean = clean(neg);
    const alternatives = u.alternatives.map(a => a.convention === 'SCOPE-1'
        ? { ...a, alternative: 'ADD (SOLO_GATE_REMOVE: the grade clause read for every seat of the host; the negated brightness arm of the exclusion kept)', condition: { op: 'star_present', target: u.palace, starId: u.host } }
        : { ...a, exclusion: { op: 'or', items: [...a.exclusion.items, negClean] } });
    return { condition: or([gate], 'PROJECT_CONVENTION', S1), exclusion: or([...u.exclusion.items, neg]), alternatives,
        arms: [...u.arms, { path: '$.items[3]', lines: [u.line], rule: `Grade requirement of the clause (${u.grades.join(' or ')}), moved from the condition and negated (MDC-P2BR/1#P2-BR): the host graded otherwise at its own function palace EXCLUDES; an undecided leaf (閑 seat, fold, inactive contract, unknown cell) is UNRESOLVED.` }] };
}
export const UNITS = FROZEN.map(u => ({ ...u, ...rekey(u.notComputable, u.notes), ...(NEGATION[u.id] ? restructure(u) : {}) }));
