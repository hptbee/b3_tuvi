// SUCCESSOR r2 of ../v3-p2-batch-g3-br-units (frozen, untouched). Same units, same condition / exclusion trees and alternatives (semantics
// identical); two changes only:
//   (1) every notComputable entry starts with a registered convention id (p2ExecutionPlan.p2AlternativePlan: the first token of each entry
//       must be in the P1 / P2 convention registries, else UNKNOWN_CONVENTION). The "Tam hợp / tam phương …" disclosure moved to `notes`
//       (TAMHOP_NOTE); the J2:652 HAO_KHONGVONG_IDENTITY / EX-1 disclosure is now filed under RU.UNDEFINED_SET.
//   (2) packets are split so that a registered packet never pulls an unpublished cell dispute (p2Palaces.verifyPalacesPublishedClosure is
//       cell-based): CLEAN packets hold only units whose cells carry no dispute outside publishedDisputeIds; DISPUTED packets hold
//       P2:thien_luong:tai_bach:1 (cell thien_luong:tai_bach, CSI-D-033) and P2:pha_quan:huynh_de:1 (cell pha_quan:huynh_de, CSI-D-022
//       published + CSI-D-023 not published). Disputed packets are NOT for registration until the closure is reviewed.
// Batch G3 (Workstream A / agent 3): P2 solo grade-clause units for the four BLOCKED_D1 cells of Thiên Lương and Phá Quân
// (no_boc:pha_quan J2:726, thien_di:pha_quan J2:701, tai_bach:thien_luong J2:649, huynh_de:thien_luong J2:565), one packet per
// function palace. AI domain research by Claude (claude-opus-5-5), every clause re-checked by hand against the exact characters of the
// pinned J2 text; not a human, expert or owner decision; not an editorial verification; not a release. New immutable packets (no earlier
// packet is edited); helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Why these four cells: docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md classes them BD1 (best clause blocked only by D-1), and
// docs/knowledge/research/d1-d6-brightness-decision/P2_IMPACT.md classes each one class 1 under W2_FOLD_P2 (the decided P2 rule of
// OD-D1D6-P2-01 + OD-D1D6-P2-01a: D-1 only, an executable solo-seat clause with no other operand).
//
// Brightness. Every grade leaf is a J2 brightness leaf read only through MDC-P2BR/1#P2-BR (contract
// backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md, NOT ADOPTED, inactive): W2 (w2-iztro-juan2 v1)
// at the branch of the function palace holding the star; BR-CONTEST/1 agreement-only; strict 閑 (OD-D1D6-P2-01a); NO_REFERENT and
// UNKNOWN_CELL stay UNRESOLVED; no T1/WQC/Ming table and no crosswalk. Every unit is READY_PENDING_DECISION with blocker
// MDC-P2BR/1#P2-BR (plus MDC-P2SETS/1#P2-KIAN where the tail verb is a bare 見), so the registered path stays UNRESOLVED /
// P2_DECISION_NOT_ACTIVE until the key is active on the trusted base.
//
// Shape. The prepared-cohort loader (v3Inputs.derivePreparedPalaceCohort) admits a solo unit only when the condition root is the solo
// gate host_stars exact, or the first arm of a root or. So the grade gate cannot sit in the condition: it is the exclusion arm
// $.items[0] = brightness(host, ['V','Đ','B','H']) (the Wave 1 encoding of "not 廟", decodeWave1Letters). At a non-廟 seat the arm
// MATCHes and the unit is EXCLUDED (the 入廟 clause does not reach it, and the entry's own 陷 clause, which needs no separate leaf
// because 陷 is a non-廟 grade, is never contradicted by a shown favourable reading). At a 廟 seat the arm is NO_MATCH. A 閑, contested,
// unknown or no-referent seat leaves it UNRESOLVED.
//
// Exclusion layout (every unit): or([ $.items[0] grade gate "not 廟" (P2-BR),
//                                     $.items[1] in-palace adverse tail of the entry (EX-1 entry-level, EXCLUDED),
//                                     $.items[2] tail stars only in the opposite palace (B3-ADJ-v1-016 / P2-KIAN, UNRESOLVED),
//                                     $.items[3] CO-1 supporting-star arms of the same palace section (UNRESOLVED) ]).
// Tài Bạch adds a fifth arm for Thiên Không (D-04: 空劫 = 地空 + 地劫, the established named-pair reading; Thiên Không UNRESOLVED).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { BR: 'MDC-P2BR/1#P2-BR', KIAN: 'MDC-P2SETS/1#P2-KIAN' };
export const NOT_MIEU = ['V', 'Đ', 'B', 'H'];
export const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
export const ADJ = 'B3-ADJ-v1-016';
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'], BRC = ['SCH.BRIGHTNESS'];

