// Tài Bạch batch 3 (Phá Quân entry and its Tử Vi pair, Không/Kiếp exclusion), J2:651, 652, 634. AI domain research by Claude
// (claude-opus-5-5) following the independent shortlist audit; not a human, expert or owner decision; not a release. New immutable
// packet: earlier Tài Bạch packets are frozen and untouched. Helpers are imported unchanged from v3-p2-tai-bach-units-2/lib.mjs.
//
// Attachment (re-read against J2:651-652):
//  - J2:651 破軍在子午宮，多有金銀寶貝蓄積: a branch-stated clause (Tý/Ngọ). The Phá Quân entry ends 先難後遂，加空劫極貧 (J2:652): an
//    end-of-entry tail, attached entry-level (EX-1, PAIR_LEVEL alternative). At Tý/Ngọ Phá Quân never shares the palace with a main star.
//  - J2:652 紫微同先去後生: own pair clause of the Phá Quân entry (host pha_quan, cohost tu_vi, Sửu/Mùi); the same entry tail (EX-1).
//    The Tử Vi entry reads the same pair as 破軍同先難後易 (same direction, both mixed): a pair sub-clause governs its pair (CO-1), so the
//    Tử Vi mid-line qualifier 加羊陀火鈴空劫不旺 (which qualifies the Tử Vi opening) is not an exclusion here.
//  - J2:634 破軍同先難後易: own pair clause of the Tử Vi entry (host tu_vi, cohost pha_quan). Under CO-1 the co-host Phá Quân entry tail
//    加空劫極貧 has its trigger met and runs against 後易, so it withholds (REPORT_BOTH alternative).
//  - The tail names only 空劫, so the CO-1 supporting-star arms keep their malefic halves here: Văn Khúc / Tả Phù / Hữu Bật / Lộc Tồn with
//    any of the six malefics EXCLUDE (J2:654-656), otherwise UNRESOLVED (家忌 / 耗忌); Văn Xương 陷地 (J2:653), Kình Dương 陷地 (J2:657),
//    Đà La 陷宮 (J2:658; its 加空劫 is subsumed), Hỏa Tinh 陷宮 (J2:659; 獨守 not met beside a main star, and at Tý/Ngọ Phá Quân is the main
//    star) and Linh Tinh 陷地 (J2:660) are brightness leaves (D-1), UNRESOLVED.
import { SAT6, KHONG_KIEP, PALACE, m, sp, or, and, clean, withChild, hostPlusOpposite, ARM_A, ARM_B, ARM_C, ARM_D, ARM_GRADE, ARM_NOTES, NOT_COMPUTABLE } from '../v3-p2-tai-bach-units-2/lib.mjs';

const co1 = () => or([ARM_A(), ARM_B(SAT6), ARM_C(SAT6), ARM_D(SAT6), ...['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'].map(ARM_GRADE)], 'PROJECT_CONVENTION', ['CO-1']);
function exclusionFor(ownConvention) {
    const within = [ownConvention, 'B3-ADJ-v1-016'];
    return or([or(KHONG_KIEP.map(s => sp(s, within)), 'PROJECT_CONVENTION', within), co1()]);
}
function alternativesFor(exclusion, ownConvention) {
    const ex = clean(exclusion), co = ex.items[1];
    return [
        ownConvention === 'EX-1'
            ? { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail reaches only the sub-clause it follows)', path: '$.items[0]', exclusion: withChild(ex, 0, null) }
            : { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the co-host tail does not withhold)', path: '$.items[0]', exclusion: withChild(ex, 0, null) },
        { convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(KHONG_KIEP)) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) },
        ...[0, 4, 5, 6, 7].map(i => ({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `$.items[1].items[${i}]`, exclusion: withChild(ex, 1, withChild(co, i, null)) })),
    ];
}
const ARMS = rule => [{ path: '$.items[0]', lines: [652], rule }, { path: '$.items[1]', lines: [653, 654, 655, 656, 657, 658, 659, 660],
    rule: `CO-1 supporting-star arms: ${['A', 'B', 'C', 'D', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'].map(k => ARM_NOTES[k]).join('; ')}. B-D keep their malefic halves (the own tail names only 空劫).` }];
const unit = ({ id, host, cohost, line, clause, gloss, valence, condition, own, rule, branches, notes }) => {
    const exclusion = exclusionFor(own);
    return { id, host, cohost, line, clause, gloss, valence, domains: ['WEALTH'], kind: cohost ? 'CO_HOST_VARIANT' : 'BRANCH_CLAUSE', condition, exclusion,
        alternatives: alternativesFor(exclusion, own), notComputable: NOT_COMPUTABLE, branches, arms: ARMS(rule), notes };
};
const pair = (host, cohost) => and([sp(host), m({ op: 'same_palace', target: PALACE, starIds: [host, cohost] })]);
export const UNITS = [
    unit({ id: 'P2:pha_quan:tai_bach:1', host: 'pha_quan', cohost: null, line: 651, clause: '破軍在子午宮，多有金銀寶貝蓄積',
        gloss: 'Phá Quân at Tý or Ngọ: much gold, silver and treasure stored up.', valence: 'FAVOURABLE',
        condition: and([sp('pha_quan'), m({ op: 'branch', target: PALACE, branchIds: [1, 7] })]), own: 'EX-1', branches: [1, 7],
        rule: 'EX-1 end-of-entry tail 加空劫極貧 (J2:652; entry-level; host gate B3-ADJ-v1-016)',
        notes: 'Branch-stated opening of the Phá Quân entry. 辰戌旺宮亦財盛 and 陷宮破不祖聚 that follow are separate clauses for other seats. The entry tail 加空劫極貧 attaches entry-level (EX-1).' }),
    unit({ id: 'P2:pha_quan:tai_bach:2', host: 'pha_quan', cohost: 'tu_vi', line: 652, clause: '紫微同先去後生',
        gloss: 'With Tử Vi: wealth first goes out, later is produced.', valence: 'MIXED', condition: pair('pha_quan', 'tu_vi'), own: 'EX-1', branches: [2, 8],
        rule: 'EX-1 end-of-entry tail 加空劫極貧 (J2:652; host gate B3-ADJ-v1-016)',
        notes: 'Own pair clause of the Phá Quân entry. The Tử Vi entry reads the same pair as 破軍同先難後易 (P2:tu_vi:tai_bach:3, same direction): shown separately per selected star, never netted.' }),
    unit({ id: 'P2:tu_vi:tai_bach:3', host: 'tu_vi', cohost: 'pha_quan', line: 634, clause: '破軍同先難後易',
        gloss: 'With Phá Quân: hard at first, easy later.', valence: 'MIXED', condition: pair('tu_vi', 'pha_quan'), own: 'CO-1', branches: [2, 8],
        rule: 'CO-1 co-host Phá Quân end tail 加空劫極貧 (J2:652) runs against 後易 (host gate B3-ADJ-v1-016)',
        notes: 'Own pair clause of the Tử Vi entry. 加羊陀火鈴空劫不旺 qualifies the Tử Vi opening, not this pair clause (as the released P2:tu_vi:tai_bach:1). The Phá Quân entry reads the same pair as 紫微同先去後生 (P2:pha_quan:tai_bach:2, same direction): shown separately, never netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: KHONG_KIEP, openCohosts: [], wrongBranch: u.cohost === null }]));
