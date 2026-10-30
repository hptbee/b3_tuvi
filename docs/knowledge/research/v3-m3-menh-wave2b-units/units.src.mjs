// Authored P2 STAR_PLACEMENT units for menh:liem_trinh and menh:that_sat (M3 Mệnh wave 2b).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Format: the wave 1b format (../v3-m3-menh-wave1b-units/units.src.mjs), reused helper for helper. Every tree node is
// built with an explicit origin wrapper (S, PC, PCw, SR, RU, RUA). The builder must refuse a node without one. A
// wrapper may carry `_alt`: recorded alternative readings of that node (contract §7.2) as a replacement subtree, or
// NEUTRAL (A2 NEUTRALIZE, side-aware). Each clause is a literal substring of its J2 line.
//
// Additions over wave 1b (each one is specified for the builder in SONNET_BUILD_SPEC.md):
//  - brightness leaves carry `_w`, the source word as written (入廟, 廟旺, 陷地, 落陷 …), so the D-1 seat-label
//    alternative is generated with source-bound semantics (OD-D1-D6 R12-R17), not with the wave-1 letter projection;
//  - table rows and seat-labelled prose carry `seatWord` (the grade word that labels the seat);
//  - RUA: a RESEARCH_UNRESOLVED placeholder with a recorded resolving alternative (e.g. 四墓 as 辰戌丑未);
//  - `existingEncoding.whichEntry` names the entry whose counter-clauses the existing SPECS exclusion uses;
//  - `tuHoaLeaves`: units whose tree names a Tứ Hóa star id get per-D-3-profile results on every witness.

export const NEUTRAL = { op: '__neutral' };
const ann = (o, c, n, alt) => { if (n._o) throw new Error(`origin already set on ${n.op}`); return { ...n, _o: o, ...(c && c.length ? { _c: c } : {}), ...(alt ? { _alt: alt } : {}) }; };
const S = (n) => ann('SOURCE_STATED', null, n);
const PC = (c, n, alt) => ann('PROJECT_CONVENTION', c, n, alt);
const PCw = (n) => ann('PROJECT_CONVENTION', null, n); // inside a convention subtree, no convention of its own
const SR = (c, n) => ann('SCHOOL_RULE', c, n);
const RU = (c, n, alt) => ann('RESEARCH_UNRESOLVED', c, n, alt);

const BRANCH = { Tí: 1, Sửu: 2, Dần: 3, Mão: 4, Thìn: 5, Tị: 6, Ngọ: 7, Mùi: 8, Thân: 9, Dậu: 10, Tuất: 11, Hợi: 12 };
const HOA = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const and = (...items) => ({ op: 'and', items });
const or = (...items) => ({ op: 'or', items });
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
// Brightness leaf: letters are the evaluator vocabulary (wave-1 authoring convention M/V/Đ/B/H); `_w` is the J2 word.
// The letters never stand in for a crosswalk: the D-1 alternative is generated from `_w` against the host's own
// J2 table (SEAT_LABELS below), word by word (OD-D1-D6 R15: 陷 ≠ 落陷, 不得地 and 利益 are separate grades).
const BRIGHT = (star, grades, word) => ({ ...SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star, grades }), _w: word });
// Placeholders use `formation` purely as the evaluator's placeholder class; they are never formation predicates.
const RUN = (conv, what) => ({ ...RU([conv], unres('formation')), _pf: what });
const RUA = (conv, what, alts) => ({ ...RU([conv], unres('formation'), alts), _pf: what });
const NEED = (predicate, what) => ({ ...S(unres('formation')), _need: predicate, _pf: what });
const hostLeaf = (s) => (HOA.has(s) ? SR(['SCH.TU_HOA'], sp(s)) : S(sp(s)));
const zoneLeaf = (ids, z = tp) => (ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], z(ids)) : S(z(ids)));
const sameLeaf = (ids) => (ids.length === 1 ? hostLeaf(ids[0]) : ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], { op: 'same_palace', target: 'menh', starIds: ids }) : S({ op: 'same_palace', target: 'menh', starIds: ids }));
const chunk = (xs) => { if (xs.length <= 8) return S(or(...xs)); const g = []; for (let i = 0; i < xs.length; i += 8) g.push(xs.length - i === 1 ? xs[i] : S(or(...xs.slice(i, i + 8)))); return S(or(...g)); };
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

