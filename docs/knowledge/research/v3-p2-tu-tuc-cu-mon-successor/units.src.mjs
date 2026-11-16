// Tử Tức (子女宮) Cự Môn + Thiên Cơ: NEW unit P2:cu_mon:tu_tuc:2, the full pair sub-clause of the Cự Môn entry J2:617
//   巨門入廟二入，先難後易，太陽同居一二子易養，加羊陀火鈴子少，天機同一人，有吉星同二人加空劫全無。
// AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a review; not a release. New immutable
// packet (add-only, FROZEN.sha256.json); no earlier packet is edited. Helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Why a new unit id. The released P2:cu_mon:tu_tuc:1 (../v3-p2-tu-tuc-units, batch 1) renders 天機同一人 but omits the limb that follows
// it, 有吉星同二人加空劫全無: with 吉星 the same entry gives two children, and 加空劫 gives none. It was READY with blockers []
// (../v3-p2-tu-tuc-units/tu-tuc-units.json, units.src.mjs:61-62), so a chart with a 吉星 member in Tử Tức serves 一人 against the limb.
// 吉星 is now defined by MDC-P2SETS/1#P2-JI (P2_DECISION_CONTRACT_SETS.md row S1, JI-B′). A same-ID source successor is refused for a
// released record (palaceSourceSuccessorProblem), so the encoding is a new id. This packet does not touch, withhold or withdraw :1.
//
// Operands (presence / co-host only, plus the AUTHORITY_V2 decisions of MDC-P2SETS/1, docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json):
//  - P2-JI (JI-B′, requires P2-KIAN): 吉星 members 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬 in Tử Tức MATCH. 祿存 and the main stars named
//    in a 諸吉星 list (J2:593, J2:623 紫微/天府) are the disclosed UNRESOLVED wider arm. The host (Cự Môn) and the co-host (Thiên Cơ) never
//    count. 化祿/化權/化科 stay under D-3 and are not members. 無吉 three-way rule: the 一人 reading needs no member and no wider-arm star.
//    The main-star wider arm cannot fire here: Cự Môn and Thiên Cơ share a palace only at Mão/Dậu, and a palace holds at most two main
//    stars, so no third main star (紫微/天府) can be in Tử Tức beside them. Disclosed; no leaf.
//  - P2-KIAN (KIAN-A modified): the tail verbs 加 are host-palace presence; a listed adverse star only in the opposite palace is never
//    dropped (exclusion $.items[1], UNRESOLVED). The two tam hợp palaces are not evaluated (disclosed).
//  - P2-KONG (KONG-A narrowed): the 空 of 加空劫全無 continues the 羊陀火鈴 list of the same entry (加羊陀火鈴子少 … 加空劫全無) and is read
//    as 地空; 空劫 is the pair 地空 / 地劫, read disjunctively. The Tuần/Triệt alternative (KONG-B; RU.MARKER refused) is disclosed, not encoded.
//  - P2-J2-604 (H5-A modified, S8): every Tử Tức reading carries the attributed J2:604 notice (conditions UNRESOLVED, never excluding).
//    Added to the three keys named in the brief because S8 mandates the notice on every Tử Tức reading and OD-REL-HD-01 binds J2-604 to it;
//    no luminary arm (neither host nor co-host is Thái Dương or Thái Âm).
// No brightness leaf (MDC-D1-D6/1#D1 does not reach palace units): the entry opening 巨門入廟二入，先難後易 is grade-keyed and solo-scoped,
// disclosed as not evaluated. No 耗, 忌, bare 殺 or 相生 operand.
//
// Exclusion layout: or([ $.items[0] in-palace six malefics (EX-1 tails 加羊陀火鈴子少 and 加空劫全無, J2:617; co-host tail J2:607): EXCLUDED,
//                        $.items[1] any of the six only in the opposite palace (B3-ADJ-v1-016 / P2-KIAN): UNRESOLVED,
//                        $.items[2] a P2-JI core member in Tử Tức: the 有吉星同二人 limb governs, EXCLUDED (EX-1; ENTRY_LEVEL alternative),
//                        $.items[3] 祿存 in Tử Tức: P2-JI wider arm and CO-1 own entry J2:627: UNRESOLVED ]).
//
// Line labels. The batch-1 packet cites J2:621/625 for 左輔/祿存 (a recorded LOW off-by-two defect). Verified against
// docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt (LF sha256 b824c61e…): 七殺 J2:621, 破軍 J2:622,
// 左輔 J2:623, 右弼 J2:624, 文昌 J2:625, 文曲 J2:626, 祿存 J2:627, 羊陀 J2:628, 火星 J2:629, 鈴星 J2:630, 魁鉞 J2:631, 鬥君 J2:632.
// Every line number in this packet uses the verified labels; build-units.mjs re-checks each cited line's text.
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tu_tuc';
export const FILE = 'tu-tuc-units-cm2.json';
export const K = { KIAN: 'MDC-P2SETS/1#P2-KIAN', JI: 'MDC-P2SETS/1#P2-JI', KONG: 'MDC-P2SETS/1#P2-KONG', J604: 'MDC-P2SETS/1#P2-J2-604' };
export const JI = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thien_ma'];
export const WIDER = ['loc_ton'];
export const ADJ = 'B3-ADJ-v1-016';
const W = ['CO-1'], TAIL = ['EX-1'];
const { sp, or, and, unresolved, pair } = trees(PALACE);

