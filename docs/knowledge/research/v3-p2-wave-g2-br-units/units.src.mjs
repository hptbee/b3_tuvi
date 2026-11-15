// Wave G2 (workstream A / agent 2): P2 palace-family candidate units for the grade-keyed J2 clauses of Thái Âm, Cự Môn and Tham Lang
// whose only blocker in the committed coverage matrix is D-1 and that are decided (fully or with disclosed fail-closed seats) under the
// owner-decided P2 brightness rule W2_FOLD_P2 (OD-D1D6-P2-01 + clarification OD-D1D6-P2-01a), implemented as the INACTIVE contract
// MDC-P2BR/1 (backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md).
// AI domain research by Claude (claude-opus-5-5); every clause re-checked by hand against the exact characters of the pinned J2 text;
// not a human, expert or owner decision; not a review; not a release. New immutable packets (no earlier packet is edited); helpers from
// ../v3-p2-palace-units-lib/lib.mjs.
//
// Brightness. Each unit carries brightness leaves { op: 'brightness', star, target: <function palace>, grades: [letter] } answered only by
// the palace hook of MDC-P2BR/1#P2-BR (createD1Hook palace scope): J2's own table w2-iztro-juan2 at the branch of the function palace that
// holds the star; BR-CONTEST/1 agreement-only; strict 閑 (every leaf at a 閑 seat UNRESOLVED); NO_REFERENT and UNKNOWN_CELL stay
// UNRESOLVED; the displayed Tân Biên grade is attribution only (BR-ATTRIBUTION/1). A 廟旺 word is encoded as or(M, V), one letter per leaf
// (the Wave 1 letter encoding the hook accepts); 陷 as H. While MDC-P2BR/1 is not adopted and pinned on the trusted base, every unit stays
// UNRESOLVED (P2_DECISION_NOT_ACTIVE). Each unit is READY_PENDING_DECISION with blockers [MDC-P2BR/1#P2-BR] (+ MDC-P2SETS/1#P2-J2-604 for
// the Tử Tức unit, the section notice S8 of MDC-P2SETS/1).
//
// Layout (same as batch E solo openings):
//   condition = and([ $.items[0] solo gate (SCOPE-1): host_stars exact [host], or a pair the entry does NOT name -> UNRESOLVED;
//                     $.items[1] the grade leaves (SCH.BRIGHTNESS, MDC-P2BR/1) ])
//   exclusion = or([ in-palace adverse tail (EX-1, EXCLUDED) when the entry has a 加 tail; opposite-palace six (B3-ADJ-v1-016, UNRESOLVED)
//                    when it has one; a 見 / scope-open malefic limb (RU.READING_OPEN, UNRESOLVED); CO-1 supporting-star and own-entry arms
//                    of the same section (UNRESOLVED) ])
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { BR: 'MDC-P2BR/1#P2-BR', J604: 'MDC-P2SETS/1#P2-J2-604', L10: 'MDC-D3/1#L-10', KIAN: 'MDC-P2SETS/1#P2-KIAN' };
// Natal carriers of Hóa Khoa / Hóa Quyền under the five registered D-3 profiles (d3TuHoa.js carriersByProfile over the ten stems).
export const HOA_CARRIERS = { hoa_khoa: ['thai_am', 'thien_co', 'thien_dong', 'thien_luong', 'thien_phu', 'tu_vi', 'vu_khuc', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat'],
    hoa_quyen: ['thai_am', 'thien_co', 'thien_dong', 'thien_luong', 'tu_vi', 'vu_khuc', 'thai_duong', 'tham_lang', 'cu_mon', 'pha_quan'] };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'], RO = ['RU.READING_OPEN'], BR = ['SCH.BRIGHTNESS'];
const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const SUPPORT7 = [...SUPPORT5, 'thien_khoi', 'thien_viet'];

export const PALACES = {
    quan_loc: { file: 'quan-loc-units-g2.json', label: 'Quan Lộc (官祿宮)', co1Lines: [755, 756, 757, 758, 759, 760, 761, 762, 763], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:755-763): J2:755 文昌, J2:756 文曲, J2:757 左輔, J2:758 右弼 and J2:759 祿存 give their own career readings in Quan Lộc; J2:760 擎羊, J2:761 陀羅, J2:762 火星 and J2:763 鈴星 give their own readings: UNRESOLVED when present (precedence between two entries is a project convention). J2:764 鬥君 is annual.' },
    no_boc: { file: 'no-boc-units-g2.json', label: 'Nô Bộc (奴仆宮)', co1Lines: [727, 728, 729, 730, 731, 732, 733, 734, 735], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:727-735): J2:727 文昌, J2:728 文曲 (入廟 / 陷宮), J2:729 左輔, J2:730 右弼 and J2:731 祿存 give their own servant readings in Nô Bộc; J2:732 擎羊, J2:733 陀羅, J2:734 火星 and J2:735 鈴星 give their own readings: UNRESOLVED when present. J2:736 鬥君 is annual.' },
    thien_di: { file: 'thien-di-units-g2.json', label: 'Thiên Di (遷移宮)', co1Lines: [702, 703, 704, 705, 706, 707, 708, 709, 710], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:702-710): J2:702 文昌, J2:703 文曲, J2:704 左輔, J2:705 右弼 and J2:706 祿存 give their own travel readings in Thiên Di; J2:707 擎羊 (入廟 / 陷地), J2:708 陀羅, J2:709 火星 (獨守) and J2:710 鈴星 give their own readings: UNRESOLVED when present. J2:711 鬥君 is annual.' },
    tat_ach: { file: 'tat-ach-units-g2.json', label: 'Tật Ách (疾厄宮)', co1Lines: [678, 679, 680, 681, 682, 683, 684, 685], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:678-685): J2:678 文昌 (獨守), J2:679 文曲 (陷宮), J2:680 左輔 (獨守), J2:681 右弼 (獨守) and J2:682 祿存 give their own health readings in Tật Ách (災少 / 平和 / 逢災有救 limbs run against this reading); J2:683 陀羅, J2:684 擎羊 and J2:685 羊鈴 give their own readings: UNRESOLVED when present. J2:686 鬥君 is annual.' },
    tai_bach: { file: 'tai-bach-units-g2.json', label: 'Tài Bạch (財帛宮)', co1Lines: [653, 654, 655, 656, 657, 658, 659, 660, 661], support: SUPPORT7,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:653-661): J2:653 文昌, J2:654 文曲 (入廟), J2:655 左輔右弼, J2:656 祿存 and J2:661 魁鉞 give their own wealth readings in Tài Bạch; J2:657 擎羊 (辰戌丑未 / 陷地), J2:658 陀羅 (陷宮), J2:659 火星 (獨守 / 陷宮) and J2:660 鈴星 (入廟獨守 / 陷地) give their own readings: UNRESOLVED when present. J2:662 鬥君 is monthly.' },
    dien_trach: { file: 'dien-trach-units-g2.json', label: 'Điền Trạch (田宅宮)', co1Lines: [780, 781, 782, 783, 784, 785, 786, 787], support: ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:780-787): J2:780 文昌, J2:781 文曲 (旺地), J2:782 左輔 and J2:783 祿存 give their own property readings in Điền Trạch (the section has no 右弼 entry, so Hữu Bật is not an arm); J2:784 擎羊 (入廟 / 陷地), J2:785 陀羅 (退祖辛勤度日), J2:786 火星 (獨守) and J2:787 鈴星 give their own readings: UNRESOLVED when present. J2:788 鬥君 is annual.' },
    huynh_de: { file: 'huynh-de-units-g2.json', label: 'Huynh Đệ (兄弟宮)', co1Lines: [568, 569, 570, 571, 572, 573, 574], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:568-574): J2:568 文昌文曲 (諸宮皆有三人), J2:569 左輔, J2:570 右弼 and J2:571 祿存 give their own sibling counts in Huynh Đệ; J2:572 羊玲, J2:573 火星 and J2:574 鈴星 give their own readings: UNRESOLVED when present. J2:575 鬥君 is annual.' },
    tu_tuc: { file: 'tu-tuc-units-g2.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:623-630): J2:623 左輔, J2:624 右弼, J2:625 文昌, J2:626 文曲 (grade-keyed counts) and J2:627 祿存 state their own child counts or verdicts in Tử Tức; J2:628 羊陀, J2:629 火星 and J2:630 鈴星 give their own readings: UNRESOLVED when present. J2:631 魁鉞 單守 is not met beside a main star; J2:632 鬥君 is annual.' },
};

// Possible same-palace co-hosts of each host (engine structure) and their seats.
export const COHOSTS = {
    thai_am: { thien_dong: [1, 7], thai_duong: [2, 8], thien_co: [3, 9] },
    cu_mon: { thai_duong: [3, 9], thien_co: [4, 10], thien_dong: [2, 8] },
    tham_lang: { tu_vi: [4, 10], vu_khuc: [2, 8], liem_trinh: [6, 12] },
};
export const SOLO_SEATS = { thai_am: [4, 5, 6, 10, 11, 12], cu_mon: [1, 5, 6, 7, 11, 12], tham_lang: [1, 3, 5, 7, 9, 11] };
const LETTER = { 廟: 'M', 旺: 'V', 陷: 'H' };

// J2:561 科權同 reading candidates (open question Q-G2-KQ; not decided by the source or by any adopted record): join OR | AND, host IN | OUT.
export const KQ_OPTIONS = [
    { id: 'KQ-OR-HOST-IN', join: 'or', host: true, label: 'Hóa Khoa OR Hóa Quyền on any star in the palace, Thái Âm itself included' },
    { id: 'KQ-OR-HOST-OUT', join: 'or', host: false, label: 'Hóa Khoa OR Hóa Quyền on a star in the palace other than Thái Âm' },
    { id: 'KQ-AND-HOST-IN', join: 'and', host: true, label: 'both Hóa Khoa AND Hóa Quyền in the palace, Thái Âm itself counted as a carrier' },
    { id: 'KQ-AND-HOST-OUT', join: 'and', host: false, label: 'both Hóa Khoa AND Hóa Quyền on stars in the palace other than Thái Âm' },
];
function hoaOption(u, o) {
    const { or, and } = trees(u.palace);
    const slot = h => or(HOA_CARRIERS[h].filter(star => o.host || star !== u.host).map(star => m({ op: 'tu_hoa', target: u.palace, star, hoa: h }, 'SCHOOL_RULE', ['SCH.TU_HOA'])), 'SCHOOL_RULE', ['SCH.TU_HOA']);
    return (o.join === 'or' ? or : and)(u.hoa.map(slot), 'PROJECT_CONVENTION', ['RU.READING_OPEN']);
}
// An open reading is an UNRESOLVED operand (RESEARCH_UNRESOLVED): the unit can never APPLY on any one reading until it is decided.
const openLeaf = u => trees(u.palace).unresolved(['RU.READING_OPEN']);
function gradeTree(u) {
    const { or } = trees(u.palace);
    if (u.hoa) return openLeaf(u);
    const leaf = w => m({ op: 'brightness', target: u.palace, star: u.host, grades: [LETTER[w]] }, 'SCHOOL_RULE', BR);
    return u.words.length === 1 ? leaf(u.words[0]) : or(u.words.map(leaf), 'SCHOOL_RULE', BR);
}
function gate(u) {
    const { or, and, unresolved } = trees(u.palace);
    const exact = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    const open = Object.keys(COHOSTS[u.host]).filter(s => !u.listed.includes(s));
    if (!open.length) return m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    return or([exact, ...open.map(s => and([m({ op: 'same_palace', target: u.palace, starIds: [u.host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
function condition(u) {
    const { and } = trees(u.palace);
    return and([gate(u), gradeTree(u), ...(u.orderOpen ? [openLeaf(u)] : [])]);
}
// J2:720 clause-order candidates (open question Q-G2-ORDER): 陷地全無 as a host-level clause, or as the continuation of the tail.
function orderOption(u, id) {
    const { and, or, sp } = trees(u.palace);
    return id === 'ORDER-HOST-LEVEL' ? and([gate(u), gradeTree(u)]) : and([gate(u), gradeTree(u), or(SAT6.map(s => sp(s)))]);
}
function openAlternatives(u) {
    if (u.hoa) return KQ_OPTIONS.map(o => ({ convention: 'RU.READING_OPEN', alternative: `${o.id} (Q-G2-KQ, J2:561 科權同: ${o.label}; not adopted)`, path: '$.items[1]',
        condition: clean(trees(u.palace).and([gate(u), hoaOption(u, o)])) }));
    if (u.orderOpen) return [
        { convention: 'RU.READING_OPEN', alternative: 'ORDER-HOST-LEVEL (Q-G2-ORDER, J2:720: 陷地全無 is a host-level grade clause and the preceding 加 tail excludes it; not adopted)', path: '$.items[2]', condition: clean(orderOption(u, 'ORDER-HOST-LEVEL')) },
        { convention: 'RU.READING_OPEN', alternative: 'ORDER-TAIL-CONTINUATION (Q-G2-ORDER, J2:720: 陷地全無 continues the tail: a fallen seat together with one of the six malefics in the palace; the tail exclusion then does not apply; not adopted)', path: '$.items[2]', condition: clean(orderOption(u, 'ORDER-TAIL-CONTINUATION')), exclusion: null }];
    return [];
}
function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (u.tail && drop !== 'tail') items.push(or(u.tail.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (u.tail && drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (u.limb && drop !== 'limb') items.push(and([or(u.limb.stars.map(s => sp(s, RO)), 'SOURCE_STATED', [], RO), unresolved([], RO)], 'PROJECT_CONVENTION', RO));
    if (drop !== 'co1') {
        const own = OWN4.filter(s => !(u.tail ?? []).includes(s) && !(u.limb?.stars ?? []).includes(s));
        items.push(and([or([...PALACES[u.palace].support, ...own].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W));
    }
    return items.length === 1 ? items[0] : or(items);
}
function alternatives(u) {
    const alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE: the grade-keyed clause is read as reaching every seat of the host, pair seats included; its grade leaves still decide)', path: '$',
        condition: clean(trees(u.palace).and([m({ op: 'star_present', target: u.palace, starId: u.host }), gradeTree(u), ...(u.orderOpen ? [openLeaf(u)] : [])])) }, ...openAlternatives(u)];
    if (u.tail) {
        alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} is read as reaching only the clause directly before it)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) });
        alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated and the reading is given)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) });
    }
    const co1 = (u.tail ? 2 : 0) + (u.limb ? 1 : 0);
    if (u.limb) alts.push({ convention: 'RU.READING_OPEN', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the scope-open malefic limb; both readings shown, never netted)', path: `$.items[${u.tail ? 2 : 0}]`, exclusion: clean(exclusion(u, 'limb')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms; both readings shown, never netted)', path: co1 === 0 ? '$' : `$.items[${co1}]`, exclusion: co1 === 0 ? null : clean(exclusion(u, 'co1')) });
    return alts;
}
const arms = u => {
    const out = [];
    if (u.tail) {
        out.push({ path: '$.items[0]', lines: [u.line], rule: u.tailRule });
        out.push({ path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (B3-ADJ-v1-016; presence scope of the 加 tail): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' });
    }
    if (u.limb) out.push({ path: `$.items[${u.tail ? 2 : 0}]`, lines: u.limb.lines, rule: u.limb.rule });
    const co1Path = (u.tail ? 2 : 0) + (u.limb ? 1 : 0);
    out.push({ path: `$.items[${co1Path}]`, lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule });
    if (out.length === 1) out[0].path = '$';
    return out;
};
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable; the grade-keyed host clause is read as not reaching a pair the entry names, and a pair it does not name is UNRESOLVED; alternative disclosed)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    BR: 'SCH.BRIGHTNESS (MDC-P2BR/1#P2-BR, owner decision OD-D1D6-P2-01 + OD-D1D6-P2-01a: J2 own table w2-iztro-juan2, read at the branch of the function palace holding the star; BR-CONTEST/1 agreement-only; strict 閑; NO_REFERENT / UNKNOWN_CELL UNRESOLVED; displayed Tân Biên grade reported apart (BR-ATTRIBUTION/1). Not adopted on the trusted base: UNRESOLVED (P2_DECISION_NOT_ACTIVE) until it is)',
    TRINE: 'RU.READING_OPEN (tam hợp / 三方: the two trine palaces are not evaluated by any arm; disclosed)',
    HOA: 'SCH.TU_HOA (MDC-D3/1#L-10, AUTHORITY_V2: natal Hóa leaves evaluated under every registered complete profile, determinate only when all agree; the D3-AM2 / AM3 guards and the runtime casting check apply)',
};

const S6 = SAT6;
const RAW = [
    // ---- Quan Lộc J2:746 太陰入廟多貴，陷地氣高橫破難顯達，會太陽昌曲左右三品之貴，天同同文武皆宜，天機同鬧中進身吏員立腳。
    { id: 'P2:thai_am:quan_loc:2', host: 'thai_am', palace: 'quan_loc', line: 746, clause: '陷地氣高橫破難顯達', words: ['陷'],
        gloss: 'Thái Âm (alone) in Quan Lộc at a fallen seat: proud spirit, sudden ruin, hard to rise to distinction.', valence: 'UNFAVOURABLE', domains: ['OFFICE', 'STATUS'],
        listed: ['thien_dong', 'thien_co'], tail: null, keys: [K.BR],
        notComputable: [null, 'RU.READING_OPEN (J2:746 會太陽昌曲左右三品之貴: 會 geometry not ruled; Văn Xương / Văn Khúc / Tả Phù / Hữu Bật in the palace are UNRESOLVED through the CO-1 arm; Thái Dương or these stars reached only by the trine or the opposite palace are not evaluated; never netted)'],
        notes: 'Grade-keyed adverse limb of the Thái Âm entry (J2:746), second clause after the favourable opening 太陰入廟多貴 (W2: 入廟 matches only at the pair seats Tý/Sửu/Dần, and Dậu/Tuất/Hợi are BR-CONTEST cells, so the opening is not authored). Under W2 Thái Âm is 陷 at Mão, Thìn, Tỵ (solo) and Ngọ (pair with Thiên Đồng, named by the entry: DOES_NOT_APPLY); Dậu, Tuất, Hợi are contested 入廟 vs 得地 cells on which both candidates agree NO_MATCH for 陷. So the unit can APPLY only at solo Mão, Thìn, Tỵ and is decided at every real seat. Pair seats: Thiên Đồng and Thiên Cơ are named (DOES_NOT_APPLY); Thái Dương (Sửu/Mùi) is not named with 同 (J2:746 says 會太陽): UNRESOLVED, and W2 grades Thái Âm 入廟 / 利益 there, so the leaf is NO_MATCH anyway. The entry has no 加 malefic tail. Corroboration (not a grade referent; Q2 rejected): the Quanshu Q&A 希夷先生曰 for Thái Âm (knowledge-first-batch-10/qa-am-excerpt.txt:5) lists 卯辰巳午未 as 陷地, agreeing at Mão, Thìn, Tỵ. The withheld pair unit P2:thai_am:quan_loc:1 (with Thiên Đồng) is a different clause and seat. Cell dispute CSI-D-052 (Cơ Âm pair) concerns a pair seat this unit never applies at; it is disclosed and blocks palace-family registration (published dispute closure).' },
    // ---- Nô Bộc J2:720 太陰廟地得力成行，太陽同多奴多婢，天機同欠力，天同同旺主，加羊陀火鈴空劫，雖有而走，陷地全無。
    { id: 'P2:thai_am:no_boc:1', host: 'thai_am', palace: 'no_boc', line: 720, clause: '陷地全無', words: ['陷'],
        gloss: 'Thái Âm (alone) in Nô Bộc at a fallen seat: none at all (no servants or helpers).', valence: 'UNFAVOURABLE', domains: ['SERVANTS'],
        listed: ['thai_duong', 'thien_co', 'thien_dong'], tail: S6, keys: [K.BR], orderOpen: true, question: 'Q-G2-ORDER',
        tailText: '加羊陀火鈴空劫，雖有而走 (J2:720, directly before this clause)',
        tailRule: 'EX-1 entry-level tail J2:720 加羊陀火鈴空劫，雖有而走 (explicit 加 list, the limb directly before this clause): any of the six in Nô Bộc EXCLUDES (the tail reading 雖有而走 governs, shown in full).',
        notComputable: [null, 'RU.READING_OPEN (Q-G2-ORDER, J2:720 order: 陷地全無 is the last clause, after the tail 加羊陀火鈴空劫，雖有而走. It is either a host-level clause (ORDER-HOST-LEVEL, the reading of remaining-cells.json and P2_IMPACT, never adopted) or the continuation of the tail (ORDER-TAIL-CONTINUATION). The two readings disagree at every quiet fallen seat, so the condition carries an UNRESOLVED leaf ($.items[2]) and the unit never APPLIES until decided; both readings are recorded as alternatives)',
            'RU.READING_OPEN (J2:720 天同同旺主: 旺 is a verb here (to benefit the master), not a grade; not a brightness leaf)'],
        notes: 'Last clause of the Thái Âm entry (J2:720), after the end tail 加羊陀火鈴空劫，雖有而走. Every same-palace co-host of Thái Âm (Thái Dương, Thiên Cơ, Thiên Đồng) is named by its own pair clause, so the unit is solo-only (Mão, Thìn, Tỵ, Dậu, Tuất, Hợi). Under W2 it APPLIES at solo Mão, Thìn, Tỵ (陷地) and is NO_MATCH at Dậu, Tuất, Hợi (contested 入廟 / 得地 cells agree): decided at every real seat. The favourable opening 太陰廟地得力成行 matches only at pair seats or contested cells and is not authored. Q&A corroboration of the 陷 seats as in the Quan Lộc unit (not a referent).' },
    // ---- Thiên Di J2:695 太陰入廟出外遇貴發財，陷宮招是非，太陽同極美，太陰同欠寧靜，天同同在廟旺地出外白手生財成家。
    { id: 'P2:thai_am:thien_di:1', host: 'thai_am', palace: 'thien_di', line: 695, clause: '陷宮招是非', words: ['陷'],
        gloss: 'Thái Âm (alone) in Thiên Di at a fallen seat: invites quarrels and gossip.', valence: 'UNFAVOURABLE', domains: ['TRAVEL'],
        listed: ['thai_duong', 'thien_dong'], tail: null, keys: [K.BR],
        notComputable: [null, 'RU.READING_OPEN (J2:695 太陰同欠寧靜: a co-host clause naming Thái Âm inside its own entry, CSI-D-045 textual_corruption; possibly meant for Thiên Cơ; not relied on, so the Thiên Cơ pair seat stays UNRESOLVED)',
            'RU.READING_OPEN (J2:695 天同同在廟旺地: whose grade is meant (Thái Âm or Thiên Đồng) is not stated; pair clause, not this unit)'],
        notes: 'Grade-keyed adverse limb of the Thái Âm entry (J2:695). Pair seats: Thái Dương (太陽同極美) and Thiên Đồng (天同同…) are named (DOES_NOT_APPLY); Thiên Cơ (Dần/Thân) is not named except possibly through the corrupt 太陰同欠寧靜 (CSI-D-045): UNRESOLVED. Under W2 the unit APPLIES at solo Mão, Thìn, Tỵ and is NO_MATCH at Dậu, Tuất, Hợi (contested cells agree): decided at every real seat. No 加 malefic tail. Thiên Di has no palace-family registration path in backend/scripts/registerPalaceUnits.mjs (Thiên Di units use the b3.p2-thien-di-units/1 schema); this packet uses the palace-family schema and needs a coordinator decision on the registration route. Cell disputes CSI-D-043 (Đồng Âm pair) and CSI-D-045 are disclosed.' },
    // ---- Tật Ách J2:672-673 太陰廟旺無災，陷地災多主勞傷之癥，女人主大傷殘，/ 若太陽同加吉美一生災少，羊陀火鈴眼目疾，加空劫有瘋疾，天同同加羊陀，陷宮主加癥同火鈴多災。
    { id: 'P2:thai_am:tat_ach:1', host: 'thai_am', palace: 'tat_ach', line: 672, clause: '陷地災多主勞傷之癥', words: ['陷'],
        gloss: 'Thái Âm (alone) in Tật Ách at a fallen seat: many troubles; it rules ailments of overwork and strain.', valence: 'UNFAVOURABLE', domains: ['HEALTH'],
        listed: ['thai_duong', 'thien_dong'], tail: null, keys: [K.BR],
        limb: { stars: S6, lines: [673], rule: 'J2:673 malefic limbs 羊陀火鈴眼目疾，加空劫有瘋疾 (after the Thái Dương pair limb 若太陽同加吉美一生災少; whether they are entry-level or bound to that pair is not stated): any of the six in Tật Ách adds a reading this unit does not encode: UNRESOLVED (withheld, never served as the plain clause, never weakened).' },
        notComputable: [null, 'RU.READING_OPEN (J2:672 女人主大傷殘: a sex-qualified limb right after this clause; whether it is bound to 陷地 or entry-level is not stated; shown beside the reading as a source statement, never as a certain prediction)',
            'RU.READING_OPEN (J2:664 section method: read the Mệnh stars first; a reading order, not encoded, as in the released Tật Ách units)'],
        notes: 'Grade-keyed adverse limb of the Thái Âm entry (J2:672). Pair seats: Thái Dương (若太陽同…, J2:673) and Thiên Đồng (天同同加羊陀…) are named (DOES_NOT_APPLY); Thiên Cơ (Dần/Thân) is not named in this entry: UNRESOLVED (the Thiên Cơ entry J2:666 has its own 太陰同瘡災). Under W2 the unit APPLIES at solo Mão, Thìn, Tỵ and is NO_MATCH at Dậu, Tuất, Hợi: decided at every real seat. The favourable opening 太陰廟旺無災 is co-host-only or contested in W2 and is not authored. The Quanshu Q&A (knowledge-first-batch-10/qa-am-excerpt.txt:5) adds Tật Ách limbs 遇陀暗為目疾，遇火鈴為災，值貪殺損目 (other source layer; disclosed, not encoded). Health reading: a traditional tendency, never a medical prediction.' },
    // ---- Tài Bạch J2:644 太陰入廟富足倉箱，陷宮成敗不聚，太陽同先少後多，天機同白手生財成家，天同同財旺生身，祿存兼左右同主大富。
    { id: 'P2:thai_am:tai_bach:3', host: 'thai_am', palace: 'tai_bach', line: 644, clause: '陷宮成敗不聚', words: ['陷'],
        gloss: 'Thái Âm (alone) in Tài Bạch at a fallen seat: success and failure alternate; wealth does not gather.', valence: 'UNFAVOURABLE', domains: ['WEALTH'],
        listed: ['thai_duong', 'thien_co', 'thien_dong'], tail: null, keys: [K.BR],
        notComputable: [null, 'RU.READING_OPEN (J2:644 祿存兼左右同主大富: Lộc Tồn with Tả Phù / Hữu Bật; UNRESOLVED through the CO-1 arm when present)'],
        notes: 'Grade-keyed adverse limb of the Thái Âm entry (J2:644). Every co-host is named, so the unit is solo-only. Under W2 it APPLIES at solo Mão, Thìn, Tỵ and is NO_MATCH at Dậu, Tuất, Hợi: decided at every real seat. No 加 malefic tail. Unit id :3 because ids P2:thai_am:tai_bach:1/2 are named (configuration UNKNOWN) in docs/knowledge/research/v3-p2-tai-bach-decisions/STATUS.md.' },
    // ---- Điền Trạch J2:776 巨門廟旺橫發置買，陷地無分，因田產招非，太陽同先無後有，加羊陀火鈴空劫田宅全無。
    { id: 'P2:cu_mon:dien_trach:5', host: 'cu_mon', palace: 'dien_trach', line: 776, clause: '巨門廟旺橫發置買', words: ['廟', '旺'],
        gloss: 'Cự Môn (alone) in Điền Trạch at a temple or flourishing seat: sudden gains; buys property.', valence: 'FAVOURABLE', domains: ['PROPERTY'],
        listed: ['thai_duong'], tail: S6, keys: [K.BR],
        tailText: '加羊陀火鈴空劫田宅全無 (J2:776, the last limb of the entry)',
        tailRule: 'EX-1 entry end tail J2:776 加羊陀火鈴空劫田宅全無 (explicit 加 list): any of the six in Điền Trạch EXCLUDES (the tail reading governs, shown in full).',
        notComputable: [null, 'RU.READING_OPEN (J2:776 陷地無分，因田產招非: W2 grades no Cự Môn seat 陷 (NO_REFERENT); not authored, shown as a source statement)'],
        notes: 'Opening of the Cự Môn entry (J2:776). Pair seats: Thái Dương (Dần/Thân, 太陽同先無後有) is named (DOES_NOT_APPLY); Thiên Cơ (Mão/Dậu) and Thiên Đồng (Sửu/Mùi) are not named: UNRESOLVED. Under W2 Cự Môn is 旺地 at Tý / Ngọ and 旺宮 at Tỵ / Hợi (INF-W2-FOLD-01 software fold 旺宮 -> 旺, disclosed) and 和平 at Thìn / Tuất: the unit APPLIES at solo Tý, Ngọ, Tỵ, Hợi and is NO_MATCH at Thìn, Tuất: decided at every real seat. Tỵ is a W2 / Tân Biên reversal (displayed Tân Biên grade hãm; BR-ATTRIBUTION/1 disclosed). Cross-text: the Quanshu Q&A for Cự Môn (knowledge-first-batch-11/qa-cu_mon-excerpt.txt:3) says 在田宅則破蕩祖業 (unconditional, adverse); recorded in knowledge-first-batch-14 comparisons; shown beside the reading, never netted. Palace-family re-encoding of the clause of the REF001 star-spec unit P2:cu_mon:dien_trach:1 (D-1, not edited). Cell dispute CSI-D-061 (Dương Cự pair) is disclosed and blocks palace-family registration (published dispute closure).' },
    // ---- Huynh Đệ J2:563 巨門廟旺二人，陷地，各胞有，宜分居，太陽同加左右昌曲有三人，天機同有二人，更乖違不一心，天同二三人，加羊陀火鈴空劫孤克。
    { id: 'P2:cu_mon:huynh_de:1', host: 'cu_mon', palace: 'huynh_de', line: 563, clause: '巨門廟旺二人', words: ['廟', '旺'],
        gloss: 'Cự Môn (alone) in Huynh Đệ at a temple or flourishing seat: two siblings.', valence: 'NEUTRAL', domains: ['KIN'],
        listed: ['thai_duong', 'thien_co', 'thien_dong'], tail: S6, keys: [K.BR],
        tailText: '加羊陀火鈴空劫孤克 (J2:563, the last limb of the entry)',
        tailRule: 'EX-1 entry end tail J2:563 加羊陀火鈴空劫孤克 (explicit 加 list): any of the six in Huynh Đệ EXCLUDES (the tail reading governs, shown in full).',
        notComputable: [null, 'RU.READING_OPEN (J2:563 陷地，各胞有，宜分居: W2 grades no Cự Môn seat 陷 (NO_REFERENT); not authored, shown as a source statement)'],
        notes: 'Opening of the Cự Môn entry (J2:563). Every co-host is named (太陽同, 天機同, 天同), so the unit is solo-only. Under W2 it APPLIES at solo Tý, Ngọ, Tỵ, Hợi (旺地 / 旺宮, fold disclosed) and is NO_MATCH at Thìn, Tuất (和平): decided at every real seat. Tỵ: W2 / Tân Biên reversal disclosed. Cross-text: the Quanshu Q&A for Cự Môn says 在兄弟則骨肉參商 (unconditional, adverse: discord among kin); shown beside the reading, never netted. 二人 is the book’s count, never a certain number.' },
    // ---- Huynh Đệ J2:561 太陰入廟兄弟五人，太陽同亦五六人，天機同二人，科權同四五人，見羊陀火鈴空劫減半，且克宜分居相背。
    // Added on coordinator request: the D-3 workstream (#607, unverified) reports no open decision for huynh_de:thai_am at solo seats.
    // No brightness leaf: the clause is ungraded; the Hóa leaves are answered by MDC-D3/1#L-10 (AUTHORITY_V2, active) and the 見 tail by
    // MDC-P2SETS/1#P2-KIAN (AUTHORITY_V2, active).
    { id: 'P2:thai_am:huynh_de:1', host: 'thai_am', palace: 'huynh_de', line: 561, clause: '科權同四五人', words: [], hoa: ['hoa_khoa', 'hoa_quyen'],
        gloss: 'Thái Âm in Huynh Đệ with Khoa or Quyền (Hóa Khoa / Hóa Quyền) in the palace: four or five siblings.', valence: 'NEUTRAL', domains: ['KIN'],
        listed: ['thai_duong', 'thien_co'], tail: S6, keys: [K.KIAN], question: 'Q-G2-KQ',
        tailText: '見羊陀火鈴空劫減半，且克宜分居相背 (J2:561, the last limb of the entry; bare 見 = in-palace presence under P2-KIAN)',
        tailRule: 'EX-1 entry end tail J2:561 見羊陀火鈴空劫減半，且克宜分居相背 (bare 見 read as presence in the palace, MDC-P2SETS/1#P2-KIAN): any of the six in Huynh Đệ EXCLUDES (the tail reading 減半 / 克 / 宜分居相背 governs, shown in full).',
        notComputable: [null,
            'RU.READING_OPEN (Q-G2-KQ, J2:561 科權同: the operand is UNRESOLVED ($.items[1], RESEARCH_UNRESOLVED). Neither the source nor an adopted record says whether 科權 means Khoa OR Quyền or both, or whether Thái Âm’s own transformation counts. The four candidate readings KQ-OR-HOST-IN, KQ-OR-HOST-OUT, KQ-AND-HOST-IN and KQ-AND-HOST-OUT are recorded as alternatives, each a full condition with tu_hoa leaves that MDC-D3/1#L-10 could answer once one is chosen. Choosing one would need a decision or a registered reviewed node record (PROJECT_CONVENTION origin); none exists, so the unit never APPLIES. MDC-D3/1#L-10 is not a blocker because the main tree has no Hóa leaf)',
            'RU.READING_OPEN (Q-G2-KQ part 2, J2:561 order: 科權同四五人 follows the grade-keyed opening 太陰入廟兄弟五人; whether it is bound to 入廟 is not stated; the bound reading would add a MDC-P2BR/1 brightness leaf; not decided)',
            'RU.READING_OPEN (co-host entries J2:554 / J2:556 / J2:558 carry their own grade-keyed clauses; pair seats are not this unit)'],
        notes: 'Ungraded Hóa-keyed limb of the Thái Âm entry (J2:561), after the pair clauses 太陽同亦五六人 and 天機同二人 and before the end tail. Pair seats: Thái Dương (Sửu/Mùi) and Thiên Cơ (Dần/Thân) are named (DOES_NOT_APPLY); Thiên Đồng (Tý/Ngọ) is not named in this entry: UNRESOLVED. Solo seats Mão, Thìn, Tỵ, Dậu, Tuất, Hợi. Hóa carriers that can stand beside a solo Thái Âm are the host itself and Văn Xương / Văn Khúc / Tả Phù / Hữu Bật; the latter four are CO-1 arms (UNRESOLVED), so even after Q-G2-KQ is decided only a reading that counts Thái Âm’s own natal Hóa (KQ-OR-HOST-IN) could APPLY without hitting a CO-1 arm. Today the 科權同 operand is UNRESOLVED and the unit never APPLIES. The opening 太陰入廟兄弟五人 (D-1; W2 入廟 at solo Dậu/Tuất/Hợi are BR-CONTEST cells) is not authored. Coverage-matrix class BLOCKED_D3 is stale for this clause after AUTHORITY_V2 (L-10 active). Counts are the book’s, never averaged, never certain.' },
    // ---- Điền Trạch J2:775 貪狼陷宮退祖一世田少，廟旺有祖業，也去中未自有置，廉貞同無分，紫微同有祖業，武曲同晚置，見火鈴星守祖業，有自創，但恐火焚屋宅。
    { id: 'P2:tham_lang:dien_trach:1', host: 'tham_lang', palace: 'dien_trach', line: 775, clause: '廟旺有祖業，也去中未自有置', words: ['廟', '旺'],
        gloss: 'Tham Lang (alone) in Điền Trạch at a temple or flourishing seat: has an ancestral estate, yet it also goes; midway not yet self-acquired (reading uncertain).', valence: 'MIXED', domains: ['PROPERTY'],
        listed: ['liem_trinh', 'tu_vi', 'vu_khuc'], tail: null, keys: [K.BR],
        limb: { stars: ['hoa_tinh', 'linh_tinh'], lines: [775], rule: 'J2:775 limb 見火鈴星守祖業，有自創，但恐火焚屋宅 (bare 見, zone not encoded; a mixed reading of its own): Hỏa Tinh or Linh Tinh in Điền Trạch: UNRESOLVED (the limb is shown beside, never merged).' },
        notComputable: [null, 'RU.READING_OPEN (J2:775 也去中未自有置: the transcription reads 未; a 未/末 reading (中末自有置: acquires its own in middle or late years) would change the end polarity; no second witness is in the repository; disclosed, not decided)',
            'RU.READING_OPEN (J2:775 貪狼陷宮退祖一世田少: W2 陷 seats Tỵ / Hợi are always shared with Liêm Trinh (named 廉貞同無分); not authored)'],
        notes: 'Second grade-keyed clause of the Tham Lang entry (J2:775), mixed polarity (有祖業 / 也去). Every co-host is named, so the unit is solo-only (Tý, Ngọ, Dần, Thân, Thìn, Tuất). Under W2_FOLD_P2: APPLIES at Tý / Ngọ (旺地); NO_MATCH at Thân (和平); UNRESOLVED at Dần (閑, strict rule), Thìn (閑 and BR-CONTEST) and Tuất (BR-CONTEST). Tý / Ngọ are a W2 / Tân Biên polarity reversal (Tân Biên hãm would select the adverse 陷宮 clause instead): BR-ATTRIBUTION/1 disclosed in the text. Cross-text: Quanshu Q&A for Tham Lang (knowledge-first-batch-11/qa-tham_lang-excerpt.txt:3) says 在田宅則破蕩祖業，先富後貧 (unconditional, adverse); shown beside, never netted. Cell dispute CSI-D-060 (Liêm Tham pair) is published and disclosed.' },
    // ---- Tài Bạch J2:645 貪狼廟旺橫發，陷地貧窮，紫微同守現成，家計自後更豐盈，見火星三十年前成敗，三十年後橫發。
    { id: 'P2:tham_lang:tai_bach:2', host: 'tham_lang', palace: 'tai_bach', line: 645, clause: '貪狼廟旺橫發', words: ['廟', '旺'],
        gloss: 'Tham Lang (alone) in Tài Bạch at a temple or flourishing seat: sudden wealth.', valence: 'FAVOURABLE', domains: ['WEALTH'],
        listed: ['tu_vi'], tail: null, keys: [K.BR],
        limb: { stars: ['hoa_tinh'], lines: [645], rule: 'J2:645 limb 見火星三十年前成敗，三十年後橫發 (bare 見, zone not encoded): Hỏa Tinh in Tài Bạch gives a timed reading of its own: UNRESOLVED (shown beside, never merged).' },
        notComputable: [null, 'RU.READING_OPEN (J2:645 陷地貧窮: W2 陷 seats Tỵ / Hợi are always shared with Liêm Trinh; not authored; shown as a source statement)'],
        notes: 'Opening of the Tham Lang entry (J2:645). Pair seats: Tử Vi (紫微同守現成…) is named (DOES_NOT_APPLY); Vũ Khúc (Sửu/Mùi) and Liêm Trinh (Tỵ/Hợi) are not named in this entry: UNRESOLVED (their own entries J2:639 and J2:641 read the pair). Under W2_FOLD_P2: APPLIES at solo Tý / Ngọ; NO_MATCH at Thân; UNRESOLVED at Dần, Thìn, Tuất. Tý / Ngọ W2 / Tân Biên reversal disclosed. remaining-cells.json marks a source VARIANT for this cell; disclosed. Cell dispute CSI-D-036 (Vũ Tham, cross-Juan) is published and disclosed. Unit id :2 because P2:tham_lang:tai_bach:1 is named (configuration UNKNOWN) in v3-p2-tai-bach-decisions/STATUS.md.' },
    // ---- Tử Tức J2:616 貪狼廟旺二人，早有刑克，紫微同二人，廉貞同子少，如占星二人，武曲同三人，先難後易。
    { id: 'P2:tham_lang:tu_tuc:1', host: 'tham_lang', palace: 'tu_tuc', line: 616, clause: '貪狼廟旺二人，早有刑克', words: ['廟', '旺'],
        gloss: 'Tham Lang (alone) in Tử Tức at a temple or flourishing seat: two (children); early injury or loss.', valence: 'MIXED', domains: ['CHILDREN'],
        listed: ['tu_vi', 'liem_trinh', 'vu_khuc'], tail: null, keys: [K.BR, K.J604],
        notComputable: [null, 'RU.READING_OPEN (J2:616 如占星二人: meaning unclear (possibly a misprint); not encoded, disclosed)',
            'RU.READING_OPEN (J2:604 notice (MDC-P2SETS/1 S8): 必然絕祀 shown verbatim and attributed, conditions UNRESOLVED, never excluding; no luminary arm for Tham Lang)',
            'RU.READING_OPEN (Quanshu Q&A for Tham Lang: 在兄弟子息，俱為陷地 (in the Siblings and Children palaces Tham Lang counts as fallen, whatever the seat), a cross-text counter-statement to this 廟旺 clause; disclosed, never netted)'],
        notes: 'Opening of the Tham Lang entry (J2:616), mixed (二人 / 早有刑克). Every co-host is named, so the unit is solo-only. Under W2_FOLD_P2: APPLIES at Tý / Ngọ; NO_MATCH at Thân; UNRESOLVED at Dần, Thìn, Tuất. Tý / Ngọ W2 / Tân Biên reversal disclosed. J2:601 (T-D) and J2:604 (S8) notices shown. Kin / fertility reading kept at source strength (OD-INTERP-02), never a certain prediction. Cell dispute CSI-D-030 (Vũ Tham pair) is published and disclosed. Serving: the unit lists keys of two contracts (MDC-P2SETS/1, MDC-P2BR/1); palaceServedUnder (v3Inputs.js) then needs one adoption record per contract in CONTRACTS order and refuses mixed v1/v2 lanes, so the MDC-P2BR/1 record must sit in the same lane as the AUTHORITY_V2 P2-SETS record.' },
    // ---- Huynh Đệ J2:562 貪狼廟旺二人，陷地宜各胞，廉貞同不和，紫微同有三人，加羊陀火鈴空劫孤單。
    { id: 'P2:tham_lang:huynh_de:1', host: 'tham_lang', palace: 'huynh_de', line: 562, clause: '貪狼廟旺二人', words: ['廟', '旺'],
        gloss: 'Tham Lang (alone) in Huynh Đệ at a temple or flourishing seat: two siblings.', valence: 'NEUTRAL', domains: ['KIN'],
        listed: ['liem_trinh', 'tu_vi'], tail: S6, keys: [K.BR],
        tailText: '加羊陀火鈴空劫孤單 (J2:562, the last limb of the entry)',
        tailRule: 'EX-1 entry end tail J2:562 加羊陀火鈴空劫孤單 (explicit 加 list): any of the six in Huynh Đệ EXCLUDES (the tail reading governs, shown in full).',
        notComputable: [null, 'RU.READING_OPEN (J2:562 陷地宜各胞: W2 陷 seats Tỵ / Hợi are always shared with Liêm Trinh (named 廉貞同不和); not authored)',
            'RU.READING_OPEN (Quanshu Q&A for Tham Lang: 在兄弟子息，俱為陷地, a cross-text counter-statement to this 廟旺 clause; disclosed, never netted)'],
        notes: 'Opening of the Tham Lang entry (J2:562). Pair seats: Liêm Trinh and Tử Vi are named (DOES_NOT_APPLY); Vũ Khúc (Sửu/Mùi) is not named: UNRESOLVED. Under W2_FOLD_P2: APPLIES at solo Tý / Ngọ; NO_MATCH at Thân; UNRESOLVED at Dần, Thìn, Tuất. Tý / Ngọ W2 / Tân Biên reversal disclosed. 二人 is the book’s count, never a certain number.' },
];
export const UNITS = RAW.map(u => ({ ...u, cohost: null, kind: 'SOLO_OPENING', branches: SOLO_SEATS[u.host],
    notComputable: [u.hoa ? NC.HOA : NC.BR, NC.SCOPE, NC.SUPPORT, NC.TRINE, ...u.notComputable.filter(Boolean)],
    condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));

export const NOT_AUTHORED = [
    { palace: 'quan_loc', cell: 'quan_loc:thai_am', line: 746, clause: '太陰入廟多貴', reason: 'W2: 入廟 only at pair seats (pair scope not ruled) and BR-CONTEST cells Dậu/Tuất/Hợi: never decided at a solo seat.' },
    { palace: 'no_boc', cell: 'no_boc:thai_am', line: 720, clause: '太陰廟地得力成行', reason: 'W2: 廟 only at pair seats or BR-CONTEST cells.' },
    { palace: 'thien_di', cell: 'thien_di:thai_am', line: 695, clause: '太陰入廟出外遇貴發財', reason: 'W2: 入廟 only at pair seats or BR-CONTEST cells.' },
    { palace: 'tat_ach', cell: 'tat_ach:thai_am', line: 672, clause: '太陰廟旺無災', reason: 'W2: 廟 only at pair seats or BR-CONTEST cells; 旺 has no Thái Âm seat (NO_REFERENT).' },
    { palace: 'tai_bach', cell: 'tai_bach:thai_am', line: 644, clause: '太陰入廟富足倉箱', reason: 'W2: 入廟 only at pair seats or BR-CONTEST cells.' },
    { palace: 'dien_trach', cell: 'dien_trach:cu_mon', line: 776, clause: '陷地無分，因田產招非', reason: 'NO_REFERENT: W2 grades no Cự Môn seat 陷.' },
    { palace: 'huynh_de', cell: 'huynh_de:cu_mon', line: 563, clause: '陷地，各胞有，宜分居', reason: 'NO_REFERENT: W2 grades no Cự Môn seat 陷.' },
    { palace: 'dien_trach', cell: 'dien_trach:tham_lang', line: 775, clause: '貪狼陷宮退祖一世田少', reason: 'W2 陷 only at Tỵ/Hợi, always with Liêm Trinh, whose pair clause the entry names (pair scope not ruled).' },
    { palace: 'tai_bach', cell: 'tai_bach:tham_lang', line: 645, clause: '陷地貧窮', reason: 'W2 陷 only at the Liêm Trinh pair seats Tỵ/Hợi (pair scope not ruled).' },
    { palace: 'huynh_de', cell: 'huynh_de:thai_am', line: 561, clause: '太陰入廟兄弟五人', reason: 'D-1: W2 入廟 at solo Dậu/Tuất/Hợi are BR-CONTEST cells (入廟 vs 得地) and the other 入廟 seats are pair seats; not decided.' },
    { palace: 'huynh_de', cell: 'huynh_de:tham_lang', line: 562, clause: '陷地宜各胞', reason: 'W2 陷 only at the Liêm Trinh pair seats Tỵ/Hợi (pair scope not ruled).' },
];
