// Batch E: P2 pair / solo units for five currently unreleased major-star cells, one packet per function palace
// (Tử Tức, Nô Bộc, Điền Trạch, Huynh Đệ). AI domain research by Claude (claude-opus-5-5), every clause and every filter re-checked by
// hand against the exact characters of the pinned J2 text; not a human, expert or owner decision; not a release. New immutable packets
// (no earlier packet is edited); helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Operands. Only presence / co-host / branch predicates and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1
// (docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json) are used:
//  - P2-KIAN (KIAN-A modified): a bare tail 見 = presence in the host palace; a listed adverse star only in the opposite palace is never
//    dropped (UNRESOLVED here). Every unit of this batch keeps that rule for all six malefics (exclusion arm $.items[1]), whether the tail
//    verb is 見 or 加, so the opposite palace is handled the same way in every unit.
//  - P2-JI (JI-B', requires P2-KIAN): 吉星 members 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬 in the palace MATCH; 祿存 is the disclosed
//    UNRESOLVED wider arm; the host and the co-host never count.
//  - P2-J2-604 (H5-A modified): every Tử Tức reading carries the attributed J2:604 notice (conditions UNRESOLVED, never excluding).
//  - P2-RECIPROCAL (RC-B): 武曲 + 天相 in Nô Bộc (J2:716 against J2:723) is one of the five listed pair conflicts: both readings are shown
//    together, attributed, CONTESTED, never netted.
// No brightness leaf is used anywhere (MDC-D1-D6/1#D1 does not reach palace units): every grade-keyed arm is either disclosed as not
// evaluated (the host entry's own grade arms) or, when it belongs to a supporting or malefic star present in the palace, an UNRESOLVED
// leaf (R-GRADE). No 耗, 忌, bare 空, bare 殺 or 相生 operand is used by any unit below.
//
// Exclusion layout (every unit): or([ $.items[0] in-palace adverse tails (EX-1, EXCLUDED),
//                                     $.items[1] any of the six malefics only in the opposite palace (B3-ADJ-v1-016 / P2-KIAN, UNRESOLVED),
//                                     $.items[2] CO-1 supporting-star and own-entry arms of the same palace section ]).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { KIAN: 'MDC-P2SETS/1#P2-KIAN', JI: 'MDC-P2SETS/1#P2-JI', J604: 'MDC-P2SETS/1#P2-J2-604', RC: 'MDC-P2SETS/1#P2-RECIPROCAL' };
export const JI = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thien_ma'];
export const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
export const ADJ = 'B3-ADJ-v1-016';
const W = ['CO-1'], S1 = ['SCOPE-1'], TAIL = ['EX-1'];

