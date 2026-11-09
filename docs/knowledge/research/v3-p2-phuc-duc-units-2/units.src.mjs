// Phúc Đức (福德宮) batch 2: four further pair clauses, J2:790, 801, 802, 805, one per new star × palace cell (Tử Vi, Cự Môn,
// Thiên Tướng, Phá Quân). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. New
// immutable packet (batch 1 v3-p2-phuc-duc-units is untouched); helpers from ../v3-p2-palace-units-lib/lib.mjs; same CO-1 supporting-star
// arms as batch 1 (J2:806-814, release precondition H4), re-read against the same lines.
//
// Attachment and filter re-checks (against J2:790-805):
//  - J2:790 破軍同勞心費力不安: own pair clause of the Tử Vi entry (Tử Vi + Phá Quân, Sửu/Mùi). The Tử Vi entry tail 加羊陀鈴空劫福薄
//    is mid-entry (天機同享福終身 follows) and lacks 火; it is applied entry-wide (EX-1, conservative). The co-host Phá Quân entry tail
//    加羊陀火鈴空劫操心，不得寧靜 (J2:805) runs against it too (CO-1); together they name all six. The Phá Quân entry reads the same pair the
//    other way (紫微同安樂, favourable): a disagreement inside the source, disclosed, never netted, and not encoded in this packet.
//  - J2:801 天機同心忙不安: own pair clause of the Cự Môn entry (Cự Môn + Thiên Cơ, Mão/Dậu). Own end tail 加羊陀火鈴空劫生平多憂 (EX-1);
//    co-host Thiên Cơ tail 加羊陀火鈴空劫奔走不得寧靜 (J2:791, CO-1). The Thiên Cơ entry reads the pair as 巨門同勞力欠安 (same polarity).
//  - J2:802 紫微同快樂: own pair clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). Own end tail 加羊陀火鈴空劫不得心靜 (EX-1);
//    co-host Tử Vi tail J2:790 (CO-1). The Tử Vi entry reads 天府天相同終身獲吉 (same polarity). 天機同 / 太陽同 of this entry are never
//    same-palace pairs with Thiên Tướng and are not encoded; the solo opening 天相安逸享福有壽 is not encoded (no solo support here).
//  - J2:805 廉貞同辛勤: own pair clause of the Phá Quân entry (Phá Quân + Liêm Trinh, Mão/Dậu). Own end tail 加羊陀火鈴空劫操心，不得寧靜
//    (EX-1); co-host Liêm Trinh 再加羊陀火鈴勞苦終身，末年如意 (J2:797, CO-1). The Liêm Trinh entry reads 破軍同不守靜，勞心費力 (same polarity).
//  - No grade-keyed clause (廟/旺/陷) in any host or co-host entry used here; no 耗/忌/空亡 operand in any applicable tail (J2:793 忌耗
//    belongs to Thái Dương, J2:798 耗忌 to Thiên Phủ); no 吉/貴/四殺 operand; no 見 zone tail.
//  - Not authored (blocked): Thái Dương (J2:793 忌耗 tail, fail closed), Vũ Khúc (J2:794 入廟 grade clause, D-1; 見火鈴 tail), Thất Sát
//    (J2:803 陷地 grade-keyed adverse clause, D-1), Thiên Phủ (J2:798 耗忌 tail), Thiên Lương (no entry).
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
const ZW_TAIL = '加羊陀鈴空劫福薄', PQ_TAIL = '加羊陀火鈴空劫操心，不得寧靜', CM_TAIL = '加羊陀火鈴空劫生平多憂', TC_TAIL = '加羊陀火鈴空劫奔走不得寧靜',
    TT_TAIL = '加羊陀火鈴空劫不得心靜', LT_TAIL = '再加羊陀火鈴勞苦終身，末年如意';
const BOTH = { conventions: ['EX-1', 'CO-1', ADJ] };
export const UNITS = [
    unit({ id: 'P2:tu_vi:phuc_duc:1', host: 'tu_vi', cohost: 'pha_quan', line: 790, clause: '破軍同勞心費力不安', gloss: 'With Phá Quân: toils in mind and body, without ease.', valence: 'UNFAVOURABLE', domains: ['WELLBEING'],
        tail: BOTH, tailLines: [790, 805], tailRule: `EX-1 own tail ${ZW_TAIL} (J2:790, mid-entry, applied entry-wide) and CO-1 co-host Phá Quân end tail ${PQ_TAIL} (J2:805); together the six malefics (host gate B3-ADJ-v1-016).`, branches: [2, 8],
        notes: 'Own pair clause of the Tử Vi entry (Tử Vi + Phá Quân, Sửu/Mùi). The Phá Quân entry reads the same pair as 紫微同安樂 (favourable): the two entries disagree; each is shown only for its own selected star and never netted.' }),
    unit({ id: 'P2:cu_mon:phuc_duc:1', host: 'cu_mon', cohost: 'thien_co', line: 801, clause: '天機同心忙不安', gloss: 'With Thiên Cơ: a busy mind, without ease.', valence: 'UNFAVOURABLE', domains: ['WELLBEING'],
        tail: BOTH, tailLines: [801, 791], tailRule: `EX-1 own end tail ${CM_TAIL} (J2:801) and CO-1 co-host Thiên Cơ end tail ${TC_TAIL} (J2:791) (host gate B3-ADJ-v1-016).`, branches: [4, 10],
        notes: 'Own pair clause of the Cự Môn entry (Cự Môn + Thiên Cơ, Mão/Dậu). The Thiên Cơ entry reads the same pair as 巨門同勞力欠安 (same polarity): shown separately, never netted.' }),
    unit({ id: 'P2:thien_tuong:phuc_duc:1', host: 'thien_tuong', cohost: 'tu_vi', line: 802, clause: '紫微同快樂', gloss: 'With Tử Vi: content and joyful.', valence: 'FAVOURABLE', domains: ['WELLBEING'],
        tail: BOTH, tailLines: [802, 790], tailRule: `EX-1 own end tail ${TT_TAIL} (J2:802) and CO-1 co-host Tử Vi tail ${ZW_TAIL} (J2:790) (host gate B3-ADJ-v1-016).`, branches: [5, 11],
        notes: 'Own pair clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). The Tử Vi entry reads 天府天相同終身獲吉 (same polarity): shown separately, never netted. The opening 天相安逸享福有壽 is a separate reading and is not merged here.' }),
    unit({ id: 'P2:pha_quan:phuc_duc:1', host: 'pha_quan', cohost: 'liem_trinh', line: 805, clause: '廉貞同辛勤', gloss: 'With Liêm Trinh: hard toil.', valence: 'UNFAVOURABLE', domains: ['WELLBEING'],
        tail: BOTH, tailLines: [805, 797], tailRule: `EX-1 own end tail ${PQ_TAIL} (J2:805) and CO-1 co-host Liêm Trinh tail ${LT_TAIL} (J2:797) (host gate B3-ADJ-v1-016).`, branches: [4, 10],
        notes: 'Own pair clause of the Phá Quân entry (Phá Quân + Liêm Trinh, Mão/Dậu). The Liêm Trinh entry reads the same pair as 破軍同不守靜，勞心費力 (same polarity): shown separately, never netted. The opening 破軍勞心費力 is a separate reading and is not merged here.' }),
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
