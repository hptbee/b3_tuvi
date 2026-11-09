// Phúc Đức (福德宮) decision-gated batch d2: the Thái Dương entry (J2:792-793) and the Thiên Phủ entry (J2:798). AI domain research by
// Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet: batches 1 and 2
// (../v3-p2-phuc-duc-units, ../v3-p2-phuc-duc-units-2) are frozen and not edited. The CO-1 supporting-star arms J2:806-814 (release
// precondition H4) are batch 1's, re-read against the same lines; the solo seat gate (SCOPE-1) is the Điền Trạch batch-4 form.
//
// Every unit here is READY_PENDING_DECISION (contract MDC-P2SETS/1, AI_DECISION_PENDING_OWNER_ADOPTION; MDC-D3/1 L-10). The decided
// members are encoded explicitly; the decisions only authorise that encoding and are NOT active on this branch.
//
// Attachment (re-read against J2:792-793 and J2:798):
//  - J2:792 太陽忙中發福，太陰同快樂，巨門同費力欠安，天梁同快樂，(continues) J2:793 女人會吉星，招賢明之夫，享福，加羊陀火鈴空劫忌耗，終身不美之論。
//    Opening 太陽忙中發福. The entry reads every main star that can share Phúc Đức with Thái Dương (太陰, 巨門, 天梁), so the solo gate is
//    exact. The end tail 加羊陀火鈴空劫忌耗，終身不美之論 is entry-level (EX-1; PAIR_LEVEL alternative recorded). Its operands:
//      羊陀火鈴空劫 = the six malefics (空劫 is the standard 地空地劫 pair, not the KONG question);
//      忌 = 化忌 (MDC-D3/1 L-10, bare 忌 in a list that names 陀 separately; the 陀羅 minority reading is disclosed);
//      耗 = 大耗 or 小耗 (P2-HAO / HAO-A; HAO-B 大耗-only alternative recorded; 破軍 is never 耗).
//  - J2:793 女人會吉星，招賢明之夫，享福: a female-only favourable clause of the same entry, encoded as its own unit (never merged with
//    the opening). 吉星 = P2-JI members 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬 (host never counts); 祿存 is the wider arm (UNRESOLVED).
//    Zone: 會 is not 見 and is not one of the named zones KIAN keeps; the decisions do not rule it. Presence in Phúc Đức itself is
//    inside every reading of 會 (MATCH); a member only elsewhere in 三方四正 stays UNRESOLVED (EX-2 meeting-verb form). Requires P2-KIAN.
//    The clause sits after the 天梁同 pair clause: entry-level attachment is encoded (any Thái Dương seat); ATTACH_PAIR_LEVEL (天梁同
//    only) is the recorded alternative. The end tail runs against it too (EX-1).
//  - J2:798 天府安靜享福，紫微同快樂，廉貞同身安心忙，武曲同早年更辛苦，中晚安樂享福，加羊陀火鈴空劫耗忌勞苦過日。 Opening 天府安靜享福. The entry
//    reads 紫微, 廉貞, 武曲 (every possible co-host): exact solo gate. End tail 加羊陀火鈴空劫耗忌勞苦過日: six malefics + 耗 (P2-HAO) + 忌 (L-10).
//  - No 廟/旺/陷 grade clause in either entry; no bare 殺, 四殺 or 空亡 operand; no 見 tail verb.
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phuc_duc';
const { sp, or, and, unresolved, bright, malefics } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', S1 = ['SCOPE-1'];
export const HAO = ['dai_hao', 'tieu_hao'];
export const JI = ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thien_ma'];
export const JI_WIDER = ['loc_ton'];
export const K = { HAO: 'MDC-P2SETS/1#P2-HAO', JI: 'MDC-P2SETS/1#P2-JI', KIAN: 'MDC-P2SETS/1#P2-KIAN', L10: 'MDC-D3/1#L-10' };

/** The 化忌 leaf (bare 忌 = 化忌, D-3 L-10): host presence of the Hóa Kỵ marker, SCH.TU_HOA (the M3 wave2a hostLeaf form). */
const jiLeaf = within => m({ op: 'star_present', target: PALACE, starId: 'hoa_ky' }, 'SCHOOL_RULE', ['SCH.TU_HOA'], within);
const TAILC = ['EX-1', ADJ];

