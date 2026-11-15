// Batch BR1 (Workstream A / Agent 1): P2 solo grade-keyed units for six BLOCKED_D1 major-star cells of Thiên Cơ and Thái Dương, one packet
// per function palace (Quan Lộc, Nô Bộc, Tật Ách, Huynh Đệ, Tài Bạch). AI domain research by Claude (claude-opus-5-5), every clause and
// every filter re-checked by hand against the exact characters of the pinned J2 text; not a human, expert or owner decision; not a
// review; not a release. New immutable packets (no earlier packet is edited); helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Why. These are the first palace units that carry a BRIGHTNESS LEAF. They are written for MDC-P2BR/1 (owner decision OD-D1D6-P2-01 +
// clarification OD-D1D6-P2-01a; backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md), which is implemented
// (#602) but NOT adopted: no adoption or AI_DELEGATED_DOMAIN_DECISION record for MDC-P2BR/1 exists and nothing is pinned. Every unit is
// READY_PENDING_DECISION on MDC-P2BR/1#P2-BR (Thái Dương units also on #P2-BR-DN) and evaluates UNRESOLVED (P2_DECISION_PENDING) until
// that contract is active on the trusted base AND the w2-iztro-juan2 profile approval (covering INF-W2-FOLD-01) is carried by the
// capability. Seat analysis follows docs/knowledge/research/d1-d6-brightness-decision/P2_IMPACT.md under profile W2_FOLD_P2.
//
// Brightness leaf. {op:'brightness', target:<function palace>, star:<host>, grades:[letters]} (Wave 1 letters: M 廟, V 旺, H 陷), graded
// by the palace hook at the branch of the function palace that holds the star (createD1Hook palace scope). Strict 閑 (OD-D1D6-P2-01a):
// Thiên Cơ at Tị carries the 閑 overlay, so every leaf there is UNRESOLVED. Thiên Cơ grades at its solo seats come through the
// INF-W2-FOLD-01 label fold (入廟 -> 廟, 陷地 -> 陷); the hook refuses them (FOLD_NOT_APPROVED) unless the profile approval covers the fold.
// 廟旺 (two words) is or([M leaf, V leaf]) for Thiên Cơ (the Wave 1 encoding keeps one letter per leaf). Thái Dương leaves are evaluated
// only under DN-AGREE/1 + COMBINED (MDC-P2BR/1#P2-BR-DN, Nô Bộc and Tài Bạch only, 子 / 午 hours only); 廟旺 is ONE set-valued leaf
// grades ['M','V'] (the COMBINED set reading); every other hour is UNRESOLVED (DN_BOUNDARY_OPEN).
//
// Scope. Each unit is the host's own grade-keyed clause, read for the host ALONE among main stars (SCOPE-1, D-8a: the entry's own pair
// clauses govern the pairs it names, those seats DOES_NOT_APPLY; an unnamed pair is UNRESOLVED, and DOES_NOT_APPLY only where the grade
// leaf itself cannot hold). Exclusion layout (every unit): or([ $.items[0] the entry's own malefic tail or rider (EX-1: EXCLUDE for a
//   favourable or neutral clause whose tail is adverse; WITHHOLD = UNRESOLVED for an adverse clause whose tail intensifies, never served
//   weakened; READING_OPEN riders UNRESOLVED), $.items[1] any of the six malefics only in the opposite palace (B3-ADJ-v1-016,
//   UNRESOLVED), $.items[2] CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED) ]).
// Operands: presence / co-host / branch predicates, the brightness leaf (MDC-P2BR/1) and, for Huynh Đệ, the recorded AUTHORITY_V2 decision
// P2-KIAN (bare tail 見 = presence in the palace). No 忌, 化, bare 殺, 吉, 耗, bare 空 or 相生 operand.
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { BR: 'MDC-P2BR/1#P2-BR', DN: 'MDC-P2BR/1#P2-BR-DN', KIAN: 'MDC-P2SETS/1#P2-KIAN' };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'], BR = ['SCH.BRIGHTNESS'];

