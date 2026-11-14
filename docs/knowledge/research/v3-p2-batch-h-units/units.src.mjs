// Batch H: P2 pair units for two currently unreleased major-star cells, one packet per function palace (Phụ Mẫu, Tử Tức). AI domain
// research by Claude (claude-opus-5-5), every clause and every filter re-checked by hand against the exact characters of the pinned J2
// text; not a human, expert or owner decision; not a release. New immutable packets (no earlier packet is edited); helpers from
// ../v3-p2-palace-units-lib/lib.mjs.
//
// Why a new encoding. The two clauses (天同同極美 J2:828; 太陰同二三人 J2:607) already have frozen REF001 star-spec encodings
// (P2:thai_am:phu_mau:5, P2:thien_co:tu_tuc:5 in ../v3-p2-ref001-star-specs/star-specs.json). Neither is registered, and neither can be:
// the REF001 cohort path carries only convention-free units (exclusion null), the bounded prepared-palace registration admits exactly one
// record, and the frozen encodings predate the palace-family conventions (no CO-1 supporting-star or own-entry arms, no co-host entry
// tails, no grade-keyed co-host arm, opposite palace HOST_ONLY with the HOST_PLUS_OPPOSITE alternative). The REF001 units are not edited
// and stay research-only; these units are the palace-family encodings of the same two clauses under new ids (P2:thai_am:phu_mau:6,
// P2:thien_co:tu_tuc:7), so the private corpus keeps one unit per id.
//
// Same layout as batch F / batch G (../v3-p2-batch-f-units, ../v3-p2-batch-g-units) with the lessons of their reviews and of the
// REVISIONS-22 / REVISIONS-23 text successors:
//  (1) EX-1 PAIR_LEVEL alternative: it keeps every tail that directly follows this clause in the host entry OR in the co-host entry's own
//      clause for the pair; only when no tail directly follows either clause does the alternative drop the in-palace tail arm. `adjacent`
//      records the decision per unit, checked by hand against the line (and by validate-batch-h.test.mjs). A tail that is not the last limb
//      of its entry is described by its exact position.
//  (2) A grade-keyed adverse arm of the host or co-host entry that could change this reading is gated by an UNRESOLVED branch arm
//      ($.items[3], R-GRADE) at the seats where any of the three registered brightness profiles (rt-engine-convention, w2-iztro-juan2,
//      wqc-qing-ws2) gives the grade it names; no brightness leaf. A seat where no registered profile gives that grade is not gated, and
//      that seat choice is itself a disclosed project convention.
//  (3) The CO-1 arm $.items[2] holds the supporting stars AND the four malefics whose own entries in the same section give their own
//      reading (UNRESOLVED when present).
//
// Operands. Only presence / co-host / branch predicates and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1
// (docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json): P2-SISHA (四殺 = 擎羊, 陀羅, 火星, 鈴星 in the palace) and P2-J2-604 (Tử Tức
// notice, luminary arm by occupancy). No brightness leaf, no 忌, 化, bare 殺, 吉, 耗, bare 空 or 相生 operand.
//
// Exclusion layout (every unit): or([ $.items[0] in-palace adverse tails (EX-1, EXCLUDED),
//                                     $.items[1] any of the six malefics only in the opposite palace (B3-ADJ-v1-016, UNRESOLVED),
//                                     $.items[2] CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED),
//                                     $.items[3] (one unit) grade-keyed co-host arm gated by branch (R-GRADE, UNRESOLVED) ]).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { SISHA: 'MDC-P2SETS/1#P2-SISHA', J604: 'MDC-P2SETS/1#P2-J2-604' };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const W = ['CO-1'], TAIL = ['EX-1'], G = ['R-GRADE'];

