// Tử Tức (子女宮) batch 1: five same-palace pair clauses, J2:609, 612, 613, 617, 620. (J2:607 巨門一人 is already the Ref001 unit
// P2:thien_co:tu_tuc:3 and is not re-authored here.) AI domain research by Claude (claude-opus-5-5)
// following the H5 section-scope packet (docs/knowledge/research/chinhtinh-h5-section-scope, #453) and owner decision OD-H5-SCOPE-01
// (T-D: the J2:601 section warning is shown as an attributed UNRESOLVED-style notice beside each reading; it does not by itself
// exclude). Not a human, expert or owner decision; not a release. New immutable packet; helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Section lines (J2:601-604), not encoded as predicates:
//  - J2:601 若加羊陀火玲空劫殺忌主生子女有刑克: presentation notice only (OD-H5-SCOPE-01, T-D; sectionScopeNotices.js). Its six computable
//    operands are in any case in every unit's own end-tail exclusion below; 殺 and 忌 stay undefined (D-3 not adopted).
//  - J2:604 專看刑殺守本宮…日生最怕太陰臨，夜生最怕太陽照，此星若在兒女宮方恐無兒: NOT ruled by the owner. Its luminary limb needs Thái Dương or
//    Thái Âm in Tử Tức; no unit here can have either (every pair below is two other main stars). Its 刑殺 operand is undefined. Units
//    with a luminary in Tử Tức are not authored.
//
// CO-1 supporting-star lines of the same section (J2:621-631), re-read against the exact characters:
//  - J2:621 左輔…見破殺羊陀火鈴空劫止二人，有也不成器: 破殺 has no adopted identity -> Tả Phù in Tử Tức: UNRESOLVED (RU.UNDEFINED_SET).
//  - J2:625 祿存主孤…加火星諸殺孤刑: an unconditional adverse verdict on the same palace and an undefined 諸殺 -> Lộc Tồn in Tử Tức: UNRESOLVED.
//  - Subsumed by the six-malefic exclusion: J2:622 右弼, J2:623 文昌, J2:624 文曲 (its 陷地有二三人 is a count, not an adverse verdict on the
//    host reading; disclosed), J2:626 羊陀 (見耗殺忌), J2:627 火星, J2:628 鈴星. Not arms: J2:629 魁鉞 (favourable), J2:630 鬥君 (annual).
//
// Attachment (re-read against J2:605-620): every clause below is a pair sub-clause of its host entry; each host entry carries a tail
// naming the six malefics (EX-1 entry-level). Where the co-host entry also names the six, that tail is subsumed.
import { SAT6, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tu_tuc';
const { sp, or, and, unresolved, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', TAIL = ['EX-1', ADJ];

function exclusion({ hpo = false, dropCo1 = false, dropTail = false } = {}) {
    const arms = or([
        and([sp('ta_phu', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
    ], 'PROJECT_CONVENTION', ['CO-1']);
    const six = malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: TAIL, within: TAIL });
    const items = [dropTail ? null : six, dropCo1 ? null : arms].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const alternatives = () => [
    { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the pair clause)', path: '$.items[0]', exclusion: clean(exclusion({ dropTail: true })) },
    { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: clean(exclusion({ hpo: true })) },
    { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: clean(exclusion({ dropCo1: true })) },
];
const NOT_COMPUTABLE = ['RU.UNDEFINED_SET (破殺 J2:621, 諸殺 J2:625: no adopted identity)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:621-628): J2:621 Tả Phù 見破殺… (破殺 undefined) and J2:625 Lộc Tồn 主孤…諸殺 UNRESOLVED when present; J2:622-624 and 626-628 subsumed by the six-malefic exclusion; J2:629 魁鉞 favourable; J2:630 annual.';
const SECTION_NOTE = 'Section lines: J2:601 (若加羊陀火玲空劫殺忌主生子女有刑克) is shown as an attributed companion notice (OD-H5-SCOPE-01, T-D), never as a predicate; its 殺 and 忌 stay undefined (D-3 not adopted). J2:604 is not ruled; its luminary limb cannot fire for this pair.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, tailLines, tailRule, branches, notes }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(), alternatives: alternatives(), branches, notComputable: NOT_COMPUTABLE,
    arms: [{ path: '$.items[0]', lines: tailLines, rule: tailRule }, { path: '$.items[1]', lines: [621, 622, 623, 624, 625, 626, 627, 628], rule: ARM_RULE }],
    notes: `${notes} ${SECTION_NOTE}`, tailStars: SAT6,
});
export const UNITS = [
    unit({ id: 'P2:vu_khuc:tu_tuc:1', host: 'vu_khuc', cohost: 'tham_lang', line: 609, clause: '貪狼晚招二子', gloss: 'With Tham Lang: two children, late.', valence: 'NEUTRAL',
        tailLines: [609], tailRule: 'EX-1 own entry tail 加羊陀火鈴空劫絕祀 (J2:609, mid-entry, read entry-level; host gate B3-ADJ-v1-016). The co-host Tham Lang entry (J2:616) names no malefic.', branches: [2, 8],
        notes: 'Pair sub-clause of the Vũ Khúc entry (Vũ Khúc + Tham Lang, Sửu/Mùi). The Tham Lang entry reads the same pair as 武曲同三人，先難後易 (J2:616, a different count; a separate reading): never netted, disclosed. The Tham Lang opening 廟旺二人，早有刑克 is grade-keyed and solo-scoped; disclosed, not encoded.' }),
    unit({ id: 'P2:liem_trinh:tu_tuc:1', host: 'liem_trinh', cohost: 'thien_phu', line: 612, clause: '天府同主貴子三人', gloss: 'With Thiên Phủ: three children, of distinction.', valence: 'FAVOURABLE',
        tailLines: [612], tailRule: 'EX-1 entry tail 再加羊陀火鈴空劫全無 (J2:612; it follows the 貪狼破軍七殺同 clause and is read entry-level, the wider reading; host gate B3-ADJ-v1-016). Co-host Thiên Phủ tail 加羊陀火鈴空劫止三人 (J2:613) subsumed.', branches: [5, 11],
        notes: 'Pair sub-clause of the Liêm Trinh entry (Liêm Trinh + Thiên Phủ, Thìn/Tuất). The Thiên Phủ entry reads the same pair as 廉貞同三人 (J2:613, agreeing count; a separate reading). The PAIR_LEVEL alternative (tail bound to the 貪破殺 clause only) is recorded.' }),
    unit({ id: 'P2:thien_phu:tu_tuc:1', host: 'thien_phu', cohost: 'vu_khuc', line: 613, clause: '武曲同二人', gloss: 'With Vũ Khúc: two children.', valence: 'NEUTRAL',
        tailLines: [613], tailRule: 'EX-1 own end tail 加羊陀火鈴空劫止三人 (J2:613; host gate B3-ADJ-v1-016). Co-host Vũ Khúc tail 加羊陀火鈴空劫絕祀 (J2:609) subsumed.', branches: [1, 7],
        notes: 'Pair sub-clause of the Thiên Phủ entry (Thiên Phủ + Vũ Khúc, Tý/Ngọ). The Vũ Khúc entry has no Thiên Phủ clause.' }),
    unit({ id: 'P2:cu_mon:tu_tuc:1', host: 'cu_mon', cohost: 'thien_co', line: 617, clause: '天機同一人', gloss: 'With Thiên Cơ: one child.', valence: 'NEUTRAL',
        tailLines: [617], tailRule: 'EX-1 own entry tails 加羊陀火鈴子少 and 加空劫全無 (J2:617, together the six; host gate B3-ADJ-v1-016). Co-host Thiên Cơ tail 加羊陀火鈴空劫全無子 (J2:607) subsumed.', branches: [4, 10],
        notes: 'Pair sub-clause of the Cự Môn entry (Cự Môn + Thiên Cơ, Mão/Dậu). The Thiên Cơ entry reads the same pair as 巨門一人 (J2:607, agreeing; the Ref001 unit P2:thien_co:tu_tuc:3). The opening 巨門入廟二入，先難後易 is grade-keyed and solo-scoped; not encoded.' }),
    unit({ id: 'P2:thien_luong:tu_tuc:1', host: 'thien_luong', cohost: 'thien_co', line: 620, clause: '天機同有二人', gloss: 'With Thiên Cơ: two children.', valence: 'NEUTRAL',
        tailLines: [620], tailRule: 'EX-1 own entry tails 加羊陀火鈴空劫早克 / 加羊陀火鈴空劫全無 (J2:620; host gate B3-ADJ-v1-016). Co-host Thiên Cơ tail (J2:607) subsumed.', branches: [5, 11],
        notes: 'Pair sub-clause of the Thiên Lương entry (Thiên Lương + Thiên Cơ, Thìn/Tuất). The Thiên Cơ entry places its 天梁同 clause 在寅宮 / 在申宮 (J2:607), branches at which the two stars never share a palace; disclosed, not reconciled. The opening 天梁廟旺二人 is grade-keyed and solo-scoped; not encoded.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));
export const SUPPORT = ['ta_phu', 'loc_ton'];
const has = (f, list) => f.stars.some(s => list.includes(s));
const ARM_ROLES = { unresolved_support: [f => has(f, SUPPORT) && !has(f, SAT6) && !f.oppositeStars.some(s => SAT6.includes(s)), 'UNRESOLVED'] };
// No grid chart has Tả Phù / Lộc Tồn without a malefic at Thìn/Tuất for the Liêm Trinh and Thiên Lương pairs (Lộc Tồn never sits at Thìn/Tuất):
// those two units have no unresolved_support witness; the arm is the same tree and is witnessed on the other three units.
const NO_SUPPORT_WITNESS = ['P2:liem_trinh:tu_tuc:1', 'P2:thien_luong:tu_tuc:1'];
for (const u of UNITS) { u.armRoles = NO_SUPPORT_WITNESS.includes(u.id) ? {} : ARM_ROLES; WITNESS_PLAN[u.id].armRoles = u.armRoles; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Host and co-host share Tử Tức at a stated branch, with none of the six malefics there or opposite and neither Tả Phù nor Lộc Tồn there: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and one of the six malefics of the end tail is in Tử Tức: EXCLUDED.',
    opposite_only_malefic: 'The pair holds; a malefic of the end tail sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
    unresolved_support: 'The pair holds with Tả Phù or Lộc Tồn in Tử Tức and no malefic there or opposite: J2:621 破殺 / J2:625 主孤…諸殺 cannot be evaluated: UNRESOLVED, withheld.',
    wrong_host: 'The host star is not in Tử Tức: the unit does not apply.',
    wrong_cohost: 'The host is in Tử Tức with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Tử Tức: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