export const PALACES = {
    tu_tuc: { file: 'tu-tuc-units-e.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630],
        co1Rule: 'CO-1 supporting-star arms (J2:623-630): J2:623 左輔, J2:624 右弼, J2:625 文昌, J2:626 文曲 (grade-keyed counts) and J2:627 祿存 (主孤…諸殺) state their own child counts or verdicts in Tử Tức: UNRESOLVED when present. J2:628-630 擎羊/陀羅, 火星, 鈴星 are subsumed by the six-malefic tail; J2:631 魁鉞 單守 is not met beside a main star; J2:632 鬥君 is annual.' },
    no_boc: { file: 'no-boc-units-e.json', label: 'Nô Bộc (奴仆宮)', co1Lines: [727, 728, 729, 730, 731, 732, 733, 734, 735],
        co1Rule: 'CO-1 supporting-star arms (J2:727-735): J2:727 文昌, J2:728 文曲 (入廟/陷宮, grade-keyed), J2:729 左輔 and J2:730 右弼 (獨守 limbs, 加…耗忌 limbs) and J2:731 祿存 (奴仆多 / 見…耗忌欠力) give their own servant readings in Nô Bộc: UNRESOLVED when present (耗 and 忌 are not encoded in this batch). J2:732-735 擎羊, 陀羅, 火星, 鈴星 are subsumed by the six-malefic tails; J2:736 鬥君 is annual.' },
    dien_trach: { file: 'dien-trach-units-e.json', label: 'Điền Trạch (田宅宮)', co1Lines: [780, 781, 782, 783, 784, 785, 786, 787],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:780-787): J2:780 文昌, J2:781 文曲 (旺地, grade-keyed), J2:782 左輔 and J2:783 祿存 give their own property readings in Điền Trạch: UNRESOLVED when present (the section has no 右弼 entry, so Hữu Bật is not an arm). J2:785 陀羅退祖辛勤度日 (unconditional adverse): EXCLUDED. J2:784 擎羊入廟…陷地… (grade-keyed): UNRESOLVED. J2:786 火星 and J2:787 鈴星 are subsumed by the host tail 見火鈴星; 空劫 by the host tail 同空劫. J2:788 鬥君 is annual.' },
    huynh_de: { file: 'huynh-de-units-e.json', label: 'Huynh Đệ (兄弟宮)', co1Lines: [568, 569, 570, 571, 572, 573, 574],
        co1Rule: 'CO-1 supporting-star arms (J2:568-574): J2:568 文昌文曲 (諸宮皆有三人; grade-keyed malefic limbs), J2:569 左輔, J2:570 右弼 (同府相紫微昌曲有四五人) and J2:571 祿存 (相生 / 見殺) give their own sibling counts in Huynh Đệ: UNRESOLVED when present (H3 keeps only the arms that run against its own count, see its notes). J2:572-574 羊玲, 火星, 鈴星 are subsumed by the six-malefic tail; J2:575 鬥君 is annual.' },
};

