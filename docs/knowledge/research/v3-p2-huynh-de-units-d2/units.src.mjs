// Huynh Đệ (兄弟宮) decision-gated packet d2: the Thiên Tướng entry opening J2:564 天相和平有二三人，見殺全無. AI domain research by Claude
// (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet (batches 1 and 2 stay unchanged);
// helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Why it was blocked (chinhtinh-remaining-cells, UNDEFINED_SET): the bare 殺 of 見殺全無 had no member set, so every Thiên Tướng unit failed
// closed. The recommended decisions (chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md; contract MDC-P2SETS/1, NOT ACTIVE) settle it:
//   P2-SHA (SHA-A narrowed): bare 殺 after 見 with no star list = the 四殺 members; 七殺, 地空, 地劫 and 劫殺 are a wider arm -> UNRESOLVED.
//          J2:564 見殺全無 attaches to the Thiên Tướng clause only (the clause boundary is uncertain); it is not carried into the pair clauses.
//   P2-SISHA (SISHA-A, presence scope): 四殺 = 擎羊, 陀羅, 火星, 鈴星 in the palace itself; a member only opposite or in 三方 -> UNRESOLVED.
//          空劫 are not members (they are the separate wider arm above and the end tail below). P2-SHA requires P2-SISHA.
//   P2-KIAN (KIAN-A modified): 見 here is a tail verb = presence in the host palace; an adverse star only in the opposite palace is
//          UNRESOLVED (never dropped). The adversarial review (P2-SETS S2) declares the SISHA -> KIAN dependency, so KIAN is listed.
// So the unit is the opening with its own adverse clause: 二三人 (and 和平) applies; 見殺 -> 全無 governs (EXCLUDED); the decided wider
// arm and opposite-only members are UNRESOLVED. The decided members are encoded explicitly as ordinary predicates; the unit is
// READY_PENDING_DECISION with blockers [P2-KIAN, P2-SHA, P2-SISHA] (build-units.mjs).
// 和平: read with the earlier Huynh Đệ research (batch 1 shortlist: "no 廟/旺/陷 grade clause") as "harmonious, at peace" describing the
// siblings, not the brightness grade 平. The reading that 平 is a grade would put the unit under D-1; it is recorded in notComputable.
// Seat: Thiên Tướng is the only main star in Huynh Đệ at Sửu / Mão / Tỵ / Mùi / Dậu / Hợi. Its co-hosts (Tử Vi, Vũ Khúc, Liêm Trinh) are
// all read by the entry's own pair clauses (紫微同有三四人，武曲同二人，廉貞同二人): SCOPE-1 REPLACE, the opening does not apply there.
// End tail (EX-1 entry-level, B3-ADJ-v1-016 host gate): 見羊陀火鈴空劫孤單, as in batch 1.
// CO-1 supporting-star arms J2:568-572: exactly the batch-1 builder (Văn Xương / Văn Khúc R-GRADE, Tả Phù / Hữu Bật, Lộc Tồn bare 殺/相生;
// J2:572-574 Kình Dương / Hỏa Tinh / Linh Tinh are subsumed by the six-malefic end tail).
// Kin policy (OD-INTERP-02): 全無 (no siblings) and 孤單 are adverse kin readings, carried as exclusions in full and shown, never softened.
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'huynh_de';
const { sp, or, and, unresolved, malefics } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', S1 = ['SCOPE-1'], TW = ['EX-1', ADJ];
export const SISHA = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
export const SHA_WIDER = ['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat'];
export const DECISIONS = ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA'];
// Own clause 見殺全無 (P2-SHA + P2-SISHA + P2-KIAN): a 四殺 member in Huynh Đệ -> 全無 governs; a member only in the opposite palace, or a
// wider-arm star (七殺 / 地空 / 地劫 / 劫殺) in Huynh Đệ -> UNRESOLVED.
function ownClause() {
    return or([
        or(SISHA.map(s => sp(s))),
        and([or(SISHA.map(s => m({ op: 'opposite', target: PALACE, starIds: [s] }))), unresolved([])]),
        and([or(SHA_WIDER.map(s => sp(s))), unresolved(['RU.UNDEFINED_SET'])]),
    ]);
}
function exclusion({ hpo = false, dropTail = false, dropCo1 = false } = {}) {
    const arms = or([
        and([or([sp('van_xuong', W), sp('van_khuc', W)], 'SOURCE_STATED', [], W), unresolved(['R-GRADE'], W)], 'SOURCE_STATED', [], W),
        and([or([sp('ta_phu', W), sp('huu_bat', W)], 'SOURCE_STATED', [], W), unresolved([], W)], 'SOURCE_STATED', [], W),
        and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
    ], 'PROJECT_CONVENTION', ['CO-1']);
    const six = malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: TW, within: TW });
    return or([ownClause(), dropTail ? null : six, dropCo1 ? null : arms].filter(Boolean));
}
const HOST = 'thien_tuong', COHOSTS = ['tu_vi', 'vu_khuc', 'liem_trinh'];
const condition = m({ op: 'host_stars', target: PALACE, stars: [HOST], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
export const BRANCHES = [2, 4, 6, 8, 10, 12];
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
export const UNITS = [{
    id: 'P2:thien_tuong:huynh_de:1', host: HOST, cohost: null, palace: PALACE, line: 564, clause: '天相和平有二三人，見殺全無',
    gloss: 'Thiên Tướng (alone): siblings at peace, two or three of them; meeting 殺 (the 四殺 malefics in this palace), none at all.',
    valence: 'NEUTRAL', domains: ['KIN'], kind: 'SOLO_OPENING', condition, exclusion: exclusion(),
    alternatives: [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: HOST } },
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the opening)', path: '$.items[1]', exclusion: clean(exclusion({ dropTail: true })) },
        { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[1]', exclusion: clean(exclusion({ hpo: true })) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[2]', exclusion: clean(exclusion({ dropCo1: true })) },
    ],
    branches: BRANCHES,
    notComputable: [
        'SCH.BRIGHTNESS (the reading of 和平 as the grade 平 is not adopted; it would need D-1; J2:568, 572)',
        'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)',
        'RU.UNDEFINED_SET (bare 殺 / 相生 of J2:571 Lộc Tồn: not in P2-SHA scope of this unit)',
        'CO-1 (supporting-star sibling counts J2:568-570 against the host reading: not adopted)',
    ],
    arms: [
        { path: '$.items[0]', lines: [564], rule: 'Own clause 見殺全無 (J2:564; P2-SHA + P2-SISHA + P2-KIAN): 擎羊 / 陀羅 / 火星 / 鈴星 in Huynh Đệ -> EXCLUDED; a member only in the opposite palace, or 七殺 / 地空 / 地劫 / 劫殺 in Huynh Đệ -> UNRESOLVED.' },
        { path: '$.items[1]', lines: [564], rule: 'EX-1 own end-of-entry tail 見羊陀火鈴空劫孤單 (J2:564; entry-level; host gate B3-ADJ-v1-016)' },
        { path: '$.items[2]', lines: [568, 569, 570, 571, 572], rule: 'CO-1 supporting-star arms (J2:568-572): Văn Xương / Văn Khúc (J2:568), Tả Phù / Hữu Bật (J2:569-570) and Lộc Tồn (J2:571) in Huynh Đệ -> UNRESOLVED; J2:572-574 Kình Dương / Hỏa Tinh / Linh Tinh are subsumed by the six-malefic end tail.' },
    ],
    notes: 'Opening of the Thiên Tướng entry with its own adverse clause 見殺全無 (decided under MDC-P2SETS/1, not active). Thiên Tướng is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. 全無 (no siblings) and the end tail 孤單 are adverse kin readings carried as exclusions in full. Solo-scoped (SCOPE-1 REPLACE): the entry\'s own pair clauses govern tu_vi, vu_khuc, liem_trinh. 見殺 is not carried into those pair clauses (P2-SHA, J2:564 ruling). Decision disclosure: MDC-P2SETS/1 not active: P2-SHA (bare 見殺 = 四殺; 七殺 / 地空 / 地劫 / 劫殺 UNRESOLVED), P2-SISHA (members in the palace itself), P2-KIAN (tail 見 = host palace; opposite-only UNRESOLVED). Rejected options SHA-B (七殺 only) and SHA-C (widest) are not encoded.',
    tailStars: SAT6, openCohosts: [],
}];
export const NOT_AUTHORED = [
    { line: 564, clause: '紫微同有三四人，武曲同二人，廉貞同二人', reason: 'Pair clauses: separate cells (huynh_de:tu_vi / vu_khuc / liem_trinh pairs) with their own blockers (reciprocal counts, grade clauses); not this cell. 見殺全無 is not attached to them (P2-SHA J2:564 ruling).' },
];

