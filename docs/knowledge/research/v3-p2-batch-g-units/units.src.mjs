// Batch G: P2 pair units for three currently unreleased major-star cells, one packet per function palace (Quan Lộc, Tử Tức). AI domain
// research by Claude (claude-opus-5-5), every clause and every filter re-checked by hand against the exact characters of the pinned J2
// text; not a human, expert or owner decision; not a release. New immutable packets (no earlier packet is edited); helpers from
// ../v3-p2-palace-units-lib/lib.mjs. Same layout as batch F (../v3-p2-batch-f-units) with the lessons of the batch-E / batch-F reviews
// and of the REVISIONS-20 / REVISIONS-21 text successors applied:
//  (1) EX-1 PAIR_LEVEL alternative: it keeps every tail that directly follows this clause in the host entry OR in the co-host entry's own
//      clause for the pair; only when no tail directly follows either clause does the alternative drop the in-palace tail arm. `adjacent`
//      records the decision per unit, checked by hand against the line (and by validate-batch-g.test.mjs). A tail that is not the last limb
//      of its entry is described by its exact position (never "câu cuối mục").
//  (2) A grade-keyed arm of the host or co-host entry that could change this reading is gated by an UNRESOLVED branch arm (R-GRADE) at
//      the seats where any of the three registered brightness profiles gives the grade it names; no brightness leaf. In this batch no
//      registered profile gives such a grade at any seat of the three pairs (checked per unit in notComputable), so no arm is gated; that
//      seat choice is a disclosed project convention.
//  (3) The CO-1 arm $.items[2] holds the supporting stars AND the four malefics whose own entries in the same section give their own
//      reading (UNRESOLVED when present).
//  (4) A mid-entry absence clause of the host entry that precedes the pair clause (J2:745 無羊陀火鈴空耗全美) is carried as its own
//      UNRESOLVED arm $.items[3] for the members no tail already covers (大耗 / 小耗 under P2-HAO, 地空 under P2-KONG), with the EX-1
//      alternative that it does not reach the pair clause.
//
// Operands. Only presence / co-host / branch predicates and the recorded AUTHORITY_V2 decisions of MDC-P2SETS/1
// (docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json): P2-KIAN (bare tail 見 = host presence), P2-HAO (bare 耗 in a malefic list
// = 大耗 or 小耗), P2-KONG (bare 空 in a 羊陀火鈴 list = 地空), P2-J2-604 (Tử Tức notice). No brightness leaf, no 忌, bare 殺, 化, 吉 or 相生
// operand.
//
// Exclusion layout (every unit): or([ $.items[0] in-palace adverse tails (EX-1, EXCLUDED),
//                                     $.items[1] any of the six malefics only in the opposite palace (B3-ADJ-v1-016, UNRESOLVED),
//                                     $.items[2] CO-1 supporting-star and own-entry malefic arms of the same section (UNRESOLVED),
//                                     $.items[3] (one unit) mid-entry absence clause members (EX-1, UNRESOLVED) ]).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const K = { KIAN: 'MDC-P2SETS/1#P2-KIAN', HAO: 'MDC-P2SETS/1#P2-HAO', KONG: 'MDC-P2SETS/1#P2-KONG', J604: 'MDC-P2SETS/1#P2-J2-604' };
export const ADJ = 'B3-ADJ-v1-016';
export const OWN4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const W = ['CO-1'], TAIL = ['EX-1'];