export const PALACES = {
    quan_loc: { file: 'quan-loc-units-br1.json', label: 'Quan Lộc (官祿宮)', co1Lines: [755, 756, 757, 758, 759, 760, 761, 762, 763],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:755-763): J2:755 文昌 (入廟, with 科權祿), J2:756 文曲 (廟旺 / 陷宮; 加羊陀火鈴空劫平常), J2:757 左輔 (入廟; 見羊陀火鈴空劫進退聲名), J2:758 右弼 (陷宮成敗有貶謫; 見美陀火鈴空劫亦有黜降) and J2:759 祿存 give their own career readings in Quan Lộc; J2:760 擎羊 (入廟 / 陷地), J2:761 陀羅 (獨守; 加吉星), J2:762 火星 and J2:763 鈴星 (獨守旺宮 / 陷地) give their own readings: UNRESOLVED when present. The section has no 魁鉞, 地空 or 地劫 entry; J2:764 鬥君 is annual.' },
    no_boc: { file: 'no-boc-units-br1.json', label: 'Nô Bộc (奴仆宮)', co1Lines: [727, 728, 729, 730, 731, 732, 733, 734, 735],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:727-735): J2:727 文昌 (入廟獨守), J2:728 文曲 (入廟 / 陷宮), J2:729 左輔 and J2:730 右弼 (獨守 limbs, 加…耗忌 limbs) and J2:731 祿存 (奴仆多 / 見…耗忌欠力) give their own servant readings in Nô Bộc; J2:732 擎羊, J2:733 陀羅, J2:734 火星 and J2:735 鈴星 give their own (mostly adverse, partly grade-keyed) readings: UNRESOLVED when present. The section has no 地空 / 地劫 entry; J2:736 鬥君 is annual.' },
    tat_ach: { file: 'tat-ach-units-br1.json', label: 'Tật Ách (疾厄宮)', co1Lines: [678, 679, 680, 681, 682, 683, 684, 685],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'], co1Malefics: SAT6,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:678-685, as in the Tật Ách d2 packet): J2:678 文昌 (獨守災少; 加羊陀火鈴空劫災多), J2:679 文曲 (坐陷宮災有), J2:680 左輔, J2:681 右弼 and J2:682 祿存 (見羊陀火鈴四肢必傷殘; 加空劫玫暗疾延生) give their own health readings in Tật Ách; J2:683 陀羅, J2:684 擎羊 and J2:685 羊鈴 give their own readings; Địa Không / Địa Kiếp are named by the supporting entries\' own tails: any of the six malefics or of the five supporting stars in Tật Ách is UNRESOLVED (some run against, some intensify the reading; never netted, never served weakened). J2:686 鬥君 is annual.' },
    huynh_de: { file: 'huynh-de-units-br1.json', label: 'Huynh Đệ (兄弟宮)', co1Lines: [568, 569, 570, 571, 572, 573, 574],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:568-574): J2:568 文昌文曲 (諸宮皆有三人; grade-keyed malefic limbs; 加空劫全無), J2:569 左輔, J2:570 右弼 (加羊陀火鈴二人, 有空劫欠力不和) and J2:571 祿存 (相生 / 見殺) give their own sibling counts in Huynh Đệ; J2:572 羊玲, J2:573 火星 and J2:574 鈴星 give their own counts: UNRESOLVED when present (counts never netted). J2:575 鬥君 is annual.' },
    tai_bach: { file: 'tai-bach-units-br1.json', label: 'Tài Bạch (財帛宮)', co1Lines: [653, 654, 655, 656, 657, 658, 659, 660, 661],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:653-661): J2:653 文昌, J2:654 文曲 (入廟, grade-keyed), J2:655 左輔右弼, J2:656 祿存 (with 耗忌 limbs) and J2:661 魁鉞 give their own wealth readings in Tài Bạch; J2:657 擎羊 (辰戌丑未 / 陷地), J2:658 陀羅 (陷宮), J2:659 火星 (獨守 / 陷宮) and J2:660 鈴星 (入廟獨守 / 陷地) give their own readings: UNRESOLVED when present. The host entry J2:637 also names Lộc Tồn in its own clause 祿存同操心得財玫大富 (a further, favourable reading): Lộc Tồn present is UNRESOLVED. J2:662 鬥君 is monthly.' },
};

