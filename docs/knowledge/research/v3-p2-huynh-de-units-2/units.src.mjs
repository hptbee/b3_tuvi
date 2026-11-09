// Huynh Đệ (兄弟宮) batch 2: the Thất Sát entry, J2:566 七殺主孤克，在子午寅申宮方有三人，也不和宜各人，加昌曲左右更好. AI domain research by
// Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet (batch 1 stays unchanged);
// helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Re-verification of the batch-1 exclusion ("the opening 主孤克 runs against its own branch clause"): the entry reads as one statement.
// 主孤克 is the headline (Thất Sát governs isolation and harm among siblings). 在子午寅申宮方有三人 says that only (方) at Tý / Ngọ / Dần / Thân
// are there three siblings, and 也不和 ("still not harmonious") keeps the 克 reading on that branch. The branch clause qualifies the
// headline; it does not contradict it. So the unit is the opening together with its branch clause, scoped to the four branches the
// source names. No 廟/旺/陷 grade clause, no 耗/忌/空亡 operand and no bare 殺 occur in the entry.
// Seat: Thất Sát is always the only main star at Tý / Ngọ / Dần / Thân, so no co-host clause is involved. Thìn / Tuất (also solo) are outside the
// branch clause (EXCLUDED by the branch arm); the paired seats (Sửu / Mùi with Liêm Trinh, Mão / Dậu with Vũ Khúc, Tỵ / Hợi with Tử Vi) fail
// the solo gate (DOES_NOT_APPLY).
// The headline alone is not authored for those seats: it gives no count, and the branch clause implies fewer siblings there without
// saying how many.
// Exclusion (CO-1 arms, all UNRESOLVED; nothing is dropped):
//   own tail 加昌曲左右更好 (favourable modifier, "even better"; J2:566) and J2:568-570 (Văn Xương / Văn Khúc / Tả Phù / Hữu Bật state their
//          own sibling counts; 568 has grade leaves): any of the four present -> UNRESOLVED.
//   J2:571 祿存相生有兄弟見殺克害招怨: Lộc Tồn present -> UNRESOLVED (bare 殺, 相生 undefined).
//   J2:572 羊玲克害入廟一人…陷地全無; J2:573 火星入廟…加廉殺破鈴孤克 (names 殺 = Thất Sát); J2:574 鈴星入廟…: Kình Dương, Hỏa Tinh or
//          Linh Tinh present -> UNRESOLVED (adverse readings of their own with grade leaves: R-GRADE, D-1 not adopted).
// Đà La, Địa Không and Địa Kiếp have no Huynh Đệ line of their own and the Thất Sát entry has no malefic tail; the source states no
// modifier for them, so none is invented. J2:575 (鬥君) is an annual (Đẩu Quân) reading, not natal: out of scope.
// Kin policy (OD-INTERP-02): the adverse reading (孤克, 不和, 宜各人) is the unit itself and is shown in full, never softened.
import { m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'huynh_de';
const { sp, or, and, unresolved } = trees(PALACE);
const W = ['CO-1'];
export const BRANCHES = [1, 3, 7, 9];
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'];
export const GRADED = ['kinh_duong', 'hoa_tinh', 'linh_tinh'];
// The branch scope (方 = only at Tý / Ngọ / Dần / Thân) is carried as the first exclusion arm so that the solo gate stays the
// condition root (host_stars exact): Thất Sát alone at Thìn / Tuất is EXCLUDED; a paired seat fails the gate (DOES_NOT_APPLY).
export const OTHER_BRANCHES = [2, 4, 5, 6, 8, 10, 11, 12];
function exclusion() {
    return or([
        m({ op: 'branch', target: PALACE, branchIds: OTHER_BRANCHES }),
        and([or(SUPPORT.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved([], W)], 'SOURCE_STATED', [], W),
        and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([or(GRADED.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['R-GRADE'], W)], 'SOURCE_STATED', [], W),
    ], 'PROJECT_CONVENTION', ['CO-1']);
}
const condition = m({ op: 'host_stars', target: PALACE, stars: ['that_sat'], mode: 'exact' }, 'PROJECT_CONVENTION', [], ['SCOPE-1']);
export const UNITS = [{
    id: 'P2:that_sat:huynh_de:1', host: 'that_sat', cohost: null, palace: PALACE, line: 566, clause: '七殺主孤克，在子午寅申宮方有三人，也不和宜各人',
    gloss: 'Thất Sát governs isolation and harm among siblings; only at Tý, Ngọ, Dần or Thân are there three siblings, and even then they are not in harmony; it is better for each to live separately.',
    valence: 'UNFAVOURABLE', domains: ['KIN'], kind: 'SOLO_OPENING', condition, exclusion: exclusion(),
    alternatives: [{ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting- and malefic-star arms; the branch scope stays)', path: '$', exclusion: clean(m({ op: 'branch', target: PALACE, branchIds: OTHER_BRANCHES })) }],
    branches: BRANCHES,
    notComputable: ['SCH.BRIGHTNESS (profile or table not approved: D-1; J2:568, 572-574)', 'RU.UNDEFINED_SET (bare 殺 / 相生: J2:571)', 'CO-1 (the entry tail 加昌曲左右更好 and the supporting-star counts J2:568-570 against the host reading: not adopted)'],
    arms: [{ path: '$', lines: [566, 568, 569, 570, 571, 572, 573, 574], rule: 'CO-1 arms: the own tail 加昌曲左右更好 (J2:566) with J2:568-570 (Văn Xương / Văn Khúc / Tả Phù / Hữu Bật), J2:571 (Lộc Tồn) and J2:572-574 (Kình Dương / Hỏa Tinh / Linh Tinh, grade-keyed) in Huynh Đệ -> UNRESOLVED.' }],
    notes: 'Opening and branch clause of the Thất Sát entry, read together (方 = only at; 也不和 = still not harmonious). Thất Sát is alone among main stars at all four named branches. The favourable tail 加昌曲左右更好 is not served: with any of those stars present the unit is UNRESOLVED. Đà La, Địa Không and Địa Kiếp have no source modifier here.',
}];
export const NOT_AUTHORED = [{ line: 566, clause: '加昌曲左右更好', reason: 'Comparative favourable modifier ("even better") with no stated reading of its own; encoded as an UNRESOLVED CO-1 arm, not a unit.' }];

// ---- Witness search plan (tools/search-witnesses.mjs).
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const at = f => f.stars.includes('that_sat') && BRANCHES.includes(f.branchId), clear = f => !has(f.stars, [...SUPPORT, 'loc_ton', ...GRADED]);
    u.roles = {
        positive: [(f) => at(f) && clear(f) && !has(f.stars, ['da_la', 'dia_khong', 'dia_kiep']), 'APPLIES'],
        uncited_malefic: [(f) => at(f) && clear(f) && has(f.stars, ['da_la', 'dia_khong', 'dia_kiep']), 'APPLIES'],
        unresolved_support: [(f) => at(f) && has(f.stars, SUPPORT), 'UNRESOLVED'],
        unresolved_graded: [(f) => at(f) && !has(f.stars, [...SUPPORT, 'loc_ton']) && has(f.stars, GRADED), 'UNRESOLVED'],
        other_branch: [(f, ms) => ms.length === 1 && ms[0] === 'that_sat' && !BRANCHES.includes(f.branchId), 'EXCLUDED'],
        paired_seat: [(f, ms) => ms.includes('that_sat') && ms.length > 1, 'DOES_NOT_APPLY'],
        wrong_host: [(f, ms) => !f.stars.includes('that_sat') && ms.length > 0, 'DOES_NOT_APPLY'],
    };
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Thất Sát in Huynh Đệ at Tý / Ngọ / Dần / Thân with none of the stars of the CO-1 arms: the branch clause applies.',
    uncited_malefic: 'Thất Sát at a named branch with Đà La, Địa Không or Địa Kiếp only: the source states no modifier for them in this entry or palace section, so the unit applies.',
    unresolved_support: 'Văn Xương, Văn Khúc, Tả Phù or Hữu Bật is present: the entry tail 加昌曲左右更好 and J2:568-570 state other readings (CO-1 not adopted): UNRESOLVED, withheld.',
    unresolved_graded: 'Kình Dương, Hỏa Tinh or Linh Tinh is present: J2:572-574 give grade-keyed readings of their own (D-1 not adopted): UNRESOLVED, withheld.',
    other_branch: 'Thất Sát is alone in Huynh Đệ at Thìn or Tuất: the branch clause (方, only at Tý / Ngọ / Dần / Thân) does not reach that seat; the branch arm EXCLUDES it.',
    paired_seat: 'Thất Sát shares Huynh Đệ with another main star (never at Tý / Ngọ / Dần / Thân): the solo gate fails, the unit does not apply.',
    wrong_host: 'Thất Sát is not in Huynh Đệ: the unit does not apply.',
}[role] ?? `${role}: ${expected}`);
