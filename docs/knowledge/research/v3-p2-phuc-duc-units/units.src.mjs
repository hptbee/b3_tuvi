// Phúc Đức (福德宮) batch 1: four favourable pair clauses, J2:791, 796, 799. AI domain research by Claude (claude-opus-5-5) following the
// independent shortlist audit (D:\tb\out3, batches 1, 2 and 6); not a human, expert or owner decision; not a release. New immutable
// packet; helpers come from ../v3-p2-palace-units-lib/lib.mjs.
//
// Release precondition H4 (audit): the supporting-star lines of the same 福德宮 section (J2:806-816) are encoded as CO-1 arms, the way
// the Quan Lộc r2 packet did it. Each arm fires only when that supporting star sits in Phúc Đức (host-gated):
//   J2:806 文昌…陷地遇羊陀火鈴空劫，心身俱不得安靜 -> Văn Xương + one of the six + a 陷 grade: brightness leaf (R-GRADE, D-1 open), UNRESOLVED.
//   J2:807 左輔…加羊陀火鈴空劫辛勤; J2:808 右弼…見羊陀火鈴空劫，湊勞心欠安; J2:809 祿存…見羊陀火鈴空劫，心身不得寧靜
//          -> Tả Phù / Hữu Bật / Lộc Tồn + one of the six in Phúc Đức: EXCLUDED (host gate B3-ADJ-v1-016; opposite-only: under convention).
//   J2:811 擎羊…陷宮勞心欠力 (入廟動中有福; 獨守身心不安) -> Kình Dương with a 陷 grade: brightness leaf (R-GRADE), UNRESOLVED.
//   J2:812 陀羅…陷地奔馳 (獨守辛勤; 入廟有福祿) -> Đà La with a 陷 grade: brightness leaf (R-GRADE), UNRESOLVED.
//   J2:813 火星欠安勞力辛勤 -> Hỏa Tinh in Phúc Đức, unconditional adverse verdict: EXCLUDED.
//   J2:814 鈴星勞苦 -> Linh Tinh in Phúc Đức, unconditional adverse verdict: EXCLUDED.
//   Not an arm: J2:810 魁鉞 (no adverse verdict); J2:815 鬥君 and J2:816 歲君大小限 (annual / period, out of natal scope).
// Where the unit also carries the six-malefic exclusion (own or co-host end tail), every arm is subsumed by it and is kept only for
// traceability (never decisive). Thiên Đồng + Thiên Lương has no tail on either side, so there the arms are the whole exclusion.
//
// Attachment (re-read against J2:790-805):
//  - J2:791 天梁同享福: own pair clause of the Thiên Cơ entry (Thiên Cơ + Thiên Lương, Thìn/Tuất). End tail 加羊陀火鈴空劫奔走不得寧靜
//    (EX-1 entry-level). There is no Thiên Lương entry in this section (audit L2), so there is no co-host tail.
//  - J2:796 天梁同清閑快樂: own pair clause of the Thiên Đồng entry (Thiên Đồng + Thiên Lương, Dần/Thân). The Thiên Đồng entry has no tail
//    and there is no Thiên Lương entry: only the CO-1 supporting-star arms apply.
//  - J2:796 太陰同享福: own pair clause of the Thiên Đồng entry (Thiên Đồng + Thái Âm, Tý/Ngọ). No own tail; the co-host Thái Âm entry tail
//    加羊陀火鈴空劫，有憂有喜，不得安靜 (J2:799) runs against it (CO-1).
//  - J2:799 天同同安靜無憂: own pair clause of the Thái Âm entry (same pair, Thái Âm side). Own end tail (EX-1); the co-host Thiên Đồng
//    entry has none. The opening 太陰入廟享福快樂 is grade-keyed but favourable and solo-scoped; it does not run against the pair clause.
//  - Not fabricated pairs: Thiên Cơ–Thiên Lương (Thìn/Tuất), Thiên Đồng–Thiên Lương (Dần/Thân), Thiên Đồng–Thái Âm (Tý/Ngọ) are standard.
//  - J2:793 女人會吉星…加羊陀火鈴空劫忌耗 continues the Thái Dương entry (J2:792 ends with ，); it is not a section-level clause and none of
//    these units has Thái Dương.
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phuc_duc';
const { sp, or, and, bright, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016';

/** Exclusion tree; `tail` = { conventions } when the unit carries the six-malefic exclusion. Options build the alternatives. */
function exclusion(tail, { hpo = false, dropCo1 = false, dropTail = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('ta_phu', W), sp('huu_bat', W), sp('loc_ton', W)], 'SOURCE_STATED', [], W),
            malefics(SAT6, { hpo, conventions: tail ? [] : [ADJ], within: tail ? W : [...W, ADJ] })], 'SOURCE_STATED', [], W),
        sp('hoa_tinh', W),
        sp('linh_tinh', W),
        and([sp('van_xuong', W), malefics(SAT6, { hpo, within: [...W, ADJ] }), bright('van_xuong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('da_la', W), bright('da_la', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (!tail) return co1;
    const six = dropTail ? null : malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: tail.conventions, within: tail.conventions });
    const items = [six, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const GRADE_ARMS = [3, 4, 5];
function alternatives(tail) {
    const base = tail ? '$.items[1]' : '$';
    const alts = [];
    if (tail?.conventions.includes('EX-1')) alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the pair clause)', path: '$.items[0]', exclusion: clean(exclusion(tail, { dropTail: true })) });
    alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: tail ? '$.items[0]' : '$.items[0].items[1]', exclusion: clean(exclusion(tail, { hpo: true })) });
    if (tail?.conventions.includes('CO-1')) alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the co-host end tail)', path: '$.items[0]', exclusion: clean(exclusion(tail, { dropTail: true })) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: base, exclusion: clean(exclusion(tail, { dropCo1: true })) });
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${base}.items[${k}]`, exclusion: clean(exclusion(tail, { dropArm: k })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1)', 'SOLO-DEF (獨守, J2:811-812: not adopted; the Kình Dương / Đà La arms are UNRESOLVED whenever the star is present)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:806-814): J2:807-809 Tả Phù / Hữu Bật / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED (host gate B3-ADJ-v1-016); J2:813 Hỏa Tinh 欠安勞力辛勤 and J2:814 Linh Tinh 勞苦 EXCLUDED; J2:806 Văn Xương 陷地遇羊陀火鈴空劫, J2:811 Kình Dương 陷宮 and J2:812 Đà La 陷地 brightness leaves (R-GRADE, D-1 open) UNRESOLVED. J2:810 魁鉞 has no adverse verdict; J2:815-816 are annual / period lines.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, domains, tail, tailRule, tailLines, branches, notes }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains, kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(tail), alternatives: alternatives(tail), branches,
    notComputable: tail ? NOT_COMPUTABLE : [...NOT_COMPUTABLE, 'EX-1 (no end tail on either entry: nothing to attach)'],
    arms: [...(tail ? [{ path: '$.items[0]', lines: tailLines, rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: [806, 807, 808, 809, 811, 812, 813, 814], rule: tail ? `${ARM_RULE} Every arm is subsumed by the six-malefic exclusion (never decisive).` : ARM_RULE }],
    notes, tailStars: tail ? SAT6 : [],
});
const TC_TAIL = '加羊陀火鈴空劫奔走不得寧靜', TA_TAIL = '加羊陀火鈴空劫，有憂有喜，不得安靜';
export const UNITS = [
    unit({ id: 'P2:thien_co:phuc_duc:1', host: 'thien_co', cohost: 'thien_luong', line: 791, clause: '天梁同享福', gloss: 'With Thiên Lương: enjoys blessings.', valence: 'FAVOURABLE', domains: ['FORTUNE', 'WELLBEING'],
        tail: { conventions: ['EX-1', ADJ] }, tailLines: [791], tailRule: `EX-1 own end-of-entry tail ${TC_TAIL} (J2:791; host gate B3-ADJ-v1-016). No Thiên Lương entry in this section: no co-host tail.`, branches: [5, 11],
        notes: 'Own pair clause of the Thiên Cơ entry (Thiên Cơ + Thiên Lương, Thìn/Tuất). The section has no Thiên Lương entry, so no reciprocal clause exists.' }),
    unit({ id: 'P2:thien_dong:phuc_duc:1', host: 'thien_dong', cohost: 'thien_luong', line: 796, clause: '天梁同清閑快樂', gloss: 'With Thiên Lương: at leisure and content.', valence: 'FAVOURABLE', domains: ['WELLBEING'],
        tail: null, branches: [3, 9],
        notes: 'Own pair clause of the Thiên Đồng entry (Thiên Đồng + Thiên Lương, Dần/Thân). Neither the Thiên Đồng entry nor any Thiên Lương entry carries a tail, so the CO-1 supporting-star arms (J2:806-814) are the whole exclusion. Địa Không or Địa Kiếp alone in Phúc Đức is named by no line of this section and is not encoded.' }),
    unit({ id: 'P2:thien_dong:phuc_duc:2', host: 'thien_dong', cohost: 'thai_am', line: 796, clause: '太陰同享福', gloss: 'With Thái Âm: enjoys blessings.', valence: 'FAVOURABLE', domains: ['FORTUNE', 'WELLBEING'],
        tail: { conventions: ['CO-1', ADJ] }, tailLines: [799], tailRule: `CO-1 co-host Thái Âm end tail ${TA_TAIL} (J2:799; host gate B3-ADJ-v1-016). The Thiên Đồng entry has no tail.`, branches: [1, 7],
        notes: 'Own pair clause of the Thiên Đồng entry (Thiên Đồng + Thái Âm, Tý/Ngọ). The Thái Âm entry reads the same pair as 天同同安靜無憂 (P2:thai_am:phuc_duc:1): shown separately per selected star, never netted.' }),
    unit({ id: 'P2:thai_am:phuc_duc:1', host: 'thai_am', cohost: 'thien_dong', line: 799, clause: '天同同安靜無憂', gloss: 'With Thiên Đồng: calm and free of worry.', valence: 'FAVOURABLE', domains: ['WELLBEING'],
        tail: { conventions: ['EX-1', ADJ] }, tailLines: [799], tailRule: `EX-1 own end-of-entry tail ${TA_TAIL} (J2:799; host gate B3-ADJ-v1-016). The co-host Thiên Đồng entry has no tail.`, branches: [1, 7],
        notes: 'Own pair clause of the Thái Âm entry (Thái Âm + Thiên Đồng, Tý/Ngọ). The opening 太陰入廟享福快樂 is grade-keyed, favourable and solo-scoped; it is not encoded here. The Thiên Đồng entry reads the same pair as 太陰同享福 (P2:thien_dong:phuc_duc:2): shown separately, never netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));

// ---- Witness search plan (../v3-p2-palace-units-lib/tools/search-witnesses.mjs). Predicates run on the observed host facts after the
// pair pattern holds. SUPPORT: supporting stars a convention-free positive must not carry in Phúc Đức.
export const SUPPORT = ['van_xuong', 'ta_phu', 'huu_bat', 'loc_ton'];
const has = (f, list) => f.stars.some(s => list.includes(s));
const TAP = ['ta_phu', 'huu_bat', 'loc_ton'];
const ARM_ROLES_ALL = { excluded_hoa_linh: [f => has(f, ['hoa_tinh', 'linh_tinh']), 'EXCLUDED'] };
const ARM_ROLES_OPEN = {
    unresolved_kinh_da: [f => has(f, ['kinh_duong', 'da_la']) && !has(f, ['hoa_tinh', 'linh_tinh', ...TAP, 'van_xuong']), 'UNRESOLVED'],
    excluded_support_malefic: [f => has(f, TAP) && has(f, SAT6), 'EXCLUDED'],
    support_without_malefic: [f => has(f, SUPPORT) && !has(f, SAT6) && !f.oppositeStars.some(s => SAT6.includes(s)), 'APPLIES'],
    opposite_support_malefic: [f => has(f, TAP) && !has(f, SAT6) && f.oppositeStars.some(s => SAT6.includes(s)), 'APPLIES_UNDER_CONVENTION'],
    khong_kiep_only: [f => has(f, ['dia_khong', 'dia_kiep']) && !has(f, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...SUPPORT]), 'APPLIES'],
};
for (const u of UNITS) { u.armRoles = u.tailStars.length ? ARM_ROLES_ALL : { ...ARM_ROLES_ALL, ...ARM_ROLES_OPEN }; WITNESS_PLAN[u.id].armRoles = u.armRoles; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Host and co-host share Phúc Đức at a stated branch, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and one of the six malefics of the end tail is in Phúc Đức: EXCLUDED.',
    opposite_only_malefic: 'The pair holds; a malefic of the end tail sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
    excluded_hoa_linh: 'The pair holds with Hỏa Tinh or Linh Tinh in Phúc Đức: J2:813 火星欠安勞力辛勤 / J2:814 鈴星勞苦 (CO-1 arm): EXCLUDED.',
    unresolved_kinh_da: 'The pair holds with Kình Dương or Đà La in Phúc Đức: the 陷 grade arm of J2:811 / J2:812 needs D-1 brightness: UNRESOLVED, withheld.',
    excluded_support_malefic: 'The pair holds with Tả Phù, Hữu Bật or Lộc Tồn together with one of the six malefics in Phúc Đức (J2:807-809, CO-1 arm): EXCLUDED.',
    support_without_malefic: 'The pair holds with a supporting star in Phúc Đức but no malefic there or opposite: no arm fires, APPLIES.',
    opposite_support_malefic: 'The pair holds with Tả Phù, Hữu Bật or Lộc Tồn in Phúc Đức and a malefic only opposite: HOST_PLUS_OPPOSITE is decisive, APPLIES_UNDER_CONVENTION, never served.',
    khong_kiep_only: 'The pair holds with only Địa Không / Địa Kiếp among the malefics in Phúc Đức and no supporting star: no line of the section names that case for these stars, APPLIES.',
    wrong_host: 'The host star is not in Phúc Đức: the unit does not apply.',
    wrong_cohost: 'The host is in Phúc Đức with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Phúc Đức: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
