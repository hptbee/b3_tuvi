// Tử Tức (子女宮), decision-gated cell tu_tuc:thien_tuong: the Thiên Tướng solo opening J2:618
// 天相無羊陀火鈴同有二子成器 with its 有殺 limb (J2:618) and the entry end tail 見羊陀火鈴空劫必克 (J2:619).
// AI domain research by Claude (claude-opus-5-5), every filter re-checked by hand against the exact characters of J2:600-632;
// not a human, expert or owner decision; not a release. New immutable packet beside the frozen batch-1 packet
// (../v3-p2-tu-tuc-units). The CO-1 supporting-star arms are batch 1's (Tả Phù, Lộc Tồn UNRESOLVED) with the line numbers corrected to
// the pinned text (左輔 J2:623, 祿存 J2:627; batch 1's README records 621/625 as a known LOW defect). The solo seat gate (SCOPE-1, D-8a S1)
// is the Điền Trạch batch-4 form.
//
// Encoding depends on AI recommendations under MDC-P2SETS/1 that are NOT active on this branch (RECOMMENDED_DECISIONS.md, the
// adversarial records in chinhtinh-decisions-2-records). The unit is READY_PENDING_DECISION (see build-units.mjs):
//  - P2-SHA (SHA-A narrowed; requires P2-SISHA): 有殺 is a bare 殺 directly after 有 with no star list -> MATCH on the 四殺 members
//    (擎羊, 陀羅, 火星, 鈴星) in the palace; 七殺, 地空, 地劫, 劫殺 UNRESOLVED. Encoded as items[1].
//  - P2-SISHA (presence scope): a 四殺 member must sit in Tử Tức itself; one reaching only from the opposite palace is UNRESOLVED.
//    The opening's own 無羊陀火鈴同 (items[0]) is evaluated in that form. 空劫 are not 四殺 members; they are evaluated as their own
//    terms of the end tail. The adversarial condition (S2/S3/S6 overlap): each clause is evaluated separately; a member is not counted
//    twice for a verdict and a NO_MATCH on one term never suppresses the other.
//  - P2-KIAN (KIAN-A modified): the end-tail 見 is a bare tail verb = presence in the host palace. Adversarial condition S7: in Tử Tức
//    the J2:601 對宮 instruction (次看對宮有沖刑否) is a named zone, so a listed adverse star sitting only in the opposite palace is never
//    dropped: it evaluates UNRESOLVED (the hpo rewrite is the primary tree, not an alternative).
//  - P2-J2-604 (H5-A modified): every Tử Tức reading carries the attributed J2:604 notice (必然絕祀 verbatim, the 必然 / 恐 contrast kept,
//    conditions UNRESOLVED, never excluding); the luminary arms do not reach Thiên Tướng (thai_am / thai_duong only).
//  - The existing OD-H5-SCOPE-01 J2:601 notice (T-D) stays beside the reading; under the SHA carve-out its 殺 stays UNRESOLVED.
// No 吉, 耗, bare 空, 相生/製 or Hóa operand occurs in J2:618-619, so P2-JI, P2-HAO, P2-KONG, P2-XIANGSHENG-ZHI and MDC-D3/1#L-10 are not
// blockers. 昌曲左右 (J2:619) is an explicit list in a pair clause not encoded here.
//
// Attachment (re-read against J2:618-619): 天相無羊陀火鈴同有二子成器，有殺先招祀子居長，親生一二子，紫微同如昌曲左右有三四人，
// 武曲同有三人，見羊陀火鈴空劫必克，宜偏室生。 The opening reading is 天相無羊陀火鈴同有二子成器 (two children who come to something,
// without Kình Dương, Đà La, Hỏa Tinh, Linh Tinh together). Its contrasting limb 有殺先招祀子居長，親生一二子 (with 殺: first take an adopted
// heir as the eldest, then one or two of one's own) is a different reading on a different condition: it is the reason the opening
// does not apply when 殺 is present, and it is carried as items[1], disclosed in full, never dropped (see NOT_AUTHORED for why it is not
// a separate unit). The end tail 見羊陀火鈴空劫必克，宜偏室生 follows the two pair clauses; it is read entry-level (EX-1, the wider
// reading), with the PAIR_LEVEL alternative recorded. Pair clauses 紫微同 / 武曲同 govern those seats (SCOPE-1 REPLACE); the entry has no
// 廉貞 clause, so the Liêm Trinh seat (Tý/Ngọ) is UNRESOLVED.
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tu_tuc';
const { sp, or, and, unresolved, malefics } = trees(PALACE);
const W = ['CO-1'], S1 = ['SCOPE-1'];
export const SISHA = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
export const SHA_OPEN = ['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat'];