/** Exclusion: or([tail, CO-1 arms]); tail = or([six malefics, 化忌, 耗]) carries EX-1 and the host gate. Options build the alternatives. */
function exclusion({ hpo = false, dropTail = false, dropCo1 = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('ta_phu', W), sp('huu_bat', W), sp('loc_ton', W)], 'SOURCE_STATED', [], W), malefics(SAT6, { hpo, within: W })], 'SOURCE_STATED', [], W),
        sp('hoa_tinh', W),
        sp('linh_tinh', W),
        and([sp('van_xuong', W), malefics(SAT6, { hpo, within: [...W, ADJ] }), bright('van_xuong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
        and([sp('da_la', W), bright('da_la', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (dropTail) return co1;
    const tail = hpo
        ? malefics([...SAT6, 'hoa_ky', ...HAO], { hpo, origin: 'PROJECT_CONVENTION', conventions: TAILC, within: TAILC })
        : or([malefics(SAT6, { within: TAILC }), jiLeaf(TAILC), malefics(HAO, { within: TAILC })], 'PROJECT_CONVENTION', TAILC, TAILC);
    return or([tail, co1].filter(Boolean));
}
const GRADE_ARMS = [3, 4, 5];
function alternatives({ solo, host, extra = [] }) {
    const alts = [];
    if (solo) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    alts.push(...extra);
    alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail, with its 忌 and 耗, does not reach this clause)', path: '$.items[0]', exclusion: clean(exclusion({ dropTail: true })) });
    alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated: six malefics, Hóa Kỵ and the Hao stars)', path: '$.items[0]', exclusion: clean(exclusion({ hpo: true })) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: clean(exclusion({ dropCo1: true })) });
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `$.items[1].items[${k}]`, exclusion: clean(exclusion({ dropArm: k })) });
    return alts;
}
// Decision alternatives that are not registered conventions (disclosed on every reading; not executable here):
export const DECISION_ALTERNATIVES = [
    { decision: 'MDC-P2SETS/1#P2-HAO', alternative: 'HAO-B: 耗 = 大耗 only (小耗 would not exclude)', path: '$.items[0].items[2]' },
    { decision: 'MDC-D3/1#L-10', alternative: 'JI_AS_DA_LA (minority): bare 忌 = 陀羅, already covered by the six-malefic arm; the 化忌 leaf would be removed', path: '$.items[0].items[1]' },
    { decision: 'MDC-D3/1#L-10', alternative: 'Disputed stems 庚 Kỵ (and 庚 Khoa, 辛 Quyền, 壬 Khoa) stay UNRESOLVED; the school disagreement is shown', path: '$.items[0].items[1]' },
];
const soloGate = host => m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1)', 'SOLO-DEF (獨守, J2:811-812: not adopted; the Kình Dương / Đà La arms are UNRESOLVED whenever the star is present)',
    'SCH.TU_HOA (化忌: D-3 L-10 not active; disputed stems 庚 Kỵ etc. stay UNRESOLVED and the school disagreement is shown)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:806-814): J2:807-809 Tả Phù / Hữu Bật / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED; J2:813 Hỏa Tinh and J2:814 Linh Tinh EXCLUDED; J2:806 Văn Xương 陷地, J2:811 Kình Dương 陷宮 and J2:812 Đà La 陷地 brightness leaves (R-GRADE, D-1 open) UNRESOLVED. Every arm naming a malefic is subsumed by the six-malefic exclusion (never decisive).';
const armList = (line, tailText) => [
    { path: '$.items[0].items[0]', lines: [line], rule: `EX-1 own entry tail ${tailText} (J2:${line}): 羊陀火鈴空劫 (host gate B3-ADJ-v1-016).` },
    { path: '$.items[0].items[1]', lines: [line], rule: `Bare 忌 of the same tail = 化忌 (MDC-D3/1 L-10, D3-B modified; natal Hóa only; table external to Juan 2, disclosed; 陀羅 minority reading disclosed).` },
    { path: '$.items[0].items[2]', lines: [line], rule: `Bare 耗 of the same tail = 大耗 or 小耗, disjunctive (MDC-P2SETS/1 P2-HAO, HAO-A; the matched member is disclosed; HAO-B 大耗-only alternative disclosed; 破軍 is not 耗).` },
    { path: '$.items[1]', lines: [806, 807, 808, 809, 811, 812, 813, 814], rule: ARM_RULE },
];
const TD_TAIL = '加羊陀火鈴空劫忌耗，終身不美之論', TP_TAIL = '加羊陀火鈴空劫耗忌勞苦過日';
const DISCLOSE = 'Disclosures carried to every reading: which 耗 member matched (大耗 / 小耗) and that HAO-B (大耗 only) exists; 化忌 comes from a Tứ Hóa table external to Juan 2, disputed stems stay UNRESOLVED with the school disagreement shown, and the minority reading 忌 = 陀羅 exists.';

