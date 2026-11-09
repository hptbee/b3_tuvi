// Phu Thê (夫妻宮) decision-gated packet d2: the Thiên Đồng solo entry opening (J2:582), authorable only under the MDC-P2SETS/1 四殺
// decision (P2-SISHA, SISHA-A with presence scope). The tail verb is 加, so the 見 ruling P2-KIAN is not used. AI domain research by Claude
// (claude-opus-5-5) for the chinhtinh decisions-2 campaign; not a human, expert or owner decision; not a release; the decisions are
// RECOMMENDED, NOT ACTIVATED. New immutable packet beside the frozen Phu Thê packets ../v3-p2-phu-the-units and
// ../v3-p2-phu-the-units-2 (not extended). Helpers come from ../v3-p2-palace-units-lib/lib.mjs; the CO-1 supporting-star arms of
// J2:592-597 and the solo gate are batch 2's (release precondition H4), each arm UNRESOLVED when its star sits in Phu Thê.
//
// J2:582 天同遲娶諧老，夫宜長妻宜少，加四殺欠和生離，巨門同加四殺亦克，太陰同助美容，天梁同極美夫婦。
//  - Opening 天同遲娶諧老，夫宜長妻宜少 (FAVOURABLE), kept whole: late marriage, the couple grows old together; the husband should
//    be older, the wife younger.
//  - Tail 加四殺欠和生離 follows the opening directly, before any pair clause (EX-1 entry-level). 四殺 is decided by P2-SISHA:
//    擎羊 / 陀羅 / 火星 / 鈴星 (kinh_duong, da_la, hoa_tinh, linh_tinh) present IN Phu Thê -> EXCLUDED; a member that reaches Phu Thê
//    only from the opposite palace or the 三方 -> UNRESOLVED (the EX-2 zone arm; never silently dropped, per the S2/S7 conditions);
//    空劫, 忌 and 諸殺 are NOT members, so Địa Không / Địa Kiếp are not invented as exclusions. The tail's own adverse reading
//    欠和生離 is not served by this unit; it is disclosed in the editorial copy and never netted against the opening.
//  - J2:506 gradation (四殺加少者): the exclusion is "at least one member" only (加四殺 MATCH rule); no count-graded reading is encoded
//    or collapsed here, and the EXCLUDED result never states a count.
//  - Pair clauses 巨門同加四殺亦克 (adverse, Cự Môn pair), 太陰同助美容 and 天梁同極美夫婦 are separate readings, not encoded here.
//    Every possible co-host of Thiên Đồng (Thái Âm Tý/Ngọ, Cự Môn Sửu/Mùi, Thiên Lương Dần/Thân) is named by the entry, so the
//    SCOPE-1 solo gate alone applies (DOES_NOT_APPLY for each pair).
//  - No grade, 耗, 忌, 空亡, 吉 or Hóa operand in the opening or its tail: no D-1 / L-10 / HAO / KONG / JI key is needed.
import { SAT6, trees, clean, m } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phu_the';
const { sp, or, and, unresolved, bright } = trees(PALACE);
const W = ['CO-1'], GR = [...W, 'R-GRADE'], S1 = ['SCOPE-1'];
export const SISHA = SAT6.slice(0, 4);
const KK = ['dia_khong', 'dia_kiep'];
export const DECISIONS = { SISHA: 'MDC-P2SETS/1#P2-SISHA' };
const gradeArm = s => and([sp(s, W), bright(s, GR)], 'PROJECT_CONVENTION', ['R-GRADE'], W);
const openArm = (stars, conv) => and([stars.length === 1 ? sp(stars[0], W) : or(stars.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(conv, W)], 'SOURCE_STATED', [], W);
const taHuuKK = () => and([or(['ta_phu', 'huu_bat'].map(s => sp(s, W)), 'SOURCE_STATED', [], W), or(KK.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W);
// J2:592 加羊陀火鈴空劫深忌: Văn Xương with any of the six malefics in Phu Thê, at any grade. Its strength (深忌) and grade interplay
// (不宜陷地) need D-1, so the arm is UNRESOLVED (review a9ca1fa20307ac425: the arm was gated only at hãm địa).
const vxSat6 = () => and([sp('van_xuong', W), or(SAT6.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['SCH.BRIGHTNESS'], W)], 'SOURCE_STATED', [], W);
const GRADE_ARMS = [0, 3, 4, 5, 6];
const TAIL_C = ['EX-1'], ZONE_C = ['EX-2'];
/** 加四殺 under P2-SISHA presence scope: a member in Phu Thê EXCLUDES; a member only elsewhere in tam phương tứ chính is UNRESOLVED. */
function sishaTail({ dropZone = false } = {}) {
    const host = or(SISHA.map(s => sp(s, [...TAIL_C, ...ZONE_C])), 'SOURCE_STATED', [], [...TAIL_C, ...ZONE_C]);
    if (dropZone) return or([host], 'PROJECT_CONVENTION', TAIL_C);
    const zone = and([or(SISHA.map(s => m({ op: 'tam_phuong_tu_chinh', target: PALACE, starIds: [s] }, 'SOURCE_STATED', [], ZONE_C)), 'PROJECT_CONVENTION', [], ZONE_C), unresolved(ZONE_C, ZONE_C)], 'PROJECT_CONVENTION', ZONE_C);
    return or([host, zone], 'PROJECT_CONVENTION', TAIL_C);
}
function exclusion({ dropCo1 = false, dropTail = false, dropArm = null, dropZone = false } = {}) {
    const arms = [
        gradeArm('van_xuong'), openArm(['van_khuc'], ['RU.UNDEFINED_SET']), openArm(['loc_ton'], ['RU.UNDEFINED_SET']),
        gradeArm('kinh_duong'), gradeArm('da_la'), gradeArm('hoa_tinh'), gradeArm('linh_tinh'), taHuuKK(), vxSat6(),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    const items = [dropTail ? null : sishaTail({ dropZone }), co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
function alternatives(host) {
    return [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } },
        { convention: 'EX-1', alternative: 'NO_TAIL (the 加四殺 tail does not reach the opening; never adopted: the tail follows the opening directly)', path: '$.items[0]', exclusion: clean(exclusion({ dropTail: true })) },
        { convention: 'EX-2', alternative: 'NO_ZONE (ZONE_TO_HOST: a 四殺 member only in the opposite palace or 三方 is ignored; rejected by P2-SISHA presence scope and P2-KIAN, recorded only)', path: '$.items[0].items[1]', exclusion: clean(exclusion({ dropZone: true })) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: clean(exclusion({ dropCo1: true })) },
        ...GRADE_ARMS.map(k => ({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `$.items[1].items[${k}]`, exclusion: clean(exclusion({ dropArm: k })) })),
    ];
}
export const LISTED_COHOSTS = ['thai_am', 'cu_mon', 'thien_luong'];
const NOT_COMPUTABLE = ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SCH.BRIGHTNESS (profile or table not approved: D-1; J2:592, 596, 597)', 'RU.UNDEFINED_SET (忌星 needs D-3; 截路空亡 not adopted; 相生 / 吉星 undefined: J2:593, 594, 595)',
    'EX-2 (P2-SISHA presence scope: a 四殺 member only in the opposite palace or 三方 is UNRESOLVED, never dropped)', 'EX-1 (J2:506 四殺 count gradation not collapsed: no count-graded reading is encoded; EXCLUDED states no count)'];
const ARM_LINES = [592, 593, 594, 595, 596, 597];
const ARM_RULE = 'CO-1 supporting-star arms (J2:592-597), each UNRESOLVED when the star is in Phu Thê: J2:592 Văn Xương 不宜陷地 (R-GRADE, D-1) and 加羊陀火鈴空劫深忌 (any grade, with one of the six malefics: UNRESOLVED pending D-1); J2:593 Văn Khúc 忌星 / 相生 (D-3, undefined set); J2:594 Lộc Tồn 截路空亡 / 相生 (空亡 not adopted, undefined set); J2:596 Kình Dương / Đà La 入廟…陷地早克 and J2:597 Hỏa Tinh / Linh Tinh 入廟…陷地刑克 (R-GRADE, D-1). J2:598 魁鉞 has no 刑克 verdict; J2:599 鬥君 is annual. J2:595 Tả Phù / Hữu Bật 諧老 runs the same way; its malefic limb 加羊陀火鈴空劫…宜年長剛強之妻 is open only for Không / Kiếp (the four 四殺 are already excluded): Tả / Hữu with Không / Kiếp in Phu Thê is UNRESOLVED.';
const TAIL_RULE = 'EX-1 entry-level tail 加四殺欠和生離 (J2:582, directly after the opening). P2-SISHA (SISHA-A, presence scope): members 擎羊 陀羅 火星 鈴星; at least one in Phu Thê EXCLUDES; a member only in the opposite palace or 三方 is UNRESOLVED (EX-2 zone arm; this is the P2-SISHA presence rule for the verb 加, independent of the 見 ruling P2-KIAN, which is therefore not a blocker); 空劫 / 忌 / 諸殺 are not members.';
export const UNITS = [{
    id: 'P2:thien_dong:phu_the:1', host: 'thien_dong', cohost: null, palace: PALACE, line: 582, clause: '天同遲娶諧老，夫宜長妻宜少',
    gloss: 'Thiên Đồng (alone): late marriage; the couple grows old together; the husband should be older and the wife younger.',
    valence: 'FAVOURABLE', domains: ['MARRIAGE', 'KIN'], kinRole: 'SPOUSE_KIN', kind: 'SOLO_OPENING',
    condition: m({ op: 'host_stars', target: PALACE, stars: ['thien_dong'], mode: 'exact' }, 'PROJECT_CONVENTION', S1),
    exclusion: exclusion(), alternatives: alternatives('thien_dong'), branches: [4, 5, 6, 10, 11, 12],
    notComputable: NOT_COMPUTABLE,
    arms: [{ path: '$.items[0]', lines: [582], rule: TAIL_RULE }, { path: '$.items[1]', lines: ARM_LINES, rule: ARM_RULE }],
    notes: 'Opening of the Thiên Đồng entry, kept whole with 夫宜長妻宜少. The tail 加四殺欠和生離 excludes it under P2-SISHA (four members in Phu Thê; opposite / 三方 only: UNRESOLVED); its adverse reading 欠和生離 is disclosed, never dropped or netted. The pair clauses 巨門同加四殺亦克, 太陰同助美容 and 天梁同極美夫婦 are separate readings. Solo-scoped (SCOPE-1 under D-8a): the entry names every possible co-host (thai_am, cu_mon, thien_luong), so each pair DOES_NOT_APPLY here. Decision-gated: READY_PENDING_DECISION on MDC-P2SETS/1#P2-SISHA only (recommended, not activated). P2-KIAN is not needed: the verb is 加, not 見, and the opposite / 三方 UNRESOLVED arm is the SISHA presence scope (independent of, and identical to, the KIAN host rule).',
    blockers: [DECISIONS.SISHA],
}];
export const NOT_AUTHORED = [];
export const SUPPORT = ['van_xuong', 'van_khuc', 'loc_ton', 'ta_phu', 'huu_bat'];