// DSP-11: the single-member arm of a meeting is quorum/zone-open (CONVENTION_OPEN). RESOLVE_PLACEHOLDER_BOTH.
const singleArm = (list, z = tp) => PC(['DSP-11'], and(S(or(...list.map((s) => zoneLeaf([s], z)))), PCw(unres('formation'))), [
    { conv: 'DSP-11', id: 'RULED_ZONE_COUNTS', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: S(or(...list.map((s) => zoneLeaf([s], z)))) },
    { conv: 'DSP-11', id: 'RULED_ZONE_EXCLUDES', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: NEUTRAL },
]);
// Single-star meeting verbs (遇, 逢) in a condition: DSP-64 (zone unstated). opts.unreachable lists alternatives that can
// never MATCH on any chart for this star (A3): recorded in `inadmissible`, not generated.
const meetCond = (list, opts = {}) => {
    let alts = [
        { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
        { conv: 'DSP-64', id: 'ZONE_TAM_HOP', rewrite: 'ZONE_TO_TAM_HOP', replace: S(or(...list.map(hostLeaf), singleArm(list, th))) },
    ];
    const un = opts.unreachable || {};
    const inadm = alts.filter((a) => un[a.id]).map((a) => `${a.conv}/${a.id} on [${list.join(', ')}]: ${un[a.id]} (A3, not generated)`);
    alts = alts.filter((a) => !un[a.id]);
    return { ...PC(['DSP-64'], or(...list.map(hostLeaf), singleArm(list)), alts), ...(inadm.length ? { _inadm: inadm } : {}) };
};
const meetEX2 = (list) => PC(['EX-2'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'EX-2', id: 'NO_ZONE', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
]);
// DSP-59 (ML-1) quorum for a meeting list (會, 會合, 沖會, 相逢, 遇/逢 + list, 照沖, 湊合): >= 2 listed stars in the zone
// MATCH, exactly one UNRESOLVED, none NO_MATCH. Zone tam phương tứ chính unless 三合 is written. Exclusion side: the
// same quorum, with EX-2 ANY_SINGLE as the recorded alternative (wave 1b MEDIUM-6 practice).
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
// SCOPE-1 (R-P2-1, owner D-8a): a host-only generic clause. Solo: MATCH; co-hosted: UNRESOLVED until D-8a.
const SCOPE1 = (host) => PC(['SCOPE-1'], or(S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }), PCw(unres('formation'))), [
    { conv: 'SCOPE-1', id: 'REPLACE', rewrite: 'NOT_COMPUTABLE_YET (written out: solo gate)', replace: S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }) },
    { conv: 'SCOPE-1', id: 'ADD', rewrite: 'SOLO_GATE_REMOVE', replace: NEUTRAL },
]);
// B3-ADJ-v1-016: a bare 加 / 交加 list keeps host presence. DSP-12: a pair is read disjunctively; the conjunctive reading
// is recorded where it can hold.
const ADD_LIST = (list, opts = {}) => PC(['B3-ADJ-v1-016', ...(opts.pair ? ['DSP-12'] : [])], or(...list.map(hostLeaf)), [
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(...list.map(hostLeaf))), S(and(S(or(...list.map((s) => S(opp([s]))))), PCw(unres('formation')))))) },
    ...(opts.pair ? [{ conv: 'DSP-12', id: 'PAIR_CONJUNCTIVE', rewrite: 'PAIR_ALL_MEMBERS', replace: S(and(...list.map(hostLeaf))) }] : []),
]);
// A same-palace list (與…同 / 同在 / 有…同宮): DSP-12 disjunctive for host-presence triggers; the conjunctive readings
// are recorded alternatives (dropped where A3 makes them unreachable).
const SAME_ANY = (list, extra = []) => PC(['DSP-12'], or(...list.map(hostLeaf)), [
    { conv: 'DSP-12', id: 'ALL_MEMBERS', rewrite: 'PAIR_ALL_MEMBERS', replace: S(and(...list.map(hostLeaf))) }, ...extra,
]);
// M3W2B-ATT-CONT (packet-local, D-8; PVE): an elliptic or continuation clause carries the preceding clause's condition.
// Recorded alternative INDEPENDENT drops the carried node.
const ATTC = (inner, what) => ({ ...PC(['M3W2B-ATT-CONT'], and(inner), [{ conv: 'M3W2B-ATT-CONT', id: 'INDEPENDENT', rewrite: `NEUTRALIZE (${what})`, replace: NEUTRAL }]) });
// DSP-65 (權祿): a Quyền carrier and a 祿 star together; 祿 may be Hóa Lộc or Lộc Tồn; MATCH only where every reading
// holds, partial UNRESOLVED, none NO_MATCH (lead ruling, revision 7). Recorded alternative: DISJUNCTIVE.
const QUANLOC = () => PC(['DSP-65', 'B3-ADJ-v1-016'], or(
    S(and(hostLeaf('hoa_quyen'), hostLeaf('hoa_loc'), hostLeaf('loc_ton'))),
    S(and(S(or(hostLeaf('hoa_quyen'), hostLeaf('hoa_loc'), hostLeaf('loc_ton'))), PCw(unres('formation')))),
), [{ conv: 'DSP-65', id: 'DISJUNCTIVE', rewrite: 'QUORUM_HOST_ANY (權 or 祿, DSP-12 practice)', replace: S(or(hostLeaf('hoa_quyen'), hostLeaf('hoa_loc'), hostLeaf('loc_ton'))) }]);
// Exclusion wrappers.
const SEXARM = (sex, trigger) => PC(['DSP-58'], and(SEX(sex), trigger), [{ conv: 'DSP-58', id: 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE', replace: trigger }]);
const EX4 = (...arms) => PC(['EX-4'], or(...arms), [{ conv: 'EX-4', id: 'NOT_EXCLUSION', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const EX1 = (...arms) => PC(['EX-1'], or(...arms), [{ conv: 'EX-1', id: 'NO_TAIL', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);

// ---- Cell-specific operands
// 閑宮. J2:56-60 (定十二宮星辰落閑) lists the 閑宮 of eight stars: 七殺在辰亥為閑宮 (J2:58). It lists none for 廉貞.
// M3W2B-IDLE-DEF (packet-local, D-8): a Mệnh verse's 落閑宮 is the seat set J2:56-60 gives for that host. Recorded
// alternative OPEN_READING keeps it a placeholder (the list's scope and the meaning of 閑, Q-BR-01 part A, are open).
const IDLE_TS = () => PC(['M3W2B-IDLE-DEF'], br('Thìn', 'Hợi'), [
    { conv: 'M3W2B-IDLE-DEF', id: 'OPEN_READING', rewrite: 'PLACEHOLDER (落閑宮 not bound to J2:58)', replace: unres('formation') },
]);
const IDLE_LT = () => ({ ...RU(['RU.READING_OPEN', 'M3W2B-IDLE-DEF'], unres('formation'), [
    { conv: 'M3W2B-IDLE-DEF', id: 'LIST_EXHAUSTIVE', rewrite: 'REPLACE (J2:56-60 read as exhaustive: 廉貞 has no 閑宮, so the leaf is false)', replace: S({ op: 'not', item: S(sp('liem_trinh')) }) },
]), _pf: '落閑宮 for 廉貞: J2:56-60 (定十二宮星辰落閑) lists no 閑宮 for 廉貞; whether the list is exhaustive is open' });
// 四墓. J2 never defines the term; its 四墓 verses (Tham Lang J2:280-284) sit next to that entry's 辰戌 / 丑未 rows
// (J2:277-278), and J2:454/468 write 辰戌丑未 in full. Kept a placeholder; the usual reading is a recorded alternative.
const SIMU = () => RUA('RU.READING_OPEN', '四墓宮 (which four seats; J2 gives no definition)', [
    { conv: 'RU.READING_OPEN', id: 'FOUR_TOMBS_AS_THIN_TUAT_SUU_MUI', rewrite: 'RESOLVE_PLACEHOLDER (辰戌丑未)', replace: S(br('Thìn', 'Tuất', 'Sửu', 'Mùi')) },
]);
// 曲 in J2:232 廉貞貪破曲相逢. M3W2B-ABBREV-QU (packet-local, D-8): read as 文曲 (J2's 昌曲 abbreviation; J2 writes
// 武曲 in full in these entries). Recorded alternative VU_KHUC: 武曲. Under it the quorum gains a member that always
// sits in Liêm Trinh's tam hợp (geometry).
const QU_QUORUM = (ex) => PC(['M3W2B-ABBREV-QU'], and(quorum(['tham_lang', 'pha_quan', 'van_khuc'], false, { exclusion: ex })), [
    { conv: 'M3W2B-ABBREV-QU', id: 'VU_KHUC', rewrite: 'MEMBER_REPLACE (曲 = 武曲)', replace: quorum(['tham_lang', 'pha_quan', 'vu_khuc'], false, { exclusion: ex }) },
]);
// J2:349 不喜壬癸午戌生人. M3W2B-STEM-BRANCH-LIST (packet-local, D-8): read disjunctively (a Nhâm or Quý stem, or a
// Ngọ or Tuất year branch). Recorded alternative YEAR_PILLAR: 壬午 / 壬戌 only (癸 cannot pair with 午 or 戌).
const YEARLIST = () => PC(['M3W2B-STEM-BRANCH-LIST'], or(STEM('Nhâm', 'Quý'), NEED('birth_year_branch', '午戌生人 (year branch Ngọ or Tuất)')), [
    { conv: 'M3W2B-STEM-BRANCH-LIST', id: 'YEAR_PILLAR', rewrite: 'REPLACE (壬午 / 壬戌 year pillars)', replace: S(and(STEM('Nhâm'), NEED('birth_year_branch', '午戌 year branch with stem 壬'))) },
]);
// J2:349 安命寅亥子午宮 against J2:357 七殺寅申子午宮 (SOURCE_VARIANT within the entry). M3W2B-SEAT-VARIANT (D-8): kept
// as written; the recorded alternative THAN_FOR_HOI reads the J2:357 seats (in-source support: J2:354 丁己 at 寅申,
// J2:355 壬 at 亥).
const SEATS_07 = () => PC(['M3W2B-SEAT-VARIANT'], br('Dần', 'Hợi', 'Tí', 'Ngọ'), [
    { conv: 'M3W2B-SEAT-VARIANT', id: 'THAN_FOR_HOI', rewrite: 'REPLACE (寅申子午, as J2:357)', replace: S(br('Dần', 'Thân', 'Tí', 'Ngọ')) },
]);
// J2:362 貪宿逢: Tham Lang is always in Thất Sát's tam hợp and never in its palace (geometry).
const THAM_UNREACHABLE = { ZONE_HOST: 'Tham Lang never shares Thất Sát\'s palace' };
// J2:359 巨宿羊陀: Cự Môn never enters Thất Sát's tam phương tứ chính, Kình and Đà never share a palace and never both
// sit in tam hợp (they are two palaces apart).
const CU_KINH_DA_UNREACHABLE = {
    ALL_MEMBERS: '巨門 never enters Thất Sát\'s tam phương tứ chính',
    ZONE_HOST: 'no two of 巨門, 擎羊, 陀羅 can share Thất Sát\'s palace (巨門 never there; Kình and Đà never together)',
    ZONE_TAM_HOP: 'no two of them can sit in Thất Sát\'s tam hợp (巨門 never; Kình and Đà are two palaces apart)',
};

// ---- Counter-condition triggers (exclusion arms; M3W2B-EX-DOMAIN)
const LT_25 = (ex) => S(and(IDLE_LT(), quorum(['tham_lang', 'pha_quan', 'kinh_duong', 'hoa_tinh', 'hoa_ky'], false, { exclusion: ex })));
const LT_26A = () => S(and(BRIGHT('liem_trinh', ['H'], '落陷'), IDLE_LT()));
const LT_28 = (ex) => S(and(QU_QUORUM(ex), ADD_LIST(['da_la', 'hoa_tinh'], { pair: true })));
const TS_05 = () => RUN('RU.MARKER', '空亡 (落空亡: Tuần/Triệt or Thiên Không/Địa Không; marker predicate refused, SP-01)');
const TS_08B = (ex) => S(and(quorum(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], false, { exclusion: ex }), BRIGHT('that_sat', ['H'], '陷地')));
const TS_09B = (ex) => S(and(BRIGHT('that_sat', ['H'], '陷地'), quorum(['kinh_duong', 'hoa_tinh'], false, { exclusion: ex })));
const TS_17A = () => BRIGHT('that_sat', ['H'], '陷地');
const TS_20 = (ex) => S(and(meetCond(['tham_lang'], { unreachable: THAM_UNREACHABLE }), quorum(['hoa_tinh', 'da_la'], false, { exclusion: ex })));

// ---- M3W2B-EX-DOMAIN (packet-local, D-8): the wave 1b arm-selection rule (M3W1B-EX-DOMAIN), restated for this
// packet without change. An own-entry adverse (or MIXED) clause is an EX-4 arm of a favourable table row, or an EX-1
// arm of a favourable clause in the same verse block or sentence, only when (a) its verdict domains overlap the
// clause's domains and (b) its conditions can hold on the same chart (seat, stem, sex). Grade words are not used to
// refuse an arm (a grade is undecided under D-1). Every other catalog clause is listed in exclusionRule.notIncluded.
const CATALOG = {
    LT_TABLE: { kind: 'EX-4', arms: [
        { ref: 'liem_trinh:02', line: 219, domains: ['CHARACTER'] },
        { ref: 'liem_trinh:05', line: 219, domains: ['WELLBEING'] },
        { ref: 'liem_trinh:06', line: 219, domains: ['CHARACTER', 'MORALITY'], seats: ['Mão', 'Dậu'] },
        { ref: 'liem_trinh:07', line: 219, domains: ['KIN', 'VOCATION'], seats: ['Tị', 'Hợi'] },
        { ref: 'liem_trinh:09', line: 219, domains: ['WEALTH', 'FORTUNE'], seats: ['Tí', 'Ngọ', 'Mão', 'Dậu'], stems: ['Bính'] },
        { ref: 'liem_trinh:10b', line: 219, domains: ['FORTUNE', 'WELLBEING'], stems: ['Bính', 'Mậu'] },
        { ref: 'liem_trinh:11a', line: 219, domains: ['FORTUNE'], seats: ['Tị', 'Hợi'], stems: ['Bính'] },
        { ref: 'liem_trinh:11b', line: 219, domains: ['FORTUNE'], seats: ['Tị', 'Hợi'], stems: ['Giáp'] },
        { ref: 'liem_trinh:13', line: 219, domains: ['HEALTH'] },
        { ref: 'liem_trinh:21', line: 223, domains: ['FORTUNE'], seats: ['Tị', 'Hợi'], stems: ['Giáp', 'Kỷ', 'Bính', 'Mậu'] },
        { ref: 'liem_trinh:25', line: 228, domains: ['WEALTH', 'STATUS', 'WELLBEING'], sex: 'male', tree: () => LT_25(true) },
        { ref: 'liem_trinh:26a', line: 229, domains: ['HEALTH', 'FORTUNE'], sex: 'male', tree: LT_26A },
        { ref: 'liem_trinh:26b', line: 229, domains: ['LONGEVITY', 'DEATH'], sex: 'male' },
        { ref: 'liem_trinh:28', line: 232, domains: ['MORALITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], sex: 'female', tree: () => LT_28(true) },
    ] },
    LT_MALE: { kind: 'EX-1', arms: [
        { ref: 'liem_trinh:25', line: 228, domains: ['WEALTH', 'STATUS', 'WELLBEING'], sex: 'male', tree: () => LT_25(true) },
        { ref: 'liem_trinh:26a', line: 229, domains: ['HEALTH', 'FORTUNE'], sex: 'male', tree: LT_26A },
        { ref: 'liem_trinh:26b', line: 229, domains: ['LONGEVITY', 'DEATH'], sex: 'male' },
    ] },
    LT_FEMALE: { kind: 'EX-1', arms: [{ ref: 'liem_trinh:28', line: 232, domains: ['MORALITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], sex: 'female', tree: () => LT_28(true) }] },
    TS_TABLE: { kind: 'EX-4', arms: [
        { ref: 'that_sat:02', line: 349, domains: ['CHARACTER'] },
        { ref: 'that_sat:05', line: 349, domains: ['STATUS', 'CHARACTER'], tree: TS_05, placeholderArm: true },
        { ref: 'that_sat:06b', line: 349, domains: ['KIN', 'HEALTH'] },
        { ref: 'that_sat:07b', line: 349, domains: ['FORTUNE'], seats: ['Dần', 'Hợi', 'Tí', 'Ngọ'], stems: ['Nhâm', 'Quý', 'Giáp', 'Bính', 'Mậu', 'Canh'] },
        { ref: 'that_sat:08b', line: 349, domains: ['HEALTH', 'STATUS', 'WEALTH'], tree: () => TS_08B(true) },
        { ref: 'that_sat:09b', line: 349, domains: ['KIN', 'STATUS', 'MORALITY'], sex: 'female', tree: () => TS_09B(true) },
        { ref: 'that_sat:17a', line: 358, domains: ['FORTUNE', 'WELLBEING'], sex: 'male', tree: TS_17A },
        { ref: 'that_sat:17b', line: 358, domains: ['LONGEVITY', 'DEATH'], sex: 'male' },
        { ref: 'that_sat:18', line: 359, domains: ['HEALTH', 'VOCATION'], sex: 'male' },
        { ref: 'that_sat:19', line: 361, domains: ['CHARACTER', 'CHILDREN', 'MARRIAGE', 'WELLBEING'], sex: 'female' },
        { ref: 'that_sat:20', line: 362, domains: ['STATUS', 'MORALITY', 'MARRIAGE'], sex: 'female', tree: () => TS_20(true) },
    ] },
    // Sentence catalogs (EX-1 within one prose sentence; wave 1b CM_SENTENCE_07 practice).
    LT_SENT_10: { kind: 'EX-1', arms: [{ ref: 'liem_trinh:10b', line: 219, domains: ['FORTUNE', 'WELLBEING'], stems: ['Bính', 'Mậu'] }] },
    TS_SENT_07: { kind: 'EX-1', arms: [{ ref: 'that_sat:07b', line: 349, domains: ['FORTUNE'], stems: ['Nhâm', 'Quý', 'Giáp', 'Bính', 'Mậu', 'Canh'] }] },
    TS_SENT_08: { kind: 'EX-1', arms: [{ ref: 'that_sat:08b', line: 349, domains: ['HEALTH', 'STATUS', 'WEALTH'], tree: () => TS_08B(true) }] },
    TS_SENT_09: { kind: 'EX-1', arms: [{ ref: 'that_sat:09b', line: 349, domains: ['KIN', 'STATUS', 'MORALITY'], sex: 'female', tree: () => TS_09B(true) }] },
    TS_MALE: { kind: 'EX-1', arms: [
        { ref: 'that_sat:17a', line: 358, domains: ['FORTUNE', 'WELLBEING'], sex: 'male', tree: TS_17A },
        { ref: 'that_sat:17b', line: 358, domains: ['LONGEVITY', 'DEATH'], sex: 'male' },
        { ref: 'that_sat:18', line: 359, domains: ['HEALTH', 'VOCATION'], sex: 'male' },
    ] },
};
const BRANCH_NAMES = Object.fromEntries(Object.entries(BRANCH).map(([k, v]) => [v, k]));
function applyExclusionRule(u) {
    if (!u.ex) return u;
    const cat = CATALOG[u.ex];
    const items = u.condition.items.flatMap((i) => (i.op === 'and' && i.items.length === 1 ? [i.items[0]] : [i]));
    const seats = items.filter((i) => i.op === 'branch').flatMap((i) => i.branchIds.map((b) => BRANCH_NAMES[b]));
    const stems = items.filter((i) => i.op === 'birth_stem').flatMap((i) => i.stems);
    const sex = items.find((i) => i.op === 'native_sex')?.sex ?? null;
    const included = [], notIncluded = [], arms = [];
    for (const a of cat.arms) {
        if (a.ref === u.id) continue;
        const why = [];
        if (!a.domains.some((d) => u.domains.includes(d))) why.push(`domains ${a.domains.join('/')} do not overlap ${u.domains.join('/')}`);
        if (a.seats && seats.length && !a.seats.some((s) => seats.includes(s))) why.push(`seats ${a.seats.join('/')} cannot hold with ${seats.join('/')}`);
        if (a.stems && stems.length && !a.stems.some((s) => stems.includes(s))) why.push(`stems ${a.stems.join('/')} cannot hold with ${stems.join('/')}`);
        if (a.sex && sex && a.sex !== sex) why.push(`sex ${a.sex} cannot hold with ${sex}`);
        if (why.length) { notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: why.join('; ') }); continue; }
        if (!a.tree) throw new Error(`${u.id}: arm ${a.ref} selected but has no encodable trigger`);
        included.push({ ref: `M3:menh:${a.ref}`, line: a.line, domains: a.domains });
        let trig = a.tree();
        // M-3a: a pure-placeholder arm (no determinate operand) carries an alternative that shows it together instead.
        if (a.placeholderArm) trig = PC(['M3W2B-EX-DOMAIN'], and(trig), [{ conv: 'M3W2B-EX-DOMAIN', id: 'PLACEHOLDER_ARM_SHOWN_TOGETHER', rewrite: 'NEUTRALIZE (a pure-placeholder arm is shown together, not used as an exclusion)', replace: NEUTRAL }]);
        arms.push(a.sex && !sex ? SEXARM(a.sex, trig) : trig);
    }
    const exclusion = arms.length ? (cat.kind === 'EX-4' ? EX4(...arms) : EX1(...arms)) : null;
    return { ...u, exclusion, exclusionRule: { convention: 'M3W2B-EX-DOMAIN', kind: cat.kind, catalog: u.ex, included, notIncluded } };
}

// ---- D-1: each host's own J2 Mệnh table, as written (raw labels; overlay 閑 from J2:56-60). These are the same cells
// as profile w2-iztro-juan2 v1 (backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json, content sha256
// f5bfb1c5…99555) for these two stars; the builder checks that equality. Used only to generate the recorded
// SCH.BRIGHTNESS alternatives (school rule, never a decisive convention); nothing here binds a profile (OD-D1-D6).
export const SEAT_LABELS = {
    liem_trinh: { lines: [220, 221, 222, 223, 224, 225], overlayLine: null, seats: {
        Tí: { label: '和平' }, Ngọ: { label: '和平' }, Mão: { label: '和平' }, Dậu: { label: '和平' }, Dần: { label: '和平' }, Thân: { label: '入廟' },
        Tị: { label: '陷地' }, Hợi: { label: '陷地' }, Thìn: { label: '利益' }, Tuất: { label: '利益' }, Sửu: { label: '利益' }, Mùi: { label: '利益' } } },
    that_sat: { lines: [350, 351, 352, 353, 354, 355], overlayLine: 58, seats: {
        Tí: { label: '旺地' }, Ngọ: { label: '旺地' }, Mão: { label: '旺地' }, Dậu: { label: '旺地' }, Thìn: { label: '入廟', overlay: ['閑'] }, Tuất: { label: '入廟' },
        Sửu: { label: '入廟' }, Mùi: { label: '入廟' }, Dần: { label: '入廟' }, Thân: { label: '入廟' }, Tị: { label: '和平' }, Hợi: { label: '和平', overlay: ['閑'] } } },
};
// Which printed labels a source word names (inside J2 only; INF-W2-FOLD-01 folds 入廟→廟, 旺地→旺, 陷地/陷宮→陷,
// 和平→平和). A word absent here is outside the profile vocabulary: its leaf stays UNRESOLVED (落陷: OD-D1-D6 R15).
export const WORD_LABELS = {
    入廟: ['入廟'], 廟: ['入廟'], 廟旺: ['入廟', '旺地'], 旺: ['旺地'], 旺地: ['旺地'], 陷: ['陷地'], 陷地: ['陷地'], 陷宮: ['陷地'],
    和平: ['和平'], 利益: ['利益'], 不入廟: { not: ['入廟'] },
};

const SEAT_LABEL_NOTE = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the row labels the seat; it is not a brightness leaf. Its D-1 reading as a condition is generated with source-bound semantics (SCH.BRIGHTNESS/GRADE_AS_CONDITION_SOURCE_BOUND); other profiles (T1) stay not computable.';
const TABLE_DISPUTES = ['DSP-29'];

const RAW_UNITS = [
    // ===================================================== Liêm Trinh (廉貞), J2:219-232
    {
        id: 'liem_trinh:02', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-02', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '為人身長體壯，眼露神光，眉毛中大克骨亦露，性硬浮蕩，好忿爭',
        gloss: 'Tall and sturdy, eyes showing a bright gleam, prominent brows and bones; stubborn and unsettled, fond of quarrels.',
        glossVi: 'Người cao lớn, thân thể tráng kiện, mắt lộ thần quang, lông mày và xương lộ; tính cứng, phù đãng, hay giận tranh.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (性硬浮蕩，好忿爭)', domains: ['CHARACTER'],
        condition: S(and(HOST('liem_trinh'), SCOPE1('liem_trinh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only generic opening: SCOPE-1. Liêm Trinh is solo only at Dần/Thân (geometry), so the clause is APPLIES there and UNRESOLVED at the ten co-hosted seats until D-8a.',
    },
    {
        id: 'liem_trinh:03a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-03', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '入廟武職貴',
        gloss: 'In a temple seat: noble in military office.', glossVi: 'Nhập miếu: võ chức hiển quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴)', domains: ['STATUS', 'OFFICE', 'VOCATION'],
        condition: S(and(HOST('liem_trinh'), SCOPE1('liem_trinh'), BRIGHT('liem_trinh', ['M'], '入廟'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Grade-keyed: UNRESOLVED while D-1 is open. In J2\'s own Liêm Trinh table only Thân is 入廟 (J2:222), a solo seat, so under the source-bound alternative the clause is APPLIES at Thân and DOES_NOT_APPLY elsewhere (every other seat is graded with another word).',
    },
    {
        id: 'liem_trinh:03b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-03', split: 'b', layer: 'PROSE', kind: 'MEETING',
        clause: '遇府相左右有科權祿存同宮富貴',
        gloss: 'Meeting Thiên Phủ, Thiên Tướng, Tả Phù and Hữu Bật, with Hóa Khoa, Hóa Quyền or Lộc Tồn in the same palace: rich and noble.',
        glossVi: 'Gặp Thiên Phủ, Thiên Tướng, Tả Phù, Hữu Bật, lại có Khoa, Quyền, Lộc Tồn đồng cung: phú quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('liem_trinh'), ATTC(BRIGHT('liem_trinh', ['M'], '入廟'), 'the 遇 clause read without the preceding 入廟'),
            quorum(['thien_phu', 'thien_tuong', 'ta_phu', 'huu_bat']), SAME_ANY(['hoa_khoa', 'hoa_quyen', 'loc_ton']))),
        exclusion: null, encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'DSP-59', 'DSP-64', 'DSP-12', 'D-8 (M3W2B-ATT-CONT)'],
        inadmissible: ['DSP-65 (權祿 as one convention): not applicable; the text writes 科權祿存, and 祿存 names Lộc Tồn explicitly (no bare 祿).'],
        notes: 'Two readings of attachment: the 遇 clause continues 入廟 (chosen, the narrower condition: PVE, M3W2B-ATT-CONT) or stands alone (INDEPENDENT, recorded). 遇 + list is a meeting list (DSP-59 quorum, zone unstated DSP-64; wave 1a practice). 有…同宮 is a same-palace list (DSP-12 disjunctive; ALL_MEMBERS recorded). Geometry: 府 and 相 are both in Liêm Trinh\'s tam phương tứ chính at Tí/Ngọ, Dần/Thân and Thìn/Tuất; only 相 at Mão/Dậu, only 府 at Sửu/Mùi, neither at Tị/Hợi. Hóa Khoa and Hóa Quyền keep the D-3 guard; per-profile results are on every witness.',
    },
    {
        id: 'liem_trinh:04', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-04', layer: 'PROSE', kind: 'MEETING',
        clause: '逢昌曲七殺立武功',
        gloss: 'Meeting Văn Xương, Văn Khúc and Thất Sát: achieves military merit.', glossVi: 'Gặp Văn Xương, Văn Khúc, Thất Sát: lập võ công.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (立武功)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(HOST('liem_trinh'), quorum(['van_xuong', 'van_khuc', 'that_sat']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-12'],
        notes: 'Meeting list (逢 + list: DSP-59 quorum, zone DSP-64). 昌曲 is a pair (DSP-12). Plan tag SCOPE-1 not applied: the clause has its own operands (wave 1b practice for operand-conditioned clauses). Geometry: Thất Sát is in Liêm Trinh\'s zone at Sửu/Mùi (same palace), Mão/Dậu and Tị/Hợi (tam hợp) and Thìn/Tuất (opposite); never at Tí/Ngọ or Dần/Thân.',
    },
    {
        id: 'liem_trinh:05', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-05', layer: 'PROSE', kind: 'CO_STAR',
        clause: '與擎羊同是非日有',
        gloss: 'With Kình Dương in the same palace: disputes every day.', glossVi: 'Cùng Kình Dương đồng cung: thị phi ngày nào cũng có.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (是非日有)', domains: ['WELLBEING'],
        condition: S(and(HOST('liem_trinh'), HOST('kinh_duong'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: '與…同 is the same palace (host presence). No seat, no stem: a determinate co-star clause.',
    },
    {
        id: 'liem_trinh:06', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-06', layer: 'PROSE', kind: 'CO_STAR',
        clause: '破軍火鈴同，狗悻狼心',
        gloss: 'With Phá Quân and Hỏa Tinh or Linh Tinh in the same palace: a cruel, wolfish heart.', glossVi: 'Cùng Phá Quân, Hỏa, Linh đồng cung: lòng dạ tàn nhẫn như chó sói.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (狗悻狼心)', domains: ['CHARACTER', 'MORALITY'],
        condition: S(and(HOST('liem_trinh'), PC(['DSP-12', 'PVE'], and(HOST('pha_quan'), S(or(HOST('hoa_tinh'), HOST('linh_tinh')))), [
            { conv: 'DSP-12', id: 'ANY_MEMBER', rewrite: 'LIST_ANY (Phá Quân, Hỏa or Linh)', replace: S(or(HOST('pha_quan'), HOST('hoa_tinh'), HOST('linh_tinh'))) },
            { conv: 'DSP-12', id: 'ALL_MEMBERS', rewrite: 'LIST_ALL (Phá Quân, Hỏa and Linh)', replace: S(and(HOST('pha_quan'), HOST('hoa_tinh'), HOST('linh_tinh'))) },
        ]))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12'],
        notes: '同 is the same palace. Chosen: Phá Quân and the pair 火鈴 read disjunctively (DSP-12; PVE for the list structure). Geometry: Phá Quân shares Liêm Trinh\'s palace only at Mão/Dậu. OD-INTERP-02: kept whole.',
    },
    {
        id: 'liem_trinh:07', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-07', layer: 'PROSE', kind: 'SEAT_LABELLED_PROSE', seatLabel: '陷宮', seatWord: '陷宮',
        clause: '巳亥陷宮棄祖孤單，巧藝僧道軍旅之流',
        gloss: 'At Tị or Hợi, a fallen seat: leaves the ancestral home, solitary; of the artisan, monastic or military kind.',
        glossVi: 'Ở Tị, Hợi là hãm cung: bỏ tổ, cô đơn; thuộc hạng thợ khéo, tăng đạo, quân ngũ.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (棄祖孤單)', domains: ['KIN', 'VOCATION'],
        condition: S(and(HOST('liem_trinh'), BR('Tị', 'Hợi'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'],
        inadmissible: ['SCOPE-1: the clause names the seats Tị/Hợi, where Tham Lang always co-hosts; a solo gate can never hold there (A3), so no SCOPE-1 node (wave 1b cu_mon:17 precedent).'],
        notes: 'The prose names the seats and labels them 陷宮, matching the table row J2:223 (巳亥宮陷地): seat-label precedent extended to prose. The vocations scope the statement and are never condition nodes (wave 1a 僧道 practice). One unit: the two verdicts share one condition.',
    },
    {
        id: 'liem_trinh:08a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-08', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六甲生人命坐寅申者上格',
        gloss: 'Giáp births with Mệnh at Dần or Thân: a top pattern.', glossVi: 'Người sinh năm Giáp, Mệnh tọa Dần, Thân: thượng cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (上格)', domains: ['STATUS', 'FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Dần', 'Thân'), STEM('Giáp'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Dần/Thân are Liêm Trinh\'s solo seats. Agrees with the table rows J2:222 (Giáp 貴格 at both seats).',
    },
    {
        id: 'liem_trinh:08b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-08', split: 'b', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '丁己生人次之',
        gloss: 'Đinh and Kỷ births (at the same seats): next to it.', glossVi: 'Người sinh năm Đinh, Kỷ (cùng vị trí): kém hơn một bậc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (次之: second to 上格)', domains: ['STATUS', 'FORTUNE'],
        condition: S(and(HOST('liem_trinh'), ATTC(BR('Dần', 'Thân'), 'the stem clause read at any seat'), STEM('Đinh', 'Kỷ'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (M3W2B-ATT-CONT)'],
        notes: '次之 names no seat; it is read on the preceding 命坐寅申 (M3W2B-ATT-CONT; INDEPENDENT recorded and decisive off Dần/Thân).',
    },
    {
        id: 'liem_trinh:09', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-09', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六丙生人命坐子午卯酉，橫發橫破不耐久',
        gloss: 'Bính births with Mệnh at Tí, Ngọ, Mão or Dậu: sudden rise and sudden ruin, not lasting.', glossVi: 'Người sinh năm Bính, Mệnh tọa Tý, Ngọ, Mão, Dậu: hoạnh phát hoạnh phá, không bền.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (橫發 / 橫破不耐久)', domains: ['WEALTH', 'FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Tí', 'Ngọ', 'Mão', 'Dậu'), STEM('Bính'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Co-hosts are fixed by the seats (Thiên Tướng at Tí/Ngọ, Phá Quân at Mão/Dậu) and the clause names the seats, so no co-host scope arises. Bính is silent in the table rows J2:220/221 (no relation). Agrees with Phá Quân J2:370 甲庚丙生人不耐久 at Mão/Dậu.',
    },
    {
        id: 'liem_trinh:10a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-10', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六甲生人命坐四墓宮，財官格',
        gloss: 'Giáp births with Mệnh in a four-tomb seat: a wealth-and-office pattern.', glossVi: 'Người sinh năm Giáp, Mệnh tọa tứ mộ: cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('liem_trinh'), SIMU(), STEM('Giáp'))), ex: 'LT_SENT_10',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (四墓)'],
        notes: '四墓 has no definition in J2 (plan predicateNeeds four_tombs_definition): a placeholder, never filled from general knowledge. The usual reading 辰戌丑未 is a recorded alternative and decisive. Under it the clause agrees with J2:224 (Thìn/Tuất, Giáp 財官格).',
    },
    {
        id: 'liem_trinh:10b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-10', split: 'b', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '若丙戊生人招非有成敗',
        gloss: 'If Bính or Mậu births (in a four-tomb seat): invites trouble, success and failure.', glossVi: 'Nếu người sinh năm Bính, Mậu (ở tứ mộ): chuốc thị phi, có thành có bại.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (招非 / 有成敗)', domains: ['FORTUNE', 'WELLBEING'],
        condition: S(and(HOST('liem_trinh'), ATTC(SIMU(), 'the stem clause read at any seat'), STEM('Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (四墓)', 'D-8 (M3W2B-ATT-CONT)'],
        notes: '若 continues the 四墓 seat (M3W2B-ATT-CONT). Rule E: under the 辰戌丑未 reading, Bính/Mậu at Sửu/Mùi meets the favourable rows J2:225 and J2:353 (加吉星財官格) with an opposite stem-pattern verdict: live peer (unruled).',
    },
    {
        id: 'liem_trinh:11a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-11', split: 'a', layer: 'PROSE', kind: 'CO_STAR',
        clause: '若與昌曲忌星同在巳亥宮，六丙生人有禍',
        gloss: 'If with Văn Xương, Văn Khúc or the Kỵ star in the same palace at Tị or Hợi: Bính births meet calamity.', glossVi: 'Nếu cùng Xương, Khúc, Kỵ tinh đồng cung ở Tị, Hợi: người sinh năm Bính có họa.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (有禍)', domains: ['FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Tị', 'Hợi'), SAME_ANY(['van_xuong', 'van_khuc', 'hoa_ky'], [
            { conv: 'DSP-12', id: 'PAIR_THEN_KY', rewrite: 'LIST_REGROUP ((昌 or 曲) and 忌)', replace: S(and(S(or(HOST('van_xuong'), HOST('van_khuc'))), hostLeaf('hoa_ky'))) },
            { conv: 'RU.READING_OPEN', id: 'HOST_KY_NOT_COUNTED', rewrite: 'LIST_REPLACE (the host\'s own Hóa Kỵ is not 與忌星同在; for Bính births no other Kỵ can be in Mệnh, so only 昌 / 曲 remain)', replace: S(or(HOST('van_xuong'), HOST('van_khuc'))) },
        ]), STEM('Bính'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12', 'D-3'],
        notes: 'Structural fact, every registered D-3 profile: for Bính births Liêm Trinh itself carries Hóa Kỵ, so the 忌 member is always in Mệnh; whether the host\'s own transformation counts as 與忌星同在 is a reading question (recorded, not decided). Under the guard the Kỵ leaf is UNRESOLVED; per-profile results are on every witness. Tham Lang always co-hosts at Tị/Hợi.',
    },
    {
        id: 'liem_trinh:11b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-11', split: 'b', layer: 'PROSE', kind: 'CO_STAR',
        clause: '六甲生人亦不宜也',
        gloss: 'Giáp births (under the same condition) are not suited either.', glossVi: 'Người sinh năm Giáp (cùng điều kiện) cũng không hợp.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (亦不宜)', domains: ['FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Tị', 'Hợi'), PC(['DSP-12'], or(HOST('van_xuong'), HOST('van_khuc'), hostLeaf('hoa_ky'))), STEM('Giáp'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12', 'D-3'],
        inadmissible: ['DSP-12/ALL_MEMBERS and DSP-12/PAIR_THEN_KY: for Giáp births Hóa Kỵ sits on Thái Dương in every registered D-3 profile, and Thái Dương never shares Liêm Trinh\'s palace, so any reading that requires 忌 can never MATCH (A3, not generated).'],
        notes: '亦 carries the preceding condition explicitly (SOURCE_STATED; no convention needed). Under the disjunctive reading only 昌 or 曲 can satisfy the list for Giáp births.',
    },
    {
        id: 'liem_trinh:12', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-12', layer: 'PROSE', kind: 'YEAR_SEAT',
        clause: '未申生人命居未申宮，化祿逢吉富貴必矣',
        gloss: 'Mùi- and Thân-year births with Mệnh at Mùi or Thân, with Hóa Lộc and meeting auspicious stars: surely rich and noble.',
        glossVi: 'Người sinh năm Mùi, Thân, Mệnh cư Mùi, Thân, có Hóa Lộc lại gặp cát tinh: tất phú quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴必矣)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('liem_trinh'), BR('Mùi', 'Thân'), NEED('birth_year_branch', '未申生人 (year branch Mùi or Thân)'), hostLeaf('hoa_loc'), RUN('RU.UNDEFINED_SET', '吉 (逢吉: which auspicious stars)'))),
        exclusion: null, encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 birth_year_branch', 'D-3', 'RU.UNDEFINED_SET (吉)'],
        notes: 'The year branch is chart data (chart.lunar.chiName, recorded as observed.yearBranch) but has no evaluator op: PREDICATE_UNSUPPORTED. 化祿 is read as Hóa Lộc in Mệnh (D-3 guard); for Giáp births it is Liêm Trinh\'s own Lộc in every profile, and a Thân year has a yang stem (Giáp among them). 吉 is undefined.',
    },
    {
        id: 'liem_trinh:13', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-13', layer: 'PROSE', kind: 'MEETING',
        clause: '若在諸宮逢羊陀火鈴化忌沖破，主殘疾',
        gloss: 'If in any palace it meets Kình, Đà, Hỏa, Linh or Hóa Kỵ clashing: disability (traditional image).', glossVi: 'Nếu ở các cung gặp Kình, Đà, Hỏa, Linh, Hóa Kỵ xung phá: chủ tàn tật (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (主殘疾)', domains: ['HEALTH'],
        condition: S(and(HOST('liem_trinh'), quorum(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'D-3'],
        notes: '逢…沖破 + list: DSP-59 quorum, zone DSP-64 (wave 1a 遇…沖破 practice). 諸宮 means at any seat: no branch leaf. Rule G: a traditional image, never a prediction.',
    },
    {
        id: 'liem_trinh:14a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-14', split: 'a', layer: 'PROSE', kind: 'UNDEFINED_SET',
        clause: '女命三合吉拱主封贈',
        gloss: 'A woman\'s chart with auspicious stars embracing from the trine: honours conferred.', glossVi: 'Mệnh nữ, tam hợp có cát tinh củng chiếu: chủ được phong tặng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (主封贈)', domains: ['STATUS'],
        condition: S(and(SEX('female'), HOST('liem_trinh'), RUN('RU.UNDEFINED_SET', '吉 (三合吉拱: which auspicious stars, in the tam hợp)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉)'],
        notes: '女命 is written in the prose (SOURCE_STATED sex gate). 三合 names the zone; 吉 is undefined, never filled from a roster. Rule E: a live peer of the female verse J2:232 (STATUS, opposite polarity; unruled).',
    },
    {
        id: 'liem_trinh:14b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-14', split: 'b', layer: 'PROSE', kind: 'UNDEFINED_SET',
        clause: '雖惡殺沖破不為下局',
        gloss: '(A woman\'s chart) even if malefics clash: not a low pattern.', glossVi: '(Mệnh nữ) dù ác sát xung phá cũng không thành hạ cục.',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (不為下局: a negated adverse grade, a mitigation)', domains: ['STATUS'],
        condition: S(and(SEX('female'), HOST('liem_trinh'), RUN('RU.UNDEFINED_SET', '惡殺 (沖破: which malefics, which zone)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (惡殺)'],
        notes: 'Same sentence as 女命 (sex carried, SOURCE_STATED). A concessive mitigation. Rule E finding: it runs against the female verse J2:232 (貪破曲 + 陀火 → 極賤庸) on overlapping malefic conditions: live peer, a within-entry tension kept visible (not ruled).',
    },
    {
        id: 'liem_trinh:14c', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-14', split: 'c', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '若入廟逢化祿剛烈機巧，清秀，旺夫益子',
        gloss: '(A woman\'s chart) in a temple seat meeting Hóa Lộc: firm and clever, refined, prospering husband and children.',
        glossVi: '(Mệnh nữ) nếu nhập miếu gặp Hóa Lộc: cương liệt, cơ xảo, thanh tú, vượng phu ích tử.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (旺夫益子)', domains: ['CHARACTER', 'MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('liem_trinh'), BRIGHT('liem_trinh', ['M'], '入廟'), meetCond(['hoa_loc']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'DSP-64', 'DSP-11'],
        notes: 'The sentence opens with 女命 (sex carried; 旺夫 agrees). 逢化祿: single-star meeting (DSP-64). For Giáp births the Lộc is Liêm Trinh\'s own in every profile. Under the source-bound alternative 入廟 is Thân only.',
    },
    {
        id: 'liem_trinh:15a', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-15', split: 'a', layer: 'PROSE', kind: 'UNDEFINED_SET',
        clause: '僧道加吉拱，有師號',
        gloss: 'For monks and Taoists, with auspicious stars added and embracing: a master\'s title.', glossVi: 'Tăng đạo, gia cát tinh củng chiếu: có danh hiệu sư.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (有師號)', domains: ['VOCATION', 'STATUS'],
        condition: S(and(HOST('liem_trinh'), RUN('RU.UNDEFINED_SET', '吉 (加吉拱: which auspicious stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉)'],
        notes: '僧道 scopes the statement and is not a condition node (wave 1a practice).',
    },
    {
        id: 'liem_trinh:15b', host: 'liem_trinh', line: 219, plan: 'M3B1-liem_trinh-15', split: 'b', layer: 'PROSE', kind: 'CO_STAR',
        clause: '此星最喜天相同宮能化其惡',
        gloss: 'This star most likes Thiên Tướng in the same palace, which can transform its harm.', glossVi: 'Sao này thích nhất Thiên Tướng đồng cung, có thể hóa giải cái ác của nó.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (最喜, 化其惡)', domains: ['CHARACTER', 'FORTUNE'],
        condition: S(and(HOST('liem_trinh'), HOST('thien_tuong'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Thiên Tướng shares Liêm Trinh\'s palace only at Tí/Ngọ. The mitigation names no specific clause, so it is not encoded as an exclusion of the adverse character clauses; Rule E records it against liem_trinh:02 (live peer, unruled). Same family as Thiên Tướng J2:312 天相又能化廉貞之惡 (wave 1b thien_tuong:04c).',
    },
    // ---- branch table J2:220-225
    {
        id: 'liem_trinh:16', host: 'liem_trinh', line: 220, plan: 'M3B1-liem_trinh-16', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatWord: '和平',
        clause: '子午宮和平，與天相同度，丁己甲生人財官格',
        gloss: 'Tí/Ngọ, a level seat, with Thiên Tướng: Đinh, Kỷ, Giáp births form a wealth-and-office pattern.', glossVi: 'Cung Tý, Ngọ bình hòa, đồng độ Thiên Tướng: người sinh năm Đinh, Kỷ, Giáp được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('liem_trinh'), BR('Tí', 'Ngọ'), HOST('thien_tuong'), STEM('Đinh', 'Kỷ', 'Giáp'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with the Thiên Tướng row J2:314 (Đinh, Kỷ, Giáp agree; Quý only there).`,
    },
    {
        id: 'liem_trinh:17', host: 'liem_trinh', line: 221, plan: 'M3B1-liem_trinh-17', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatWord: '和平',
        clause: '卯酉宮和平，與破軍同度，乙辛癸生人吉',
        gloss: 'Mão/Dậu, a level seat, with Phá Quân: Ất, Tân, Quý births are fortunate.', glossVi: 'Cung Mão, Dậu bình hòa, đồng độ Phá Quân: người sinh năm Ất, Tân, Quý cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (吉)', domains: ['FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Mão', 'Dậu'), HOST('pha_quan'), STEM('Ất', 'Tân', 'Quý'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with the Phá Quân row J2:370 (wave 1a pha_quan:13, 乙辛癸 利: agree). Phá Quân's own label there is 陷地: a different host's grade, not a conflict under source-bound reading.`,
    },
    {
        id: 'liem_trinh:18', host: 'liem_trinh', line: 222, plan: 'M3B1-liem_trinh-18', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatWord: '和平',
        clause: '寅宮和平，甲庚己生人貴格',
        gloss: 'Dần, a level seat: Giáp, Canh, Kỷ births form a noble pattern.', glossVi: 'Cung Dần bình hòa: người sinh năm Giáp, Canh, Kỷ được quý cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴格)', domains: ['STATUS'],
        condition: S(and(HOST('liem_trinh'), BR('Dần'), STEM('Giáp', 'Canh', 'Kỷ'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} J2:222 names Dần and Thân in two sentences with different labels and stems; each is its own unit.`,
    },
    {
        id: 'liem_trinh:19', host: 'liem_trinh', line: 222, plan: 'M3B1-liem_trinh-19', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatWord: '入廟',
        clause: '申宮入廟甲庚戊生人貴格',
        gloss: 'Thân, a temple seat: Giáp, Canh, Mậu births form a noble pattern.', glossVi: 'Cung Thân nhập miếu: người sinh năm Giáp, Canh, Mậu được quý cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴格)', domains: ['STATUS'],
        condition: S(and(HOST('liem_trinh'), BR('Thân'), STEM('Giáp', 'Canh', 'Mậu'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: SEAT_LABEL_NOTE,
    },
    {
        id: 'liem_trinh:20', host: 'liem_trinh', line: 222, plan: 'M3B1-liem_trinh-20', split: 'a', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatWord: '入廟', seatText: '申宮入廟',
        clause: '丙生人次之',
        gloss: 'Thân: Bính births come next.', glossVi: 'Cung Thân: người sinh năm Bính kém hơn một bậc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (次之: second to 貴格)', domains: ['STATUS'],
        condition: S(and(HOST('liem_trinh'), ATTC(BR('Thân'), 'the 丙 verdict read at any seat'), STEM('Bính'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} The verdict names no seat; it carries the 申宮 seat of the same sentence (M3W2B-ATT-CONT; INDEPENDENT recorded). The plan row joins it with the 甲庚戊 verdict (row 19); this unit is that row's 丙 part only (split a; seatText).`,
    },
    {
        id: 'liem_trinh:21', host: 'liem_trinh', line: 223, plan: 'M3B1-liem_trinh-21', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地', seatWord: '陷地',
        clause: '巳亥宮陷地，甲己丙戊生人福不耐久',
        gloss: 'Tị/Hợi, a fallen seat: Giáp, Kỷ, Bính, Mậu births have fortune that does not last.', glossVi: 'Cung Tị, Hợi hãm địa: người sinh năm Giáp, Kỷ, Bính, Mậu phúc không bền.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (福 / 不耐久)', domains: ['FORTUNE'],
        condition: S(and(HOST('liem_trinh'), BR('Tị', 'Hợi'), STEM('Giáp', 'Kỷ', 'Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        inadmissible: ['SCOPE-1: Tham Lang always co-hosts at Tị/Hợi and the row does not name it (plan cohostUnstatedTableClauses); a solo gate can never hold there (A3), so no SCOPE-1 node (wave 1b cu_mon:17 precedent).'],
        notes: `${SEAT_LABEL_NOTE} A MIXED row takes no EX-4 exclusion. Shown with the Tham Lang row J2:276 (丙戊壬生人為福不耐久: Bính, Mậu agree).`,
    },
    {
        id: 'liem_trinh:22', host: 'liem_trinh', line: 224, plan: 'M3B1-liem_trinh-22', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '利益', seatWord: '利益',
        clause: '辰戌宮利益，與天府同度，甲庚生人財官格',
        gloss: 'Thìn/Tuất, a beneficial seat, with Thiên Phủ: Giáp and Canh births form a wealth-and-office pattern.', glossVi: 'Cung Thìn, Tuất lợi ích, đồng độ Thiên Phủ: người sinh năm Giáp, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('liem_trinh'), BR('Thìn', 'Tuất'), HOST('thien_phu'), STEM('Giáp', 'Canh'))), ex: 'LT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-22', 'DSP-29'],
        existingEncoding: { candidateId: 'CSI-v1-thien_phu-menh-11', relation: 'SAME_LOCATOR', primary: 'J2:224', whichEntry: 'thien_phu', specsExclusionAlternative: true, alsoRef001Unit: true,
            note: 'J2:224 is the primary locator of CSI-v1-thien_phu-menh-11 (starId thien_phu, sourceEntry liem_trinh, SOURCE_DISPUTED; also a Ref001 star-specs.json unit). Same condition tree (Liêm Trinh with Thiên Phủ at Thìn/Tuất, Giáp/Canh). Exclusion forms differ: the SPECS candidate uses the Thiên Phủ entry (J2:237 羊陀火鈴會合 quorum; J2:246 male 空劫); this unit uses the Liêm Trinh entry (EX-4). Both kept: this exclusion, and the SPECS one as EX-4/WHICH_ENTRY_THIEN_PHU. Which entry governs is D-8. Migrate (H-P1-3) and add this cell\'s anchor; do not encode twice.' },
        notes: `${SEAT_LABEL_NOTE} DSP-22: the Thiên Phủ row J2:242 lists 甲庚壬 (Nhâm only there; silence is not conflict). Live cross-entry peer: Thiên Phủ J2:237 如亥卯未辰酉宮安命者，甲庚生人不貴 reaches Thiên Phủ at Thìn with Giáp/Canh (MX-05 in SPECS): a classical conflict kept CONTESTED.`,
    },
    {
        id: 'liem_trinh:23', host: 'liem_trinh', line: 225, plan: 'M3B1-liem_trinh-23', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '利益', seatWord: '利益',
        clause: '丑未宮利益，與七殺同度，加吉星財官格',
        gloss: 'Sửu/Mùi, a beneficial seat, with Thất Sát: with auspicious stars added, a wealth-and-office pattern.', glossVi: 'Cung Sửu, Mùi lợi ích, đồng độ Thất Sát: gia cát tinh thì được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('liem_trinh'), BR('Sửu', 'Mùi'), HOST('that_sat'), RUN('RU.UNDEFINED_SET', '吉星 (加吉星: which auspicious stars)'))), ex: 'LT_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1 (seat label)', 'RU.UNDEFINED_SET (吉星)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} The Thất Sát row J2:353 states the same pair and verdict (that_sat:13); its label is 入廟 for Thất Sát, here 利益 for Liêm Trinh: each grades its own host.`,
    },
    // ---- 男命 verses J2:227-229 (heading J2:226)
    {
        id: 'liem_trinh:24', host: 'liem_trinh', line: 227, plan: 'M3B1-liem_trinh-24', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '廉貞守命亦非常，賦性巍巍誌氣強，格故鼎新官大貴，為官清顯姓名香',
        gloss: 'Liêm Trinh guarding Mệnh is out of the ordinary: a lofty nature and strong will; the pattern renews, high office; clean, eminent and well known.',
        glossVi: 'Liêm Trinh thủ Mệnh cũng phi thường: tính khí cao vời, chí khí mạnh; cách cục đổi mới, làm quan lớn, thanh liêm hiển đạt, danh thơm.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (官大貴, 姓名香)', domains: ['STATUS', 'OFFICE', 'CHARACTER'],
        condition: S(and(SEX('male'), HOST('liem_trinh'), SCOPE1('liem_trinh'))), ex: 'LT_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: '男命 heading J2:226 (SOURCE_STATED gate, DSP-58 ruling). Host-only generic verse: SCOPE-1. EX-1 arm J2:228 (STATUS overlaps; M3W2B-EX-DOMAIN); J2:229 shares no domain. Rule E: live peer of liem_trinh:02 (CHARACTER, opposite polarity) and liem_trinh:06.',
    },
    {
        id: 'liem_trinh:25', host: 'liem_trinh', line: 228, plan: 'M3B1-liem_trinh-25', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '廉貞坐命落閑宮，貪破羊火忌相逢，縱有財官也不美，平生何以得從容',
        gloss: 'Liêm Trinh in Mệnh in an idle palace, meeting Tham Lang, Phá Quân, Kình Dương, Hỏa Tinh, Hóa Kỵ: even with wealth and office not good; how could life be at ease.',
        glossVi: 'Liêm Trinh tọa Mệnh lạc nhàn cung, gặp Tham, Phá, Kình, Hỏa, Kỵ: dù có tài quan cũng không đẹp, cả đời sao được thong dong.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (也不美, 何以得從容)', domains: ['WEALTH', 'STATUS', 'WELLBEING'],
        condition: S(and(SEX('male'), HOST('liem_trinh'), IDLE_LT(), quorum(['tham_lang', 'pha_quan', 'kinh_duong', 'hoa_tinh', 'hoa_ky']))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (落閑宮)', 'DSP-59', 'DSP-64', 'D-3'],
        notes: 'Plan predicateNeeds idle_palace_definition is answered in part by J2:56-60 (定十二宮星辰落閑), which the plan did not cite: it lists 閑宮 for eight stars and none for 廉貞. So 落閑宮 has no source seat for Liêm Trinh: a placeholder (never NO_MATCH); the exhaustive-list reading is the recorded alternative M3W2B-IDLE-DEF/LIST_EXHAUSTIVE (the clause then never applies). 相逢 + list: DSP-59 quorum. Geometry: at Tị/Hợi Tham Lang shares the palace and Phá Quân is in tam hợp, so the quorum always MATCHes there.',
    },
    {
        id: 'liem_trinh:26a', host: 'liem_trinh', line: 229, plan: 'M3B1-liem_trinh-26', split: 'a', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '廉貞落陷入閑宮，吉曜相逢也有兇，腰足災殘難脫厄',
        gloss: 'Liêm Trinh fallen and in an idle palace: even meeting auspicious stars there is misfortune; harm to waist and feet, hard to escape (traditional image).',
        glossVi: 'Liêm Trinh lạc hãm vào nhàn cung: gặp cát tinh cũng có hung; eo chân tai tàn khó thoát ách (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (也有兇, 腰足災殘)', domains: ['HEALTH', 'FORTUNE'],
        condition: S(and(SEX('male'), HOST('liem_trinh'), BRIGHT('liem_trinh', ['H'], '落陷'), IDLE_LT())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (落閑宮)'],
        notes: '落陷 is J2\'s word here; J2\'s Liêm Trinh table writes 陷地 (Tị/Hợi). The two are never equated (OD-D1-D6 R15): 落陷 is outside the w2-iztro-juan2 vocabulary, so the source-bound alternative keeps the leaf UNRESOLVED. 吉曜相逢 is concessive (not a condition). Rule G.',
    },
    {
        id: 'liem_trinh:26b', host: 'liem_trinh', line: 229, plan: 'M3B1-liem_trinh-26', split: 'b', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '更加惡殺命該終',
        gloss: '(The same) with malefics added: life comes to its end (traditional image).', glossVi: '(Như trên) lại thêm ác sát: mệnh phải chung (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (命該終)', domains: ['LONGEVITY', 'DEATH'],
        condition: S(and(SEX('male'), HOST('liem_trinh'), ATTC(S(and(BRIGHT('liem_trinh', ['H'], '落陷'), IDLE_LT())), 'the 更加 hemistich read without the 落陷 / 閑宮 condition'), RUN('RU.UNDEFINED_SET', '惡殺 (更加: which malefics)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (落閑宮)', 'RU.UNDEFINED_SET (惡殺)', 'D-8 (M3W2B-ATT-CONT)'],
        notes: '更 continues the line (M3W2B-ATT-CONT). Rule G: a classical image of death, never a prediction (contract §12; OD-INTERP-02 keeps it whole).',
    },
    // ---- 女命 verses J2:231-232 (heading J2:230)
    {
        id: 'liem_trinh:27', host: 'liem_trinh', line: 231, plan: 'M3B1-liem_trinh-27', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '女人身命值廉貞，內政清廉格局新，諸吉拱照無殺破，定教封贈在青春',
        gloss: 'A woman whose Thân and Mệnh meet Liêm Trinh: clean household rule, a fresh pattern; with auspicious stars embracing and no sát or breaking, surely honoured in youth.',
        glossVi: 'Đàn bà Thân Mệnh gặp Liêm Trinh: việc nhà thanh liêm, cách cục mới; các cát tinh củng chiếu, không sát phá, ắt được phong tặng lúc tuổi xanh.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (封贈)', domains: ['STATUS', 'CHARACTER'],
        condition: S(and(SEX('female'), HOST('liem_trinh'), NEED('body_palace', '身命值廉貞 (Thân and Mệnh, or Thân holding Liêm Trinh)'),
            RUN('RU.UNDEFINED_SET', '諸吉拱照 (which auspicious stars; 拱照 zone)'), RUN('RU.READING_OPEN', '無殺破 (殺: undefined sát set; 破: 破軍 or 沖破)'))), ex: 'LT_FEMALE',
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'RU.UNDEFINED_SET (諸吉)', 'RU.READING_OPEN (無殺破)'],
        notes: '女命 heading J2:230. 在青春 is a timing image inside a natal verse (timing NATAL; not a time-limit clause). EX-1 arm J2:232 (STATUS overlaps).',
    },
    {
        id: 'liem_trinh:28', host: 'liem_trinh', line: 232, plan: 'M3B1-liem_trinh-28', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '廉貞貪破曲相逢，陀火交加極賤庸，定主刑夫並克子，只好偏房娼婢容',
        gloss: 'Liêm Trinh meeting Tham Lang, Phá Quân and 曲, with Đà La and Hỏa Tinh added: utterly low; surely harms husband and children; fit only as a concubine, courtesan or maid (traditional image).',
        glossVi: 'Liêm Trinh gặp Tham, Phá, Khúc, thêm Đà, Hỏa: cực kỳ hèn kém; ắt hình phu khắc tử; chỉ làm thiên phòng, xướng tì (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (極賤庸, 刑夫並克子)', domains: ['MORALITY', 'MARRIAGE', 'CHILDREN', 'STATUS'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('liem_trinh'), QU_QUORUM(false), ADD_LIST(['da_la', 'hoa_tinh'], { pair: true }))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-12', 'B3-ADJ-v1-016', 'D-8 (M3W2B-ABBREV-QU)'],
        notes: '女命 heading J2:230. 曲 is read as 文曲 (M3W2B-ABBREV-QU); the 武曲 reading is recorded and decisive (Vũ Khúc is always in Liêm Trinh\'s tam hợp). 相逢 + list: DSP-59 quorum. 陀火交加: a bare 加 pair (host presence, B3-ADJ-v1-016; DSP-12 conjunctive recorded). OD-INTERP-02: kept whole; Rule G.',
    },

    // ===================================================== Thất Sát (七殺), J2:349-362
    {
        id: 'that_sat:02', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-02', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '為人目大性急，喜怒無常，作事進退沈吟',
        gloss: 'Large eyes, quick temper, moods without constancy, hesitant in affairs.', glossVi: 'Người mắt to, tính nóng, hỉ nộ thất thường, làm việc tiến thoái trầm ngâm.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (性急，喜怒無常)', domains: ['CHARACTER'],
        condition: S(and(HOST('that_sat'), SCOPE1('that_sat'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only generic opening: SCOPE-1. Thất Sát is solo at Tí/Ngọ, Dần/Thân and Thìn/Tuất (geometry).',
    },
    {
        id: 'that_sat:03a', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-03', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '廟旺有謀略',
        gloss: 'In a temple or strong seat: has strategy.', glossVi: 'Miếu vượng: có mưu lược.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (有謀略)', domains: ['CHARACTER'],
        condition: S(and(HOST('that_sat'), SCOPE1('that_sat'), BRIGHT('that_sat', ['M', 'V'], '廟旺'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Grade-keyed. J2\'s own Thất Sát table grades ten seats 入廟 or 旺地 (Tị/Hợi are 和平); Thìn and Hợi carry the 閑 overlay (J2:58), so under the source-bound alternative Thìn is UNRESOLVED (R12 set rule) and Hợi DOES_NOT_APPLY.',
    },
    {
        id: 'that_sat:03b', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-03', split: 'b', layer: 'PROSE', kind: 'MEETING',
        clause: '遇紫微掌生殺之權，武職最利',
        gloss: 'Meeting Tử Vi: holds the power of life and death; most favoured in military office.', glossVi: 'Gặp Tử Vi: nắm quyền sinh sát, võ chức rất lợi.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (掌生殺之權, 最利)', domains: ['STATUS', 'OFFICE', 'VOCATION'],
        condition: S(and(HOST('that_sat'), ATTC(BRIGHT('that_sat', ['M', 'V'], '廟旺'), 'the 遇紫微 clause read without the preceding 廟旺'), meetCond(['tu_vi']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'DSP-64', 'DSP-11', 'D-8 (M3W2B-ATT-CONT)'],
        notes: '遇: single-star meeting (DSP-64). The clause continues 廟旺 (M3W2B-ATT-CONT, PVE); INDEPENDENT is recorded. Geometry: Tử Vi shares Thất Sát\'s palace only at Tị/Hợi (graded 和平, so the carried 廟旺 fails there under the source-bound alternative), and is in its zone at Dần/Thân (opposite), Mão/Dậu and Sửu/Mùi (tam hợp). The opening 遇帝為權 (identity row 01) restates it as a star attribute.',
    },
    {
        id: 'that_sat:04', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-04', layer: 'PROSE', kind: 'MEETING',
        clause: '加左右昌曲魁鉞會合，位至極品',
        gloss: 'With Tả, Hữu, Xương, Khúc, Khôi, Việt added and meeting: rank reaches the highest.', glossVi: 'Thêm Tả Hữu, Xương Khúc, Khôi Việt hội hợp: địa vị đến cực phẩm.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (位至極品)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(HOST('that_sat'), quorum(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-12'],
        notes: '會合 + list: DSP-59 quorum, zone DSP-64. Three pairs (左右, 昌曲, 魁鉞: DSP-12). A new sentence: 廟旺 is not carried. Plan tag SCOPE-1 not applied (operand-conditioned).',
    },
    {
        id: 'that_sat:05', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-05', layer: 'PROSE', kind: 'MARKER',
        clause: '落空亡無威力',
        gloss: 'Falling into the void: no might.', glossVi: 'Lạc không vong: không có uy lực.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (無威力)', domains: ['STATUS', 'CHARACTER'],
        condition: S(and(HOST('that_sat'), TS_05())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.MARKER (空亡)'],
        notes: '空亡 is a marker operand (Tuần/Triệt or a 空 star): RU.MARKER (marker predicate refused, SP-01); plan predicateNeeds void_marker_definition. Through M3W2B-EX-DOMAIN it is an EX-4 arm of every STATUS table row, which therefore stays UNRESOLVED until 空亡 is defined (the NOT_EXCLUSION alternative shows the row alone).',
    },
    {
        id: 'that_sat:06a', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-06', split: 'a', layer: 'PROSE', kind: 'UNDEFINED_SET',
        clause: '遇兇曜於生鄉，定為屠宰',
        gloss: 'Meeting malefic stars in the 生鄉: surely a butcher.', glossVi: 'Gặp hung diệu ở sinh hương: ắt làm nghề đồ tể.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a vocation without a cát/hung word)', domains: ['VOCATION'],
        condition: S(and(HOST('that_sat'), RUN('RU.UNDEFINED_SET', '兇曜 (which malefic stars)'), RUN('RU.READING_OPEN', '生鄉 (the birthplace region, not chart data; or the 長生 seat of the star\'s element)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (兇曜)', 'RU.READING_OPEN (生鄉)'],
        notes: 'Plan class NOT_COMPUTABLE (birthplace_region). 生鄉 has two readings, one outside chart data; both stay open. The vocation is the statement, never a condition.',
    },
    {
        id: 'that_sat:06b', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-06', split: 'b', layer: 'PROSE', kind: 'UNDEFINED_SET',
        clause: '會刑囚傷克',
        gloss: 'Meeting 刑 and 囚: harm and clashing with kin (traditional image).', glossVi: 'Hội hình, tù: thương khắc (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷克)', domains: ['KIN', 'HEALTH'],
        condition: S(and(HOST('that_sat'), RUN('RU.READING_OPEN', '刑囚 (囚 = 廉貞 by J2:219 囚星; 刑 unidentified; 會 quorum and zone)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (刑囚)'],
        conditionEvidence: [{ line: 219, text: '囚星', role: '廉貞 is named 囚星 in its own identity clause' }],
        notes: 'Not carried from 06a (a new verb). J2 itself names 廉貞 囚星 (J2:219); 刑 is not identified in these entries (Kình Dương is 化氣為刑 at J2:453, another entry: not bound here). Geometry: Liêm Trinh is in Thất Sát\'s zone at Sửu/Mùi, Mão/Dậu, Tị/Hợi and Thìn/Tuất. Rule G.',
    },
    {
        id: 'that_sat:07a', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-07', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '安命寅亥子午宮，丁己生人合局',
        gloss: 'Mệnh at Dần, Hợi, Tí or Ngọ: Đinh and Kỷ births fit the pattern.', glossVi: 'An Mệnh tại Dần, Hợi, Tý, Ngọ: người sinh năm Đinh, Kỷ hợp cục.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (合局)', domains: ['FORTUNE'],
        condition: S(and(HOST('that_sat'), SEATS_07(), STEM('Đinh', 'Kỷ'))), ex: 'TS_SENT_07',
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: 'Kept as written: 寅亥子午. The male verse J2:357 writes 寅申子午 (SOURCE_VARIANT within the entry; no emendation): M3W2B-SEAT-VARIANT records THAN_FOR_HOI. Sentence catalog: 不喜壬癸午戌生人 shares FORTUNE but cannot hold with Đinh/Kỷ (exclusionRule.notIncluded). Tử Vi always co-hosts at Hợi, named by the seat. Agrees with the rows J2:350 (Đinh, Kỷ at Tí/Ngọ) and J2:354 (Đinh, Kỷ at Dần).',
    },
    {
        id: 'that_sat:07b', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-07', split: 'b', layer: 'PROSE', kind: 'YEAR_SEAT',
        clause: '不喜壬癸午戌生人',
        gloss: '(At the same seats) not favoured: births of Nhâm or Quý years, or of Ngọ or Tuất years.', glossVi: '(Cùng vị trí) không ưa: người sinh năm Nhâm, Quý, hoặc năm Ngọ, Tuất.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不喜)', domains: ['FORTUNE'],
        condition: S(and(HOST('that_sat'), ATTC(SEATS_07(), 'the verdict read at any seat'), YEARLIST())), exclusion: null,
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 birth_year_branch', 'D-8 (M3W2B-STEM-BRANCH-LIST)'],
        notes: 'The verdict names no seat and carries the sentence\'s 安命寅亥子午宮 (M3W2B-ATT-CONT; seat variant M3W2B-SEAT-VARIANT). 午戌 are year branches (birth_year_branch: PREDICATE_UNSUPPORTED). Ngọ and Tuất are yang branches, so the branch arm can only hold for yang stems. Rule E finding: at Hợi it runs against the row J2:355 (丙戊壬生人財官格): Nhâm is named by both, and Bính/Mậu with a Ngọ/Tuất year are named by both under the chosen reading: live peer (stem-pattern verdicts; unruled).',
    },
    {
        id: 'that_sat:07c', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-07', split: 'c', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '六丙六戊生人中平',
        gloss: '(At the same seats) Bính and Mậu births: middling.', glossVi: '(Cùng vị trí) người sinh năm Bính, Mậu: trung bình.',
        valence: 'NEUTRAL', valenceBasis: 'SOURCE_WORDING (中平)', domains: ['FORTUNE'],
        condition: S(and(HOST('that_sat'), ATTC(SEATS_07(), 'the verdict read at any seat'), STEM('Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: 'Carries the sentence\'s seats (M3W2B-ATT-CONT; seat variant M3W2B-SEAT-VARIANT). A degree disagreement with J2:355 (Bính, Mậu 財官格 at Hợi): not opposite polarity, shown together (finding).',
    },
    {
        id: 'that_sat:08a', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-08', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '辰宮安命六庚生人吉利',
        gloss: 'Mệnh at Thìn, Canh births: fortunate and favourable.', glossVi: 'An Mệnh tại Thìn, người sinh năm Canh: cát lợi.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (吉利)', domains: ['FORTUNE'],
        condition: S(and(HOST('that_sat'), BR('Thìn'), STEM('Canh'))), ex: 'TS_SENT_08',
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: 'Thìn is a solo seat. It is also a 閑宮 of Thất Sát (J2:58) and graded 入廟 (J2:352); the clause names no grade. Sentence catalog (EX-1): the same sentence\'s 羊陀火鈴沖會，又在陷地… (08b) shares no domain with 吉利 (FORTUNE), so it is not an arm (exclusionRule.notIncluded); under LITERAL_EX4 it would be, and Thìn is a 閑 seat where 陷地 stays open (Q-BR-01 A). Hence D-8, not READY.',
    },
    {
        id: 'that_sat:08b', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-08', split: 'b', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '羊陀火鈴沖會，又在陷地殘疾下局，雖富貴不耐久',
        gloss: 'With Kình, Đà, Hỏa, Linh clashing and meeting, and in a fallen seat as well: disability, a low pattern; even if rich and noble, not lasting (traditional image).',
        glossVi: 'Kình Đà Hỏa Linh xung hội, lại ở hãm địa: tàn tật, hạ cục; dù phú quý cũng không bền (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (殘疾下局, 不耐久)', domains: ['HEALTH', 'STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), TS_08B(false))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'DSP-59', 'DSP-64'],
        notes: '又在陷地 sets its own seat condition, so 辰宮 / 六庚 are not carried. J2\'s Thất Sát table grades no seat 陷: the word has no referent in the host\'s own table, so under source-bound brightness the leaf is UNRESOLVED (OD-D1-D6 R13; Q-BR-01 part B group G1), never NO_MATCH. Rule G.',
    },
    {
        id: 'that_sat:09a', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-09', split: 'a', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '女人入廟加權祿，旺夫益子',
        gloss: 'A woman, in a temple seat, with Quyền and Lộc added: prospers husband and children.', glossVi: 'Đàn bà nhập miếu, gia Quyền Lộc: vượng phu ích tử.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (旺夫益子)', domains: ['MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('that_sat'), BRIGHT('that_sat', ['M'], '入廟'), QUANLOC())), ex: 'TS_SENT_09',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-3', 'DSP-65', 'B3-ADJ-v1-016'],
        notes: '女人 is written (SOURCE_STATED sex gate). 權祿 follows DSP-65 (Quyền carrier and a 祿 star; 祿 Hóa Lộc or Lộc Tồn; intersection); DISJUNCTIVE recorded. Bare 加: host presence.',
    },
    {
        id: 'that_sat:09b', host: 'that_sat', line: 349, plan: 'M3B1-that_sat-09', split: 'b', layer: 'PROSE', kind: 'GRADE_MEETING',
        clause: '陷地遇羊火，則以傷克下賤論',
        gloss: '(A woman) in a fallen seat meeting Kình Dương and Hỏa Tinh: judged harmed, clashing with kin, low (traditional image).', glossVi: '(Đàn bà) hãm địa gặp Kình, Hỏa: luận là thương khắc, hạ tiện (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷克下賤)', domains: ['KIN', 'STATUS', 'MORALITY'],
        condition: S(and(SEX('female'), HOST('that_sat'), TS_09B(false))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'DSP-59', 'DSP-64'],
        notes: 'Same sentence as 女人 (sex carried). 遇 + list: DSP-59 quorum. 陷地 has no referent in J2\'s Thất Sát table (as that_sat:08b). OD-INTERP-02: kept whole.',
    },
    // ---- branch table J2:350-355
    {
        id: 'that_sat:10', host: 'that_sat', line: 350, plan: 'M3B1-that_sat-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地', seatWord: '旺地',
        clause: '子午宮旺地，丁己甲生人財官格',
        gloss: 'Tí/Ngọ, a strong seat: Đinh, Kỷ, Giáp births form a wealth-and-office pattern.', glossVi: 'Cung Tý, Ngọ vượng địa: người sinh năm Đinh, Kỷ, Giáp được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Tí', 'Ngọ'), STEM('Đinh', 'Kỷ', 'Giáp'))), ex: 'TS_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Solo seat. Live peer that_sat:07b for Giáp births with a Ngọ/Tuất year (unruled).`,
    },
    {
        id: 'that_sat:11', host: 'that_sat', line: 351, plan: 'M3B1-that_sat-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地', seatWord: '旺地',
        clause: '卯酉宮旺地，與武曲同度，乙辛生人福厚財官格',
        gloss: 'Mão/Dậu, a strong seat, with Vũ Khúc: Ất and Tân births have ample fortune and a wealth-and-office pattern.', glossVi: 'Cung Mão, Dậu vượng địa, đồng độ Vũ Khúc: người sinh năm Ất, Tân phúc dày, cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福厚財官格)', domains: ['FORTUNE', 'STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Mão', 'Dậu'), HOST('vu_khuc'), STEM('Ất', 'Tân'))), ex: 'TS_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with the Vũ Khúc row J2:185 (wave 1a vu_khuc:09: 乙辛 財官格, agree; Vũ Khúc's own label there is 利益). Live cross-entry co-host peer (CO-1 pattern): Vũ Khúc J2:183 更遇廉貞破軍羊忌空劫沖破下局 under its carried 陷地.`,
    },
    {
        id: 'that_sat:12', host: 'that_sat', line: 352, plan: 'M3B1-that_sat-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatWord: '入廟',
        clause: '辰戌宮入廟，加吉星財官格',
        gloss: 'Thìn/Tuất, a temple seat: with auspicious stars added, a wealth-and-office pattern.', glossVi: 'Cung Thìn, Tuất nhập miếu: gia cát tinh thì được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Thìn', 'Tuất'), RUN('RU.UNDEFINED_SET', '吉星 (加吉星: which auspicious stars)'))), ex: 'TS_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1 (seat label)', 'RU.UNDEFINED_SET (吉星)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Thìn also carries the 閑 overlay (J2:58), so the source-bound grade-as-condition alternative is UNRESOLVED at Thìn (R12) and MATCH at Tuất.`,
    },
    {
        id: 'that_sat:13', host: 'that_sat', line: 353, plan: 'M3B1-that_sat-13', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatWord: '入廟',
        clause: '丑未宮入廟，與廉貞同度，加吉星財官格',
        gloss: 'Sửu/Mùi, a temple seat, with Liêm Trinh: with auspicious stars added, a wealth-and-office pattern.', glossVi: 'Cung Sửu, Mùi nhập miếu, đồng độ Liêm Trinh: gia cát tinh thì được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Sửu', 'Mùi'), HOST('liem_trinh'), RUN('RU.UNDEFINED_SET', '吉星 (加吉星: which auspicious stars)'))), ex: 'TS_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1 (seat label)', 'RU.UNDEFINED_SET (吉星)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Same pair and verdict as J2:225 (liem_trinh:23).`,
    },
    {
        id: 'that_sat:14', host: 'that_sat', line: 354, plan: 'M3B1-that_sat-14', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatWord: '入廟',
        clause: '寅申宮入廟，甲庚丁己生人財官格',
        gloss: 'Dần/Thân, a temple seat: Giáp, Canh, Đinh, Kỷ births form a wealth-and-office pattern.', glossVi: 'Cung Dần, Thân nhập miếu: người sinh năm Giáp, Canh, Đinh, Kỷ được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Dần', 'Thân'), STEM('Giáp', 'Canh', 'Đinh', 'Kỷ'))), ex: 'TS_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Solo seat. Live peer that_sat:07b at Dần for Giáp/Canh births with a Ngọ/Tuất year (unruled).`,
    },
    {
        id: 'that_sat:15', host: 'that_sat', line: 355, plan: 'M3B1-that_sat-15', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatWord: '和平',
        clause: '巳亥宮和平，與紫微同度，丙戊壬生人財官格',
        gloss: 'Tị/Hợi, a level seat, with Tử Vi: Bính, Mậu, Nhâm births form a wealth-and-office pattern.', glossVi: 'Cung Tị, Hợi bình hòa, đồng độ Tử Vi: người sinh năm Bính, Mậu, Nhâm được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('that_sat'), BR('Tị', 'Hợi'), HOST('tu_vi'), STEM('Bính', 'Mậu', 'Nhâm'))), ex: 'TS_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-22', 'DSP-29'],
        existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-24', relation: 'SAME_LOCATOR', primary: 'J2:355', whichEntry: 'tu_vi', specsExclusionAlternative: true, alsoRef001Unit: false,
            note: 'J2:355 is the primary locator of CSI-v1-tu_vi-menh-24 (starId tu_vi, sourceEntry that_sat, ELIGIBLE_CONTEXTUAL_CANDIDATE). Same condition tree (Thất Sát with Tử Vi at Tị/Hợi, Bính/Mậu/Nhâm). Its exclusion uses the Tử Vi entry (J2:135/137/139 male quorum 羊陀火鈴; J2:127 sát arm); this unit uses the Thất Sát entry (EX-4). Both kept: the SPECS one as EX-4/WHICH_ENTRY_TU_VI. Which entry governs is D-8. Migrate (H-P1-3); do not encode twice.' },
        notes: `${SEAT_LABEL_NOTE} DSP-22: the Tử Vi row J2:132 lists 乙戊 (Mậu agrees; Ất only there). Hợi carries the 閑 overlay (J2:58): the source-bound grade-as-condition alternative is UNRESOLVED at Hợi. Live peer that_sat:07b at Hợi (Nhâm, and Bính/Mậu with a Ngọ/Tuất year).`,
    },
    // ---- 男命 verses J2:357-359 (heading J2:356)
    {
        id: 'that_sat:16a', host: 'that_sat', line: 357, plan: 'M3B1-that_sat-16', split: 'a', layer: 'VERSE_MALE', kind: 'SEAT_VERSE',
        clause: '七殺寅申子午宮，四夷拱手服英雄',
        gloss: 'Thất Sát at Dần, Thân, Tí or Ngọ: the four frontiers bow to the hero.', glossVi: 'Thất Sát ở Dần, Thân, Tý, Ngọ: bốn phương chắp tay phục anh hùng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (服英雄)', domains: ['STATUS'],
        condition: S(and(SEX('male'), HOST('that_sat'), BR('Dần', 'Thân', 'Tí', 'Ngọ'))), ex: 'TS_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: '男命 heading J2:356 (SOURCE_STATED gate, DSP-58 ruling). The first verse line is a complete statement; the second line adds conditions (that_sat:16b). The four seats are solo. The block\'s counter-verses J2:358/359 share no domain with STATUS (M3W2B-EX-DOMAIN), so the unit has no exclusion; it still depends on that arm-selection ruling (D-8: under LITERAL_EX4 J2:358/359 would be arms).',
    },
    {
        id: 'that_sat:16b', host: 'that_sat', line: 357, plan: 'M3B1-that_sat-16', split: 'b', layer: 'VERSE_MALE', kind: 'MEETING',
        clause: '魁鉞左右文昌會，科祿名高食萬鍾',
        gloss: 'With Khôi, Việt, Tả, Hữu and Văn Xương meeting, and Khoa and Lộc: high fame and a great salary.', glossVi: 'Khôi Việt, Tả Hữu, Văn Xương hội, có Khoa Lộc: danh cao, hưởng lộc vạn chung.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (名高食萬鍾)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(SEX('male'), HOST('that_sat'), ATTC(BR('Dần', 'Thân', 'Tí', 'Ngọ'), 'the second verse line read at any seat'),
            quorum(['thien_khoi', 'thien_viet', 'ta_phu', 'huu_bat', 'van_xuong']),
            RUA('RU.READING_OPEN', '科祿 (Hóa Khoa and a 祿 star as conditions, or the verdict words 科名 / 祿位)', [
                { conv: 'RU.READING_OPEN', id: 'VERDICT_WORDS', rewrite: 'NEUTRALIZE (科祿 read as part of the verdict)', replace: NEUTRAL },
            ]))), ex: 'TS_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (科祿)', 'DSP-59', 'DSP-64', 'DSP-12', 'D-8 (M3W2B-ATT-CONT)'],
        notes: 'The second line carries the first line\'s seats (M3W2B-ATT-CONT). 會 + list: DSP-59 quorum. 科祿 is open between operand and verdict; the verdict reading is recorded (and decisive).',
    },
    {
        id: 'that_sat:17a', host: 'that_sat', line: 358, plan: 'M3B1-that_sat-17', split: 'a', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '殺居陷地不堪言，兇禍猶如伴虎眠',
        gloss: 'Sát in a fallen seat is beyond words: misfortune like sleeping beside a tiger.', glossVi: 'Sát ở hãm địa thì khó nói hết: hung họa như ngủ cạnh hổ.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (兇禍)', domains: ['FORTUNE', 'WELLBEING'],
        condition: S(and(SEX('male'), HOST('that_sat'), TS_17A())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: '陷地 has no referent in J2\'s Thất Sát table (as that_sat:08b): UNRESOLVED under every current reading.',
    },
    {
        id: 'that_sat:17b', host: 'that_sat', line: 358, plan: 'M3B1-that_sat-17', split: 'b', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '若是殺強無製伏，少年惡死到黃泉',
        gloss: 'If the Sát is strong and unrestrained: a violent death in youth (traditional image).', glossVi: 'Nếu sát mạnh mà không chế phục: tuổi trẻ chết dữ (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (惡死)', domains: ['LONGEVITY', 'DEATH'],
        condition: S(and(SEX('male'), HOST('that_sat'), ATTC(TS_17A(), 'the 若是 line read without 陷地'), RUN('RU.READING_OPEN', '殺強無製伏 (what makes the Sát strong; what restrains it)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (殺強無製伏)', 'D-8 (M3W2B-ATT-CONT)'],
        notes: '若是 continues the 陷地 line (M3W2B-ATT-CONT). 少年 is a timing image inside a natal verse. Rule G: never a prediction of death (OD-INTERP-02 keeps it whole).',
    },
    {
        id: 'that_sat:18', host: 'that_sat', line: 359, plan: 'M3B1-that_sat-18', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '七殺居命落閑宮，巨宿羊陀更照沖，若不傷肢必損骨，空門僧道可興隆',
        gloss: 'Thất Sát in Mệnh in an idle palace, with Cự Môn, Kình and Đà shining and clashing: if not the limbs then the bones are harmed; in religious life it can flourish.',
        glossVi: 'Thất Sát cư Mệnh lạc nhàn cung, Cự Môn, Kình, Đà lại chiếu xung: không thương chi thì tổn cốt; cửa thiền tăng đạo có thể hưng long.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (傷肢損骨 / 可興隆)', domains: ['HEALTH', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('that_sat'), IDLE_TS(), quorum(['cu_mon', 'kinh_duong', 'da_la'], false, { unreachable: CU_KINH_DA_UNREACHABLE }))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8 (M3W2B-IDLE-DEF)', 'DSP-59', 'DSP-64'],
        conditionEvidence: [{ line: 58, text: '七殺在辰亥為閑宮', role: 'J2:56-60 定十二宮星辰落閑: the 閑宮 of Thất Sát' }],
        notes: '落閑宮 is bound to J2:58 (Thìn, Hợi) by M3W2B-IDLE-DEF; OPEN_READING recorded. 照沖 + list: DSP-59 quorum, zone DSP-64 (照 has a ruled zone only for J2:604, ZHAO-ZONE). Unreachable member: 巨門 never enters Thất Sát\'s zone, so only 擎羊 with 陀羅 can make the quorum MATCH. The vocation scopes 可興隆 (one condition, one unit, MIXED). Rule G.',
    },
    // ---- 女命 verses J2:361-362 (heading J2:360)
    {
        id: 'that_sat:19', host: 'that_sat', line: 361, plan: 'M3B1-that_sat-19', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '女命愁逢七殺星，作事果斷又聰明，氣高誌大無男女，不免刑夫歷苦辛',
        gloss: 'A woman\'s chart dreads meeting Thất Sát: decisive and intelligent; proud and ambitious, without sons or daughters; cannot avoid harming the husband and enduring hardship (traditional image).',
        glossVi: 'Mệnh nữ sợ gặp Thất Sát: làm việc quả đoán lại thông minh; khí cao chí lớn, không con trai con gái; khó tránh hình phu, trải bao cay đắng (hình ảnh truyền thống).',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (果斷又聰明 / 無男女, 刑夫, 苦辛)', domains: ['CHARACTER', 'CHILDREN', 'MARRIAGE', 'WELLBEING'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('that_sat'), SCOPE1('that_sat'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: '女命 heading J2:360. Host-only generic verse: SCOPE-1. Plan flag UNDEFINED_SET corrected: 男女 here are the native\'s children, not a star set. Rule G: never a certain fertility or marriage prediction (OD-INTERP-02 keeps it whole).',
    },
    {
        id: 'that_sat:20', host: 'that_sat', line: 362, plan: 'M3B1-that_sat-20', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '七殺孤星貪宿逢，火陀湊合非為貴，女人得此性不良，只好偏房為使婢',
        gloss: 'The solitary Thất Sát meeting Tham Lang, with Hỏa and Đà gathering: not noble; a woman with this is of poor character, fit only as a concubine or maid (traditional image).',
        glossVi: 'Thất Sát cô tinh gặp Tham Lang, Hỏa Đà tụ hợp: không quý; đàn bà được cách này tính không tốt, chỉ làm thiên phòng, sai tì (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (非為貴, 性不良)', domains: ['STATUS', 'MORALITY', 'MARRIAGE'], kinRole: 'SPOUSE',
        condition: S(and(SEX('female'), HOST('that_sat'), TS_20(false))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-64', 'DSP-11', 'DSP-59'],
        notes: '女命 heading J2:360. 孤星 is an epithet of Thất Sát (identity), not a condition. 貪宿逢: single-star meeting (DSP-64); Tham Lang is always in Thất Sát\'s tam hợp and never in its palace, so this leaf is the DSP-11 placeholder on every chart (RULED_ZONE_COUNTS makes it MATCH everywhere). 湊合 + pair: DSP-59 quorum. OD-INTERP-02: kept whole; Rule G.',
    },
];

/** Plan rows that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [
    { plan: 'M3B1-liem_trinh-01', host: 'liem_trinh', line: 219, clause: '廉貞屬火，北鬥化次桃花殺、囚星，為官祿主', reason: 'STAR_IDENTITY, not placement: element (火), dipper (北斗), transformation (化次桃花殺), epithet (囚星) and 為官祿主, the contract\'s own "governs" example (§3.2). Not a Mệnh unit; SCOPE-1 does not reach it. 囚星 is cited as conditionEvidence by that_sat:06b.' },
    { plan: 'M3B1-that_sat-01', host: 'that_sat', line: 349, clause: '七殺火金，南鬥將星，遇帝為權，其余諸宮皆殺', reason: 'STAR_IDENTITY: element (火金), dipper (南斗), 將星, and the star\'s general nature (遇帝為權 / 其余諸宮皆殺: authority with the emperor, killing elsewhere), stated of the star, not of a Mệnh placement. The Mệnh form of 遇帝 is authored as that_sat:03b (遇紫微掌生殺之權).' },
];
export const NOT_AUTHORED = [
    { cell: 'menh:liem_trinh', startLine: 233, endLine: 235, reason: '入限 (time-limit) heading and verses: TEMPORAL, not natal; excluded by the plan (j2Layout.excludedTimeLimit) and by KRB25-MENH-LIEM-TRINH.' },
    { cell: 'menh:that_sat', startLine: 363, endLine: 365, reason: '入限 (time-limit) heading and verses: TEMPORAL, not natal; excluded by the plan and by KRB35-MENH-THAT-SAT. J2:364 對宮天府正來朝 states the fixed opposite of Thất Sát (always Thiên Phủ) inside a time-limit verse.' },
];

// Rule E relations (contract §6.3, A3). Domain rule (wave 1b AI ruling, extended here and recorded): an opposite-polarity
// pair (FAVOURABLE against UNFAVOURABLE or MIXED) on overlapping conditions is a live peer when its domains overlap, or
// when both sides are stem/seat pattern verdicts (格, 局, 合局, 上格, 貴格, 財官格, 福厚, 吉, 利, 困, 有成敗, 不耐久,
// 不喜, 下局; wave 1b cu_mon:12 / J2:149 precedent), unless one side is already the other's exclusion. Disjoint
// domains: SHOWN_TOGETHER. Disjoint operands (seats, stems, sex, or two grade words of the same host, which no single
// table gives one seat): NONE. Peers in other cells are referenced by J2 line and clause hash, never by unit id.
const ext = (cellId, plan, line, clause, extra = {}) => ({ cellId, planClauseId: plan, line, clause, ...extra });
const pairsTp = (list) => or(...pairs(list).map((p) => tp(p)), and(or(...list.map((s) => tp([s]))), unres('formation')));
const AUTHORED_RELATIONS = [
    // internal, Liêm Trinh
    { left: 'liem_trinh:24', right: 'liem_trinh:02', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'CHARACTER: 賦性巍巍誌氣強 (male verse) against 性硬浮蕩，好忿爭 (prose); opposite polarity, overlapping domain and conditions; no ruling. Fail-closed (A3).' },
    { left: 'liem_trinh:24', right: 'liem_trinh:06', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'CHARACTER: the male verse against 破軍火鈴同，狗悻狼心 at Mão/Dậu; opposite polarity, overlapping domain; no ruling.' },
    { left: 'liem_trinh:15b', right: 'liem_trinh:02', type: 'qualifies', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: '最喜天相同宮能化其惡 (Tí/Ngọ) is a mitigation that names no clause; read as a peer of the adverse character opening (CHARACTER overlaps). Encoding it as an exclusion of liem_trinh:02 would be a ruling (not made).' },
    { left: 'liem_trinh:15b', right: 'liem_trinh:05', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'CHARACTER/FORTUNE against WELLBEING: disjoint domains.' },
    { left: 'liem_trinh:15b', right: 'liem_trinh:06', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Thiên Tướng shares the palace only at Tí/Ngọ, Phá Quân only at Mão/Dậu: disjoint seats.' },
    { left: 'liem_trinh:14a', right: 'liem_trinh:28', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Female, STATUS: 三合吉拱主封贈 (prose) against 極賤庸 (verse); opposite polarity, overlapping domain; prose and verse are not one block (EX-1 does not apply). No ruling.' },
    { left: 'liem_trinh:14b', right: 'liem_trinh:28', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Female, STATUS: 雖惡殺沖破不為下局 against 貪破曲 + 陀火 → 極賤庸 on overlapping malefic conditions: a within-entry tension (finding), kept visible.' },
    { left: 'liem_trinh:14c', right: 'liem_trinh:28', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Female, MARRIAGE/CHILDREN: 旺夫益子 against 刑夫並克子; opposite polarity, overlapping domain and conditions. No ruling.' },
    { left: 'liem_trinh:03a', right: 'liem_trinh:07', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: '入廟 against 陷宮 of the same host: no table grades one seat with both words (disjoint operands).' },
    { left: 'liem_trinh:08a', right: 'liem_trinh:18', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Dần, Giáp: 上格 and 貴格 (both favourable); same entry, not corroboration.' },
    { left: 'liem_trinh:08a', right: 'liem_trinh:19', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Thân, Giáp: 上格 and 貴格.' },
    { left: 'liem_trinh:08b', right: 'liem_trinh:18', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Dần, Kỷ: 次之 and 貴格 (both favourable; a degree difference).' },
    { left: 'liem_trinh:09', right: 'liem_trinh:16', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Tí/Ngọ: Bính against 丁己甲: disjoint stems.' },
    { left: 'liem_trinh:09', right: 'liem_trinh:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Mão/Dậu: Bính against 乙辛癸: disjoint stems.' },
    { left: 'liem_trinh:10a', right: 'liem_trinh:22', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Under the 辰戌丑未 reading: Thìn/Tuất, Giáp 財官格 in both.' },
    { left: 'liem_trinh:10b', right: 'liem_trinh:23', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Under the 辰戌丑未 reading: Sửu/Mùi, Bính/Mậu 招非有成敗 against 加吉星財官格 (no stem list); opposite stem-pattern verdicts (wave 1b cu_mon:12 precedent). Unruled.' },
    { left: 'liem_trinh:10b', right: 'that_sat:13', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'The same chart configuration (Liêm Trinh with Thất Sát at Sửu/Mùi) seen from the Thất Sát table; as liem_trinh:23.' },
    { left: 'liem_trinh:10b', right: 'liem_trinh:22', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Thìn/Tuất: Bính/Mậu against Giáp/Canh: disjoint stems.' },
    { left: 'liem_trinh:11a', right: 'liem_trinh:21', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tị/Hợi, Bính: 有禍 and 福不耐久; both adverse.' },
    { left: 'liem_trinh:11b', right: 'liem_trinh:21', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tị/Hợi, Giáp: 亦不宜 and 福不耐久; both adverse.' },
    { left: 'liem_trinh:12', right: 'liem_trinh:19', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Thân: both favourable.' },
    { left: 'liem_trinh:12', right: 'liem_trinh:23', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mùi: both favourable.' },
    { left: 'liem_trinh:23', right: 'that_sat:13', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'The same pair and verdict from both entries (加吉星財官格); each label grades its own host (利益 / 入廟).' },
    { left: 'liem_trinh:24', right: 'liem_trinh:26a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/OFFICE/CHARACTER against HEALTH/FORTUNE (M3W2B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'liem_trinh:24', right: 'liem_trinh:26b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/OFFICE/CHARACTER against LONGEVITY/DEATH.' },
    { left: 'liem_trinh:17', right: 'liem_trinh:06', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mão/Dậu: FORTUNE against CHARACTER/MORALITY: disjoint domains.' },
    // internal, Thất Sát
    { left: 'that_sat:03a', right: 'that_sat:02', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'CHARACTER: 廟旺有謀略 against 性急，喜怒無常; opposite polarity, overlapping domain and conditions. No ruling.' },
    { left: 'that_sat:15', right: 'that_sat:07b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Hợi: 財官格 (丙戊壬) against 不喜壬癸午戌生人: Nhâm named by both; opposite stem-pattern verdicts (finding). Unruled.' },
    { left: 'that_sat:10', right: 'that_sat:07b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Tí/Ngọ: 財官格 (Giáp) against 不喜…午戌生人 (Giáp Ngọ / Giáp Tuất years under the chosen reading).' },
    { left: 'that_sat:14', right: 'that_sat:07b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Dần: 財官格 (Giáp, Canh) against 不喜…午戌生人 (Giáp/Canh with a Ngọ/Tuất year).' },
    { left: 'that_sat:15', right: 'that_sat:07c', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Hợi, Bính/Mậu: 財官格 against 中平: a degree disagreement, not opposite polarity (finding).' },
    { left: 'that_sat:07a', right: 'that_sat:07b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Đinh/Kỷ (yin stems) can have neither a Nhâm/Quý stem nor a Ngọ/Tuất (yang) year: disjoint.' },
    { left: 'that_sat:07a', right: 'that_sat:10', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Tí/Ngọ, Đinh/Kỷ: 合局 and 財官格.' },
    { left: 'that_sat:07a', right: 'that_sat:14', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Dần, Đinh/Kỷ: 合局 and 財官格.' },
    { left: 'that_sat:08a', right: 'that_sat:12', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Thìn: 吉利 (Canh) and 加吉星財官格.' },
    { left: 'that_sat:09a', right: 'that_sat:09b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: '入廟 against 陷地 of the same host: disjoint operands.' },
    { left: 'that_sat:03a', right: 'that_sat:08b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: '廟旺 against 陷地: disjoint operands.' },
    { left: 'that_sat:16a', right: 'that_sat:07b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS (服英雄, not a pattern grade) against FORTUNE: disjoint domains.' },
    { left: 'that_sat:16a', right: 'that_sat:17a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS against FORTUNE/WELLBEING (M3W2B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'that_sat:16b', right: 'that_sat:18', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against HEALTH/VOCATION.' },
    { left: 'that_sat:19', right: 'that_sat:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'MIXED against UNFAVOURABLE (both carry an adverse verdict).' },
    // external (other cells: J2 line and clause hash, never a unit id)
    { left: 'liem_trinh:16', external: ext('menh:thien_tuong', 'M3B1-thien_tuong-06 (wave 1b)', 314, '子午宮入廟，與廉貞同度，丁己癸甲生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Đinh, Kỷ, Giáp agree; Quý only in J2:314.' },
    { left: 'liem_trinh:17', external: ext('menh:pha_quan', 'M3B1-pha_quan-13 (wave 1a)', 370, '卯酉宮陷地與廉貞同度，乙辛癸生人利'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất, Tân, Quý agree (吉 / 利).' },
    { left: 'liem_trinh:17', external: ext('menh:pha_quan', 'M3B1-pha_quan-14 (wave 1a)', 370, '甲庚丙生人不耐久'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Disjoint stems.' },
    { left: 'liem_trinh:09', external: ext('menh:pha_quan', 'M3B1-pha_quan-14 (wave 1a)', 370, '甲庚丙生人不耐久'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Mão/Dậu, Bính: 不耐久 in both.' },
    { left: 'liem_trinh:17', external: ext('menh:pha_quan', 'M3B1-pha_quan-08 (wave 1a, J2:367 sentence)', 367, '遇廉貞羊陀火鈴於陷宮，爭鬥疾病'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against WELLBEING/HEALTH: disjoint domains.' },
    { left: 'liem_trinh:21', external: ext('menh:tham_lang', 'M3B1-tham_lang-10', 276, '巳亥宮陷地，與廉貞同度，丙戊壬生人為福不耐久'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Bính, Mậu agree (福不耐久 both); Giáp, Kỷ only here, Nhâm only there (DSP-22 pattern, not listed in DSP-22).' },
    { left: 'liem_trinh:22', external: ext('menh:thien_phu', 'CSI-v1-thien_phu-menh-08 (SPECS candidate, SOURCE_DISPUTED)', 242, '辰戌宮入廟，與廉貞同度，甲庚壬生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22 pair L242/L224: each line its own candidate; Nhâm only in J2:242.' },
    { left: 'liem_trinh:22', external: ext('menh:thien_phu', '(J2:237 sentence; MX-05 in SPECS)', 237, '如亥卯未辰酉宮安命者，甲庚生人不貴', {
        condition: and(sp('thien_phu'), { op: 'branch', target: 'menh', branchIds: [12, 4, 8, 5, 10] }, { op: 'birth_stem', stems: ['Giáp', 'Canh'] }),
        conditionNote: 'Literal reading for liveness only: Thiên Phủ in Mệnh at 亥卯未辰酉, Giáp or Canh. Not an encoding of the Thiên Phủ cell.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Thìn, Giáp/Canh: 不貴 (Thiên Phủ prose) against 財官格 (J2:224): a classical conflict (MX-05) kept CONTESTED. Fail-closed.' },
    { left: 'liem_trinh:15b', external: ext('menh:thien_tuong', '(J2:312 sentence; wave 1b thien_tuong:04c)', 312, '天相又能化廉貞之惡'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'The Thiên Tướng entry states the same mitigation; same file, not corroboration.' },
    { left: 'that_sat:11', external: ext('menh:vu_khuc', 'M3B1-vu_khuc-09 (wave 1a)', 185, '卯酉宮利益，與七殺同度，乙辛生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất, Tân agree (財官格 both); labels grade their own hosts (利益 / 旺地).' },
    { left: 'that_sat:11', external: ext('menh:vu_khuc', 'M3B1-vu_khuc-06 (wave 1a vu_khuc:06b)', 183, '更遇廉貞破軍羊忌空劫沖破下局，破家敗祖', {
        condition: and(sp('vu_khuc'), { op: 'brightness', target: 'menh', star: 'vu_khuc', grades: ['H'] }, or(sp('liem_trinh'), sp('pha_quan'), sp('kinh_duong'), sp('dia_khong'), sp('dia_kiep'), and(or(tp(['liem_trinh']), tp(['pha_quan']), tp(['kinh_duong']), tp(['dia_khong']), tp(['dia_kiep'])), unres('formation')))),
        conditionNote: 'Literal reading for liveness only: Vũ Khúc in Mệnh, 陷地 carried (ATT-CONT, as wave 1a), meeting 廉貞破軍羊空劫 (忌 omitted: D-3 guard). Not an encoding of the Vũ Khúc cell.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Co-host clause (CO-1 pattern): at Mão/Dậu Liêm Trinh is in the zone; 下局 (STATUS) against 財官格; the 陷地 leaf is unresolved. Unruled.' },
    { left: 'that_sat:15', external: ext('menh:tu_vi', 'CSI-v1-tu_vi-menh-07 (SPECS candidate)', 132, '巳亥宮旺地與七殺同度，乙戊生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22 pair L132/L355: Mậu agrees; Ất only in J2:132; Bính, Nhâm only in J2:355.' },
    { left: 'that_sat:15', external: ext('menh:tu_vi', '(J2:139 male verse; exclusion of CSI-v1-tu_vi-menh-24)', 139, '火鈴羊陀來相會，七殺同宮多不貴', {
        condition: and({ op: 'native_sex', sex: 'male' }, sp('tu_vi'), sp('that_sat'), pairsTp(['hoa_tinh', 'linh_tinh', 'kinh_duong', 'da_la'])),
        conditionNote: 'Literal reading for liveness only: male, Tử Vi with Thất Sát in Mệnh, 火鈴羊陀 meeting (DSP-59 quorum shape). Under EX-4/WHICH_ENTRY_TU_VI it is this unit\'s exclusion instead.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'The Tử Vi entry\'s counter-verse on the same pair (多不貴, STATUS) against 財官格: live under the chosen Thất Sát-entry exclusion (CO-1 pattern); it is the exclusion under the WHICH_ENTRY_TU_VI alternative. Unruled (D-8).' },
];

export const UNITS = RAW_UNITS.map(applyExclusionRule);
export const RELATIONS = [
    ...AUTHORED_RELATIONS,
    ...UNITS.flatMap((u) => (u.exclusionRule?.included || []).map((a) => ({ left: u.id, right: a.ref.replace('M3:menh:', ''), type: 'qualifies', relationStatus: 'ENCODED_AS_EXCLUSION', peerEffect: 'NONE', basis: `J2:${a.line} is an ${u.exclusionRule.kind} arm (M3W2B-EX-DOMAIN: ${a.domains.join('/')} overlaps).` }))),
];
// Units whose trees name a Tứ Hóa star id: witnesses record per-profile results (D-3, OD-D3-TUHOA L-10; no slot mixing).
const HOA_RE = /"(hoa_loc|hoa_quyen|hoa_khoa|hoa_ky)"/;
export const TU_HOA_UNITS = UNITS.filter((u) => HOA_RE.test(JSON.stringify(u.condition)) || HOA_RE.test(JSON.stringify(u.exclusion || {}))).map((u) => u.id);