export const UNITS = [
    { id: 'P2:thai_duong:phuc_duc:1', host: 'thai_duong', cohost: null, palace: PALACE, line: 792, clause: '太陽忙中發福',
        gloss: 'Thái Dương (alone): finds blessings in the midst of busyness.', valence: 'FAVOURABLE', domains: ['FORTUNE', 'WELLBEING'], kind: 'SOLO_OPENING',
        condition: soloGate('thai_duong'), exclusion: exclusion(), alternatives: alternatives({ solo: true, host: 'thai_duong' }), branches: [1, 5, 6, 7, 11, 12],
        notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE], arms: armList(793, TD_TAIL),
        notes: `Opening of the Thái Dương entry (J2:792). Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern Thái Âm, Cự Môn and Thiên Lương, every main star that can share Phúc Đức with Thái Dương. The end tail ${TD_TAIL} (J2:793: with the malefics, Hóa Kỵ or a Hao the whole life is not fine) is carried whole as the exclusion and is never dropped. The female clause 女人會吉星，招賢明之夫，享福 is a separate unit (P2:thai_duong:phuc_duc:2), never merged. ${DISCLOSE}`,
        blockers: [K.HAO, K.L10] },
    { id: 'P2:thai_duong:phuc_duc:2', host: 'thai_duong', cohost: null, palace: PALACE, line: 793, clause: '女人會吉星，招賢明之夫，享福',
        gloss: 'A woman (Thái Dương in Phúc Đức) meeting auspicious stars: draws a worthy, wise husband and enjoys blessings.', valence: 'FAVOURABLE', domains: ['MARRIAGE', 'WELLBEING'], kind: 'CONDITIONAL_CLAUSE',
        condition: and([m({ op: 'native_sex', sex: 'female' }), sp('thai_duong'),
            or([or(JI.map(s => sp(s)), 'SOURCE_STATED'),
                and([or(JI.map(st => m({ op: 'tam_phuong_tu_chinh', target: PALACE, starIds: [st] })), 'SOURCE_STATED'), unresolved(['EX-2'])], 'SOURCE_STATED'),
                and([sp('loc_ton'), unresolved(['RU.UNDEFINED_SET'])], 'SOURCE_STATED')], 'SOURCE_STATED')]),
        exclusion: exclusion(), branches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        alternatives: alternatives({ solo: false, host: 'thai_duong', extra: [
            { convention: 'EX-2', alternative: 'MEET_ZONE_SANFANG (會 = presence anywhere in 三方四正 MATCHES; not ruled by P2-KIAN)', path: '$.items[2].items[1].items[1]',
                condition: { op: 'and', items: [{ op: 'native_sex', sex: 'female' }, { op: 'star_present', target: PALACE, starId: 'thai_duong' },
                    { op: 'or', items: [{ op: 'or', items: JI.map(s => ({ op: 'star_present', target: PALACE, starId: s })) }, { op: 'or', items: JI.map(st => ({ op: 'tam_phuong_tu_chinh', target: PALACE, starIds: [st] })) }, { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: 'loc_ton' }, { op: 'unresolved', operand: 'formation' }] }] }] } },
        ] }),
        notComputable: [...NOT_COMPUTABLE, 'EX-1 (ATTACH_PAIR_LEVEL alternative for the condition: the clause may belong to 天梁同 only; not computable as a condition alternative)', 'EX-2 (會 zone beyond Phúc Đức: not ruled by P2-KIAN; a member only elsewhere in 三方四正 is UNRESOLVED)', 'RU.UNDEFINED_SET (P2-JI wider arm: 祿存 UNRESOLVED)'],
        arms: armList(793, TD_TAIL),
        notes: `Female-only clause of the Thái Dương entry (J2:793). 吉星 = P2-JI (JI-B′) members 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬 in Phúc Đức itself: MATCH; only elsewhere in 三方四正: UNRESOLVED (會 zone not ruled); 祿存 (wider arm): UNRESOLVED. The host never counts; 化祿/化權/化科 are not 吉星 here (D-3). A spouse reading inside the Phúc Đức section, attributed to this entry; it is not a prediction about the user. The entry's end tail ${TD_TAIL} runs against it (EX-1) and is never dropped. ${DISCLOSE}`,
        blockers: [K.HAO, K.JI, K.KIAN, K.L10] },
    { id: 'P2:thien_phu:phuc_duc:1', host: 'thien_phu', cohost: null, palace: PALACE, line: 798, clause: '天府安靜享福',
        gloss: 'Thiên Phủ (alone): calm, enjoys blessings.', valence: 'FAVOURABLE', domains: ['FORTUNE', 'WELLBEING'], kind: 'SOLO_OPENING',
        condition: soloGate('thien_phu'), exclusion: exclusion(), alternatives: alternatives({ solo: true, host: 'thien_phu' }), branches: [2, 4, 6, 8, 10, 12],
        notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE], arms: armList(798, TP_TAIL),
        notes: `Opening of the Thiên Phủ entry (J2:798). Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern Tử Vi, Liêm Trinh and Vũ Khúc, every main star that can share Phúc Đức with Thiên Phủ. The end tail ${TP_TAIL} (with the malefics, a Hao or Hóa Kỵ, days pass in toil) is carried whole as the exclusion and is never dropped. ${DISCLOSE}`,
        blockers: [K.HAO, K.L10] },
].map(u => ({ ...u, blockers: [...u.blockers].sort() }));
export const NOT_AUTHORED = [];