export const PALACES = {
    quan_loc: { file: 'quan-loc-units-g.json', label: 'Quan Lộc (官祿宮)', co1Lines: [755, 756, 757, 758, 759, 760, 761, 762, 763],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:755-763): J2:755 文昌 (入廟, with 科權祿), J2:756 文曲 (廟旺 / 陷宮; 加羊陀火鈴空劫平常), J2:757 左輔 (入廟; 見羊陀火鈴空劫進退聲名), J2:758 右弼 (陷宮成敗有貶謫, grade-keyed; 見美陀火鈴空劫亦有黜降) and J2:759 祿存 give their own career readings in Quan Lộc; J2:760 擎羊 (入廟 / 陷地), J2:761 陀羅 (獨守; 加吉星), J2:762 火星 and J2:763 鈴星 (獨守旺宮 / 陷地) give their own readings: UNRESOLVED when present (precedence between two entries is a project convention). The section has no 魁鉞, 地空 or 地劫 entry; J2:764 鬥君 is annual.' },
    tu_tuc: { file: 'tu-tuc-units-g.json', label: 'Tử Tức (子女宮)', co1Lines: [623, 624, 625, 626, 627, 628, 629, 630],
        support: ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'],
        co1Rule: 'CO-1 supporting-star and own-entry arms (J2:623-630): J2:623 左輔, J2:624 右弼, J2:625 文昌, J2:626 文曲 (grade-keyed counts) and J2:627 祿存 (主孤…諸殺) state their own child counts or verdicts in Tử Tức; J2:628 羊陀 (陷宮 / 廟旺), J2:629 火星 (陷宮) and J2:630 鈴星 (獨守 / 入廟) give their own readings: UNRESOLVED when present. J2:631 魁鉞 單守 is not met beside a main star; J2:632 鬥君 is annual.' },
};