export const PALACES = {
    phu_mau: { file: 'phu-mau-units-h.json', label: 'Phụ Mẫu (父母宮)', co1Lines: [836, 837, 838, 839, 840, 841, 842, 843, 844, 845],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:836-845): J2:836 文昌 (入廟, grade-keyed), J2:837 文曲 (獨守入廟), J2:838 左輔 and J2:839 右弼 (獨守 limbs, 加吉星 / 相生 limbs), J2:840 祿存 and J2:845 魁鉞 give their own parent readings in Phụ Mẫu; J2:841 擎羊, J2:842 陀羅, J2:843 火星 and J2:844 鈴星 give their own adverse readings: UNRESOLVED when present (precedence between two entries is a project convention). J2:846 鬥君 is annual.' },
    tu_tuc: { file: 'tu-tuc-units-h.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:623-630): J2:623 左輔, J2:624 右弼, J2:625 文昌, J2:626 文曲 (grade-keyed counts) and J2:627 祿存 (主孤…諸殺) state their own child counts or verdicts in Tử Tức; J2:628 羊陀 (陷宮 / 廟旺), J2:629 火星 (陷宮) and J2:630 鈴星 (獨守 / 入廟) give their own readings: UNRESOLVED when present. J2:631 魁鉞 單守 is not met beside a main star; J2:632 鬥君 is annual.' },
};

