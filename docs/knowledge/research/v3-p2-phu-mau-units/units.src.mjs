// Phụ Mẫu (父母宮) batch 1: four same-palace pair clauses, J2:819, 826, 827, 831. AI domain research by Claude (claude-opus-5-5)
// following the H5 section-scope packet (docs/knowledge/research/chinhtinh-h5-section-scope, #453) and owner decision OD-H5-SCOPE-01
// (P-D: the J2:818(b)/(c) significator warning is shown as an attributed UNRESOLVED-style notice beside each reading; it does not by
// itself exclude). Not a human, expert or owner decision; not a release. New immutable packet.
//
// Section line J2:818, not encoded as a predicate:
//  - (a)-(c) Thái Dương / Thái Âm significator rule, grade- (D-1) and day/night-keyed: presentation notice only (sectionScopeNotices.js).
//  - (e) 先有本宮某星主刑克，又加惡殺的以刑克斷之 reaches only entries that already read harm (H5 §3.1); none of these clauses does.
//  No unit here has Thái Dương or Thái Âm in Phụ Mẫu.
//
// CO-1 supporting-star lines of the same section (J2:836-844), re-read against the exact characters:
//  - J2:838 左輔獨守無刑，廉貞同早刑，加文昌相生無刑: with Liêm Trinh, Tả Phù reads 早刑, itself mitigated by 文昌 -> for the Liêm Trinh unit
//    only, Tả Phù in Phụ Mẫu: UNRESOLVED (CO-1 conflict, not netted).
//  - Subsumed by the six-malefic exclusion: J2:836 文昌, 837 文曲, 838 左輔 加羊陀火鈴, 839 右弼, 840 祿存, 841 擎羊, 842 陀羅, 843 火星, 844 鈴星.
//    Not arms: J2:845 魁鉞 (favourable), J2:846 鬥君 (annual).
import { SAT6, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phu_mau';
const { sp, or, and, unresolved, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', TAIL = ['EX-1', ADJ];

function exclusion(taPhu, { hpo = false, dropCo1 = false, dropTail = false } = {}) {
    const six = malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: TAIL, within: TAIL });
    if (!taPhu) return dropTail ? null : six;
    const arm = and([sp('ta_phu', W), unresolved([], W)], 'PROJECT_CONVENTION', ['CO-1']);
    const items = [dropTail ? null : six, dropCo1 ? null : arm].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
function alternatives(taPhu) {
    const p = taPhu ? '$.items[0]' : '$';
    const alts = [
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the pair clause)', path: p, exclusion: clean(exclusion(taPhu, { dropTail: true })) },
        { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: p, exclusion: clean(exclusion(taPhu, { hpo: true })) },
    ];
    if (taPhu) alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the Tả Phù arm)', path: '$.items[1]', exclusion: clean(exclusion(true, { dropCo1: true })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (J2:818(b)/(c) significator rule: shown only as the section notice, OD-H5-SCOPE-01 P-D; needs D-1 and a day/night boundary)'];