function exclusion({ dropTail = false, dropCo1 = false } = {}) {
    // [0] own opening condition 無羊陀火鈴同 (SOURCE_STATED; SISHA presence scope: opposite-only member UNRESOLVED).
    const opening = malefics(SISHA, { hpo: true });
    // [1] 有殺 (SHA-A narrowed): 四殺 members MATCH; 七殺 / 地空 / 地劫 / 劫殺 UNRESOLVED.
    const sha = or([
        or(SISHA.map(s => sp(s))),
        and([or(SHA_OPEN.map(s => sp(s))), unresolved(['RU.UNDEFINED_SET'])]),
    ]);
    // [2] end tail 見羊陀火鈴空劫必克 (EX-1 entry-level; KIAN bare tail 見 = host presence, J2:601 對宮 named zone -> opposite-only UNRESOLVED).
    const tail = dropTail ? null : malefics(SAT6, { hpo: true, origin: 'PROJECT_CONVENTION', conventions: ['EX-1'], within: ['EX-1'] });
    // [3] CO-1 supporting-star arms (J2:623 左輔 見破殺, J2:627 祿存 主孤…諸殺): UNRESOLVED when present.
    const co1 = dropCo1 ? null : or([
        and([sp('ta_phu', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
    ], 'PROJECT_CONVENTION', ['CO-1']);
    return or([opening, sha, tail, co1].filter(Boolean));
}
// Main stars that can share Tử Tức with Thiên Tướng, and those the entry reads in its own pair clauses (SCOPE-1 REPLACE).
export const COHOSTS = ['tu_vi', 'vu_khuc', 'liem_trinh'];
export const LISTED = ['tu_vi', 'vu_khuc'];
const OPEN = COHOSTS.filter(s => !LISTED.includes(s));
const condition = or([
    m({ op: 'host_stars', target: PALACE, stars: ['thien_tuong'], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1),
    ...OPEN.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: ['thien_tuong', s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1)),
], 'PROJECT_CONVENTION', S1);
const alternatives = () => [
    { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: 'thien_tuong' } },
    { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail 見羊陀火鈴空劫必克 binds only the 武曲同 clause)', path: '$.items[2]', exclusion: clean(exclusion({ dropTail: true })) },
    { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[3]', exclusion: clean(exclusion({ dropCo1: true })) },
];
export const DECISION_BLOCKERS = ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA'];
export const UNITS = [{
    id: 'P2:thien_tuong:tu_tuc:1', host: 'thien_tuong', cohost: null, palace: PALACE, line: 618, clause: '天相無羊陀火鈴同有二子成器',
    gloss: 'Thiên Tướng (alone), without Kình Dương, Đà La, Hỏa Tinh or Linh Tinh together: two children who come to something.',
    valence: 'FAVOURABLE', domains: ['CHILDREN'], kind: 'SOLO_OPENING', condition, exclusion: exclusion(), alternatives: alternatives(),
    branches: [2, 4, 6, 8, 10, 12],
    notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'RU.UNDEFINED_SET (有殺 七殺/地空/地劫/劫殺 arm UNRESOLVED under SHA-A; 破殺 J2:623, 諸殺 J2:627)'],
    arms: [
        { path: '$.items[0]', lines: [618], rule: 'Own opening condition 無羊陀火鈴同 (J2:618): a 四殺 member in Tử Tức EXCLUDES; one only in the opposite palace is UNRESOLVED (P2-SISHA presence scope).' },
        { path: '$.items[1]', lines: [618], rule: 'Contrasting limb 有殺先招祀子居長，親生一二子 (J2:618; P2-SHA, SHA-A narrowed): bare 殺 after 有 = 四殺 members in Tử Tức (EXCLUDED: the 有殺 reading governs); 七殺, 地空, 地劫, 劫殺 present: UNRESOLVED.' },
        { path: '$.items[2]', lines: [619], rule: 'EX-1 entry end tail 見羊陀火鈴空劫必克，宜偏室生 (J2:619; P2-KIAN bare tail 見 = host presence): the six in Tử Tức EXCLUDE; in the opposite palace only: UNRESOLVED (J2:601 對宮 named zone, adversarial condition S7). PAIR_LEVEL alternative recorded.' },
        { path: '$.items[3]', lines: [623, 624, 625, 626, 627, 628, 629, 630], rule: 'CO-1 supporting-star arms (J2:623-630): J2:623 Tả Phù 見破殺… (破殺 a compound, no adopted identity) and J2:627 Lộc Tồn 主孤…諸殺 UNRESOLVED when present; J2:624-626 and 628-630 subsumed by the six-malefic exclusion or favourable/annual (J2:631 魁鉞 favourable, J2:632 鬥君 annual).' },
    ],
    notes: 'Opening of the Thiên Tướng entry (J2:618); Thiên Tướng is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. Solo-scoped (SCOPE-1 REPLACE): the entry\'s own pair clauses 紫微同如昌曲左右有三四人 and 武曲同有三人 govern Tử Vi and Vũ Khúc; no variant for Liêm Trinh: that seat is UNRESOLVED. The contrasting limb 有殺先招祀子居長，親生一二子 is kept whole and disclosed beside the reading. The end tail 見羊陀火鈴空劫必克，宜偏室生 (certain 克 in the source) is the exclusion; health/fertility wording is a classical tendency, never a certain prediction. Section lines: J2:601 is shown as the attributed OD-H5-SCOPE-01 (T-D) companion notice (its 殺 stays UNRESOLVED: SHA carve-out); J2:604 is shown as the attributed P2-J2-604 notice on every Tử Tức reading (必然絕祀 verbatim, conditions UNRESOLVED, never excluding); its luminary arms reach only Thái Âm / Thái Dương. Decision-gated: READY_PENDING_DECISION on P2-SHA, P2-SISHA, P2-KIAN, P2-J2-604 (MDC-P2SETS/1, not active on this branch).',
    tailStars: SAT6,
}];
export const NOT_AUTHORED = [
    { cell: 'tu_tuc:thien_tuong', line: 618, clause: '有殺先招祀子居長，親生一二子', reason: 'Not a separate unit: its condition (有殺 = 四殺 members in Tử Tức under P2-SHA) is always met by a star the entry end tail 見羊陀火鈴空劫必克 (J2:619, EX-1 entry-level) names, so the limb would evaluate EXCLUDED on every chart where it holds; only the PAIR_LEVEL alternative would release it, and that attachment is not settled. Kept whole as exclusion arm $.items[1] of P2:thien_tuong:tu_tuc:1 and disclosed in the cohort copy.' },
    { cell: 'tu_tuc:thien_tuong', line: 619, clause: '紫微同如昌曲左右有三四人', reason: 'Pair clause, not the remaining cell: 如 conditions it on 昌曲左右 (explicit list, but count wording 三四人 with 如 not encoded here); out of this task\'s scope.' },
    { cell: 'tu_tuc:thien_tuong', line: 619, clause: '武曲同有三人', reason: 'Pair clause, not the remaining cell; out of this task\'s scope.' },
];
// ---- Witness search plan (tools/search-witnesses.mjs). Predicates on the observed Tử Tức facts (f) and its main stars (ms).
// role = [predicate, registeredToday, expected]. registeredToday = the result the registered path computes today (decisions NOT active: every result of a READY_PENDING_DECISION unit, positive or
// negative, is withheld as UNRESOLVED, P2_DECISION_PENDING; applicability.js); expected = the intrinsic result of the encoded tree (verified by
// tools/search-witnesses.mjs with a READY overlay).
export const SUPPORT = ['ta_phu', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
const seat = ms => ms.length === 1 && ms[0] === 'thien_tuong';
const c6 = f => !has(f.stars, SAT6), o6 = f => has(f.oppositeStars, SAT6), sup = f => has(f.stars, SUPPORT), ks = f => f.stars.includes('kiep_sat');
const clean6 = f => c6(f) && !o6(f) && !sup(f) && !ks(f);
for (const u of UNITS) u.roles = {
    positive: [(f, ms) => seat(ms) && clean6(f), 'UNRESOLVED', 'APPLIES'],
    excluded_sisha_member: [(f, ms) => seat(ms) && has(f.stars, SISHA), 'UNRESOLVED', 'EXCLUDED'],
    excluded_khong_kiep: [(f, ms) => seat(ms) && !has(f.stars, SISHA) && has(f.stars, ['dia_khong', 'dia_kiep']), 'UNRESOLVED', 'EXCLUDED'],
    unresolved_kiep_sat: [(f, ms) => seat(ms) && c6(f) && !o6(f) && !sup(f) && ks(f), 'UNRESOLVED', 'UNRESOLVED'],
    opposite_only_malefic: [(f, ms) => seat(ms) && c6(f) && o6(f) && !sup(f) && !ks(f), 'UNRESOLVED', 'UNRESOLVED'],
    unresolved_support: [(f, ms) => seat(ms) && c6(f) && !o6(f) && sup(f) && !ks(f), 'UNRESOLVED', 'UNRESOLVED'],
    listed_cohost: [(f, ms) => ms.includes('thien_tuong') && has(ms, LISTED), 'UNRESOLVED', 'DOES_NOT_APPLY'],
    open_cohost: [(f, ms) => ms.includes('thien_tuong') && has(ms, OPEN) && clean6(f), 'UNRESOLVED', 'UNRESOLVED'],
    wrong_host: [(f, ms) => !f.stars.includes('thien_tuong') && ms.length > 0, 'UNRESOLVED', 'DOES_NOT_APPLY'],
};
export const ROLE_WHY = (u, role) => ({
    positive: 'Thiên Tướng alone in Tử Tức, none of the six malefics there or opposite, no Kiếp Sát, Tả Phù or Lộc Tồn: the encoded tree APPLIES.',
    excluded_sisha_member: 'Decided operand firing (P2-SISHA / P2-SHA): a 四殺 member (Kình Dương, Đà La, Hỏa Tinh or Linh Tinh) in Tử Tức: 無羊陀火鈴 fails and the 有殺 limb governs: EXCLUDED.',
    excluded_khong_kiep: 'Decided operand firing (P2-KIAN, bare tail 見 = host presence): Địa Không or Địa Kiếp in Tử Tức with no 四殺 member: the end tail 見…空劫必克 governs: EXCLUDED (the 有殺 UNRESOLVED arm for 地空/地劫 is dominated).',
    unresolved_kiep_sat: 'Decided operand firing (P2-SHA, UNRESOLVED arm): Kiếp Sát (劫殺) in Tử Tức and no excluding star: whether it is the 殺 of 有殺 is not decided: UNRESOLVED.',
    opposite_only_malefic: 'Decided operand firing (P2-KIAN with the J2:601 對宮 named zone; P2-SISHA presence scope): a listed malefic only in the opposite palace is never dropped: UNRESOLVED.',
    unresolved_support: 'Tả Phù or Lộc Tồn in Tử Tức (CO-1 arms J2:623 破殺, J2:627 主孤…諸殺 cannot be evaluated): UNRESOLVED.',
    listed_cohost: 'Thiên Tướng shares Tử Tức with Tử Vi or Vũ Khúc, which the entry reads in its own pair clauses: SCOPE-1 REPLACE, the opening does not apply.',
    open_cohost: 'Thiên Tướng shares Tử Tức with Liêm Trinh, which the entry does not read: SCOPE-1 (D-8a) leaves that seat UNRESOLVED.',
    wrong_host: 'Thiên Tướng is not in Tử Tức: the unit does not apply.',
}[role]);