// ---- Witness search plan (tools/search-witnesses.mjs). Predicates run on observed facts (f) and the main stars there (ms).
// f: { branchId, stars, oppositeStars, trineStars, female }.
export const SUPPORT = ['van_xuong', 'ta_phu', 'huu_bat', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
const BAD = [...SAT6, 'hoa_ky', ...HAO];
const clear = f => !has(f.stars, BAD) && !has(f.oppositeStars, BAD);
for (const u of UNITS) {
    const r = {};
    if (u.kind === 'SOLO_OPENING') {
        const seat = ms => ms.length === 1 && ms[0] === u.host;
        r.positive = [(f, ms) => seat(ms) && clear(f) && !has(f.stars, SUPPORT), 'APPLIES'];
        r.excluded_malefic = [(f, ms) => seat(ms) && has(f.stars, SAT6), 'EXCLUDED'];
        r.hao_dai_hao = [(f, ms) => seat(ms) && f.stars.includes('dai_hao') && !has(f.stars, [...SAT6, 'hoa_ky']), 'EXCLUDED'];
        r.hao_tieu_hao = [(f, ms) => seat(ms) && f.stars.includes('tieu_hao') && !has(f.stars, [...SAT6, 'hoa_ky']), 'EXCLUDED'];
        r.ji_hoa_ky = [(f, ms) => seat(ms) && f.stars.includes('hoa_ky') && !has(f.stars, [...SAT6, ...HAO]) && f.stemNotCanh, 'EXCLUDED'];
        r.opposite_only = [(f, ms) => seat(ms) && !has(f.stars, BAD) && has(f.oppositeStars, BAD) && !has(f.stars, SUPPORT), 'APPLIES_UNDER_CONVENTION'];
        r.listed_cohost = [(f, ms) => ms.includes(u.host) && ms.length > 1, 'DOES_NOT_APPLY'];
    } else {
        const fem = f => f.female;
        r.positive = [(f, ms) => fem(f) && ms.includes(u.host) && has(f.stars, JI) && clear(f) && !has(f.stars, ['loc_ton']), 'APPLIES'];
        r.male = [(f, ms) => !fem(f) && ms.includes(u.host) && has(f.stars, JI) && clear(f), 'DOES_NOT_APPLY'];
        r.ji_zone_only = [(f, ms) => fem(f) && ms.includes(u.host) && !has(f.stars, [...JI, ...JI_WIDER]) && has([...f.oppositeStars, ...f.trineStars], JI) && clear(f), 'UNRESOLVED'];
        r.ji_wider_loc_ton = [(f, ms) => fem(f) && ms.includes(u.host) && !has(f.stars, JI) && f.stars.includes('loc_ton') && !has([...f.oppositeStars, ...f.trineStars], JI) && clear(f), 'UNRESOLVED'];
        r.no_ji = [(f, ms) => fem(f) && ms.includes(u.host) && !has(f.stars, [...JI, ...JI_WIDER]) && !has([...f.oppositeStars, ...f.trineStars], JI), 'DOES_NOT_APPLY'];
        r.excluded_hao = [(f, ms) => fem(f) && ms.includes(u.host) && has(f.stars, JI) && has(f.stars, HAO) && !has(f.stars, [...SAT6, 'hoa_ky']), 'EXCLUDED'];
        r.excluded_malefic = [(f, ms) => fem(f) && ms.includes(u.host) && has(f.stars, JI) && has(f.stars, SAT6), 'EXCLUDED'];
        r.ji_hoa_ky = [(f, ms) => fem(f) && ms.includes(u.host) && has(f.stars, JI) && f.stars.includes('hoa_ky') && !has(f.stars, [...SAT6, ...HAO]) && f.stemNotCanh, 'EXCLUDED'];
    }
    r.wrong_host = [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'];
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    positive: u.kind === 'SOLO_OPENING' ? 'The host is the only main star in Phúc Đức, with none of the six malefics, Hóa Kỵ, Đại Hao or Tiểu Hao there or opposite and no CO-1 supporting star (SCOPE-1 solo seat). On this branch the 化忌 leaf is held UNRESOLVED by the D-3 guard (L-10 inactive), so even the lifted result is UNRESOLVED; with L-10 active and the registered tables agreeing it would be APPLIES.'
        : 'Female chart, Thái Dương in Phúc Đức with a P2-JI member there and no tail operand there or opposite. On this branch the 化忌 leaf is held UNRESOLVED by the D-3 guard (L-10 inactive), so even the lifted result is UNRESOLVED; with L-10 active and the registered tables agreeing it would be APPLIES.',
    excluded_malefic: 'One of the six malefics of the end tail is in Phúc Đức: EXCLUDED.',
    hao_dai_hao: 'P2-HAO operand firing: Đại Hao (大耗) in Phúc Đức, no malefic or Hóa Kỵ there: EXCLUDED (matched member 大耗; HAO-B would also exclude).',
    hao_tieu_hao: 'P2-HAO operand firing: Tiểu Hao (小耗) in Phúc Đức, no malefic or Hóa Kỵ there: EXCLUDED under HAO-A (matched member 小耗); HAO-B (大耗 only) would not exclude: disclosed.',
    ji_hoa_ky: 'L-10 operand firing: Hóa Kỵ in Phúc Đức (birth stem not 庚, so the Kỵ carrier is undisputed) and no other tail operand there: EXCLUDED under the decided semantics. Without the D-3 hook the leaf stays UNRESOLVED (engineLiftedNoD3Hook).',
    opposite_only: 'A tail operand sits only in the opposite palace: the host gate does not fire, and HOST_PLUS_OPPOSITE is decisive. On this branch the 化忌 leaf is held UNRESOLVED by the D-3 guard (L-10 inactive), so even the lifted result is UNRESOLVED; with L-10 active and the registered tables agreeing it would be APPLIES_UNDER_CONVENTION (never served).',
    listed_cohost: 'The host shares Phúc Đức with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.',
    male: 'Male chart: the clause names 女人 (native_sex female): DOES_NOT_APPLY.',
    ji_zone_only: 'P2-JI member only elsewhere in 三方四正 (會 zone not ruled by KIAN): UNRESOLVED, withheld.',
    ji_wider_loc_ton: 'Only Lộc Tồn (P2-JI wider arm) in Phúc Đức: UNRESOLVED, disclosed.',
    no_ji: 'No P2-JI member or wider-arm star in Phúc Đức or its 三方四正: DOES_NOT_APPLY.',
    excluded_hao: 'P2-HAO operand firing on the female clause: a JI member is present but Đại Hao / Tiểu Hao is in Phúc Đức: EXCLUDED.',
    wrong_host: 'The host star is not in Phúc Đức: the unit does not apply.',
}[role] ?? role);