const ARM_RULE = 'CO-1 supporting-star lines (J2:836-844) are subsumed by the six-malefic exclusion; J2:845 魁鉞 favourable; J2:846 annual.';
const unit = ({ id, host, cohost, line, clause, gloss, tailLines, tailRule, branches, notes, taPhu = false }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence: 'FAVOURABLE', domains: ['KIN'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(taPhu), alternatives: alternatives(taPhu), branches, notComputable: NOT_COMPUTABLE,
    arms: [{ path: taPhu ? '$.items[0]' : '$', lines: tailLines, rule: tailRule },
        ...(taPhu ? [{ path: '$.items[1]', lines: [838], rule: 'CO-1 arm: J2:838 左輔…廉貞同早刑，加文昌相生無刑: Tả Phù with Liêm Trinh in Phụ Mẫu: UNRESOLVED.' }] : []),
        { path: taPhu ? '$.items[0]' : '$', lines: [836, 837, 838, 839, 840, 841, 842, 843, 844], rule: ARM_RULE }],
    notes: `${notes} Section line J2:818(b)/(c) (太陽/太陰 significators, 陷 grade and day/night) is shown as an attributed companion notice (OD-H5-SCOPE-01, P-D), never as a predicate; J2:818(e) reaches only entries that already read harm.`, tailStars: SAT6, taPhu,
});
export const UNITS = [
    unit({ id: 'P2:tu_vi:phu_mau:1', host: 'tu_vi', cohost: 'thien_tuong', line: 819, clause: '天相同無刑', gloss: 'With Thiên Tướng: no harm to the parents.',
        tailLines: [819], tailRule: 'EX-1 entry tail 加羊陀火鈴空劫亦克 (J2:819, mid-entry, read entry-level; host gate B3-ADJ-v1-016). Co-host Thiên Tướng tail 加羊陀火鈴空劫早刑 (J2:831) subsumed.', branches: [5, 11],
        notes: 'Pair sub-clause of the Tử Vi entry (Tử Vi + Thiên Tướng, Thìn/Tuất). The Thiên Tướng entry reads the same pair as 紫微同無刑克 (J2:831, agreeing; a separate unit). The 破軍同早克 clause of the same entry is a different pair.' }),
    unit({ id: 'P2:liem_trinh:phu_mau:1', host: 'liem_trinh', cohost: 'thien_phu', line: 826, clause: '天府同免刑', gloss: 'With Thiên Phủ: escapes harm to the parents.', taPhu: true,
        tailLines: [826], tailRule: 'EX-1 own end tail 加羊陀火鈴空劫，父母不周全 (J2:826; host gate B3-ADJ-v1-016). Co-host Thiên Phủ tail 加羊陀火鈴空劫主傷 (J2:827) subsumed.', branches: [5, 11],
        notes: 'Pair sub-clause of the Liêm Trinh entry (Liêm Trinh + Thiên Phủ, Thìn/Tuất). The entry opening 廉貞難為父母，祖重拜 is an adverse reading of the star; 天府同免刑 is its stated exception and the opening is disclosed beside it, never dropped. The Thiên Phủ entry reads 廉貞武曲同，在廟旺無刑 (J2:827), grade-keyed (D-1): disclosed, not netted.' }),
    unit({ id: 'P2:thien_phu:phu_mau:1', host: 'thien_phu', cohost: 'tu_vi', line: 827, clause: '紫微同亦無刑', gloss: 'With Tử Vi: likewise no harm to the parents.',
        tailLines: [827], tailRule: 'EX-1 own end tail 加羊陀火鈴空劫主傷 (J2:827; host gate B3-ADJ-v1-016). Co-host Tử Vi tail 加羊陀火鈴空劫亦克 (J2:819) subsumed.', branches: [3, 9],
        notes: 'Pair sub-clause of the Thiên Phủ entry (Thiên Phủ + Tử Vi, Dần/Thân). The Tử Vi entry reads the same pair as 天府同亦無刑 (J2:819, agreeing; a separate reading).' }),
    unit({ id: 'P2:thien_tuong:phu_mau:1', host: 'thien_tuong', cohost: 'tu_vi', line: 831, clause: '紫微同無刑克', gloss: 'With Tử Vi: no harm to the parents.',
        tailLines: [831], tailRule: 'EX-1 own end tail 加羊陀火鈴空劫早刑 (J2:831; host gate B3-ADJ-v1-016). Co-host Tử Vi tail (J2:819) subsumed.', branches: [5, 11],
        notes: 'Pair sub-clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). The Tử Vi entry reads the same pair as 天相同無刑 (J2:819, agreeing; a separate unit). The opening 天相廟旺無刑 is grade-keyed, favourable and solo-scoped; not encoded.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));
export const SUPPORT = [];
const has = (f, list) => f.stars.some(s => list.includes(s));
// The Liêm Trinh unit's Tả Phù arm has no grid witness (no chart with Tả Phù and the pair and no malefic): disclosed, untested by witness.
for (const u of UNITS) { u.armRoles = false && u.taPhu ? { unresolved_ta_phu: [f => has(f, ['ta_phu']) && !has(f, SAT6) && !f.oppositeStars.some(s => SAT6.includes(s)), 'UNRESOLVED'] } : {}; WITNESS_PLAN[u.id].armRoles = u.armRoles; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Host and co-host share Phụ Mẫu at a stated branch, with none of the six malefics there or opposite: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and one of the six malefics of the end tail is in Phụ Mẫu: EXCLUDED.',
    opposite_only_malefic: 'The pair holds; a malefic of the end tail sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
    unresolved_ta_phu: 'The pair holds with Tả Phù in Phụ Mẫu and no malefic there or opposite: J2:838 左輔…廉貞同早刑 conflicts and is not netted: UNRESOLVED, withheld.',
    wrong_host: 'The host star is not in Phụ Mẫu: the unit does not apply.',
    wrong_cohost: 'The host is in Phụ Mẫu with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Phụ Mẫu: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