// Packet split (see header). `disputed`: cell disputes outside the published closure; such a packet must not be registered as is.
export const PACKETS = [
    { file: 'no-boc-units-g3r2.json', palace: 'no_boc', units: ['P2:pha_quan:no_boc:1'], disputed: [] },
    { file: 'thien-di-units-g3r2.json', palace: 'thien_di', units: ['P2:pha_quan:thien_di:1'], disputed: [] },
    { file: 'tai-bach-units-g3r2.json', palace: 'tai_bach', units: ['P2:pha_quan:tai_bach:1', 'P2:pha_quan:tai_bach:2'], disputed: [] },
    { file: 'huynh-de-units-g3r2.json', palace: 'huynh_de', units: ['P2:thien_luong:huynh_de:1'], disputed: [] },
    { file: 'phuc-duc-units-g3r2.json', palace: 'phuc_duc', units: ['P2:that_sat:phuc_duc:1'], disputed: [] },
    { file: 'tai-bach-units-g3r2-disputed.json', palace: 'tai_bach', units: ['P2:thien_luong:tai_bach:1'], disputed: ['CSI-D-033'] },
    { file: 'huynh-de-units-g3r2-disputed.json', palace: 'huynh_de', units: ['P2:pha_quan:huynh_de:1'], disputed: ['CSI-D-023'] },
];
export const PALACES = {
    no_boc: { file: 'no-boc-units-g3.json', label: 'Nô Bộc (奴仆宮)', co1Lines: [727, 728, 729, 730, 731, 732, 733, 734, 735],
        co1Rule: 'CO-1 supporting-star arms (J2:727-735): J2:727 文昌, J2:728 文曲 (grade-keyed), J2:729 左輔 and J2:730 右弼 (獨守 limbs, 耗忌 limbs) and J2:731 祿存 (奴仆多 / 見…耗忌欠力) give their own servant readings in Nô Bộc: UNRESOLVED when present. J2:732-735 擎羊, 陀羅, 火星, 鈴星 are subsumed by the six-malefic tail; J2:736 鬥君 is annual.' },
    thien_di: { file: 'thien-di-units-g3.json', label: 'Thiên Di (遷移宮)', co1Lines: [701, 702, 703, 704, 705, 706],
        co1Rule: 'CO-1 supporting-star arms (J2:701-706): the entry\'s own second tail 加文昌文曲武曲相會優伶之人 (J2:701; 相會 has no decided zone) and J2:702 文昌, J2:703 文曲, J2:704 左輔, J2:705 右弼, J2:706 祿存 give their own travel readings in Thiên Di: UNRESOLVED when present. J2:707-710 擎羊, 陀羅, 火星, 鈴星 are subsumed by the host tail 加羊陀火鈴; J2:711 鬥君 is annual.' },
    tai_bach: { file: 'tai-bach-units-g3.json', label: 'Tài Bạch (財帛宮)', co1Lines: [653, 654, 655, 656],
        co1Rule: 'CO-1 supporting-star arms (J2:653-656): J2:653 文昌 (grade-keyed 陷地…), J2:654 文曲 (家忌, open reading), J2:655 左輔右弼 and J2:656 祿存 (耗忌, open) give their own wealth readings in Tài Bạch: UNRESOLVED when present. Unlike v3-p2-tai-bach-units-2 ARM_A, the Văn Xương arm carries no brightness leaf: under MDC-P2BR/1 a supporting-star grade has no W2 row (D-6 "chưa có nguồn"), so it is a plain UNRESOLVED arm. J2:657-660 are subsumed by the six-malefic tail.' },
    huynh_de: { file: 'huynh-de-units-g3.json', label: 'Huynh Đệ (兄弟宮)', co1Lines: [568, 569, 570, 571, 572, 573, 574],
        co1Rule: 'CO-1 supporting-star arms (J2:568-574): J2:568 文昌文曲 (諸宮皆有三人; grade-keyed malefic limbs), J2:569 左輔, J2:570 右弼 and J2:571 祿存 (相生 / 見殺) give their own sibling counts in Huynh Đệ: UNRESOLVED when present. J2:572-574 羊玲, 火星, 鈴星 are subsumed by the six-malefic tail; J2:575 鬥君 is annual.' },
    phuc_duc: { file: 'phuc-duc-units-g3.json', label: 'Phúc Đức (福德宮)', co1Lines: [806, 807, 808, 809, 810, 811, 812, 813, 814],
        co1Rule: 'CO-1 supporting-star arms (J2:806-810): J2:806 文昌 (grade-keyed), J2:807 左輔, J2:808 右弼, J2:809 祿存 and J2:810 魁鉞 give their own fortune readings in Phúc Đức: UNRESOLVED when present (the section has no 文曲 entry). J2:811-814 擎羊, 陀羅, 火星, 鈴星 (grade-keyed / 獨守 own entries) fall under the fail-closed tail arm $.items[1]; J2:815 鬥君 is annual.' },
};
// Tài Bạch Phá Quân (J2:651-652) has no malefic tail of its own, so the own entries J2:657-660 of 擎羊, 陀羅, 火星, 鈴星 are CO-1 arms there.
const TB_PQ_CO1_RULE = 'CO-1 supporting-star and malefic own-entry arms (J2:653-660): J2:653 文昌, J2:654 文曲, J2:655 左輔右弼, J2:656 祿存 and the own entries J2:657 擎羊 (辰戌丑未…陷地…), J2:658 陀羅, J2:659 火星, J2:660 鈴星 give their own wealth readings in Tài Bạch: UNRESOLVED when present. The Phá Quân entry has no 羊陀火鈴 tail, so they are not subsumed here. No brightness leaf for a non-host star (D-6 "chưa có nguồn").';