// ---- Witness search plan (tools/search-witnesses.mjs). Predicates run on the observed Huynh Đệ facts (f) and its main stars (ms).
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const solo = ms => ms.length === 1 && ms[0] === HOST;
    const noSat6 = f => !has(f.stars, SAT6), noWide = f => !has(f.stars, SHA_WIDER), noOpp4 = f => !has(f.oppositeStars, SISHA), noSup = f => !has(f.stars, SUPPORT);
    u.roles = {
        positive: [(f, ms) => solo(ms) && noSat6(f) && noWide(f) && noOpp4(f) && !has(f.oppositeStars, SAT6) && noSup(f), 'APPLIES'],
        sisha_member: [(f, ms) => solo(ms) && has(f.stars, SISHA), 'EXCLUDED'],
        sisha_opposite_only: [(f, ms) => solo(ms) && noSat6(f) && noWide(f) && !noOpp4(f) && noSup(f), 'UNRESOLVED'],
        sha_wider_kiep_sat: [(f, ms) => solo(ms) && noSat6(f) && f.stars.includes('kiep_sat') && noOpp4(f) && noSup(f), 'UNRESOLVED'],
        kong_kiep_end_tail: [(f, ms) => solo(ms) && !has(f.stars, SISHA) && has(f.stars, ['dia_khong', 'dia_kiep']), 'EXCLUDED'],
        unresolved_support: [(f, ms) => solo(ms) && noSat6(f) && noWide(f) && noOpp4(f) && has(f.stars, SUPPORT), 'UNRESOLVED'],
        listed_cohost: [(f, ms) => ms.includes(HOST) && has(ms, COHOSTS), 'DOES_NOT_APPLY'],
        wrong_host: [(f, ms) => !f.stars.includes(HOST) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Thiên Tướng is alone in Huynh Đệ with no 四殺 member there or opposite, no 七殺 / 地空 / 地劫 / 劫殺 and no supporting star of the CO-1 arms: the opening 和平有二三人 applies.',
    sisha_member: 'P2-SHA / P2-SISHA firing: a 四殺 member (擎羊, 陀羅, 火星 or 鈴星) is in Huynh Đệ with Thiên Tướng alone: 見殺全無 governs, EXCLUDED (the end tail also names it).',
    sisha_opposite_only: 'P2-SISHA / P2-KIAN firing: a 四殺 member sits only in the opposite palace: tail 見 is host-palace presence, and an opposite-only member is UNRESOLVED, never dropped.',
    sha_wider_kiep_sat: 'P2-SHA wider arm firing: 劫殺 (Kiếp Sát) is in Huynh Đệ with no 四殺 member: bare 殺 may or may not include it (J2:601), UNRESOLVED, withheld.',
    kong_kiep_end_tail: 'Địa Không or Địa Kiếp is in Huynh Đệ with no 四殺 member: not a 四殺 member (wider arm UNRESOLVED), but the end tail 見羊陀火鈴空劫孤單 names it: EXCLUDED.',
    unresolved_support: 'Thiên Tướng is alone with Văn Xương, Văn Khúc, Tả Phù, Hữu Bật or Lộc Tồn in Huynh Đệ: that line states its own sibling reading (J2:568-571; CO-1 not adopted): UNRESOLVED, withheld.',
    listed_cohost: 'Thiên Tướng shares Huynh Đệ with Tử Vi, Vũ Khúc or Liêm Trinh: the entry reads that pair in its own clause (SCOPE-1 REPLACE), the opening does not apply.',
    wrong_host: 'Thiên Tướng is not in Huynh Đệ: the unit does not apply.',
}[role] ?? `${role}: ${expected}`);
