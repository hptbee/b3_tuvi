// Batch F: P2 pair / solo units for five currently unreleased major-star cells, one packet per function palace (Phụ Mẫu, Phúc Đức,
// Tài Bạch, Phu Thê, Tử Tức). AI domain research by Claude (claude-opus-5-5), every clause and every filter re-checked by hand against
// the exact characters of the pinned J2 text; not a human, expert or owner decision; not a release. New immutable packets (no earlier
// packet is edited); helpers from ../v3-p2-palace-units-lib/lib.mjs. Same layout as batch E (../v3-p2-batch-e-units) with the lessons of
// the batch-E reviews applied:
//  (1) EX-1 PAIR_LEVEL alternative: it keeps every tail that directly follows this clause in the host entry OR in the co-host entry's own
//      clause for the pair (that tail binds the pair under both readings); only when no tail directly follows either clause does the
//      alternative drop the in-palace tail arm. `adjacent` records the decision per unit, checked by hand against the line.
//  (2) A grade-keyed arm of the host or co-host entry that could change this reading is gated by an UNRESOLVED arm ($.items[3], R-GRADE)
//      at the seats where it could apply; no brightness leaf (palace brightness is not authorized). The seats are the ones where any of
//      the three registered brightness profiles (rt-engine-convention, w2-iztro-juan2, wqc-qing-ws2) gives the grade the arm names; a
//      seat where no registered profile gives that grade is not gated, and that seat choice is itself a disclosed project convention.
//  (3) The CO-1 arm $.items[2] holds the supporting stars AND the four malefics whose own entries in the same section give their own
//      reading (UNRESOLVED when present: precedence between two entries is a project convention, never stated as settled).
//  (4) List vs compound readings (若貪狼破軍七殺同, J2:612) and abbreviated names are disclosed; nothing beyond the source is encoded.
//
// Operands. Only presence / co-host / branch predicates and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1
// (docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json): P2-KIAN (bare tail 見 = host presence), P2-SISHA (四殺 = 擎羊, 陀羅, 火星,
// 鈴星 in the palace), P2-KONG (空亡 = 地空 at J2:639 only), P2-J2-604 (Tử Tức notice). No brightness leaf, no 耗, 忌, bare 殺, 化吉, 吉
// or 相生 operand.
//
// Exclusion layout (every unit): or([ $.items[0] in-palace adverse tails (EX-1, EXCLUDED),
//                                     $.items[1] any of the six malefics only in the opposite palace (B3-ADJ-v1-016, UNRESOLVED),
//                                     $.items[2] CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED),
//                                     $.items[3] (some units) grade-keyed arm gated by branch (R-GRADE, UNRESOLVED) ]).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { KIAN: 'MDC-P2SETS/1#P2-KIAN', SISHA: 'MDC-P2SETS/1#P2-SISHA', KONG: 'MDC-P2SETS/1#P2-KONG', J604: 'MDC-P2SETS/1#P2-J2-604' };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'], G = ['R-GRADE'];

