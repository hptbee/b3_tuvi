// Quan Lộc (官祿宮) batch 3: the reciprocal Tử Vi + Phá Quân pair clauses (Sửu/Mùi), J2:738 破軍同鬧中安身 and J2:754 紫微同宮名振揚.
// AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet beside the
// frozen batch-1 (../v3-p2-quan-loc-units) and r2 (../v3-p2-quan-loc-units-r2) packets; registered as palace family `quanloc3` (wave 5).
//
// Attachment (re-read against J2:737-764):
//  - J2:738 紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯，加羊陀火鈴平常，天府同權貴名利兩全，天相加內外權貴清正，破軍同鬧中安身。 The opening is
//    grade-keyed but favourable and solo-scoped (SCOPE-1 beside the own pair sub-clauses; batch-1 convention); not encoded. The mid-entry
//    tail 加羊陀火鈴平常 precedes the pair sub-clauses and runs against them: encoded as an exclusion (EX-1 mid-entry extension, host gate
//    B3-ADJ-v1-016). No grade-keyed adverse clause and no 耗 / 忌 / 空亡 / 見 operand in the entry.
//  - J2:754 破軍廟旺武職軒勝，武曲同加權祿，文昌文曲顯達，加羊陀火鈴平常，紫微同宮名振揚，廉貞同文人不耐久，胥吏最美。 Same structure: the
//    mid-entry tail 加羊陀火鈴平常 precedes 紫微同宮名振揚. No grade-keyed adverse clause and no 耗 / 忌 / 空亡 / 見 operand. 武曲同加權祿 (D-3)
//    and 廉貞同… belong to other pairs.
//  - Each unit carries its own and the co-host's mid-entry tail (the same four stars 羊陀火鈴) and the CO-1 supporting-star arms
//    J2:756-763 (r2 design). The two entries read the same chart differently (CSI-D-053, soft reciprocal divergence: 鬧中安身 vs
//    名振揚); each unit discloses the other clause in its relation notice; never merged or netted.
import { SAT6, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'quan_loc';
const { sp, or, and, unresolved, bright, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', TAIL4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const TAIL_CONV = ['CO-1', ADJ];

function exclusion({ hpo = false, dropCo1 = false, dropTail = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('van_khuc', W), sp('ta_phu', W), sp('huu_bat', W)], 'SOURCE_STATED', [], W),
            malefics(SAT6, { hpo, conventions: [], within: [...W, ADJ] })], 'SOURCE_STATED', [], W),
        and([sp('huu_bat', W), bright('huu_bat', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('da_la', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        sp('hoa_tinh', W),
        and([sp('linh_tinh', W), bright('linh_tinh', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    const tail = dropTail ? null : malefics(TAIL4, { hpo, origin: 'PROJECT_CONVENTION', conventions: TAIL_CONV, within: TAIL_CONV });
    const items = [tail, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const GRADE_ARMS = [1, 2, 5];
function alternatives() {
    const alts = [{ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: clean(exclusion({ hpo: true })) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the own and co-host mid-entry tails)', path: '$.items[0]', exclusion: clean(exclusion({ dropTail: true })) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: clean(exclusion({ dropCo1: true })) }];
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `$.items[1].items[${k}]`, exclusion: clean(exclusion({ dropArm: k })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1; J2:758 右弼陷宮, J2:760 擎羊陷地, J2:763 鈴星陷地)', 'RU.UNDEFINED_SET (吉星 not defined: J2:761 陀羅…加吉星)', 'EX-1 (neither entry has an end tail for this pair; both mid-entry tails 加羊陀火鈴平常 are carried as the exclusion)'];
const TAIL_RULE = (own, co) => `Own entry mid-entry tail 加羊陀火鈴平常 (J2:${own}) and co-host entry mid-entry tail 加羊陀火鈴平常 (J2:${co}), both preceding the pair sub-clauses; read with the EX-1 mid-entry extension (own) and CO-1 (co-host) as an exclusion, host gate B3-ADJ-v1-016.`;
const ARM_RULE = 'CO-1 supporting-star arms (J2:756-763): J2:756 文曲…加羊陀火鈴空劫平常, J2:757 左輔…見羊陀火鈴空劫進退聲名, J2:758 右弼…見美(羊)陀火鈴空劫亦有黜降 EXCLUDED with a malefic in the host (host gate B3-ADJ-v1-016); J2:758 右弼陷宮成敗有貶謫, J2:760 擎羊陷地平常, J2:763 鈴星陷地不美: brightness leaves (R-GRADE, D-1 open) UNRESOLVED; J2:761 陀羅…加吉星亦虛名 UNRESOLVED (吉星 undefined); J2:762 火星…早年成敗 EXCLUDED. Arms naming 羊陀火鈴 are subsumed by the mid-entry tail exclusion. J2:755 文昌 and J2:759 祿存 carry no adverse verdict; J2:764 鬥君 is annual.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, own, co, notes }) => ({
    id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains: ['OFFICE', 'STATUS'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
    exclusion: exclusion(), alternatives: alternatives(), branches: [2, 8], notComputable: NOT_COMPUTABLE,
    arms: [{ path: '$.items[0]', lines: [own, co], rule: TAIL_RULE(own, co) }, { path: '$.items[1]', lines: [756, 757, 758, 760, 761, 762, 763], rule: ARM_RULE }],
    notes, tailStars: TAIL4,
});
export const UNITS = [
    unit({ id: 'P2:tu_vi:quan_loc:2', host: 'tu_vi', cohost: 'pha_quan', line: 738, clause: '破軍同鬧中安身', gloss: 'With Phá Quân: finds a footing in career amid turmoil.', valence: 'MIXED', own: 738, co: 754,
        notes: 'Own pair clause of the Tử Vi entry (Tử Vi + Phá Quân, Sửu/Mùi). The co-host Phá Quân entry reads the same pair as 紫微同宮名振揚 (fame spreads; CSI-D-053): a different reading from another entry, disclosed beside this one and never merged or netted.' }),
    unit({ id: 'P2:pha_quan:quan_loc:4', host: 'pha_quan', cohost: 'tu_vi', line: 754, clause: '紫微同宮名振揚', gloss: 'Sharing the palace with Tử Vi: the name spreads.', valence: 'FAVOURABLE', own: 754, co: 738,
        notes: 'Own pair clause of the Phá Quân entry (Phá Quân + Tử Vi, Sửu/Mùi). The co-host Tử Vi entry reads the same pair as 破軍同鬧中安身 (footing amid turmoil; CSI-D-053): a different reading from another entry, disclosed beside this one and never merged or netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));

export const SUPPORT = ['van_khuc', 'ta_phu', 'huu_bat'];
const has = (f, list) => f.stars.some(s => list.includes(s)), opp = (f, list) => f.oppositeStars.some(s => list.includes(s));
const ARM_ROLES = {
    excluded_support_khong_kiep: [f => has(f, SUPPORT) && has(f, ['dia_khong', 'dia_kiep']) && !has(f, TAIL4), 'EXCLUDED'],
    unresolved_huu_bat: [f => has(f, ['huu_bat']) && !has(f, SAT6) && !opp(f, TAIL4), 'UNRESOLVED'],
    support_without_malefic: [f => has(f, ['van_khuc', 'ta_phu']) && !has(f, ['huu_bat']) && !has(f, SAT6) && !opp(f, SAT6), 'APPLIES'],
    opposite_support_malefic: [f => has(f, ['van_khuc', 'ta_phu']) && !has(f, ['huu_bat']) && !has(f, SAT6) && opp(f, SAT6), 'APPLIES_UNDER_CONVENTION'],
    khong_kiep_only: [f => has(f, ['dia_khong', 'dia_kiep']) && !has(f, [...TAIL4, ...SUPPORT]) && !opp(f, TAIL4), 'APPLIES'],
};
for (const u of UNITS) { u.armRoles = ARM_ROLES; WITNESS_PLAN[u.id].armRoles = ARM_ROLES; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Tử Vi and Phá Quân share Quan Lộc, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and Kình Dương, Đà La, Hỏa Tinh or Linh Tinh is in Quan Lộc (加羊陀火鈴平常, J2:738 / J2:754): EXCLUDED.',
    opposite_only_malefic: 'The pair holds; one of 羊陀火鈴 sits only in the opposite palace. HOST_PLUS_OPPOSITE (B3-ADJ-v1-016) is decisive: APPLIES_UNDER_CONVENTION, never served.',
    excluded_support_khong_kiep: 'The pair holds with Văn Khúc, Tả Phù or Hữu Bật together with Địa Không / Địa Kiếp in Quan Lộc (J2:756-758): EXCLUDED.',
    unresolved_huu_bat: 'The pair holds with Hữu Bật in Quan Lộc, no malefic there and none of 羊陀火鈴 opposite: J2:758 右弼陷宮成敗有貶謫 is grade-keyed (D-1 open): UNRESOLVED, withheld (an opposite Địa Không / Địa Kiếp does not change this).',
    support_without_malefic: 'The pair holds with Văn Khúc or Tả Phù in Quan Lộc but no malefic there or opposite: no arm fires, APPLIES.',
    opposite_support_malefic: 'The pair holds with Văn Khúc or Tả Phù in Quan Lộc and a malefic only opposite: HOST_PLUS_OPPOSITE is decisive, APPLIES_UNDER_CONVENTION, never served.',
    khong_kiep_only: 'The pair holds with only Địa Không / Địa Kiếp among the malefics in Quan Lộc, no supporting star and none of 羊陀火鈴 opposite: no line names that case for this pair, APPLIES.',
    wrong_host: 'The host star is not in Quan Lộc: the unit does not apply.',
    wrong_cohost: 'The host is in Quan Lộc with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Quan Lộc: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
