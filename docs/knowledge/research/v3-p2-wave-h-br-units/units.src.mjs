// Wave H (chinhtinh/p2-wave-h): new P2 palace-family solo units for three NO_OPEN_DOMAIN_DECISION cells that had no authored unit
// (COVERAGE_MATRIX.md at origin/main 1120e1f4): phu_mau:thien_co, tu_tuc:thien_dong, tat_ach:vu_khuc.
// AI domain research by Claude (claude-opus-5-5); every clause re-checked by hand against the exact characters of the pinned J2 text;
// not a human, expert or owner decision; not a review; not registered; not a release.
//
// Cohort-registrable shape from the start (the wave-G2 successor layout, ../v3-p2-wave-g2-br-successor/README.md):
//   condition = the solo gate: host_stars exact [host] (SCOPE-1), or a root `or` whose FIRST arm is that gate and whose other arms are
//               the same-palace pairs the entry does NOT name (each and([same_palace, unresolved]) -> UNRESOLVED);
//   exclusion = or([ $.items[0] not(grade) for a grade-keyed clause (MDC-P2BR/1#P2-BR; decided non-matching grade EXCLUDES, an
//                    undecided grade (閑, contested, unknown, no referent) withholds),
//                    the entry's in-palace adverse tail (EX-1, EXCLUDED) and its opposite-palace arm (B3-ADJ-v1-016, UNRESOLVED),
//                    a scope-open limb (RU.READING_OPEN, UNRESOLVED),
//                    the CO-1 supporting-star and own-entry arms of the same section (UNRESOLVED) ]).
// cohostStarId is null for every unit (solo anchors NAMED_IN_CONDITION). Only registered convention ids are used (P1 conventions.json,
// P2 p2-conventions.json); the tam hợp disclosure is a note, never a notComputable id.
import { m, trees, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { BR: 'MDC-P2BR/1#P2-BR', J604: 'MDC-P2SETS/1#P2-J2-604', SHA: 'MDC-P2SETS/1#P2-SHA', SISHA: 'MDC-P2SETS/1#P2-SISHA' };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
export const SISHA4 = OWN4;
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'], RO = ['RU.READING_OPEN'], BR = ['SCH.BRIGHTNESS'];
const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const SUPPORT7 = [...SUPPORT5, 'thien_khoi', 'thien_viet'];
const LETTER = { 廟: 'M', 旺: 'V', 陷: 'H' };

export const PALACES = {
    phu_mau: { file: 'phu-mau-units-whb.json', label: 'Phụ Mẫu (父母宮)', co1Lines: [836, 837, 838, 839, 840, 841, 842, 843, 844, 845], support: SUPPORT7,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:836-845): J2:836 文昌, J2:837 文曲, J2:838 左輔, J2:839 右弼, J2:840 祿存 and J2:845 魁鉞 give their own parent readings in Phụ Mẫu; J2:841 擎羊, J2:842 陀羅, J2:843 火星 and J2:844 鈴星 give their own adverse readings (those four are already withheld by the 殺 limb arm): UNRESOLVED when present (precedence between two entries is a project convention). J2:846 鬥君 is annual.' },
    tu_tuc: { file: 'tu-tuc-units-whb.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:623-630): J2:623 左輔, J2:624 右弼, J2:625 文昌, J2:626 文曲 and J2:627 祿存 state their own child counts or verdicts in Tử Tức; J2:628 羊陀, J2:629 火星 and J2:630 鈴星 give their own readings (those stars are already excluded by the EX-1 tail arm): UNRESOLVED when present. J2:631 魁鉞 單守 is not met beside a main star; J2:632 鬥君 is annual.' },
    tat_ach: { file: 'tat-ach-units-whb.json', label: 'Tật Ách (疾厄宮)', co1Lines: [678, 679, 680, 681, 682, 685], support: SUPPORT5,
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:678-685): J2:678 文昌, J2:679 文曲, J2:680 左輔, J2:681 右弼 and J2:682 祿存 give their own health readings in Tật Ách; J2:685 羊鈴 gives its own reading for Linh Tinh (擎羊 J2:684 and 陀羅 J2:683 are withheld by the 羊陀同 limb arm): UNRESOLVED when present. The section has no 火星 entry, so Hỏa Tinh is not a CO-1 arm. J2:686 鬥君 is annual.' },
};

// Engine structure: possible same-palace co-hosts of each host and their seats (1 = Tý ... 12 = Hợi), and the solo seats.
export const COHOSTS = {
    thien_co: { thai_am: [3, 9], cu_mon: [4, 10], thien_luong: [5, 11] },
    thien_dong: { thai_am: [1, 7], cu_mon: [2, 8], thien_luong: [3, 9] },
    vu_khuc: { thien_phu: [1, 7], tham_lang: [2, 8], thien_tuong: [3, 9], that_sat: [4, 10], pha_quan: [6, 12] },
};
export const SOLO_SEATS = { thien_co: [1, 2, 6, 7, 8, 12], thien_dong: [4, 5, 6, 10, 11, 12], vu_khuc: [5, 11] };
// Solo seats where the unit can APPLY under the Juan 2 position lines (thien_co 子午宮入廟 J2:148; thien_dong 巳亥宮入廟 J2:205; vu_khuc
// ungraded opening at its only solo seats Thìn/Tuất). The witness tool requires a positive chart at each of them.
export const APPLY_SEATS = { thien_co: [1, 7], thien_dong: [6, 12], vu_khuc: [5, 11] };

function gradeTree(u) {
    const { or } = trees(u.palace);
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
const notGrade = u => m({ op: 'not', item: gradeTree(u) }, 'SCHOOL_RULE', BR);
const hpo = (u, list, within) => trees(u.palace).malefics(list, { hpo: true, conventions: [], within });

/** Exclusion arms in order; `drop` removes one arm (for the alternatives). */
function armTrees(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (u.words.length) items.push(['grade', notGrade(u)]);
    if (u.tail) {
        items.push(['tail', or(u.tail.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL)]);
        items.push(['opp', and([or(u.tail.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ])]);
    }
    if (u.limb) items.push(['limb', and([hpo(u, u.limb.stars, RO), unresolved([], RO)], 'PROJECT_CONVENTION', RO)]);
    if (u.gradedLimb) items.push(['gradedLimb', and([m({ op: 'brightness', target: u.palace, star: u.host, grades: ['H'] }, 'SCHOOL_RULE', BR), hpo(u, u.gradedLimb.stars, TAIL)], 'PROJECT_CONVENTION', TAIL)]);
    const own = OWN4.filter(s => !(u.tail ?? []).includes(s) && !(u.limb?.stars ?? []).includes(s) && !(u.ownExcluded ?? []).includes(s));
    items.push(['co1', and([or([...PALACES[u.palace].support, ...own].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W)]);
    return items.filter(([k]) => k !== drop);
}
const wrap = items => (items.length === 1 ? items[0] : m({ op: 'or', items }));
function exclusion(u, drop = null) { return wrap(armTrees(u, drop).map(([, t]) => t)); }
const pathOf = (u, kind) => { const ks = armTrees(u).map(([k]) => k); const i = ks.indexOf(kind); return ks.length === 1 ? '$' : `$.items[${i}]`; };

function alternatives(u) {
    const alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE: the clause is read as reaching every seat of the host, pair seats included; its grade arm still decides)', path: '$',
        condition: { op: 'star_present', target: u.palace, starId: u.host } }];
    if (u.tail) {
        alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} is read as reaching only the clause directly before it)`, path: pathOf(u, 'tail'), exclusion: clean(exclusion(u, 'tail')) });
        alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated and the reading is given)', path: pathOf(u, 'opp'), exclusion: clean(exclusion(u, 'opp')) });
    }
    if (u.limb) alts.push({ convention: 'RU.READING_OPEN', alternative: `REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the scope-open limb ${u.limb.text}; both readings shown, never netted)`, path: pathOf(u, 'limb'), exclusion: clean(exclusion(u, 'limb')) });
    if (u.gradedLimb) alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the grade-keyed limb ${u.gradedLimb.text} is read as reaching only the pair clause directly before it)`, path: pathOf(u, 'gradedLimb'), exclusion: clean(exclusion(u, 'gradedLimb')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms; both readings shown, never netted)', path: pathOf(u, 'co1'), exclusion: clean(exclusion(u, 'co1')) });
    return alts;
}
function arms(u) {
    const out = [];
    for (const [k] of armTrees(u)) {
        const path = pathOf(u, k);
        if (k === 'grade') out.push({ path, lines: [u.line, ...u.seatLines], rule: `Grade gate (MDC-P2BR/1#P2-BR): not(${u.words.length === 1 ? 'brightness ' + u.words[0] : 'brightness 廟 or 旺'}) at the branch of the function palace holding the star (W2 own table, the Juan 2 position lines of the host cited here; BR-CONTEST/1 agreement-only, strict 閑). A decided non-matching grade EXCLUDES; an undecided grade (閑, contested, unknown, no referent) is UNRESOLVED and withholds.` });
        if (k === 'tail') out.push({ path, lines: [u.tailLine ?? u.line], rule: u.tailRule });
        if (k === 'opp') out.push({ path, lines: [u.tailLine ?? u.line], rule: 'Opposite palace (B3-ADJ-v1-016; presence scope of the 加 tail): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED.' });
        if (k === 'limb') out.push({ path, lines: u.limb.lines, rule: u.limb.rule });
        if (k === 'gradedLimb') out.push({ path, lines: u.gradedLimb.lines, rule: u.gradedLimb.rule });
        if (k === 'co1') out.push({ path, lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule });
    }
    return out;
}
/** Clean tree (provenance removed), with `item` support. */
export function clean(node) {
    if (node === null || node === undefined) return null;
    const { m: meta, ...rest } = node;
    if (rest.items) rest.items = rest.items.map(c => (c.m ? clean(c) : c));
    if (rest.item) rest.item = rest.item.m ? clean(rest.item) : rest.item;
    return rest;
}