export const PALACES = {
    phu_mau: { file: 'phu-mau-units-f.json', label: 'Phụ Mẫu (父母宮)', co1Lines: [836, 837, 838, 839, 840, 841, 842, 843, 844, 845],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:836-845): J2:836 文昌 (入廟, grade-keyed), J2:837 文曲 (獨守入廟), J2:838 左輔 and J2:839 右弼 (獨守 limbs, 加吉星 / 相生 limbs), J2:840 祿存 and J2:845 魁鉞 give their own parent readings in Phụ Mẫu; J2:841 擎羊, J2:842 陀羅, J2:843 火星 and J2:844 鈴星 give their own adverse readings: UNRESOLVED when present (precedence between two entries is a project convention). J2:846 鬥君 is annual.' },
    phuc_duc: { file: 'phuc-duc-units-f.json', label: 'Phúc Đức (福德宮)', co1Lines: [806, 807, 808, 809, 810, 811, 812, 813, 814],
        support: ['van_xuong', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:806-814): J2:806 文昌 (入廟 / 陷地, grade-keyed), J2:807 左輔, J2:808 右弼, J2:809 祿存 and J2:810 魁鉞 give their own fortune readings in Phúc Đức (the section has no 文曲 entry); J2:811 擎羊 and J2:812 陀羅 (grade-keyed), J2:813 火星 and J2:814 鈴星 (adverse) give their own readings: UNRESOLVED when present. J2:815 鬥君 is annual.' },
    tai_bach: { file: 'tai-bach-units-f.json', label: 'Tài Bạch (財帛宮)', co1Lines: [653, 654, 655, 656, 657, 658, 659, 660, 661],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:653-661): J2:653 文昌, J2:654 文曲 (入廟, grade-keyed), J2:655 左輔右弼, J2:656 祿存 (with 耗忌 limbs) and J2:661 魁鉞 give their own wealth readings in Tài Bạch; J2:657 擎羊 (辰戌丑未 / 陷地), J2:658 陀羅 (陷宮), J2:659 火星 (獨守 / 陷宮) and J2:660 鈴星 (入廟獨守 / 陷地) give their own readings: UNRESOLVED when present. J2:662 鬥君 is monthly.' },
    phu_the: { file: 'phu-the-units-f.json', label: 'Phu Thê (夫妻宮)', co1Lines: [592, 593, 594, 595, 596, 597, 598],
        support: ['van_xuong', 'van_khuc', 'loc_ton', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:592-598): J2:592 文昌 (不宜陷地, grade-keyed), J2:593 文曲 (相生 / 忌星), J2:594 祿存 (相生 / 截路空亡), J2:595 左輔右弼, J2:598 天魁天鉞 give their own marriage readings in Phu Thê; J2:596 羊陀 and J2:597 火星鈴星 (入廟 / 陷地, grade-keyed) give their own readings: UNRESOLVED when present (no brightness leaf). J2:599 鬥君 is annual.' },
    tu_tuc: { file: 'tu-tuc-units-f.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630],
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
    const { sp, or, and, unresolved } = trees(u.palace);
    if (u.cohost === null) {
        const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
        return or([gate, ...u.open.map(s => and([m({ op: 'same_palace', target: u.palace, starIds: [u.host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
    }
    return and([sp(u.host), m({ op: 'same_palace', target: u.palace, starIds: [u.host, u.cohost] })]);
}
function alternatives(u) {
    const alts = [];
    if (u.cohost === null) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: u.palace, starId: u.host } });
    alts.push(u.adjacent
        ? { convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: ${u.adjacent} directly follows this clause, so it attaches here under both readings; exclusion unchanged, EX-1 not decisive)`, path: '$.items[0]', exclusion: clean(exclusion(u)) }
        : { convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this clause in the host entry or in the co-host entry's own clause for the pair; ${u.tailText} each follow another clause and do not reach this one; the own-entry malefic arms of $.items[2] stay)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) });
    alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated and the reading is given)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms; both readings shown, never netted)', path: '$.items[2]', exclusion: clean(exclusion(u, 'co1')) });
    return alts;
}
const arms = u => [
    { path: '$.items[0]', lines: u.tailLines, rule: u.tailRule },
    { path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (B3-ADJ-v1-016; P2-KIAN / P2-SISHA presence scope): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule },
    ...(u.grade ? [{ path: '$.items[3]', lines: u.grade.lines, rule: u.grade.rule }] : []),
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    GRADE: 'SCH.BRIGHTNESS (grade-keyed arms of the host or co-host entry are disclosed as not evaluated: MDC-D1-D6/1#D1 does not reach palace units)',
    RGRADE: 'R-GRADE (a grade-keyed arm that could change this reading is gated by branch, UNRESOLVED, at the seats where a registered profile gives its grade)',
};

const S6 = SAT6;
const RAW = [
    // ---- Phụ Mẫu: Thiên Đồng entry J2:825 天同獨守廟旺無刑，加四殺重拜父母，巨門同欠和太陰同父母雙全，天梁同無刑或退祖業，加羊陀火鈴空劫父母不全。
    { id: 'P2:thien_dong:phu_mau:1', host: 'thien_dong', cohost: 'thai_am', palace: 'phu_mau', line: 825, clause: '太陰同父母雙全',
        gloss: 'With Thái Âm: both parents complete (both living).', valence: 'FAVOURABLE', domains: ['KIN'], kind: 'CO_HOST_VARIANT', branches: [1, 7],
        tailIn: S6, adjacent: null, keys: [K.SISHA], coLine: 828,
        tailText: 'the host tails 加四殺重拜父母 (after the opening 天同獨守廟旺無刑) and 加羊陀火鈴空劫父母不全 (after 天梁同無刑或退祖業) and the co-host Thái Âm tail 加羊陀火鈴克母，不然過房棄祖 (after 太陰入廟無克)',
        tailLines: [825, 828],
        tailRule: 'EX-1 entry-level tails (J2:825 加四殺重拜父母, 四殺 = P2-SISHA; J2:825 加羊陀火鈴空劫父母不全, explicit 加 list; co-host J2:828 加羊陀火鈴克母，不然過房棄祖): any of the six malefics in Phụ Mẫu EXCLUDES (the adverse tail governs, shown in full).',
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: 'Pair clause of the Thiên Đồng entry (J2:825); 巨門同欠和 and 太陰同父母雙全 are written without punctuation and are read as two clauses. Thiên Đồng and Thái Âm share a palace only at Tý or Ngọ. The co-host Thái Âm entry (J2:828) reads the same pair as 天同同極美 (agreeing; it is the last clause of that line, so no tail follows it); its grade-keyed 太陰入廟無克 is favourable only and is not evaluated. The host opening 天同獨守廟旺無刑 is solo (獨守) and grade-keyed: not met beside a co-host, not evaluated, disclosed. J2:818 (OD-H5-SCOPE-01, P-D: Thái Âm 陷宮 主先克母) is the section notice shown beside the reading, never an exclusion. Not one of the RC-B pairs.' },
    { id: 'P2:thien_dong:phu_mau:2', host: 'thien_dong', cohost: 'thien_luong', palace: 'phu_mau', line: 825, clause: '天梁同無刑或退祖業',
        gloss: 'With Thiên Lương: no harm (to the parents), or else the ancestral estate is left.', valence: 'MIXED', domains: ['KIN'], kind: 'CO_HOST_VARIANT', branches: [3, 9],
        tailIn: S6, adjacent: 'the host tail 加羊陀火鈴空劫父母不全 (J2:825)', keys: [K.SISHA], coLine: 832,
        tailText: 'the host tail 加羊陀火鈴空劫父母不全', tailLines: [825, 833],
        tailRule: 'EX-1 tails: J2:825 加羊陀火鈴空劫父母不全 directly follows this clause (explicit 加 list; binds it under both readings) and the opening tail 加四殺重拜父母 (四殺 = P2-SISHA); the co-host Thiên Lương clause 天同同加四殺有刑 and its tail 加四殺空劫亦克早 (J2:833) name members of the same six: any of the six in Phụ Mẫu EXCLUDES.',
        grade: { star: 'thien_luong', branches: [9], lines: [832], rule: 'Co-host Thiên Lương entry grade-keyed adverse opening 天梁陷地，加羊陀火鈴孤克，棄祖入贅，更名寄人 (J2:832, R-GRADE): Thiên Lương is graded 陷地 / 落陷 at Thân by w2-iztro-juan2 and wqc-qing-ws2 (rt-engine-convention: V) and 入廟 / 廟 / V at Dần by all three, so the arm can apply at this pair\'s seats only at Thân; brightness is not evaluated, so the unit is UNRESOLVED at Thân (branch-keyed, no brightness leaf).' },
        notComputable: [NC.GRADE, NC.SUPPORT, NC.RGRADE],
        notes: 'Pair clause of the Thiên Đồng entry (J2:825). Thiên Đồng and Thiên Lương share a palace only at Dần or Thân. The co-host Thiên Lương entry (J2:833) reads the same pair as 天同同加四殺有刑，無殺無刑 (agreeing: no harm without the 四殺); its grade-keyed opening 天梁陷地… is gated at Thân. The host opening 天同獨守廟旺無刑 is solo and grade-keyed: not met beside a co-host, disclosed. J2:818 P-D notice shown. Mixed reading (無刑 或 退祖業) kept with both limbs; never a certain prediction about the parents.' },
    // ---- Phúc Đức: Vũ Khúc entry J2:794-795 武曲勞心費力，入廟安然享福，破軍同東走西行，不寧靜，天相同老境安康，七殺同欠安康，貪狼同晚年享福，見火鈴星安逸，加羊陀操心得力。
    { id: 'P2:vu_khuc:phuc_duc:1', host: 'vu_khuc', cohost: 'pha_quan', palace: 'phuc_duc', line: 794, clause: '破軍同東走西行，不寧靜',
        gloss: 'With Phá Quân: running east and travelling west, never at peace.', valence: 'UNFAVOURABLE', domains: ['WELLBEING'], kind: 'CO_HOST_VARIANT', branches: [6, 12],
        tailIn: S6, adjacent: null, keys: [K.KIAN], coLine: 805,
        tailText: 'the host tails 見火鈴星安逸 / 加羊陀操心得力 (after 貪狼同晚年享福) and the co-host Phá Quân tail 加羊陀火鈴空劫操心，不得寧靜 (after 紫微同安樂)',
        tailLines: [795, 805],
        tailRule: 'EX-1 entry-level tails: J2:795 見火鈴星安逸 (P2-KIAN bare tail 見 = host presence) and 加羊陀操心得力 (explicit 加 list) give their own reading when Hỏa Tinh, Linh Tinh, Kình Dương or Đà La is in Phúc Đức; the co-host Phá Quân tail 加羊陀火鈴空劫操心，不得寧靜 (J2:805) names all six: any of the six in Phúc Đức EXCLUDES (the tail reading governs).',
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: 'Pair clause of the Vũ Khúc entry (J2:794). Vũ Khúc and Phá Quân share a palace only at Tỵ or Hợi. The co-host Phá Quân entry (J2:805) reads the same pair as 武曲同欠安 (agreeing adverse); its opening 破軍勞心費力 is not grade-keyed and agrees in polarity. The host opening 武曲勞心費力，入廟安然享福 reverses by grade: whether it co-applies beside a pair clause is the open SCOPE-1 question (disclosed as a project convention with its alternative); its 入廟 arm is not evaluated. Not one of the RC-B pairs.' },
    { id: 'P2:vu_khuc:phuc_duc:2', host: 'vu_khuc', cohost: 'thien_tuong', palace: 'phuc_duc', line: 794, clause: '天相同老境安康',
        gloss: 'With Thiên Tướng: old age peaceful and healthy.', valence: 'FAVOURABLE', domains: ['WELLBEING'], kind: 'CO_HOST_VARIANT', branches: [3, 9],
        tailIn: S6, adjacent: null, keys: [K.KIAN], coLine: 802,
        tailText: 'the host tails 見火鈴星安逸 / 加羊陀操心得力 (after 貪狼同晚年享福) and the co-host Thiên Tướng tail 加羊陀火鈴空劫不得心靜 (after 太陽同福壽雙全)',
        tailLines: [795, 802],
        tailRule: 'EX-1 entry-level tails: J2:795 見火鈴星安逸 (P2-KIAN) and 加羊陀操心得力 (explicit 加 list); the co-host Thiên Tướng tail 加羊陀火鈴空劫不得心靜 (J2:802) names all six: any of the six in Phúc Đức EXCLUDES.',
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: 'Pair clause of the Vũ Khúc entry (J2:794). Vũ Khúc and Thiên Tướng share a palace only at Dần or Thân. The co-host Thiên Tướng entry (J2:802) has no 武曲 clause; its opening 天相安逸享福有壽 is not grade-keyed and agrees in polarity. The host opening 武曲勞心費力，入廟安然享福 reverses by grade: whether it co-applies beside a pair clause is the open SCOPE-1 question; under that alternative its grade-keyed reading would also apply and is not evaluated, so the reading would not be given (disclosed).' },
    // ---- Tài Bạch: Vũ Khúc entry J2:638-639 武曲豐足化吉有巨萬家資，無吉加鬧中進財，破軍同…，天相同…，七殺同白手生財成家，貪狼同三十年後方發財，加羊陀火鈴不聚極怕空亡。
    { id: 'P2:vu_khuc:tai_bach:1', host: 'vu_khuc', cohost: 'that_sat', palace: 'tai_bach', line: 639, clause: '七殺同白手生財成家',
        gloss: 'With Thất Sát: makes wealth from empty hands and founds a household.', valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'CO_HOST_VARIANT', branches: [4, 10],
        tailIn: [...OWN4, 'dia_khong'], adjacent: null, keys: [K.KONG],
        tailText: 'the host tail 加羊陀火鈴不聚極怕空亡 (after 貪狼同三十年後方發財)', tailLines: [639],
        tailRule: 'EX-1 entry-level tail J2:639 加羊陀火鈴不聚極怕空亡 (explicit 加 list; 空亡 = 地空 at J2:639 only, P2-KONG): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh or Địa Không in Tài Bạch EXCLUDES. Địa Kiếp is not named by the tail and has no entry in this section.',
        notComputable: [NC.GRADE, NC.SUPPORT, 'RU.READING_OPEN (化吉 in the solo opening 武曲豐足化吉有巨萬家資 is not a Hóa operand under MDC-D3/1#L-10; the opening is solo-scoped and not evaluated here)'],
        notes: 'Pair clause of the Vũ Khúc entry (J2:639). Vũ Khúc and Thất Sát share a palace only at Mão or Dậu. The Tài Bạch section has no Thất Sát entry (no peer reading). The tail 加羊陀火鈴不聚極怕空亡 follows 貪狼同三十年後方發財, not this clause. The solo opening 武曲豐足化吉有巨萬家資，無吉加鬧中進財 (J2:638) is SCOPE-1 (Vũ Khúc alone at Thìn/Tuất) with the unevaluated 化吉 / 無吉 limbs: not authored, disclosed. Not authored from the same entry: 破軍同東來西去先無後有 (the co-host Phá Quân entry J2:651 grade-keyed 陷宮破不祖聚 may apply at both Tỵ and Hợi on rt-engine-convention, so it would never apply), 天相同財帛豐盈，遇貴生財成家 (貴 not adopted, GUI-B; co-host J2:648 耗忌 limb).' },
    { id: 'P2:vu_khuc:tai_bach:2', host: 'vu_khuc', cohost: 'tham_lang', palace: 'tai_bach', line: 639, clause: '貪狼同三十年後方發財',
        gloss: 'With Tham Lang: wealth comes only after thirty years.', valence: 'MIXED', domains: ['WEALTH'], kind: 'CO_HOST_VARIANT', branches: [2, 8],
        tailIn: [...OWN4, 'dia_khong'], adjacent: 'the host tail 加羊陀火鈴不聚極怕空亡 (J2:639)', keys: [K.KONG], coLine: 645,
        tailText: 'the host tail 加羊陀火鈴不聚極怕空亡', tailLines: [639, 645],
        tailRule: 'EX-1 tail J2:639 加羊陀火鈴不聚極怕空亡 directly follows this clause (explicit 加 list; 空亡 = 地空 at J2:639, P2-KONG): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh or Địa Không in Tài Bạch EXCLUDES. The co-host Tham Lang clause 見火星三十年前成敗，三十年後橫發 (J2:645) names Hỏa Tinh, already in the tail.',
        notComputable: [NC.GRADE, NC.SUPPORT, 'R-GRADE (seat convention: co-host Tham Lang J2:645 陷地貧窮: every registered profile grades Tham Lang 廟 / M at Sửu and Mùi, so the arm is not gated at this pair\'s seats; disclosed with the alternative)'],
        notes: 'Pair clause of the Vũ Khúc entry (J2:639). Vũ Khúc and Tham Lang share a palace only at Sửu or Mùi. The co-host Tham Lang entry (J2:645) has no 武曲 clause; its grade-keyed 貪狼廟旺橫發，陷地貧窮 is not evaluated: the adverse 陷地 limb is not gated because no registered profile grades Tham Lang below 廟 at Sửu/Mùi (a disclosed project convention; the alternative gates both seats and the reading is never given). The solo opening of the Vũ Khúc entry is SCOPE-1 and not evaluated (化吉 not a Hóa operand).' },
    // ---- Phu Thê: Tham Lang entry J2:586 貪狼男女不得美，三次作新郎，入廟宜遲娶，廉貞同主克，加羊陀火鈴主生離，紫微同年長方可對。
    { id: 'P2:tham_lang:phu_the:1', host: 'tham_lang', cohost: null, palace: 'phu_the', line: 586, clause: '貪狼男女不得美，三次作新郎',
        gloss: 'Tham Lang (alone): for man and woman alike the match is not fine; three times a bridegroom.', valence: 'UNFAVOURABLE', domains: ['MARRIAGE'], kind: 'SOLO_OPENING',
        open: ['vu_khuc'], listed: ['liem_trinh', 'tu_vi'], branches: [1, 3, 5, 7, 9, 11], tailIn: OWN4, adjacent: null, keys: [],
        tailText: 'the host tail 加羊陀火鈴主生離 (after 廉貞同主克)', tailLines: [586],
        tailRule: 'EX-1 entry-level tail J2:586 加羊陀火鈴主生離 (explicit 加 list): Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Phu Thê EXCLUDES. Địa Không and Địa Kiếp are not named by the tail and have no entry of their own in this section.',
        grade: { star: 'tham_lang', branches: [5, 11], lines: [586], rule: 'Host entry grade-keyed arm 入廟宜遲娶 (J2:586, R-GRADE): it qualifies the opening (should marry late when in temple). Tham Lang is graded 入廟 / 廟 at Thìn and Tuất by w2-iztro-juan2 and wqc-qing-ws2 and below 廟 at Tý, Dần, Ngọ, Thân on all three profiles, so the arm can apply on the solo seats only at Thìn / Tuất: UNRESOLVED there (branch-keyed, no brightness leaf).' },
        notComputable: [NC.SCOPE, NC.SUPPORT, NC.RGRADE],
        notes: 'Opening of the Tham Lang entry (J2:586). Tham Lang is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Solo-scoped (SCOPE-1): the entry reads Liêm Trinh (Tỵ/Hợi) and Tử Vi (Mão/Dậu) in its own pair clauses (seats DOES_NOT_APPLY); it has no clause for Vũ Khúc (Sửu/Mùi): that seat is UNRESOLVED. The grade-keyed 入廟宜遲娶 is gated at Thìn/Tuất. The tail 加羊陀火鈴主生離 follows 廉貞同主克; read entry-level it excludes this opening (EX-1, disclosed with its alternative). 三次作新郎 is the book\'s wording, never a certain prediction about the reader\'s marriages.' },
    { id: 'P2:tham_lang:phu_the:2', host: 'tham_lang', cohost: 'liem_trinh', palace: 'phu_the', line: 586, clause: '廉貞同主克',
        gloss: 'With Liêm Trinh: rules harm (between spouses).', valence: 'UNFAVOURABLE', domains: ['MARRIAGE'], kind: 'CO_HOST_VARIANT', branches: [6, 12],
        tailIn: OWN4, adjacent: 'the host tail 加羊陀火鈴主生離 (J2:586)', keys: [], coLine: 583,
        tailText: 'the host tail 加羊陀火鈴主生離', tailLines: [586, 583],
        tailRule: 'EX-1 tail J2:586 加羊陀火鈴主生離 directly follows this clause (explicit 加 list; binds it under both readings): Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Phu Thê EXCLUDES. The co-host Liêm Trinh tail 加，羊陀火鈴主生離 (J2:583) names the same four.',
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: 'Pair clause of the Tham Lang entry (J2:586). Tham Lang and Liêm Trinh share a palace only at Tỵ or Hợi. The co-host Liêm Trinh entry (J2:583) reads the same pair as 即貪狼同愈克 (agreeing, stronger); its opening 廉貞三度作新郎 agrees in polarity. The host grade arm 入廟宜遲娶 cannot apply here (every registered profile grades Tham Lang 陷 / H at Tỵ and Hợi) and is not gated (disclosed). Địa Không / Địa Kiếp are not named by either tail.' },
    // ---- Tử Tức: Phá Quân entry J2:622 破軍入廟三人，剛強之子，紫微同三人，武曲同加昌曲左右有三人，廉貞同一人，見羊陀相生有製，無製見空劫火陀少子。
    { id: 'P2:pha_quan:tu_tuc:1', host: 'pha_quan', cohost: 'tu_vi', palace: 'tu_tuc', line: 622, clause: '紫微同三人',
        gloss: 'With Tử Vi: three children.', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT', branches: [2, 8],
        tailIn: S6, adjacent: null, keys: [K.J604, K.KIAN], coLine: 605,
        tailText: 'the host tail 見羊陀相生有製，無製見空劫火陀少子 (after 廉貞同一人) and the co-host Tử Vi tail 加羊陀火鈴空劫只一雙 (after 加左右昌曲有五人)',
        tailLines: [622, 605],
        tailRule: 'EX-1 entry-level tails: the co-host Tử Vi tail 加羊陀火鈴空劫只一雙 (J2:605, explicit 加 list) names all six; the host tail 見羊陀相生有製，無製見空劫火陀少子 (J2:622, P2-KIAN bare 見) names 羊陀 / 空劫火陀 with 相生 / 有製 / 無製 conditions that are not evaluated here: any of the six in Tử Tức EXCLUDES.',
        notComputable: [NC.GRADE, NC.SUPPORT, 'RU.UNDEFINED_SET (相生 / 有製 / 無製 of the host tail are not evaluated and P2-XIANGSHENG-ZHI is not used: the co-host Tử Vi tail already excludes the six)'],
        notes: 'Pair clause of the Phá Quân entry (J2:622). Phá Quân and Tử Vi share a palace only at Sửu or Mùi. The co-host Tử Vi entry (J2:605) reads the same pair as 破軍同三人 (agreeing count). Its grade-keyed opening 紫微廟旺男三女二 and its 加左右昌曲有五人 give other counts: the opening is read as not reaching a pair the entry names in its own clause (project convention, alternative disclosed; counts never netted); 左右昌曲 are CO-1 arms. The host opening 破軍入廟三人，剛強之子 is grade-keyed (agreeing count), not evaluated. J2:601 and J2:604 notices shown. 三人 is the book\'s count, never a certain number of children.' },
    { id: 'P2:pha_quan:tu_tuc:2', host: 'pha_quan', cohost: 'liem_trinh', palace: 'tu_tuc', line: 622, clause: '廉貞同一人',
        gloss: 'With Liêm Trinh: one child.', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT', branches: [4, 10],
        tailIn: S6, adjacent: 'the host tail 見羊陀相生有製，無製見空劫火陀少子 (J2:622) and, under the list reading, the co-host Liêm Trinh tail 再加羊陀火鈴空劫全無 (J2:612)', keys: [K.J604, K.KIAN], coLine: 612,
        tailText: 'the host tail 見羊陀相生有製，無製見空劫火陀少子 and the co-host Liêm Trinh tail 再加羊陀火鈴空劫全無', tailLines: [622, 612],
        tailRule: 'EX-1 tails: the host tail 見羊陀相生有製，無製見空劫火陀少子 (J2:622, P2-KIAN) directly follows this clause; the co-host Liêm Trinh tail 再加羊陀火鈴空劫全無 (J2:612, explicit 加 list) directly follows its clause 若貪狼破軍七殺同主孤 (list reading): any of the six in Tử Tức EXCLUDES.',
        notComputable: [NC.GRADE, NC.SUPPORT, 'RU.UNDEFINED_SET (相生 / 有製 / 無製 of the host tail are not evaluated and P2-XIANGSHENG-ZHI is not used: the co-host Liêm Trinh tail already excludes the six)', 'RU.READING_OPEN (J2:612 若貪狼破軍七殺同: list reading (any one, project reading after the RC-B analysis) or compound reading (never met: the three cannot all share a palace with Liêm Trinh); disclosed)'],
        notes: 'Pair clause of the Phá Quân entry (J2:622). Phá Quân and Liêm Trinh share a palace only at Mão or Dậu. The co-host Liêm Trinh entry (J2:612) reads 若貪狼破軍七殺同主孤，再加羊陀火鈴空劫全無: on the list reading (each of 貪狼, 破軍, 七殺 with Liêm Trinh) it reads this pair as 主孤 (agreeing) and its tail binds the pair; on the compound reading it never applies. The co-host opening 廉貞一人 agrees in count. The host opening 破軍入廟三人 is grade-keyed and cannot apply here (every registered profile grades Phá Quân 陷 / H at Mão and Dậu), not gated, disclosed. J2:601 and J2:604 notices shown. 一人 is the book\'s count, never a certain number of children.' },
];
export const UNITS = RAW.map(u => ({ ...u, condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
export const NOT_AUTHORED = [
    { palace: 'phu_mau', cell: 'phu_mau:thien_dong', line: 825, clause: '巨門同欠和', reason: 'The co-host Cự Môn entry opening 巨門陷地傷克棄祖過房 (J2:830) is grade-keyed adverse and every registered profile grades Cự Môn H / 不得地 at Sửu and Mùi, the only seats of this pair, so a gated unit would never apply; its own Thiên Đồng clause is garbled (天機同重，拜天同同或退祖無刑).' },
    { palace: 'phu_mau', cell: 'phu_mau:thien_dong', line: 825, clause: '天同獨守廟旺無刑', reason: 'Solo (獨守, SOLO-DEF) and grade-keyed (廟旺): needs D-1.' },
    { palace: 'phu_mau', cell: 'phu_mau:thien_dong', line: 825, clause: '加四殺重拜父母', reason: 'Conditional tail: no registration path for a conditional tail unit; kept as the exclusion of the pair units.' },
    { palace: 'phu_mau', cell: 'phu_mau:thien_dong', line: 825, clause: '加羊陀火鈴空劫父母不全', reason: 'Conditional tail: no registration path; kept as the exclusion of the pair units.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:vu_khuc', line: 795, clause: '七殺同欠安康', reason: 'The co-host Thất Sát entry (J2:803) has a grade-keyed favourable opening 七殺入廟享福 of opposite polarity and a 陷地 limb; rt-engine-convention grades Thất Sát H at Mão/Dậu while w2/wqc grade it 旺: held back rather than rely on a seat convention for an opposite-polarity arm.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:vu_khuc', line: 795, clause: '貪狼同晚年享福', reason: 'The co-host Tham Lang entry (J2:800) has no 武曲 clause and its unconditional opening 貪狼勞心不安 is adverse against this favourable clause; whether it co-applies (SCOPE-1) is open, so the reading could never be released without that decision.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:vu_khuc', line: 794, clause: '武曲勞心費力，入廟安然享福', reason: 'The opening reverses its own polarity by grade (D-1).' },
    { palace: 'tai_bach', cell: 'tai_bach:vu_khuc', line: 638, clause: '武曲豐足化吉有巨萬家資', reason: 'Solo opening with the 化吉 limb (not a Hóa operand under L-10) and 無吉加 (JI three-way rule): left visible as not evaluated, not authored in this batch.' },
    { palace: 'tai_bach', cell: 'tai_bach:vu_khuc', line: 638, clause: '破軍同東來西去先無後有', reason: 'Co-host Phá Quân grade-keyed adverse 陷宮破不祖聚 (J2:651) may apply at both seats (rt-engine-convention H at Tỵ/Hợi): a gated unit would never apply.' },
    { palace: 'tai_bach', cell: 'tai_bach:vu_khuc', line: 638, clause: '天相同財帛豐盈，遇貴生財成家', reason: '遇貴: 貴 is not adopted (GUI-B deferred); the co-host Thiên Tướng entry (J2:648) carries 耗忌 limbs.' },
    { palace: 'phu_the', cell: 'phu_the:tham_lang', line: 586, clause: '紫微同年長方可對', reason: 'The co-host Tử Vi entry (J2:577) reads 貪狼同有吉星免刑 (with 吉星 no harm), which conditions the same pair differently; CO-1 / JI interplay not decided.' },
    { palace: 'phu_the', cell: 'phu_the:tham_lang', line: 586, clause: '加羊陀火鈴主生離', reason: 'Conditional tail: no registration path; kept as the exclusion.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:pha_quan', line: 622, clause: '武曲同加昌曲左右有三人', reason: 'Hard count contradiction with the co-host Vũ Khúc entry 破軍同主刑，止有一人 (J2:609); not one of the five RC-B pairs of P2-RECIPROCAL.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:pha_quan', line: 622, clause: '見羊陀相生有製，無製見空劫火陀少子', reason: 'Conditional tail with 相生 / 無製 (P2-XIANGSHENG-ZHI: 無製 UNRESOLVED): no registration path; kept as the exclusion.' },
];

// ---- Witness search plan (tools/search-witnesses.mjs): predicates on the observed palace facts f and its main stars ms.
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const support = [...PALACES[u.palace].support, ...OWN4];
    const seat = u.cohost === null ? (f, ms) => ms.length === 1 && ms[0] === u.host : (f, ms) => ms.length === 2 && ms.includes(u.host) && ms.includes(u.cohost);
    const gated = f => Boolean(u.grade) && u.grade.branches.includes(f.branchId);
    const quiet = f => !has(f.stars, [...SAT6, ...support]) && !has(f.oppositeStars, SAT6);
    const r = {
        positive: [(f, ms) => seat(f, ms) && !gated(f) && quiet(f), 'APPLIES'],
        tail_excluded: [(f, ms) => seat(f, ms) && has(f.stars, u.tailIn), 'EXCLUDED'],
        opposite_only: [(f, ms) => seat(f, ms) && !gated(f) && !has(f.stars, [...SAT6, ...support]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        support_star: [(f, ms) => seat(f, ms) && !gated(f) && !has(f.stars, SAT6) && !has(f.oppositeStars, SAT6) && has(f.stars, PALACES[u.palace].support), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    if (u.grade) r.grade_seat = [(f, ms) => seat(f, ms) && gated(f) && quiet(f), 'UNRESOLVED'];
    if (u.tailIn.length < 6) r.unnamed_malefic = [(f, ms) => seat(f, ms) && !gated(f) && has(f.stars, SAT6.filter(s => !u.tailIn.includes(s))) && !has(f.stars, [...u.tailIn, ...support]) && !has(f.oppositeStars, SAT6), 'APPLIES'];
    if (u.cohost === null) {
        r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
        r.open_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.open) && quiet(f), 'UNRESOLVED'];
    } else {
        r.other_seat = [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost), 'DOES_NOT_APPLY'];
    }
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: 'The seat holds, none of the six malefics is in the palace or opposite, no CO-1 supporting or malefic own-entry star is present and the seat is not grade-gated: APPLIES.',
    tail_excluded: 'The seat holds and a star of the adverse tail is in the palace itself: the tail reading governs, EXCLUDED.',
    opposite_only: 'The seat holds, no malefic or CO-1 star is in the palace, but one of the six malefics sits only in the opposite palace: never dropped, UNRESOLVED.',
    support_star: 'The seat holds with no malefic in the palace or opposite, but a supporting star with its own reading in this section is present (CO-1): UNRESOLVED.',
    wrong_host: 'The host star is not in the palace: DOES_NOT_APPLY.',
    grade_seat: 'The seat holds at a branch where the grade-keyed arm could apply on a registered brightness profile; brightness is not evaluated: UNRESOLVED.',
    unnamed_malefic: 'The seat holds with only a malefic the tail does not name (and that has no own entry in this section) in the palace: no exclusion applies, APPLIES.',
    listed_cohost: 'The host shares the palace with a main star its entry reads in its own pair clause: the solo opening does not apply (SCOPE-1).',
    open_cohost: 'The host shares the palace with a main star its entry does not read: SCOPE-1 leaves that seat UNRESOLVED.',
    other_seat: 'The host is in the palace without the named co-host: DOES_NOT_APPLY.',
}[role]);
