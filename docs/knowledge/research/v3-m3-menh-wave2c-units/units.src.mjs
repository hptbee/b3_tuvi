// Authored P2 STAR_PLACEMENT units for menh:thai_duong, menh:thai_am and menh:tham_lang (M3 Mệnh wave 2c).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Format: the wave 1b format (../v3-m3-menh-wave1b-units/units.src.mjs), with these additions (SONNET_BUILD_SPEC.md §2):
//  - `_sw` on every brightness leaf: the grade words exactly as the clause writes them (e.g. ['入廟'], ['陷地'],
//    ['廟', '旺']). The letters in `grades` keep the evaluator grammar; the words drive the generated source-bound
//    D-1 alternative (SCH.BRIGHTNESS/SOURCE_BOUND_W2). A word that is not a J2 table grade (失陷, 反背, 正照, 反照) is
//    never a brightness leaf: it is an RU.READING_OPEN placeholder.
//  - `_dn` on a day_night_birth placeholder: 'DAY' or 'NIGHT'. No boundary is chosen; the hour-branch sets in
//    DAY_NIGHT_ALTERNATIVES are unruled alternatives evaluated per witness, never a condition.
//  - TRUE: an alternative replacement that is TRUE on either side (ATT-CONT / INDEPENDENT, as in wave 1a).
//  - Tứ Hóa operands (Hóa star ids as markers, and `tu_hoa` carrier leaves) are SCHOOL_RULE SCH.TU_HOA. The primary
//    result guards every one of them (TU_HOA_BINDING_UNRESOLVED, D-3 not adopted); each witness also records the
//    result under every complete D-3 profile and the L-10 cross-profile result (one profile per whole tree).
// Every tree node is built with an explicit origin wrapper (S, PC, PCw, SR, RU); the builder refuses a node without one.

export const NEUTRAL = { op: '__neutral' };
export const TRUE = { op: '__truth' };
const ann = (o, c, n, alt) => { if (n._o) throw new Error(`origin already set on ${n.op}`); return { ...n, _o: o, ...(c && c.length ? { _c: c } : {}), ...(alt ? { _alt: alt } : {}) }; };
const S = (n) => ann('SOURCE_STATED', null, n);
const PC = (c, n, alt) => ann('PROJECT_CONVENTION', c, n, alt);
const PCw = (n) => ann('PROJECT_CONVENTION', null, n);
const SR = (c, n, alt) => ann('SCHOOL_RULE', c, n, alt);
const RU = (c, n, alt) => ann('RESEARCH_UNRESOLVED', c, n, alt);

const BRANCH = { Tí: 1, Sửu: 2, Dần: 3, Mão: 4, Thìn: 5, Tị: 6, Ngọ: 7, Mùi: 8, Thân: 9, Dậu: 10, Tuất: 11, Hợi: 12 };
const HOA = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const and = (...items) => ({ op: 'and', items });
const or = (...items) => ({ op: 'or', items });
const not = (item) => ({ op: 'not', item });
const sp = (starId) => ({ op: 'star_present', target: 'menh', starId });
const tp = (starIds) => ({ op: 'tam_phuong_tu_chinh', target: 'menh', starIds });
const th = (starIds) => ({ op: 'tam_hop', target: 'menh', starIds });
const opp = (starIds) => ({ op: 'opposite', target: 'menh', starIds });
const unres = (operand) => ({ op: 'unresolved', operand });
const br = (...names) => ({ op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) });

// ---- leaves
const HOST = (star) => S(sp(star));
const BR = (...names) => S(br(...names));
const STEM = (...stems) => S({ op: 'birth_stem', stems });
const SEX = (sex) => S({ op: 'native_sex', sex });
// Brightness leaf of the host: letters for the evaluator grammar, `_sw` = the words as written in the clause.
const BRIGHT = (star, grades, words) => ({ ...SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star, grades }), _sw: words });
// Same leaf under M3W1B-ATT-SCOPE (wave 1b registry): a list after a grade-keyed clause inherits the grade.
const ATTS = (star, grades, words) => ({ ...SR(['SCH.BRIGHTNESS', 'M3W1B-ATT-SCOPE'], { op: 'brightness', target: 'menh', star, grades },
    [{ conv: 'M3W1B-ATT-SCOPE', id: 'GENERAL', rewrite: 'NEUTRALIZE (the text is said of every host Mệnh)', replace: NEUTRAL }]), _sw: words });
// Placeholders (operand `formation` is only the placeholder class; placeholderFor names what is open).
const RUN = (conv, what, alt) => ({ ...RU([conv], unres('formation'), alt), _pf: what });
const NEED = (predicate, what) => ({ ...S(unres('formation')), _need: predicate, _pf: what });
// day_night_birth: a source-stated condition with no predicate and no source boundary (AM-DAY-NIGHT not adopted).
const DN = (kind, what) => ({ ...NEED('day_night_birth', what), _dn: kind });
// Tứ Hóa: a marker leaf (Hóa id as a star operand) or a carrier leaf (the host carries a slot).
const hostLeaf = (s) => (HOA.has(s) ? SR(['SCH.TU_HOA'], sp(s)) : S(sp(s)));
const zoneLeaf = (ids, z = tp) => (ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], z(ids)) : S(z(ids)));
const sameLeaf = (ids) => (ids.length === 1 ? hostLeaf(ids[0]) : ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], { op: 'same_palace', target: 'menh', starIds: ids }) : S({ op: 'same_palace', target: 'menh', starIds: ids }));
const TH = (star, hoa) => SR(['SCH.TU_HOA'], { op: 'tu_hoa', target: 'menh', star, hoa });
const chunk = (xs) => { if (xs.length <= 8) return S(or(...xs)); const g = []; for (let i = 0; i < xs.length; i += 8) g.push(xs.length - i === 1 ? xs[i] : S(or(...xs.slice(i, i + 8)))); return S(or(...g)); };
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