function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'tail') items.push(or(u.tailIn.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop !== 'co1') {
        const arms = [and([or(u.support.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W)];
        if (u.palace === 'dien_trach') {
            if (!u.tailIn.includes('da_la')) arms.push(sp('da_la', W));
            if (!u.tailIn.includes('kinh_duong')) arms.push(and([sp('kinh_duong', W), unresolved(['R-GRADE'], W)], 'SOURCE_STATED', [], W));
        }
        items.push(or(arms, 'PROJECT_CONVENTION', W));
    }
    return items.length === 1 ? items[0] : or(items);
}
function condition(u) {
    const { sp, or, and, unresolved } = trees(u.palace);
    if (u.cohost === null) {
        const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
        return or([gate, ...u.open.map(s => and([m({ op: 'same_palace', target: u.palace, starIds: [u.host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
    }
    const items = [sp(u.host), m({ op: 'same_palace', target: u.palace, starIds: [u.host, u.cohost] })];
    if (u.extra === 'JI') items.push(or([or(JI.map(s => sp(s))), and([sp('loc_ton'), unresolved(['RU.UNDEFINED_SET'])])]));
    if (u.extra === 'LIST') items.push(or(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'].map(s => sp(s))));
    return and(items);
}
function alternatives(u) {
    const alts = [];
    if (u.cohost === null) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: u.palace, starId: u.host } });
    alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} does not reach this clause)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) });
    alts.push({ convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms)', path: '$.items[2]', exclusion: clean(exclusion(u, 'co1')) });
    return alts;
}
const arms = u => [
    { path: '$.items[0]', lines: u.tailLines, rule: u.tailRule },
    { path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (P2-KIAN / B3-ADJ-v1-016): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule },
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    GRADE: 'SCH.BRIGHTNESS (grade-keyed arms of the host entry are disclosed as not evaluated: MDC-D1-D6/1#D1 does not reach palace units)',
    RGRADE: 'R-GRADE (grade-keyed own entry of a malefic or supporting star present in the palace: UNRESOLVED)',
};

// ---- unit list. tailIn: stars whose in-palace presence fires an adverse tail (EXCLUDED). support: CO-1 stars (UNRESOLVED when present).
const S6 = SAT6;
const RAW = [
    // ---- Tử Tức: Thất Sát entry J2:621 七殺主孤一人之分，紫微同再吉星有三人，見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子。
    { id: 'P2:that_sat:tu_tuc:1', host: 'that_sat', cohost: null, palace: 'tu_tuc', line: 621, clause: '七殺主孤一人之分',
        gloss: 'Thất Sát (alone): it rules solitude; the lot of a single child.', valence: 'UNFAVOURABLE', domains: ['CHILDREN'], kind: 'SOLO_OPENING',
        open: ['vu_khuc', 'liem_trinh'], listed: ['tu_vi'], branches: [1, 3, 5, 7, 9, 11], tailIn: S6, support: SUPPORT5, keys: [K.J604, K.KIAN],
        tailText: '見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子', tailLines: [621],
        tailRule: 'EX-1 entry end tail 見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子 (J2:621; P2-KIAN bare tail 見 = host presence): the six in Tử Tức EXCLUDE (the adverse tail governs, shown in full).',
        notComputable: [NC.SCOPE, NC.SUPPORT],
        notes: 'Opening of the Thất Sát entry (J2:621). Thất Sát is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất. Solo-scoped (SCOPE-1): the entry reads Tử Vi in its own pair clause 紫微同再吉星有三人 (seat DOES_NOT_APPLY); it has no clause for Vũ Khúc (Mão/Dậu) or Liêm Trinh (Sửu/Mùi): those seats are UNRESOLVED. The end tail 見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子 is the exclusion and is shown at full strength (必 is the book\'s word, never a certain prediction). The entry has no grade arm. Section notices: J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604, conditions UNRESOLVED, never excluding) are shown beside the reading. Unfavourable kin/fertility reading kept at source strength (OD-INTERP-02), never a certain fertility prediction.' },
    { id: 'P2:that_sat:tu_tuc:2', host: 'that_sat', cohost: 'tu_vi', palace: 'tu_tuc', line: 621, clause: '紫微同再吉星有三人', extra: 'JI',
        gloss: 'With Tử Vi and, further, auspicious stars: three children.', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT',
        branches: [6, 12], tailIn: S6, support: SUPPORT5, keys: [K.J604, K.JI, K.KIAN],
        tailText: '見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子', tailLines: [621],
        tailRule: 'EX-1 entry end tail 見羊陀火鈴空劫全無，縱有不成器，必強橫敗家之子 (J2:621, directly after this clause; P2-KIAN): the six in Tử Tức EXCLUDE. The co-host Tử Vi entry tail 加羊陀火鈴空劫只一雙 (J2:605) names the same six and is subsumed.',
        notComputable: [NC.SUPPORT, 'RU.UNDEFINED_SET (P2-JI wider arm: 祿存 UNRESOLVED; 左輔/右弼/文昌/文曲 also have their own count clauses J2:623-626 and the co-host Tử Vi entry reads 加左右昌曲有五人 (J2:605): UNRESOLVED when present)'],
        notes: 'Pair clause of the Thất Sát entry (Thất Sát + Tử Vi share a palace only at Tỵ/Hợi). 再吉星 = P2-JI (JI-B′) members in Tử Tức: 天魁, 天鉞, 天馬 decide the clause; 左輔, 右弼, 文昌, 文曲 are members too, but each has its own child-count clause in this section (J2:623-626) and the co-host Tử Vi entry gives 加左右昌曲有五人 (J2:605, a different count from 三人, not one of the RC-B pairs): with any of them present the unit is UNRESOLVED (CO-1), never netted. 祿存 is the wider arm (UNRESOLVED). No 吉星 at all: the clause does not apply. The Tử Vi entry has no 七殺 clause; its own grade-keyed opening (J2:605) is not evaluated. End tail as for unit 1. J2:601 and J2:604 notices shown. Count wording 三人 is the book\'s, never a certain number of children.' },
    // ---- Nô Bộc: Vũ Khúc entry J2:716 武曲旺宮不少，一呼百諾，天府同多奴多婢，破軍同招怨，會走，末年有招，天相同得力，七殺同，背主，貪狼同欠力。
    ...[
        ['P2:vu_khuc:no_boc:1', 'thien_phu', '天府同多奴多婢', 'With Thiên Phủ: many male and female servants.', 'FAVOURABLE', [1, 7], 719, '加陀羊火鈴空劫多背主，逃走', 'The co-host Thiên Phủ entry (J2:719) reads the same pair as 武曲同奴仆有 (agreeing; its own unit, not netted).'],
        ['P2:vu_khuc:no_boc:2', 'pha_quan', '破軍同招怨，會走，末年有招', 'With Phá Quân: servants bear grudges and run off; only in late years can they be recruited.', 'MIXED', [6, 12], 726, '加羊陀火鈴空劫難招', 'The co-host Phá Quân entry (J2:726) reads the same pair as 武曲同違背 (agreeing adverse); its grade-keyed opening 破軍入廟得力，陷宮招怨背主 is not evaluated.'],
        ['P2:vu_khuc:no_boc:3', 'thien_tuong', '天相同得力', 'With Thiên Tướng: servants give real help.', 'FAVOURABLE', [3, 9], 723, '加羊陀火鈴空劫欠力逃走', 'RC-B (P2-RECIPROCAL, CSI-D-048): the co-host Thiên Tướng entry (J2:723) reads the same pair as 武曲同怨主 (servants resent the master). Both readings are shown together, each attributed to its entry, CONTESTED, never netted (RC-C rejected).'],
        ['P2:vu_khuc:no_boc:4', 'that_sat', '七殺同，背主', 'With Thất Sát: servants turn against the master.', 'UNFAVOURABLE', [4, 10], 725, '加羊陀火鈴空劫全，難招', 'The co-host Thất Sát entry (J2:725) reads the same pair as 武曲同背主 (agreeing; its own unit, not netted).'],
        ['P2:vu_khuc:no_boc:5', 'tham_lang', '貪狼同欠力', 'With Tham Lang: servants lack strength (are of little help).', 'UNFAVOURABLE', [2, 8], 721, '加羊陀火鈴空劫雖有難育', 'The co-host Tham Lang entry (J2:721) has no 武曲 clause; its grade-keyed limb 陷地全無 is not evaluated; its tail (after the truncated 紫微同 clause, CSI-D-050) is read entry-level.'],
    ].map(([id, cohost, clause, gloss, valence, branches, coLine, coTail, note]) => ({
        id, host: 'vu_khuc', cohost, palace: 'no_boc', line: 716, clause, gloss, valence, domains: ['SERVANTS'], kind: 'CO_HOST_VARIANT', branches,
        tailIn: S6, support: SUPPORT5, keys: id === 'P2:vu_khuc:no_boc:3' ? [K.RC] : [], coLine,
        tailText: coTail, tailLines: [coLine],
        tailRule: `EX-1 co-host entry tail ${coTail} (J2:${coLine}; entry-level, explicit 加 list): the six malefics in Nô Bộc EXCLUDE. The Vũ Khúc entry (J2:716) has no malefic tail of its own.`,
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: `Pair clause of the Vũ Khúc entry (J2:716). ${note} The entry opening 武曲旺宮不少，一呼百諾 is grade-keyed (旺宮): not evaluated, disclosed. No 耗, 忌, 空 or bare 殺 operand.` })),
    // ---- Nô Bộc: Thiên Đồng entry J2:717 天同得力旺相，巨門先難後易，太陰同得力，天梁同助主，加羊陀火鈴有背主之奴，若見空劫怨主會走。
    ...[
        ['P2:thien_dong:no_boc:1', 'cu_mon', '巨門先難後易', 'With Cự Môn: difficult first, easy later.', 'MIXED', [2, 8], 722, 'The co-host Cự Môn entry (J2:722) reads the same pair as 天同同末年招得 (agreeing: recruited in late years); its garbled 天同天一心 (CSI-D-051) and grade-keyed 巨門入廟早年不得力 are not evaluated.'],
        ['P2:thien_dong:no_boc:2', 'thai_am', '太陰同得力', 'With Thái Âm: servants give real help.', 'FAVOURABLE', [1, 7], 720, 'The co-host Thái Âm entry (J2:720) reads the same pair as 天同同旺主 (agreeing); its grade-keyed 廟地得力成行 / 陷地全無 are not evaluated; its tail 加羊陀火鈴空劫，雖有而走 names the same six.'],
        ['P2:thien_dong:no_boc:3', 'thien_luong', '天梁同助主', 'With Thiên Lương: servants assist the master.', 'FAVOURABLE', [3, 9], 724, 'The co-host Thiên Lương entry (J2:724) reads the same pair as 天同同有衛家之奴 (agreeing); it has no malefic tail.'],
    ].map(([id, cohost, clause, gloss, valence, branches, coLine, note]) => ({
        id, host: 'thien_dong', cohost, palace: 'no_boc', line: 717, clause, gloss, valence, domains: ['SERVANTS'], kind: 'CO_HOST_VARIANT', branches,
        tailIn: S6, support: SUPPORT5, keys: [K.KIAN], coLine,
        tailText: '加羊陀火鈴有背主之奴 / 若見空劫怨主會走', tailLines: coLine === 720 ? [717, 720] : [717],
        tailRule: `EX-1 entry end tails 加羊陀火鈴有背主之奴 and 若見空劫怨主會走 (J2:717; 加 explicit list; 若見 = P2-KIAN bare tail 見, host presence): the six malefics in Nô Bộc EXCLUDE.${coLine === 720 ? ' Co-host Thái Âm tail 加羊陀火鈴空劫，雖有而走 (J2:720) names the same six and is subsumed.' : ` The co-host entry (J2:${coLine}) has no malefic tail.`}`,
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: `Pair clause of the Thiên Đồng entry (J2:717). ${note} The entry opening 天同得力旺相 is grade-keyed (旺相): not evaluated, disclosed. The tails 加羊陀火鈴有背主之奴 and 若見空劫怨主會走 are the exclusion, shown in full.` })),
    // ---- Điền Trạch: Vũ Khúc entry J2:769-770 武曲單居旺地…破軍大耗同…天相同先見破後方有，七殺同心不欲，天府同守見成家業，貪狼同晚置，見火鈴星同極美，田產茂盛，同空劫有進有退。
    ...[
        ['P2:vu_khuc:dien_trach:1', 'that_sat', '七殺同心不欲', 'With Thất Sát: the heart does not desire it.', 'UNFAVOURABLE', [4, 10], ['hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], [770], 'There is no Thất Sát entry in the Điền Trạch section (no peer reading).'],
        ['P2:vu_khuc:dien_trach:2', 'thien_phu', '天府同守見成家業', 'With Thiên Phủ guarding the palace: a ready-made family estate.', 'FAVOURABLE', [1, 7], S6, [770, 773], 'The co-host Thiên Phủ entry (J2:773) reads the same pair as 廉貞武曲同守祖業榮昌 (agreeing); its tail 見羊陀火鈴空劫更少，有成敗 adds 羊陀 to the in-palace tail stars. 見 in 見成家業 is a result verb (KIAN: excluded as an operand).'],
        ['P2:vu_khuc:dien_trach:3', 'tham_lang', '貪狼同晚置', 'With Tham Lang: acquires property late.', 'MIXED', [2, 8], ['hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], [770, 775], 'The co-host Tham Lang entry (J2:775) reads the same pair as 武曲同晚置 (agreeing); its grade-keyed limbs are not evaluated; its tail 見火鈴星守祖業… names 火鈴, already in the host tail.'],
    ].map(([id, cohost, clause, gloss, valence, branches, tailIn, tailLines, note]) => ({
        id, host: 'vu_khuc', cohost, palace: 'dien_trach', line: 770, clause, gloss, valence, domains: ['PROPERTY'], kind: 'CO_HOST_VARIANT', branches,
        tailIn, support: ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'], keys: [K.KIAN],
        tailText: '見火鈴星同極美，田產茂盛 / 同空劫有進有退', tailLines,
        tailRule: `EX-1 entry end tails 見火鈴星同極美，田產茂盛 and 同空劫有進有退 (J2:770; P2-KIAN bare tail 見 = host presence): Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp in Điền Trạch EXCLUDE (the tail reading governs).${tailIn.includes('kinh_duong') ? ' Co-host Thiên Phủ tail 見羊陀火鈴空劫更少，有成敗 (J2:773): the six in Điền Trạch EXCLUDE.' : ''}`,
        notComputable: [NC.GRADE, NC.SUPPORT, NC.RGRADE],
        notes: `Pair clause of the Vũ Khúc entry (J2:770). ${note} The entry's grade-keyed opening 武曲單居旺地，得祖父大業 / 陷地退後方成 (J2:769) is not evaluated, disclosed. Not authored from the same entry: 破軍大耗同 (always meets the co-host Phá Quân tail 耗忌全無), 天相同先見破後方有 (hard reciprocal contradiction CSI-D-059, outside RC-B) and the two tails as their own units (no loader path for a conditional tail unit).` })),
    // ---- Huynh Đệ: Liêm Trinh entry J2:559 廉貞入廟二人，貪狼同招怨天相同二人，七殺同一人，天府同加左右昌曲有三人，見羊陀火鈴空劫有克且不和。
    ...[
        ['P2:liem_trinh:huynh_de:1', 'tham_lang', '貪狼同招怨', 'With Tham Lang: siblings bear grudges.', 'UNFAVOURABLE', [6, 12], 562, null, SUPPORT5, 'The co-host Tham Lang entry (J2:562) reads the same pair as 廉貞同不和 (agreeing adverse); its grade-keyed limbs are not evaluated; its tail 加羊陀火鈴空劫孤單 names the same six.'],
        ['P2:liem_trinh:huynh_de:2', 'that_sat', '七殺同一人', 'With Thất Sát: one sibling.', 'NEUTRAL', [2, 8], 566, null, SUPPORT5, 'The co-host Thất Sát entry (J2:566) has no 廉貞 clause; its 主孤克 opening is general and its 子午寅申 limb does not reach Sửu/Mùi.'],
        ['P2:liem_trinh:huynh_de:3', 'thien_phu', '天府同加左右昌曲有三人', 'With Thiên Phủ, adding Tả Phù, Hữu Bật, Văn Xương or Văn Khúc: three siblings.', 'NEUTRAL', [5, 11], 560, 'LIST', ['huu_bat', 'loc_ton'], 'The co-host Thiên Phủ entry (J2:560) reads 廉貞同三人 (agreeing count). 加左右昌曲 is an explicit list (any one present). Their own entries agree on 三人 (J2:568 文昌文曲諸宮皆有三人, J2:569 左輔有三人) except J2:570 右弼…同府相紫微昌曲有四五人 (Hữu Bật with Thiên Phủ: four or five): Hữu Bật is UNRESOLVED; 祿存 (J2:571) UNRESOLVED.'],
    ].map(([id, cohost, clause, gloss, valence, branches, coLine, extra, support, note]) => ({
        id, host: 'liem_trinh', cohost, palace: 'huynh_de', line: 559, clause, gloss, valence, domains: ['KIN'], kind: 'CO_HOST_VARIANT', branches, extra,
        tailIn: S6, support, keys: [K.KIAN], coLine,
        tailText: '見羊陀火鈴空劫有克且不和', tailLines: coLine === 566 ? [559] : [559, coLine],
        tailRule: `EX-1 entry end tail 見羊陀火鈴空劫有克且不和 (J2:559; P2-KIAN bare tail 見 = host presence): the six in Huynh Đệ EXCLUDE.${coLine === 566 ? ' The co-host Thất Sát entry (J2:566) has no malefic tail (its 加昌曲左右更好 falls under the CO-1 arms).' : ` The co-host entry tail (J2:${coLine}) names the same six and is subsumed.`}`,
        notComputable: [NC.GRADE, NC.SUPPORT],
        notes: `Pair clause of the Liêm Trinh entry (J2:559). ${note} The entry opening 廉貞入廟二人 is grade-keyed: not evaluated, disclosed. Not authored from the same entry: 天相同二人 (CO-1 / J2:564 見殺全無 inheritance) and the closing plain-language sentence of J2:559 (suspected modern gloss, CSI-D-025, not source).` })),
];
export const UNITS = RAW.map(u => ({ ...u, condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
export const NOT_AUTHORED = [
    { palace: 'dien_trach', cell: 'dien_trach:vu_khuc', line: 769, clause: '破軍大耗同破蕩家產，有也不耐久', reason: 'Its condition (Phá Quân and the literal star 大耗 with Vũ Khúc, P2-HAO) always meets the co-host Phá Quân entry end tail 耗忌全無 (J2:779, entry-level EX-1; 大耗 is a 耗 member under HAO-A), so it would evaluate EXCLUDED on every chart where it holds.' },
    { palace: 'dien_trach', cell: 'dien_trach:vu_khuc', line: 770, clause: '天相同先見破後方有', reason: 'Hard reciprocal contradiction CSI-D-059 with the Thiên Tướng entry 武曲同無分 (J2:777); not one of the five RC-B pairs of P2-RECIPROCAL, so no recorded decision covers showing them together.' },
    { palace: 'dien_trach', cell: 'dien_trach:vu_khuc', line: 770, clause: '見火鈴星同極美，田產茂盛', reason: 'Conditional tail (Vũ Khúc + Hỏa/Linh): the prepared-cohort loader admits only a solo-gate root or a single co-host pair, so a conditional tail unit has no registration path (the phuc_duc d2 CONDITIONAL_CLAUSE stayed unregistered for the same reason); it is also met by the co-live Linh Tinh entry 鈴星退祖 (J2:787). Kept as the exclusion of the pair units.' },
    { palace: 'dien_trach', cell: 'dien_trach:vu_khuc', line: 770, clause: '同空劫有進有退', reason: 'Conditional tail: no registration path (see above). Kept as the exclusion of the pair units.' },
    { palace: 'no_boc', cell: 'no_boc:thien_dong', line: 717, clause: '若見空劫怨主會走', reason: 'Conditional tail: no registration path (see above). Kept as the exclusion of the pair units.' },
    { palace: 'no_boc', cell: 'no_boc:thien_dong', line: 717, clause: '加羊陀火鈴有背主之奴', reason: 'Conditional tail (EX-1 attachment choice, research blocker EX-1_ATTACHMENT) and no registration path. Kept as the exclusion of the pair units.' },
    { palace: 'huynh_de', cell: 'huynh_de:liem_trinh', line: 559, clause: '見羊陀火鈴空劫有克且不和', reason: 'Conditional tail: no registration path (see above). Kept as the exclusion of the pair units.' },
    { palace: 'huynh_de', cell: 'huynh_de:liem_trinh', line: 559, clause: '天相同二人', reason: 'CO-1 / FAIL_CLOSED: the Thiên Tướng entry J2:564 見殺全無 boundary is uncertain (P2-SHA attaches it to the Thiên Tướng clause only) and its pair clause 廉貞同二人 is a separate cell; not authored.' },
];

// ---- Witness search plan (tools/search-witnesses.mjs): predicates on the observed palace facts f and its main stars ms.
// role = [predicate, expected]; expected is the intrinsic result of the encoded trees (oracle: evaluateV3Condition + classifyApplicability).
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const seat = u.cohost === null ? (f, ms) => ms.length === 1 && ms[0] === u.host : (f, ms) => ms.length === 2 && ms.includes(u.host) && ms.includes(u.cohost);
    const own = u.palace === 'dien_trach' ? ['da_la', 'kinh_duong'] : [];
    const quiet = f => !has(f.stars, [...SAT6, ...u.support, ...own]) && !has(f.oppositeStars, SAT6);
    const cond = u.extra === 'JI' ? f => has(f.stars, ['thien_khoi', 'thien_viet', 'thien_ma'])
        : u.extra === 'LIST' ? f => has(f.stars, ['ta_phu', 'van_xuong', 'van_khuc']) : () => true;
    const r = {
        positive: [(f, ms) => seat(f, ms) && cond(f) && quiet(f), 'APPLIES'],
        tail_excluded: [(f, ms) => seat(f, ms) && cond(f) && has(f.stars, u.tailIn), 'EXCLUDED'],
        opposite_only: [(f, ms) => seat(f, ms) && cond(f) && !has(f.stars, [...SAT6, ...u.support, ...own]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        support_star: [(f, ms) => seat(f, ms) && (u.extra === 'LIST' ? has(f.stars, ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc']) : cond(f)) && !has(f.stars, [...SAT6, ...own]) && !has(f.oppositeStars, SAT6) && has(f.stars, u.support), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    if (u.cohost === null) {
        r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
        r.open_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.open) && quiet(f), 'UNRESOLVED'];
    } else {
        r.other_seat = [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost), 'DOES_NOT_APPLY'];
    }
    if (u.extra === 'JI') {
        r.no_ji = [(f, ms) => seat(f, ms) && !has(f.stars, [...JI, 'loc_ton']), 'DOES_NOT_APPLY'];
        r.ji_wider_loc_ton = [(f, ms) => seat(f, ms) && !has(f.stars, JI) && f.stars.includes('loc_ton') && !has(f.stars, SAT6) && !has(f.oppositeStars, SAT6), 'UNRESOLVED'];
    }
    if (u.extra === 'LIST') r.no_list = [(f, ms) => seat(f, ms) && !has(f.stars, ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc']), 'DOES_NOT_APPLY'];
    if (u.palace === 'dien_trach') {
        // Đà La sits only at Sửu, Dần, Thìn, Tỵ, Mùi, Thân, Tuất, Hợi (one branch before Lộc Tồn), so the role exists only on those seats.
        if (!u.tailIn.includes('da_la') && u.branches.some(b => [2, 3, 5, 6, 8, 9, 11, 12].includes(b))) r.da_la_own_entry = [(f, ms) => seat(f, ms) && f.stars.includes('da_la') && !has(f.stars, u.tailIn), 'EXCLUDED'];
        if (!u.tailIn.includes('kinh_duong')) r.kinh_duong_own_entry = [(f, ms) => seat(f, ms) && f.stars.includes('kinh_duong') && !has(f.stars, [...u.tailIn, 'da_la']) && !has(f.oppositeStars, SAT6), 'UNRESOLVED'];
    }
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: 'The seat holds, the clause\'s own condition is met, none of the six malefics is in the palace or opposite, and no CO-1 star is present: APPLIES.',
    tail_excluded: 'The seat holds and a star of the adverse tail is in the palace itself: the tail reading governs, EXCLUDED.',
    opposite_only: 'The seat holds, no malefic or CO-1 star is in the palace, but one of the six malefics sits only in the opposite palace: never dropped, UNRESOLVED.',
    support_star: 'The seat holds with no malefic in the palace or opposite, but a supporting star with its own reading in this section is present (CO-1): UNRESOLVED.',
    wrong_host: 'The host star is not in the palace: DOES_NOT_APPLY.',
    listed_cohost: 'The host shares the palace with the main star its entry reads in its own pair clause: the solo opening does not apply (SCOPE-1).',
    open_cohost: 'The host shares the palace with a main star its entry does not read: SCOPE-1 leaves that seat UNRESOLVED.',
    other_seat: 'The host is in the palace without the named co-host: DOES_NOT_APPLY.',
    no_ji: 'The pair holds with no P2-JI member and no wider-arm star in the palace: the clause\'s 再吉星 condition fails, DOES_NOT_APPLY.',
    ji_wider_loc_ton: 'The pair holds with Lộc Tồn (P2-JI wider arm) as the only candidate 吉星: UNRESOLVED.',
    no_list: 'The pair holds with none of Tả Phù, Hữu Bật, Văn Xương, Văn Khúc in the palace: the 加左右昌曲 condition fails, DOES_NOT_APPLY.',
    da_la_own_entry: 'The seat holds with Đà La in Điền Trạch (J2:785 陀羅退祖辛勤度日, unconditional adverse) and no host-tail star: EXCLUDED.',
    kinh_duong_own_entry: 'The seat holds with Kình Dương in Điền Trạch (J2:784, grade-keyed own entry) and no tail star or Đà La: UNRESOLVED.',
}[role]);