function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'grade') {
        const bright = grades => m({ op: 'brightness', target: u.palace, star: u.host, grades }, 'SCHOOL_RULE', BRC);
        // GRADE: "not 廟" gate. POSITION: the clause names its seats; the other solo seats EXCLUDE (branch), and the entry's own adverse
        // grade clause (陷) is a brightness leaf (that leaf is the only D-1 dependency of a positional clause).
        items.push(u.gate === 'POSITION' ? or([m({ op: 'branch', target: u.palace, branchIds: u.otherSeats }), bright(['H'])]) : bright(NOT_MIEU));
    }
    if (drop !== 'tail') items.push(u.tailMode === 'UNRESOLVED'
        ? and([or(u.tailIn.map(s => sp(s, TAIL)), 'SOURCE_STATED', [], TAIL), unresolved(['RU.UNDEFINED_SET'], TAIL)], 'PROJECT_CONVENTION', TAIL)
        : or(u.tailIn.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') {
        const oppConv = [ADJ];
        items.push(and([or(u.tailIn.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], oppConv)), 'SOURCE_STATED', [], oppConv), unresolved([], oppConv)], 'PROJECT_CONVENTION', oppConv));
    }
    if (drop !== 'co1') items.push(and([or(u.support.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W));
    if (u.kongArm && drop !== 'kong') items.push(and([sp('thien_khong', TAIL), unresolved(['RU.UNDEFINED_SET'], TAIL)], 'PROJECT_CONVENTION', TAIL));
    // SOLO-DEF fail-closed female arm (J2:804 女人單居福德，則必為娼婢): 單居 is undefined, the clause is sex-keyed adverse and cannot be dropped.
    if (u.femaleArm && drop !== 'female') items.push(and([m({ op: 'native_sex', sex: 'female' }), unresolved(['RU.UNDEFINED_SET'])], 'PROJECT_CONVENTION', []));
    return or(items);
}
function condition(u) {
    const { or, and, unresolved } = trees(u.palace);
    const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...u.open.map(s => and([m({ op: 'same_palace', target: u.palace, starIds: [u.host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
function alternatives(u) {
    return [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: u.palace, starId: u.host } },
        { convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} does not reach this clause)`, path: '$.items[1]', exclusion: clean(exclusion(u, 'tail')) },
        { convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a tail star only in the opposite palace is not evaluated)', path: '$.items[2]', exclusion: clean(exclusion(u, 'opp')) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[3]', exclusion: clean(exclusion(u, 'co1')) },
    ];
}
const arms = u => [
    u.gate === 'POSITION'
        ? { path: '$.items[0]', lines: [u.line], rule: `Seat and grade gate: the clause names its own seats; ${u.hostVi} alone at another solo seat (branch ${u.otherSeats.join(', ')}) gives EXCLUDED. The entry's own adverse grade clause ${u.adverse} is the brightness leaf $.items[0].items[1] (MDC-P2BR/1#P2-BR; W2 at the branch of the function palace holding the star): MATCH (EXCLUDED) at a 陷 seat; under W2 the named seats are documented non-陷 (NO_MATCH). 閑, BR-CONTEST/1, UNKNOWN_CELL and NO_REFERENT stay UNRESOLVED.` }
        : { path: '$.items[0]', lines: [u.line], rule: `Grade gate (MDC-P2BR/1#P2-BR): brightness of ${u.hostVi} in ${PALACES[u.palace].label} by the J2 own table (W2) at the branch of the function palace holding it, letters V/Đ/B/H = "not 廟". MATCH (EXCLUDED) at a documented non-廟 seat: the clause ${u.gradeWords} does not reach it, and the entry's own adverse grade clause ${u.adverse} is never contradicted. 閑 (strict, OD-D1D6-P2-01a), BR-CONTEST/1, UNKNOWN_CELL and NO_REFERENT seats stay UNRESOLVED.` },
    { path: '$.items[1]', lines: u.tailLines, rule: u.tailRule },
    { path: '$.items[2]', lines: [u.line], rule: `Opposite palace (${u.keys.includes(K.KIAN) ? 'P2-KIAN / ' : ''}B3-ADJ-v1-016): a tail star only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).` },
    { path: '$.items[3]', lines: u.co1Lines ?? PALACES[u.palace].co1Lines, rule: u.co1Rule ?? PALACES[u.palace].co1Rule },
    ...(u.kongArm ? [{ path: '$.items[4]', lines: [650], rule: 'D-04 fail-closed arm (J2:650 tail 加羊陀火鈴空劫): 空劫 is read as the named pair 地空 + 地劫 (as in the released v3-p2-tai-bach-units-d2); Thiên Không (thien_khong) in Tài Bạch is the disputed alternative referent of 空 (D-04-KONG-IDENTITIES.md option C conflicts with J2:92 but is not ruled out by a decision): UNRESOLVED, never dropped.' }] : []),
    ...(u.femaleArm ? [{ path: '$.items[4]', lines: [804], rule: 'SOLO-DEF fail-closed arm (J2:804 女人單居福德，則必為娼婢): the clause is sex-keyed and adverse; 單居 (living alone in the palace) has no adopted definition (SOLO-DEF), so it may or may not be met by a solo Thất Sát. A female chart gives UNRESOLVED (withheld), never a favourable reading shown beside an undecided adverse one; the adverse clause is never dropped or softened.' }] : []),
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    BR: 'SCH.BRIGHTNESS (J2 grade read by W2 only under MDC-P2BR/1#P2-BR; T1 Tân Biên, WQC and Ming tables never read for a J2 clause)',
    TAMHOP: 'Tam hợp / tam phương palaces are not evaluated for any tail star (no source zone for 加 / 見 beyond the host palace; opposite only via the fail-closed arm)',
};

// ---- unit list.
const RAW = [
    // Nô Bộc J2:726 破軍入廟得力，陷宮招怨背主，武曲同違背，紫微同得力，廉貞同欠力，加羊陀火鈴空劫難招。
    { id: 'P2:pha_quan:no_boc:1', host: 'pha_quan', hostVi: 'Phá Quân', palace: 'no_boc', line: 726, clause: '破軍入廟得力',
        gloss: 'Phá Quân (alone) at a 廟 (temple) seat: servants give real help.', valence: 'FAVOURABLE', domains: ['SERVANTS'], kind: 'SOLO_OPENING',
        gradeWords: '入廟', adverse: '陷宮招怨背主', open: [], listed: ['vu_khuc', 'tu_vi', 'liem_trinh'], branches: [1, 3, 5, 7, 9, 11],
        tailIn: SAT6, keys: [K.BR], tailText: '加羊陀火鈴空劫難招', tailLines: [726],
        tailRule: 'EX-1 entry end tail 加羊陀火鈴空劫難招 (J2:726; explicit 加 list, host gate B3-ADJ-v1-016): the six malefics in Nô Bộc EXCLUDE (servants hard to recruit governs, shown in full).',
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT],
        notes: 'Opening grade clause of the Phá Quân entry (J2:726). Phá Quân is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Under W2 (MDC-P2BR/1) it is 入廟 only at Tý and Ngọ (MATCH there); Dần 得地, Thìn and Tuất 旺地 are documented non-廟 seats (EXCLUDED: the clause does not reach them); Thân is 得地 with the 閑 overlay (strict 閑: UNRESOLVED). Solo-scoped (SCOPE-1 REPLACE): the entry reads all three possible co-hosts in its own pair clauses 武曲同違背, 紫微同得力, 廉貞同欠力, so those seats do not apply. The adverse grade clause 陷宮招怨背主 is not authored as its own unit: under W2 it fires only at Mão/Dậu, where Phá Quân always shares the palace with Liêm Trinh, and whether the host opening governs a co-host seat (pair scope) has no ruling (P2_IMPACT class 2). It is disclosed beside this reading. The three pair clauses are not authored here (pair scope against 陷宮招怨背主; W2 Tỵ/Hợi UNKNOWN). The end tail 加羊陀火鈴空劫難招 is the exclusion, shown in full.' },
    // Thiên Di J2:701 破軍出外勞心不寧，入廟在外崢嶸，加羊陀火鈴，奔馳巧藝走途中，加文昌文曲武曲相會優伶之人。
    { id: 'P2:pha_quan:thien_di:1', host: 'pha_quan', hostVi: 'Phá Quân', palace: 'thien_di', line: 701, clause: '入廟在外崢嶸',
        gloss: 'Phá Quân (alone) at a 廟 (temple) seat: away from home, prominent and outstanding.', valence: 'FAVOURABLE', domains: ['TRAVEL'], kind: 'SOLO_OPENING',
        gradeWords: '入廟', adverse: '(no 陷 clause; the ungraded opening 破軍出外勞心不寧 is disclosed)', open: ['tu_vi', 'vu_khuc', 'liem_trinh'], listed: [], branches: [1, 3, 5, 7, 9, 11],
        tailIn: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], keys: [K.BR], tailText: '加羊陀火鈴，奔馳巧藝走途中', tailLines: [701],
        tailRule: 'EX-1 entry tail 加羊陀火鈴，奔馳巧藝走途中 (J2:701; explicit 加 list, host gate B3-ADJ-v1-016): Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Thiên Di EXCLUDE (the tail reading governs, shown in full). The tail names no 空劫.',
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT, 'RU.READING_OPEN (ordering: whether 入廟在外崢嶸 replaces or adds to the ungraded opening 破軍出外勞心不寧 at a 廟 seat has no ruling; both are disclosed, never netted)', 'RU.UNDEFINED_SET (相會 in 加文昌文曲武曲相會: no decided zone for 武曲; the 昌曲 presence arm is UNRESOLVED)'],
        notes: 'Grade clause of the Phá Quân entry (J2:701). Phá Quân is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Under W2 (MDC-P2BR/1) it is 入廟 only at Tý and Ngọ (MATCH); Dần 得地, Thìn/Tuất 旺地 EXCLUDED; Thân 閑 UNRESOLVED. The entry has no pair clause, so every co-host seat (Tử Vi Sửu/Mùi, Vũ Khúc Tỵ/Hợi, Liêm Trinh Mão/Dậu) is an open SCOPE-1 arm: UNRESOLVED unless the grade gate already EXCLUDES (Sửu/Mùi 旺地, Mão/Dậu 陷地 under W2); the co-host entries read those pairs themselves (J2:688 破軍同貴人見愛, J2:691 七殺破軍同身心不得靜守). The ungraded opening 破軍出外勞心不寧 (an adverse travel reading) is not authored: the entry reverses polarity at 入廟, and whether the 入廟 clause replaces or adds to the opening is an ordering/exception reading with no ruling (P2_IMPACT). It is disclosed beside this reading at full strength. Tail 加羊陀火鈴，奔馳巧藝走途中 is the exclusion; tail 加文昌文曲武曲相會優伶之人 falls under the CO-1 arm (UNRESOLVED).' },
    // Tài Bạch J2:649-650 天梁富足入廟上等富貴，陷宮辛勤求財度日，天同同白手生財勝祖， / 天機同勞心用力發財不多，更改方見成家，加羊陀火鈴空劫，先難後易僅足度日。
    { id: 'P2:thien_luong:tai_bach:1', host: 'thien_luong', hostVi: 'Thiên Lương', palace: 'tai_bach', line: 649, clause: '天梁富足入廟上等富貴',
        gloss: 'Thiên Lương (alone): rich and well supplied; at a 廟 (temple) seat, wealth and rank of the highest order.', valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'SOLO_OPENING',
        gradeWords: '入廟', adverse: '陷宮辛勤求財度日', open: ['thai_duong'], listed: ['thien_dong', 'thien_co'], branches: [1, 2, 6, 7, 8, 12],
        tailIn: SAT6, keys: [K.BR], kongArm: true, tailText: '加羊陀火鈴空劫，先難後易僅足度日', tailLines: [650],
        tailRule: 'EX-1 entry end tail 加羊陀火鈴空劫，先難後易僅足度日 (J2:650, after the 天機同 clause; entry-level, explicit 加 list, host gate B3-ADJ-v1-016): the six malefics in Tài Bạch EXCLUDE (hard first, easier later, barely enough to live on governs, shown in full). 空劫 = 地空 + 地劫 (named pair); Thiên Không is the separate UNRESOLVED arm $.items[4].',
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT],
        notes: 'Opening of the Thiên Lương entry (J2:649) with its grade clause, one span: 天梁富足 (ungraded) and 入廟上等富貴. Thiên Lương is alone among main stars at Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi. Under W2 (MDC-P2BR/1) Tý, Sửu, Ngọ, Mùi are 入廟 (MATCH, no non-廟 grade); Tỵ is 閑 only (OVERLAY_ONLY, UNRESOLVED) and Hợi is not listed (UNKNOWN_CELL, UNRESOLVED). So on every solo seat either both halves of the span hold (廟) or the unit is withheld; no documented solo seat is non-廟, and the adverse 陷宮辛勤求財度日 never fires on a solo seat under W2 (Thân, the only 陷 seat, is a Thiên Đồng pair seat and BR-CONTEST). Solo-scoped (SCOPE-1): the entry reads Thiên Đồng (天同同白手生財勝祖) and Thiên Cơ (J2:650 天機同…) in its own pair clauses (not authored here: config 34 must be released atomically with the co-host entry, config 33 CO-1); it has no clause for Thái Dương (Mão/Dậu): open arm UNRESOLVED. The adverse clause 陷宮辛勤求財度日 is disclosed beside this reading at full strength.' },
    // Huynh Đệ J2:565 天梁廟旺二人和順，或多不同胞且不和，陷宮全無，天同同三人，天機同二人，見羊陀火鈴空劫少。
    { id: 'P2:thien_luong:huynh_de:1', host: 'thien_luong', hostVi: 'Thiên Lương', palace: 'huynh_de', line: 565, clause: '天梁廟旺二人和順，或多不同胞且不和',
        gloss: 'Thiên Lương (alone) at a 廟 or 旺 seat: two siblings, harmonious; if there are more, they are not of the same mother and are not harmonious.', valence: 'MIXED', domains: ['KIN'], kind: 'SOLO_OPENING',
        gradeWords: '廟旺', adverse: '陷宮全無', open: ['thai_duong'], listed: ['thien_dong', 'thien_co'], branches: [1, 2, 6, 7, 8, 12],
        tailIn: SAT6, keys: [K.BR, K.KIAN], tailText: '見羊陀火鈴空劫少', tailLines: [565],
        tailRule: 'EX-1 entry end tail 見羊陀火鈴空劫少 (J2:565; P2-KIAN bare tail 見 = host presence): the six malefics in Huynh Đệ EXCLUDE (few siblings governs, shown in full).',
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT, 'SCH.BRIGHTNESS (廟旺 is encoded by the "not 廟" gate alone: W2 grades no Thiên Lương seat 旺, so the 旺 half has no referent (NO_REFERENT) and adds no seat; a seat graded 旺 would need its own leaf)'],
        notes: 'Opening grade clause of the Thiên Lương entry (J2:565), one span: 天梁廟旺二人和順 and its alternative 或多不同胞且不和 (if more, not of the same mother and not harmonious), kept together and at full strength. Thiên Lương is alone among main stars at Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi. Under W2 (MDC-P2BR/1) Tý, Sửu, Ngọ, Mùi are 入廟 (MATCH); Tỵ 閑 only and Hợi not listed: UNRESOLVED. Solo-scoped (SCOPE-1): the entry reads Thiên Đồng (天同同三人; CO-1 / fail-closed, not authored) and Thiên Cơ (天機同二人; not authored here, a separate pair unit) in its own pair clauses; it has no clause for Thái Dương (Mão/Dậu): open arm UNRESOLVED. The adverse kin clause 陷宮全無 (no siblings at a 陷 seat) never fires on a solo seat under W2; it is disclosed beside this reading at full strength. Count words (二人, 全無, 少) are the book\'s, never a certain number of siblings (OD-INTERP-02).' },
    // ---- Coordinator follow-up (escalation 4): D-1-only clauses in cells the matrix classes SL / BOD.
    // Huynh Đệ J2:567 破軍入廟三人，陷地加殺孤單，武曲同二人，紫微同二人，廉貞同一人，加昌曲左右有三人和睦加，羊陀火鈴空劫孤單。
    { id: 'P2:pha_quan:huynh_de:1', host: 'pha_quan', hostVi: 'Phá Quân', palace: 'huynh_de', line: 567, clause: '破軍入廟三人',
        gloss: 'Phá Quân (alone) at a 廟 (temple) seat: three siblings.', valence: 'NEUTRAL', domains: ['KIN'], kind: 'SOLO_OPENING',
        gradeWords: '入廟', adverse: '陷地加殺孤單', open: [], listed: ['vu_khuc', 'tu_vi', 'liem_trinh'], branches: [1, 3, 5, 7, 9, 11],
        seats: { pos: [1, 7], non: [3, 5, 11], und: [9] },
        tailIn: SAT6, keys: [K.BR], tailText: '加，羊陀火鈴空劫孤單', tailLines: [567],
        tailRule: 'EX-1 entry end tail 加，羊陀火鈴空劫孤單 (J2:567; the comma after 加 is the transcription\'s, read as the explicit 加 list 羊陀火鈴空劫; host gate B3-ADJ-v1-016): the six malefics in Huynh Đệ EXCLUDE (孤單, alone, governs; shown in full).',
        co1Lines: [567, 568, 569, 570, 571, 572, 573, 574],
        co1Rule: 'CO-1 arms: the entry\'s own variant 加昌曲左右有三人和睦 (J2:567; with 文昌/文曲/左輔/右弼, three siblings and harmonious) and the supporting-star entries J2:568 文昌文曲, J2:569 左輔, J2:570 右弼, J2:571 祿存 give their own sibling readings: UNRESOLVED when present (not netted with 三人). J2:572-574 羊玲, 火星, 鈴星 are subsumed by the six-malefic tail.',
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT, 'RU.UNDEFINED_SET (bare 殺 of 陷地加殺孤單: decided by P2-SHA/P2-SISHA, but it qualifies only the 陷 clause, which never fires on a solo seat under W2; not encoded)'],
        notes: 'Opening grade clause of the Phá Quân entry (J2:567). Phá Quân is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Under W2 (MDC-P2BR/1) it is 入廟 only at Tý and Ngọ (MATCH); Dần 得地, Thìn/Tuất 旺地 EXCLUDED; Thân 得地 + 閑 UNRESOLVED (strict 閑). Solo-scoped (SCOPE-1 REPLACE): the entry reads Vũ Khúc (二人), Tử Vi (二人) and Liêm Trinh (一人) in its own pair clauses, so those seats do not apply. The recorded reciprocal contradiction (J2:557 破軍七殺同有一人 against 武曲同二人; J2:554 against 紫微同二人) concerns only those pair clauses, never the solo opening. The adverse kin clause 陷地加殺孤單 (at a 陷 seat with 殺: alone) never fires on a solo seat under W2 (Phá Quân 陷 only at Mão/Dậu, Liêm Trinh pair seats); it is disclosed at full strength. Coverage note: the committed matrix classes this cell SOURCE_LIMITED; the proposed reclassification to BLOCKED_D1 is recorded for the coordinator (g3-br-cohorts.PROPOSED_PATCHES.md), not applied. Count words are the book\'s, never a certain number of siblings (OD-INTERP-02).' },
    // Tài Bạch J2:651-652 破軍在子午宮，多有金銀寶貝蓄積，辰戌旺宮亦財盛，陷宮破不祖聚， / 武曲同守巳亥宮，東來西去，紫微同先去後生，廉貞同勞碌生財，先難後遂，加空劫極貧。
    ...[
        ['P2:pha_quan:tai_bach:1', '破軍在子午宮，多有金銀寶貝蓄積', 'Phá Quân (alone) at Tý or Ngọ: much gold, silver and treasure stored up.', [1, 7], [3, 5, 9, 11],
            'Positional clause 在子午宮 (Tý/Ngọ). Under W2 Phá Quân is 入廟 there, so the entry\'s adverse 陷宮破不祖聚 (its only grade-keyed adverse clause and the reason the clause was D-1-blocked) is NO_MATCH at both seats.'],
        ['P2:pha_quan:tai_bach:2', '辰戌旺宮亦財盛', 'Phá Quân (alone) at Thìn or Tuất, a 旺 (strong) seat: wealth is also abundant.', [5, 11], [1, 3, 7, 9],
            'Positional clause 辰戌旺宮 (Thìn/Tuất). 旺宮 is the book\'s description of those seats; W2 agrees (Thìn and Tuất 旺地, documented, no overlay), so no separate 旺 leaf is encoded (a "not 旺" leaf has no Wave 1 encoding). The adverse 陷宮破不祖聚 is NO_MATCH at both seats under W2.'],
    ].map(([id, clause, gloss, pos, other, seatNote]) => ({
        id, host: 'pha_quan', hostVi: 'Phá Quân', palace: 'tai_bach', line: 651, clause, gloss, valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'SOLO_OPENING',
        gate: 'POSITION', otherSeats: other, gradeWords: clause.slice(0, 5), adverse: '陷宮破不祖聚', open: [], listed: ['vu_khuc', 'tu_vi', 'liem_trinh'], branches: [1, 3, 5, 7, 9, 11],
        seats: { pos, non: other, und: [] },
        tailIn: ['dia_khong', 'dia_kiep', 'thien_khong'], tailMode: 'UNRESOLVED', keys: [K.BR], tailText: '加空劫極貧', tailLines: [652],
        tailRule: 'Fail-closed tail arm (J2:652 加空劫極貧, after the 廉貞同 pair clause): whether it reaches the solo clauses is an EX-1 attachment question, and 空劫 carries the recorded HAO_KHONGVONG_IDENTITY / D-04 question (地空 + 地劫, or Thiên Không). Địa Không, Địa Kiếp or Thiên Không in Tài Bạch gives UNRESOLVED (withheld), never a favourable reading beside an undecided 極貧 (extreme poverty). Per the coordinator decision on escalation 4, this arm stays UNRESOLVED; it is never dropped.',
        support: [...SUPPORT5, 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], co1Lines: [653, 654, 655, 656, 657, 658, 659, 660], co1Rule: TB_PQ_CO1_RULE,
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT, 'RU.UNDEFINED_SET (HAO_KHONGVONG_IDENTITY / EX-1, J2:652 加空劫極貧: identity of 空劫 and attachment to the solo clauses not ruled; fail-closed UNRESOLVED arm)'],
        notes: `Solo clause of the Phá Quân entry (J2:651). ${seatNote} Phá Quân is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất; the other solo seats are EXCLUDED by the seat gate. Solo-scoped (SCOPE-1 REPLACE): the entry reads Vũ Khúc (武曲同守巳亥宮，東來西去), Tử Vi (紫微同先去後生) and Liêm Trinh (廉貞同勞碌生財，先難後遂) in its own pair clauses. The adverse 陷宮破不祖聚 (at a 陷 seat, the family estate is broken and does not gather) and the tail 加空劫極貧 are disclosed at full strength. The entry has no 羊陀火鈴 tail, so the own entries J2:657-660 are CO-1 arms (UNRESOLVED).` })),
    // Phúc Đức J2:803-804 七殺入廟享福，陷地加羊陀火鈴勞心費力，武曲同欠安，廉貞同辛勤， / 紫微同先勞後逸，末年方如意遂心，女人單居福德，則必為娼婢。
    { id: 'P2:that_sat:phuc_duc:1', host: 'that_sat', hostVi: 'Thất Sát', palace: 'phuc_duc', line: 803, clause: '七殺入廟享福',
        gloss: 'Thất Sát (alone) at a 廟 (temple) seat: enjoys good fortune.', valence: 'FAVOURABLE', domains: ['FORTUNE', 'WELLBEING'], kind: 'SOLO_OPENING',
        gradeWords: '入廟', adverse: '陷地加羊陀火鈴勞心費力', open: [], listed: ['vu_khuc', 'liem_trinh', 'tu_vi'], branches: [1, 3, 5, 7, 9, 11],
        seats: { pos: [3, 9, 11], non: [1, 7], und: [5] },
        tailIn: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], tailMode: 'UNRESOLVED', keys: [K.BR], tailText: '陷地加羊陀火鈴勞心費力', tailLines: [803, 811, 812, 813, 814],
        tailRule: 'Fail-closed malefic arm: 加羊陀火鈴 in 陷地加羊陀火鈴勞心費力 (J2:803) is conjoined with 陷地, and whether it also reaches a 廟 seat is an EX-1 attachment question (research blocker EX-1_ATTACHMENT); the own entries J2:811-814 擎羊, 陀羅, 火星, 鈴星 (grade-keyed / 獨守) state their own fortune readings. Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Phúc Đức gives UNRESOLVED, never dropped.',
        support: ['van_xuong', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'], femaleArm: true,
        notComputable: [NC.SCOPE, NC.BR, NC.SUPPORT, 'SOLO-DEF (單居, J2:804 女人單居福德，則必為娼婢: not adopted; every female chart is UNRESOLVED through the fail-closed arm $.items[4])', 'EX-1 (attachment of 加羊陀火鈴 in 陷地加羊陀火鈴勞心費力 beyond the 陷 seat: not ruled; UNRESOLVED arm)'],
        notes: 'Opening grade clause of the Thất Sát entry (J2:803). Thất Sát is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Under W2 (MDC-P2BR/1) it is 入廟 at Dần, Thân, Tuất (MATCH); Tý and Ngọ are 旺地 (documented non-廟: EXCLUDED); Thìn is 入廟 with the 閑 overlay (strict 閑: UNRESOLVED). Solo-scoped (SCOPE-1 REPLACE): the entry reads Vũ Khúc (武曲同欠安), Liêm Trinh (廉貞同辛勤) and Tử Vi (J2:804 紫微同先勞後逸，末年方如意遂心) in its own pair clauses. The adverse 陷地加羊陀火鈴勞心費力 never fires on a solo seat under W2 (no 陷 seat for Thất Sát); it is disclosed. The sex-keyed adverse clause 女人單居福德，則必為娼婢 is the book\'s wording, kept at full strength and never softened; because 單居 (SOLO-DEF) is undefined, every female chart is withheld (UNRESOLVED) rather than shown a favourable reading next to it. It is a classical moral judgement, never a statement about a real person.' },
];
export const TAMHOP_NOTE = ' Disclosure (moved from notComputable in the r2 successor, not a registered convention id): ' + NC.TAMHOP + '.';
// r2 (cohort anchor): every unit of this batch is solo, so each emits cohostStarId: null (derivePreparedPalaceCohort requires it; a pair unit
// would set its real co-host id in `cohost`). This is the only field added relative to the first r2 build.
export const UNITS = RAW.map(r => ({ gate: 'GRADE', tailMode: 'EXCLUDE', support: SUPPORT5, cohost: null, ...r, notes: r.notes + TAMHOP_NOTE })).map(u => ({ ...u, condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
export const NOT_AUTHORED = [
    { palace: 'no_boc', cell: 'no_boc:pha_quan', line: 726, clause: '陷宮招怨背主', reason: 'Adverse grade clause. Under W2 it fires only at Mão/Dậu, which are always Liêm Trinh pair seats; whether the host opening governs a co-host seat (pair scope, entry vs 同 pair clause 廉貞同欠力) has no ruling (P2_IMPACT class 2). Disclosed beside the 入廟 unit; it is a non-廟 grade, so it is covered by that unit\'s grade gate.' },
    { palace: 'no_boc', cell: 'no_boc:pha_quan', line: 726, clause: '武曲同違背，紫微同得力，廉貞同欠力', reason: 'Pair clauses: the host adverse grade clause 陷宮招怨背主 may govern the pair seats (remaining-cells D-1 detail), a pair-scope question with no ruling; W2 Tỵ/Hợi (Vũ Khúc seats) are UNKNOWN. Not D-1-only.' },
    { palace: 'thien_di', cell: 'thien_di:pha_quan', line: 701, clause: '破軍出外勞心不寧', reason: 'Ungraded adverse opening. The entry reverses polarity at 入廟; whether 入廟在外崢嶸 replaces or adds to it at a 廟 seat is an ordering/exception reading with no ruling (P2_IMPACT). A unit for the opening would need "not 廟" in its condition, which the solo-cohort anchor rule does not admit. Disclosed beside the 入廟 unit at full strength.' },
    { palace: 'thien_di', cell: 'thien_di:pha_quan', line: 701, clause: '加羊陀火鈴，奔馳巧藝走途中', reason: 'Conditional tail (research blocker EX-1_ATTACHMENT) with no registration path for a conditional tail unit; kept as the exclusion of the 入廟 unit.' },
    { palace: 'tai_bach', cell: 'tai_bach:thien_luong', line: 649, clause: '陷宮辛勤求財度日', reason: 'Adverse grade clause; never fires on a solo seat under W2 (Thân, the only 陷 seat, is a Thiên Đồng pair seat and BR-CONTEST 天梁申). Covered by the grade gate of the unit and disclosed.' },
    { palace: 'tai_bach', cell: 'tai_bach:thien_luong', line: 649, clause: '天同同白手生財勝祖', reason: 'Config 34 pair (Thiên Đồng + Thiên Lương): to be released atomically with the co-host entry clause (L640-3) and the host 陷 clause at BR-CONTEST seat Thân; not D-1-only.' },
    { palace: 'huynh_de', cell: 'huynh_de:thien_luong', line: 565, clause: '陷宮全無', reason: 'Adverse kin grade clause; never fires on a solo seat under W2 (Thân is a Thiên Đồng pair seat and BR-CONTEST; Dậu 得地 + 閑 is a Thái Dương pair seat). Covered by the grade gate and disclosed at full strength.' },
    { palace: 'huynh_de', cell: 'huynh_de:thien_luong', line: 565, clause: '天同同三人', reason: 'Pair clause blocked CO-1 / FAIL_CLOSED (research input); the host grade clauses also reach the pair seats (pair scope, no ruling).' },
    { palace: 'huynh_de', cell: 'huynh_de:pha_quan', line: 567, clause: '陷地加殺孤單', reason: 'Adverse kin grade clause with bare 殺; never fires on a solo seat under W2 (Phá Quân 陷 only at Mão/Dậu, Liêm Trinh pair seats; pair scope has no ruling). Covered by the grade gate of P2:pha_quan:huynh_de:1 and disclosed at full strength.' },
    { palace: 'huynh_de', cell: 'huynh_de:pha_quan', line: 567, clause: '武曲同二人，紫微同二人，廉貞同一人', reason: 'Pair clauses: RECIPROCAL_CONTRADICTION (J2:557 破軍七殺同有一人; J2:554 紫微 entry 三人) and the pair-scope question of the host 陷 clause; not D-1-only.' },
    { palace: 'huynh_de', cell: 'huynh_de:pha_quan', line: 567, clause: '加昌曲左右有三人和睦', reason: 'Conditional favourable variant; no registration path for a conditional clause unit; kept as the CO-1 arm (UNRESOLVED) of the 入廟 unit.' },
    { palace: 'tai_bach', cell: 'tai_bach:pha_quan', line: 651, clause: '陷宮破不祖聚', reason: 'Adverse grade clause; under W2 Phá Quân is 陷 only at Mão/Dậu (Liêm Trinh pair seats; pair scope, no ruling). It is the brightness leaf of both solo units\' gate and disclosed at full strength.' },
    { palace: 'tai_bach', cell: 'tai_bach:pha_quan', line: 652, clause: '武曲同守巳亥宮，東來西去', reason: 'Pair clause (config 24): ID-KHONGVONG and EX-1 with the 加空劫極貧 tail; not D-1-only.' },
    { palace: 'tai_bach', cell: 'tai_bach:pha_quan', line: 652, clause: '紫微同先去後生', reason: 'Pair clause (config 23): blocked by D-1 together with the co-host Tử Vi entry (L634-3) and the 加空劫極貧 tail; withdrawn #416 history; not authored in this batch.' },
    { palace: 'tai_bach', cell: 'tai_bach:pha_quan', line: 652, clause: '廉貞同勞碌生財，先難後遂', reason: 'Pair clause (config 18): EX-1 and 耗 / 天空 identity (co-host Liêm Trinh tail 如耗劫天空); not D-1-only.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:that_sat', line: 804, clause: '女人單居福德，則必為娼婢', reason: 'Sex-keyed adverse clause under the undefined SOLO-DEF (單居). Not authored as a unit (no definition of 單居); carried as the fail-closed female arm of P2:that_sat:phuc_duc:1 (every female chart UNRESOLVED) and disclosed at full strength in the notes.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:that_sat', line: 803, clause: '陷地加羊陀火鈴勞心費力', reason: 'Adverse grade clause with malefic rider (EX-1_ATTACHMENT); no 陷 seat for Thất Sát under W2. Covered by the grade gate and the fail-closed malefic arm; disclosed.' },
    { palace: 'phuc_duc', cell: 'phuc_duc:that_sat', line: 803, clause: '武曲同欠安，廉貞同辛勤', reason: 'Pair clauses: separate pair units; the host adverse grade clause and the SOLO-DEF female clause raise pair-scope questions with no ruling. Not authored in this batch.' },
];

// ---- Witness search plan (tools/search-witnesses.mjs): predicates on the observed palace facts f and its main stars ms.
// role = [predicate, expectedIntrinsic]; expectedIntrinsic = the encoded trees evaluated with the brightness leaves answered by the production
// createD1Hook in its MDC-P2BR/1 palace scope over the SIMULATED in-memory W2 approval (simulation.js simulatedApprovedProfiles; never
// an approval or adoption record). registeredToday = UNRESOLVED for every role (P2_DECISION_NOT_ACTIVE: no record, no pin).
const has = (list, xs) => list.some(s => xs.includes(s));
// Seats per host star on its solo seats under W2 (unit.seats overrides): pos = the clause's decided seats, non = documented other seats
// (EXCLUDED), und = seats W2 does not decide (UNRESOLVED).
export const SEATS = { pha_quan: { pos: [1, 7], non: [3, 5, 11], und: [9] }, thien_luong: { pos: [1, 2, 7, 8], non: [], und: [6, 12] } };
for (const u of UNITS) {
    const seats = u.seats ?? SEATS[u.host];
    const solo = (f, ms) => ms.length === 1 && ms[0] === u.host;
    const extra = u.kongArm ? ['thien_khong'] : [];
    const female = !!u.femaleArm;
    const male = f => !female || !f.female;
    const inPalace = [...new Set([...SAT6, ...u.support, ...u.tailIn, ...extra])];
    const quiet = f => !has(f.stars, inPalace) && !has(f.oppositeStars, u.tailIn) && male(f);
    const pos = f => seats.pos.includes(f.branchId);
    const tailRole = u.tailMode === 'UNRESOLVED' ? 'tail_unresolved' : 'tail_excluded';
    const r = {
        positive: [(f, ms) => solo(f, ms) && pos(f) && quiet(f), 'APPLIES'],
        [tailRole]: [(f, ms) => solo(f, ms) && pos(f) && has(f.stars, u.tailIn) && (u.tailMode === 'UNRESOLVED' ? !has(f.stars, u.support) && male(f) : true), u.tailMode === 'UNRESOLVED' ? 'UNRESOLVED' : 'EXCLUDED'],
        opposite_only: [(f, ms) => solo(f, ms) && pos(f) && !has(f.stars, inPalace) && has(f.oppositeStars, u.tailIn) && male(f), 'UNRESOLVED'],
        support_star: [(f, ms) => solo(f, ms) && pos(f) && !has(f.stars, [...u.tailIn, ...extra]) && !has(f.oppositeStars, u.tailIn) && has(f.stars, u.support) && male(f), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    if (seats.und.length) r.undecided_seat = [(f, ms) => solo(f, ms) && seats.und.includes(f.branchId) && quiet(f), 'UNRESOLVED'];
    if (seats.non.length) r[u.gate === 'POSITION' ? 'other_seat' : 'non_mieu_seat'] = [(f, ms) => solo(f, ms) && seats.non.includes(f.branchId) && quiet(f), 'EXCLUDED'];
    if (u.listed.length) r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
    // Phá Quân co-host seats: Sửu/Mùi (Tử Vi) 旺地 and Mão/Dậu (Liêm Trinh) 陷地 are documented non-廟 (gate EXCLUDES); Tỵ/Hợi (Vũ Khúc) are
    // UNKNOWN (gate UNRESOLVED). Thiên Lương + Thái Dương: Mão 入廟 (gate NO_MATCH, open arm UNRESOLVED), Dậu 得地 + 閑 (UNRESOLVED).
    if (u.open.length && u.host === 'pha_quan') {
        r.open_cohost_graded = [(f, ms) => ms.includes(u.host) && has(ms, u.open) && [2, 4, 8, 10].includes(f.branchId) && quiet(f), 'EXCLUDED'];
        r.open_cohost_unknown = [(f, ms) => ms.includes(u.host) && has(ms, u.open) && [6, 12].includes(f.branchId) && quiet(f), 'UNRESOLVED'];
    } else if (u.open.length) r.open_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.open) && quiet(f), 'UNRESOLVED'];
    if (u.kongArm) r.thien_khong = [(f, ms) => solo(f, ms) && pos(f) && f.stars.includes('thien_khong') && !has(f.stars, [...SAT6, ...u.support]) && !has(f.oppositeStars, u.tailIn), 'UNRESOLVED'];
    if (female) r.female_chart = [(f, ms) => solo(f, ms) && pos(f) && f.female && !has(f.stars, inPalace) && !has(f.oppositeStars, u.tailIn), 'UNRESOLVED'];
    u.roles = r;
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: u.gate === 'POSITION'
        ? `${u.hostVi} is alone in the palace at one of the seats the clause names, with no tail, malefic or CO-1 star in the palace and no tail star opposite: the seat/grade gate is NO_MATCH (W2 documents no 陷 there) and the clause APPLIES (decided semantics; today UNRESOLVED, P2_DECISION_NOT_ACTIVE).`
        : `${u.hostVi} is alone in the palace at a W2 入廟 seat, with no tail star in the palace or opposite and no CO-1 star${u.femaleArm ? ', on a male chart' : ''}: the grade gate is NO_MATCH and the clause APPLIES (decided semantics; today UNRESOLVED, P2_DECISION_NOT_ACTIVE).`,
    undecided_seat: `${u.hostVi} is alone at a seat W2 does not decide (strict 閑 OVERLAY_PENDING_QBR01A, OVERLAY_ONLY or UNKNOWN_CELL): the grade gate is UNRESOLVED, so the unit is withheld.`,
    non_mieu_seat: `${u.hostVi} is alone at a documented W2 non-廟 seat (得地 or 旺地): the grade gate MATCHes, EXCLUDED (the 入廟 clause does not reach this seat).`,
    other_seat: `${u.hostVi} is alone at a solo seat the clause does not name: the seat gate MATCHes, EXCLUDED.`,
    tail_excluded: `${u.hostVi} is alone at a decided seat and a star of the entry tail is in the palace itself: the tail reading governs, EXCLUDED.`,
    tail_unresolved: `${u.hostVi} is alone at a decided seat and a star of the fail-closed tail arm (${u.tailIn.join(', ')}) is in the palace: attachment / identity not ruled, UNRESOLVED.`,
    opposite_only: `${u.hostVi} is alone at a decided seat, no tail or CO-1 star is in the palace, but a tail star sits only in the opposite palace: never dropped, UNRESOLVED.`,
    support_star: `${u.hostVi} is alone at a decided seat with a supporting (or malefic own-entry) star that has its own reading in this section (CO-1): UNRESOLVED.`,
    wrong_host: `${u.hostVi} is not in the palace: DOES_NOT_APPLY.`,
    listed_cohost: `${u.hostVi} shares the palace with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.`,
    open_cohost_graded: `${u.hostVi} shares the palace with a main star its entry does not read, at a seat W2 documents as non-廟 (旺地 or 陷地): the grade gate MATCHes, EXCLUDED.`,
    open_cohost_unknown: `${u.hostVi} shares the palace with a main star its entry does not read, at a seat W2 leaves UNKNOWN: the SCOPE-1 open arm and the grade gate are UNRESOLVED.`,
    open_cohost: `${u.hostVi} shares the palace with a main star its entry does not read: the SCOPE-1 open arm is UNRESOLVED; where W2 documents a non-廟 grade at that seat the grade gate EXCLUDES instead.`,
    thien_khong: 'Thiên Lương is alone at a 入廟 seat with Thiên Không in Tài Bạch and no six-malefic or CO-1 star: Thiên Không is the disputed alternative referent of 空 (D-04): UNRESOLVED, never dropped.',
    female_chart: 'Thất Sát is alone at a W2 入廟 seat on a female chart with no malefic or CO-1 star: the SOLO-DEF arm (J2:804 女人單居福德，則必為娼婢; 單居 undefined) withholds the favourable reading, UNRESOLVED.',
}[role] ?? `${role}: ${expected}`);