export const TAMHOP_NOTE = 'Tam hợp / tam phương palaces are not evaluated by any arm of this unit (disclosed in the public text).';
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable; the host clause is read as not reaching a pair the entry names, and a pair it does not name is UNRESOLVED; alternative disclosed)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    BR: 'SCH.BRIGHTNESS (MDC-P2BR/1#P2-BR: J2 own table w2-iztro-juan2, read at the branch of the function palace holding the star; BR-CONTEST/1 agreement-only; strict 閑; NO_REFERENT / UNKNOWN_CELL UNRESOLVED; displayed Tân Biên grade reported apart (BR-ATTRIBUTION/1); the grade requirement is the exclusion arm $.items[0] = not(grade), so a decided non-matching seat reports EXCLUDED)',
};

const RAW = [
    // ---- Phụ Mẫu J2:820-821 天機廟旺無刑，陷地逢羊陀火鈴空劫，二姓寄居，重拜父母，或過房入贅，/ 太陰同免刑，天梁同無刑，俱要無殺，加有殺，加也不免刑傷，巨門早刑。
    { id: 'P2:thien_co:phu_mau:1', host: 'thien_co', palace: 'phu_mau', line: 820, clause: '天機廟旺無刑', words: ['廟', '旺'], seatLines: [59, 148, 149, 150, 151, 152, 153],
        gloss: 'Thiên Cơ (alone) in Phụ Mẫu at a temple or flourishing seat: no harm (刑) to the parents.', valence: 'FAVOURABLE', domains: ['KIN'],
        listed: ['thai_am', 'thien_luong', 'cu_mon'], tail: null, keys: [K.BR, K.SHA, K.SISHA],
        limb: { stars: [...SISHA4, 'dia_khong', 'dia_kiep'], lines: [821], text: '俱要無殺，加有殺，加也不免刑傷 (J2:821)',
            rule: 'J2:821 limb 俱要無殺，加有殺，加也不免刑傷 (after the pair clauses 太陰同免刑，天梁同無刑; whether 俱 "all" reaches the entry opening is not stated): 殺 after 無 / 加 / 有 is the 四殺 (MDC-P2SETS/1#P2-SHA: 擎羊, 陀羅, 火星, 鈴星), and 地空 / 地劫 are the UNRESOLVED arm of that decision. Any of these in Phụ Mẫu, or only in the opposite palace (P2-SISHA presence scope), is UNRESOLVED (withheld, never served as the plain clause, never weakened).' },
        ownExcluded: [],
        notComputable: ['RU.READING_OPEN (J2:820 陷地逢羊陀火鈴空劫，二姓寄居，重拜父母，或過房入贅: the adverse clause of the 陷 seats Sửu / Mùi; it needs malefic presence in the condition, which the solo cohort gate cannot carry; not authored in this wave and shown in the public text as a source statement)',
            'RU.READING_OPEN (J2:818 section notice P-D (OD-H5-SCOPE-01): shown beside the reading, never an exclusion)'],
        notes: 'Opening of the Thiên Cơ entry of the Phụ Mẫu section (J2:820). Co-hosts: 太陰同 (Dần/Thân) and 天梁同 (Thìn/Tuất) are named with 同 at J2:821, and 巨門早刑 (Mão/Dậu) is the pair clause of the same line, read as naming the Cự Môn pair; so the unit is solo-only (Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi). Juan 2 position lines (J2:148-153, 閑 J2:59): 子午宮入廟 (Tý/Ngọ, APPLIES); 丑未宮陷地 (Sửu/Mùi, EXCLUDED by the grade arm; there the adverse 陷地 clause belongs); 巳亥宮和平 with 天機在巳為閑宮 (Hợi EXCLUDED; Tỵ 閑 under the strict rule: UNRESOLVED). The 殺 limb of J2:821 follows the pair clauses and its reach is open, so it withholds rather than excludes. The P-D section notice (J2:818) is shown on every Phụ Mẫu reading. No cell dispute is recorded for phu_mau:thien_co. ' + TAMHOP_NOTE },
    // ---- Tử Tức J2:610-611 天同廟旺五子有貴，巨門同三人，太陰同五人，在午宮陷地減半，天梁同先女後男有二子，守在申宮只可留一子送終，/ 在寅宮加吉星有三子，加羊陀火鈴空劫見刑克，子少送終。
    { id: 'P2:thien_dong:tu_tuc:1', host: 'thien_dong', palace: 'tu_tuc', line: 610, clause: '天同廟旺五子有貴', words: ['廟', '旺'], seatLines: [202, 203, 204, 205, 206, 207],
        gloss: 'Thiên Đồng (alone) in Tử Tức at a temple or flourishing seat: five children, with distinction (貴).', valence: 'FAVOURABLE', domains: ['CHILDREN'],
        listed: ['cu_mon', 'thai_am', 'thien_luong'], tail: SAT6, tailLine: 611, keys: [K.BR, K.J604],
        tailText: '加羊陀火鈴空劫見刑克，子少送終 (J2:611, the last limb of the entry)',
        tailRule: 'EX-1 entry end tail J2:611 加羊陀火鈴空劫見刑克，子少送終 (explicit 加 list): any of the six in Tử Tức EXCLUDES (the tail reading 見刑克 / 子少送終 governs, shown in full).',
        notComputable: ['RU.READING_OPEN (J2:601 section notice T-D (OD-H5-SCOPE-01) and the J2:604 notice (MDC-P2SETS/1 S8): shown verbatim and attributed beside the reading, conditions UNRESOLVED, never excluding; neither luminary is in the palace with a solo Thiên Đồng, so the generic J2:604 text applies)',
            'RU.READING_OPEN (J2:610 在午宮陷地減半 and J2:611 在寅宮加吉星有三子: branch-keyed limbs of the Thái Âm (Ngọ) and Thiên Lương (Dần) pair clauses; not this unit)'],
        notes: 'Opening of the Thiên Đồng entry of the Tử Tức section (J2:610). Every same-palace co-host is named (巨門同, 太陰同, 天梁同), so the unit is solo-only (Mão, Thìn, Tỵ, Dậu, Tuất, Hợi). Juan 2 position lines (J2:202-207): 巳亥宮入廟 (Tỵ/Hợi, APPLIES); 卯酉宮和平 and 辰戌宮和平 (Mão/Dậu, Thìn/Tuất: EXCLUDED by the grade arm). The end tail 加羊陀火鈴空劫 is read as entry-level (EX-1), with the PAIR_LEVEL alternative disclosed. Kin / fertility reading kept at source strength (OD-INTERP-02); 五子 is the book’s count, never a certain number. No cell dispute is recorded for tu_tuc:thien_dong. ' + TAMHOP_NOTE },
    // ---- Tật Ách J2:668 武曲繈褓災迍手足頭面有傷，羊陀同一生常有災，天相同招暗疾，七殺同血疾，貪狼同廟旺無疾，陷地加四殺，眼手足疾痔疾瘋瘡。
    { id: 'P2:vu_khuc:tat_ach:1', host: 'vu_khuc', palace: 'tat_ach', line: 668, clause: '武曲繈褓災迍手足頭面有傷', words: [], seatLines: [],
        gloss: 'Vũ Khúc in Tật Ách: troubles in infancy; injuries to the hands, feet, head or face.', valence: 'UNFAVOURABLE', domains: ['HEALTH'],
        listed: ['thien_tuong', 'that_sat', 'tham_lang'], tail: null, keys: [K.BR, K.SISHA],
        limb: { stars: ['kinh_duong', 'da_la'], lines: [668], text: '羊陀同一生常有災 (J2:668)',
            rule: 'J2:668 limb 羊陀同一生常有災 (right after the opening; a reading of its own for Kình Dương or Đà La with Vũ Khúc): Kình Dương or Đà La in Tật Ách, or only in the opposite palace, is UNRESOLVED (withheld, never served as the plain clause, never weakened).' },
        gradedLimb: { stars: SISHA4, lines: [668, 184, 185, 186, 187, 188, 189], text: '陷地加四殺，眼手足疾痔疾瘋瘡 (J2:668)',
            rule: 'J2:668 limb 陷地加四殺，眼手足疾痔疾瘋瘡 (after the pair clause 貪狼同廟旺無疾; read here as entry-level, EX-1, PAIR_LEVEL alternative disclosed): Vũ Khúc at a 陷 seat (MDC-P2BR/1#P2-BR) with any of the 四殺 (MDC-P2SETS/1#P2-SISHA) in Tật Ách EXCLUDES; a 四殺 member only in the opposite palace is UNRESOLVED. The Juan 2 position lines (J2:184-189) grade no Vũ Khúc seat 陷 (its solo seats Thìn/Tuất are 入廟, J2:188), so the 陷 leaf has no referent (NO_REFERENT) and is UNRESOLVED: whenever a 四殺 member is present the arm withholds the reading (fail closed); with no 四殺 member it is NO_MATCH.' },
        ownExcluded: ['hoa_tinh'],
        notComputable: ['RU.READING_OPEN (J2:664 section method: read the Mệnh stars first; a reading order, not encoded, as in the released Tật Ách units)',
            'RU.READING_OPEN (J2:668 繈褓: an age qualifier of the natal reading (infancy), stated as the book’s wording; not a temporal (限) clause)'],
        notes: 'Opening of the Vũ Khúc entry of the Tật Ách section (J2:668), ungraded. Co-hosts: 天相同 (Dần/Thân), 七殺同 (Mão/Dậu) and 貪狼同 (Sửu/Mùi) are named (DOES_NOT_APPLY); Thiên Phủ (Tý/Ngọ) and Phá Quân (Tỵ/Hợi) are not named in this entry: UNRESOLVED (the Phá Quân entry J2:677 has its own 武曲同 clause; the Thiên Phủ entry J2:671 has none). Solo seats Thìn/Tuất, where Juan 2 grades Vũ Khúc 入廟 (J2:188). Juan 2 grades no Vũ Khúc seat 陷, so the grade-keyed limb 陷地加四殺 is NO_REFERENT: it withholds the reading whenever a 四殺 member is in Tật Ách or only in the opposite palace, and never excludes on a grade the table does not give. Health reading: a traditional tendency, never a medical prediction. No cell dispute is recorded for tat_ach:vu_khuc. ' + TAMHOP_NOTE },
];

export const UNITS = RAW.map(u => ({ ...u, cohost: null, kind: 'SOLO_OPENING', branches: SOLO_SEATS[u.host],
    notComputable: [...(u.words.length || u.gradedLimb ? [NC.BR] : []), NC.SCOPE, NC.SUPPORT, ...u.notComputable],
    condition: gate(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));

export const NOT_AUTHORED = [
    { palace: 'phu_mau', cell: 'phu_mau:thien_co', line: 820, clause: '陷地逢羊陀火鈴空劫，二姓寄居，重拜父母，或過房入贅', reason: 'Needs malefic presence as part of the condition; the solo cohort gate admits only the host_stars gate at the root. Authorable only as not(malefics) in the exclusion; left for a later wave.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:thien_dong', line: 610, clause: '在午宮陷地減半', reason: 'Branch-keyed limb of the Thái Âm pair clause (Ngọ); a pair unit, not a solo unit.' },
    { palace: 'tat_ach', cell: 'tat_ach:vu_khuc', line: 668, clause: '貪狼同廟旺無疾', reason: 'Pair clause (Vũ Khúc with Tham Lang, Sửu/Mùi); whose grade 廟旺 names is not stated; a pair unit, not a solo unit.' },
];