const bright = (palace, star, grades, within) => m({ op: 'brightness', target: palace, star, grades }, 'SCHOOL_RULE', BR, within);
/** The grade condition of a unit: one leaf, or (Thiên Cơ 廟旺) or of one-letter leaves. */
function gradeTree(u, within) {
    const { or } = trees(u.palace);
    if (u.dn || u.grades.length === 1) return bright(u.palace, u.host, u.grades, within);
    return or(u.grades.map(g => bright(u.palace, u.host, [g], within)), 'SCHOOL_RULE', BR, within);
}
function condition(u) {
    const { or, and, unresolved } = trees(u.palace);
    const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    const solo = and([gate, gradeTree(u, S1)], 'SOURCE_STATED', [], S1);
    const open = u.open.map(s => and([m({ op: 'same_palace', target: u.palace, starIds: [u.host, s] }, 'SOURCE_STATED', [], S1), gradeTree(u, S1), unresolved([], S1)], 'SOURCE_STATED', [], S1));
    return open.length ? or([solo, ...open], 'PROJECT_CONVENTION', S1) : solo;
}
function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'tail') {
        // EXCLUDE: or(tail stars) (the adverse tail governs). WITHHOLD / READING_OPEN: and(or(tail stars), unresolved) (never served weakened).
        items.push(u.tail.mode === 'EXCLUDE' ? or(u.tail.stars.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL)
            : and([or(u.tail.stars.map(s => sp(s, TAIL)), 'SOURCE_STATED', [], TAIL), unresolved(['RU.READING_OPEN'], TAIL)], 'PROJECT_CONVENTION', TAIL));
    }
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop !== 'co1') {
        const P = PALACES[u.palace], mal = P.co1Malefics ?? OWN4;
        items.push(and([or([...P.support, ...mal].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W));
    }
    return or(items);
}
function alternatives(u) {
    const alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE: the grade clause read for every seat of the host, the brightness leaf kept)', path: '$',
        condition: clean(and2(u)) }];
    alts.push({ convention: 'EX-1', alternative: u.tail.alternative, path: '$.items[0]', exclusion: clean(exclusion(u, u.tail.adjacent ? null : 'tail')) });
    alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated and the reading is given)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms; both readings shown, never netted)', path: '$.items[2]', exclusion: clean(exclusion(u, 'co1')) });
    return alts;
}
function and2(u) { const { sp, and } = trees(u.palace); return and([sp(u.host), gradeTree(u)]); }
const arms = u => [
    { path: '$.items[0]', lines: u.tail.lines, rule: u.tail.rule },
    { path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (B3-ADJ-v1-016): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule },
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: the grade clause is read for the host alone; the entry\'s own pair clauses govern the pairs it names; alternative disclosed)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    BR: 'SCH.BRIGHTNESS (MDC-P2BR/1#P2-BR, NOT ADOPTED: the leaf is graded by w2-iztro-juan2 at the branch of the function palace holding the star; UNRESOLVED until the contract is active and the W2 profile approval, covering INF-W2-FOLD-01, is carried by the capability; strict 閑 per OD-D1D6-P2-01a; the displayed Tân Biên grade is attribution only)',
    DN: 'DN-AGREE/1 + COMBINED (MDC-P2BR/1#P2-BR-DN, NOT ADOPTED: Thái Dương leaves at Nô Bộc / Tài Bạch decided only for 子 (night) or 午 (day) hours against the seat grade; every other hour UNRESOLVED, DN_BOUNDARY_OPEN; no new day/night boundary)',
    TCFOLD: 'INF-W2-FOLD-01 (Thiên Cơ solo-seat grades 入廟 / 陷地 are folded labels; without fold approval the hook answers FOLD_NOT_APPROVED)',
};
const S6 = SAT6;
const RAW = [
    // ---- Quan Lộc J2:739 天機入廟權貴，會文曲為良巨，見羊陀火鈴方宜，天梁同文武之材，太陰同名振邊夷，陷宮退官失職，吏員立腳。
    { id: 'P2:thien_co:quan_loc:1', host: 'thien_co', palace: 'quan_loc', line: 739, clause: '天機入廟權貴', grades: ['M'], dn: false,
        gloss: 'Thiên Cơ (alone) in temple: authority and rank.', valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], kind: 'SOLO_OPENING',
        listed: ['thien_luong', 'thai_am'], open: ['cu_mon'], branches: [1, 2, 6, 7, 8, 12], keys: [K.BR],
        tail: { stars: [...OWN4, 'van_khuc'], mode: 'READING_OPEN', adjacent: true, lines: [739],
            rule: 'Riders J2:739 會文曲為良巨 (directly after this clause; 會 zone not encoded: Văn Khúc in Quan Lộc is a further favourable reading) and 見羊陀火鈴方宜 (directly after it; 見 = presence; the polarity of 方宜 beside an 入廟 clause is open): Văn Khúc, Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Quan Lộc is UNRESOLVED (RU.READING_OPEN; never netted). Địa Không / Địa Kiếp are not named by the entry and the section has no entry for them.',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the two riders directly follow this clause, so they attach here under both readings; exclusion unchanged, EX-1 not decisive)' },
        notComputable: [NC.BR, NC.TCFOLD, NC.SCOPE, NC.SUPPORT, 'RU.READING_OPEN (J2:739 見羊陀火鈴方宜: literally "only on seeing 羊陀火鈴 is it fitting"; read as a rider whose polarity is open, UNRESOLVED when present)', 'RU.READING_OPEN (J2:739 會文曲為良巨: 會 (meeting) zone not encoded; only in-palace presence is evaluated, the tam hợp / opposite reading of 會 is disclosed)'],
        notes: 'Grade-keyed opening of the Thiên Cơ entry (J2:739). Thiên Cơ is alone among main stars at Tý, Sửu, Tị, Ngọ, Mùi, Hợi. Under W2_FOLD_P2 the 入廟 leaf holds at Tý / Ngọ (入廟, folded 廟), fails at Sửu / Mùi (陷地) and Hợi (和平), and is UNRESOLVED at Tị (閑 overlay, strict). The entry names Thiên Lương (Thìn / Tuất) and Thái Âm (Dần / Thân) in its own pair clauses (DOES_NOT_APPLY there); it has no clause for Cự Môn (Mão / Dậu): that seat is UNRESOLVED where the leaf could hold, and DOES_NOT_APPLY where it cannot (W2 旺地 at Mão / Dậu, not 廟). Tân Biên (T1) grades Thiên Cơ 廟 only at co-host seats (Mão / Dậu, Thìn / Tuất) and W2 / WQC at Tý / Ngọ solo: a school difference shown as attribution, never a crosswalk (BR-ATTRIBUTION/1). The adverse limb of the same entry 陷宮退官失職，吏員立腳 is a separate unit (P2:thien_co:quan_loc:2); the two are never netted.' },
    { id: 'P2:thien_co:quan_loc:2', host: 'thien_co', palace: 'quan_loc', line: 739, clause: '陷宮退官失職，吏員立腳', grades: ['H'], dn: false,
        gloss: 'Thiên Cơ (alone) in a fallen palace: retreat from office, loss of post; a footing only as a clerk.', valence: 'UNFAVOURABLE', domains: ['OFFICE', 'STATUS'], kind: 'SOLO_GRADE_LIMB',
        listed: ['thien_luong', 'thai_am'], open: ['cu_mon'], branches: [1, 2, 6, 7, 8, 12], keys: [K.BR],
        tail: { stars: [...OWN4, 'van_khuc'], mode: 'READING_OPEN', adjacent: false, lines: [739],
            rule: 'The riders J2:739 會文曲為良巨 and 見羊陀火鈴方宜 follow the opening 天機入廟權貴, not this limb (the last limb of the entry); read entry-level, Văn Khúc, Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Quan Lộc is UNRESOLVED (RU.READING_OPEN; the adverse reading is withheld, never served weakened or reversed).',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this limb; the riders 會文曲為良巨 / 見羊陀火鈴方宜 follow the opening and do not reach it; the own-entry malefic and Văn Khúc arms of $.items[2] stay)' },
        notComputable: [NC.BR, NC.TCFOLD, NC.SCOPE, NC.SUPPORT, 'RU.READING_OPEN (J2:739 陷宮退官失職 follows the pair clauses 天梁同文武之材 / 太陰同名振邊夷: read here as the host limb for the host alone; under the alternative it also reaches those pairs, where W2 grades Thiên Cơ 利益 (Thìn / Tuất) and 得地 (Dần / Thân), so the leaf cannot hold there)'],
        notes: 'Grade-keyed adverse limb, the last limb of the Thiên Cơ entry (J2:739). Under W2_FOLD_P2 the 陷 leaf holds at Sửu / Mùi (陷地, folded 陷), fails at Tý / Ngọ (入廟) and Hợi (和平) and is UNRESOLVED at Tị (閑 overlay, strict). Tân Biên grades Thiên Cơ 陷 at Dần / Hợi instead (attribution only, no crosswalk). The listed pairs (Thiên Lương, Thái Âm) are governed by their own clauses (DOES_NOT_APPLY); the unnamed Cự Môn pair (Mão / Dậu, W2 旺地) cannot meet the 陷 leaf. 吏員立腳 (a clerk\'s footing) is kept with 退官失職 as one adverse reading. Traditional symbolic reading, never a certain prediction about a career.' },
    // ---- Nô Bộc J2:714 天機入廟得力，陷空怨主，天梁同晚招，太陰同欠力，巨門加吉星有奴婢，加擎陀火鈴空劫全難。
    { id: 'P2:thien_co:no_boc:1', host: 'thien_co', palace: 'no_boc', line: 714, clause: '天機入廟得力', grades: ['M'], dn: false,
        gloss: 'Thiên Cơ (alone) in temple: servants and helpers give real help.', valence: 'FAVOURABLE', domains: ['SERVANTS'], kind: 'SOLO_OPENING',
        listed: ['thien_luong', 'thai_am', 'cu_mon'], open: [], branches: [1, 2, 6, 7, 8, 12], keys: [K.BR],
        tail: { stars: S6, mode: 'EXCLUDE', adjacent: false, lines: [714],
            rule: 'EX-1 entry-level end tail J2:714 加擎陀火鈴空劫全難 (explicit 加 list: 擎羊, 陀羅, 火星, 鈴星, 地空, 地劫; the last limb of the entry, after 巨門加吉星有奴婢): any of the six malefics in Nô Bộc EXCLUDES (the adverse tail 全難 governs, shown in full).',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this clause; the end tail 加擎陀火鈴空劫全難 follows 巨門加吉星有奴婢 and does not reach it; the own-entry malefic arms of $.items[2] stay)' },
        notComputable: [NC.BR, NC.TCFOLD, NC.SCOPE, NC.SUPPORT, 'RU.UNDEFINED_SET (J2:714 陷空怨主: the adverse grade limb carries a bare 空 operand, not defined; not authored, disclosed by direction)'],
        notes: 'Grade-keyed opening of the Thiên Cơ entry (J2:714). Under W2_FOLD_P2 the 入廟 leaf holds at Tý / Ngọ, fails at Sửu / Mùi / Hợi and is UNRESOLVED at Tị (閑, strict). The entry names Thiên Lương (晚招), Thái Âm (欠力) and Cự Môn (巨門加吉星有奴婢) in its own clauses: those seats DOES_NOT_APPLY. Tân Biên grades Thiên Cơ 廟 only at co-host seats (attribution only). The adverse limb 陷空怨主 (fallen, with 空: resents the master) is not authored (bare 空 undefined); it is named here by direction only. Traditional symbolic reading of helpers and subordinates, never a certain prediction.' },
    // ---- Tật Ách J2:666 天機繈褓多災，陷地頭面破相，巨門同血氣疾，天梁同下部疾，太陰同瘡災，加羊火陷宮有目疾，四肢無力。
    { id: 'P2:thien_co:tat_ach:1', host: 'thien_co', palace: 'tat_ach', line: 666, clause: '陷地頭面破相', grades: ['H'], dn: false,
        gloss: 'Thiên Cơ (alone) in a fallen place: injury to head and face, a marred appearance.', valence: 'UNFAVOURABLE', domains: ['HEALTH'], kind: 'SOLO_GRADE_LIMB',
        listed: ['cu_mon', 'thien_luong', 'thai_am'], open: [], branches: [1, 2, 6, 7, 8, 12], keys: [K.BR],
        tail: { stars: ['kinh_duong', 'hoa_tinh'], mode: 'WITHHOLD', adjacent: false, lines: [666],
            rule: 'Own end tail J2:666 加羊火陷宮有目疾，四肢無力 (Kình Dương / Hỏa Tinh; whose 陷宮 it names, Thiên Cơ\'s or the malefics\', is not stated): a further adverse reading (eye disease, weak limbs) that intensifies; not an exclusion. Kình Dương or Hỏa Tinh in Tật Ách is UNRESOLVED: the reading is withheld, never served without the further limb.',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this limb; the end tail follows 太陰同瘡災; Kình Dương / Hỏa Tinh stay UNRESOLVED through the CO-1 arm of $.items[2])' },
        notComputable: [NC.BR, NC.TCFOLD, NC.SCOPE, NC.SUPPORT, 'R-P2-3 (J2:664 section method 先看命宮星曜落陷… is a reading order, not a condition; not encoded)', 'RU.READING_OPEN (J2:666 加羊火陷宮: the referent of 陷宮 is ambiguous; not encoded as a brightness leaf)'],
        notes: 'Grade-keyed adverse limb of the Thiên Cơ entry (J2:666), directly after the ungraded opening 天機繈褓多災 (same polarity; not authored here, named by direction). Under W2_FOLD_P2 the 陷 leaf holds at Sửu / Mùi, fails at Tý / Ngọ / Hợi and is UNRESOLVED at Tị (閑, strict). Tân Biên grades Thiên Cơ 陷 at Dần / Hợi (attribution only). The entry names Cự Môn, Thiên Lương and Thái Âm in its own pair clauses (DOES_NOT_APPLY). Health reading at source strength, traditional and symbolic: a tendency, never a medical prediction or diagnosis.' },
    // ---- Huynh Đệ J2:555 天機廟旺有二人，與巨門同二人，陷地，相背不一心，天梁同二人，太陰同二三人，見羊陀火鈴雖有而克害。
    { id: 'P2:thien_co:huynh_de:1', host: 'thien_co', palace: 'huynh_de', line: 555, clause: '天機廟旺有二人', grades: ['M', 'V'], dn: false,
        gloss: 'Thiên Cơ (alone) in temple or prosperous: two siblings.', valence: 'NEUTRAL', domains: ['KIN'], kind: 'SOLO_OPENING',
        listed: ['cu_mon', 'thien_luong', 'thai_am'], open: [], branches: [1, 2, 6, 7, 8, 12], keys: [K.KIAN, K.BR],
        tail: { stars: OWN4, mode: 'EXCLUDE', adjacent: false, lines: [555],
            rule: 'EX-1 entry-level end tail J2:555 見羊陀火鈴雖有而克害 (bare tail 見 = presence in the palace, P2-KIAN; the last limb of the entry, after 太陰同二三人): Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Huynh Đệ EXCLUDES (the adverse reading 雖有而克害 governs, shown in full). Địa Không / Địa Kiếp are not named by the tail.',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this clause; the end tail follows 太陰同二三人 and does not reach it; the own-entry malefic arms of $.items[2] stay)' },
        notComputable: [NC.BR, NC.TCFOLD, NC.SCOPE, NC.SUPPORT, 'RU.READING_OPEN (J2:555 陷地，相背不一心 follows 與巨門同二人: host 陷 limb or part of the Cự Môn pair is a reading choice; not authored, disclosed by direction)'],
        notes: 'Grade-keyed opening of the Thiên Cơ entry (J2:555). 廟旺 is read as either grade: or(廟, 旺). Under W2_FOLD_P2 it holds at the solo seats Tý / Ngọ (入廟), fails at Sửu / Mùi (陷地) and Hợi (和平) and is UNRESOLVED at Tị (閑, strict); W2 旺地 at Mão / Dậu is a Cự Môn pair seat named by the entry (DOES_NOT_APPLY). The entry names Cự Môn, Thiên Lương and Thái Âm in its own pair clauses. 二人 is the book\'s count, never a certain number of siblings.' },
    // ---- Nô Bộc J2:715 太陽入廟旺主發，陷宮無分，有也怨主，會走，太陰同多招，巨門同有多招怨，加羊陀火鈴奴則背主。
    { id: 'P2:thai_duong:no_boc:1', host: 'thai_duong', palace: 'no_boc', line: 715, clause: '太陽入廟旺主發', grades: ['M', 'V'], dn: true,
        gloss: 'Thái Dương (alone) in temple or prosperous: (servants) bring the master prosperity.', valence: 'FAVOURABLE', domains: ['SERVANTS'], kind: 'SOLO_OPENING',
        listed: ['thai_am', 'cu_mon'], open: ['thien_luong'], branches: [1, 5, 6, 7, 11, 12], keys: [K.BR, K.DN],
        tail: { stars: OWN4, mode: 'EXCLUDE', adjacent: false, lines: [715],
            rule: 'EX-1 entry-level end tail J2:715 加羊陀火鈴奴則背主 (explicit 加 list; the last limb of the entry, after 巨門同有多招怨): Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Nô Bộc EXCLUDES (the adverse reading 背主 governs, shown in full). Địa Không / Địa Kiếp are not named by the tail.',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this clause; the end tail follows 巨門同有多招怨 and does not reach it; the own-entry malefic arms of $.items[2] stay)' },
        notComputable: [NC.BR, NC.DN, NC.SCOPE, NC.SUPPORT],
        notes: 'Grade-keyed opening of the Thái Dương entry (J2:715). Thái Dương is alone among main stars at Tý, Thìn, Tị, Ngọ, Tuất, Hợi. The leaf is one set-valued 廟旺 leaf under DN-AGREE/1 + COMBINED: for a 午-hour (day) birth it holds at Thìn / Tị / Ngọ (W2 旺); for a 子-hour (night) birth at Tý / Tuất / Hợi (W2 陷) it fails; every other hour, and day / night against the seat grade, is UNRESOLVED. The entry names Thái Âm (Sửu / Mùi) and Cự Môn (Dần / Thân) in its own pair clauses (DOES_NOT_APPLY); it has no clause for Thiên Lương (Mão / Dậu): UNRESOLVED where the leaf could hold. Tân Biên grades and any other school are attribution only. The adverse limb of the same entry is a separate unit (P2:thai_duong:no_boc:2); the two are never netted.' },
    { id: 'P2:thai_duong:no_boc:2', host: 'thai_duong', palace: 'no_boc', line: 715, clause: '陷宮無分，有也怨主，會走', grades: ['H'], dn: true,
        gloss: 'Thái Dương (alone) in a fallen palace: no share (of servants); any there are resent the master and will leave.', valence: 'UNFAVOURABLE', domains: ['SERVANTS'], kind: 'SOLO_GRADE_LIMB',
        listed: ['thai_am', 'cu_mon'], open: ['thien_luong'], branches: [1, 5, 6, 7, 11, 12], keys: [K.BR, K.DN],
        tail: { stars: OWN4, mode: 'WITHHOLD', adjacent: false, lines: [715],
            rule: 'Own end tail J2:715 加羊陀火鈴奴則背主 (servants betray the master): a further adverse reading that intensifies; not an exclusion. Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Nô Bộc is UNRESOLVED: the reading is withheld, never served without the further limb.',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail directly follows this limb; the end tail follows 巨門同有多招怨; the four stay UNRESOLVED through the CO-1 arm of $.items[2])' },
        notComputable: [NC.BR, NC.DN, NC.SCOPE, NC.SUPPORT, 'RU.READING_OPEN (J2:715 陷宮無分: the remaining-cells packet reads this limb as governing every Thái Dương seat including the 太陰同 / 巨門同 pairs; here it is read for the host alone (SCOPE-1), the wider reading disclosed as the alternative)'],
        notes: 'Grade-keyed adverse limb of the Thái Dương entry (J2:715), kept whole (陷宮無分，有也怨主，會走). Under DN-AGREE/1 + COMBINED the 陷 leaf holds for a 子-hour (night) birth at Tý / Tuất / Hợi (W2 陷) and fails for a 午-hour (day) birth at Thìn / Tị / Ngọ (W2 旺); every other hour is UNRESOLVED. Listed pairs (Thái Âm, Cự Môn) DOES_NOT_APPLY; Thiên Lương (Mão / Dậu) UNRESOLVED where the leaf could hold. Traditional symbolic reading, never a certain prediction about people around the reader.' },
    // ---- Tài Bạch J2:637 太陽入廟豐足，陷宮勞碌不遂，太陰同加左右吉星發財不小，祿存同操心得財玫大富，巨門同早年成敗中未充盈。
    { id: 'P2:thai_duong:tai_bach:1', host: 'thai_duong', palace: 'tai_bach', line: 637, clause: '陷宮勞碌不遂', grades: ['H'], dn: true,
        gloss: 'Thái Dương (alone) in a fallen palace: toil without attaining (wealth).', valence: 'UNFAVOURABLE', domains: ['WEALTH'], kind: 'SOLO_GRADE_LIMB',
        listed: ['thai_am', 'cu_mon'], open: ['thien_luong'], branches: [1, 5, 6, 7, 11, 12], keys: [K.BR, K.DN],
        tail: { stars: ['loc_ton'], mode: 'READING_OPEN', adjacent: false, lines: [637],
            rule: 'The entry has no malefic tail. Its own clause 祿存同操心得財玫大富 (after 太陰同加左右吉星發財不小) gives a further, favourable reading with Lộc Tồn: Lộc Tồn in Tài Bạch is UNRESOLVED (RU.READING_OPEN; the two are never netted).',
            alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: no tail follows this limb; the Lộc Tồn clause is read as a pair-level clause; Lộc Tồn stays UNRESOLVED through the CO-1 arm of $.items[2])' },
        notComputable: [NC.BR, NC.DN, NC.SCOPE, NC.SUPPORT, 'RU.UNDEFINED_SET (J2:637 太陰同加左右吉星: 吉星 undefined; that pair is named by the entry and DOES_NOT_APPLY here)'],
        notes: 'Grade-keyed adverse limb of the Thái Dương entry (J2:637). Under DN-AGREE/1 + COMBINED the 陷 leaf holds for a 子-hour (night) birth at Tý / Tuất / Hợi (W2 陷) and fails for a 午-hour (day) birth at Thìn / Tị / Ngọ (W2 旺); every other hour is UNRESOLVED. Listed pairs (Thái Âm, Cự Môn) DOES_NOT_APPLY; Thiên Lương (Mão / Dậu) UNRESOLVED where the leaf could hold. Traditional symbolic reading of wealth, never a certain prediction.' },
];
// Expected leaf outcome by solo seat (branch id) and hour branch hb under W2_FOLD_P2 with the contract simulated active (P2_IMPACT.md).
// Thiên Cơ (W2, folded): 廟 at Tý 1 / Ngọ 7; 陷 at Sửu 2 / Mùi 8; 和平 at Hợi 12; 閑 overlay at Tị 6. Thái Dương (W2): 陷 at Tý 1 / Tuất 11 /
// Hợi 12; 旺 at Thìn 5 / Tị 6 / Ngọ 7; DN-AGREE/1: hb 1 (子) NIGHT, hb 7 (午) DAY, other hours open.
const set = xs => b => xs.includes(b);
const TC_M = { seat: set([1, 7]), fails: set([2, 8, 12]), open: set([6]) };
const TC_H = { seat: set([2, 8]), fails: set([1, 7, 12]), open: set([6]) };
const TD_MV = { seat: (b, hb) => hb === 7 && [5, 6, 7].includes(b), fails: (b, hb) => hb === 1 && [1, 11, 12].includes(b), open: (b, hb) => ![1, 7].includes(hb) || (hb === 7 && [1, 11, 12].includes(b)) || (hb === 1 && [5, 6, 7].includes(b)) };
const TD_H = { seat: (b, hb) => hb === 1 && [1, 11, 12].includes(b), fails: (b, hb) => hb === 7 && [5, 6, 7].includes(b), open: TD_MV.open };
const POSITIVE = { 'P2:thien_co:quan_loc:1': TC_M, 'P2:thien_co:no_boc:1': TC_M, 'P2:thien_co:huynh_de:1': TC_M, 'P2:thien_co:quan_loc:2': TC_H, 'P2:thien_co:tat_ach:1': TC_H,
    'P2:thai_duong:no_boc:1': TD_MV, 'P2:thai_duong:no_boc:2': TD_H, 'P2:thai_duong:tai_bach:1': TD_H };