function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'tail') items.push(or(u.tailIn.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop !== 'co1') items.push(and([or([...PALACES[u.palace].support, ...OWN4].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W));
    if (u.grade) items.push(and([sp(u.grade.star, G), m({ op: 'branch', target: u.palace, branchIds: u.grade.branches }, 'PROJECT_CONVENTION', [], G), unresolved(G, G)], 'PROJECT_CONVENTION', G));
    return or(items);
}
function condition(u) {
    const { sp, and } = trees(u.palace);
    return and([sp(u.host), m({ op: 'same_palace', target: u.palace, starIds: [u.host, u.cohost] })]);
}
function alternatives(u) {
    const alts = [];
    alts.push(u.adjacent
        ? { convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: ${u.adjacent} directly follows this clause, so it attaches here under both readings; exclusion unchanged, EX-1 not decisive)`, path: '$.items[0]', exclusion: clean(exclusion(u)) }
        : { convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this clause in the host entry or in the co-host entry's own clause for the pair; ${u.tailText} each follow another clause and do not reach this one; the own-entry malefic arms of $.items[2] stay)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) });
    alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated and the reading is given)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms; both readings shown, never netted)', path: '$.items[2]', exclusion: clean(exclusion(u, 'co1')) });
    return alts;
}
const arms = u => [
    { path: '$.items[0]', lines: u.tailLines, rule: u.tailRule },
    { path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (B3-ADJ-v1-016; presence scope of the 加 tails): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule },
    ...(u.grade ? [{ path: '$.items[3]', lines: u.grade.lines, rule: u.grade.rule }] : []),
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable; the entry openings are read as not reaching a pair clause the entry names, alternative disclosed)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    GRADE: 'SCH.BRIGHTNESS (grade-keyed arms of the host or co-host entry are disclosed as not evaluated: MDC-D1-D6/1#D1 does not reach palace units)',
    RGRADE: 'R-GRADE (a grade-keyed arm that could change this reading is gated by branch, UNRESOLVED, at the seats where a registered profile gives its grade)',
};

const S6 = SAT6;
const RAW = [
    // ---- Phụ Mẫu: Thái Âm entry J2:828 太陰入廟無克，加羊陀火鈴克母，不然過房棄祖，太陽同無四殺父母雙全，天機同無刑天同同極美。
    //      Co-host Thiên Đồng entry J2:825 天同獨守廟旺無刑，加四殺重拜父母，巨門同欠和太陰同父母雙全，天梁同無刑或退祖業，加羊陀火鈴空劫父母不全。
    { id: 'P2:thai_am:phu_mau:6', host: 'thai_am', cohost: 'thien_dong', palace: 'phu_mau', line: 828, clause: '天同同極美',
        gloss: 'With Thiên Đồng: most fine (for the parents).', valence: 'FAVOURABLE', domains: ['KIN'], kind: 'CO_HOST_VARIANT', branches: [1, 7],
        tailIn: S6, adjacent: null, keys: [K.SISHA], coLine: 825,
        tailText: 'the host limb 加羊陀火鈴克母，不然過房棄祖 (mid-entry, right after the opening 太陰入廟無克) and the co-host Thiên Đồng limbs 加四殺重拜父母 (mid-entry, right after the opening 天同獨守廟旺無刑) and 加羊陀火鈴空劫父母不全 (the last limb of that entry, after 天梁同無刑或退祖業)',
        tailLines: [828, 825],
        tailRule: 'EX-1 entry-level tails: the host Thái Âm mid-entry limb J2:828 加羊陀火鈴克母，不然過房棄祖 (explicit 加 list, right after the opening); the co-host Thiên Đồng mid-entry limb J2:825 加四殺重拜父母 (四殺 = P2-SISHA, right after the opening) and its end tail J2:825 加羊陀火鈴空劫父母不全 (explicit 加 list): any of the six malefics in Phụ Mẫu EXCLUDES (the adverse limb governs, shown in full).',
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE,
            'RU.READING_OPEN (J2:828 天機同無刑天同同極美: written without punctuation and read as two clauses; 天機同無刑 is not met beside Thiên Đồng)',
            'RU.READING_OPEN (J2:818 太陰星在陷宮主先克母: the section notice P-D (OD-H5-SCOPE-01) is shown beside the reading, never an exclusion; Thái Âm is graded H / 陷 / 不得地 at Ngọ on the three registered profiles, so the notice can reach this pair there; brightness is not evaluated)'],
        notes: 'Pair clause of the Thái Âm entry (J2:828), the last clause of that line, so no tail follows it. Thái Âm and Thiên Đồng share a palace only at Tý or Ngọ. The co-host Thiên Đồng entry (J2:825) reads the same pair as 太陰同父母雙全 (agreeing favourable; released as P2:thien_dong:phu_mau:1); its solo opening 天同獨守廟旺無刑 is not met beside a co-host. The host opening 太陰入廟無克 is favourable and grade-keyed; it is read as not reaching the pair clause (SCOPE-1, alternative disclosed). Neither entry has a grade-keyed adverse limb for this pair, so no seat is gated; the section notice J2:818 (P-D, Thái Âm 陷宮 主先克母) is shown, never an exclusion. Not one of the RC-B pairs. Re-encodes the clause of the frozen REF001 unit P2:thai_am:phu_mau:5 (unregistered, not edited).' },
    // ---- Tử Tức: Thiên Cơ entry J2:607 天機廟旺二人，或庶生多，巨門一人，天梁同在寅宮，有二三人，在申宮女多男少，只可一子，太陰同二三人，加羊陀火鈴空劫全無子。
    //      Co-host Thái Âm entry J2:614-615 太陰女三男二先女後男，廟旺有貴子，陷地減半，招軟弱之子，或虛花不成器，/ 太陽同五人，天機同二人，天同同五人，廟地無克，陷宮有克，加羊陀火鈴空劫子少。
    { id: 'P2:thien_co:tu_tuc:7', host: 'thien_co', cohost: 'thai_am', palace: 'tu_tuc', line: 607, clause: '太陰同二三人',
        gloss: 'With Thái Âm: two or three (children).', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT', branches: [3, 9],
        tailIn: S6, adjacent: 'the host tail 加羊陀火鈴空劫全無子 (J2:607)', keys: [K.J604], coLine: 615,
        tailText: 'the host tail 加羊陀火鈴空劫全無子', tailLines: [607, 615],
        tailRule: 'EX-1 tails: the host end tail J2:607 加羊陀火鈴空劫全無子 directly follows this clause and is the last limb of the entry (explicit 加 list; binds it under both readings); the co-host Thái Âm end tail J2:615 加羊陀火鈴空劫子少 (explicit 加 list, after 廟地無克，陷宮有克) names the same six: any of the six malefics in Tử Tức EXCLUDES (the host tail reading 全無子 governs, shown in full and never as a certain prediction).',
        grade: { star: 'thai_am', branches: [3], lines: [615], rule: 'Co-host Thái Âm entry grade-keyed adverse limb 廟地無克，陷宮有克 (J2:615, after 天同同五人 and before the end tail; R-GRADE): Thái Âm is graded H at Dần by rt-engine-convention (w2-iztro-juan2 入廟, wqc-qing-ws2 旺) and V / 利益 / 利益 at Thân, so the arm can apply at this pair\'s seats only at Dần; brightness is not evaluated, so the unit is UNRESOLVED at Dần (branch-keyed, no brightness leaf). Whether the limb reaches the pair clauses before it or only 天同同五人 is not stated (entry-level reading, alternative disclosed).' },
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE, NC.RGRADE,
            'R-GRADE (seat convention: no registered profile grades Thái Âm 陷 at Thân (rt-engine-convention V; w2-iztro-juan2 利益; wqc-qing-ws2 利益), so the J2:615 arm is not gated at Thân; disclosed with the alternative that gates both seats and never gives the reading)',
            'RU.READING_OPEN (J2:607 天機廟旺二人，或庶生多: grade-keyed opening with another count; SCOPE-1, not evaluated; on rt-engine-convention Thiên Cơ is V at Thân, so under the SCOPE-1 alternative that count would be shown beside this reading, never netted)',
            'RU.READING_OPEN (J2:614 太陰女三男二…廟旺有貴子，陷地減半，招軟弱之子，或虛花不成器: co-host opening with its own count and grade-keyed limbs; SCOPE-1, not evaluated, disclosed by direction only)',
            'RU.READING_OPEN (J2:604 日生最怕太陰臨…此星若在兒女宮方恐無兒: Thái Âm occupies Tử Tức on every seat of this pair, so the P2-J2-604 luminary arm attaches as a notice; day / night birth, the 照 zone and the antecedent of 此星 are not computed; never an exclusion)'],
        notes: 'Pair clause of the Thiên Cơ entry (J2:607), directly followed by the end tail 加羊陀火鈴空劫全無子. Thiên Cơ and Thái Âm share a palace only at Dần or Thân. The co-host Thái Âm entry (J2:615) reads the same pair with another count that does not contradict this one (no registered cell dispute; not one of the RC-B pairs); counts are never netted. Its grade-keyed adverse limb 陷宮有克 is gated at Dần (rt-engine-convention H) and not at Thân (project seat convention). The host opening 天機廟旺二人，或庶生多 and the co-host opening (J2:614) are grade-keyed with their own counts and are read as not reaching the pair clause (SCOPE-1, alternative disclosed). J2:601 (T-D) and J2:604 (P2-J2-604, luminary arm: Thái Âm in Tử Tức) notices shown. 二三人 is the book\'s count, never a certain number of children; 全無子 / 子少 are shown at source strength, never as certain predictions. The neighbouring clause 天梁同在寅宮 is the structural cell dispute CSI-D-032 and is not this clause. Re-encodes the clause of the frozen REF001 unit P2:thien_co:tu_tuc:5 (unregistered, not edited).' },
];
export const UNITS = RAW.map(u => ({ ...u, condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
const SCOPE_H = 'Not in this batch: batch H re-encodes only the two pair clauses that carry frozen REF001 encodings.';
export const NOT_AUTHORED = [
    { palace: 'phu_mau', cell: 'phu_mau:thai_am', line: 828, clause: '太陰入廟無克', reason: 'Grade-keyed opening (入廟): needs D-1.' },
    { palace: 'phu_mau', cell: 'phu_mau:thai_am', line: 828, clause: '加羊陀火鈴克母，不然過房棄祖', reason: 'Conditional tail: no registration path; kept as the exclusion of the pair unit.' },
    { palace: 'phu_mau', cell: 'phu_mau:thai_am', line: 828, clause: '太陽同無四殺父母雙全', reason: `${SCOPE_H} (Thái Dương pair with a 無四殺 condition).` },
    { palace: 'phu_mau', cell: 'phu_mau:thai_am', line: 828, clause: '天機同無刑', reason: `${SCOPE_H} (Thiên Cơ pair; the co-host Thiên Cơ clause J2:821 needs 俱要無殺, bare 殺).` },
    { palace: 'tu_tuc', cell: 'tu_tuc:thien_co', line: 607, clause: '天機廟旺二人，或庶生多', reason: 'Grade-keyed opening (廟旺): needs D-1.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:thien_co', line: 607, clause: '巨門一人', reason: `${SCOPE_H} (existing REF001 unit P2:thien_co:tu_tuc:3).` },
    { palace: 'tu_tuc', cell: 'tu_tuc:thien_co', line: 607, clause: '天梁同在寅宮，有二三人', reason: 'Structural branch contradiction CSI-D-032: Thiên Cơ and Thiên Lương never share Dần / Thân.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:thien_co', line: 607, clause: '加羊陀火鈴空劫全無子', reason: 'Conditional tail: no registration path; kept as the exclusion of the pair unit.' },
];

// ---- Witness search plan (tools/search-witnesses.mjs): predicates on the observed palace facts f and its main stars ms.
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const support = [...PALACES[u.palace].support, ...OWN4];
    const seat = (f, ms) => ms.length === 2 && ms.includes(u.host) && ms.includes(u.cohost);
    const gated = f => Boolean(u.grade) && u.grade.branches.includes(f.branchId);
    const quiet = f => !has(f.stars, [...SAT6, ...support]) && !has(f.oppositeStars, SAT6);
    const open = u.branches.filter(b => !(u.grade?.branches ?? []).includes(b));
    const r = {
        positive: [(f, ms) => seat(f, ms) && f.branchId === open[0] && quiet(f), 'APPLIES'],
        tail_excluded: [(f, ms) => seat(f, ms) && has(f.stars, u.tailIn), 'EXCLUDED'],
        opposite_only: [(f, ms) => seat(f, ms) && !gated(f) && !has(f.stars, [...SAT6, ...support]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        support_star: [(f, ms) => seat(f, ms) && !gated(f) && !has(f.stars, SAT6) && !has(f.oppositeStars, SAT6) && has(f.stars, PALACES[u.palace].support), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
        other_seat: [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost), 'DOES_NOT_APPLY'],
    };
    if (open.length > 1) r.positive_second_seat = [(f, ms) => seat(f, ms) && f.branchId === open[1] && quiet(f), 'APPLIES'];
    if (u.grade) r.grade_seat = [(f, ms) => seat(f, ms) && gated(f) && quiet(f), 'UNRESOLVED'];
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: 'The seat holds at an ungated branch, none of the six malefics is in the palace or opposite, no CO-1 supporting or malefic own-entry star is present: APPLIES.',
    positive_second_seat: 'The seat holds at the other branch of the pair, with the same quiet palace and opposite palace: APPLIES (this pair has no gated seat).',
    tail_excluded: 'The seat holds and a star of the adverse tails is in the palace itself: the tail reading governs, EXCLUDED.',
    opposite_only: 'The seat holds, no malefic or CO-1 star is in the palace, but one of the six malefics sits only in the opposite palace: never dropped, UNRESOLVED.',
    support_star: 'The seat holds with no malefic in the palace or opposite, but a supporting star with its own reading in this section is present (CO-1): UNRESOLVED.',
    wrong_host: 'The host star is not in the palace: DOES_NOT_APPLY.',
    other_seat: 'The host is in the palace without the named co-host: DOES_NOT_APPLY.',
    grade_seat: 'The seat holds at the branch where the co-host grade-keyed adverse limb could apply on a registered brightness profile; brightness is not evaluated: UNRESOLVED.',
}[role]);
