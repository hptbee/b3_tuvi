// Điền Trạch (田宅宮) batch 1: the two Liêm Trinh pair clauses read from the Liêm Trinh entry, J2:772. AI domain research by Claude
// (claude-opus-5-5) following the independent shortlist audit (D:\tb\out3, batch 19); not a human, expert or owner decision; not a
// release. New immutable packet; helpers come from ../v3-p2-palace-units-lib/lib.mjs.
//
// Release precondition H4 (audit): the supporting-star lines of the same 田宅宮 section (J2:780-788) are encoded as CO-1 arms, the way
// the Quan Lộc r2 packet did it. Each arm fires only when that supporting star sits in Điền Trạch (host-gated):
//   J2:780 文昌…加羊陀火鈴空劫敗祖; J2:781 文曲…同羊陀火鈴空劫湊有進有退; J2:782 左輔…加羊陀火鈴空劫退祖，田地少;
//   J2:783 祿存…加羊陀火鈴空劫田宅少 -> Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn + one of the six in Điền Trạch: EXCLUDED
//          (host gate B3-ADJ-v1-016; opposite-only: under convention). The section has no Hữu Bật line.
//   J2:785 陀羅退祖辛勤度日 -> Đà La present, unconditional adverse verdict: EXCLUDED.
//   J2:787 鈴星退祖 -> Linh Tinh present, unconditional adverse verdict: EXCLUDED.
//   J2:786 火星獨守，退祖業…加空劫全無 -> Hỏa Tinh + Địa Không / Địa Kiếp: EXCLUDED; Hỏa Tinh otherwise: 獨守 (SOLO-DEF, not adopted)
//          beside main stars and 會吉星 (undefined set) are open: UNRESOLVED.
//   J2:784 擎羊入廟先破後成陷地加空劫退祖業 -> Kình Dương present: grade-keyed both ways (入廟 / 陷地), brightness leaf (R-GRADE, D-1): UNRESOLVED.
//   Not an arm: J2:788 鬥君 (annual, out of natal scope).
//
// Attachment (re-read against J2:766-779):
//  - J2:772 七殺同自置: own pair clause of the Liêm Trinh entry (Liêm Trinh + Thất Sát, Sửu/Mùi). The entry has no malefic tail and
//    the section has no Thất Sát entry (audit L2): only the CO-1 supporting-star arms apply.
//  - J2:772 天相同先無後有: own pair clause of the Liêm Trinh entry (Liêm Trinh + Thiên Tướng, Tý/Ngọ). The co-host Thiên Tướng entry
//    J2:777 reads this pair as 廉貞加羊陀火鈴空劫飄零祖業: an adverse verdict when any of the six is present, so it runs against the unit
//    (CO-1). Its 天相廟旺有分 opening is grade-keyed but favourable and solo-scoped.
//  - The Liêm Trinh opening 廉貞破祖 is solo-scoped (SCOPE-1 REPLACE beside the entry's own pair clauses) and is not encoded here.
//  - No grade-keyed adverse clause and no 耗 / 忌 / 空亡 operand in the Liêm Trinh or Thiên Tướng entries.
import { SAT6, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'dien_trach';
const { sp, or, and, unresolved, bright, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016';

function exclusion(tail, { hpo = false, dropCo1 = false, dropTail = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('van_xuong', W), sp('van_khuc', W), sp('ta_phu', W), sp('loc_ton', W)], 'SOURCE_STATED', [], W),
            malefics(SAT6, { hpo, conventions: tail ? [] : [ADJ], within: tail ? W : [...W, ADJ] })], 'SOURCE_STATED', [], W),
        sp('da_la', W),
        sp('linh_tinh', W),
        and([sp('hoa_tinh', W), malefics(['dia_khong', 'dia_kiep'], { hpo, within: [...W, ADJ] })], 'SOURCE_STATED', [], W),
        and([sp('hoa_tinh', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (!tail) return co1;
    const six = dropTail ? null : malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: tail.conventions, within: tail.conventions });
    const items = [six, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const GRADE_ARMS = [5];
function alternatives(tail) {
    const base = tail ? '$.items[1]' : '$';
    const alts = [];
    alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: tail ? '$.items[0]' : '$.items[0].items[1]', exclusion: clean(exclusion(tail, { hpo: true })) });
    if (tail?.conventions.includes('CO-1')) alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the co-host pair clause)', path: '$.items[0]', exclusion: clean(exclusion(tail, { dropTail: true })) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: base, exclusion: clean(exclusion(tail, { dropCo1: true })) });
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${base}.items[${k}]`, exclusion: clean(exclusion(tail, { dropArm: k })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1)', 'SOLO-DEF (獨守, J2:786: not adopted; the Hỏa Tinh arm is UNRESOLVED whenever the star is present)', 'RU.UNDEFINED_SET (吉星 not defined: J2:786)', 'EX-1 (the Liêm Trinh entry has no end tail: nothing to attach)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:780-787): J2:780-783 Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED (host gate B3-ADJ-v1-016); J2:785 Đà La 退祖辛勤度日 and J2:787 Linh Tinh 退祖 EXCLUDED; J2:786 Hỏa Tinh + 空劫 EXCLUDED, Hỏa Tinh otherwise UNRESOLVED (獨守 / 會吉星 open); J2:784 Kình Dương brightness leaf (R-GRADE, D-1 open) UNRESOLVED. J2:788 鬥君 is annual.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, tail, tailRule, tailLines, branches, notes }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains: ['PROPERTY'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(tail), alternatives: alternatives(tail), branches, notComputable: NOT_COMPUTABLE,
    arms: [...(tail ? [{ path: '$.items[0]', lines: tailLines, rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: [780, 781, 782, 783, 784, 785, 786, 787], rule: tail ? `${ARM_RULE} Arms naming a malefic are subsumed by the six-malefic exclusion.` : ARM_RULE }],
    notes, tailStars: tail ? SAT6 : [],
});
export const UNITS = [
    unit({ id: 'P2:liem_trinh:dien_trach:1', host: 'liem_trinh', cohost: 'that_sat', line: 772, clause: '七殺同自置', gloss: 'With Thất Sát: acquires property by own effort.', valence: 'FAVOURABLE',
        tail: null, branches: [2, 8],
        notes: 'Own pair clause of the Liêm Trinh entry (Liêm Trinh + Thất Sát, Sửu/Mùi). The entry has no malefic tail and the section has no Thất Sát entry, so the CO-1 supporting-star arms (J2:780-787) are the whole exclusion. Địa Không or Địa Kiếp alone in Điền Trạch is named by no line of this section for this pair and is not encoded.' }),
    unit({ id: 'P2:liem_trinh:dien_trach:2', host: 'liem_trinh', cohost: 'thien_tuong', line: 772, clause: '天相同先無後有', gloss: 'With Thiên Tướng: without property at first, with it later.', valence: 'MIXED',
        tail: { conventions: ['CO-1', ADJ] }, tailLines: [777], tailRule: 'CO-1 co-host Thiên Tướng pair clause 廉貞加羊陀火鈴空劫飄零祖業 (J2:777; host gate B3-ADJ-v1-016). The Liêm Trinh entry has no tail.', branches: [1, 7],
        notes: 'Own pair clause of the Liêm Trinh entry (Liêm Trinh + Thiên Tướng, Tý/Ngọ). The Thiên Tướng entry reads the same pair only with malefics (廉貞加羊陀火鈴空劫飄零祖業), encoded here as the exclusion; it is disclosed, never netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));

export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'];
const has = (f, list) => f.stars.some(s => list.includes(s));
const ARM_ROLES_ALL = { excluded_da_linh: [f => has(f, ['da_la', 'linh_tinh']), 'EXCLUDED'] };
const ARM_ROLES_OPEN = {
    unresolved_kinh_hoa: [f => has(f, ['kinh_duong', 'hoa_tinh']) && !has(f, ['da_la', 'linh_tinh', 'dia_khong', 'dia_kiep', ...SUPPORT]), 'UNRESOLVED'],
    excluded_support_malefic: [f => has(f, SUPPORT) && has(f, SAT6), 'EXCLUDED'],
    support_without_malefic: [f => has(f, SUPPORT) && !has(f, SAT6) && !f.oppositeStars.some(s => SAT6.includes(s)), 'APPLIES'],
    opposite_support_malefic: [f => has(f, SUPPORT) && !has(f, SAT6) && f.oppositeStars.some(s => SAT6.includes(s)), 'APPLIES_UNDER_CONVENTION'],
    khong_kiep_only: [f => has(f, ['dia_khong', 'dia_kiep']) && !has(f, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...SUPPORT]), 'APPLIES'],
};
for (const u of UNITS) { u.armRoles = u.tailStars.length ? ARM_ROLES_ALL : { ...ARM_ROLES_ALL, ...ARM_ROLES_OPEN }; WITNESS_PLAN[u.id].armRoles = u.armRoles; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Host and co-host share Điền Trạch at a stated branch, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and one of the six malefics of the co-host clause is in Điền Trạch: EXCLUDED.',
    opposite_only_malefic: 'The pair holds; a malefic sits only in the opposite palace. HOST_PLUS_OPPOSITE (B3-ADJ-v1-016) is decisive: APPLIES_UNDER_CONVENTION, never served.',
    excluded_da_linh: 'The pair holds with Đà La or Linh Tinh in Điền Trạch: J2:785 陀羅退祖辛勤度日 / J2:787 鈴星退祖 (CO-1 arm): EXCLUDED.',
    unresolved_kinh_hoa: 'The pair holds with Kình Dương (J2:784, grade-keyed) or Hỏa Tinh (J2:786, 獨守 / 吉星 open) in Điền Trạch and no excluding star: UNRESOLVED, withheld.',
    excluded_support_malefic: 'The pair holds with Văn Xương, Văn Khúc, Tả Phù or Lộc Tồn together with one of the six malefics in Điền Trạch (J2:780-783): EXCLUDED.',
    support_without_malefic: 'The pair holds with a supporting star in Điền Trạch but no malefic there or opposite: no arm fires, APPLIES.',
    opposite_support_malefic: 'The pair holds with a supporting star in Điền Trạch and a malefic only opposite: HOST_PLUS_OPPOSITE is decisive, APPLIES_UNDER_CONVENTION, never served.',
    khong_kiep_only: 'The pair holds with only Địa Không / Địa Kiếp among the malefics in Điền Trạch and no supporting star: no line names that case for this pair, APPLIES.',
    wrong_host: 'The host star is not in Điền Trạch: the unit does not apply.',
    wrong_cohost: 'The host is in Điền Trạch with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Điền Trạch: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