export const UNITS = RAW.map(u => ({ ...u, cohost: null, positive: POSITIVE[u.id], condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
export const NOT_AUTHORED = [
    { palace: 'quan_loc', cell: 'quan_loc:thien_co', line: 739, clause: '會文曲為良巨', reason: 'Rider with an unencoded 會 zone; kept as an UNRESOLVED exclusion arm of P2:thien_co:quan_loc:1.' },
    { palace: 'quan_loc', cell: 'quan_loc:thien_co', line: 739, clause: '天梁同文武之材', reason: 'Pair clause, ungraded; not in this D-1 batch (its cell scope and the 陷宮 tail reach are a separate SCOPE question).' },
    { palace: 'no_boc', cell: 'no_boc:thien_co', line: 714, clause: '陷空怨主', reason: 'Grade-keyed adverse limb with a bare 空 operand (undefined; 耗/空亡 identity not adopted).' },
    { palace: 'tat_ach', cell: 'tat_ach:thien_co', line: 666, clause: '天機繈褓多災', reason: 'Ungraded opening; not in this D-1 batch (blocked in remaining-cells by the shared grade split; candidate for a later unit).' },
    { palace: 'huynh_de', cell: 'huynh_de:thien_co', line: 555, clause: '陷地，相背不一心', reason: 'Host 陷 limb vs part of the Cự Môn pair is a reading choice (no ruling).' },
    { palace: 'tai_bach', cell: 'tai_bach:thai_duong', line: 637, clause: '太陽入廟豐足', reason: 'Under DN-AGREE/1 + COMBINED a single-word 入廟 leaf is never decided (the day set {廟,旺} disagrees on it; P2_IMPACT class 4): the unit could never apply.' },
];

// ---- Witness plan (tools/search-witnesses.mjs): predicates on the observed palace facts f, its main stars ms and the hour branch hb.
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const P = PALACES[u.palace], support = [...P.support, ...(P.co1Malefics ?? OWN4)];
    const solo = (f, ms) => ms.length === 1 && ms[0] === u.host;
    const quiet = f => !has(f.stars, [...SAT6, ...support, ...u.tail.stars]) && !has(f.oppositeStars, SAT6);
    const pos = u.positive; // seats / hours where the leaf holds under the simulated active contract
    const r = {
        positive: [(f, ms, hb) => solo(f, ms) && pos.seat(f.branchId, hb) && quiet(f), 'APPLIES'],
        grade_fails: [(f, ms, hb) => solo(f, ms) && pos.fails(f.branchId, hb), 'DOES_NOT_APPLY'],
        grade_unresolved: [(f, ms, hb) => solo(f, ms) && pos.open(f.branchId, hb) && quiet(f), 'UNRESOLVED'],
        tail_present: [(f, ms, hb) => solo(f, ms) && pos.seat(f.branchId, hb) && has(f.stars, u.tail.stars) && !has(f.oppositeStars, SAT6), u.tail.mode === 'EXCLUDE' ? 'EXCLUDED' : 'UNRESOLVED'],
        opposite_only: [(f, ms, hb) => solo(f, ms) && pos.seat(f.branchId, hb) && !has(f.stars, [...SAT6, ...support, ...u.tail.stars]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        listed_cohost: [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: 'The host is alone among main stars at a seat (and, for Thái Dương, an hour) where the simulated active brightness leaf holds; no malefic, rider or CO-1 star in the palace and none opposite: APPLIES once MDC-P2BR/1 is active.',
    grade_fails: 'The host is alone, but the bound W2 grade at this seat (and hour) does not meet the clause: the condition fails, DOES_NOT_APPLY once MDC-P2BR/1 is active, whatever else is in the palace.',
    grade_unresolved: 'The host is alone at a seat or hour the contract leaves open (閑 overlay, or a Thái Dương hour other than 子 / 午, or a day/night disagreement): UNRESOLVED.',
    tail_present: 'The seat and hour hold and a star of the entry\'s own tail or rider is in the palace: EXCLUDED (adverse tail governs) or UNRESOLVED (withheld / reading open).',
    opposite_only: 'The seat and hour hold, nothing in the palace, but a malefic sits only in the opposite palace: never dropped, UNRESOLVED.',
    listed_cohost: 'The host shares the palace with a main star its entry reads in its own pair clause: DOES_NOT_APPLY (SCOPE-1).',
    wrong_host: 'The host star is not in the palace: DOES_NOT_APPLY.',
}[role]);