function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'tail') items.push(or(u.tailIn.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop !== 'co1') items.push(and([or([...PALACES[u.palace].support, ...OWN4].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', W));
    if (u.absence && drop !== 'absence') items.push(and([or(u.absence.stars.map(s => sp(s, TAIL)), 'SOURCE_STATED', [], TAIL), unresolved([], TAIL)], 'PROJECT_CONVENTION', TAIL));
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
    if (u.absence) alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: ${u.absence.text} does not reach the later pair clause; its members no tail covers do not change the reading)`, path: '$.items[3]', exclusion: clean(exclusion(u, 'absence')) });
    return alts;
}
const arms = u => [
    { path: '$.items[0]', lines: u.tailLines, rule: u.tailRule },
    { path: '$.items[1]', lines: [u.line], rule: 'Opposite palace (B3-ADJ-v1-016; P2-KIAN presence scope): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp only in the opposite palace is never dropped: UNRESOLVED. The two tam hợp palaces are not evaluated (disclosed).' },
    { path: '$.items[2]', lines: PALACES[u.palace].co1Lines, rule: PALACES[u.palace].co1Rule },
    ...(u.absence ? [{ path: '$.items[3]', lines: [u.line], rule: u.absence.rule }] : []),
];
const NC = {
    SCOPE: 'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable; the entry openings are read as not reaching a pair clause the entry names, alternative disclosed)',
    SUPPORT: 'RU.UNDEFINED_SET (supporting-star and malefic entries of the same section state their own reading for this palace; not netted, UNRESOLVED when present)',
    GRADE: 'SCH.BRIGHTNESS (grade-keyed arms of the host or co-host entry are disclosed as not evaluated: MDC-D1-D6/1#D1 does not reach palace units)',
};

const S6 = SAT6;
const RAW = [
    // ---- Quan Lộc: Thiên Lương entry J2:752 天梁廟午會左右魁鉞，文武之材天同同權貴不小，天機同崢嶸貴顯，加羊陀火鈴空劫平。
    { id: 'P2:thien_luong:quan_loc:1', host: 'thien_luong', cohost: 'thien_co', palace: 'quan_loc', line: 752, clause: '天機同崢嶸貴顯',
        gloss: 'With Thiên Cơ: eminent, noble and illustrious (in career).', valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], kind: 'CO_HOST_VARIANT', branches: [5, 11],
        tailIn: S6, adjacent: 'the host tail 加羊陀火鈴空劫平 (J2:752)', keys: [], coLine: 739,
        tailText: 'the host tail 加羊陀火鈴空劫平', tailLines: [752, 739],
        tailRule: 'EX-1 tail J2:752 加羊陀火鈴空劫平 directly follows this clause and is the last limb of the entry (explicit 加 list; binds it under both readings): any of the six malefics in Quan Lộc EXCLUDES (the tail reading 平 governs, shown in full). The co-host Thiên Cơ clause 見羊陀火鈴方宜 (J2:739, after 會文曲為良巨) names four of the same six with its own reading; subsumed.',
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE,
            'R-GRADE (seat convention: the co-host Thiên Cơ entry J2:739 has the grade-keyed adverse limb 陷宮退官失職; no registered profile grades Thiên Cơ 陷 at Thìn or Tuất (rt-engine-convention M; w2-iztro-juan2 and wqc-qing-ws2 利益), so the arm is not gated at this pair\'s seats; disclosed with the alternative that gates both seats and never gives the reading)',
            'RU.READING_OPEN (J2:752 天梁廟午會左右魁鉞，文武之材: 廟午 read as temple-at-Ngọ (not met at Thìn / Tuất) or as a variant of 廟旺 (then met at Thìn / Tuất on all three profiles); favourable and grade-keyed either way; not evaluated, disclosed)'],
        notes: 'Pair clause of the Thiên Lương entry (J2:752). Thiên Lương and Thiên Cơ share a palace only at Thìn or Tuất. The co-host Thiên Cơ entry (J2:739) reads the same pair as 天梁同文武之材 (agreeing favourable); its grade-keyed opening 天機入廟權貴 is favourable, its 陷宮退官失職 is not gated (no registered profile grades Thiên Cơ 陷 at Thìn / Tuất, disclosed as a project convention), and its 見羊陀火鈴方宜 is subsumed by the host tail. The host opening 天梁廟午會左右魁鉞，文武之材 is favourable and grade-keyed; it is read as not reaching the pair clause (SCOPE-1, alternative disclosed). The end tail 加羊陀火鈴空劫平 directly follows this clause. Not one of the RC-B pairs.' },
    { id: 'P2:thien_luong:quan_loc:2', host: 'thien_luong', cohost: 'thien_dong', palace: 'quan_loc', line: 752, clause: '天同同權貴不小',
        gloss: 'With Thiên Đồng: power and nobility, not small.', valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], kind: 'CO_HOST_VARIANT', branches: [3, 9],
        tailIn: S6, adjacent: null, keys: [], coLine: 743,
        tailText: 'the host tail 加羊陀火鈴空劫平 (after 天機同崢嶸貴顯)', tailLines: [752],
        tailRule: 'EX-1 entry-level tail J2:752 加羊陀火鈴空劫平 (explicit 加 list; the last limb of the entry, after 天機同崢嶸貴顯): any of the six malefics in Quan Lộc EXCLUDES (the tail reading governs, shown in full). The co-host Thiên Đồng entry (J2:743) has no adverse tail for this pair (its 無羊陀火鈴吉 is a favourable absence limb after the opening).',
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE,
            'R-GRADE (seat convention: the co-host Thiên Đồng entry J2:743 ends with the grade-keyed adverse limb 陷宮胥更論; no registered profile grades Thiên Đồng 陷 at Dần or Thân (rt-engine-convention M / M; w2-iztro-juan2 利 / 旺; wqc-qing-ws2 利益 / 旺), so the arm is not gated at this pair\'s seats; disclosed with the alternative that gates both seats and never gives the reading)',
            'RU.READING_OPEN (J2:743 太陽昌曲科權祿吉美天姿，同權貴太陰同: run-together span; whether 同權貴 is a Thiên Lương pair clause of the Thiên Đồng entry is open; every reading of it is favourable; not relied on, disclosed)',
            'RU.READING_OPEN (J2:752 天梁廟午會左右魁鉞，文武之材: 廟午 read as temple-at-Ngọ (not met at Dần / Thân) or as 廟旺 (then met at Dần on all three profiles); favourable either way; not evaluated, disclosed)'],
        notes: 'Pair clause of the Thiên Lương entry (J2:752); 文武之材 and 天同同權貴不小 are written without punctuation and are read as two clauses. Thiên Lương and Thiên Đồng share a palace only at Dần or Thân. The co-host Thiên Đồng entry (J2:743) has no clearly separated Thiên Lương clause (a run-together span 同權貴 may be one; favourable on every reading); its grade-keyed opening 天同入廟文武皆宜 is favourable and its end limb 陷宮胥更論 is not gated (no registered profile grades Thiên Đồng 陷 at Dần / Thân, project convention). The end tail 加羊陀火鈴空劫平 follows 天機同崢嶸貴顯, not this clause (EX-1 PAIR_LEVEL drops it; Địa Không / Địa Kiếp then do not change the reading, the four malefics stay under CO-1). Not one of the RC-B pairs.' },
    // ---- Quan Lộc: Thiên Phủ entry J2:745 天府入廟文武皆吉，無羊陀火鈴空耗全美，紫微同文武聲名，廉貞武曲同權貴，見空劫平常。
    { id: 'P2:thien_phu:quan_loc:1', host: 'thien_phu', cohost: 'tu_vi', palace: 'quan_loc', line: 745, clause: '紫微同文武聲名',
        gloss: 'With Tử Vi: renown in civil and military office.', valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], kind: 'CO_HOST_VARIANT', branches: [3, 9],
        tailIn: S6, adjacent: null, keys: [K.HAO, K.KIAN, K.KONG], coLine: 738,
        tailText: 'the host tail 見空劫平常 (the last limb of the entry, after 廉貞武曲同權貴) and the co-host Tử Vi limb 加羊陀火鈴平常 (mid-entry, right after the opening 紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯)',
        tailLines: [745, 738],
        tailRule: 'EX-1 entry-level tails: the host end tail J2:745 見空劫平常 (P2-KIAN bare tail 見 = host presence; 空劫 = 地空 and 地劫 named) and the co-host Tử Vi mid-entry limb J2:738 加羊陀火鈴平常 (explicit 加 list, right after the grade-keyed opening): any of the six malefics in Quan Lộc EXCLUDES (the 平常 reading governs, shown in full).',
        absence: { stars: ['dia_khong', 'dai_hao', 'tieu_hao'], text: 'the mid-entry absence clause 無羊陀火鈴空耗全美 (J2:745, right after the opening and right before this clause)',
            rule: 'Mid-entry absence clause J2:745 無羊陀火鈴空耗全美 (right after the opening 天府入廟文武皆吉 and right before this clause): whether it conditions the later pair clause is open (EX-1); 羊陀火鈴 are covered by $.items[0] and $.items[2]; 空 = 地空 (P2-KONG, bare 空 in a 羊陀火鈴 list) and 耗 = 大耗 or 小耗 (P2-HAO, HAO-A; HAO-B 大耗 only disclosed): Địa Không, Đại Hao or Tiểu Hao in Quan Lộc is UNRESOLVED when no tail excludes.' },
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE,
            'RU.READING_OPEN (J2:745 無羊陀火鈴空耗全美 states no adverse reading of its own; it is carried as an UNRESOLVED arm, never as an exclusion, with the PAIR_LEVEL alternative disclosed)',
            'RU.READING_OPEN (J2:745 廉貞武曲同權貴: list reading (each with Thiên Phủ); not met at this pair\'s seats)'],
        notes: 'Pair clause of the Thiên Phủ entry (J2:745). Thiên Phủ and Tử Vi share a palace only at Dần or Thân. The co-host Tử Vi entry (J2:738) reads the same pair as 天府同權貴名利兩全 (agreeing favourable); its grade-keyed opening 紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯 is favourable; its mid-entry limb 加羊陀火鈴平常 is read entry-level (EX-1). The host opening 天府入廟文武皆吉 is favourable and grade-keyed (SCOPE-1, not evaluated). Neither entry has a grade-keyed adverse limb. The end tail 見空劫平常 follows 廉貞武曲同權貴, not this clause. Not one of the RC-B pairs.' },
    // ---- Tử Tức: Tử Vi entry J2:605-606 紫微廟旺男三女二，加左右昌曲有五人，加羊陀火鈴空劫只一雙，不然偏室生者多，或招祀子居長，破軍同三人，天府同加吉星四五人，加昌曲左右有貴子，若獨守再加空劫孤君。
    { id: 'P2:tu_vi:tu_tuc:1', host: 'tu_vi', cohost: 'pha_quan', palace: 'tu_tuc', line: 605, clause: '破軍同三人',
        gloss: 'With Phá Quân: three children.', valence: 'NEUTRAL', domains: ['CHILDREN'], kind: 'CO_HOST_VARIANT', branches: [2, 8],
        tailIn: S6, adjacent: null, keys: [K.J604, K.KIAN], coLine: 622,
        tailText: 'the host limb 加羊陀火鈴空劫只一雙 (mid-entry, after 加左右昌曲有五人, followed by its continuation 不然偏室生者多，或招祀子居長) and the co-host Phá Quân end tail 見羊陀相生有製，無製見空劫火陀少子 (after 廉貞同一人)',
        tailLines: [605, 622],
        tailRule: 'EX-1 entry-level tails: the host Tử Vi mid-entry limb 加羊陀火鈴空劫只一雙 (J2:605, explicit 加 list, after 加左右昌曲有五人) names all six; the co-host Phá Quân end tail 見羊陀相生有製，無製見空劫火陀少子 (J2:622, P2-KIAN bare 見) names 羊陀 / 空劫火陀 with 相生 / 有製 / 無製 conditions that are not evaluated here: any of the six in Tử Tức EXCLUDES.',
        notComputable: [NC.GRADE, NC.SUPPORT, NC.SCOPE,
            'RU.UNDEFINED_SET (相生 / 有製 / 無製 of the co-host tail are not evaluated and P2-XIANGSHENG-ZHI is not used: the host Tử Vi limb already excludes the six; under S4 Tử Vi present counts as 有製, disclosed)',
            'RU.READING_OPEN (J2:605 continuation 不然偏室生者多，或招祀子居長: its attachment is not stated; not evaluated, disclosed)'],
        notes: 'Pair clause of the Tử Vi entry (J2:605, last clause of the line; J2:606 continues the entry with 天府同加吉星四五人). Tử Vi and Phá Quân share a palace only at Sửu or Mùi. The co-host Phá Quân entry (J2:622) reads the same pair as 紫微同三人 (agreeing count); its grade-keyed opening 破軍入廟三人，剛強之子 gives the same count and cannot apply here (no registered profile grades Phá Quân 廟 at Sửu / Mùi: V / 旺 / 旺), disclosed. The host opening 紫微廟旺男三女二 (grade-keyed, another count) and 加左右昌曲有五人 are read as not reaching a pair the entry names in its own clause (SCOPE-1, project convention, alternative disclosed; counts never netted); 左右昌曲 are CO-1 arms. The mid-entry limb 加羊陀火鈴空劫只一雙 precedes this clause with its continuation in between; read entry-level (EX-1, alternative disclosed). J2:601 and J2:604 notices shown. 三人 is the book\'s count, never a certain number of children.' },
];
export const UNITS = RAW.map(u => ({ ...u, condition: condition(u), exclusion: exclusion(u), alternatives: alternatives(u), arms: arms(u) }));
export const NOT_AUTHORED = [
    { palace: 'quan_loc', cell: 'quan_loc:thien_luong', line: 752, clause: '加羊陀火鈴空劫平', reason: 'Conditional tail: the prepared-cohort loader admits only a solo-gate root or a single co-host pair; kept as the exclusion of the pair units.' },
    { palace: 'quan_loc', cell: 'quan_loc:thien_phu', line: 745, clause: '天府入廟文武皆吉', reason: 'Grade-keyed opening (入廟): needs D-1.' },
    { palace: 'quan_loc', cell: 'quan_loc:thien_phu', line: 745, clause: '廉貞武曲同權貴', reason: 'List of two co-hosts (Liêm Trinh at Thìn / Tuất, Vũ Khúc at Tý / Ngọ): the co-host Vũ Khúc entry end limb 陷宮及陀鈴劫忌功名無分 (J2:742) is grade- and 忌-keyed, and the Liêm Trinh entry limb 紫微會三方文職諭 (J2:744) is an open reading met on every Liêm Trinh chart; not authored in this batch.' },
    { palace: 'quan_loc', cell: 'quan_loc:thien_phu', line: 745, clause: '見空劫平常', reason: 'Conditional tail: no registration path; kept as the exclusion of the pair unit.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:tu_vi', line: 606, clause: '天府同加吉星四五人', reason: 'Pair plus 吉星 (P2-JI): 左右昌曲 are CO-1 arms, so only 天魁 / 天鉞 / 天馬 could decide it, and 加昌曲左右有貴子 follows; held back for quality in this batch.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:tu_vi', line: 606, clause: '若獨守再加空劫孤君', reason: 'Solo (獨守, SOLO-DEF) conditional clause.' },
    { palace: 'tu_tuc', cell: 'tu_tuc:tu_vi', line: 605, clause: '紫微廟旺男三女二', reason: 'Grade-keyed opening (廟旺): needs D-1.' },
];

// ---- Witness search plan (tools/search-witnesses.mjs): predicates on the observed palace facts f and its main stars ms.
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const support = [...PALACES[u.palace].support, ...OWN4];
    const extra = u.absence ? u.absence.stars : [];
    const seat = (f, ms) => ms.length === 2 && ms.includes(u.host) && ms.includes(u.cohost);
    const quiet = f => !has(f.stars, [...SAT6, ...support, ...extra]) && !has(f.oppositeStars, SAT6);
    const r = {
        positive: [(f, ms) => seat(f, ms) && f.branchId === u.branches[0] && quiet(f), 'APPLIES'],
        positive_second_seat: [(f, ms) => seat(f, ms) && f.branchId === u.branches[1] && quiet(f), 'APPLIES'],
        tail_excluded: [(f, ms) => seat(f, ms) && has(f.stars, u.tailIn), 'EXCLUDED'],
        opposite_only: [(f, ms) => seat(f, ms) && !has(f.stars, [...SAT6, ...support, ...extra]) && has(f.oppositeStars, SAT6), 'UNRESOLVED'],
        support_star: [(f, ms) => seat(f, ms) && !has(f.stars, [...SAT6, ...extra]) && !has(f.oppositeStars, SAT6) && has(f.stars, PALACES[u.palace].support), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
        other_seat: [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost), 'DOES_NOT_APPLY'],
    };
    if (u.absence) r.absence_member = [(f, ms) => seat(f, ms) && has(f.stars, ['dai_hao', 'tieu_hao']) && !has(f.stars, [...SAT6, ...support]) && !has(f.oppositeStars, SAT6), 'UNRESOLVED'];
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: 'The seat holds (first seat), none of the six malefics is in the palace or opposite, no CO-1 supporting or malefic own-entry star is present (and, where carried, no absence-clause member): APPLIES.',
    positive_second_seat: 'The seat holds at the other branch of the pair, with the same quiet palace and opposite palace: APPLIES (no seat is gated in this batch).',
    tail_excluded: 'The seat holds and a star of the adverse tail is in the palace itself: the tail reading governs, EXCLUDED.',
    opposite_only: 'The seat holds, no malefic or CO-1 star is in the palace, but one of the six malefics sits only in the opposite palace: never dropped, UNRESOLVED.',
    support_star: 'The seat holds with no malefic in the palace or opposite, but a supporting star with its own reading in this section is present (CO-1): UNRESOLVED.',
    wrong_host: 'The host star is not in the palace: DOES_NOT_APPLY.',
    other_seat: 'The host is in the palace without the named co-host: DOES_NOT_APPLY.',
    absence_member: 'The seat holds with Đại Hao or Tiểu Hao (耗 of the mid-entry absence clause, P2-HAO) in the palace and no malefic or CO-1 star: whether that clause reaches the pair is open, UNRESOLVED.',
}[role]);