// ---- wave 1b convention shapes (copied; same ids and alternatives)
const singleArm = (list, z = tp) => PC(['DSP-11'], and(S(or(...list.map((s) => zoneLeaf([s], z)))), PCw(unres('formation'))), [
    { conv: 'DSP-11', id: 'RULED_ZONE_COUNTS', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: S(or(...list.map((s) => zoneLeaf([s], z)))) },
    { conv: 'DSP-11', id: 'RULED_ZONE_EXCLUDES', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: NEUTRAL },
]);
const meetCond = (list) => PC(['DSP-64'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
    { conv: 'DSP-64', id: 'ZONE_TAM_HOP', rewrite: 'ZONE_TO_TAM_HOP', replace: S(or(...list.map(hostLeaf), singleArm(list, th))) },
]);
const quorum = (list, zoneStated = false, opts = {}) => {
    const z = zoneStated ? th : tp;
    const body = (zz) => or(chunk(pairs(list).map((p) => zoneLeaf(p, zz))), singleArm(list, zz));
    let alts = [
        { conv: 'DSP-59', id: 'ALL_MEMBERS', rewrite: 'QUORUM_ALL_MEMBERS', replace: zoneLeaf(list, z) },
        { conv: 'DSP-59', id: 'HOST_ANY', rewrite: 'QUORUM_HOST_ANY', replace: S(or(...list.map(hostLeaf))) },
    ];
    if (!zoneStated) alts.push(
        { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(or(chunk(pairs(list).map(sameLeaf)), singleArm(list, (ids) => (ids.length === 1 ? sp(ids[0]) : { op: 'same_palace', target: 'menh', starIds: ids })))) },
        { conv: 'DSP-64', id: 'ZONE_TAM_HOP', rewrite: 'ZONE_TO_TAM_HOP', replace: S(body(th)) },
    );
    if (opts.exclusion) alts.push({ conv: 'EX-2', id: 'ANY_SINGLE', rewrite: 'EX-2 shape (host presence; zone-only UNRESOLVED)', replace: S(or(...list.map(hostLeaf), singleArm(list))) });
    const un = opts.unreachable || {};
    const inadm = alts.filter((a) => un[a.id]).map((a) => `${a.conv}/${a.id} on [${list.join(', ')}]: ${un[a.id]} (A3, not generated)`);
    alts = alts.filter((a) => !un[a.id]);
    const conv = [...(zoneStated ? ['DSP-59'] : ['DSP-59', 'DSP-64']), ...(opts.exclusion && !un.ANY_SINGLE ? ['EX-2'] : [])];
    return { ...PC(conv, body(z), alts), ...(inadm.length ? { _inadm: inadm } : {}) };
};
const SCOPE1 = (host) => PC(['SCOPE-1'], or(S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }), PCw(unres('formation'))), [
    { conv: 'SCOPE-1', id: 'REPLACE', rewrite: 'NOT_COMPUTABLE_YET (written out: solo gate)', replace: S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }) },
    { conv: 'SCOPE-1', id: 'ADD', rewrite: 'SOLO_GATE_REMOVE', replace: NEUTRAL },
]);
const ADD_LIST = (list) => PC(['B3-ADJ-v1-016'], or(...list.map(hostLeaf)), [
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(...list.map(hostLeaf))), S(and(S(or(...list.map((s) => zoneLeaf([s], opp)))), PCw(unres('formation')))))) },
]);
const ANY_OF = (...stars) => PC(['DSP-12'], or(...stars.map(HOST)));
const SEXARM = (sex, trigger) => PC(['DSP-58'], and(SEX(sex), trigger), [{ conv: 'DSP-58', id: 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE', replace: trigger }]);
const EX4 = (...arms) => PC(['EX-4'], or(...arms), [{ conv: 'EX-4', id: 'NOT_EXCLUSION', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const EX1 = (...arms) => PC(['EX-1'], or(...arms), [{ conv: 'EX-1', id: 'NO_TAIL', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const ROWSEAT = (...names) => PC(['M3W1B-ROW-SEAT'], br(...names), [{ conv: 'M3W1B-ROW-SEAT', id: 'UNATTACHED', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);

// ---- wave 1a convention shapes (same ids; registry ../v3-m3-menh-wave1a-units/m3w1a-conventions.json)
// ATT-CONT: a continuing clause (更 / 若 / 次之 / a trailing remark / a second hemistich) carries the condition of the
// clause it continues. INDEPENDENT replaces the carried node by TRUE (widening on either side; not NEUTRALIZE).
const CARRY = (node) => PC(['ATT-CONT'], and(node), [{ conv: 'ATT-CONT', id: 'INDEPENDENT', rewrite: 'CARRIED_CONDITION_REMOVE', replace: TRUE }]);
const YEARP = (branches) => PC(['W1A-YEAR-PILLAR'], and(NEED('birth_year_branch', `寅申人 read as the year branch ${branches.join('/')} of the birth year (year pillar)`)),
    [{ conv: 'W1A-YEAR-PILLAR', id: 'STEMS_ONLY', rewrite: 'CARRIED_CONDITION_REMOVE (TRUE)', replace: TRUE }]);

// ---- wave 2c shapes (registry conventions.local.json)
// DSP-40 (SPECS, OPEN): a two-seat row whose seats carry grades of different polarity. Chosen form (SPECS): the
// favourable verdict holds at the favourably graded seat only. BOTH_SEATS is the recorded alternative; for J2:257 the
// B10D18 variant (QA layer grades 未 陷) gives a third seat set.
const DSP40 = (fav, all, extra = []) => PC(['DSP-40'], br(...fav), [
    { conv: 'DSP-40', id: 'BOTH_SEATS', rewrite: 'SEAT_UNION', replace: S(br(...all)) }, ...extra]);
// M3W2C-SEAT-SPLIT (D-8, unruled): an ADVERSE verdict on a two-seat row whose seats carry different grades. DSP-40
// rules only favourable verdicts. Chosen: the seats as written (both); alternatives one seat or the other.
const SEATSPLIT = (all, favSeat, unfavSeat) => PC(['M3W2C-SEAT-SPLIT'], br(...all), [
    { conv: 'M3W2C-SEAT-SPLIT', id: 'FAVOURABLY_GRADED_SEAT_ONLY', rewrite: 'SEAT_NARROW', replace: S(br(...favSeat)) },
    { conv: 'M3W2C-SEAT-SPLIT', id: 'UNFAVOURABLY_GRADED_SEAT_ONLY', rewrite: 'SEAT_NARROW', replace: S(br(...unfavSeat)) }]);
// M3W2C-SEAT-PAIR (D-8, unruled): a two-seat row whose seats carry two non-adverse grades of different strength
// (廟 / 和平). Both seats kept (as wave 1b thien_tuong:10); the stronger-graded seat only is the recorded alternative.
const SEATPAIR = (all, strong) => PC(['M3W2C-SEAT-PAIR'], br(...all), [
    { conv: 'M3W2C-SEAT-PAIR', id: 'STRONGER_GRADED_SEAT_ONLY', rewrite: 'SEAT_NARROW', replace: S(br(...strong)) }]);
// 四墓 is written in J2 (280, 282, 284, 288, 453, 458, 467) but never defined. The conventional reading (辰戌丑未) is
// recorded as a computed alternative, not chosen.
const FOURTOMB = () => RUN('RU.READING_OPEN', '四墓 (the four tomb palaces): not defined in J2; conventionally 辰戌丑未, not chosen', [
    { conv: 'RU.READING_OPEN', id: 'FOUR_TOMBS_THIN_TUAT_SUU_MUI', rewrite: 'PLACEHOLDER_TO_BRANCHES (unruled reading, recorded only)', replace: S(br('Thìn', 'Tuất', 'Sửu', 'Mùi')) }]);
// 化 + one of the host's own Tứ Hóa slots, read disjunctively (DSP-12): the host carries any listed slot.
// 化X readings (review L1): 化X written right after the host itself (陷地化…, 入廟化…, 再化…, 生人…化…) = the host carries the
// slot; 化X in a list of added stars (加/見…忌) or after another added operand (化忌目疾 after 加兇殺) = the Hóa marker in the
// host palace. The other reading is always a recorded RU.READING_OPEN alternative, so it can be decisive.
const HUA = (star, slots) => PC(['DSP-12'], or(...slots.map((h) => TH(star, h))), [
    { conv: 'RU.READING_OPEN', id: 'MARKER_IN_HOST', rewrite: 'CARRIER_TO_MARKER (化X read as the Hóa marker in the host palace, any carrier)', replace: S(or(...slots.map((h) => SR(['SCH.TU_HOA'], sp(h))))) }]);
// 化忌 as a marker in the host palace, with the host-carrier reading as a school alternative (both D-3).
const KY_HOST = (star) => SR(['SCH.TU_HOA'], sp('hoa_ky'), [{ conv: 'RU.READING_OPEN', id: 'HOST_CARRIER', rewrite: 'MARKER_TO_CARRIER (the host itself carries Hóa Kỵ)', replace: TH(star, 'hoa_ky') }]);
// A placeholder joined with a computable necessary condition: the condition can fail on the chart, never pass alone.
const NECESSARY = (nec, placeholder) => S(and(nec, placeholder));

// ======================================================================================================== EX catalogs
// M3W1B-EX-DOMAIN (wave 1b AI ruling, D-8), applied unchanged: an own-entry adverse clause becomes an EX-4 arm of a
// favourable table row (or an EX-1 arm of a favourable clause in the same verse block) only when (a) its verdict domains
// overlap the clause's and (b) its conditions can hold on the same chart (seat, stem, sex). `seats` lists every seat at
// which the arm can hold (geometry for co-host arms). Every other adverse clause is recorded in exclusionRule.notIncluded.
const TD_06B = () => BRIGHT('thai_duong', ['H'], ['陷地']);
const TD_07A = () => S(and(S(or(S(tp(['kinh_duong'])), S(tp(['da_la'])))), RUN('RU.READING_OPEN', '沖破: the zone of 沖 (opposite palace or the whole tam phương) and the quorum of 羊陀'), BRIGHT('thai_duong', ['H'], ['陷'])));
const TD_08B = () => S(and(BRIGHT('thai_duong', ['H'], ['陷地']), ADD_LIST(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky', 'dia_kiep'])));
const TD_04B = () => S(and(NEED('body_palace', '身: Thái Dương in the Thân palace'), RUN('RU.UNDEFINED_SET', '否則: the complement of 吉聚 (吉 undefined)')));
const TD_20CORE = () => S(and(BR('Sửu', 'Mùi'), HOST('thai_am')));
const noHua = (slots) => not(S(or(...slots.map((h) => SR(['SCH.TU_HOA'], th([h]))))));
const TD_NO_HUA = () => SR(['SCH.TU_HOA'], noHua(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']),
    [{ conv: 'RU.READING_OPEN', id: 'HUA_AUSPICIOUS_ONLY', rewrite: 'SET_NARROW (無化 = none of 祿權科; 忌 not counted)', replace: SR(['SCH.TU_HOA'], noHua(['hoa_loc', 'hoa_quyen', 'hoa_khoa'])) }]);
const TD_21CORE = () => S(and(RUN('RU.READING_OPEN', '失陷…居反背: 失陷 is not a J2 table grade word and 反背 is undefined (J2:169 writes 戌宮陷反背; J2:818 反背不明 / 反背暗晦)'),
    { ...meetCond(['hoa_ky']), _note: '化忌逢之' }));
const TA_03B = () => S(and(BRIGHT('thai_am', ['H'], ['陷地']), HUA('thai_am', ['hoa_khoa', 'hoa_quyen', 'hoa_loc'])));
const TA_04 = () => S(and(CARRY(TA_03B()), meetCond(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'])));
const TA_13CORE = () => S(and(BR('Dần'), HOST('thien_co'), quorum(['van_xuong', 'van_khuc'])));
const TA_14A = () => S(and(BRIGHT('thai_am', ['H'], ['陷地']), RUN('RU.UNDEFINED_SET', '惡星 (which bad stars)'), quorum(['da_la', 'hoa_tinh'])));
const TA_16 = () => S(and(BRIGHT('thai_am', ['H'], ['陷']), NEED('body_palace', '命和身: Thái Âm in Mệnh and in the Thân palace (Thân cư Mệnh)'), RUN('RU.UNDEFINED_SET', '三方惡殺 (which bad sát stars)')));
const TL_03 = () => S(and(BRIGHT('tham_lang', ['H'], ['陷地']), PC(['B3-ADJ-v1-016'], or(HOST('kinh_duong'), HOST('da_la'), KY_HOST('tham_lang')), [
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(HOST('kinh_duong'), HOST('da_la'), SR(['SCH.TU_HOA'], sp('hoa_ky')))), S(and(S(or(S(opp(['kinh_duong'])), S(opp(['da_la'])), SR(['SCH.TU_HOA'], opp(['hoa_ky'])))), PCw(unres('formation')))))) }])));
const TL_05B = () => BRIGHT('tham_lang', ['H'], ['陷地']);
const TL_14A = () => S(and({ ...meetCond(['kinh_duong']), _note: '擎羊逢' }, S(and(S(tp(['da_la'])), RUN('RU.UNDEFINED_SET', '陀殺交加: 殺 (which sát stars strike with Đà La)')))));
const TL_14B = () => S(and(ANY_OF('vu_khuc', 'pha_quan', 'liem_trinh'), RUN('RU.READING_OPEN', '同殺劫: 殺 undefined; 劫 as Địa Kiếp or as 劫殺; quorum open')));
const TL_17 = () => BRIGHT('tham_lang', ['H'], ['陷地']);

const CATALOG = {
    TD_TABLE: { kind: 'EX-4', arms: [
        { ref: 'thai_duong:04b', line: 164, domains: ['STATUS'], tree: TD_04B },
        { ref: 'thai_duong:05a', line: 164, domains: ['FORTUNE', 'STATUS'], seats: ['Hợi'] },
        { ref: 'thai_duong:05b', line: 164, domains: ['LONGEVITY', 'WEALTH'], seats: ['Hợi'] },
        { ref: 'thai_duong:06b', line: 164, domains: ['STATUS', 'OFFICE', 'FORTUNE', 'CHARACTER'], tree: TD_06B },
        { ref: 'thai_duong:07a', line: 164, domains: ['FORTUNE', 'WEALTH'], tree: TD_07A },
        { ref: 'thai_duong:07c', line: 164, domains: ['HEALTH'] },
        { ref: 'thai_duong:07d', line: 164, domains: ['HEALTH'] },
        { ref: 'thai_duong:08b', line: 164, domains: ['WEALTH', 'STATUS', 'HEALTH'], sex: 'female', tree: TD_08B },
        { ref: 'thai_duong:10', line: 165, domains: ['FORTUNE'], seats: ['Tí', 'Ngọ'], stems: ['Nhâm', 'Bính', 'Mậu'] },
        { ref: 'thai_duong:12', line: 166, domains: ['FORTUNE'], seats: ['Mão', 'Dậu'], stems: ['Giáp', 'Canh'] },
        { ref: 'thai_duong:15', line: 168, domains: ['KIN', 'WEALTH'], seats: ['Hợi'] },
        { ref: 'thai_duong:17', line: 169, domains: ['KIN'], seats: ['Tuất'] },
        { ref: 'thai_duong:20a', line: 173, domains: ['FORTUNE'], sex: 'male', seats: ['Sửu', 'Mùi'] },
        { ref: 'thai_duong:20b', line: 173, domains: ['FORTUNE'], sex: 'male', seats: ['Sửu', 'Mùi'] },
        { ref: 'thai_duong:20c', line: 173, domains: ['WEALTH'], sex: 'male', seats: ['Sửu', 'Mùi'], tree: () => S(and(TD_20CORE(), RUN('RU.UNDEFINED_SET', '殺 (殺湊: which sát stars gather)')))},
        { ref: 'thai_duong:21a', line: 174, domains: ['FORTUNE', 'WEALTH'], sex: 'male', tree: TD_21CORE },
        { ref: 'thai_duong:21b', line: 174, domains: ['FORTUNE'], sex: 'male' },
        { ref: 'thai_duong:23b', line: 177, domains: ['FORTUNE', 'CHARACTER', 'WEALTH'], sex: 'female', tree: () => S(and(BRIGHT('thai_duong', ['H'], ['陷地']), RUN('RU.UNDEFINED_SET', '惡殺 (which bad sát stars)'))) },
        { ref: 'thai_duong:24', line: 178, domains: ['CHARACTER', 'WEALTH', 'LONGEVITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], sex: 'female', tree: () => RUN('RU.READING_OPEN', '反照 (reverse shining): undefined') },
    ] },
    TD_MALE: { kind: 'EX-1', arms: [
        { ref: 'thai_duong:20a', line: 173, domains: ['FORTUNE'], sex: 'male', seats: ['Sửu', 'Mùi'], tree: () => S(and(TD_20CORE(), TD_NO_HUA())) },
        { ref: 'thai_duong:20b', line: 173, domains: ['FORTUNE'], sex: 'male', seats: ['Sửu', 'Mùi'], tree: () => S(and(TD_20CORE(), RUN('RU.UNDEFINED_SET', '吉星 (which auspicious stars)'))) },
        { ref: 'thai_duong:20c', line: 173, domains: ['WEALTH'], sex: 'male', seats: ['Sửu', 'Mùi'], tree: () => S(and(TD_20CORE(), RUN('RU.UNDEFINED_SET', '殺 (殺湊: which sát stars gather)'))) },
        { ref: 'thai_duong:21a', line: 174, domains: ['FORTUNE', 'WEALTH'], sex: 'male', tree: TD_21CORE },
        { ref: 'thai_duong:21b', line: 174, domains: ['FORTUNE'], sex: 'male', subsumedBy: 'thai_duong:21a', tree: TD_21CORE },
    ] },
    TD_FEMALE: { kind: 'EX-1', arms: [
        { ref: 'thai_duong:23b', line: 177, domains: ['FORTUNE', 'CHARACTER', 'WEALTH'], sex: 'female', tree: () => S(and(BRIGHT('thai_duong', ['H'], ['陷地']), RUN('RU.UNDEFINED_SET', '惡殺 (which bad sát stars)'))) },
        { ref: 'thai_duong:24', line: 178, domains: ['CHARACTER', 'WEALTH', 'LONGEVITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], sex: 'female', tree: () => RUN('RU.READING_OPEN', '反照 (reverse shining): undefined') },
    ] },
    TA_TABLE: { kind: 'EX-4', arms: [
        { ref: 'thai_am:03a', line: 254, domains: ['KIN'] },
        { ref: 'thai_am:03b', line: 254, domains: ['FORTUNE'], tree: TA_03B },
        { ref: 'thai_am:04', line: 254, domains: ['MORALITY', 'STATUS', 'LONGEVITY'], tree: TA_04 },
        { ref: 'thai_am:06b', line: 254, domains: ['MARRIAGE', 'CHILDREN', 'STATUS', 'MORALITY'], sex: 'female', tree: () => BRIGHT('thai_am', ['H'], ['陷地']) },
        { ref: 'thai_am:08', line: 256, domains: ['KIN', 'FORTUNE'], seats: ['Mão', 'Thìn', 'Tị'], stems: ['Ất', 'Nhâm', 'Mậu'] },
        { ref: 'thai_am:13a', line: 262, domains: ['STATUS', 'WEALTH', 'MORALITY'], sex: 'male', seats: ['Dần'], tree: TA_13CORE },
        { ref: 'thai_am:13b', line: 262, domains: ['WEALTH'], sex: 'male', seats: ['Dần'], subsumedBy: 'thai_am:13a', tree: () => S(and(TA_13CORE(), RUN('RU.UNDEFINED_SET', '加殺沖殺 (殺 undefined; 沖 zone open)'))) },
        { ref: 'thai_am:14a', line: 263, domains: ['WEALTH', 'FORTUNE'], sex: 'male', tree: TA_14A },
        { ref: 'thai_am:16', line: 266, domains: ['MARRIAGE', 'LONGEVITY', 'HEALTH'], sex: 'female', tree: TA_16 },
    ] },
    TA_MALE: { kind: 'EX-1', arms: [
        { ref: 'thai_am:13a', line: 262, domains: ['STATUS', 'WEALTH', 'MORALITY'], sex: 'male', seats: ['Dần'], tree: TA_13CORE },
        { ref: 'thai_am:13b', line: 262, domains: ['WEALTH'], sex: 'male', seats: ['Dần'], subsumedBy: 'thai_am:13a', tree: () => S(and(TA_13CORE(), RUN('RU.UNDEFINED_SET', '加殺沖殺 (殺 undefined; 沖 zone open)'))) },
        { ref: 'thai_am:14a', line: 263, domains: ['WEALTH', 'FORTUNE'], sex: 'male', tree: TA_14A },
    ] },
    TA_FEMALE: { kind: 'EX-1', arms: [{ ref: 'thai_am:16', line: 266, domains: ['MARRIAGE', 'LONGEVITY', 'HEALTH'], sex: 'female', tree: TA_16 }] },
    TL_TABLE: { kind: 'EX-4', arms: [
        { ref: 'tham_lang:02c', line: 272, domains: ['CHARACTER', 'MORALITY'] },
        { ref: 'tham_lang:03', line: 272, domains: ['KIN', 'WEALTH', 'HEALTH'], tree: TL_03 },
        { ref: 'tham_lang:04c', line: 272, domains: ['FORTUNE'], stems: ['Quý'] },
        { ref: 'tham_lang:05b', line: 272, domains: ['MARRIAGE', 'CHILDREN', 'MORALITY', 'STATUS'], sex: 'female', tree: TL_05B },
        { ref: 'tham_lang:05c', line: 272, domains: ['MORALITY', 'VOCATION'], sex: 'female' },
        { ref: 'tham_lang:07', line: 273, domains: ['FORTUNE'], seats: ['Tí', 'Ngọ'], stems: ['Bính', 'Mậu', 'Canh'], tree: () => S(and(BR('Tí', 'Ngọ'), STEM('Bính', 'Mậu', 'Canh'), YEARP(['Dần', 'Thân']))) },
        { ref: 'tham_lang:14a', line: 281, domains: ['WEALTH', 'FORTUNE'], sex: 'male', tree: TL_14A },
        { ref: 'tham_lang:14b', line: 281, domains: ['FORTUNE', 'VOCATION'], sex: 'male', seats: ['Sửu', 'Mùi', 'Tị', 'Hợi'], tree: TL_14B },
        { ref: 'tham_lang:17', line: 285, domains: ['MARRIAGE', 'CHILDREN', 'KIN'], sex: 'female', tree: TL_17 },
    ] },
    TL_MALE: { kind: 'EX-1', arms: [
        { ref: 'tham_lang:14a', line: 281, domains: ['WEALTH', 'FORTUNE'], sex: 'male', tree: TL_14A },
        { ref: 'tham_lang:14b', line: 281, domains: ['FORTUNE', 'VOCATION'], sex: 'male', seats: ['Sửu', 'Mùi', 'Tị', 'Hợi'], tree: TL_14B },
    ] },
    TL_FEMALE: { kind: 'EX-1', arms: [{ ref: 'tham_lang:17', line: 285, domains: ['MARRIAGE', 'CHILDREN', 'KIN'], sex: 'female', tree: TL_17 }] },
};
const BRANCH_NAMES = Object.fromEntries(Object.entries(BRANCH).map(([k, v]) => [v, k]));
function applyExclusionRule(u) {
    if (!u.ex) return u;
    const cat = CATALOG[u.ex];
    const items = u.condition.items;
    const seats = items.filter((i) => i.op === 'branch').flatMap((i) => i.branchIds.map((b) => BRANCH_NAMES[b]));
    const stems = items.filter((i) => i.op === 'birth_stem').flatMap((i) => i.stems);
    const sex = items.find((i) => i.op === 'native_sex')?.sex ?? null;
    const included = [], notIncluded = [], arms = [];
    for (const a of cat.arms) {
        const why = [];
        if (!a.domains.some((d) => u.domains.includes(d))) why.push(`domains ${a.domains.join('/')} do not overlap ${u.domains.join('/')}`);
        if (a.seats && seats.length && !a.seats.some((s) => seats.includes(s))) why.push(`seats ${a.seats.join('/')} cannot hold with ${seats.join('/')}`);
        if (a.stems && stems.length && !a.stems.some((s) => stems.includes(s))) why.push(`stems ${a.stems.join('/')} cannot hold with ${stems.join('/')}`);
        if (a.sex && sex && a.sex !== sex) why.push(`sex ${a.sex} cannot hold with ${sex}`);
        if (why.length) { notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: why.join('; ') }); continue; }
        if (a.subsumedBy && included.some((x) => x.ref === `M3:menh:${a.subsumedBy}`)) { notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: `subsumed by the included arm M3:menh:${a.subsumedBy} (its trigger is that arm's trigger plus a further conjunct; absorption leaves the union unchanged)` }); continue; }
        if (!a.tree) throw new Error(`${u.id}: arm ${a.ref} selected but has no encodable trigger`);
        included.push({ ref: `M3:menh:${a.ref}`, line: a.line, domains: a.domains });
        arms.push(a.sex && !sex ? SEXARM(a.sex, a.tree()) : a.tree());
    }
    const exclusion = arms.length ? (cat.kind === 'EX-4' ? EX4(...arms) : EX1(...arms)) : null;
    return { ...u, exclusion, exclusionRule: { convention: 'M3W1B-EX-DOMAIN', kind: cat.kind, catalog: u.ex, included, notIncluded } };
}

// The source-bound D-1 alternative reads the w2-iztro-juan2 v1 profile (backend/src/data/brightness-profiles), never
// the runtime table and never a letter crosswalk (OD-D1-D6 R12-R17). Hosts whose leaves it projects:
export const SOURCE_BOUND_HOSTS = ['thai_duong', 'thai_am', 'tham_lang'];
// B10D18 (SOURCE_VARIANT, open): the QA layer of the same family grades Thái Âm 陷 at 卯辰巳午未 (J2 table: 午 陷, 未 利益).
export const QA_VARIANTS = { thai_am: { disposition: 'B10D18', path: 'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt', text: '以卯辰巳午未為陷地', word: '陷', seats: ['Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'] } };
// Unruled day/night boundaries (AM-DAY-NIGHT is PROPOSED_NOT_ADOPTED; no source in this packet defines one). Each is
// evaluated per witness from the cast input; none is chosen. DN-E needs the birthplace and is not computable.
export const DAY_NIGHT_ALTERNATIVES = [
    { id: 'DN-A_MAO_THAN', day: ['Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân'], note: 'six hour branches 05-17h' },
    { id: 'DN-B_DAN_MUI', day: ['Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'], note: 'six hour branches 03-15h' },
    { id: 'DN-C_THIN_DAU', day: ['Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu'], note: 'six hour branches 07-19h' },
    { id: 'DN-D_CLOCK_06_18', clock: [6, 18], note: 'clock hours [06:00, 18:00) of the entered time' },
    { id: 'DN-E_SUNRISE_SUNSET', notComputable: 'needs the birthplace and date-specific sunrise/sunset' },
];

const SEAT_LABEL_NOTE = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the row labels the seat; it is not a brightness leaf. Under D-1 the label may be read as a condition (SCH.BRIGHTNESS/GRADE_AS_CONDITION, not computable).';
const TD_DN_NOTE = 'DN-GRADE (J2:164 夜生陷日生廟旺): under the birth-time reading the Sun\'s grade follows day or night birth, not the seat; that reading of this leaf needs day_night_birth and is NOT_COMPUTABLE_YET.';
const TABLE_DISPUTES = ['DSP-29'];

const RAW_UNITS = [
    // ===================================================== Thái Dương (太陽), J2:164-178
    {
        id: 'thai_duong:02a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-02', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '太陽入廟形貌堂堂，雄壯面方圓滿',
        gloss: 'In a temple seat: a dignified bearing, sturdy, a square full face.', glossVi: 'Nhập miếu: tướng mạo đường đường, hùng tráng, mặt vuông đầy đặn.',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (physique; the source writes no cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(HOST('thai_duong'), SCOPE1('thai_duong'), BRIGHT('thai_duong', ['M'], ['入廟']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notComputableExtra: [`SCH.BRIGHTNESS/DN_GRADE (${TD_DN_NOTE})`],
        notes: 'Grade-keyed (入廟). J2\'s own table grades Thái Dương 廟 only at Mão (J2:166).',
    },
    {
        id: 'thai_duong:02b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-02', split: 'b', layer: 'PROSE', kind: 'BIRTH_TIME_GRADE',
        clause: '夜生陷',
        gloss: 'Born at night: fallen.', glossVi: 'Sinh ban đêm thì hãm.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a grade assignment, no verdict)', domains: ['SEAT_GRADE'],
        condition: S(and(HOST('thai_duong'), DN('NIGHT', '夜生: born at night (J2 gives no boundary)'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 day_night_birth', 'OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: birth-time grade against the seat table)'],
        predicateQuestion: 'day_night_birth (J2:164 夜生 / 日生): which births are "night" and which "day"? J2 writes no boundary; J2:818 只以人之本生時 confirms that birth time is meant in the Phụ Mẫu section but gives none either. Unruled alternatives (recorded, never chosen; evaluated per witness): DN-A hour branches 卯-申 day; DN-B 寅-未 day; DN-C 辰-酉 day; DN-D clock 06:00-18:00; DN-E local sunrise to sunset (needs the birthplace). Every set agrees on the hour branches 巳 午 未 (day) and 亥 子 丑 (night); 寅 卯 申 酉 (and 辰, 戌 under DN-C/B) are boundary-sensitive. A second reading, SEAT_HALF (夜生 / 日生 as the Sun at a night-half or day-half seat, compare the QA layer 戌亥子為失輝), is RU.READING_OPEN and needs a seat set that no source defines.',
        notes: 'A grade-assignment clause (SEAT_GRADE), not a placement verdict. Its words differ from the seat table (J2:165-170; words are distinct under OD-D1-D6 R15) for a day birth (廟旺) at Tí, Sửu, Tuất, Hợi (陷), Mùi, Thân (得地) or Dậu (和平), and for a night birth (陷) at Dần, Mão, Thìn, Tị, Ngọ (廟/旺), Mùi, Thân (得地) or Dậu (和平): dispute M3W2C-DN-GRADE (SOURCE_FACT: both written; OWNER_DECISION_REQUIRED: whether birth time overrides, combines with, or is independent of the seat grade). Never chosen.',
    },
    {
        id: 'thai_duong:02c', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-02', split: 'c', layer: 'PROSE', kind: 'BIRTH_TIME_GRADE',
        clause: '日生廟旺',
        gloss: 'Born by day: in a temple or strong grade.', glossVi: 'Sinh ban ngày thì miếu vượng.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a grade assignment, no verdict)', domains: ['SEAT_GRADE'],
        condition: S(and(HOST('thai_duong'), DN('DAY', '日生: born by day (J2 gives no boundary)'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 day_night_birth', 'OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: birth-time grade against the seat table)'],
        predicateQuestion: 'day_night_birth: see thai_duong:02b (same question and alternatives).',
        notes: 'See thai_duong:02b. 廟旺 here is the grade the clause assigns, not a condition.',
    },
    {
        id: 'thai_duong:02d', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-02', split: 'd', layer: 'PROSE', kind: 'TAIL',
        clause: '心慈面紫色，好濟施',
        gloss: 'A kind heart, a ruddy face, fond of charity.', glossVi: 'Lòng nhân từ, mặt sắc tía, thích cứu giúp bố thí.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (心慈, 好濟施)', domains: ['CHARACTER'],
        condition: S(and(HOST('thai_duong'), SCOPE1('thai_duong'), CARRY(DN('DAY', '日生 (carried): born by day (J2 gives no boundary)')))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['D-8 (ATT-CONT)', 'D-8a', 'H-P2-1 day_night_birth', 'OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: birth-time grade against the seat table)'],
        notes: 'Trailing remark after 日生廟旺: ATT-CONT carries the day-birth condition (INDEPENDENT: every Thái Dương Mệnh). A third reading carries the grade 廟旺 instead of the birth time; it is recorded here, not computed.',
    },
    {
        id: 'thai_duong:03', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-03', layer: 'PROSE', kind: 'MEETING',
        clause: '若會左右昌曲魁鉞太陰祿存守照官祿，財官昭著，極品之論，文武皆宜之',
        gloss: 'If it meets Tả Phù, Hữu Bật, Xương, Khúc, Khôi, Việt, Thái Âm or Lộc Tồn guarding or shining on the Quan Lộc palace: wealth and office shine, the highest rank; fit for letters and arms.',
        glossVi: 'Nếu hội Tả Hữu, Xương Khúc, Khôi Việt, Thái Âm, Lộc Tồn thủ chiếu cung Quan Lộc: tài quan rạng rỡ, luận cực phẩm, văn võ đều hợp.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官昭著, 極品)', domains: ['STATUS', 'WEALTH', 'OFFICE'],
        condition: S(and(HOST('thai_duong'), quorum(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thai_am', 'loc_ton']),
            RUN('RU.READING_OPEN', '守照官祿: the met stars guard (守) or shine on (照) the Quan Lộc palace; zone relative to Quan Lộc unruled (ZHAO-ZONE is defined for J2:604 only)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-59', 'DSP-64', 'RU.READING_OPEN (守照官祿)'],
        inadmissible: ['SCOPE-1 node: the clause has stated operands beyond the host (not a host-only opening); none encoded.'],
        notes: 'OTHER_PALACE clause component: 守照官祿 names the Quan Lộc palace (in Mệnh\'s tam phương tứ chính). 會 + list: DSP-59 quorum in tam phương tứ chính (a necessary condition under every reading, because the met stars sit in Thái Dương\'s zone). Geometry: Thái Âm is in the Sun\'s zone only when the Sun is at Sửu, Mùi, Thìn, Tuất, Mão, Dậu, Tị or Hợi.',
    },
    {
        id: 'thai_duong:04a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-04', split: 'a', layer: 'PROSE', kind: 'BODY_PALACE',
        clause: '身逢吉聚貴人門下客',
        gloss: 'In the Thân palace with auspicious stars gathered: a retainer at a noble\'s gate.', glossVi: 'Thân gặp cát tinh tụ: làm khách dưới cửa quý nhân.',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (relative to the 否則 alternative that follows)', domains: ['STATUS'],
        condition: S(and(HOST('thai_duong'), NEED('body_palace', '身: Thái Dương in the Thân palace'), RUN('RU.UNDEFINED_SET', '吉聚 (which auspicious stars gather)'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'RU.UNDEFINED_SET (吉聚)'],
        notes: 'OTHER_PALACE (body palace). The QA layer writes 若身居之，逢吉聚 (the Sun residing in the Thân palace). It reaches this Mệnh cell only when Thân cư Mệnh; the alternative "not a Mệnh clause at all" is recorded. 吉 is undefined.',
    },
    {
        id: 'thai_duong:04b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-04', split: 'b', layer: 'PROSE', kind: 'BODY_PALACE',
        clause: '否則公卿走卒',
        gloss: 'Otherwise a footman of lords.', glossVi: 'Nếu không thì là người chạy việc cho công khanh.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (走卒)', domains: ['STATUS'],
        condition: S(and(HOST('thai_duong'), TD_04B())), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'RU.UNDEFINED_SET (否則 / 吉)'],
        notes: '否則 is the complement of 吉聚 under the same 身 condition. OTHER_PALACE (body palace).',
    },
    {
        id: 'thai_duong:04c', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-04', split: 'c', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六庚生人命坐卯宮，第一廟所',
        gloss: 'Canh births with Mệnh at Mão: the foremost temple seat.', glossVi: 'Người sinh năm Canh, Mệnh tọa cung Mão: là chỗ miếu bậc nhất.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (第一廟所)', domains: ['FORTUNE', 'SEAT_GRADE'],
        condition: S(and(HOST('thai_duong'), BR('Mão'), STEM('Canh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: 第一廟所 is a seat-grade claim)'],
        notes: '第一廟所 is a grade claim about the seat, so it lies inside M3W2C-DN-GRADE: under BIRTH_TIME_GOVERNS a Canh night birth at Mão would be 陷 (review M2). Agrees with the J2:166 seat label (卯宮廟). Thiên Lương always co-hosts at Mão (a stem-seat clause; SCOPE-1 does not apply). Live peer (Rule E): J2:166 甲庚生人困 at Mão/Dậu names Canh too (opposite polarity, FORTUNE). Structural fact: Canh births give Thái Dương Hóa Lộc in every registered profile (not stated; not a condition).',
    },
    {
        id: 'thai_duong:04d', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-04', split: 'd', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六壬次之',
        gloss: 'Nhâm births (at Mão) come next.', glossVi: 'Người sinh năm Nhâm (Mệnh ở Mão) đứng thứ nhì.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (次之, after 第一廟所)', domains: ['FORTUNE', 'SEAT_GRADE'],
        condition: S(and(HOST('thai_duong'), CARRY(BR('Mão')), STEM('Nhâm'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (ATT-CONT)', 'OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE: 次之 ranks a seat-grade claim)'],
        notes: '次之 continues 命坐卯宮 (ATT-CONT) and ranks the 第一廟所 seat-grade claim, so it lies inside M3W2C-DN-GRADE. Agrees with Thiên Lương J2:335 (卯 與太陽同度, 壬 財官格).',
    },
    {
        id: 'thai_duong:05a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-05', split: 'a', layer: 'PROSE', kind: 'YEAR_BRANCH',
        clause: '命在亥，申生人下局',
        gloss: 'Mệnh at Hợi, born in a Thân year: a low pattern.', glossVi: 'Mệnh ở Hợi, người sinh năm Thân: hạ cục.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (下局)', domains: ['FORTUNE', 'STATUS'],
        condition: S(and(HOST('thai_duong'), BR('Hợi'), NEED('birth_year_branch', '申生人: born in a Thân (申) year'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 birth_year_branch'],
        predicateQuestion: 'birth_year_branch: 申生人 read as the year branch (the chart lunar year branch is known; there is no evaluator op). The reading "born in the 申 hour" is recorded as an open alternative, not computed.',
        notes: 'The year branch is a chart fact (yearBranch) but no evaluator leaf reads it.',
    },
    {
        id: 'thai_duong:05b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-05', split: 'b', layer: 'PROSE', kind: 'YEAR_BRANCH',
        clause: '否則夭壽貧窮，雖發不耐久',
        gloss: 'Otherwise a short life and poverty (traditional image); even if it rises, it does not last.', glossVi: 'Nếu không thì yểu thọ, nghèo khó; dù phát cũng không bền.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (夭壽貧窮, 不耐久)', domains: ['LONGEVITY', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), BR('Hợi'), NEED('birth_year_branch', '否則: Mệnh at Hợi in a year other than 申 (complement reading)'),
            RUN('RU.READING_OPEN', '否則: complement of 申生人, or "or else" after 下局'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 birth_year_branch', 'RU.READING_OPEN (否則)'],
        notes: 'Rule G: a traditional longevity image, never a prediction. OD-INTERP-02: kept whole.',
    },
    {
        id: 'thai_duong:06a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-06', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '廟旺終身富貴',
        gloss: 'In a temple or strong seat: rich and noble for life.', glossVi: 'Miếu vượng thì suốt đời phú quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (終身富貴)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('thai_duong'), SCOPE1('thai_duong'), BRIGHT('thai_duong', ['M', 'V'], ['廟', '旺']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notComputableExtra: [`SCH.BRIGHTNESS/DN_GRADE (${TD_DN_NOTE})`],
        notes: '廟旺 read as either word (DSP-12 practice for pair words). The adverse sentence that follows (陷地…) has a disjoint grade, so it is not an EX-1 arm here.',
    },
    {
        id: 'thai_duong:06b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-06', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '陷地雖化權祿也兇，官祿亦不顯，先勤終懶，成敗不一',
        gloss: 'At a fallen seat, even transformed into Quyền or Lộc it is inauspicious; office not prominent, diligent first and idle at the end, success and failure alternate.',
        glossVi: 'Ở hãm địa, dù hóa Quyền hóa Lộc cũng hung; quan lộc không hiển, trước siêng sau lười, thành bại không đều.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (也兇, 不顯, 成敗不一)', domains: ['STATUS', 'OFFICE', 'FORTUNE', 'CHARACTER'],
        condition: S(and(HOST('thai_duong'), SCOPE1('thai_duong'), { ...BRIGHT('thai_duong', ['H'], ['陷地']),
            _alt: [{ conv: 'RU.READING_OPEN', id: 'CONCESSIVE_AS_CONDITION', rewrite: 'ADD_CONJUNCT (雖化權祿 read as a condition)', replace: S(and(BRIGHT('thai_duong', ['H'], ['陷地']), HUA('thai_duong', ['hoa_quyen', 'hoa_loc']))) }] })), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notComputableExtra: [`SCH.BRIGHTNESS/DN_GRADE (${TD_DN_NOTE})`],
        notes: '雖 is concessive (precedent cu_mon:06 雖入廟): the verdict holds at a fallen seat with or without 化權祿, so the Hóa is not a condition and D-3 does not bind the primary tree. The reading that makes 化權祿 a condition is a recorded, computed alternative (D-3-sensitive on Tân charts: T1 gives Tân Quyền to Thiên Lương).',
    },
    {
        id: 'thai_duong:06c', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-06', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '出外離祖可吉',
        gloss: 'Leaving home and ancestors can be fortunate.', glossVi: 'Ra ngoài, rời tổ thì có thể cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (可吉)', domains: ['TRAVEL', 'FORTUNE'],
        condition: S(and(HOST('thai_duong'), CARRY(TD_06B()))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8 (ATT-CONT)'],
        notes: 'Trailing remark of the 陷地 sentence (ATT-CONT).',
    },
    {
        id: 'thai_duong:07a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-07', split: 'a', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '與羊陀沖破又陷下局，橫發橫破不耐久',
        gloss: 'Clashed and broken by Kình or Đà and also fallen: a low pattern; sudden rise and sudden ruin, not lasting.', glossVi: 'Bị Kình Đà xung phá lại hãm: hạ cục; hoạnh phát hoạnh phá, không bền.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (下局, 橫破)', domains: ['FORTUNE', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), TD_07A())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (沖破)'],
        notes: '沖破 names no zone; a Kình or Đà in tam phương tứ chính is necessary under every reading (host, opposite or zone), so its absence gives DOES_NOT_APPLY; otherwise the 沖 placeholder is open. 又陷: the host brightness leaf.',
    },
    {
        id: 'thai_duong:07b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-07', split: 'b', layer: 'PROSE', kind: 'TAIL',
        clause: '若經商巧藝，辛苦勞力而禍輕延生矣',
        gloss: 'If a merchant or craftsman: toil, but lighter misfortune and a longer life.', glossVi: 'Nếu buôn bán hay làm nghề khéo: vất vả lao lực nhưng họa nhẹ, sống lâu hơn.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (辛苦勞力, 禍輕延生)', domains: ['VOCATION', 'LONGEVITY'],
        condition: S(and(HOST('thai_duong'), CARRY(TD_07A()))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'D-8 (ATT-CONT)', 'RU.READING_OPEN (沖破)'],
        notes: 'Vocational statement (wave 1a/1b practice): 經商巧藝 scopes the statement and is never a condition node.',
    },
    {
        id: 'thai_duong:07c', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-07', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '加兇殺帶疾',
        gloss: 'With malefic sát stars added: ailing (traditional image).', glossVi: 'Thêm hung sát thì mang tật (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (帶疾)', domains: ['HEALTH'], healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(HOST('thai_duong'), CARRY(TD_07A()), RUN('RU.UNDEFINED_SET', '兇殺 (which malefic sát stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'D-8 (ATT-CONT)', 'RU.UNDEFINED_SET (兇殺)'],
        notes: 'Rule G: never a medical prediction.',
    },
    {
        id: 'thai_duong:07d', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-07', split: 'd', layer: 'PROSE', kind: 'TU_HOA',
        clause: '化忌目疾',
        gloss: 'With Hóa Kỵ: eye ailments (traditional image).', glossVi: 'Hóa Kỵ thì tật ở mắt (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (目疾)', domains: ['HEALTH'], healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(HOST('thai_duong'), CARRY(TD_07A()), KY_HOST('thai_duong'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)'],
        notes: 'Parallel to 加兇殺: 化忌 read as the Hóa Kỵ marker in the host palace (bare 加); the host-carrier reading (Thái Dương itself 化忌: Giáp in every profile) is the SCH.TU_HOA alternative. Rule G.',
    },
    {
        id: 'thai_duong:08a', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-08', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '女命入廟旺夫益子',
        gloss: 'A woman\'s chart in a temple seat: prospers her husband and benefits her children.', glossVi: 'Nữ mệnh nhập miếu: vượng phu ích tử.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (旺夫益子)', domains: ['MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thai_duong'), SCOPE1('thai_duong'), BRIGHT('thai_duong', ['M'], ['入廟']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notComputableExtra: [`SCH.BRIGHTNESS/DN_GRADE (${TD_DN_NOTE})`],
        notes: '女命 in the prose is a source-stated sex gate.',
    },
    {
        id: 'thai_duong:08b', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-08', split: 'b', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '若陷地又見羊陀火鈴忌劫，貧賤殘疾',
        gloss: 'A woman\'s chart at a fallen seat, also seeing Kình, Đà, Hỏa, Linh, Hóa Kỵ or Địa Kiếp: poor, lowly, disabled (traditional image).',
        glossVi: 'Nữ mệnh nếu hãm địa lại thấy Kình Đà Hỏa Linh, Kỵ, Kiếp: bần tiện, tàn tật (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (貧賤殘疾)', domains: ['WEALTH', 'STATUS', 'HEALTH'], healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(SEX('female'), HOST('thai_duong'), TD_08B())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'B3-ADJ-v1-016'],
        notes: '見 + list: bare list, host presence (B3-ADJ-v1-016), read disjunctively. 忌 is the Hóa Kỵ marker (D-3), 劫 Địa Kiếp. OD-INTERP-02: kept whole; Rule G.',
    },
    {
        id: 'thai_duong:08c', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-08', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '亦為貞潔之婦',
        gloss: 'Yet still a chaste wife.', glossVi: 'Cũng vẫn là người vợ trinh khiết.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貞潔)', domains: ['MORALITY'],
        condition: S(and(SEX('female'), HOST('thai_duong'), CARRY(TD_08B()))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)'],
        notes: '亦 continues the 陷地 clause (ATT-CONT); a favourable remark inside an adverse sentence, kept as written (Rule E SHOWN_TOGETHER).',
    },
    {
        id: 'thai_duong:08d', host: 'thai_duong', line: 164, plan: 'M3B1-thai_duong-08', split: 'd', layer: 'PROSE', kind: 'TAIL',
        clause: '僧道亦清潔',
        gloss: 'In religious life also pure.', glossVi: 'Làm tăng đạo cũng thanh khiết.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (清潔)', domains: ['VOCATION', 'MORALITY'],
        condition: S(and(SEX('female'), HOST('thai_duong'), CARRY(TD_08B()))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)'],
        notes: 'Vocational statement (僧道 scopes it; never a condition).',
    },
    // ---- branch table J2:165-170
    {
        id: 'thai_duong:09', host: 'thai_duong', line: 165, plan: 'M3B1-thai_duong-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '子陷／午旺',
        clause: '子宮陷午宮旺，丁己生人財官格',
        gloss: 'Tí fallen / Ngọ strong: Đinh and Kỷ births form a wealth-and-office pattern.', glossVi: 'Tý hãm, Ngọ vượng: người sinh năm Đinh, Kỷ được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), DSP40(['Ngọ'], ['Tí', 'Ngọ']), STEM('Đinh', 'Kỷ'))), ex: 'TD_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-40'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} DSP-40 (chosen intersection): the favourable verdict at the favourably graded seat (Ngọ) only; BOTH_SEATS is recorded. Premise: 陷 is read as the unfavourable grade against 旺 for this seat choice only; no source glosses the grades (OD-D1-D6 R3). Tí and Ngọ are solo seats.`,
    },
    {
        id: 'thai_duong:10', host: 'thai_duong', line: 165, plan: 'M3B1-thai_duong-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '子陷／午旺', seatText: '子宮陷午宮旺',
        clause: '壬丙戊生人悔吝',
        gloss: 'Tí/Ngọ: Nhâm, Bính and Mậu births meet regret and trouble.', glossVi: 'Tý, Ngọ: người sinh năm Nhâm, Bính, Mậu gặp hối lận.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (悔吝)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_duong'), SEATSPLIT(['Tí', 'Ngọ'], ['Ngọ'], ['Tí']), STEM('Nhâm', 'Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (M3W2C-SEAT-SPLIT)'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} An adverse verdict on a two-grade row: DSP-40 rules favourable verdicts only, so the seat attachment is the unruled M3W2C-SEAT-SPLIT (both seats; either seat alone recorded).`,
    },
    {
        id: 'thai_duong:11', host: 'thai_duong', line: 166, plan: 'M3B1-thai_duong-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '卯廟／酉和平',
        clause: '卯宮廟酉宮和平，乙辛生人財官格',
        gloss: 'Mão temple / Dậu level: Ất and Tân births form a wealth-and-office pattern.', glossVi: 'Mão miếu, Dậu bình hòa: người sinh năm Ất, Tân được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), SEATPAIR(['Mão', 'Dậu'], ['Mão']), STEM('Ất', 'Tân'))), ex: 'TD_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (M3W2C-SEAT-PAIR)'], disputes: ['DSP-29', 'DSP-40'],
        inadmissible: ['SCOPE-1/REPLACE: Thiên Lương always co-hosts at Mão/Dậu (co-host unstated); a solo gate can never hold (A3), so no SCOPE-1 node.'],
        notes: `${SEAT_LABEL_NOTE} 和平 is not an adverse grade (no source glosses it; OD-D1-D6 R15), so DSP-40's premise is not established: both seats kept (M3W2C-SEAT-PAIR), Mão only recorded. Shown with Thiên Lương J2:335 (Ất, Tân agree).`,
    },
    {
        id: 'thai_duong:12', host: 'thai_duong', line: 166, plan: 'M3B1-thai_duong-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '卯廟／酉和平', seatText: '卯宮廟酉宮和平',
        clause: '甲庚生人困',
        gloss: 'Mão/Dậu: Giáp and Canh births meet hardship.', glossVi: 'Mão, Dậu: người sinh năm Giáp, Canh khốn.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (困)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_duong'), SEATPAIR(['Mão', 'Dậu'], ['Mão']), STEM('Giáp', 'Canh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (M3W2C-SEAT-PAIR)'], disputes: ['DSP-29', 'DSP-40'],
        inadmissible: ['SCOPE-1/REPLACE: Thiên Lương always co-hosts at Mão/Dậu; no SCOPE-1 node (A3).'],
        notes: `${SEAT_LABEL_NOTE} Live peer (Rule E, unruled): J2:164 六庚生人命坐卯宮，第一廟所 (thai_duong:04c) on Canh at Mão. Giáp/Canh are silent in Thiên Lương J2:335.`,
    },
    {
        id: 'thai_duong:13', host: 'thai_duong', line: 167, plan: 'M3B1-thai_duong-13', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '寅旺／申得地',
        clause: '寅宮旺申宮得地與巨門同度，丁己甲庚生人財官格',
        gloss: 'Dần strong / Thân fitting, with Cự Môn: Đinh, Kỷ, Giáp, Canh births form a wealth-and-office pattern.', glossVi: 'Dần vượng, Thân đắc địa, đồng độ Cự Môn: người sinh năm Đinh, Kỷ, Giáp, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), SEATPAIR(['Dần', 'Thân'], ['Dần']), HOST('cu_mon'), STEM('Đinh', 'Kỷ', 'Giáp', 'Canh'))), ex: 'TD_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'D-8 (M3W2C-SEAT-PAIR)'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} Two different grades (旺, 得地); the polarity of 得地 is unglossed (OD-D1-D6 R3), so the seat attachment is the unruled M3W2C-SEAT-PAIR: both seats kept (as wave 1b thien_tuong:10), Dần only recorded. Shown with Cự Môn J2:296 (wave 1b cu_mon:13; Canh agrees; DSP-22 pattern, unlisted).`,
    },
    {
        id: 'thai_duong:14', host: 'thai_duong', line: 168, plan: 'M3B1-thai_duong-14', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺',
        clause: '巳宮旺財官格',
        gloss: 'Tị, strong: a wealth-and-office pattern.', glossVi: 'Tị vượng: cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), BR('Tị'))), ex: 'TD_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} No stem list. Solo seat.`,
    },
    {
        id: 'thai_duong:15', host: 'thai_duong', line: 168, plan: 'M3B1-thai_duong-15', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷',
        clause: '亥宮陷逢殺孤寡貧窮',
        gloss: 'Hợi, fallen, meeting sát stars: solitary, widowed and poor.', glossVi: 'Hợi hãm, gặp sát tinh: cô quả bần cùng.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤寡貧窮)', domains: ['KIN', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), BR('Hợi'), RUN('RU.UNDEFINED_SET', '殺 (逢殺: which sát stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1 (seat label)', 'RU.UNDEFINED_SET (殺)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} 殺 is undefined (never filled from a roster). OD-INTERP-02: kept whole.`,
    },
    {
        id: 'thai_duong:16', host: 'thai_duong', line: 169, plan: 'M3B1-thai_duong-16', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺',
        clause: '辰宮旺財官格',
        gloss: 'Thìn, strong: a wealth-and-office pattern.', glossVi: 'Thìn vượng: cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), BR('Thìn'))), ex: 'TD_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} No stem list. Thái Âm always sits opposite (Tuất).`,
    },
    {
        id: 'thai_duong:17', host: 'thai_duong', line: 169, plan: 'M3B1-thai_duong-17', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷反背',
        clause: '戌宮陷反背孤寡',
        gloss: 'Tuất, fallen and turned away: solitary and widowed.', glossVi: 'Tuất hãm, phản bối: cô quả.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤寡)', domains: ['KIN'],
        condition: S(and(HOST('thai_duong'), BR('Tuất'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} 反背 sits in a table row after the seat and its grade (戌宮陷反背), so under the seat-label precedent it labels the seat and the seat is the condition. In the J2:174 verse (失陷太陽居反背) it is the predicate of a seatless condition with no seat to carry it, so there it stays an RU.READING_OPEN placeholder (thai_duong:21a). Its meaning is undefined (also J2:270, 818). OD-INTERP-02.`,
    },
    {
        id: 'thai_duong:18', host: 'thai_duong', line: 170, plan: 'M3B1-thai_duong-18', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '丑陷／未得地',
        clause: '丑宮陷未宮得地與太陰同度，加吉星財官格',
        gloss: 'Sửu fallen / Mùi fitting, with Thái Âm: with auspicious stars added, a wealth-and-office pattern.', glossVi: 'Sửu hãm, Mùi đắc địa, đồng độ Thái Âm: gia cát tinh thì cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_duong'), DSP40(['Mùi'], ['Sửu', 'Mùi']), HOST('thai_am'), RUN('RU.UNDEFINED_SET', '吉星 (which auspicious stars)'))), ex: 'TD_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-40', 'RU.UNDEFINED_SET (吉星)'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} DSP-40 chosen: Mùi only (Sửu 陷). Premise: 得地 is taken as the favourable side against 陷 for this seat choice only; its polarity is unglossed (OD-D1-D6 R3); BOTH_SEATS recorded. Pair line: the same configuration is Thái Âm in Mệnh (menh:thai_am, J2:255 Sửu / J2:257 Mùi rows; shown together, not duplicated).`,
    },
    // ---- 男命 verses J2:172-174 (heading J2:171)
    {
        id: 'thai_duong:19a', host: 'thai_duong', line: 172, plan: 'M3B1-thai_duong-19', split: 'a', layer: 'VERSE_MALE', kind: 'OPENING',
        clause: '命裏逢陽福壽濃',
        gloss: 'Meeting the Sun in Mệnh: rich fortune and long life.', glossVi: 'Trong Mệnh gặp Thái Dương: phúc thọ dồi dào.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福壽濃)', domains: ['FORTUNE', 'LONGEVITY'],
        condition: S(and(SEX('male'), HOST('thai_duong'), SCOPE1('thai_duong'))), ex: 'TD_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only opening (SCOPE-1). Counter-verses J2:173-174 of the block are its EX-1 arms where domains overlap (M3W1B-EX-DOMAIN). Rule G.',
    },
    {
        id: 'thai_duong:19b', host: 'thai_duong', line: 172, plan: 'M3B1-thai_duong-19', split: 'b', layer: 'VERSE_MALE', kind: 'MEETING',
        clause: '更兼權祿兩相逢，魁昌左右來相湊，富貴雙全比石崇',
        gloss: 'Further meeting both Quyền and Lộc, with Khôi, Xương, Tả and Hữu gathering: rich and noble like Shi Chong.', glossVi: 'Lại gặp cả Quyền lẫn Lộc, Khôi Xương Tả Hữu tụ hội: phú quý song toàn như Thạch Sùng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴雙全)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(SEX('male'), HOST('thai_duong'),
            PC(['DSP-65', 'DSP-64'], and(SR(['SCH.TU_HOA'], tp(['hoa_quyen'])), SR(['SCH.TU_HOA'], tp(['hoa_loc']))), [
                { conv: 'DSP-65', id: 'LOC_AS_LOC_TON', rewrite: 'OPERAND_REPLACE (祿 = Lộc Tồn)', replace: S(and(SR(['SCH.TU_HOA'], tp(['hoa_quyen'])), S(tp(['loc_ton'])))) },
                { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(and(SR(['SCH.TU_HOA'], sp('hoa_quyen')), SR(['SCH.TU_HOA'], sp('hoa_loc')))) }]),
            quorum(['thien_khoi', 'van_xuong', 'ta_phu', 'huu_bat']))), ex: 'TD_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-3', 'DSP-65', 'DSP-59', 'DSP-64'],
        notComputableExtra: ['DSP-65/INTERSECTION (the DSP-65 lead ruling MATCHes only where both 祿 readings hold; written as two computed alternatives here)'],
        notes: '兩相逢 states both (conjunctive). Zone unstated: tam phương tứ chính (DSP-64). 來相湊 is a meeting verb over a list: DSP-59 quorum.',
    },
    {
        id: 'thai_duong:20a', host: 'thai_duong', line: 173, plan: 'M3B1-thai_duong-20', split: 'a', layer: 'VERSE_MALE', kind: 'CO_HOST_LINE',
        clause: '日月丑未命中逢，三方無化福難豐',
        gloss: 'Sun and Moon together in Mệnh at Sửu or Mùi, with no transformation in the trine: fortune is hard to make abundant.', glossVi: 'Nhật Nguyệt gặp nhau trong Mệnh ở Sửu Mùi, tam phương không có hóa: phúc khó dồi dào.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (福難豐)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thai_duong'), TD_20CORE(), TD_NO_HUA())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-3'],
        notes: '三方 is a written zone: tam hợp (includes Mệnh). 無化 = none of the four Hóa markers there (the reading "none of 祿權科" is a recorded alternative). Pair line: Thái Âm is in Mệnh too (menh:thai_am); one unit, not duplicated.',
    },
    {
        id: 'thai_duong:20b', host: 'thai_duong', line: 173, plan: 'M3B1-thai_duong-20', split: 'b', layer: 'VERSE_MALE', kind: 'CO_HOST_LINE',
        clause: '更有吉星終不美',
        gloss: 'Even with auspicious stars, in the end not good.', glossVi: 'Dù có cát tinh, rốt cuộc cũng không đẹp.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (終不美)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thai_duong'), CARRY(S(and(TD_20CORE(), TD_NO_HUA()))), RUN('RU.UNDEFINED_SET', '吉星 (which auspicious stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-3', 'D-8 (ATT-CONT)', 'RU.UNDEFINED_SET (吉星)'],
        notes: '更 continues 三方無化 (ATT-CONT).',
    },
    {
        id: 'thai_duong:20c', host: 'thai_duong', line: 173, plan: 'M3B1-thai_duong-20', split: 'c', layer: 'VERSE_MALE', kind: 'CO_HOST_LINE',
        clause: '若逢殺湊一生窮',
        gloss: 'If sát stars gather: poor all life.', glossVi: 'Nếu gặp sát tụ: cả đời nghèo.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (一生窮)', domains: ['WEALTH'],
        condition: S(and(SEX('male'), HOST('thai_duong'), CARRY(TD_20CORE()), RUN('RU.UNDEFINED_SET', '殺 (殺湊: which sát stars gather)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'RU.UNDEFINED_SET (殺)'],
        notes: '若 opens a condition within the 日月丑未 verse: ATT-CONT carries the verse topic (日月丑未命中逢) only.',
    },
    {
        id: 'thai_duong:21a', host: 'thai_duong', line: 174, plan: 'M3B1-thai_duong-21', split: 'a', layer: 'VERSE_MALE', kind: 'TU_HOA',
        clause: '失陷太陽居反背，化忌逢之多蹇昧，又遭橫事破家財',
        gloss: 'The Sun lost and fallen, turned away; meeting Hóa Kỵ: many setbacks and confusion, and sudden affairs that ruin family wealth.', glossVi: 'Thái Dương thất hãm ở phản bối, gặp Hóa Kỵ thì nhiều trắc trở, mờ tối, lại gặp việc bất ngờ phá gia tài.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (蹇昧, 破家財)', domains: ['FORTUNE', 'WEALTH'],
        condition: S(and(SEX('male'), HOST('thai_duong'), TD_21CORE())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-3', 'DSP-11', 'DSP-64', 'RU.READING_OPEN (失陷 / 反背)'],
        notComputableExtra: ['RU.READING_OPEN/HOST_CARRIER (化忌逢之 read as Thái Dương itself carrying Hóa Kỵ; recorded, not generated inside the DSP-64 shape)'],
        notes: '失陷 is not a word of the J2 table (陷, 陷地, 陷宮 are), so it is not a brightness leaf; 反背 is undefined. 化忌逢之: a single-star meeting verb (DSP-64 shape, wave 1b).',
    },
    {
        id: 'thai_duong:21b', host: 'thai_duong', line: 174, plan: 'M3B1-thai_duong-21', split: 'b', layer: 'VERSE_MALE', kind: 'TAIL',
        clause: '命強化祿也無益',
        gloss: 'Even with a strong Mệnh and Hóa Lộc, of no benefit.', glossVi: 'Dù Mệnh mạnh, hóa Lộc cũng vô ích.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (無益)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thai_duong'), CARRY(TD_21CORE()))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-3', 'D-8 (ATT-CONT)', 'RU.READING_OPEN (失陷 / 反背)'],
        notes: '也 is concessive: 命強化祿 does not mitigate, so it is not a condition (命強 is undefined in any case). The hemistich continues the verse condition (ATT-CONT).',
    },
    // ---- 女命 verses J2:176-178 (heading J2:175)
    {
        id: 'thai_duong:22a', host: 'thai_duong', line: 176, plan: 'M3B1-thai_duong-22', split: 'a', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '太陽正照婦人身，姿貌殊常性格貞',
        gloss: 'The Sun shining squarely on a woman: uncommon looks, a chaste nature.', glossVi: 'Thái Dương chính chiếu thân người nữ: tư dung khác thường, tính cách trinh chính.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (殊常, 貞)', domains: ['CHARACTER', 'MORALITY'],
        condition: S(and(SEX('female'), HOST('thai_duong'), RUN('RU.READING_OPEN', '正照 (shining squarely): undefined; readings include a day birth, a bright seat, or 身 as the Thân palace'))), ex: 'TD_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (正照)'],
        notes: '正照 is not a J2 grade word. 婦人身 may be "the woman\'s person" or the Thân palace (body_palace): open.',
    },
    {
        id: 'thai_duong:22b', host: 'thai_duong', line: 176, plan: 'M3B1-thai_duong-22', split: 'b', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '更得吉星同主照，金冠封贈作夫人',
        gloss: 'With auspicious stars also shining: a golden crown, an ennobled lady.', glossVi: 'Lại được cát tinh cùng chiếu: mũ vàng, được phong tặng làm phu nhân.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (封贈作夫人)', domains: ['STATUS', 'MARRIAGE'],
        condition: S(and(SEX('female'), HOST('thai_duong'), CARRY(RUN('RU.READING_OPEN', '正照 (carried): undefined')), RUN('RU.UNDEFINED_SET', '吉星 (which auspicious stars)'))), ex: 'TD_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'RU.READING_OPEN (正照)', 'RU.UNDEFINED_SET (吉星)'],
        notes: '更 continues 正照 (ATT-CONT).',
    },
    {
        id: 'thai_duong:23a', host: 'thai_duong', line: 177, plan: 'M3B1-thai_duong-23', split: 'a', layer: 'VERSE_FEMALE', kind: 'OPENING',
        clause: '太陽安命有奇能',
        gloss: 'The Sun settled in Mệnh: remarkable abilities.', glossVi: 'Thái Dương an Mệnh: có tài năng khác thường.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (奇能)', domains: ['CHARACTER'],
        condition: S(and(SEX('female'), HOST('thai_duong'), SCOPE1('thai_duong'))), ex: 'TD_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only opening (SCOPE-1).',
    },
    {
        id: 'thai_duong:23b', host: 'thai_duong', line: 177, plan: 'M3B1-thai_duong-23', split: 'b', layer: 'VERSE_FEMALE', kind: 'GRADE',
        clause: '陷地須防惡殺淩，作事沈吟多進退，辛勤度日免家傾',
        gloss: 'At a fallen seat beware of bad sát stars: hesitant, wavering in affairs; toiling day by day she avoids the ruin of the house.', glossVi: 'Ở hãm địa phải đề phòng ác sát lấn: làm việc do dự, tiến thoái; siêng năng qua ngày thì tránh được nghiêng nhà.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (須防, 免家傾)', domains: ['FORTUNE', 'CHARACTER', 'WEALTH'],
        condition: S(and(SEX('female'), HOST('thai_duong'), BRIGHT('thai_duong', ['H'], ['陷地']), RUN('RU.UNDEFINED_SET', '惡殺 (which bad sát stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.UNDEFINED_SET (惡殺)'],
        notComputableExtra: [`SCH.BRIGHTNESS/DN_GRADE (${TD_DN_NOTE})`],
        notes: '須防 is a warning: whether 惡殺淩 is a condition or a risk is open; it is encoded as a condition (narrower, PVE).',
    },
    {
        id: 'thai_duong:24', host: 'thai_duong', line: 178, plan: 'M3B1-thai_duong-24', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '太陽反照主心忙，衣祿平常壽不長，克過良人還克子，只宜蔭下作偏房',
        gloss: 'The Sun shining in reverse: a busy mind, ordinary means, a short life; harm to the husband and to children; fit only as a sheltered concubine (traditional image).',
        glossVi: 'Thái Dương phản chiếu: lòng bận rộn, y lộc bình thường, thọ không dài; khắc chồng lại khắc con; chỉ nên làm thiếp được che chở (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (壽不長, 克過良人還克子)', domains: ['CHARACTER', 'WEALTH', 'LONGEVITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thai_duong'), RUN('RU.READING_OPEN', '反照 (reverse shining): undefined'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (反照)'],
        notes: 'OD-INTERP-02: kept whole; Rule G.',
    },

    // ===================================================== Thái Âm (太陰), J2:254-266
    {
        id: 'thai_am:02', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-02', layer: 'PROSE', kind: 'OPENING',
        clause: '太陰居命面方圓，心性溫和，清秀耿直聰明，花酒文章，博學橫立功名',
        gloss: 'Thái Âm in Mệnh: a square, full face; gentle, refined, upright and clever; wine, women and letters; learned, achieving rank.', glossVi: 'Thái Âm cư Mệnh: mặt vuông tròn, tính ôn hòa, thanh tú, cương trực, thông minh; hoa tửu văn chương; học rộng, lập công danh.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (花酒 beside 清秀耿直聰明, 橫立功名)', domains: ['CHARACTER', 'STATUS'],
        condition: S(and(HOST('thai_am'), SCOPE1('thai_am'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only opening (居命). SCOPE-1: Thái Âm co-hosts at Tí, Ngọ (Thiên Đồng), Sửu, Mùi (Thái Dương), Dần, Thân (Thiên Cơ).',
    },
    {
        id: 'thai_am:03a', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-03', split: 'a', layer: 'PROSE', kind: 'BODY_PALACE',
        clause: '身若逢之則隨娘繼拜',
        gloss: 'If the Thân palace meets it: follows the mother into another family, or is adopted.', glossVi: 'Nếu Thân gặp sao này: theo mẹ kế bái (theo mẹ sang nhà khác, làm con nuôi).',
        valence: 'UNFAVOURABLE', valenceBasis: 'B3_ENCODING (separation from the birth family)', domains: ['KIN'], kinRole: 'PARENTS',
        condition: S(and(HOST('thai_am'), NEED('body_palace', '身若逢之: Thái Âm in (or met by) the Thân palace'))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace'],
        notes: 'OTHER_PALACE (body palace): reaches the Mệnh cell only when Thân cư Mệnh; whether 逢 also covers the Thân palace meeting Thái Âm in its zone is open. The QA layer agrees (身若居之，則有隨娘繼拜，或離祖過房). Rule G.',
    },
    {
        id: 'thai_am:03b', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-03', split: 'b', layer: 'PROSE', kind: 'TU_HOA',
        clause: '陷地化吉科權祿，反以兇論',
        gloss: 'At a fallen seat, transformed into the auspicious Khoa, Quyền or Lộc: judged inauspicious after all.', glossVi: 'Ở hãm địa mà hóa cát Khoa Quyền Lộc thì trái lại luận là hung.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (反以兇論)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_am'), TA_03B())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'DSP-12'],
        notes: '陷地 opens a new condition (not carried from 身). 化吉科權祿: the host carries Khoa, Quyền or Lộc (DSP-12 disjunctive; one stem never gives two slots to one star). Lexical guard (D3 spec §5.4): 化吉 is read here as the list that follows it. D-3-sensitive on Canh charts (Ming W1 gives Canh Khoa to Thiên Đồng).',
    },
    {
        id: 'thai_am:03c', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-03', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '出外離祖則吉',
        gloss: 'Leaving home and ancestors brings good fortune.', glossVi: 'Ra ngoài, rời tổ thì cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (則吉)', domains: ['TRAVEL', 'FORTUNE'],
        condition: S(and(HOST('thai_am'), CARRY(TA_03B()))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)'],
        notes: 'Trailing remark of the 陷地 clause (ATT-CONT).',
    },
    {
        id: 'thai_am:04', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-04', layer: 'PROSE', kind: 'MEETING',
        clause: '更遇羊陀火鈴，酒色邪淫，下賤夭折',
        gloss: 'Further meeting Kình, Đà, Hỏa or Linh: drink and lust, lowly, cut short (traditional image).', glossVi: 'Lại gặp Kình Đà Hỏa Linh: tửu sắc tà dâm, hạ tiện, yểu chiết (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (邪淫, 夭折)', domains: ['MORALITY', 'STATUS', 'LONGEVITY'],
        condition: S(and(HOST('thai_am'), TA_04())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)', 'DSP-11', 'DSP-64'],
        notes: '更 continues the 陷地化吉 clause (ATT-CONT; INDEPENDENT recorded). 遇 + list: wave 1b single-verb shape (host presence MATCH; zone-only UNRESOLVED). OD-INTERP-02: kept whole; Rule G.',
    },
    {
        id: 'thai_am:05a', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-05', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '最喜六壬戊生人，在亥卯未宮立命合局',
        gloss: 'Best for Nhâm and Mậu births with Mệnh at Hợi, Mão or Mùi: a fitting pattern.', glossVi: 'Hợp nhất người sinh năm Nhâm, Mậu, lập Mệnh ở Hợi, Mão, Mùi: hợp cục.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (最喜, 合局)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_am'), BR('Hợi', 'Mão', 'Mùi'), STEM('Nhâm', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Internal conflict (Rule E live peer, unruled): J2:256 卯辰巳宮陷地，乙壬戊生人孤寡不耐久 names Nhâm and Mậu at Mão too. Geometry: Thái Dương always co-hosts at Mùi (a stem-seat clause; SCOPE-1 does not apply). Structural fact: Mậu gives Thái Âm Hóa Quyền in every profile (not stated).',
    },
    {
        id: 'thai_am:05b', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-05', split: 'b', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '乙庚戊生人居亥宮立命上格',
        gloss: 'Ất, Canh and Mậu births with Mệnh at Hợi: a superior pattern.', glossVi: 'Người sinh năm Ất, Canh, Mậu lập Mệnh ở Hợi: thượng cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (上格)', domains: ['FORTUNE', 'STATUS'],
        condition: S(and(HOST('thai_am'), BR('Hợi'), STEM('Ất', 'Canh', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Structural fact: Ất gives Thái Âm Hóa Kỵ in every registered profile; the clause does not mention it (not a condition).',
    },
    {
        id: 'thai_am:05c', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-05', split: 'c', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六丁生人次之',
        gloss: 'Đinh births (at Hợi) come next.', glossVi: 'Người sinh năm Đinh (ở Hợi) đứng thứ nhì.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (次之)', domains: ['FORTUNE', 'STATUS'],
        condition: S(and(HOST('thai_am'), CARRY(BR('Hợi')), STEM('Đinh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (ATT-CONT)'],
        notes: '次之 continues 居亥宮立命 (ATT-CONT). Agrees with J2:258 (亥 丙丁 財官格).',
    },
    {
        id: 'thai_am:05d', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-05', split: 'd', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六乙生人合格',
        gloss: 'Ất births (at Hợi): a fitting pattern.', glossVi: 'Người sinh năm Ất (ở Hợi): hợp cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (合格)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_am'), CARRY(BR('Hợi')), STEM('Ất'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (ATT-CONT)'],
        notes: 'ATT-CONT carries 亥 (the nearest seat). Ất is already 上格 at Hợi in the same sentence: same polarity, different degree, shown together. Whether 合格 refers back to the 亥卯未 list is an open reading (recorded).',
    },
    {
        id: 'thai_am:05e', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-05', split: 'e', layer: 'PROSE', kind: 'TU_HOA',
        clause: '六丁六戊生人，化科權祿吉',
        gloss: 'Đinh and Mậu births: transformed into Khoa, Quyền or Lộc, auspicious.', glossVi: 'Người sinh năm Đinh, Mậu: hóa Khoa Quyền Lộc thì cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (吉)', domains: ['FORTUNE'],
        condition: S(and(HOST('thai_am'), STEM('Đinh', 'Mậu'), HUA('thai_am', ['hoa_khoa', 'hoa_quyen', 'hoa_loc']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-3', 'DSP-12'],
        notes: 'No seat stated. Đinh gives Thái Âm Hóa Lộc and Mậu Hóa Quyền in every registered profile, so the D-3 profiles agree (not sensitive). Live peers (Rule E, unruled): J2:254 陷地化吉科權祿，反以兇論 (thai_am:03b) and J2:256 (Mậu at Mão/Thìn/Tị 孤寡不耐久).',
    },
    {
        id: 'thai_am:06a', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-06', split: 'a', layer: 'PROSE', kind: 'MEETING',
        clause: '女命會太陽入廟，封贈夫人',
        gloss: 'A woman\'s chart meeting Thái Dương, in a temple seat: an ennobled lady.', glossVi: 'Nữ mệnh hội Thái Dương nhập miếu: được phong tặng phu nhân.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (封贈夫人)', domains: ['STATUS', 'MARRIAGE'],
        condition: S(and(SEX('female'), HOST('thai_am'), meetCond(['thai_duong']), RUN('RU.READING_OPEN', '入廟: of Thái Dương wherever it sits (needs brightness_any_palace) or of Thái Âm (host brightness)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-11', 'DSP-64', 'RU.READING_OPEN (入廟: whose grade)'],
        predicateQuestion: 'brightness_any_palace (AM-BRIGHTNESS-LOCATION, not adopted): if 入廟 grades Thái Dương, the leaf must grade the Sun at its actual seat (not Mệnh) under its bound source profile. Not computable today.',
        notes: 'A grade written after another star\'s name (plan: brightness_any_palace). Geometry: Thái Dương is in Thái Âm\'s tam phương tứ chính except when Thái Âm is at Tí, Dần, Ngọ or Thân.',
    },
    {
        id: 'thai_am:06b', host: 'thai_am', line: 254, plan: 'M3B1-thai_am-06', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '若陷地傷夫克子，妾妓之流',
        gloss: 'A woman\'s chart at a fallen seat: harm to husband and children; of the concubine or courtesan kind (traditional image).', glossVi: 'Nữ mệnh nếu hãm địa: thương phu khắc tử, hạng thiếp kỹ (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷夫克子, 妾妓)', domains: ['MARRIAGE', 'CHILDREN', 'STATUS', 'MORALITY'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thai_am'), BRIGHT('thai_am', ['H'], ['陷地']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: 'OD-INTERP-02: kept whole; Rule G.',
    },
    // ---- branch table J2:255-258
    {
        id: 'thai_am:07', host: 'thai_am', line: 255, plan: 'M3B1-thai_am-07', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '子丑寅宮入廟，丁戊生人財官格',
        gloss: 'Tí, Sửu, Dần, temple seats: Đinh and Mậu births form a wealth-and-office pattern.', glossVi: 'Tý Sửu Dần nhập miếu: người sinh năm Đinh, Mậu được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_am'), BR('Tí', 'Sửu', 'Dần'), STEM('Đinh', 'Mậu'))), ex: 'TA_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        inadmissible: ['SCOPE-1/REPLACE: every seat has an unstated co-host (Thiên Đồng at Tí, Thái Dương at Sửu, Thiên Cơ at Dần); a solo gate can never hold (A3), so no SCOPE-1 node.'],
        notes: `${SEAT_LABEL_NOTE} B10D18-adjacent: the QA layer lists 酉戌亥子丑 as 得垣 (Dần missing). Shown with Thiên Cơ J2:150 (Dần; Đinh agrees) and Thiên Đồng J2:202 (Tí; Đinh agrees).`,
    },
    {
        id: 'thai_am:08', host: 'thai_am', line: 256, plan: 'M3B1-thai_am-08', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地',
        clause: '卯辰巳宮陷地，乙壬戊生人孤寡不耐久',
        gloss: 'Mão, Thìn, Tị, fallen seats: Ất, Nhâm and Mậu births are solitary and widowed, not lasting.', glossVi: 'Mão Thìn Tị hãm địa: người sinh năm Ất, Nhâm, Mậu cô quả, không bền.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤寡不耐久)', domains: ['KIN', 'FORTUNE'],
        condition: S(and(HOST('thai_am'), BR('Mão', 'Thìn', 'Tị'), STEM('Ất', 'Nhâm', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Solo seats. Live peers (Rule E, unruled): J2:254 最喜六壬戊生人，在亥卯未宮立命合局 (Nhâm/Mậu at Mão) and J2:254 六丁六戊生人，化科權祿吉 (Mậu). OD-INTERP-02.`,
    },
    {
        id: 'thai_am:09', host: 'thai_am', line: 257, plan: 'M3B1-thai_am-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '午陷／未申利益',
        clause: '午宮陷未申宮利益，丁庚甲入生人財官格',
        gloss: 'Ngọ fallen / Mùi, Thân 利益: Đinh, Canh, Giáp births form a wealth-and-office pattern.', glossVi: 'Ngọ hãm, Mùi Thân lợi ích: người sinh năm Đinh, Canh, Giáp được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_am'), DSP40(['Mùi', 'Thân'], ['Ngọ', 'Mùi', 'Thân'], [
            { conv: 'DSP-40', id: 'B10D18_QA_VARIANT', rewrite: 'SEAT_NARROW (QA layer grades 未 陷: the favourable seat is Thân only)', replace: S(br('Thân')) }]), STEM('Đinh', 'Canh', 'Giáp'))), ex: 'TA_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-40'], disputes: ['DSP-29', 'DSP-40', 'B10D18'],
        inadmissible: ['SCOPE-1/REPLACE: every seat has an unstated co-host (Thiên Đồng at Ngọ, Thái Dương at Mùi, Thiên Cơ at Thân); no SCOPE-1 node (A3).'],
        notes: `${SEAT_LABEL_NOTE} DSP-40 applied mechanically: chosen Mùi and Thân. Premise: 利益 is taken as the favourable side against 陷 for this seat choice only; its polarity is unglossed (OD-D1-D6 R3, R15). SPECS DSP-40 cites J2:257 for its ALTERNATIVE (both seats; at Ngọ the Thái Âm table supports Đinh), so that citation is the BOTH_SEATS reading and gives the chosen form here no support. BOTH_SEATS and the B10D18 QA variant (Thân only) are recorded. Text anomaly: 甲入生人 (入 has no reading; possibly corrupt); the stems read are 丁庚甲, nothing is added.`,
    },
    {
        id: 'thai_am:10a', host: 'thai_am', line: 258, plan: 'M3B1-thai_am-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '酉戌亥宮入廟，丙丁生人財官格',
        gloss: 'Dậu, Tuất, Hợi, temple seats: Bính and Đinh births form a wealth-and-office pattern.', glossVi: 'Dậu Tuất Hợi nhập miếu: người sinh năm Bính, Đinh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thai_am'), BR('Dậu', 'Tuất', 'Hợi'), STEM('Bính', 'Đinh'))), ex: 'TA_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'M3W2C-TA-SEAT-LABEL'],
        notes: `${SEAT_LABEL_NOTE} Within-entry label variant: the male verse J2:260 calls the same seats 得地 (dispute M3W2C-TA-SEAT-LABEL, SOURCE_VARIANT). Solo seats.`,
    },
    {
        id: 'thai_am:10b', host: 'thai_am', line: 258, plan: 'M3B1-thai_am-10', planRowGap: 'OUTSIDE', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '吉星眾大貴',
        gloss: 'Dậu, Tuất, Hợi with many auspicious stars: great nobility.', glossVi: 'Dậu Tuất Hợi, cát tinh nhiều thì đại quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (大貴)', domains: ['STATUS'],
        condition: S(and(HOST('thai_am'), ROWSEAT('Dậu', 'Tuất', 'Hợi'), RUN('RU.UNDEFINED_SET', '吉星眾 (which auspicious stars, how many)'))), ex: 'TA_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (M3W1B-ROW-SEAT)', 'RU.UNDEFINED_SET (吉星眾)'], disputes: TABLE_DISPUTES,
        notes: 'PLAN GAP: the plan row M3B1-thai_am-10 stops at 財官格 and omits this third verdict of J2:258 (its segments end at offset 14). Authored here with planRowGap OUTSIDE. Read on the row\'s seat (M3W1B-ROW-SEAT); the stems 丙丁 are not carried (a new verdict; carrying them is an open reading).',
    },
    // ---- 男命 verses J2:260-263 (heading J2:259)
    {
        id: 'thai_am:11a', host: 'thai_am', line: 260, plan: 'M3B1-thai_am-11', split: 'a', layer: 'VERSE_MALE', kind: 'BODY_PALACE',
        clause: '太陰原是水之精，身命逢之福自生',
        gloss: 'Thái Âm is the essence of water; met by Thân and Mệnh, fortune arises of itself.', glossVi: 'Thái Âm vốn là tinh của thủy; Thân Mệnh gặp thì phúc tự sinh.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福自生)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thai_am'), NEED('body_palace', '身命逢之: Thái Âm met by both Thân and Mệnh (Thân cư Mệnh), or by either'))), ex: 'TA_MALE',
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace'],
        notes: '水之精 restates the star identity (J2:254). 身命: both or either is open; under "either" Mệnh suffices and the placeholder would be TRUE.',
    },
    {
        id: 'thai_am:11b', host: 'thai_am', line: 260, plan: 'M3B1-thai_am-11', split: 'b', layer: 'VERSE_MALE', kind: 'SEAT_VERSE', seatLabel: '得地',
        clause: '酉戌亥垣為得地，光輝揚顯姓名亨',
        gloss: 'At Dậu, Tuất, Hợi it is in a fitting seat: radiant, a name made known.', glossVi: 'Ở Dậu Tuất Hợi là đắc địa: sáng rỡ, danh tiếng hanh thông.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (光輝揚顯, 姓名亨)', domains: ['STATUS'],
        condition: S(and(SEX('male'), HOST('thai_am'), BR('Dậu', 'Tuất', 'Hợi'))), ex: 'TA_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['M3W2C-TA-SEAT-LABEL'],
        notComputableExtra: ['SCH.BRIGHTNESS/GRADE_AS_CONDITION (D-1: the verse label 得地 read as a condition; under the bound W2 profile those seats are 入廟, so it would not match: NOT_COMPUTABLE_YET)'],
        notes: `${SEAT_LABEL_NOTE} The verse labels the seats 得地; the table J2:258 and the W2 profile label them 入廟 (SOURCE_VARIANT within the entry: M3W2C-TA-SEAT-LABEL). Seat-label precedent: the seats, not the word, are the condition.`,
    },
    {
        id: 'thai_am:12', host: 'thai_am', line: 261, plan: 'M3B1-thai_am-12', layer: 'VERSE_MALE', kind: 'TU_HOA',
        clause: '太陰入廟化權星，清秀聰明貴無倫，稟性溫良恭儉讓，為官清顯列朝綱',
        gloss: 'Thái Âm in a temple seat transformed into Quyền: refined, clever, of matchless nobility; gentle, courteous and frugal; in office, upright and prominent at court.',
        glossVi: 'Thái Âm nhập miếu hóa Quyền: thanh tú, thông minh, quý không ai bằng; tính ôn lương cung kiệm nhượng; làm quan thanh hiển nơi triều cương.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴無倫, 清顯)', domains: ['CHARACTER', 'STATUS', 'OFFICE'],
        condition: S(and(SEX('male'), HOST('thai_am'), BRIGHT('thai_am', ['M'], ['入廟']), TH('thai_am', 'hoa_quyen'))), ex: 'TA_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3'],
        notes: 'Thái Âm carries Hóa Quyền only for Mậu births, in every registered profile (D-3 not sensitive).',
    },
    {
        id: 'thai_am:13a', host: 'thai_am', line: 262, plan: 'M3B1-thai_am-13', split: 'a', layer: 'VERSE_MALE', kind: 'CO_HOST_LINE',
        clause: '寅上機昌曲月逢，縱然吉拱不豐隆，男為仆從女為妓',
        gloss: 'At Dần, Thiên Cơ, Xương, Khúc and the Moon meeting: even with auspicious stars around, no abundance; men servants and women courtesans (traditional image).',
        glossVi: 'Ở Dần, Cơ, Xương, Khúc, Nguyệt gặp nhau: dù có cát củng cũng không phong long; nam làm tôi tớ, nữ làm kỹ (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不豐隆, 仆從, 妓)', domains: ['STATUS', 'WEALTH', 'MORALITY'],
        condition: S(and(PC(['DSP-58'], { op: 'native_sex', sex: 'male' }, [{ conv: 'DSP-58', id: 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE (the text names both sexes)', replace: NEUTRAL }]), HOST('thai_am'), TA_13CORE())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-58', 'DSP-59', 'DSP-64'],
        notes: 'Under the 男命 heading (J2:259) yet the text names both sexes (男為…女為…): the heading gate is DSP-58 with ALL_CHARTS recorded. 縱然吉拱 is concessive (not a condition). Thiên Cơ always co-hosts at Dần. Cross-entry live peer (unruled): Thiên Cơ J2:150 寅申宮得地與太陰同度，丁己癸甲庚壬生人財官格. OD-INTERP-02.',
    },
    {
        id: 'thai_am:13b', host: 'thai_am', line: 262, plan: 'M3B1-thai_am-13', split: 'b', layer: 'VERSE_MALE', kind: 'CO_HOST_LINE',
        clause: '加殺沖殺到老窮',
        gloss: 'With sát stars added and clashing: poor into old age.', glossVi: 'Thêm sát, sát xung thì đến già vẫn nghèo.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (到老窮)', domains: ['WEALTH'],
        condition: S(and(SEX('male'), HOST('thai_am'), CARRY(TA_13CORE()), RUN('RU.UNDEFINED_SET', '加殺沖殺 (殺 undefined; 沖 zone open)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'RU.UNDEFINED_SET (殺)'],
        notes: 'Second hemistich (ATT-CONT carries the 寅上 condition).',
    },
    {
        id: 'thai_am:14a', host: 'thai_am', line: 263, plan: 'M3B1-thai_am-14', split: 'a', layer: 'VERSE_MALE', kind: 'GRADE_MEETING',
        clause: '太陰陷地惡星中，陀火相逢定困窮',
        gloss: 'Thái Âm fallen among bad stars, meeting Đà and Hỏa: surely hardship and poverty.', glossVi: 'Thái Âm hãm địa giữa ác tinh, Đà Hỏa gặp nhau ắt khốn cùng.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (困窮)', domains: ['WEALTH', 'FORTUNE'],
        condition: S(and(SEX('male'), HOST('thai_am'), TA_14A())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'DSP-59', 'DSP-64', 'RU.UNDEFINED_SET (惡星)'],
        notes: '相逢 + pair: DSP-59 quorum (both in the zone MATCH, one UNRESOLVED).',
    },
    {
        id: 'thai_am:14b', host: 'thai_am', line: 263, plan: 'M3B1-thai_am-14', split: 'b', layer: 'VERSE_MALE', kind: 'TAIL',
        clause: '此命只宜僧與道，空門出入得從容',
        gloss: 'This chart suits only monks and Taoists; in religious life, at ease.', glossVi: 'Mệnh này chỉ hợp tăng và đạo; ra vào cửa thiền được thong dong.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (只宜, 得從容)', domains: ['VOCATION'],
        condition: S(and(SEX('male'), HOST('thai_am'), CARRY(TA_14A()))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'D-8 (ATT-CONT)', 'RU.UNDEFINED_SET (惡星)'],
        notes: 'Vocational statement (wave 1a/1b practice); 此命 refers to the configuration of the first hemistich (ATT-CONT).',
    },
    // ---- 女命 verses J2:265-266 (heading J2:264)
    {
        id: 'thai_am:15a', host: 'thai_am', line: 265, plan: 'M3B1-thai_am-15', split: 'a', layer: 'VERSE_FEMALE', kind: 'MEETING',
        clause: '月會同陽在命宮，三方吉拱必盈豐',
        gloss: 'The Moon meeting Đồng and the Sun in Mệnh, auspicious stars in the trine: surely abundant.', glossVi: 'Nguyệt hội Đồng, Dương ở cung Mệnh, tam phương cát củng ắt dồi dào.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (必盈豐)', domains: ['WEALTH'],
        condition: S(and(SEX('female'), HOST('thai_am'), NECESSARY(S(or(S(tp(['thien_dong'])), S(tp(['thai_duong'])))), RUN('RU.READING_OPEN', '會同陽: 同 as Thiên Đồng (meets Đồng and Dương) or as "together with" (Thái Dương in Mệnh with the Moon)')),
            RUN('RU.UNDEFINED_SET', '三方吉拱 (which auspicious stars)'))), ex: 'TA_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (會同陽)', 'RU.UNDEFINED_SET (吉)'],
        notes: 'A Thiên Đồng or Thái Dương in tam phương tứ chính is necessary under both readings. Geometry: Thiên Đồng co-hosts with Thái Âm at Tí/Ngọ; Thái Dương at Sửu/Mùi.',
    },
    {
        id: 'thai_am:15b', host: 'thai_am', line: 265, plan: 'M3B1-thai_am-15', split: 'b', layer: 'VERSE_FEMALE', kind: 'MEETING',
        clause: '不見兇殺來沖會，富貴雙全保到終',
        gloss: 'Not seeing malefic sát stars clash or meet: rich and noble to the end.', glossVi: 'Không thấy hung sát đến xung hội: phú quý song toàn giữ đến cuối đời.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴雙全)', domains: ['WEALTH', 'STATUS', 'LONGEVITY'],
        condition: S(and(SEX('female'), HOST('thai_am'), CARRY(NECESSARY(S(or(S(tp(['thien_dong'])), S(tp(['thai_duong'])))), RUN('RU.READING_OPEN', '會同陽 (carried)'))), RUN('RU.UNDEFINED_SET', '不見兇殺 (which malefic sát stars must be absent)'))), ex: 'TA_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'RU.READING_OPEN (會同陽)', 'RU.UNDEFINED_SET (兇殺)'],
        notes: 'Second hemistich (ATT-CONT).',
    },
    {
        id: 'thai_am:16', host: 'thai_am', line: 266, plan: 'M3B1-thai_am-16', layer: 'VERSE_FEMALE', kind: 'BODY_PALACE',
        clause: '太陰陷在命和身，不喜三方惡殺侵，克害夫君又夭壽，更虛血氣少精神',
        gloss: 'Thái Âm fallen in Mệnh and Thân, disliking bad sát stars invading from the trine: harm to the husband, a short life, weak blood and spirit (traditional image).',
        glossVi: 'Thái Âm hãm ở Mệnh và Thân, không ưa ác sát tam phương xâm: khắc hại chồng, yểu thọ, huyết khí hư, ít tinh thần (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (克害夫君, 夭壽)', domains: ['MARRIAGE', 'LONGEVITY', 'HEALTH'], kinRole: 'SPOUSE', healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(SEX('female'), HOST('thai_am'), TA_16())), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['D-1', 'H-P2-1 body_palace', 'RU.UNDEFINED_SET (惡殺)'],
        notes: '不喜三方惡殺侵 is read as a condition (narrower, PVE). OD-INTERP-02: kept whole; Rule G.',
    },

    // ===================================================== Tham Lang (貪狼), J2:272-285
    {
        id: 'tham_lang:02a', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-02', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '貪狼入廟長聳肥胖',
        gloss: 'In a temple seat: tall and stout.', glossVi: 'Tham Lang nhập miếu: người cao lớn, mập.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (physique)', domains: ['CHARACTER'],
        condition: S(and(HOST('tham_lang'), SCOPE1('tham_lang'), BRIGHT('tham_lang', ['M'], ['入廟']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Under W2, Tham Lang 廟 at Sửu, Mùi, Tuất; Thìn carries 廟 with the 閑 overlay (pending, R12).',
    },
    {
        id: 'tham_lang:02b', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-02', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '陷宮形小聲高而量大',
        gloss: 'In a fallen seat: small frame, loud voice, great capacity.', glossVi: 'Ở cung hãm: hình nhỏ, tiếng cao mà lượng lớn.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (physique)', domains: ['CHARACTER'],
        condition: S(and(HOST('tham_lang'), SCOPE1('tham_lang'), BRIGHT('tham_lang', ['H'], ['陷宮']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Under W2, Tham Lang 陷 at Tị/Hợi; Dần (和平;閑) is pending (R12).',
    },
    {
        id: 'tham_lang:02c', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-02', split: 'c', layer: 'PROSE', kind: 'GRADE',
        clause: '性格不常，心多計較，作事急速不耐靜，作巧反拙，好賭博花酒',
        gloss: 'Changeable, calculating, hasty and restless, clever turning clumsy, fond of gambling, wine and women.', glossVi: 'Tính không thường, lòng nhiều tính toán, làm việc gấp, không chịu yên, khéo hóa vụng, thích cờ bạc, hoa tửu.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (作巧反拙, 好賭博)', domains: ['CHARACTER', 'MORALITY'],
        condition: S(and(HOST('tham_lang'), SCOPE1('tham_lang'), ATTS('tham_lang', ['H'], ['陷宮']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8 (M3W1B-ATT-SCOPE)', 'D-8a'],
        notes: 'M3W1B-ATT-SCOPE: the list after 陷宮 is read under 陷宮 (narrower); GENERAL (every Tham Lang Mệnh) is recorded.',
    },
    {
        id: 'tham_lang:03', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-03', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '陷地加羊陀化忌，則孤貧破相殘疾，斑痕疤痣',
        gloss: 'At a fallen seat with Kình, Đà or Hóa Kỵ added: solitary and poor, a marred face, disability, scars and moles (traditional image).', glossVi: 'Hãm địa thêm Kình Đà Hóa Kỵ: cô bần, phá tướng, tàn tật, sẹo nốt ruồi (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤貧, 殘疾)', domains: ['KIN', 'WEALTH', 'HEALTH'], healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(HOST('tham_lang'), TL_03())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'B3-ADJ-v1-016'],
        notes: 'Bare 加 list (host presence, disjunctive). 化忌 as the Hóa Kỵ marker; Tham Lang itself carries Kỵ for Quý births in every profile (HOST_CARRIER alternative). Rule G.',
    },
    {
        id: 'tham_lang:04a', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-04', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '入廟多居武藝之中',
        gloss: 'In a temple seat: often in martial arts.', glossVi: 'Nhập miếu thì phần nhiều ở trong nghề võ.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a vocation, no cát/hung word)', domains: ['VOCATION'],
        condition: S(and(HOST('tham_lang'), SCOPE1('tham_lang'), BRIGHT('tham_lang', ['M'], ['入廟']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Vocational statement (scope, not a condition).',
    },
    {
        id: 'tham_lang:04b', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-04', split: 'b', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '遇火鈴喜戊己生人合局',
        gloss: 'Meeting Hỏa or Linh: Mậu and Kỷ births are favoured, a fitting pattern.', glossVi: 'Gặp Hỏa Linh: hợp người sinh năm Mậu, Kỷ, hợp cục.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (喜, 合局)', domains: ['FORTUNE'],
        condition: S(and(HOST('tham_lang'), ATTS('tham_lang', ['M'], ['入廟']), meetCond(['hoa_tinh', 'linh_tinh']), STEM('Mậu', 'Kỷ'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8 (M3W1B-ATT-SCOPE)', 'DSP-11', 'DSP-64'],
        notes: 'Same sentence as 入廟多居武藝之中: M3W1B-ATT-SCOPE carries 入廟 (GENERAL recorded). Structural facts: Mậu gives Tham Lang Hóa Lộc and Kỷ Hóa Quyền in every profile (not stated). Treated as a favourable pattern line for EX-4 arm selection (TL_TABLE catalog).',
    },
    {
        id: 'tham_lang:04c', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-04', split: 'c', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '不喜六癸生人，不耐久長',
        gloss: 'Quý births are disfavoured: not lasting.', glossVi: 'Không hợp người sinh năm Quý: không bền lâu.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不喜, 不耐久長)', domains: ['FORTUNE'],
        condition: S(and(HOST('tham_lang'), ATTS('tham_lang', ['M'], ['入廟']), CARRY(meetCond(['hoa_tinh', 'linh_tinh'])), STEM('Quý'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8 (ATT-CONT)', 'D-8 (M3W1B-ATT-SCOPE)', 'DSP-11', 'DSP-64'],
        notes: '喜 / 不喜 are parallel under 遇火鈴 (ATT-CONT carries it). Structural fact: Quý gives Tham Lang Hóa Kỵ in every profile (not stated).',
    },
    {
        id: 'tham_lang:05a', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-05', split: 'a', layer: 'PROSE', kind: 'OPENING',
        clause: '女命平常',
        gloss: 'In a woman\'s chart: ordinary.', glossVi: 'Nữ mệnh: bình thường.',
        valence: 'NEUTRAL', valenceBasis: 'SOURCE_WORDING (平常)', domains: ['FORTUNE'],
        condition: S(and(SEX('female'), HOST('tham_lang'), SCOPE1('tham_lang'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: '平常 is a verdict word (ordinary), not a grade (no J2 table uses it).',
    },
    {
        id: 'tham_lang:05b', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-05', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '若居陷地傷夫克子且不正，大多為娼婢',
        gloss: 'A woman\'s chart at a fallen seat: harm to husband and children, improper; often a courtesan or maid (traditional image).', glossVi: 'Nữ mệnh nếu ở hãm địa: thương phu khắc tử lại không đoan chính, phần nhiều làm kỹ, tì (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷夫克子, 娼婢)', domains: ['MARRIAGE', 'CHILDREN', 'MORALITY', 'STATUS'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('tham_lang'), TL_05B())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: 'OD-INTERP-02: kept whole; Rule G.',
    },
    {
        id: 'tham_lang:05c', host: 'tham_lang', line: 272, plan: 'M3B1-tham_lang-05', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '僧道亦不清潔',
        gloss: 'In religious life also impure.', glossVi: 'Làm tăng đạo cũng không thanh khiết.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不清潔)', domains: ['MORALITY', 'VOCATION'],
        condition: S(and(SEX('female'), HOST('tham_lang'), CARRY(TL_05B()))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8 (ATT-CONT)'],
        notes: 'Vocational statement; 亦 continues the 陷地 clause (ATT-CONT).',
    },
    // ---- branch table J2:273-278
    {
        id: 'tham_lang:06', host: 'tham_lang', line: 273, plan: 'M3B1-tham_lang-06', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地',
        clause: '子午宮旺地，丁己生人福厚',
        gloss: 'Tí/Ngọ, strong seats: Đinh and Kỷ births have ample fortune.', glossVi: 'Tý Ngọ vượng địa: người sinh năm Đinh, Kỷ phúc dày.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福厚)', domains: ['FORTUNE'],
        condition: S(and(HOST('tham_lang'), BR('Tí', 'Ngọ'), STEM('Đinh', 'Kỷ'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Solo seats.`,
    },
    {
        id: 'tham_lang:07', host: 'tham_lang', line: 273, plan: 'M3B1-tham_lang-07', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地', seatText: '子午宮旺地',
        clause: '丙戊庚生寅申人下局',
        gloss: 'Tí/Ngọ: Bính, Mậu, Canh births of Dần or Thân years are a low pattern.', glossVi: 'Tý Ngọ: người sinh năm Bính, Mậu, Canh tuổi Dần, Thân là hạ cục.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (下局)', domains: ['FORTUNE'],
        condition: S(and(HOST('tham_lang'), BR('Tí', 'Ngọ'), STEM('Bính', 'Mậu', 'Canh'), YEARP(['Dần', 'Thân']))), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['D-1 (seat label)', 'D-8 (W1A-YEAR-PILLAR)', 'H-P2-1 birth_year_branch'], disputes: TABLE_DISPUTES,
        predicateQuestion: 'birth_year_branch: 寅申人 read as the year branch (W1A-YEAR-PILLAR): 丙寅 丙申 戊寅 戊申 庚寅 庚申 are all valid sexagenary years. STEMS_ONLY drops it. The reading "Mệnh at Dần/Thân" cannot hold with this row\'s Tí/Ngọ seat (A3, inadmissible).',
        inadmissible: ['寅申人 as the Mệnh seat (Dần/Thân): the row seat is Tí/Ngọ, so the condition could never hold (A3).'],
        notes: `${SEAT_LABEL_NOTE} Year-pillar reading as wave 1a pha_quan (J2:369 丙戊寅生人).`,
    },
    {
        id: 'tham_lang:08a', host: 'tham_lang', line: 274, plan: 'M3B1-tham_lang-08', split: 'a', layer: 'BRANCH_TABLE', kind: 'SAME_LOCATOR', seatLabel: '利益',
        clause: '見火星貴',
        gloss: 'Mão/Dậu with Tử Vi: seeing Hỏa Tinh, noble.', glossVi: 'Mão Dậu, đồng độ Tử Vi: thấy Hỏa Tinh thì quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴)', domains: ['STATUS'],
        condition: S(and(HOST('tham_lang'), BR('Mão', 'Dậu'), HOST('tu_vi'), ADD_LIST(['hoa_tinh']))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'B3-ADJ-v1-016'], disputes: ['DSP-22', 'DSP-29'],
        existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-22', relation: 'SAME_LOCATOR', primary: 'J2:274', specsExclusionAlternative: true,
            note: 'J2:274 is the primary locator of CSI-v1-tu_vi-menh-22 (starId tu_vi, sourceEntry tham_lang; SOURCE_DISPUTED): Tử Vi with Tham Lang at Mão/Dậu, Hỏa Tinh present. The SPECS exclusion uses the Tử Vi entry counter-verses; this unit the Tham Lang entry (EX-4). Both kept; which entry governs is D-8. Migrate and add this cell\'s anchor; do not encode twice.' },
        notes: `${SEAT_LABEL_NOTE} 見 is bare (host presence, B3-ADJ-v1-016), as the SPECS candidate reads it. 利益 is its own label (not 旺, not 陷).`,
    },
    {
        id: 'tham_lang:08b', host: 'tham_lang', line: 274, plan: 'M3B1-tham_lang-08', split: 'b', planRowGap: 'EXTENDS', layer: 'BRANCH_TABLE', kind: 'SAME_LOCATOR', seatLabel: '利益',
        clause: '乙辛己生人宜之，財官格', clauseInPlan: '乙辛己生人宜之',
        gloss: 'Mão/Dậu with Tử Vi: suits Ất, Tân, Kỷ births, a wealth-and-office pattern.', glossVi: 'Mão Dậu, đồng độ Tử Vi: hợp người sinh năm Ất, Tân, Kỷ, cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (宜之, 財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('tham_lang'), BR('Mão', 'Dậu'), HOST('tu_vi'), STEM('Ất', 'Tân', 'Kỷ'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-22', 'DSP-29'],
        existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-21', relation: 'SAME_LOCATOR', primary: 'J2:274', specsExclusionAlternative: true,
            note: 'J2:274 is the primary locator of CSI-v1-tu_vi-menh-21 (starId tu_vi, sourceEntry tham_lang): Tử Vi with Tham Lang at Mão/Dậu, stems Ất/Tân/Kỷ, 財官格. Exclusions differ by entry (D-8). Migrate and add this cell\'s anchor; do not encode twice.' },
        notes: `${SEAT_LABEL_NOTE} PLAN GAP: the plan row's segments stop at 宜之 and drop the closing 財官格 (planRowGap EXTENDS). Read separately from 見火星貴, as the SPECS candidates do; the conjunctive reading (stems and 火星 together) is recorded in notes only. DSP-22: Tử Vi J2:130 gives 乙辛甲庚 貴不耐久 for the same pair (not opposite polarity: shown together).`,
    },
    {
        id: 'tham_lang:09', host: 'tham_lang', line: 275, plan: 'M3B1-tham_lang-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平',
        clause: '寅申宮和平，庚生人財官格',
        gloss: 'Dần/Thân, level seats: Canh births form a wealth-and-office pattern.', glossVi: 'Dần Thân bình hòa: người sinh năm Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('tham_lang'), BR('Dần', 'Thân'), STEM('Canh'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} W2 carries the 閑 overlay at Dần only (和平;閑): irrelevant to the seat-label reading. Solo seats.`,
    },
    {
        id: 'tham_lang:10', host: 'tham_lang', line: 276, plan: 'M3B1-tham_lang-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地',
        clause: '巳亥宮陷地，與廉貞同度，丙戊壬生人為福不耐久',
        gloss: 'Tị/Hợi, fallen, with Liêm Trinh: Bính, Mậu, Nhâm births are blessed but not lastingly.', glossVi: 'Tị Hợi hãm địa, đồng độ Liêm Trinh: người sinh năm Bính, Mậu, Nhâm có phúc nhưng không bền.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (為福不耐久)', domains: ['FORTUNE'],
        condition: S(and(HOST('tham_lang'), BR('Tị', 'Hợi'), HOST('liem_trinh'), STEM('Bính', 'Mậu', 'Nhâm'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} MIXED verdict: no EX-4 exclusion (only favourable rows take one). Shown with Liêm Trinh J2:223 (巳亥宮陷地，甲己丙戊生人福不耐久; Bính, Mậu agree).`,
    },
    {
        id: 'tham_lang:11', host: 'tham_lang', line: 277, plan: 'M3B1-tham_lang-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '辰戌宮入廟，戊己生人財官格',
        gloss: 'Thìn/Tuất, temple seats: Mậu and Kỷ births form a wealth-and-office pattern.', glossVi: 'Thìn Tuất nhập miếu: người sinh năm Mậu, Kỷ được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('tham_lang'), BR('Thìn', 'Tuất'), STEM('Mậu', 'Kỷ'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} W2 carries the 閑 overlay at Thìn (入廟;閑). Solo seats.`,
    },
    {
        id: 'tham_lang:12', host: 'tham_lang', line: 278, plan: 'M3B1-tham_lang-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '丑未宮入廟，與武曲同度，見火星，戊己庚生人貴格',
        gloss: 'Sửu/Mùi, temple seats, with Vũ Khúc, seeing Hỏa Tinh: Mậu, Kỷ, Canh births form a noble pattern.', glossVi: 'Sửu Mùi nhập miếu, đồng độ Vũ Khúc, thấy Hỏa Tinh: người sinh năm Mậu, Kỷ, Canh được quý cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴格)', domains: ['STATUS'],
        condition: S(and(HOST('tham_lang'), BR('Sửu', 'Mùi'), HOST('vu_khuc'), ADD_LIST(['hoa_tinh']), STEM('Mậu', 'Kỷ', 'Canh'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'B3-ADJ-v1-016'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} 見火星 and the stems read conjunctively (narrower, PVE; the separate reading as at J2:274 is open). Shown with Vũ Khúc J2:189 (丑未宮入廟，與貪狼同度，戊辛生人大貴財官格; Mậu agrees; wave 1a).`,
    },
    // ---- 男命 verses J2:280-282 (heading J2:279)
    {
        id: 'tham_lang:13a', host: 'tham_lang', line: 280, plan: 'M3B1-tham_lang-13', split: 'a', layer: 'VERSE_MALE', kind: 'SEAT_VERSE',
        clause: '四墓宮中福氣濃，提兵指日立邊功',
        gloss: 'In the four tomb palaces: rich fortune; leading troops, soon winning merit on the frontier.', glossVi: 'Ở tứ mộ: phúc khí dồi dào; cầm quân chẳng bao lâu lập công nơi biên ải.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福氣濃, 立邊功)', domains: ['FORTUNE', 'STATUS', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('tham_lang'), FOURTOMB())), ex: 'TL_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (四墓)'],
        notes: '四墓 is undefined in J2 (the plan: four_tombs_definition). Its conventional reading is a computed, unchosen alternative.',
    },
    {
        id: 'tham_lang:13b', host: 'tham_lang', line: 280, plan: 'M3B1-tham_lang-13', split: 'b', layer: 'VERSE_MALE', kind: 'SEAT_VERSE',
        clause: '火星拱會誠為貴，名震諸夷定有封',
        gloss: 'With Hỏa Tinh meeting from the trine: truly noble, famed among the barbarians, surely enfeoffed.', glossVi: 'Hỏa Tinh củng hội thật là quý, danh chấn các rợ, ắt được phong.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (誠為貴, 有封)', domains: ['STATUS'],
        condition: S(and(SEX('male'), HOST('tham_lang'), CARRY(FOURTOMB()), meetCond(['hoa_tinh']))), ex: 'TL_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'DSP-11', 'DSP-64', 'RU.READING_OPEN (四墓)'],
        notes: '拱會 is a single-star meeting verb; 拱 suggests the trine (DSP-64 ZONE_TAM_HOP is a recorded alternative). Second hemistich (ATT-CONT).',
    },
    {
        id: 'tham_lang:14a', host: 'tham_lang', line: 281, plan: 'M3B1-tham_lang-14', split: 'a', layer: 'VERSE_MALE', kind: 'MEETING',
        clause: '貪狼守命擎羊逢，陀殺交加必困窮',
        gloss: 'Tham Lang guarding Mệnh meeting Kình Dương, with Đà and sát stars striking together: surely hardship and poverty.', glossVi: 'Tham Lang thủ Mệnh gặp Kình Dương, Đà và sát giao gia ắt khốn cùng.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (必困窮)', domains: ['WEALTH', 'FORTUNE'],
        condition: S(and(SEX('male'), HOST('tham_lang'), TL_14A())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-11', 'DSP-64', 'RU.UNDEFINED_SET (殺)'],
        notes: '擎羊逢: single-star meeting verb (DSP-64 shape). 陀殺交加: Đà La in tam phương tứ chính is necessary; 殺 is undefined. Both conjoined (narrower, PVE).',
    },
    {
        id: 'tham_lang:14b', host: 'tham_lang', line: 281, plan: 'M3B1-tham_lang-14', split: 'b', layer: 'VERSE_MALE', kind: 'CO_HOST_VARIANT',
        clause: '武破廉貞同殺劫，百藝防身度歲終',
        gloss: 'With Vũ Khúc, Phá Quân or Liêm Trinh together with sát and kiếp: getting through the years by many crafts.', glossVi: 'Cùng Vũ, Phá, Liêm Trinh với sát kiếp: trăm nghề phòng thân mà qua ngày tháng.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (百藝防身, a subsistence image)', domains: ['FORTUNE', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('tham_lang'), TL_14B())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-12', 'RU.READING_OPEN (同殺劫)'],
        inadmissible: ['The 破 leg of 武破廉貞同: Phá Quân always sits in Tham Lang\'s tam hợp (four palaces away) and never shares its palace (A3; the leaf is kept because the source names it).', 'DSP-12/PAIR_CONJUNCTIVE on 武破廉貞: Vũ Khúc (Sửu/Mùi) and Liêm Trinh (Tị/Hợi) never share Tham Lang\'s palace together (A3).'],
        notes: '同 read as the same palace (either star, DSP-12). Only Vũ Khúc (Sửu/Mùi) and Liêm Trinh (Tị/Hợi) can satisfy it.',
    },
    {
        id: 'tham_lang:15a', host: 'tham_lang', line: 282, plan: 'M3B1-tham_lang-15', split: 'a', layer: 'VERSE_MALE', kind: 'GRADE',
        clause: '四墓貪狼廟旺宮，加臨左右富財翁',
        gloss: 'Tham Lang in the four tombs, a temple or strong seat, with Tả or Hữu added: a wealthy man.', glossVi: 'Tham Lang ở tứ mộ, cung miếu vượng, thêm Tả Hữu: phú ông giàu có.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富財翁)', domains: ['WEALTH'],
        condition: S(and(SEX('male'), HOST('tham_lang'), FOURTOMB(), BRIGHT('tham_lang', ['M', 'V'], ['廟', '旺']), ADD_LIST(['ta_phu', 'huu_bat']))), ex: 'TL_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'B3-ADJ-v1-016', 'RU.READING_OPEN (四墓)'],
        notes: '加臨 is a bare 加 (host presence); 左右 disjunctive (DSP-12 practice).',
    },
    {
        id: 'tham_lang:15b', host: 'tham_lang', line: 282, plan: 'M3B1-tham_lang-15', split: 'b', layer: 'VERSE_MALE', kind: 'TU_HOA',
        clause: '若然再化科權祿，文武才能顯大功',
        gloss: 'If further transformed into Khoa, Quyền or Lộc: talent in letters and arms, great merit.', glossVi: 'Nếu lại hóa Khoa Quyền Lộc: tài văn võ, hiển đại công.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (顯大功)', domains: ['STATUS'],
        condition: S(and(SEX('male'), HOST('tham_lang'), CARRY(S(and(FOURTOMB(), BRIGHT('tham_lang', ['M', 'V'], ['廟', '旺']), ADD_LIST(['ta_phu', 'huu_bat'])))), HUA('tham_lang', ['hoa_khoa', 'hoa_quyen', 'hoa_loc']))), ex: 'TL_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'D-3', 'D-8 (ATT-CONT)', 'RU.READING_OPEN (四墓)'],
        inadmissible: ['The Khoa leg: Tham Lang carries Hóa Khoa in no registered D-3 profile (A3; kept because the source names it).'],
        notes: '再化 is read as the host itself transforming (DSP-12, any slot): Lộc for Mậu, Quyền for Kỷ in every profile (D-3 not sensitive).',
    },
    // ---- 女命 verses J2:284-285 (heading J2:283)
    {
        id: 'tham_lang:16a', host: 'tham_lang', line: 284, plan: 'M3B1-tham_lang-16', split: 'a', layer: 'VERSE_FEMALE', kind: 'SEAT_VERSE',
        clause: '四墓宮中多吉利',
        gloss: 'In the four tomb palaces: much good fortune.', glossVi: 'Ở tứ mộ: nhiều cát lợi.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (多吉利)', domains: ['FORTUNE'],
        condition: S(and(SEX('female'), HOST('tham_lang'), FOURTOMB())), ex: 'TL_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (四墓)'],
        notes: '四墓 undefined (see tham_lang:13a).',
    },
    {
        id: 'tham_lang:16b', host: 'tham_lang', line: 284, plan: 'M3B1-tham_lang-16', split: 'b', layer: 'VERSE_FEMALE', kind: 'SEAT_VERSE',
        clause: '更逢左右方為貴，祿財豐富旺夫君，性格剛強多誌氣',
        gloss: 'Further meeting Tả or Hữu: only then noble; ample income and wealth, prospering her husband; firm and spirited.', glossVi: 'Lại gặp Tả Hữu mới là quý; lộc tài phong phú, vượng phu; tính cương cường, nhiều chí khí.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (為貴, 旺夫君)', domains: ['STATUS', 'WEALTH', 'MARRIAGE', 'CHARACTER'], kinRole: 'SPOUSE',
        condition: S(and(SEX('female'), HOST('tham_lang'), CARRY(FOURTOMB()), meetCond(['ta_phu', 'huu_bat']))), ex: 'TL_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-8 (ATT-CONT)', 'DSP-11', 'DSP-64', 'RU.READING_OPEN (四墓)'],
        notes: '更 continues 四墓 (ATT-CONT). 逢 + pair: the single-verb shape (any member).',
    },
    {
        id: 'tham_lang:17', host: 'tham_lang', line: 285, plan: 'M3B1-tham_lang-17', layer: 'VERSE_FEMALE', kind: 'GRADE',
        clause: '貪狼陷地女非祥，衣食雖豐也不良，克害良人並男女，又教衾枕守孤孀',
        gloss: 'Tham Lang fallen in a woman\'s chart is not auspicious: though food and clothing are ample, not good; harm to the husband and to sons and daughters; widowhood (traditional image).',
        glossVi: 'Tham Lang hãm địa ở nữ mệnh chẳng lành: áo cơm dù đủ cũng không tốt; khắc hại chồng và con trai con gái; lại phải giữ chăn gối cô quả (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (非祥, 克害良人並男女)', domains: ['MARRIAGE', 'CHILDREN', 'KIN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('tham_lang'), TL_17())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: 'OD-INTERP-02: kept whole; Rule G.',
    },
];

/** Clauses of the plan's three cells that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [
    { plan: 'M3B1-thai_duong-01', host: 'thai_duong', line: 164, clause: '太陽火，南北鬥化貴，為官祿主', reason: 'STAR_IDENTITY: element (火), dippers, 化貴 and 為官祿主 (governs Quan Lộc: "governs is not occupies", contract §3.2).' },
    { plan: 'M3B1-thai_am-01', host: 'thai_am', line: 254, clause: '太陰水，南北鬥化富，為母宿，又為妻星，為田宅主', reason: 'STAR_IDENTITY: element (水), 化富, mother and wife significator, 為田宅主 (governs Điền Trạch; contract §3.2).' },
    { plan: 'M3B1-tham_lang-01', host: 'tham_lang', line: 272, clause: '貪狼屬木，化桃花殺', reason: 'STAR_IDENTITY: element (木) and 化桃花殺 (a star attribute, not a placement).' },
];
export const NOT_AUTHORED = [
    { cell: 'menh:thai_duong', startLine: 179, endLine: 181, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan (j2Layout.excludedTimeLimit).' },
    { cell: 'menh:thai_am', startLine: 267, endLine: 270, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan.' },
    { cell: 'menh:tham_lang', startLine: 286, endLine: 290, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan. J2:288 更喜人生四墓生 is a temporal birth-year condition inside a limit verse.' },
];

// Rule E relations (contract §6.3, A3), with the wave 1b domain rule (AI ruling): an opposite-polarity pair on
// overlapping conditions and an overlapping domain is a live peer unless one side is already the other's exclusion.
const ext = (cellId, plan, line, clause, extra = {}) => ({ cellId, planClauseId: plan, line, clause, ...extra });
const AUTHORED_RELATIONS = [
    // ---- internal live peers (unruled, fail-closed)
    { left: 'thai_duong:04c', right: 'thai_duong:12', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Canh at Mão: 第一廟所 (J2:164) against 甲庚生人困 (J2:166); opposite polarity, FORTUNE both; no ruling. Fail-closed (A3).' },
    { left: 'thai_am:05a', right: 'thai_am:08', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Nhâm/Mậu at Mão: 合局 (J2:254) against 孤寡不耐久 (J2:256); opposite polarity, FORTUNE both. Fail-closed.' },
    { left: 'thai_am:05e', right: 'thai_am:08', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Mậu at Mão/Thìn/Tị: 化科權祿吉 (J2:254, seatless) against 孤寡不耐久 (J2:256); FORTUNE both. Fail-closed.' },
    { left: 'thai_am:05e', right: 'thai_am:03b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Đinh/Mậu births at a fallen seat: 化科權祿吉 against 陷地化吉科權祿，反以兇論 (same paragraph, not the same sentence: not an EX-1 arm); FORTUNE both. Fail-closed.' },
    // ---- internal, shown together or none
    { left: 'thai_duong:09', right: 'thai_duong:10', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Same row, disjoint stems.' },
    { left: 'thai_duong:11', right: 'thai_duong:12', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Same row, disjoint stems.' },
    { left: 'thai_duong:04c', right: 'thai_duong:11', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Mão: Canh against Ất/Tân (disjoint stems), both favourable.' },
    { left: 'thai_duong:06a', right: 'thai_duong:12', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'WEALTH/STATUS against FORTUNE (domain rule): shown together.' },
    { left: 'thai_duong:18', right: 'thai_am:07', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same pair (Sun and Moon at Sửu): both favourable; the two entries grade their own star.' },
    { left: 'thai_duong:18', right: 'thai_am:09', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same pair at Mùi: both favourable.' },
    { left: 'thai_duong:20a', right: 'thai_am:05a', type: null, relationStatus: 'UNREACHABLE', peerEffect: 'NONE', basis: 'Unreachable under every D-3 profile (review M1): with Sun and Moon at Mùi, a Nhâm or Mậu chart always has a Hóa in the Mệnh tam hợp (Mậu: Hóa Quyền on Thái Âm in Mệnh; Nhâm: Hóa Lộc on Thiên Lương, in the tam hợp), so 三方無化 never holds where 合局 does. The CONTESTED seen earlier came only from the D-3 guard. Not a live peer.' },
    { left: 'thai_duong:20a', right: 'thai_am:07', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against STATUS/WEALTH (domain rule).' },
    { left: 'thai_am:05b', right: 'thai_am:05d', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất at Hợi: 上格 and 合格 (same polarity, different degree).' },
    { left: 'thai_am:05c', right: 'thai_am:10a', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Đinh at Hợi favourable in both (J2:254, J2:258); same file, not corroboration.' },
    { left: 'thai_am:10a', right: 'thai_am:11b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same seats, both favourable; labels differ (入廟 / 得地: M3W2C-TA-SEAT-LABEL).' },
    { left: 'tham_lang:04b', right: 'tham_lang:12', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Mậu/Kỷ with Hỏa at a temple seat favourable in both (J2:272, J2:278).' },
    { left: 'tham_lang:04b', right: 'tham_lang:11', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mậu/Kỷ at a temple seat, both favourable.' },
    { left: 'tham_lang:06', right: 'tham_lang:07', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Same row, disjoint stems.' },
    { left: 'tham_lang:08a', right: 'tham_lang:08b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same row, both favourable.' },
    { left: 'tham_lang:10', right: 'tham_lang:03', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'MIXED against UNFAVOURABLE at a fallen seat; not opposite polarity.' },
    // ---- external (other cells: by J2 line and clause, never by unit id)
    { left: 'thai_duong:11', external: ext('menh:thien_luong', '(Thiên Lương table row)', 335, '卯宮入廟酉宮得地，與太陽同度，乙壬辛生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất/Tân agree; Nhâm only in J2:335 (DSP-22 pattern, unlisted). Seat labels name different stars.' },
    { left: 'thai_duong:04d', external: ext('menh:thien_luong', '(Thiên Lương table row)', 335, '卯宮入廟酉宮得地，與太陽同度，乙壬辛生人財官格'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Nhâm at Mão favourable in both; same file.' },
    { left: 'thai_duong:13', external: ext('menh:cu_mon', 'M3B1-cu_mon-13 (wave 1b)', 296, '寅申宮入廟，與太陽同度，庚癸辛生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Canh agrees; DSP-22 pattern, unlisted.' },
    { left: 'thai_am:07', external: ext('menh:thien_co', 'M3B1-thien_co-09', 150, '寅申宮得地與太陰同度，丁己癸甲庚壬生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Dần: Đinh agrees.' },
    { left: 'thai_am:07', external: ext('menh:thien_dong', 'SPECS (Thiên Đồng table row; DSP-40)', 202, '子宮旺地午宮陷，丁己癸辛生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tí: Đinh agrees.' },
    { left: 'thai_am:13a', external: ext('menh:thien_co', 'M3B1-thien_co-09', 150, '寅申宮得地與太陰同度，丁己癸甲庚壬生人財官格', {
        condition: and(sp('thien_co'), sp('thai_am'), { op: 'branch', target: 'menh', branchIds: [3, 9] }, { op: 'birth_stem', stems: ['Đinh', 'Kỷ', 'Quý', 'Giáp', 'Canh', 'Nhâm'] }),
        conditionNote: 'Literal row condition for liveness only (not an encoding of the Thiên Cơ cell).' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Dần, Thiên Cơ with Thái Âm: 不豐隆 / 仆從 (J2:262) against 財官格 (J2:150) for six stems; STATUS/WEALTH both. Fail-closed.' },
    { left: 'tham_lang:08b', external: ext('menh:tu_vi', 'SPECS (Tử Vi table row; DSP-22)', 130, '卯酉宮貪狼同度，乙辛甲庚生人貴不耐久'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22 (listed L130/L274): Ất/Tân in both; 貴不耐久 is mixed, not opposite.' },
    { left: 'tham_lang:10', external: ext('menh:liem_trinh', 'M3B1-liem_trinh (table row)', 223, '巳亥宮陷地，甲己丙戊生人福不耐久'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Bính/Mậu agree (福不耐久 both); same file.' },
    { left: 'tham_lang:12', external: ext('menh:vu_khuc', 'M3B1-vu_khuc-13 (wave 1a)', 189, '丑未宮入廟，與貪狼同度，戊辛生人大貴財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mậu agrees; the Vũ Khúc row does not name 火星.' },
];

// Packet-local disputes (none is resolved here; each stays visible until the owner decides).
export const PACKET_DISPUTES = [
    { id: 'M3W2C-DN-GRADE', kind: 'SOURCE_CONFLICT', state: 'OPEN', label: 'OWNER_DECISION_REQUIRED (D-1 adjacent)', lines: [164, 165, 166, 167, 168, 169, 170],
        topic: 'J2:164 夜生陷日生廟旺 grades Thái Dương by birth time; J2:165-170 (and the W2 profile) grade it by seat. Both are SOURCE_FACT. Their words differ (distinct under R15) for a day birth (廟旺) at Tí, Sửu, Tuất, Hợi (陷), Mùi, Thân (得地) and Dậu (和平), and for a night birth (陷) at Dần, Mão, Thìn, Tị, Ngọ (廟/旺), Mùi, Thân (得地) and Dậu (和平). They agree only for a day birth at Dần-Ngọ and a night birth at Tí, Sửu, Tuất, Hợi.',
        alternatives: ['SEAT_TABLE_GOVERNS (birth time ignored for grade leaves)', 'BIRTH_TIME_GOVERNS (every Thái Dương grade leaf needs day_night_birth)', 'COMBINED (both must agree; otherwise UNRESOLVED)', 'SEAT_HALF reading of 夜生/日生 (no conflict, but needs an undefined seat set)'],
        affects: ['thai_duong:02a', 'thai_duong:02b', 'thai_duong:04c', 'thai_duong:04d', 'thai_duong:02c', 'thai_duong:02d', 'thai_duong:06a', 'thai_duong:06b', 'thai_duong:08a', 'thai_duong:23b', 'every Thái Dương table row (seat labels)'] },
    { id: 'M3W2C-TA-SEAT-LABEL', kind: 'SOURCE_VARIANT', state: 'OPEN', label: 'SOURCE_VARIANT', lines: [258, 260],
        topic: 'Thái Âm at Dậu/Tuất/Hợi: the table J2:258 (and W2) writes 入廟; the male verse J2:260 writes 酉戌亥垣為得地. The QA layer (B10D18 record) writes 以酉戌亥子丑為得垣.',
        alternatives: ['TABLE_LABEL 入廟', 'VERSE_LABEL 得地'], affects: ['thai_am:10a', 'thai_am:11b'] },
    { id: 'M3W2C-TA-STEM-TEXT', kind: 'TEXT_ANOMALY', state: 'OPEN', label: 'UNRESOLVED', lines: [257],
        topic: 'J2:257 丁庚甲入生人: 入 has no reading in a stem list (possibly corrupt). The stems read are 丁 庚 甲; nothing is added or emended.', alternatives: ['AS_WRITTEN (丁庚甲)'], affects: ['thai_am:09'] },
];

export const UNITS = RAW_UNITS.map(applyExclusionRule);
export const RELATIONS = [
    ...AUTHORED_RELATIONS,
    ...UNITS.flatMap((u) => (u.exclusionRule?.included || []).map((a) => ({ left: u.id, right: a.ref.replace('M3:menh:', ''), type: 'qualifies', relationStatus: 'ENCODED_AS_EXCLUSION', peerEffect: 'NONE', basis: `J2:${a.line} is an ${u.exclusionRule.kind} arm (M3W1B-EX-DOMAIN: ${a.domains.join('/')} overlaps).` }))),
];
