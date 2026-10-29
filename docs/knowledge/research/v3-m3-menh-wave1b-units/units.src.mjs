// Authored P2 STAR_PLACEMENT units for menh:cu_mon and menh:thien_tuong (M3 Mệnh wave 1b).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Every tree node is built with an explicit origin wrapper (S, PC, PCw, SR, RU). build-units.mjs refuses a node
// without one, so no origin is ever defaulted. A wrapper may carry `_alt`: the recorded alternative readings of that
// node (contract §7.2) as a replacement subtree, or NEUTRAL (A2 NEUTRALIZE, side-aware).
// Each clause is a literal substring of its J2 line; build-units.mjs checks that, the line hash and the plan row.

export const NEUTRAL = { op: '__neutral' };
const ann = (o, c, n, alt) => { if (n._o) throw new Error(`origin already set on ${n.op}`); return { ...n, _o: o, ...(c && c.length ? { _c: c } : {}), ...(alt ? { _alt: alt } : {}) }; };
const S = (n) => ann('SOURCE_STATED', null, n);
const PC = (c, n, alt) => ann('PROJECT_CONVENTION', c, n, alt);
const PCw = (n) => ann('PROJECT_CONVENTION', null, n); // inside a convention subtree, no convention of its own
const SR = (c, n) => ann('SCHOOL_RULE', c, n);
const RU = (c, n) => ann('RESEARCH_UNRESOLVED', c, n);

const BRANCH = { Tí: 1, Sửu: 2, Dần: 3, Mão: 4, Thìn: 5, Tị: 6, Ngọ: 7, Mùi: 8, Thân: 9, Dậu: 10, Tuất: 11, Hợi: 12 };
const HOA = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const and = (...items) => ({ op: 'and', items });
const or = (...items) => ({ op: 'or', items });
const sp = (starId) => ({ op: 'star_present', target: 'menh', starId });
const tp = (starIds) => ({ op: 'tam_phuong_tu_chinh', target: 'menh', starIds });
const th = (starIds) => ({ op: 'tam_hop', target: 'menh', starIds });
const opp = (starIds) => ({ op: 'opposite', target: 'menh', starIds });
const unres = (operand) => ({ op: 'unresolved', operand });

// ---- leaves
const HOST = (star) => S(sp(star));
const BR = (...names) => S({ op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) });
const STEM = (...stems) => S({ op: 'birth_stem', stems });
const SEX = (sex) => S({ op: 'native_sex', sex });
const BRIGHT = (star, grades) => SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star, grades });
// The evaluator accepts only the registered placeholder operands (formation, brightness, tu_hoa, …). `formation` is
// used purely as the placeholder class; these nodes are never formation predicates. The specific open operand is
// carried as node metadata (placeholderFor).
// RUN: an open reading or undefined set (RESEARCH_UNRESOLVED; READING_OPEN / FORMATION_UNDEFINED).
const RUN = (conv, what) => ({ ...RU([conv], unres('formation')), _pf: what });
// NEED: a source-stated condition with no evaluator predicate yet (SOURCE_STATED; PREDICATE_UNSUPPORTED, H-P2-1).
const NEED = (predicate, what) => ({ ...S(unres('formation')), _need: predicate, _pf: what });
const hostLeaf = (s) => (HOA.has(s) ? SR(['SCH.TU_HOA'], sp(s)) : S(sp(s)));
const zoneLeaf = (ids, z = tp) => (ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], z(ids)) : S(z(ids)));
const sameLeaf = (ids) => (ids.length === 1 ? hostLeaf(ids[0]) : ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], { op: 'same_palace', target: 'menh', starIds: ids }) : S({ op: 'same_palace', target: 'menh', starIds: ids }));
// The per-entry leaf evaluator bounds every tree at 64 nodes, depth 8 and 8 children (conditional/contract.js LIMITS);
// long or-lists are split into groups of at most 8 (a pure regrouping: the disjunction is unchanged).
const chunk = (xs) => { if (xs.length <= 8) return S(or(...xs)); const g = []; for (let i = 0; i < xs.length; i += 8) g.push(xs.length - i === 1 ? xs[i] : S(or(...xs.slice(i, i + 8)))); return S(or(...g)); };
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

