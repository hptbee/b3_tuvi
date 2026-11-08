// Điền Trạch (田宅宮) batch 3: the Thiên Tướng pair clause with Tử Vi, J2:777 紫微同自置. AI domain research by Claude
// (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet (the batch-1 packet
// ../v3-p2-dien-trach-units is frozen and its released digests bind its bytes); the exclusion builder, the CO-1 supporting-star
// arms J2:780-787 (release precondition H4) and the witness roles are reused verbatim from batch 1.
//
// Attachment (re-read against J2:766-779):
//  - J2:777 紫微同自置: own pair clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). The Thiên Tướng opening
//    天相廟旺有分 is grade-keyed but favourable and solo-scoped (SCOPE-1 REPLACE beside the own variant); not encoded.
//  - Co-host Tử Vi entry J2:766: 紫微茂盛自置旺相，加羊陀火鈴空劫，有置有去，破軍同退祖，天相同有見成家業，得左右昌曲. Its mid-entry
//    tail 加羊陀火鈴空劫有置有去 precedes its pair sub-clauses and runs against the unit: encoded as the exclusion (CO-1 with the
//    EX-1 mid-entry extension, host gate B3-ADJ-v1-016; REPORT_BOTH alternative generated). Its own clause for the same pair,
//    天相同有見成家業，得左右昌曲, is favourable and different (ready-made estate vs own acquisition); disclosed, never merged.
//  - Thiên Tướng J2:777 廉貞加羊陀火鈴空劫飄零祖業 names the same six stars: subsumed by the exclusion under either reading.
//  - No 耗 / 忌 / 空亡 operand and no grade-keyed adverse clause in the Thiên Tướng or Tử Vi entries.
//
// Re-verified and NOT authored (filters): Tử Vi host + Thiên Tướng (得左右昌曲 condition open, undefined scope); Tử Vi + Phá Quân
// (co-host Phá Quân 耗忌全無 and opposed co-host reading); Thiên Phủ pairs (J2:773 見羊陀火鈴空劫 zone tail); Vũ Khúc pairs (陷地 grade
// clause; 見火鈴 / 同空劫 zone tails; 破軍大耗); Thiên Cơ pairs (Cự Môn 陷地 grade; Thái Âm 陷地加忌; Thiên Lương 不見 clause dropped);
// Thái Dương (入廟 / 陷地 grade); Thiên Đồng (空忌 tail); Thái Âm (陷地加忌); Tham Lang (陷宮 grade); Cự Môn (陷地 grade); Thiên Lương
// pairs (Thiên Đồng 空忌; Thiên Cơ 不見); Phá Quân (耗忌); Thất Sát (no entry).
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
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1)', 'SOLO-DEF (獨守, J2:786: not adopted; the Hỏa Tinh arm is UNRESOLVED whenever the star is present)', 'RU.UNDEFINED_SET (吉星 not defined: J2:786)', 'EX-1 (the Thiên Tướng entry has no end tail for this pair; the co-host Tử Vi mid-entry tail is the CO-1 exclusion)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:780-787): J2:780-783 Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED (host gate B3-ADJ-v1-016); J2:785 Đà La 退祖辛勤度日 and J2:787 Linh Tinh 退祖 EXCLUDED; J2:786 Hỏa Tinh + 空劫 EXCLUDED, Hỏa Tinh otherwise UNRESOLVED (獨守 / 會吉星 open); J2:784 Kình Dương brightness leaf (R-GRADE, D-1 open) UNRESOLVED. J2:788 鬥君 is annual.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, tail, tailRule, tailLines, branches, notes }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains: ['PROPERTY'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(tail), alternatives: alternatives(tail), branches, notComputable: NOT_COMPUTABLE,
    arms: [...(tail ? [{ path: '$.items[0]', lines: tailLines, rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: [780, 781, 782, 783, 784, 785, 786, 787], rule: tail ? `${ARM_RULE} Arms naming a malefic are subsumed by the six-malefic exclusion.` : ARM_RULE }],
    notes, tailStars: tail ? SAT6 : [],
});
export const UNITS = [
    unit({ id: 'P2:thien_tuong:dien_trach:1', host: 'thien_tuong', cohost: 'tu_vi', line: 777, clause: '紫微同自置', gloss: 'With Tử Vi: acquires property by own effort.', valence: 'FAVOURABLE',
        tail: { conventions: ['CO-1', ADJ] }, tailLines: [766], tailRule: 'CO-1 co-host Tử Vi entry tail 加羊陀火鈴空劫，有置有去 (J2:766; mid-entry, read with the EX-1 mid-entry extension as an exclusion; host gate B3-ADJ-v1-016). The Thiên Tướng entry has no tail for this pair; its 廉貞加羊陀火鈴空劫飄零祖業 names the same six stars and is subsumed.', branches: [5, 11],
        notes: 'Own pair clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). The Thiên Tướng opening 天相廟旺有分 is grade-keyed but favourable and solo-scoped (SCOPE-1 REPLACE beside the own variant); not encoded. The co-host Tử Vi entry states the same pair as 天相同有見成家業，得左右昌曲 (ready-made estate; 得左右昌曲 open): a different, also favourable reading from another entry, disclosed beside this one and never merged or netted. Its mid-entry tail 加羊陀火鈴空劫有置有去 runs against the unit and is the exclusion.' }),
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