/** Verified line labels (text fragments re-checked against the pinned J2 text by build-units.mjs). */
export const LINE_CHECKS = {
    601: '凡看子女先看本宮星宿', 604: '專看刑殺守本宮', 607: '天機廟旺二人', 617: '巨門入廟二入',
    621: '七殺主孤', 622: '破軍入廟三人', 623: '左輔單居', 624: '右弼三人', 625: '文昌三人', 626: '文曲廟旺', 627: '祿存主孤',
    628: '羊陀陷宮孤單', 629: '火星逢吉', 630: '鈴星獨守', 631: '魁鉞單守', 632: '鬥君在子女宮',
};

function exclusion(drop = null) {
    const items = [];
    if (drop !== 'tail') items.push(or(SAT6.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: PALACE, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop === 'entry') items.push(and([or(JI.map(s => sp(s, TAIL)), 'SOURCE_STATED', [], TAIL), unresolved(['RU.UNDEFINED_SET'], TAIL)], 'PROJECT_CONVENTION', TAIL));
    else if (drop !== 'limb') items.push(or(JI.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'co1') items.push(or([and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W)], 'PROJECT_CONVENTION', W));
    return or(items);
}
const alternatives = () => [
    { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tails 加羊陀火鈴子少 / 加空劫全無 do not reach the 天機同 clause)', path: '$.items[0]', exclusion: clean(exclusion('tail')) },
    { convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated)', path: '$.items[1]', exclusion: clean(exclusion('opp')) },
    { convention: 'EX-1', alternative: 'ENTRY_LEVEL (有吉星同二人 read as a limb of the whole Cự Môn entry, not of the 天機同 pair: a competing count beside 一人, never netted, UNRESOLVED instead of EXCLUDED)', path: '$.items[2]', exclusion: clean(exclusion('entry')) },
    { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the Lộc Tồn wider-arm / own-entry arm)', path: '$.items[3]', exclusion: clean(exclusion('co1')) },
];
const arms = [
    { path: '$.items[0]', lines: [607, 617, 628, 629, 630], rule: 'EX-1 own entry tails 加羊陀火鈴子少 and 加空劫全無 (J2:617; together the six; host gate B3-ADJ-v1-016; 空 = 地空 under P2-KONG, 空劫 disjunctive): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp in Tử Tức EXCLUDE; the adverse reading 子少 / 全無 governs and is shown at full strength. Co-host Thiên Cơ tail 加羊陀火鈴空劫全無子 (J2:607) names the same six and is subsumed; so are the own entries J2:628 羊陀, J2:629 火星, J2:630 鈴星.' },
    { path: '$.items[1]', lines: [601, 617], rule: 'Opposite palace (P2-KIAN / B3-ADJ-v1-016; J2:601 次看對宮有沖刑否): any of the six only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: [617, 623, 624, 625, 626], rule: 'P2-JI core member (左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬) in Tử Tức: the limb 有吉星同二人 (J2:617) gives two children, so the 一人 reading does not apply (EXCLUDED; read at pair level, the 同 of 有吉星同 taken with the preceding 天機同). ENTRY_LEVEL alternative: UNRESOLVED. 左輔, 右弼, 文昌 and 文曲 also have their own count clauses in this section (J2:623-626); never netted.' },
    { path: '$.items[3]', lines: [627], rule: 'P2-JI wider arm: 祿存 in Tử Tức is UNRESOLVED (JI-B′); its own entry J2:627 祿存主孤宜庶出一螟蛉之子，加吉星有一人，加火星諸殺孤刑 also states its own verdict (CO-1; 諸殺 undefined): UNRESOLVED.' },
];
export const UNITS = [{
    id: 'P2:cu_mon:tu_tuc:2', host: 'cu_mon', cohost: 'thien_co', palace: PALACE, line: 617, clause: '天機同一人',
    gloss: 'With Thiên Cơ: one child (no auspicious star in the palace; with one, the same entry gives two).', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT',
    branches: [4, 10], keys: [K.J604, K.JI, K.KIAN, K.KONG],
    condition: pair('cu_mon', 'thien_co'), exclusion: exclusion(), alternatives: alternatives(), arms,
    notComputable: [
        'RU.UNDEFINED_SET (P2-JI wider arm: 祿存 UNRESOLVED; its own entry J2:627 and 諸殺 undefined)',
        'RU.MARKER (P2-KONG KONG-B: the Tuần/Triệt reading of 空 in 加空劫全無 is disclosed, refused as an operand)',
        'SCH.BRIGHTNESS (the entry opening 巨門入廟二入，先難後易 is grade-keyed and solo-scoped: not evaluated, disclosed)',
    ],
    notes: 'Successor in meaning (new id) of the released P2:cu_mon:tu_tuc:1, which encodes 天機同一人 without its limb 有吉星同二人加空劫全無 (J2:617). '
        + 'Pair sub-clause of the Cự Môn entry (Cự Môn + Thiên Cơ share a palace only at Mão/Dậu). 一人 is served only when no P2-JI member and no wider-arm star is in Tử Tức (無吉 three-way rule): '
        + 'a core member makes the 有吉星同二人 limb govern (EXCLUDED; the limb is attributed in the text); 祿存 alone is UNRESOLVED. '
        + 'Scope of 有吉星同二人 is ambiguous: read with the preceding 天機同 clause (pair level, encoded) or as a limb of the whole Cự Môn entry (ENTRY_LEVEL alternative: a competing count, UNRESOLVED); disclosed, never netted. '
        + 'The end tail 加空劫全無 (and the preceding 加羊陀火鈴子少) is read entry-level (EX-1) and shown at full strength (全無, no children), never as a certain prediction; the PAIR_LEVEL alternative is recorded. '
        + 'The Thiên Cơ entry reads the same pair as 巨門一人 (J2:607, agreeing count; the Ref001 unit P2:thien_co:tu_tuc:3) and has no 吉星 limb for it. '
        + 'The 太陽同居一二子易養 clause is a different pair (Cự Môn + Thái Dương, CSI-D-029) and is not used. The opening 巨門入廟二入，先難後易 is grade-keyed and solo-scoped; not encoded. '
        + 'Section notices: J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604, S8; conditions UNRESOLVED, never excluding; no luminary arm for this pair) are shown beside the reading. '
        + 'Release requires an owner-authorized withdrawal of P2:cu_mon:tu_tuc:1 (no governed withdraw / re-register path exists); this packet does not perform or imply one.',
}];
export const NOT_AUTHORED = [
    { palace: PALACE, cell: 'tu_tuc:cu_mon', line: 617, clause: '有吉星同二人', reason: 'The two-children limb is not authored as its own served unit: its scope (pair 天機同 or the whole Cự Môn entry) is ambiguous, and with 左輔/右弼/文昌/文曲 present their own count clauses (J2:623-626) compete (CO-1), so only 天魁/天鉞/天馬 could decide it. It is encoded here as exclusion $.items[2] of the 一人 reading and attributed in the text. A separate unit would need its own research packet and review.' },
];
export const WITNESS_PLAN = UNITS.map(u => u.id);

// ---- Witness search plan (tools/search-witnesses.mjs). role = [predicate(f, ms), expected intrinsic result].
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const seat = (f, ms) => ms.length === 2 && ms.includes(u.host) && ms.includes(u.cohost);
    const quiet = f => !has(f.stars, [...SAT6, ...JI, ...WIDER]) && !has(f.oppositeStars, SAT6);
    u.roles = {
        positive: [(f, ms) => seat(f, ms) && quiet(f), 'APPLIES'],
        tail_excluded: [(f, ms) => seat(f, ms) && has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']) && !has(f.stars, JI), 'EXCLUDED'],
        kong_kiep_excluded: [(f, ms) => seat(f, ms) && has(f.stars, ['dia_khong', 'dia_kiep']) && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...JI]), 'EXCLUDED'],
        opposite_only: [(f, ms) => seat(f, ms) && !has(f.stars, [...SAT6, ...JI, ...WIDER]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        ji_core_two_children: [(f, ms) => seat(f, ms) && has(f.stars, JI) && !has(f.stars, [...SAT6, ...WIDER]) && !has(f.oppositeStars, SAT6), 'EXCLUDED'],
        // The released :1 tree withholds Tả Phù (its CO-1 arm), so the defect shows on a core member other than Tả Phù.
        ji_core_without_ta_phu: [(f, ms) => seat(f, ms) && has(f.stars, JI.filter(s => s !== 'ta_phu')) && !has(f.stars, [...SAT6, ...WIDER, 'ta_phu']) && !has(f.oppositeStars, SAT6), 'EXCLUDED'],
        ji_wider_loc_ton: [(f, ms) => seat(f, ms) && f.stars.includes('loc_ton') && !has(f.stars, [...SAT6, ...JI]) && !has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
        other_seat: [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost), 'DOES_NOT_APPLY'],
    };
}
export const ROLE_WHY = (u, role) => ({
    positive: 'Cự Môn and Thiên Cơ share Tử Tức; no P2-JI member, no Lộc Tồn and none of the six malefics in the palace, none of the six opposite: APPLIES (一人).',
    tail_excluded: 'The pair holds and Kình Dương, Đà La, Hỏa Tinh or Linh Tinh is in Tử Tức: the tail 加羊陀火鈴子少 governs, EXCLUDED.',
    kong_kiep_excluded: 'The pair holds and Địa Không or Địa Kiếp is in Tử Tức (no other malefic, no core 吉星): the tail 加空劫全無 governs (P2-KONG), EXCLUDED.',
    opposite_only: 'The pair holds, nothing of the exclusion is in the palace, but one of the six sits only in the opposite palace: never dropped (P2-KIAN), UNRESOLVED.',
    ji_core_two_children: 'The pair holds with a P2-JI core member in Tử Tức and no malefic in the palace or opposite: the limb 有吉星同二人 governs, EXCLUDED.',
    ji_core_without_ta_phu: 'The pair holds with a P2-JI core member other than Tả Phù (Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt or Thiên Mã) in Tử Tức and no malefic in the palace or opposite: the limb 有吉星同二人 governs, EXCLUDED (the released :1 tree APPLIES here).',
    ji_wider_loc_ton: 'The pair holds with Lộc Tồn (P2-JI wider arm; own entry J2:627) as the only candidate 吉星 and no malefic: UNRESOLVED.',
    wrong_host: 'Cự Môn is not in Tử Tức: DOES_NOT_APPLY.',
    other_seat: 'Cự Môn is in Tử Tức without Thiên Cơ: DOES_NOT_APPLY.',
}[role]);