// DSP-11: the single-member arm of a meeting is quorum/zone-open (CONVENTION_OPEN). RESOLVE_PLACEHOLDER_BOTH.
const singleArm = (list, z = tp) => PC(['DSP-11'], and(S(or(...list.map((s) => zoneLeaf([s], z)))), PCw(unres('formation'))), [
    { conv: 'DSP-11', id: 'RULED_ZONE_COUNTS', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: S(or(...list.map((s) => zoneLeaf([s], z)))) },
    { conv: 'DSP-11', id: 'RULED_ZONE_EXCLUDES', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: NEUTRAL },
]);
// Single-star meeting verbs (遇, 逢, 會) with no named zone. Exclusion side: EX-2 (host EXCLUDES; elsewhere in tam
// phương tứ chính UNRESOLVED). Condition side: the same shape under DSP-64 (zone unstated).
const meetEX2 = (list) => PC(['EX-2'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'EX-2', id: 'NO_ZONE', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
]);
const meetCond = (list) => PC(['DSP-64'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
    { conv: 'DSP-64', id: 'ZONE_TAM_HOP', rewrite: 'ZONE_TO_TAM_HOP', replace: S(or(...list.map(hostLeaf), singleArm(list, th))) },
]);
// DSP-59 (ML-1) quorum for a meeting list (會, 嘉會, 來相會): >= 2 listed stars in the zone MATCH, exactly one
// UNRESOLVED, none NO_MATCH. Zone tam phương tứ chính unless the text writes 三合 (then tam hợp, DSP-64 inadmissible).
// One shape for 會-list counter-conditions (review MEDIUM-6): on the exclusion side too, a meeting list (會, 來相會)
// takes this quorum (precedent CSI-v1-tu_vi-menh-03), and the EX-2 any-single shape (host presence EXCLUDES, a star
// only elsewhere in the zone UNRESOLVED) is its recorded alternative (EX-2/ANY_SINGLE). Single-star 遇/逢 keep EX-2.
// opts.unreachable: alternatives that can never MATCH on any chart for this list (A3); they are listed in
// `inadmissible`, not generated.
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
// B3-ADJ-v1-016: a bare 加 list keeps host presence. Alternative: the opposite palace as an UNRESOLVED second step.
const ADD_LIST = (list) => PC(['B3-ADJ-v1-016'], or(...list.map(hostLeaf)), [
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(...list.map(hostLeaf))), S(and(S(or(...list.map((s) => S(opp([s]))))), PCw(unres('formation')))))) },
]);
// DSP-12 practice extended to a two-main-star abbreviation (武破): either star. The conjunctive reading is
// structurally impossible for Thiên Tướng (Phá Quân always sits opposite it), so it is inadmissible (A3).
const EITHER = (a, b) => PC(['DSP-12'], or(HOST(a), HOST(b)));
// Exclusion wrappers.
const SEXARM = (sex, trigger) => PC(['DSP-58'], and(SEX(sex), trigger), [{ conv: 'DSP-58', id: 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE', replace: trigger }]);
const EX4 = (...arms) => PC(['EX-4'], or(...arms), [{ conv: 'EX-4', id: 'NOT_EXCLUSION', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const EX1 = (...arms) => PC(['EX-1'], or(...arms), [{ conv: 'EX-1', id: 'NO_TAIL', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const ROWSEAT = (...names) => PC(['M3W1B-ROW-SEAT'], { op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) }, [
    { conv: 'M3W1B-ROW-SEAT', id: 'UNATTACHED', rewrite: 'NEUTRALIZE', replace: NEUTRAL },
]);

// ---- Counter-condition triggers (used as unit conditions and as exclusion arms)
const PHA_SAT_UNREACHABLE = {
    ALL_MEMBERS: 'Thất Sát never enters Thiên Tướng\'s tam phương tứ chính', HOST_ANY: 'neither Phá Quân nor Thất Sát ever shares Thiên Tướng\'s palace',
    ZONE_HOST: 'neither star ever shares Thiên Tướng\'s palace', ZONE_TAM_HOP: 'Phá Quân sits opposite (not in tam hợp) and Thất Sát never enters the zone',
    ANY_SINGLE: 'neither star ever sits in Thiên Tướng\'s palace, so no host arm can fire',
};
const CM_303 = () => meetEX2(['kinh_duong', 'hoa_tinh', 'linh_tinh']);                 // J2:303 遇擎羊，火鈴逢之 (single-star 遇/逢: EX-2)
const CM_306 = () => BRIGHT('cu_mon', ['H']);                                          // J2:306 命陷
const CM_07C = (ex) => quorum(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky'], false, { exclusion: ex }); // J2:292 會羊陀火鈴化忌
const TT_04B = () => S(and(RUN('RU.READING_OPEN', '同行 (zone and quorum of the 武破羊陀 list)'), ADD_LIST(['hoa_tinh', 'linh_tinh', 'cu_mon', 'thien_co']))); // J2:312 更加火鈴巨機
const TT_323 = () => S(and(EITHER('vu_khuc', 'pha_quan'), ADD_LIST(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'])));      // J2:323 武破同，羊陀火鈴更為兇
const TT_326 = (ex) => S(or(quorum(['pha_quan', 'that_sat'], false, { exclusion: ex, unreachable: PHA_SAT_UNREACHABLE }), quorum(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], false, { exclusion: ex }))); // J2:326 破軍七殺來相會，羊陀火鈴

// ---- M3W1B-EX-DOMAIN (AI ruling, D-8; review MEDIUM-5): an own-entry adverse clause becomes an EX-4 arm of a
// favourable table row (or an EX-1 arm of a favourable clause in the same verse block or sentence) only when
// (a) its verdict domains overlap the row's domains and (b) its conditions can hold on the same chart (seats, stems,
// sex). Every other adverse clause is recorded in exclusionRule.notIncluded with the reason; the literal EX-4 reading
// (every adverse own-entry counter-condition is an arm) is the recorded alternative (NOT_COMPUTABLE_YET: several such
// clauses have undefined operands).
const CATALOG = {
    CM_TABLE: { kind: 'EX-4', arms: [
        { ref: 'cu_mon:02b', line: 292, domains: ['CHARACTER'] },
        { ref: 'cu_mon:02c', line: 292, domains: ['CHARACTER', 'WELLBEING'] },
        { ref: 'cu_mon:04', line: 292, domains: ['WEALTH', 'STATUS'], seats: ['Thìn', 'Tuất'], stems: ['Canh', 'Đinh'] },
        { ref: 'cu_mon:05', line: 292, domains: ['KIN', 'LONGEVITY'], seats: ['Tí', 'Ngọ'], stems: ['Bính', 'Mậu'] },
        { ref: 'cu_mon:06', line: 292, domains: ['FORTUNE'], seats: ['Mão'], stems: ['Giáp'] },
        { ref: 'cu_mon:07c', line: 292, domains: ['LONGEVITY', 'MORALITY', 'STATUS'], seats: ['Tí', 'Ngọ'], tree: () => S(and(NEED('body_palace', '身命居子午宮 (Thân palace)'), CM_07C(true))) },
        { ref: 'cu_mon:08b', line: 293, domains: ['MARRIAGE', 'CHILDREN', 'KIN'], sex: 'female' },
        { ref: 'cu_mon:08c', line: 293, domains: ['MORALITY'], sex: 'female', stems: ['Đinh'] },
        { ref: 'cu_mon:08d', line: 293, domains: ['MORALITY', 'CHARACTER'], sex: 'female' },
        { ref: 'cu_mon:10', line: 294, domains: ['FORTUNE'], seats: ['Tí', 'Ngọ'], stems: ['Bính', 'Mậu'] },
        { ref: 'cu_mon:12', line: 295, domains: ['FORTUNE'], seats: ['Mão', 'Dậu'], stems: ['Đinh', 'Mậu'] },
        { ref: 'cu_mon:16', line: 298, domains: ['FORTUNE'], seats: ['Thìn', 'Tuất'], stems: ['Đinh'] },
        { ref: 'cu_mon:19', line: 302, domains: ['HEALTH', 'CHARACTER'], sex: 'male' },
        { ref: 'cu_mon:20', line: 303, domains: ['FORTUNE', 'CHARACTER'], sex: 'male', tree: CM_303 },
        { ref: 'cu_mon:22', line: 306, domains: ['MORALITY', 'STATUS', 'LONGEVITY'], sex: 'female', tree: CM_306 },
    ] },
    TT_TABLE: { kind: 'EX-4', arms: [
        { ref: 'thien_tuong:04a', line: 312, domains: ['VOCATION'] },
        { ref: 'thien_tuong:04b', line: 312, domains: ['HEALTH', 'LONGEVITY'], tree: TT_04B },
        { ref: 'thien_tuong:05b', line: 313, domains: ['VOCATION'], sex: 'female' },
        { ref: 'thien_tuong:08', line: 315, domains: ['FORTUNE'], seats: ['Mão', 'Dậu'], stems: ['Giáp', 'Canh'] },
        { ref: 'thien_tuong:15a', line: 323, domains: ['FORTUNE', 'VOCATION'], sex: 'male', seats: ['Dần', 'Thân'], tree: TT_323 },
        { ref: 'thien_tuong:17', line: 326, domains: ['KIN', 'MARRIAGE', 'STATUS'], sex: 'female', tree: () => TT_326(true) },
    ] },
    CM_MALE: { kind: 'EX-1', arms: [
        { ref: 'cu_mon:19', line: 302, domains: ['HEALTH', 'CHARACTER'], sex: 'male' },
        { ref: 'cu_mon:20', line: 303, domains: ['FORTUNE', 'CHARACTER'], sex: 'male', tree: CM_303 },
    ] },
    CM_FEMALE: { kind: 'EX-1', arms: [{ ref: 'cu_mon:22', line: 306, domains: ['MORALITY', 'STATUS', 'LONGEVITY'], sex: 'female', tree: CM_306 }] },
    CM_SENTENCE_07: { kind: 'EX-1', arms: [{ ref: 'cu_mon:07c', line: 292, domains: ['LONGEVITY', 'MORALITY', 'STATUS'], tree: () => CM_07C(true) }] },
    TT_MALE: { kind: 'EX-1', arms: [{ ref: 'thien_tuong:15a', line: 323, domains: ['FORTUNE', 'VOCATION'], sex: 'male', seats: ['Dần', 'Thân'], tree: TT_323 }] },
    TT_FEMALE: { kind: 'EX-1', arms: [{ ref: 'thien_tuong:17', line: 326, domains: ['KIN', 'MARRIAGE', 'STATUS'], sex: 'female', tree: () => TT_326(true) }] },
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
        if (!a.tree) throw new Error(`${u.id}: arm ${a.ref} selected but has no encodable trigger`);
        included.push({ ref: `M3:menh:${a.ref}`, line: a.line, domains: a.domains });
        arms.push(a.sex && !sex ? SEXARM(a.sex, a.tree()) : a.tree());
    }
    const exclusion = arms.length ? (cat.kind === 'EX-4' ? EX4(...arms) : EX1(...arms)) : null;
    return { ...u, exclusion, exclusionRule: { convention: 'M3W1B-EX-DOMAIN', kind: cat.kind, catalog: u.ex, included, notIncluded } };
}

// D-1 alternative SEAT_LABEL_OWN_TABLE (same id and approach as wave 1a): the host entry's own Mệnh table as the
// grade profile. Codes: 入廟 M, 旺 V, 得地 Đ, 和平 B, 陷 H. 不得地 (J2:299) is its own label BDD: it is not 陷 (Q-BR-01
// open) and counts only for the 不入廟 set. Every seat of both tables carries a label.
export const SEAT_LABELS = {
    cu_mon: { lines: [294, 295, 296, 297, 298, 299], seats: { Tí: 'V', Ngọ: 'V', Mão: 'M', Dậu: 'M', Dần: 'M', Thân: 'M', Tị: 'V', Hợi: 'V', Thìn: 'B', Tuất: 'B', Sửu: 'BDD', Mùi: 'BDD' } },
    thien_tuong: { lines: [314, 315, 316, 317, 318, 319], seats: { Tí: 'M', Ngọ: 'M', Mão: 'H', Dậu: 'H', Thìn: 'Đ', Tuất: 'Đ', Sửu: 'M', Mùi: 'Đ', Dần: 'M', Thân: 'M', Tị: 'Đ', Hợi: 'Đ' } },
};

const SEAT_LABEL_NOTE = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the row labels the seat; it is not a brightness leaf. Under D-1 the label may be read as a condition (SCH.BRIGHTNESS/GRADE_AS_CONDITION): D1-A gives UNRESOLVED, D1-B (same-profile binding) MATCH by the row\'s own grade, D1-C per the T1 table.';
const TABLE_DISPUTES = ['DSP-29'];

const RAW_UNITS = [
    // ===================================================== Cự Môn (巨門), J2:292-306
    {
        id: 'cu_mon:02a', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-02', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '入廟身長肥胖敦厚清秀',
        gloss: 'In a temple seat: tall and stout, honest and refined.', glossVi: 'Nhập miếu: người cao, đẫy đà, đôn hậu, thanh tú.',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (physique and the virtues 敦厚清秀; the source writes no cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(HOST('cu_mon'), SCOPE1('cu_mon'), BRIGHT('cu_mon', ['M']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Grade-keyed (入廟): SCH.BRIGHTNESS stays UNRESOLVED while D-1 is open. Under D1-B J2\'s own Cự Môn grades put 入廟 at Mão/Dậu and Dần/Thân (J2:295-296), the co-hosted seats, where SCOPE-1 also applies.',
    },
    {
        id: 'cu_mon:02b', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-02', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '不入廟五短瘦小',
        gloss: 'Not in a temple seat: short and thin.', glossVi: 'Không nhập miếu: người thấp nhỏ, gầy.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a physique without a cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(HOST('cu_mon'), SCOPE1('cu_mon'), BRIGHT('cu_mon', ['V', 'Đ', 'B', 'H']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: '不入廟 maps to V/Đ/B/H as in the SPECS vocabulary. Split from the list that follows (cu_mon:02c), whose attachment is open.',
    },
    {
        id: 'cu_mon:02c', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-02', split: 'c', layer: 'PROSE', kind: 'GRADE',
        clause: '作事進退，多疑且多學少精，與人寡合，多是多非，奔波勞碌',
        gloss: 'Hesitant in affairs, suspicious, learns much but masters little, few companions, many disputes, toil and travel.',
        glossVi: 'Làm việc tiến thoái, đa nghi, học nhiều mà ít tinh, ít hợp với người, lắm thị phi, bôn ba lao lực.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (多是多非，奔波勞碌)', domains: ['CHARACTER', 'WELLBEING'],
        condition: S(and(HOST('cu_mon'), SCOPE1('cu_mon'), { ...SR(['SCH.BRIGHTNESS', 'M3W1B-ATT-SCOPE'], { op: 'brightness', target: 'menh', star: 'cu_mon', grades: ['V', 'Đ', 'B', 'H'] }),
            _alt: [{ conv: 'M3W1B-ATT-SCOPE', id: 'GENERAL', rewrite: 'NEUTRALIZE (the list is said of every Cự Môn Mệnh)', replace: NEUTRAL }] })),
        exclusion: null, encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a', 'D-8 (M3W1B-ATT-SCOPE)'],
        notes: 'Attachment (M3W1B-ATT-SCOPE, D-8): the list is read under the preceding 不入廟 (chosen: the narrower condition, PVE). The recorded alternative GENERAL reads it of every Cự Môn Mệnh and drops the grade leaf; it is decisive on a solo chart (UNRESOLVED vs APPLIES).',
    },
    {
        id: 'cu_mon:03', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-03', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '喜左右祿存六癸六辛生人，命坐子卯合局',
        gloss: 'Likes Tả Phù, Hữu Bật and Lộc Tồn; for Quý and Tân births with Mệnh at Tí or Mão, a fitting pattern.',
        glossVi: 'Thích Tả Phù, Hữu Bật, Lộc Tồn; người sinh năm Quý, Tân, Mệnh tọa Tý hoặc Mão là hợp cục.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (喜, 合局)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Mão'), STEM('Quý', 'Tân'),
            PC(['DSP-59', 'DSP-12'], unres('formation'), [{ conv: 'DSP-59', id: 'LIKED_NOT_A_CONDITION', rewrite: 'NEUTRALIZE (A2: no alternative recorded for the liked-star node)', replace: NEUTRAL }]))),
        exclusion: null, encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-12'],
        notes: 'The liked-star node (喜左右祿存) is a placeholder, as for CSI-v1-thien_phu-menh-14: no quorum or zone is ruled for 喜 (rule-classes `liked`: DSP-59, DSP-12). Its NEUTRALIZE alternative (喜 as a separate preference, 合局 by stem and seat alone) is recorded and decisive. Structural fact: for Quý births Lộc Tồn sits at Tí, so a Tí seat always holds it. Cự Môn co-hosts Thiên Cơ at Mão.',
    },
    {
        id: 'cu_mon:04', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-04', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '六庚六丁生人，辰戌安命卻不富貴',
        gloss: 'Canh and Đinh births with Mệnh at Thìn or Tuất: yet not rich or noble.', glossVi: 'Người sinh năm Canh, Đinh, an Mệnh tại Thìn, Tuất: lại không phú quý.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (卻不富貴)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('cu_mon'), BR('Thìn', 'Tuất'), STEM('Canh', 'Đinh'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Cự Môn is the only main star at Thìn/Tuất (solo seat), so no co-host scope arises. Shown with the table row J2:298 丁生人困 (same seat, Đinh).',
    },
    {
        id: 'cu_mon:05', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-05', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '子午宮安命，丙戊生人孤寡夭折',
        gloss: 'Mệnh at Tí or Ngọ, Bính and Mậu births: solitary, widowed, cut short (traditional image).', glossVi: 'An Mệnh tại Tý, Ngọ, người sinh năm Bính, Mậu: cô quả, yểu chiết (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤寡夭折)', domains: ['KIN', 'LONGEVITY'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), STEM('Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'Rule G: a classical longevity and kin image, never a prediction. Same seat and stems as the table row J2:294 丙戊生人主困 (shown together).',
    },
    {
        id: 'cu_mon:06', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-06', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '六甲生人居卯宮雖入廟，與擎羊同度破局平常論',
        gloss: 'Giáp births at Mão: although in a temple seat, with Kình Dương in the same palace the pattern is broken and judged ordinary.',
        glossVi: 'Người sinh năm Giáp, Mệnh ở Mão: tuy nhập miếu, nhưng đồng độ với Kình Dương thì phá cục, luận bình thường.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (破局平常論)', sourceStrength: '平常論', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Mão'), STEM('Giáp'), HOST('kinh_duong'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: '雖入廟 is concessive and agrees with the J2:295 seat label (卯酉宮入廟); it is not a condition here (seat-label precedent). Structural fact: for Giáp births Kình Dương sits at Mão, so the 擎羊 leaf always holds at this seat; it is kept because the source states it. Thiên Cơ always co-hosts at Mão.',
    },
    {
        id: 'cu_mon:07a', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-07', split: 'a', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '身命居子午宮為石中隱玉格',
        gloss: 'Thân and Mệnh at Tí or Ngọ: the "jade hidden in stone" pattern.', glossVi: 'Thân Mệnh cư Tý, Ngọ: cách Thạch trung ẩn ngọc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (named 格)', domains: ['STATUS', 'FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), NEED('body_palace', '身命居子午宮 (Thân palace with Mệnh at Tí/Ngọ)'))),
        ex: 'CM_SENTENCE_07', encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace'],
        notes: '身命居子午宮 needs the Thân palace (body_palace: no evaluator op). Open reading: Thân and Mệnh both at Tí/Ngọ (same or opposite seat) or Thân cư Mệnh. The same sentence\'s 會羊陀火鈴化忌… tail is its EX-1 arm (STATUS overlaps; M3W1B-EX-DOMAIN).',
    },
    {
        id: 'cu_mon:07b', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-07', split: 'b', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '更會科權祿，終身福厚',
        gloss: 'Further meeting Khoa, Quyền and Lộc: ample fortune for life.', glossVi: 'Lại hội Khoa, Quyền, Lộc: suốt đời phúc dày.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (終身福厚)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), NEED('body_palace', '身命居子午宮 (Thân palace with Mệnh at Tí/Ngọ)'), quorum(['hoa_khoa', 'hoa_quyen', 'hoa_loc']))),
        ex: 'CM_SENTENCE_07', encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'D-3', 'DSP-59', 'DSP-65'],
        notComputableExtra: ['DSP-65/DISJUNCTIVE (權祿 as Hóa Quyền with Hóa Lộc or Lộc Tồn: the 祿 carrier is not fixed; NOT_COMPUTABLE_YET on this tree)'],
        notes: '更 continues the 身命居子午宮 condition. Tứ Hóa operands are Tứ Hóa star ids under the D-3 transformed-operand guard (TU_HOA_BINDING_UNRESOLVED).',
    },
    {
        id: 'cu_mon:07c', host: 'cu_mon', line: 292, plan: 'M3B1-cu_mon-07', split: 'c', layer: 'PROSE', kind: 'TAIL',
        clause: '會羊陀火鈴化忌，若不夭折，男盜女娼',
        gloss: 'Meeting Kình, Đà, Hỏa, Linh or Hóa Kỵ: if not cut short, men thieves and women courtesans (traditional image).',
        glossVi: 'Hội Kình, Đà, Hỏa, Linh, Hóa Kỵ: nếu không yểu chiết thì nam đạo nữ xướng (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (夭折, 男盜女娼)', domains: ['LONGEVITY', 'MORALITY', 'STATUS'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), NEED('body_palace', '身命居子午宮 (Thân palace with Mệnh at Tí/Ngọ)'), CM_07C(false))),
        exclusion: null, encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'D-3', 'DSP-59', 'DSP-64'],
        notes: 'Part of the 身命居子午宮 sentence, so it keeps that condition. 男盜女娼 splits the outcome by sex in the text; both halves stay in one unit (RD-10 is not applied: the clause names no spouse). Rule G. OD-INTERP-02: kept whole.',
    },
    {
        id: 'cu_mon:08a', host: 'cu_mon', line: 293, plan: 'M3B1-cu_mon-08', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '女命入廟，六癸六辛生人享福',
        gloss: 'A woman\'s chart, in a temple seat, Quý and Tân births: enjoys fortune.', glossVi: 'Nữ mệnh nhập miếu, người sinh năm Quý, Tân hưởng phúc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (享福)', domains: ['FORTUNE'],
        condition: S(and(SEX('female'), HOST('cu_mon'), SCOPE1('cu_mon'), BRIGHT('cu_mon', ['M']), STEM('Quý', 'Tân'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: '女命 in the prose is a source-stated sex gate. Grade-keyed (D-1).',
    },
    {
        id: 'cu_mon:08b', host: 'cu_mon', line: 293, plan: 'M3B1-cu_mon-08', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '陷地傷夫克子',
        gloss: 'A woman\'s chart at a fallen seat: harm to the husband and to children (traditional image).', glossVi: 'Nữ mệnh ở hãm địa: thương phu khắc tử (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷夫克子)', domains: ['MARRIAGE', 'CHILDREN', 'KIN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('cu_mon'), SCOPE1('cu_mon'), BRIGHT('cu_mon', ['H']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Continues the 女命 sentence. J2\'s own Cự Môn table labels no seat 陷 (丑未 不得地), so under D1-B this would never match unless 不得地 is read as 陷 (Q-BR-01). Rule G; OD-INTERP-02.',
    },
    {
        id: 'cu_mon:08c', host: 'cu_mon', line: 293, plan: 'M3B1-cu_mon-08', split: 'c', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '丁人遇極淫',
        gloss: 'A woman\'s chart, Đinh births meeting [it]: extremely licentious (traditional image).', glossVi: 'Nữ mệnh, người tuổi Đinh gặp phải: cực dâm (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (極淫)', domains: ['MORALITY'],
        condition: S(and(SEX('female'), HOST('cu_mon'), STEM('Đinh'), RUN('RU.READING_OPEN', '遇 operand (what is met)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (遇: what is met)'],
        notes: '遇 names no operand. Readings: (a) continues 陷地 (Đinh births at a fallen seat); (b) the Đinh birth itself (Cự Môn carries Hóa Kỵ for Đinh in the runtime table, a D-3 matter). Neither is chosen.',
    },
    {
        id: 'cu_mon:08d', host: 'cu_mon', line: 293, plan: 'M3B1-cu_mon-08', split: 'd', layer: 'PROSE', kind: 'OPENING',
        clause: '此星在女命多有瑕玷',
        gloss: 'This star in a woman\'s chart: often blemished (traditional image).', glossVi: 'Sao này ở nữ mệnh thường có tì vết (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (瑕玷)', domains: ['MORALITY', 'CHARACTER'],
        condition: S(and(SEX('female'), HOST('cu_mon'), SCOPE1('cu_mon'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only generic statement: SCOPE-1 (Cự Môn\'s entry lists co-host rows for Thiên Cơ and Thái Dương). OD-INTERP-02: kept whole.',
    },
    // ---- branch table J2:294-299
    {
        id: 'cu_mon:09', host: 'cu_mon', line: 294, plan: 'M3B1-cu_mon-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地',
        clause: '子午宮旺地，丁己癸辛生人福厚',
        gloss: 'Tí/Ngọ, a strong seat: Đinh, Kỷ, Quý, Tân births have ample fortune.', glossVi: 'Cung Tý, Ngọ là vượng địa: người sinh năm Đinh, Kỷ, Quý, Tân phúc dày.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福厚)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), STEM('Đinh', 'Kỷ', 'Quý', 'Tân'))), ex: 'CM_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} EX-4 arms are selected by M3W1B-EX-DOMAIN (exclusionRule): only J2:303 (male, 擎羊/火鈴, EX-2) shares the FORTUNE domain. J2:306 and the J2:292 身命 tail (LONGEVITY/MORALITY/STATUS) and J2:302 (HEALTH/CHARACTER) do not, and are shown together instead.`,
    },
    {
        id: 'cu_mon:10', host: 'cu_mon', line: 294, plan: 'M3B1-cu_mon-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地', seatText: '子午宮旺地',
        clause: '丙戊生人主困',
        gloss: 'Tí/Ngọ: Bính and Mậu births meet hardship.', glossVi: 'Cung Tý, Ngọ: người sinh năm Bính, Mậu chủ khốn.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (主困)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Tí', 'Ngọ'), STEM('Bính', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Unfavourable rows take no EX-4 exclusion (a counter-verse intensifies them). Live peer (Rule E, unruled): J2:292 更會科權祿，終身福厚 (FORTUNE, same seat).`,
    },
    {
        id: 'cu_mon:11', host: 'cu_mon', line: 295, plan: 'M3B1-cu_mon-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '卯酉宮入廟，與天機同度，乙辛己丙生人財官格',
        gloss: 'Mão/Dậu, a temple seat, with Thiên Cơ: Ất, Tân, Kỷ, Bính births form a wealth-and-office pattern.', glossVi: 'Cung Mão, Dậu nhập miếu, đồng độ Thiên Cơ: người sinh năm Ất, Tân, Kỷ, Bính được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('cu_mon'), BR('Mão', 'Dậu'), HOST('thien_co'), STEM('Ất', 'Tân', 'Kỷ', 'Bính'))), ex: 'CM_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Cross-entry live peer (not in the plan): Thiên Cơ J2:147 加巨門羊陀火鈴忌，巳酉丑亥為下局 reaches Cơ–Cự at Dậu, so a Dậu chart is CONTESTED; Mão is not reached.`,
    },
    {
        id: 'cu_mon:12', host: 'cu_mon', line: 295, plan: 'M3B1-cu_mon-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatText: '卯酉宮入廟，與天機同度',
        clause: '丁戊生人有成敗',
        gloss: 'Mão/Dậu with Thiên Cơ: Đinh and Mậu births see success and failure.', glossVi: 'Cung Mão, Dậu cùng Thiên Cơ: người sinh năm Đinh, Mậu có thành có bại.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (有成敗)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Mão', 'Dậu'), HOST('thien_co'), STEM('Đinh', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Cross-entry live peer: the Thiên Cơ table J2:149 gives 財官格 for Mậu at the same pair and seats (DSP-22 pattern, not listed in DSP-22), so a Mậu chart is CONTESTED; Đinh is silent in J2:149.`,
    },
    {
        id: 'cu_mon:13', host: 'cu_mon', line: 296, plan: 'M3B1-cu_mon-13', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '寅申宮入廟，與太陽同度，庚癸辛生人財官格',
        gloss: 'Dần/Thân, a temple seat, with Thái Dương: Canh, Quý, Tân births form a wealth-and-office pattern.', glossVi: 'Cung Dần, Thân nhập miếu, đồng độ Thái Dương: người sinh năm Canh, Quý, Tân được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('cu_mon'), BR('Dần', 'Thân'), HOST('thai_duong'), STEM('Canh', 'Quý', 'Tân'))), ex: 'CM_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with the Thái Dương row J2:167 (Canh agrees; DSP-22 pattern).`,
    },
    {
        id: 'cu_mon:14', host: 'cu_mon', line: 297, plan: 'M3B1-cu_mon-14', layer: 'BRANCH_TABLE', kind: 'SOLO', seatLabel: '旺宮',
        clause: '巳亥旺宮單守，癸辛丙生人財官格',
        gloss: 'Tị/Hợi, a strong seat, guarding alone: Quý, Tân, Bính births form a wealth-and-office pattern.', glossVi: 'Cung Tị, Hợi vượng cung, đơn thủ: người sinh năm Quý, Tân, Bính được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('cu_mon'), BR('Tị', 'Hợi'), NEED('solo_host', '單守 (J2:297): which stars break guarding alone'), STEM('Quý', 'Tân', 'Bính'))), ex: 'CM_TABLE',
        encodeStatus: 'NEEDS_PREDICATE', blockers: [], disputes: TABLE_DISPUTES,
        predicateQuestion: 'solo_host for 單守 (J2:297): which stars break "guarding alone"? (a) any other main star: never true here, because Cự Môn has no main co-host at Tị/Hợi, so 單守 would be redundant; (b) any other star of any kind (SOLO-DEF NO_OTHER_STAR); (c) a named set (e.g. the auxiliaries or the malefics). J2 writes 單守 without a definition; SOLO-DEF (獨守, J2:467 by analogy) is not a definition of 單守. Encoded as a placeholder until H-P2-1 answers.',
        notes: `${SEAT_LABEL_NOTE} 單守 is a placeholder (NEEDS_PREDICATE), not SOLO-DEF's host_stars form: the user-requested definition question is in predicateQuestion. Geometry: Tị/Hợi never holds another main star with Cự Môn, so reading (a) is always MATCH.`,
    },
    {
        id: 'cu_mon:15', host: 'cu_mon', line: 298, plan: 'M3B1-cu_mon-15', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平',
        clause: '辰戌宮和平，癸辛生人主貴',
        gloss: 'Thìn/Tuất, a level seat: Quý and Tân births are noble.', glossVi: 'Cung Thìn, Tuất bình hòa: người sinh năm Quý, Tân chủ quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (主貴)', domains: ['STATUS'],
        condition: S(and(HOST('cu_mon'), BR('Thìn', 'Tuất'), STEM('Quý', 'Tân'))), ex: 'CM_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: SEAT_LABEL_NOTE,
    },
    {
        id: 'cu_mon:16', host: 'cu_mon', line: 298, plan: 'M3B1-cu_mon-16', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatText: '辰戌宮和平',
        clause: '丁生人困',
        gloss: 'Thìn/Tuất: Đinh births meet hardship.', glossVi: 'Cung Thìn, Tuất: người sinh năm Đinh khốn.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (困)', domains: ['FORTUNE'],
        condition: S(and(HOST('cu_mon'), BR('Thìn', 'Tuất'), STEM('Đinh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with J2:292 六庚六丁生人，辰戌安命卻不富貴.`,
    },
    {
        id: 'cu_mon:17', host: 'cu_mon', line: 299, plan: 'M3B1-cu_mon-17', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '不得地',
        clause: '丑未宮不得地，癸辛丙生人財官格',
        gloss: 'Sửu/Mùi, not a fitting seat: Quý, Tân, Bính births form a wealth-and-office pattern.', glossVi: 'Cung Sửu, Mùi bất đắc địa: người sinh năm Quý, Tân, Bính được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('cu_mon'), BR('Sửu', 'Mùi'), STEM('Quý', 'Tân', 'Bính'))), ex: 'CM_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        inadmissible: ['SCOPE-1/REPLACE: the row does not name Thiên Đồng, who always co-hosts at Sửu/Mùi; a solo gate host_stars(menh,[cu_mon],exact) can never hold there (A3), so SCOPE-1 cannot change the result and no SCOPE-1 node is encoded.'],
        notes: `${SEAT_LABEL_NOTE} Co-host unstated (plan cohostUnstatedTableClauses). Shown with the Thiên Đồng row J2:207 (CSI-v2-thien_dong-menh-15; Tân agrees).`,
    },
    // ---- 男命 verses J2:301-303
    {
        id: 'cu_mon:18', host: 'cu_mon', line: 301, plan: 'M3B1-cu_mon-18', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '巨門子午二宮逢，局中得遇以為榮，三合化吉科權祿，官高極品衣紫袍',
        gloss: 'Cự Môn at Tí or Ngọ, met within the pattern, is glorious; with Khoa, Quyền, Lộc in the trine, the highest office.',
        glossVi: 'Cự Môn gặp ở hai cung Tý, Ngọ, trong cục gặp được là vinh; tam hợp hóa cát Khoa Quyền Lộc thì quan cao cực phẩm, mặc áo tía.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (以為榮, 官高極品)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(SEX('male'), HOST('cu_mon'), BR('Tí', 'Ngọ'), RUN('RU.UNDEFINED_SET', '局中得遇 / 化吉 (what is met in the pattern)'), quorum(['hoa_khoa', 'hoa_quyen', 'hoa_loc'], true))),
        ex: 'CM_MALE', encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (局中得遇 / 化吉)', 'D-3', 'DSP-59'],
        notes: '男命 heading J2:300 (SOURCE_STATED gate, DSP-58 ruling). 三合 is a written zone (tam hợp), so DSP-64 is inadmissible. The block\'s counter-verses J2:302/303 share no domain with it, so it has no exclusion (M3W1B-EX-DOMAIN); they are shown together.',
    },
    {
        id: 'cu_mon:19', host: 'cu_mon', line: 302, plan: 'M3B1-cu_mon-19', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '此星化暗不宜逢，更會殺星愈肆兇，唇齒有傷兼性猛，若然入廟可和平',
        gloss: 'This star turns dark and is not good to meet; meeting sát stars it is fiercer: harm to lips and teeth, a fierce temper; in a temple seat it can be calm.',
        glossVi: 'Sao này hóa ám, không nên gặp; lại hội sát tinh càng hung: môi răng có thương tổn, tính mạnh bạo; nếu nhập miếu thì có thể bình hòa.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (愈肆兇, 唇齒有傷)', domains: ['HEALTH', 'CHARACTER'],
        condition: S(and(SEX('male'), HOST('cu_mon'), RUN('RU.UNDEFINED_SET', '殺星 (which sát stars)'))),
        exclusion: BRIGHT('cu_mon', ['M']), encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (殺星)', 'D-1'],
        notes: '殺星 is an undefined set (RU.UNDEFINED_SET). 若然入廟可和平 is the clause\'s own exception (SOURCE_STATED exclusion; the grade is SCH.BRIGHTNESS). 化暗 is the star identity of J2:292 (not encoded). Rule G (唇齒有傷 is a traditional image).',
    },
    {
        id: 'cu_mon:20', host: 'cu_mon', line: 303, plan: 'M3B1-cu_mon-20', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '巨門守命遇擎羊，火鈴逢之事不祥，為人性急多顛倒，百事茫茫亂主張',
        gloss: 'Cự Môn guarding Mệnh meeting Kình Dương, or Hỏa and Linh: matters are inauspicious; hasty, often confused, without a plan.',
        glossVi: 'Cự Môn thủ Mệnh gặp Kình Dương, Hỏa Linh gặp nữa thì việc bất tường; người tính gấp, hay đảo điên, trăm việc mờ mịt, chủ trương rối loạn.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (事不祥)', domains: ['FORTUNE', 'CHARACTER'],
        condition: S(and(SEX('male'), HOST('cu_mon'), meetCond(['kinh_duong', 'hoa_tinh', 'linh_tinh']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-11', 'DSP-64'],
        notes: '遇/逢 name no zone: host presence MATCH, a star only elsewhere in tam phương tứ chính UNRESOLVED (DSP-11 single arm, DSP-64 zone). 擎羊 and 火鈴 are read disjunctively (any); a cumulative reading (擎羊 and 火鈴) is an open reading, not encoded.',
    },
    // ---- 女命 verses J2:305-306
    {
        id: 'cu_mon:21a', host: 'cu_mon', line: 305, plan: 'M3B1-cu_mon-21', split: 'a', layer: 'VERSE_FEMALE', kind: 'GRADE',
        clause: '巨門旺地多生吉',
        gloss: 'Cự Môn at a strong seat brings much good.', glossVi: 'Cự Môn ở vượng địa sinh nhiều điều cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (多生吉)', domains: ['FORTUNE'],
        condition: S(and(SEX('female'), HOST('cu_mon'), BRIGHT('cu_mon', ['V']))), ex: 'CM_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: '女命 heading J2:304. Under D1-B, J2 grades Cự Môn 旺 at Tí/Ngọ and Tị/Hợi (J2:294, 297).',
    },
    {
        id: 'cu_mon:21b', host: 'cu_mon', line: 305, plan: 'M3B1-cu_mon-21', split: 'b', layer: 'VERSE_FEMALE', kind: 'MINOR_VARIANT',
        clause: '左右加臨壽更長',
        gloss: 'With Tả Phù or Hữu Bật added, a longer life (traditional image).', glossVi: 'Tả Hữu gia lâm thì thọ càng dài (hình ảnh truyền thống).',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (壽更長)', domains: ['LONGEVITY'],
        condition: S(and(SEX('female'), HOST('cu_mon'), BRIGHT('cu_mon', ['V']), ADD_LIST(['ta_phu', 'huu_bat']))), ex: 'CM_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notComputableExtra: ['DSP-12/PAIR_CONJUNCTIVE (左右 both required: admissible on this condition-side pair, not generated on a B3-ADJ host-presence node; NOT_COMPUTABLE_YET)'],
        notes: 'Continues 旺地. 加臨 is a bare 加 (B3-ADJ-v1-016, host presence); 左右 read disjunctively (DSP-12). Rule G.',
    },
    {
        id: 'cu_mon:21c', host: 'cu_mon', line: 305, plan: 'M3B1-cu_mon-21', split: 'c', layer: 'VERSE_FEMALE', kind: 'GRADE',
        clause: '女人得此誠為貴，簾卷珍珠坐繡房',
        gloss: 'A woman who has this is truly noble, sitting in an embroidered chamber behind pearl curtains.', glossVi: 'Đàn bà được cách này thật là quý, rèm cuốn ngọc trai, ngồi phòng thêu.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (誠為貴)', domains: ['STATUS'],
        condition: S(and(SEX('female'), HOST('cu_mon'), BRIGHT('cu_mon', ['V']))), ex: 'CM_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: '得此 is read as the 旺地 configuration of the line; whether it also requires 左右 is an open reading.',
    },
    {
        id: 'cu_mon:22', host: 'cu_mon', line: 306, plan: 'M3B1-cu_mon-22', layer: 'VERSE_FEMALE', kind: 'GRADE',
        clause: '巨門命陷主淫娼，侍女偏房免災殃，相貌清奇多近寵，不然壽夭或兇亡',
        gloss: 'Cự Môn fallen in Mệnh: licentious; as a maid or concubine she avoids calamity; striking looks, often favoured; otherwise a short life or a violent end (traditional image).',
        glossVi: 'Cự Môn ở Mệnh hãm địa chủ dâm xướng; làm thị nữ, thiên phòng thì tránh tai ương; tướng mạo thanh kỳ, hay được sủng; nếu không thì yểu thọ hoặc hung vong (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (淫娼, 壽夭或兇亡)', domains: ['MORALITY', 'STATUS', 'LONGEVITY'],
        condition: S(and(SEX('female'), HOST('cu_mon'), BRIGHT('cu_mon', ['H']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1'],
        notes: '侍女偏房免災殃 is a status-conditioned mitigation (not chart data; not encoded). Rule G; OD-INTERP-02: kept whole. J2\'s table labels no Cự Môn seat 陷 (see 08b).',
    },

    // ===================================================== Thiên Tướng (天相), J2:312-326
    {
        id: 'thien_tuong:02', host: 'thien_tuong', line: 312, plan: 'M3B1-thien_tuong-02', layer: 'PROSE', kind: 'OPENING',
        clause: '為人相貌敦厚持重，清白好酒食，衣祿豐足',
        gloss: 'Honest and steady in looks and manner, clean-living, fond of food and drink; clothing and income ample.',
        glossVi: 'Người tướng mạo đôn hậu, trì trọng, thanh bạch, thích ăn uống; y lộc đầy đủ.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (衣祿豐足)', domains: ['CHARACTER', 'WEALTH'],
        condition: S(and(HOST('thien_tuong'), SCOPE1('thien_tuong'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Opening after the identity clause. SCOPE-1: the entry lists co-host rows (廉貞, 紫微, 武曲) and 化廉貞之惡.',
    },
    {
        id: 'thien_tuong:03', host: 'thien_tuong', line: 312, plan: 'M3B1-thien_tuong-03', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '紫府左右昌曲日月嘉會，財官雙美，位至三公',
        gloss: 'With Tử Vi, Thiên Phủ, Tả, Hữu, Xương, Khúc, Sun and Moon meeting well: wealth and office both fine, rank among the three dukes.',
        glossVi: 'Tử Phủ, Tả Hữu, Xương Khúc, Nhật Nguyệt gia hội: tài quan song mỹ, vị đến tam công.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官雙美)', domains: ['STATUS', 'WEALTH', 'OFFICE'],
        condition: S(and(HOST('thien_tuong'), quorum(['tu_vi', 'thien_phu', 'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thai_duong', 'thai_am']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64'],
        notComputableExtra: ['DSP-12/PAIR_CONJUNCTIVE (左右 inside a quorum subtree: the rewrite is undefined on a quorum; NOT_COMPUTABLE_YET)'],
        notes: '嘉會: DSP-59 quorum, zone unstated (DSP-64). Structural fact: Thiên Phủ always sits in Thiên Tướng\'s tam hợp, so one more listed star in the zone meets the quorum.',
    },
    {
        id: 'thien_tuong:04a', host: 'thien_tuong', line: 312, plan: 'M3B1-thien_tuong-04', split: 'a', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '與武破羊陀同行則為巧藝',
        gloss: 'Going together with Vũ Khúc, Phá Quân, Kình or Đà: a craftsman.', glossVi: 'Cùng Vũ, Phá, Kình, Đà đồng hành thì làm nghề xảo nghệ.',
        valence: 'MIXED', valenceBasis: 'B3_ENCODING (a vocation without a cát/hung word; J2:323 calls the 武破 case 兇 with malefics)', domains: ['VOCATION'],
        condition: S(and(HOST('thien_tuong'), RUN('RU.READING_OPEN', '同行 (zone and quorum of the 武破羊陀 list)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (同行: zone and quorum)'],
        notes: '同行 has no registered reading (not in the DSP-59 verb list, not a bare 加). Readings: (a) same palace with any of the four (Phá Quân never shares Thiên Tướng\'s palace; Vũ Khúc only at Dần/Thân); (b) a meeting in the zone (Phá Quân always sits opposite, so a zone quorum would nearly always hold). Neither is chosen.',
    },
    {
        id: 'thien_tuong:04b', host: 'thien_tuong', line: 312, plan: 'M3B1-thien_tuong-04', split: 'b', layer: 'PROSE', kind: 'TAIL',
        clause: '更加火鈴巨機，則傷刑不善終',
        gloss: 'Further adding Hỏa, Linh, Cự Môn or Thiên Cơ: injury and punishment, no good end (traditional image).', glossVi: 'Lại thêm Hỏa, Linh, Cự, Cơ thì thương hình, không được chết lành (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷刑不善終)', domains: ['HEALTH', 'LONGEVITY'],
        condition: S(and(HOST('thien_tuong'), RUN('RU.READING_OPEN', '同行 (zone and quorum of the 武破羊陀 list)'), ADD_LIST(['hoa_tinh', 'linh_tinh', 'cu_mon', 'thien_co']))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (同行, inherited)'],
        notes: '更加 escalates the 同行 condition (再/更 pattern: J2:606, 608, 612). 加 keeps host presence (B3-ADJ-v1-016). Structural fact: Cự Môn and Thiên Cơ never share Thiên Tướng\'s palace, so only 火鈴 can satisfy the host leaf. Rule G.',
    },
    {
        id: 'thien_tuong:04c', host: 'thien_tuong', line: 312, plan: 'M3B1-thien_tuong-04', split: 'c', layer: 'PROSE', kind: 'CO_HOST_VARIANT',
        clause: '天相又能化廉貞之惡',
        gloss: 'Thiên Tướng can also transform Liêm Trinh\'s harm.', glossVi: 'Thiên Tướng lại có thể hóa giải cái ác của Liêm Trinh.',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (a mitigation: 化…之惡)', domains: ['FORTUNE', 'CHARACTER'],
        condition: S(and(HOST('thien_tuong'), HOST('liem_trinh'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        conditionEvidence: [{ line: 219, text: '此星最喜天相同宮能化其惡', role: 'condition' }],
        notes: 'Same-palace reading: the Liêm Trinh entry states it (J2:219 此星最喜天相同宮能化其惡). They co-host only at Tí/Ngọ.',
    },
    {
        id: 'thien_tuong:05a', host: 'thien_tuong', line: 313, plan: 'M3B1-thien_tuong-05', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '女命入廟性溫和，衣祿遂心',
        gloss: 'A woman\'s chart in a temple seat: gentle; clothing and income as wished.', glossVi: 'Nữ mệnh nhập miếu tính ôn hòa, y lộc toại lòng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (衣祿遂心)', domains: ['CHARACTER', 'WEALTH'],
        condition: S(and(SEX('female'), HOST('thien_tuong'), SCOPE1('thien_tuong'), BRIGHT('thien_tuong', ['M']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        notes: 'Under D1-B, J2 grades Thiên Tướng 入廟 at Tí/Ngọ, Dần/Thân and Sửu (J2:314, 317, 318).',
    },
    {
        id: 'thien_tuong:05b', host: 'thien_tuong', line: 313, plan: 'M3B1-thien_tuong-05', split: 'b', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '僧道屯吉',
        gloss: 'A woman\'s chart: for clergy, 屯 (hardship) and 吉 (good) are both written; the reading is open.', glossVi: 'Nữ mệnh: với tăng đạo, chữ 屯 (truân) và 吉 (cát) đều có; cách đọc chưa rõ.',
        valence: 'MIXED', valenceBasis: 'B3_ENCODING (屯 and 吉 both literal; reading open)', domains: ['VOCATION'],
        condition: S(and(SEX('female'), HOST('thien_tuong'), SCOPE1('thien_tuong'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a', 'RU.READING_OPEN (屯吉: verdict wording, not an operand)'],
        notes: 'Aligned with wave 1a (pha_quan J2:367 僧道宜之): a chart-conditioned vocational statement. The chart condition is encoded (女命 line, Thiên Tướng in Mệnh, SCOPE-1); 僧道 scopes the statement (domain VOCATION), it is not a condition node, so the unit never asks whether the native is clergy. Valence MIXED because 屯 and 吉 are both written.',
    },
    // ---- branch table J2:314-319
    {
        id: 'thien_tuong:06', host: 'thien_tuong', line: 314, plan: 'M3B1-thien_tuong-06', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '子午宮入廟，與廉貞同度，丁己癸甲生人財官格',
        gloss: 'Tí/Ngọ, a temple seat, with Liêm Trinh: Đinh, Kỷ, Quý, Giáp births form a wealth-and-office pattern.', glossVi: 'Cung Tý, Ngọ nhập miếu, đồng độ Liêm Trinh: người sinh năm Đinh, Kỷ, Quý, Giáp được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_tuong'), BR('Tí', 'Ngọ'), HOST('liem_trinh'), STEM('Đinh', 'Kỷ', 'Quý', 'Giáp'))), ex: 'TT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} EX-4 arms are selected by M3W1B-EX-DOMAIN (exclusionRule): only J2:326 (female, 破軍七殺來相會 / 羊陀火鈴; STATUS) qualifies. Structural fact: Phá Quân always sits opposite Thiên Tướng and Thất Sát never enters its zone, so the 破軍七殺 quorum is exactly one member on every chart (UNRESOLVED), and female charts stay UNRESOLVED unless excluded. Shown with the Liêm Trinh row J2:220 (Đinh, Kỷ, Giáp agree; Quý only here).`,
    },
    {
        id: 'thien_tuong:07', host: 'thien_tuong', line: 315, plan: 'M3B1-thien_tuong-07', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地',
        clause: '卯酉宮陷地，乙辛生人吉',
        gloss: 'Mão/Dậu, a fallen seat: Ất and Tân births are fortunate.', glossVi: 'Cung Mão, Dậu hãm địa: người sinh năm Ất, Tân cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (吉)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_tuong'), BR('Mão', 'Dậu'), STEM('Ất', 'Tân'))), ex: 'TT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} The seat label is 陷 while the stem verdict is 吉: kept as written (Rule E).`,
    },
    {
        id: 'thien_tuong:08', host: 'thien_tuong', line: 315, plan: 'M3B1-thien_tuong-08', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地', seatText: '卯酉宮陷地',
        clause: '甲庚生人主困',
        gloss: 'Mão/Dậu (row seat): Giáp and Canh births meet hardship.', glossVi: 'Cung Mão, Dậu (theo dòng): người sinh năm Giáp, Canh chủ khốn.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (主困)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_tuong'), ROWSEAT('Mão', 'Dậu'), STEM('Giáp', 'Canh'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['M3W1B-ROW-SEAT (seat attachment)'], disputes: TABLE_DISPUTES,
        notes: 'The sentence names no seat (plan: ATTACHMENT_UNSTATED). It is read on its row\'s seat (M3W1B-ROW-SEAT, PROJECT_CONVENTION); the recorded alternative UNATTACHED drops the branch leaf. J2 writes seatless verdicts only inside a row (compare J2:168, where each sentence names its own seat).',
    },
    {
        id: 'thien_tuong:09', host: 'thien_tuong', line: 316, plan: 'M3B1-thien_tuong-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '得地',
        clause: '辰戌宮得地，與紫微同度，財官格',
        gloss: 'Thìn/Tuất, a fitting seat, with Tử Vi: a wealth-and-office pattern.', glossVi: 'Cung Thìn, Tuất đắc địa, đồng độ Tử Vi: cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_tuong'), BR('Thìn', 'Tuất'), HOST('tu_vi'))), ex: 'TT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-22', 'DSP-29'],
        existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-23', relation: 'SAME_LOCATOR', primary: 'J2:316', specsExclusionAlternative: true,
            note: 'J2:316 is the primary locator of CSI-v1-tu_vi-menh-23 (starId tu_vi, sourceEntry thien_tuong; same condition tree: Thiên Tướng with Tử Vi in Mệnh at Thìn/Tuất, no stem). Exclusion forms differ: the SPECS candidate uses the Tử Vi entry counter-verses (J2:135/137/139 male quorum of 羊陀火鈴; J2:127 sex-neutral sát arm); this unit uses the Thiên Tướng entry (EX-4, J2:326). Which entry governs the pair is an open D-8 question. Both forms are kept: this exclusion, and the SPECS exclusion as the EX-4/WHICH_ENTRY_TU_VI alternative. Migrate (H-P1-3) and add this cell\'s anchor; do not encode twice.' },
        notes: `${SEAT_LABEL_NOTE} No stem list (DSP-22: the Tử Vi entry J2:133 lists 乙己甲庚癸; silence is not conflict, and no union or intersection is taken). Shown with CSI-v1-tu_vi-menh-08 (SOURCE_DISPUTED).`,
    },
    {
        id: 'thien_tuong:10', host: 'thien_tuong', line: 317, plan: 'M3B1-thien_tuong-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '丑入廟／未得地',
        clause: '丑宮入廟未宮得地，加吉星財官格',
        gloss: 'Sửu a temple seat, Mùi a fitting seat: with auspicious stars added, a wealth-and-office pattern.', glossVi: 'Cung Sửu nhập miếu, Mùi đắc địa: gia cát tinh thì được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_tuong'), BR('Sửu', 'Mùi'), RUN('RU.UNDEFINED_SET', '吉星 (which auspicious stars)'))), ex: 'TT_TABLE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)', 'D-1 (seat label)'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} 吉星 is undefined (RU.UNDEFINED_SET), never filled from a roster. DSP-40: the two seats carry different grades, both favourable, and the verdict follows both, so both seats are kept (DSP-40's intersection concerns lines whose seats differ in polarity).`,
    },
    {
        id: 'thien_tuong:11', host: 'thien_tuong', line: 318, plan: 'M3B1-thien_tuong-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '寅申宮入廟，與武曲同度，丁甲庚生人財官格',
        gloss: 'Dần/Thân, a temple seat, with Vũ Khúc: Đinh, Giáp, Canh births form a wealth-and-office pattern.', glossVi: 'Cung Dần, Thân nhập miếu, đồng độ Vũ Khúc: người sinh năm Đinh, Giáp, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_tuong'), BR('Dần', 'Thân'), HOST('vu_khuc'), STEM('Đinh', 'Giáp', 'Canh'))), ex: 'TT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: `${SEAT_LABEL_NOTE} Shown with the Vũ Khúc row J2:186 (Đinh, Giáp, Canh agree; Kỷ only there). That pair is a DSP-22 pattern not listed in DSP-22.`,
    },
    {
        id: 'thien_tuong:12', host: 'thien_tuong', line: 319, plan: 'M3B1-thien_tuong-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '得地',
        clause: '巳亥宮得地，丙戊壬生人為福',
        gloss: 'Tị/Hợi, a fitting seat: Bính, Mậu, Nhâm births are blessed.', glossVi: 'Cung Tị, Hợi đắc địa: người sinh năm Bính, Mậu, Nhâm được phúc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (為福)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_tuong'), BR('Tị', 'Hợi'), STEM('Bính', 'Mậu', 'Nhâm'))), ex: 'TT_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        notes: SEAT_LABEL_NOTE,
    },
    // ---- 男命 verses J2:321-323
    {
        id: 'thien_tuong:13', host: 'thien_tuong', line: 321, plan: 'M3B1-thien_tuong-13', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天相星辰貴等倫，照守身命喜無垠，為官必主居元宰，三合相逢福不輕',
        gloss: 'Thiên Tướng is a noble star; shining on or guarding Thân and Mệnh, joy without bound; in office a chief minister; meeting in the trine, no light fortune.',
        glossVi: 'Thiên Tướng là sao quý; chiếu thủ Thân Mệnh vui mừng vô hạn; làm quan tất ở ngôi tể tướng; tam hợp tương phùng phúc không nhẹ.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (喜無垠, 福不輕)', domains: ['STATUS', 'OFFICE', 'FORTUNE'],
        condition: S(and(SEX('male'), HOST('thien_tuong'), NEED('body_palace', '照守身命 (Thân and Mệnh, or either)'), RUN('RU.READING_OPEN', '三合相逢 (what meets in the trine)'))), ex: 'TT_MALE',
        encodeStatus: 'NEEDS_PREDICATE', blockers: ['H-P2-1 body_palace', 'RU.READING_OPEN (照守身命, 三合相逢)'],
        notes: '照守身命: Thân and Mệnh (needs body_palace) or either (then Mệnh suffices); 照 adds a zone question (ZHAO-ZONE is defined for J2:604 only). 三合相逢 names no operand. Counter-verse J2:323 of the same block (FORTUNE) is its EX-1 arm (M3W1B-EX-DOMAIN).',
    },
    {
        id: 'thien_tuong:14', host: 'thien_tuong', line: 322, plan: 'M3B1-thien_tuong-14', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天相吉星為命主，必定斯人多克己，財官祿主旺家資，權壓當時誰不美',
        gloss: 'With the auspicious Thiên Tướng as master of Mệnh: surely self-restrained; wealth, office and income thrive; authority over the age.',
        glossVi: 'Thiên Tướng cát tinh làm chủ Mệnh: người ấy tất biết khắc kỷ; tài quan lộc vượng gia tư; quyền áp đương thời, ai chẳng khen.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (旺家資, 誰不美)', domains: ['CHARACTER', 'WEALTH', 'STATUS'],
        condition: S(and(SEX('male'), HOST('thien_tuong'), SCOPE1('thien_tuong'))), ex: 'TT_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        inadmissible: ['命主 as Chủ Mệnh: Thiên Tướng is never a Chủ Mệnh star (engine chuMenh on 17,073 cast charts takes only Tham Lang, Văn Khúc, Lộc Tồn, Vũ Khúc, Liêm Trinh, Phá Quân, Cự Môn), so that reading is structurally impossible (A3); 命主 is read as the star in Mệnh.'],
        notes: 'Plan flags corrected: 吉星 here describes Thiên Tướng itself (not an undefined set) and 旺家資 is not a grade. Host-only generic verse: SCOPE-1.',
    },
    {
        id: 'thien_tuong:15a', host: 'thien_tuong', line: 323, plan: 'M3B1-thien_tuong-15', split: 'a', layer: 'VERSE_MALE', kind: 'CO_HOST_VARIANT',
        clause: '天相之星武破同，羊陀火鈴更為兇，或作技術經商輩',
        gloss: 'Thiên Tướng with Vũ Khúc or Phá Quân, and Kình, Đà, Hỏa or Linh: more inauspicious; perhaps a technician or merchant.',
        glossVi: 'Thiên Tướng cùng Vũ, Phá, thêm Kình Đà Hỏa Linh càng hung; hoặc làm kỹ thuật, buôn bán.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (更為兇)', domains: ['FORTUNE', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('thien_tuong'), EITHER('vu_khuc', 'pha_quan'), ADD_LIST(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12', 'B3-ADJ-v1-016'],
        inadmissible: ['DSP-12/PAIR_CONJUNCTIVE: 武破 conjunctive (both in the palace) is structurally impossible (Phá Quân is always opposite Thiên Tướng); A3.', 'The 破 leg of 武破同: Phá Quân never shares Thiên Tướng\'s palace, so only Vũ Khúc (Dần/Thân) can satisfy it (A3; the leaf is kept because the source names it).'],
        notes: '武破同 is read as either star in the palace (only Vũ Khúc at Dần/Thân can hold). 羊陀火鈴 is a bare list (host presence, B3-ADJ-v1-016). 或作技術經商輩 is attached to the whole condition (PVE: narrower). 武破同 alone (without malefics) has no stated outcome (更 implies one); not authored.',
    },
    {
        id: 'thien_tuong:15b', host: 'thien_tuong', line: 323, plan: 'M3B1-thien_tuong-15', split: 'b', layer: 'VERSE_MALE', kind: 'PROSE_CLAUSE',
        clause: '若在空門享福隆',
        gloss: 'If in religious life, abundant fortune.', glossVi: 'Nếu ở cửa thiền thì hưởng phúc dồi dào.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (享福隆)', domains: ['FORTUNE', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('thien_tuong'), EITHER('vu_khuc', 'pha_quan'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12'],
        inadmissible: ['The 破 leg of 武破同: Phá Quân always sits opposite Thiên Tướng and never shares its palace, so only Vũ Khúc (Dần/Thân) can satisfy it (A3; the leaf is kept because the source names it).'],
        notes: 'Aligned with wave 1a (僧道 handling): a chart-conditioned vocational statement. The chart condition is the verse\'s 武破同 (男命 heading); 空門 scopes the statement (domain VOCATION) and is not a condition node. Whether it also needs the 羊陀火鈴 of the preceding hemistich is open (that narrower condition is thien_tuong:15a).',
    },
    // ---- 女命 verses J2:325-326
    {
        id: 'thien_tuong:16', host: 'thien_tuong', line: 325, plan: 'M3B1-thien_tuong-16', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '女人之命天相星，性格聰明百事寧，衣祿豐盈財帛足，旺夫貴子顯門庭',
        gloss: 'A woman\'s chart with Thiên Tướng: intelligent, all matters at peace, ample clothing and wealth, prospering husband and noble children.',
        glossVi: 'Mệnh đàn bà có Thiên Tướng: tính cách thông minh, trăm việc yên; y lộc dồi dào, tài bạch đủ; vượng phu quý tử, rạng rỡ môn đình.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (百事寧, 旺夫貴子)', domains: ['CHARACTER', 'WEALTH', 'MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thien_tuong'), SCOPE1('thien_tuong'))), ex: 'TT_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a', 'DSP-59'],
        notes: '女命 heading J2:324. The block\'s counter-verse J2:326 is its EX-1 arm (MARRIAGE overlaps; M3W1B-EX-DOMAIN); its 破軍七殺 quorum is UNRESOLVED on every chart (see thien_tuong:06), so the unit is UNRESOLVED on every female chart it is not EXCLUDED on; the decisive sets are recorded per witness. Rule G.',
    },
    {
        id: 'thien_tuong:17', host: 'thien_tuong', line: 326, plan: 'M3B1-thien_tuong-17', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '破軍七殺來相會，羊陀火鈴最所忌，孤刑克害六親無，只可偏房與侍婢',
        gloss: 'With Phá Quân and Thất Sát coming to meet, Kình, Đà, Hỏa and Linh most dreaded: solitary, harmed, no kin; fit only as a concubine or maid (traditional image).',
        glossVi: 'Phá Quân, Thất Sát đến hội, Kình Đà Hỏa Linh là điều kỵ nhất: cô hình khắc hại, không lục thân; chỉ làm thiên phòng, tì thiếp (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤刑克害, 只可偏房)', domains: ['KIN', 'MARRIAGE', 'STATUS'], kinRole: 'KIN_GENERAL',
        condition: S(and(SEX('female'), HOST('thien_tuong'), TT_326(false))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-11'],
        notes: '來相會 is a meeting verb (DSP-59 quorum, zone unstated DSP-64); 羊陀火鈴最所忌 is read under the same verb. Structural fact: the 破軍七殺 quorum is exactly one member (Phá Quân) on every chart, so that arm is UNRESOLVED; two or more of 羊陀火鈴 in the zone MATCH. OD-INTERP-02: kept whole; Rule G.',
    },
];

/** Clauses of the plan's two cells that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [
    { plan: 'M3B1-cu_mon-01', host: 'cu_mon', line: 292, clause: '巨門水，北鬥化暗，主是非', reason: 'STAR_IDENTITY, not placement: element (水), dipper (北斗), transformation (化暗) and 主是非, a star attribute ("governs is not occupies", contract §3.2). Not encoded as a Mệnh unit; SCOPE-1 does not reach it.' },
    { plan: 'M3B1-thien_tuong-01', host: 'thien_tuong', line: 312, clause: '天相水，南鬥化印，為官祿主', reason: 'STAR_IDENTITY: 為官祿主 is the contract\'s own example of "governs" (Quan Lộc), never a Mệnh placement (contract §3.2).' },
];
export const NOT_AUTHORED = [
    { cell: 'menh:cu_mon', startLine: 307, endLine: 310, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan (j2Layout.excludedTimeLimit) and by KRB35-MENH-CU-MON.' },
    { cell: 'menh:thien_tuong', startLine: 327, endLine: 330, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan and by KRB35-MENH-THIEN-TUONG.' },
];

// Rule E relations (contract §6.3, A3). Domain rule used here (AI ruling, recorded): an opposite-polarity pair on
// overlapping conditions and an overlapping domain is a live peer unless one side is already encoded as the other's
// exclusion; a pair on disjoint domains or disjoint operands is SHOWN_TOGETHER or NONE.
const ext = (cellId, plan, line, clause, extra = {}) => ({ cellId, planClauseId: plan, line, clause, ...extra });
const AUTHORED_RELATIONS = [
    // internal, Cự Môn
    { left: 'cu_mon:05', right: 'cu_mon:10', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same seat and stems, both unfavourable (KIN/LONGEVITY vs FORTUNE).' },
    { left: 'cu_mon:04', right: 'cu_mon:16', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Thìn/Tuất, Đinh in both; both unfavourable.' },
    { left: 'cu_mon:03', right: 'cu_mon:09', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tí, Quý/Tân in both; both favourable.' },
    { left: 'cu_mon:03', right: 'cu_mon:11', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mão, Tân in both; both favourable.' },
    { left: 'cu_mon:10', right: 'cu_mon:07b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Tí/Ngọ: 主困 (Bính/Mậu) against 終身福厚 (身命居子午 with 科權祿); opposite polarity, both FORTUNE; no ruling. Fail-closed (A3).' },
    { left: 'cu_mon:10', right: 'cu_mon:07a', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Tí/Ngọ: 主困 against 石中隱玉格 (STATUS/FORTUNE); opposite polarity, overlapping domain; no ruling. Fail-closed (A3).' },
    { left: 'cu_mon:05', right: 'cu_mon:07a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'KIN/LONGEVITY against STATUS/FORTUNE: disjoint domains.' },
    { left: 'cu_mon:10', right: 'cu_mon:18', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against STATUS/OFFICE: disjoint domains.' },
    { left: 'cu_mon:09', right: 'cu_mon:19', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'HEALTH/CHARACTER against FORTUNE; 殺星 undefined, so not an EX-4 arm.' },
    { left: 'cu_mon:09', right: 'cu_mon:08b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'KIN against FORTUNE.' },
    // internal, Thiên Tướng
    { left: 'thien_tuong:11', right: 'thien_tuong:04a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'VOCATION (巧藝) against STATUS/WEALTH.' },
    { left: 'thien_tuong:02', right: 'thien_tuong:04b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'CHARACTER/WEALTH against HEALTH/LONGEVITY.' },
    { left: 'thien_tuong:07', right: 'thien_tuong:08', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Same row, disjoint stems.' },
    { left: 'cu_mon:09', right: 'cu_mon:07c', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against LONGEVITY/MORALITY/STATUS (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:09', right: 'cu_mon:22', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against MORALITY/STATUS/LONGEVITY (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:18', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/OFFICE against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:18', right: 'cu_mon:19', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/OFFICE against HEALTH/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:07b', right: 'cu_mon:07c', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against LONGEVITY/MORALITY/STATUS (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:21a', right: 'cu_mon:22', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against MORALITY/STATUS/LONGEVITY (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:11', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:13', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:14', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:15', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'cu_mon:17', right: 'cu_mon:20', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/CHARACTER (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'thien_tuong:14', right: 'thien_tuong:15a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'CHARACTER/WEALTH/STATUS against FORTUNE/VOCATION (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'thien_tuong:11', right: 'thien_tuong:15a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE/VOCATION (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'thien_tuong:07', right: 'thien_tuong:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against KIN/MARRIAGE/STATUS (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'thien_tuong:12', right: 'thien_tuong:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'FORTUNE against KIN/MARRIAGE/STATUS (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    { left: 'thien_tuong:06', right: 'thien_tuong:04b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against HEALTH/LONGEVITY (M3W1B-EX-DOMAIN: not an exclusion arm).' },
    // external (other cells: referenced by J2 line and clause, never by unit id)
    { left: 'cu_mon:11', external: ext('menh:thien_co', 'M3B1-thien_co-08', 149, '卯酉宮旺地與巨門同度，乙辛戊癸生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất/Tân agree (財官格 both); SAME_FAMILY, not corroboration.' },
    { left: 'cu_mon:11', external: ext('menh:thien_co', '(not a plan clause row: J2:147 sentence 3)', 147, '加巨門羊陀火鈴忌，巳酉丑亥為下局', {
        condition: and(sp('thien_co'), { op: 'branch', target: 'menh', branchIds: [6, 10, 2, 12] }, or(sp('cu_mon'), sp('kinh_duong'), sp('da_la'), sp('hoa_tinh'), sp('linh_tinh'), sp('hoa_ky'))),
        conditionNote: 'Literal reading for liveness only: Thiên Cơ in Mệnh at 巳酉丑亥 with 巨門 or 羊陀火鈴忌 added (list read disjunctively, host presence). Not an encoding of the Thiên Cơ cell.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Missed by the plan: at Dậu the Thiên Cơ entry calls Cơ with 巨門 下局 while J2:295 gives 財官格. Fail-closed (A3).' },
    { left: 'cu_mon:12', external: ext('menh:thien_co', 'M3B1-thien_co-08', 149, '卯酉宮旺地與巨門同度，乙辛戊癸生人財官格', {
        condition: and(sp('thien_co'), sp('cu_mon'), { op: 'branch', target: 'menh', branchIds: [4, 10] }, { op: 'birth_stem', stems: ['Ất', 'Tân', 'Mậu', 'Quý'] }),
        conditionNote: 'Literal row condition for liveness only.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Mậu: 有成敗 (J2:295) against 財官格 (J2:149). Opposite verdicts on the same pair (DSP-22 MX pattern). Fail-closed.' },
    { left: 'cu_mon:13', external: ext('menh:thai_duong', '(plan row at J2:167)', 167, '寅宮旺申宮得地與巨門同度，丁己甲庚生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Canh agrees (財官格 both); DSP-22 pattern.' },
    { left: 'cu_mon:17', external: ext('menh:thien_dong', 'CSI-v2-thien_dong-menh-15 (SPECS candidate)', 207, '丑未宮不得地，與巨門同度，乙壬甲辛庚生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tân agrees (財官格 both).' },
    { left: 'thien_tuong:06', external: ext('menh:liem_trinh', 'M3B1-liem_trinh-16', 220, '子午宮和平，與天相同度，丁己甲生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Đinh, Kỷ, Giáp agree; Quý only in J2:314.' },
    { left: 'thien_tuong:04c', external: ext('menh:liem_trinh', '(J2:219 sentence)', 219, '此星最喜天相同宮能化其惡'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'The Liêm Trinh entry states the same mitigation; same file, not corroboration.' },
    { left: 'thien_tuong:09', external: ext('menh:tu_vi', 'CSI-v1-tu_vi-menh-08 (SPECS candidate, SOURCE_DISPUTED)', 133, '辰戌宮得地與天相同度，乙己甲庚癸生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22: each line its own candidate; J2:316 states no stems.' },
    { left: 'thien_tuong:11', external: ext('menh:vu_khuc', 'M3B1-vu_khuc-10 (wave 1a)', 186, '寅申宮得地，與天相同度，丁己甲庚生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Đinh, Giáp, Canh agree; Kỷ only in J2:186; seat labels differ (入廟 vs 得地: DSP-29).' },
];

// Units with an exclusion rule get their arms here (M3W1B-EX-DOMAIN); each included arm is also an
// ENCODED_AS_EXCLUSION relation (peerEffect NONE), so the counter-clause is never evaluated as a peer as well.
export const UNITS = RAW_UNITS.map(applyExclusionRule);
export const RELATIONS = [
    ...AUTHORED_RELATIONS,
    ...UNITS.flatMap((u) => (u.exclusionRule?.included || []).map((a) => ({ left: u.id, right: a.ref.replace('M3:menh:', ''), type: 'qualifies', relationStatus: 'ENCODED_AS_EXCLUSION', peerEffect: 'NONE', basis: `J2:${a.line} is an ${u.exclusionRule.kind} arm (M3W1B-EX-DOMAIN: ${a.domains.join('/')} overlaps).` }))),
];
