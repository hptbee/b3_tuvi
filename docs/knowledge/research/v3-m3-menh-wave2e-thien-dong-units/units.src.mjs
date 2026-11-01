// Authored P2 STAR_PLACEMENT units for menh:thien_dong (M3 Mệnh wave 2e: the one major star with no V3 Mệnh unit).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Format: the wave 2c format (../v3-m3-menh-wave2c-units/units.src.mjs), helper for helper, with two changes:
//  - the arm-selection rule is M3W2A-EX-DOMAIN (wave 2a registry: M3W1B-EX-DOMAIN plus the entailment clause (c)),
//    because J2:214 天同若與太陰同 always holds on a female chart at Tí/Ngọ, the exact case clause (c) was written for;
//  - `legacy` names the contextual-stars-v2 SPECS candidates (CSI-v2-thien_dong-menh-*) whose J2 clause this unit
//    re-encodes in the wave format. They are a SUCCESSOR encoding, not a migration: the legacy candidates stay in the
//    frozen SPECS and the P2 corpus unchanged (evaluation context only), and the two are never two witnesses.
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
const unres = (operand) => ({ op: 'unresolved', operand });
const br = (...names) => ({ op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) });

// ---- leaves
const HOST = (star) => S(sp(star));
const BR = (...names) => S(br(...names));
const STEM = (...stems) => S({ op: 'birth_stem', stems });
const SEX = (sex) => S({ op: 'native_sex', sex });
const BRIGHT = (star, grades, words) => ({ ...SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star, grades }), _sw: words });
const RUN = (conv, what, alt) => ({ ...RU([conv], unres('formation'), alt), _pf: what });
const hostLeaf = (s) => (HOA.has(s) ? SR(['SCH.TU_HOA'], sp(s)) : S(sp(s)));
const zoneLeaf = (ids, z = tp) => (ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], z(ids)) : S(z(ids)));
const sameLeaf = (ids) => (ids.length === 1 ? hostLeaf(ids[0]) : ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], { op: 'same_palace', target: 'menh', starIds: ids }) : S({ op: 'same_palace', target: 'menh', starIds: ids }));
const chunk = (xs) => { if (xs.length <= 8) return S(or(...xs)); const g = []; for (let i = 0; i < xs.length; i += 8) g.push(xs.length - i === 1 ? xs[i] : S(or(...xs.slice(i, i + 8)))); return S(or(...g)); };
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

// ---- wave 1b / 2c convention shapes (copied unchanged; same ids and alternatives)
const singleArm = (list, z = tp) => PC(['DSP-11'], and(S(or(...list.map((s) => zoneLeaf([s], z)))), PCw(unres('formation'))), [
    { conv: 'DSP-11', id: 'RULED_ZONE_COUNTS', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: S(or(...list.map((s) => zoneLeaf([s], z)))) },
    { conv: 'DSP-11', id: 'RULED_ZONE_EXCLUDES', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: NEUTRAL },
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
    const un = opts.unreachable || {};
    const inadm = alts.filter((a) => un[a.id]).map((a) => `${a.conv}/${a.id} on [${list.join(', ')}]: ${un[a.id]} (A3, not generated)`);
    alts = alts.filter((a) => !un[a.id]);
    const conv = zoneStated ? ['DSP-59'] : ['DSP-59', 'DSP-64'];
    return { ...PC(conv, body(z), alts), ...(inadm.length ? { _inadm: inadm } : {}) };
};
const SCOPE1 = (host) => PC(['SCOPE-1'], or(S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }), PCw(unres('formation'))), [
    { conv: 'SCOPE-1', id: 'REPLACE', rewrite: 'NOT_COMPUTABLE_YET (written out: solo gate)', replace: S({ op: 'host_stars', target: 'menh', stars: [host], mode: 'exact' }) },
    { conv: 'SCOPE-1', id: 'ADD', rewrite: 'SOLO_GATE_REMOVE', replace: NEUTRAL },
]);
const SEXARM = (sex, trigger) => PC(['DSP-58'], and(SEX(sex), trigger), [{ conv: 'DSP-58', id: 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE', replace: trigger }]);
const EX4 = (...arms) => PC(['EX-4'], or(...arms), [{ conv: 'EX-4', id: 'NOT_EXCLUSION', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const EX1 = (...arms) => PC(['EX-1'], or(...arms), [{ conv: 'EX-1', id: 'NO_TAIL', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
// ATT-CONT (wave 1a registry): a continuing clause carries the condition of the clause it continues. INDEPENDENT replaces
// the carried node by TRUE. Where a SPECS lead ruling names the same attachment question (DSP-41, J2:201) its own
// alternative is recorded beside it: DSP-41 chose "recorded both ways", so neither reading is promoted here.
const CARRY = (node, extra = []) => PC(['ATT-CONT', ...extra.map((e) => e.conv)], and(node), [
    { conv: 'ATT-CONT', id: 'INDEPENDENT', rewrite: 'CARRIED_CONDITION_REMOVE', replace: TRUE }, ...extra]);
// DSP-40 (wave 2c registry; SPECS, OPEN): favourable verdict on a two-seat row with grades of different polarity.
const DSP40 = (fav, all) => PC(['DSP-40'], br(...fav), [{ conv: 'DSP-40', id: 'BOTH_SEATS', rewrite: 'SEAT_UNION', replace: S(br(...all)) }]);
// M3W2C-SEAT-PAIR (wave 2c registry; D-8, unruled): two non-陷 grades of different strength; both seats kept.
const SEATPAIR = (all, strong) => PC(['M3W2C-SEAT-PAIR'], br(...all), [
    { conv: 'M3W2C-SEAT-PAIR', id: 'STRONGER_GRADED_SEAT_ONLY', rewrite: 'SEAT_NARROW', replace: S(br(...strong)) }]);
// A placeholder joined with a computable necessary condition: the condition can fail on the chart, never pass alone.
const NECESSARY = (nec, placeholder) => S(and(nec, placeholder));

// ---- Cell-specific operands
// 閑宮. J2:56-60 (定十二宮星辰落閑) lists the 閑宮 of eight stars and none for 天同 (as for 廉貞, wave 2b IDLE_LT).
// M3W2B-IDLE-DEF (wave 2b registry, D-8): the 落閑宮 of a Mệnh verse is the seat set J2:56-60 gives for the host; for a
// host J2:56-60 does not list, whether the list is exhaustive is open. Kept a placeholder; LIST_EXHAUSTIVE recorded.
const IDLE_TD = () => ({ ...RU(['RU.READING_OPEN', 'M3W2B-IDLE-DEF'], unres('formation'), [
    { conv: 'M3W2B-IDLE-DEF', id: 'LIST_EXHAUSTIVE', rewrite: 'REPLACE (J2:56-60 read as exhaustive: 天同 has no 閑宮, so the leaf is false)', replace: S(not(S(sp('thien_dong')))) },
]), _pf: '落閑宮 for 天同: J2:56-60 (定十二宮星辰落閑) lists no 閑宮 for 天同; whether the list is exhaustive, and what 閑 means (Q-BR-01 part A), are open' });
// 嘉會 with 天梁 and 左右 (J2:201): a meeting list, DSP-59 quorum in tam phương tứ chính (zone unstated: DSP-64).
// Geometry (engine, 3,778 Thiên Đồng Mệnh charts): Thiên Lương is opposite at Tị/Hợi and never in the zone at Dậu, Mão,
// Sửu or Mùi, so at Dậu and Mùi only Tả Phù with Hữu Bật can make the quorum.
const JIAHUI = () => quorum(['thien_luong', 'ta_phu', 'huu_bat']);
// J2:201 更遇羊陀火鈴忌沖合: 遇 + list; 沖合 (clash or combine) names the opposite and tam hợp palaces, i.e. the tam
// phương tứ chính zone of the quorum (DSP-64 alternatives kept). 忌 after a list of added stars = the Hóa Kỵ marker
// (wave 2c rule L1); the reading "Thiên Đồng itself carries Hóa Kỵ" (SPECS CSI-v2-thien_dong-menh-06) is recorded.
const SHA_04B = () => quorum(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky']);
// J2:211 火鈴殺湊: Hỏa or Linh in the zone is necessary under every reading; 殺 is undefined (RU.UNDEFINED_SET).
// SPECS (CSI-v2-thien_dong-menh-20/-21, DSP-53 note) rests the block on 落閑宮 alone (更為兇 read as: the idle seat is already
// adverse); that reading is recorded as RU.READING_OPEN/IDLE_ALONE (the 火鈴殺 conjunct dropped), never chosen.
const HUOLING_SHA = () => ({ ...NECESSARY(S(or(S(tp(['hoa_tinh'])), S(tp(['linh_tinh'])))), RUN('RU.UNDEFINED_SET', '殺 (殺湊: which sát stars gather with Hỏa/Linh; zone of 湊 open)')),
    _alt: [{ conv: 'RU.READING_OPEN', id: 'IDLE_ALONE', rewrite: 'CONJUNCT_REMOVE (更為兇 read as: 落閑宮 alone is already adverse; SPECS -20 reading)', replace: TRUE }] });
// J2:211 天機梁月來相會: DSP-53 (P1, chosen any one). Geometry: Thiên Cơ is in Thiên Đồng's tam hợp at every seat, so the
// chosen any-one reading always holds; ALL_THREE holds at Tí, Ngọ, Dần, Thân, Thìn and Tuất only.
const JI_LIANG_YUE = () => PC(['DSP-53'], or(S(tp(['thien_co'])), S(tp(['thien_luong'])), S(tp(['thai_am']))), [
    { conv: 'DSP-53', id: 'ALL_THREE', rewrite: 'QUORUM_ALL_MEMBERS', replace: S(tp(['thien_co', 'thien_luong', 'thai_am'])) }]);
// M3W2E-210-SEX (packet registry, D-8): J2:210 sits under the 男命 header but names 男子 and 女人. Chosen SPLIT_AS_WRITTEN:
// 14a keeps the header gate (male), 14b/14c the subject the clause states. LINE_UNGATED drops the gate on 14a;
// HEADER_GOVERNS (SPECS -19) would leave 14c on no chart (A3: recorded in notComputable, not generated).
const SEX210 = (sex) => PC(['M3W2E-210-SEX'], { op: 'native_sex', sex }, sex === 'male' ? [{ conv: 'M3W2E-210-SEX', id: 'LINE_UNGATED', rewrite: 'SEX_GATE_REMOVE (the line addresses both sexes)', replace: TRUE }] : undefined);
const GOOD_STARS = (what) => RUN('RU.UNDEFINED_SET', `吉星 (${what}: which auspicious stars; never filled from a roster)`);

// ======================================================================================================== EX catalog
// M3W2A-EX-DOMAIN (wave 2a AI ruling, D-8), applied unchanged: an own-entry adverse (or MIXED) clause is an EX-4 arm of a
// favourable table row, or an EX-1 arm of a favourable clause in the same verse block or sentence, only when (a) its
// verdict domains overlap the clause's, (b) its conditions can hold on the same chart (seat, stem, sex) and (c) its
// trigger is contingent on that chart. An arm whose trigger the clause's own condition entails (`entailedAt`: the seats
// where the arm's trigger always holds once its sex gate holds) is NOT an arm: the pair is a LIVE_PEER relation carrying
// M3W2A-EX-DOMAIN (both shown, no winner). Every other catalog clause is listed in exclusionRule.notIncluded.
const DG_15A = () => S(and(IDLE_TD(), HUOLING_SHA()));
const DG_15B = () => S(and(IDLE_TD(), JI_LIANG_YUE()));
const DG_17 = () => HOST('thai_am');
const ARMS = {
    '04a': { ref: 'thien_dong:04a', line: 201, domains: ['FORTUNE', 'STATUS'], seats: ['Hợi'], stems: ['Canh'] },
    '04b': { ref: 'thien_dong:04b', line: 201, domains: ['KIN', 'HEALTH'], seats: ['Hợi'], stems: ['Canh'] },
    '05b': { ref: 'thien_dong:05b', line: 201, domains: ['MORALITY', 'CHARACTER'], sex: 'female', seats: ['Tị', 'Hợi'] },
    '11': { ref: 'thien_dong:11', line: 206, domains: ['FORTUNE'], seats: ['Thìn', 'Tuất'], stems: ['Canh', 'Quý'] },
    '15a': { ref: 'thien_dong:15a', line: 211, domains: ['FORTUNE'], sex: 'male', tree: DG_15A },
    '15b': { ref: 'thien_dong:15b', line: 211, domains: ['VOCATION', 'FATE'], sex: 'male', tree: DG_15B },
    '17': { ref: 'thien_dong:17', line: 214, domains: ['MORALITY', 'STATUS', 'MARRIAGE', 'WEALTH'], sex: 'female', seats: ['Tí', 'Ngọ'], entailedAt: ['Tí', 'Ngọ'], tree: DG_17 },
};
const CATALOG = {
    // Table rows J2:202-207: every adverse own-entry clause (prose, male and female verses) is a candidate EX-4 arm.
    DG_TABLE: { kind: 'EX-4', arms: ['04a', '04b', '05b', '11', '15a', '15b', '17'].map((k) => ARMS[k]) },
    // Male verse block J2:209-211 and female verse block J2:213-214 (EX-1).
    DG_MALE: { kind: 'EX-1', arms: ['15a', '15b'].map((k) => ARMS[k]) },
    DG_FEMALE: { kind: 'EX-1', arms: ['17'].map((k) => ARMS[k]) },
};
const BRANCH_NAMES = Object.fromEntries(Object.entries(BRANCH).map(([k, v]) => [v, k]));
const ENTAILED = [];
function applyExclusionRule(u) {
    if (!u.ex) return u;
    const cat = CATALOG[u.ex];
    const items = u.condition.items;
    const seats = items.filter((i) => i.op === 'branch').flatMap((i) => i.branchIds.map((b) => BRANCH_NAMES[b]));
    const stems = items.filter((i) => i.op === 'birth_stem').flatMap((i) => i.stems);
    const sex = items.find((i) => i.op === 'native_sex')?.sex ?? null;
    const included = [], notIncluded = [], arms = [];
    for (const a of cat.arms) {
        if (a.ref === `thien_dong:${u.id.split(':')[1]}`) continue;
        const why = [];
        if (!a.domains.some((d) => u.domains.includes(d))) why.push(`domains ${a.domains.join('/')} do not overlap ${u.domains.join('/')}`);
        if (a.seats && seats.length && !a.seats.some((s) => seats.includes(s))) why.push(`seats ${a.seats.join('/')} cannot hold with ${seats.join('/')}`);
        if (a.stems && stems.length && !a.stems.some((s) => stems.includes(s))) why.push(`stems ${a.stems.join('/')} cannot hold with ${stems.join('/')}`);
        if (a.sex && sex && a.sex !== sex) why.push(`sex ${a.sex} cannot hold with ${sex}`);
        if (why.length) { notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: why.join('; ') }); continue; }
        if (a.entailedAt && seats.length && seats.every((s) => a.entailedAt.includes(s))) {
            notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: `ENTAILED (clause c): at ${seats.join('/')} the arm's trigger always holds once its ${a.sex ?? ''} gate holds (structural co-host geometry), so the pair is a LIVE_PEER, not an exclusion` });
            ENTAILED.push({ left: u.id, right: a.ref, seats, sex: a.sex ?? null });
            continue;
        }
        if (!a.tree) throw new Error(`${u.id}: arm ${a.ref} selected but has no encodable trigger`);
        included.push({ ref: `M3:menh:${a.ref}`, line: a.line, domains: a.domains });
        arms.push(a.sex && !sex ? SEXARM(a.sex, a.tree()) : a.tree());
    }
    const exclusion = arms.length ? (cat.kind === 'EX-4' ? EX4(...arms) : EX1(...arms)) : null;
    return { ...u, exclusion, exclusionRule: { convention: 'M3W2A-EX-DOMAIN', kind: cat.kind, catalog: u.ex, included, notIncluded } };
}

// The source-bound D-1 alternative reads the w2-iztro-juan2 v1 profile (never the runtime table, never a letter crosswalk).
export const SOURCE_BOUND_HOSTS = ['thien_dong'];
export const QA_VARIANTS = {};
// No Thiên Đồng clause is keyed to day or night birth.
export const DAY_NIGHT_ALTERNATIVES = [];

const SEAT_LABEL_NOTE = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the row labels the seat; it is not a brightness leaf. Under D-1 the label may be read as a condition (SCH.BRIGHTNESS/GRADE_AS_CONDITION, not computable).';
const TABLE_DISPUTES = ['DSP-29'];
const GEN = 'Generic openings and verses are not live peers of the entry\'s specific stem/seat clauses (wave 1b/2c practice: cu_mon:04-06 are READY beside favourable generic verses); the specific clause is shown together, never netted.';

const RAW_UNITS = [
    // ===================================================== Thiên Đồng (天同), J2:200-214
    {
        id: 'thien_dong:02', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-02', layer: 'PROSE', kind: 'GRADE',
        clause: '天同入廟肥滿清明，仁慈耿直',
        gloss: 'In a temple seat: plump, clear and bright in appearance; benevolent and upright.', glossVi: 'Nhập miếu: phì mãn, thanh minh; nhân từ, cương trực.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (仁慈耿直)', domains: ['CHARACTER'],
        condition: S(and(HOST('thien_dong'), SCOPE1('thien_dong'), BRIGHT('thien_dong', ['M'], ['入廟']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'],
        legacy: ['CSI-v2-thien_dong-menh-01'],
        notes: `Grade-keyed (入廟). J2's own table grades Thiên Đồng 入廟 at Tị and Hợi only (J2:205), where it is always solo; the SCOPE-1 gate is therefore never decisive on a chart where the W2 projection matches. Dual scope (reconciliation DUP-5): 仁慈耿直 is also the STAR_IDENTITY theme kind_upright of star-library-v2; not merged, never two witnesses. OQ-1 (identity openings as Mệnh units) stays open; this packet follows the wave 1/2c practice. QA layer (knowledge-first-batch-10/qa-dong-excerpt.txt) writes 必慈鯁直 for 身命值之 without a grade: same family, not corroboration.`,
    },
    {
        id: 'thien_dong:03a', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-03', split: 'a', layer: 'PROSE', kind: 'MEETING',
        clause: '與天梁左右嘉會丙生人於巳亥酉宮安命，財官雙美，福非小可',
        gloss: 'Meeting Thiên Lương, Tả Phù and Hữu Bật in an auspicious gathering, for Bính births with Mệnh at Tị, Hợi or Dậu: wealth and office both fine, fortune not small.',
        glossVi: 'Cùng Thiên Lương, Tả Phù, Hữu Bật gia hội, người sinh năm Bính an Mệnh tại Tị, Hợi, Dậu: tài quan song mỹ, phúc không nhỏ.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官雙美，福非小可)', domains: ['STATUS', 'WEALTH', 'FORTUNE'],
        condition: S(and(HOST('thien_dong'), BR('Tị', 'Hợi', 'Dậu'), STEM('Bính'), JIAHUI())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64'], disputes: ['DSP-52', 'DSP-53', 'DSP-58', 'DSP-59', 'DSP-66'],
        legacy: ['CSI-v2-thien_dong-menh-02'],
        notes: `嘉會 + list: DSP-59 quorum in tam phương tứ chính (zone unstated, DSP-64). Geometry: Thiên Lương is opposite at Tị/Hợi and never in the zone at Dậu, so at Dậu only Tả Phù with Hữu Bật can make the quorum (A3, recorded; the clause is kept as written). Solo seats. Not a live peer of thien_dong:04a (Canh at Hợi): disjoint stems. QA layer: 遇左右昌梁貴顯，喜壬乙丙生人，巳亥得地 (same family, not corroboration). DSP-66 (P1, chosen REPORT_BOTH): on a female Tị/Hợi chart J2:201 若居巳亥雖美而淫 is a LIVE_PEER. SPECS -02 also applied the male counter-verse J2:211 as an exclusion; this packet does not (prose units are not arm targets under M3W2A-EX-DOMAIN). ${GEN}`,
    },
    {
        id: 'thien_dong:03b', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-03', split: 'b', layer: 'PROSE', kind: 'CONTINUATION',
        clause: '未宮次之',
        gloss: '(The same gathering, Bính births) with Mệnh at Mùi ranks next.', glossVi: '(Cùng gia hội, người sinh năm Bính) an Mệnh tại Mùi thì bậc kế tiếp.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (次之: next after 財官雙美)', domains: ['STATUS', 'WEALTH', 'FORTUNE'],
        condition: S(and(HOST('thien_dong'), BR('Mùi'), CARRY(S(and(STEM('Bính'), JIAHUI())), [
            { conv: 'DSP-41', id: 'STANDALONE', rewrite: 'CARRIED_CONDITION_REMOVE (DSP-41 standalone reading: the stem and the gathering are not carried)', replace: TRUE }]))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-41', 'DSP-59', 'DSP-64'],
        legacy: ['CSI-v2-thien_dong-menh-03'],
        notes: 'Elliptic: 次之 ranks Mùi after the Tị/Hợi/Dậu seats of the same 嘉會 sentence; ATT-CONT carries the stem 丙 and the gathering. DSP-41 (P1, "recorded both ways") is the SPECS ruling on this attachment; its STANDALONE reading is recorded. Mismatch inside SPECS (review L2): the P1 title of DSP-41 (elliptic stem) fits this clause, while its SPECS topic text concerns 午宮陷，丁生人宜之 (03c) and its affects field names -03; both units carry it. SPECS -03 also applied J2:211 as an exclusion; prose units are not arm targets here. Geometry: Cự Môn always co-hosts at Mùi (the clause names a seat, so SCOPE-1 does not apply) and Thiên Lương is never in the zone at Mùi.',
    },
    {
        id: 'thien_dong:03c', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-03', split: 'c', layer: 'PROSE', kind: 'STEM_SEAT', seatLabel: '陷',
        clause: '午宮陷，丁生人宜之',
        gloss: 'Ngọ is a fallen seat; Đinh births suit it.', glossVi: 'Cung Ngọ hãm, người sinh năm Đinh thì hợp.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (宜之)', domains: ['FORTUNE', 'STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_dong'), BR('Ngọ'), STEM('Đinh'), CARRY(S(and(JIAHUI())), [
            { conv: 'DSP-41', id: 'STANDALONE', rewrite: 'CARRIED_CONDITION_REMOVE (DSP-41 standalone reading, as SPECS CSI-v2-thien_dong-menh-04 encodes it)', replace: TRUE }]))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'DSP-41', 'DSP-59', 'DSP-64'],
        legacy: ['CSI-v2-thien_dong-menh-04'],
        notes: `${SEAT_LABEL_NOTE} 午宮陷 labels the seat (prose); 宜之 is the verdict. Whether the 嘉會 gathering is carried is DSP-41 (P1: "recorded both ways"); ATT-CONT carries it, and the SPECS standalone reading (CSI-v2-thien_dong-menh-04) is the recorded DSP-41/STANDALONE alternative. The 丁 stem replaces 丙 (stated). Geometry: Thái Âm always co-hosts at Ngọ. Not an EX arm of J2:214 (prose, not a table row or the same verse block); shown together with it.`,
    },
    {
        id: 'thien_dong:04a', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-04', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '若在亥地庚生人下局',
        gloss: 'If at Hợi, for a Canh birth: a low pattern.', glossVi: 'Nếu ở đất Hợi, người sinh năm Canh: hạ cục.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (下局)', domains: ['FORTUNE', 'STATUS'],
        condition: S(and(HOST('thien_dong'), BR('Hợi'), STEM('Canh'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['B19D19 (SOURCE_VARIANT, STILL_UNRESOLVED: whether the seat operand 亥 is a transcription or a layer-specific condition; needs an identified full edition or gloss)'], disputes: ['B19D19'],
        legacy: ['CSI-v2-thien_dong-menh-05'],
        notes: `Every operand is SOURCE_STATED on the pinned line (Thiên Đồng in Mệnh, seat 亥, stem 庚); no convention. 地 here names the place (亥地), not a grade. Not READY (independent domain review H1): the open disposition is about this unit's own seat operand, and no wave READY unit has an open disposition on its own operand. B19D19 (STILL_UNRESOLVED, evidence-integration/dispositions.json): the same-family QA layer writes 不宜六庚生人居酉地，終身不守 (Dậu, a different layer with different surrounding clauses). This unit encodes J2:201 as written and claims nothing about Dậu; the QA statement is not a J2 line and is not encoded. Neither branch is preferred; sameness, error direction or two compatible rules are all unproven. Not a live peer of thien_dong:03a (Bính) or thien_dong:09 (壬丙戊 at Tị/Hợi): disjoint stems. ${GEN} The legacy SPECS candidate CSI-v2-thien_dong-menh-05 encodes the same tree and is classified SOURCE_DISPUTED for B19D19.`,
    },
    {
        id: 'thien_dong:04b', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-04', split: 'b', layer: 'PROSE', kind: 'MEETING',
        clause: '更遇羊陀火鈴忌沖合，則孤單破相目疾',
        gloss: 'Further meeting Kình Dương, Đà La, Hỏa Tinh, Linh Tinh or Hóa Kỵ clashing or combining: solitary, a marred appearance, eye ailments (traditional image).',
        glossVi: 'Lại gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Hóa Kỵ xung hợp: cô đơn, phá tướng, tật ở mắt (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤單破相目疾)', domains: ['KIN', 'HEALTH'], healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        condition: S(and(HOST('thien_dong'), CARRY(S(and(BR('Hợi'), STEM('Canh')))), SHA_04B())), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64'], disputes: ['B19D19', 'DSP-02'],
        legacy: ['CSI-v2-thien_dong-menh-06'],
        notComputableExtra: ['RU.READING_OPEN/HOST_CARRIER (忌 read as Thiên Đồng\'s own Hóa Kỵ, the SPECS CSI-v2-thien_dong-menh-06 reading; on a Canh chart the D-3 profiles disagree on the Kỵ carrier (DSP-02); not computed inside the quorum)'],
        notes: '更 continues 若在亥地庚生人 (ATT-CONT: the Hợi seat and Canh stem are carried; INDEPENDENT recorded). 遇 + list: DSP-59 quorum; 沖合 supports the tam phương tứ chính zone (DSP-64 alternatives recorded). 忌 after a list of added stars is the Hóa Kỵ marker (wave 2c rule L1, guarded by D-3). Rule G: a traditional health image, never a diagnosis or a prediction (OD-INTERP-02: kept whole). 沖合 names the opposite and trine palaces; the chosen tam phương tứ chính zone also includes Mệnh itself (DSP-64/ZONE_TAM_HOP is the recorded narrower reading; no alternative drops Mệnh alone). The legacy class POLICY_RESTRICTED_FROM_PUBLICATION of SPECS -06 is not inherited (OD-INTERP-02 supersedes it).',
    },
    {
        id: 'thien_dong:05a', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-05', split: 'a', layer: 'PROSE', kind: 'MEETING',
        clause: '女命會吉星作命婦，旺夫益子極賢能',
        gloss: 'A woman\'s chart meeting auspicious stars: a titled lady, prospering her husband and benefiting her children, most virtuous and capable.',
        glossVi: 'Nữ mệnh hội cát tinh: làm mệnh phụ, vượng phu ích tử, rất hiền năng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (命婦，旺夫益子極賢能)', domains: ['STATUS', 'MARRIAGE', 'CHILDREN', 'CHARACTER'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thien_dong'), GOOD_STARS('會吉星'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)', 'LIVE_PEER thien_dong:05b (packet-authored)'],
        legacy: ['CSI-v2-thien_dong-menh-07'],
        notes: '吉星 is undefined (RU.UNDEFINED_SET), never filled from a roster. 若居巳亥雖美而淫 in the same sentence is related as a LIVE_PEER, not an EX-1 arm: DSP-66 (P1, chosen) reads it as a standalone statement reported together with the favourable female reading (REPORT_BOTH); 雖美 concedes, it does not cancel (see the relation). Rule G.',
    },
    {
        id: 'thien_dong:05b', host: 'thien_dong', line: 201, plan: 'M3B1-thien_dong-05', split: 'b', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '若居巳亥雖美而淫',
        gloss: 'If at Tị or Hợi: beautiful (or fine), but licentious (traditional moral image).', glossVi: 'Nếu ở Tị, Hợi: tuy đẹp nhưng dâm (hình ảnh đạo đức truyền thống).',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (雖美而淫)', domains: ['MORALITY', 'CHARACTER'],
        condition: S(and(SEX('female'), HOST('thien_dong'), PC(['DSP-66'], br('Tị', 'Hợi'), [
            { conv: 'DSP-66', id: 'CONTINUES', rewrite: 'ADD_CARRIED (若居巳亥 continues 會吉星: the undefined set is carried)', replace: S(and(BR('Tị', 'Hợi'), GOOD_STARS('會吉星, carried'))) }]))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-66', 'LIVE_PEER thien_dong:05a (packet-authored)'], disputes: ['DSP-66'],
        legacy: ['CSI-v2-thien_dong-menh-08'],
        notes: 'The 女命 subject of the sentence is stated (SOURCE_STATED sex). 美 may mean beautiful or fine (SPECS: beautiful); both glosses are kept open. DSP-66 (P1, chosen): 若居巳亥 opens a standalone condition, as SPECS CSI-v2-thien_dong-menh-08 reads it; CONTINUES (carry 會吉星) is the recorded alternative. LIVE_PEER of thien_dong:05a (REPORT_BOTH). DSP-66 (P1, chosen REPORT_BOTH, SOURCE_CONFLICT against SPECS -02/-12/-22/-33): LIVE_PEER of 03a, 09, 16a and 16b, so it is CONTESTED (both shown, no winner) wherever one of them is live. The pairing with 05a is packet-authored (雖美 looks back to 作命婦; DSP-66 does not name -07). QA layer: 會四殺居巳亥為陷 (a different condition; same family). OD-INTERP-02: kept whole; Rule A.',
    },
    // ---- branch table J2:202-207
    {
        id: 'thien_dong:06', host: 'thien_dong', line: 202, plan: 'M3B1-thien_dong-06', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '子旺地／午陷',
        clause: '子宮旺地午宮陷，丁己癸辛生人財官格',
        gloss: 'Tí a strong seat, Ngọ fallen: Đinh, Kỷ, Quý and Tân births form a wealth-and-office pattern.', glossVi: 'Tý vượng địa, Ngọ hãm: người sinh năm Đinh, Kỷ, Quý, Tân được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_dong'), DSP40(['Tí'], ['Tí', 'Ngọ']), STEM('Đinh', 'Kỷ', 'Quý', 'Tân'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-40'], disputes: ['DSP-29', 'DSP-40'],
        legacy: ['CSI-v2-thien_dong-menh-09'],
        extraAlternatives: [{ convention: 'M3W2A-EX-DOMAIN', alternative: 'ENTAILED_AS_ARM (clause c reversed: the entailed counter-verse J2:214 becomes an exclusion arm; SPECS CSI-v2-thien_dong-menh-09 precedent)', rewrite: 'EXCLUSION_ADD_ARM + RELATION_DROP',
            side: 'exclusion', path: '$', exclusion: and({ op: 'native_sex', sex: 'female' }, sp('thai_am')), dropsRelations: ['M3:menh:thien_dong:17'] }],
        inadmissible: ['SCOPE-1/REPLACE: Thái Âm always co-hosts at Tí and Ngọ; a solo gate can never hold (A3), so no SCOPE-1 node.'],
        notes: `${SEAT_LABEL_NOTE} DSP-40 applied mechanically: chosen Tí (旺地 against 陷); BOTH_SEATS recorded. On a female chart the J2:214 verse (天同若與太陰同，女命…) always holds at Tí/Ngọ: clause (c) of M3W2A-EX-DOMAIN makes it a LIVE_PEER, not an exclusion. The SPECS candidate CSI-v2-thien_dong-menh-09 used it as an exclusion instead; that precedent is the recorded and computed M3W2A-EX-DOMAIN/ENTAILED_AS_ARM alternative (arm added, LIVE_PEER dropped), as wave 2a computes it for thien_co:09. Shown with Thái Âm J2:255 (Tí: Đinh agrees).`,
    },
    {
        id: 'thien_dong:07', host: 'thien_dong', line: 203, plan: 'M3B1-thien_dong-07', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平',
        clause: '卯酉宮和平，乙丙辛生人財官格',
        gloss: 'Mão/Dậu, 和平 seats: Ất, Bính and Tân births form a wealth-and-office pattern.', glossVi: 'Mão Dậu hòa bình: người sinh năm Ất, Bính, Tân được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_dong'), BR('Mão', 'Dậu'), STEM('Ất', 'Bính', 'Tân'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        legacy: ['CSI-v2-thien_dong-menh-10'],
        notes: `${SEAT_LABEL_NOTE} Solo seats. B19D19 (QA layer 不宜六庚生人居酉地) names Canh, which this row does not list: no overlap.`,
    },
    {
        id: 'thien_dong:08', host: 'thien_dong', line: 204, plan: 'M3B1-thien_dong-08', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '寅利／申旺',
        clause: '寅宮利申宮旺，與天梁同度，乙甲丁生人福厚',
        gloss: 'Dần 利, Thân 旺, sharing the palace with Thiên Lương: Ất, Giáp and Đinh births have ample fortune.', glossVi: 'Dần lợi, Thân vượng, đồng độ Thiên Lương: người sinh năm Ất, Giáp, Đinh phúc dày.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福厚)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_dong'), SEATPAIR(['Dần', 'Thân'], ['Thân']), HOST('thien_luong'), STEM('Ất', 'Giáp', 'Đinh'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'DSP-40'],
        legacy: ['CSI-v2-thien_dong-menh-11'],
        notes: `${SEAT_LABEL_NOTE} 利 and 旺 are two non-陷 grades; M3W2C-SEAT-PAIR keeps both seats (STRONGER_GRADED_SEAT_ONLY recorded). Premise: the polarity of 利 is unglossed (OD-D1-D6 R3, R14). 與天梁同度 is stated (Thiên Lương always co-hosts at Dần/Thân). DSP-22 pattern, unlisted: the Thiên Lương entry J2:338 grades the same pair 寅入廟／申陷地 with stems 丁己甲庚 (Đinh, Giáp agree; Ất only here). J2:338 is reserved for the Thiên Lương cell (thien_luong:13, MIGRATION_PENDING against CSI-v2-thien_dong-menh-24) and is not encoded here. The male counter-verse J2:211 落閑宮 (FORTUNE) is an EX-4 arm on male charts.`,
    },
    {
        id: 'thien_dong:09', host: 'thien_dong', line: 205, plan: 'M3B1-thien_dong-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '巳亥宮入廟，壬丙戊生人財官格',
        gloss: 'Tị/Hợi, temple seats: Nhâm, Bính and Mậu births form a wealth-and-office pattern.', glossVi: 'Tị Hợi nhập miếu: người sinh năm Nhâm, Bính, Mậu được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_dong'), BR('Tị', 'Hợi'), STEM('Nhâm', 'Bính', 'Mậu'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'DSP-66'],
        legacy: ['CSI-v2-thien_dong-menh-12'],
        notes: `${SEAT_LABEL_NOTE} Solo seats. J2:201 若在亥地庚生人下局 names Canh (not listed here); B19D19 does not touch this row. The female J2:201 若居巳亥雖美而淫 (MORALITY/CHARACTER) is shown together (domains do not overlap).`,
    },
    {
        id: 'thien_dong:10', host: 'thien_dong', line: 206, plan: 'M3B1-thien_dong-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平',
        clause: '辰戌宮和平，丙丁生人利達',
        gloss: 'Thìn/Tuất, 和平 seats: Bính and Đinh births prosper and advance.', glossVi: 'Thìn Tuất hòa bình: người sinh năm Bính, Đinh lợi đạt.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (利達)', domains: ['STATUS', 'FORTUNE'],
        condition: S(and(HOST('thien_dong'), BR('Thìn', 'Tuất'), STEM('Bính', 'Đinh'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'DSP-43'],
        legacy: ['CSI-v2-thien_dong-menh-13'],
        notes: `${SEAT_LABEL_NOTE} Solo seats. DSP-43 (J2 against J3:305 戌宮反背, except Đinh): J3 is a different juan and is not encoded in this packet; the conflict for Bính at Tuất stays visible through the legacy candidates CSI-v2-thien_dong-menh-28/-29.`,
    },
    {
        id: 'thien_dong:11', host: 'thien_dong', line: 206, plan: 'M3B1-thien_dong-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平', seatText: '辰戌宮和平',
        clause: '庚癸生人福不耐久',
        gloss: 'Thìn/Tuất: Canh and Quý births\' fortune does not last.', glossVi: 'Thìn Tuất: người sinh năm Canh, Quý phúc không bền.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (福不耐久)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_dong'), BR('Thìn', 'Tuất'), STEM('Canh', 'Quý'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        legacy: ['CSI-v2-thien_dong-menh-14'],
        notes: `${SEAT_LABEL_NOTE} Same row as thien_dong:10, disjoint stems. Solo seats. OD-INTERP-02.`,
    },
    {
        id: 'thien_dong:12', host: 'thien_dong', line: 207, plan: 'M3B1-thien_dong-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '不得地',
        clause: '丑未宮不得地，與巨門同度，乙壬甲辛庚生人財官格',
        gloss: 'Sửu/Mùi, a seat where it has not gained its ground (不得地), sharing the palace with Cự Môn: Ất, Nhâm, Giáp, Tân and Canh births form a wealth-and-office pattern.',
        glossVi: 'Sửu Mùi bất đắc địa, đồng độ Cự Môn: người sinh năm Ất, Nhâm, Giáp, Tân, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_dong'), BR('Sửu', 'Mùi'), HOST('cu_mon'), STEM('Ất', 'Nhâm', 'Giáp', 'Tân', 'Canh'))), ex: 'DG_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: TABLE_DISPUTES,
        legacy: ['CSI-v2-thien_dong-menh-15'],
        notes: `${SEAT_LABEL_NOTE} The label 不得地 sits beside a favourable verdict; the row is encoded as written and nothing is inferred from the label (OD-D1-D6 R15). 與巨門同度 is stated (Cự Môn always co-hosts at Sửu/Mùi). DSP-22 pattern, unlisted: the Cự Môn entry J2:299 丑未宮不得地，癸辛丙生人財官格 agrees on Tân only.`,
    },
    // ---- male verse block J2:208-211 (天同入男命吉兇訣)
    {
        id: 'thien_dong:13a', host: 'thien_dong', line: 209, plan: 'M3B1-thien_dong-13', split: 'a', layer: 'VERSE_MALE', kind: 'OPENING',
        clause: '天同坐命性溫良，福祿悠悠壽更長',
        gloss: 'Thiên Đồng seated in Mệnh: a mild, gentle temperament; lasting fortune and emolument, and a longer life (traditional image).',
        glossVi: 'Thiên Đồng tọa Mệnh: tính ôn lương; phúc lộc dồi dào lâu dài, thọ càng dài (hình ảnh truyền thống).',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (性溫良，福祿悠悠壽更長)', domains: ['CHARACTER', 'FORTUNE', 'LONGEVITY'],
        condition: S(and(SEX('male'), HOST('thien_dong'), SCOPE1('thien_dong'))), ex: 'DG_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        legacy: ['CSI-v2-thien_dong-menh-16', 'CSI-v2-thien_dong-menh-17'],
        notes: 'Host-only opening (SCOPE-1). The 男命 header gate is SOURCE_STATED (DSP-58 rule-classes). One unit for the first two hemistichs (the SPECS candidates -16/-17 split the same words by domain; the tree is identical). The block\'s counter-verse J2:211 (落閑宮…更為兇, FORTUNE) is its EX-1 arm. Rule G: 壽更長 is a traditional longevity image, never a lifespan prediction.',
    },
    {
        id: 'thien_dong:13b', host: 'thien_dong', line: 209, plan: 'M3B1-thien_dong-13', split: 'b', layer: 'VERSE_MALE', kind: 'GRADE',
        clause: '若是福人居廟旺，定教食祿譽傳揚',
        gloss: 'If the fortunate one sits in a temple or strong seat, he surely eats official emolument and his fame spreads.',
        glossVi: 'Nếu là người có phúc ở miếu vượng, ắt được hưởng lộc, tiếng tăm truyền xa.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (食祿譽傳揚)', domains: ['STATUS'],
        condition: S(and(SEX('male'), HOST('thien_dong'), BRIGHT('thien_dong', ['M', 'V'], ['廟', '旺']),
            RUN('RU.READING_OPEN', '福人: a person of fortune (unstated condition) or the 福 star Thiên Đồng itself (南鬥化福，為福德主, J2:201)', [
                { conv: 'RU.READING_OPEN', id: 'FU_STAR_SELF', rewrite: 'PLACEHOLDER_REMOVE (福人 = 天同 itself, the reading the SPECS candidate CSI-v2-thien_dong-menh-18 encodes)', replace: TRUE }]))), ex: 'DG_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (福人)'],
        legacy: ['CSI-v2-thien_dong-menh-18'],
        notes: 'Grade-keyed (居廟旺: 廟 or 旺). W2 projection: 廟 at Tị/Hợi, 旺 at Tí (旺地 folded) and Thân. 福人 is not defined in the entry; read as Thiên Đồng itself it adds nothing (SPECS -18), read as a fortunate native it is an unstated condition. Kept a placeholder, FU_STAR_SELF recorded.',
    },
    {
        id: 'thien_dong:14a', host: 'thien_dong', line: 210, plan: 'M3B1-thien_dong-14', split: 'a', layer: 'VERSE_MALE', kind: 'MEETING',
        clause: '天同若與吉星逢，性格聰明百事通',
        gloss: 'Thiên Đồng meeting auspicious stars: clever, versed in all things.', glossVi: 'Thiên Đồng gặp cát tinh: tính cách thông minh, việc gì cũng thông.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (聰明百事通)', domains: ['CHARACTER'],
        condition: S(and(SEX210('male'), HOST('thien_dong'), GOOD_STARS('吉星逢'))), ex: 'DG_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)'], disputes: ['M3W2E-TD-210-SEX'],
        legacy: ['CSI-v2-thien_dong-menh-19'],
        notes: '吉星 undefined. The 男命 header gate is kept for the first hemistich (DSP-58); the same line names 男子 and 女人 in its second half (packet dispute M3W2E-TD-210-SEX).',
    },
    {
        id: 'thien_dong:14b', host: 'thien_dong', line: 210, plan: 'M3B1-thien_dong-14', split: 'b', layer: 'VERSE_MALE', kind: 'CONTINUATION',
        clause: '男子定然食天祿',
        gloss: 'A man surely eats heaven-sent emolument.', glossVi: 'Nam giới ắt hưởng thiên lộc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (食天祿)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(SEX('male'), HOST('thien_dong'), CARRY(GOOD_STARS('吉星逢, carried')))), ex: 'DG_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)', 'D-8 (M3W2E-210-SEX: the split of J2:210)'], disputes: ['M3W2E-TD-210-SEX'],
        legacy: ['CSI-v2-thien_dong-menh-19'],
        notes: 'Second hemistich: 男子 is stated; ATT-CONT carries 若與吉星逢 (INDEPENDENT recorded).',
    },
    {
        id: 'thien_dong:14c', host: 'thien_dong', line: 210, plan: 'M3B1-thien_dong-14', split: 'c', layer: 'VERSE_MALE', kind: 'CONTINUATION',
        clause: '女人樂守繡房中',
        gloss: 'A woman keeps contentedly to the embroidery chamber (traditional domestic image).', glossVi: 'Nữ giới vui giữ phòng thêu (hình ảnh gia đình truyền thống).',
        valence: 'FAVOURABLE', valenceBasis: 'B3_ENCODING (樂守: a contented, home-keeping image; the source writes no cát/hung word)', domains: ['CHARACTER', 'MORALITY'],
        condition: S(and(SEX210('female'), HOST('thien_dong'), CARRY(GOOD_STARS('吉星逢, carried')))), exclusion: null,
        notComputableExtra: ['M3W2E-210-SEX/HEADER_GOVERNS (SPECS -19: the 男命 header governs the whole line, so this female clause reaches no chart; A3, not generated)'],
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)'], disputes: ['M3W2E-TD-210-SEX'],
        legacy: ['CSI-v2-thien_dong-menh-19'],
        notes: 'The clause names 女人 inside the 男命 verse block. The explicit subject is encoded (female); the header gate (male) would make it unreachable, and folding it into the male reading (SPECS -19, whose classificationReason rules it is not a separate reading) would leave the female statement on no chart at all. Kept as its own unit so it is not dropped (OD-INTERP-01); the departure from SPECS is recorded as packet dispute M3W2E-TD-210-SEX.',
    },
    {
        id: 'thien_dong:15a', host: 'thien_dong', line: 211, plan: 'M3B1-thien_dong-15', split: 'a', layer: 'VERSE_MALE', kind: 'COUNTER_VERSE',
        clause: '天同守命落閑宮，火鈴殺湊更為兇',
        gloss: 'Thiên Đồng guarding Mệnh in an idle seat, with Hỏa, Linh and sát stars gathering: even more inauspicious.', glossVi: 'Thiên Đồng thủ Mệnh lạc nhàn cung, Hỏa Linh sát tụ lại càng hung.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (更為兇)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thien_dong'), IDLE_TD(), HUOLING_SHA())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (落閑宮)', 'RU.UNDEFINED_SET (殺)'], disputes: ['DSP-52'],
        legacy: ['CSI-v2-thien_dong-menh-20'],
        notes: '落閑宮: J2:56-60 lists no 閑宮 for 天同 (DSP-52: no J2 seat carries 閑). The SPECS candidate CSI-v2-thien_dong-menh-20 encodes 閑宮 as brightness 平/陷; this packet does not, because no source equates 閑 with a table grade (OD-D1-D6 R12, Q-BR-01 part A open). 更為兇 implies that 落閑宮 alone is already adverse; that implied reading is not encoded.',
    },
    {
        id: 'thien_dong:15b', host: 'thien_dong', line: 211, plan: 'M3B1-thien_dong-15', split: 'b', layer: 'VERSE_MALE', kind: 'COUNTER_VERSE',
        clause: '天機梁月來相會，只好空門度歲終',
        gloss: 'With Thiên Cơ, Thiên Lương and Thái Âm coming to meet: only the monastic gate to the end of one\'s years (traditional fate image).',
        glossVi: 'Thiên Cơ, Thiên Lương, Thái Âm đến hội: chỉ hợp cửa không (nhà chùa) đến hết đời (hình ảnh số phận truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (只好空門)', domains: ['VOCATION', 'FATE'],
        condition: S(and(SEX('male'), HOST('thien_dong'), CARRY(IDLE_TD()), JI_LIANG_YUE())), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-53', 'RU.READING_OPEN (落閑宮)'], disputes: ['DSP-52', 'DSP-53'],
        legacy: ['CSI-v2-thien_dong-menh-21'],
        notes: 'Second couplet: ATT-CONT carries 落閑宮 (INDEPENDENT recorded). DSP-53 (P1, chosen any one; ALL_THREE recorded). Geometry: Thiên Cơ is always in Thiên Đồng\'s tam hợp, so the chosen reading never fails on its own; ALL_THREE holds only at Tí, Ngọ, Dần, Thân, Thìn and Tuất. Rule B: a traditional fate image.',
    },
    // ---- female verse block J2:212-214 (天同入女命吉兇訣)
    {
        id: 'thien_dong:16a', host: 'thien_dong', line: 213, plan: 'M3B1-thien_dong-16', split: 'a', layer: 'VERSE_FEMALE', kind: 'OPENING',
        clause: '天同守命婦人身，性格聰明伶俐人',
        gloss: 'Thiên Đồng guarding a woman\'s Mệnh: clever and quick-witted.', glossVi: 'Thiên Đồng thủ Mệnh người nữ: tính cách thông minh, lanh lợi.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (聰明伶俐)', domains: ['CHARACTER'],
        condition: S(and(SEX('female'), HOST('thien_dong'), SCOPE1('thien_dong'))), ex: 'DG_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'], disputes: ['DSP-63', 'DSP-66'],
        legacy: ['CSI-v2-thien_dong-menh-22'],
        notes: 'Host-only opening (SCOPE-1); 婦人身 is stated. J2:214 (MORALITY/STATUS/MARRIAGE/WEALTH) does not overlap CHARACTER: shown together, not an arm. DSP-66: LIVE_PEER of 05b (若居巳亥雖美而淫) on female Tị/Hợi charts.',
    },
    {
        id: 'thien_dong:16b', host: 'thien_dong', line: 213, plan: 'M3B1-thien_dong-16', split: 'b', layer: 'VERSE_FEMALE', kind: 'MEETING',
        clause: '昌曲更來相會處，悠悠財祿自天伸',
        gloss: 'Where Văn Xương and Văn Khúc also come to meet: wealth and emolument extend from heaven.', glossVi: 'Xương Khúc lại đến hội: tài lộc dồi dào tự trời ban.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (悠悠財祿)', domains: ['WEALTH'],
        condition: S(and(SEX('female'), HOST('thien_dong'), quorum(['van_xuong', 'van_khuc']))), ex: 'DG_FEMALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64'], disputes: ['DSP-63', 'DSP-66'],
        legacy: ['CSI-v2-thien_dong-menh-33'],
        notes: '相會 + list: DSP-59 quorum (DSP-64 zone alternatives). 更 adds to the stated subject (the female Thiên Đồng Mệnh), nothing else is carried. EX-1 arm: J2:214 天同若與太陰同 (WEALTH overlaps; contingent here: Thái Âm co-hosts only at Tí/Ngọ), as the SPECS candidate CSI-v2-thien_dong-menh-33 also excludes it. Whether 終不美 judges the ample 衣祿 (a WEALTH verdict) or only the whole life is open (review L6); the reading that it is no WEALTH verdict equals the recorded EX-1/NO_TAIL result. DSP-66: LIVE_PEER of 05b on female Tị/Hợi charts.',
    },
    {
        id: 'thien_dong:17', host: 'thien_dong', line: 214, plan: 'M3B1-thien_dong-17', layer: 'VERSE_FEMALE', kind: 'COUNTER_VERSE',
        clause: '天同若與太陰同，女命逢之淫巧容，衣祿雖豐終不美，偏房侍妾與人通',
        gloss: 'Thiên Đồng together with Thái Âm in a woman\'s chart: licentious and artful in looks; food and clothing ample but not fine in the end; a secondary wife or concubine, with illicit liaisons with others (traditional moral image).',
        glossVi: 'Thiên Đồng cùng Thái Âm, nữ mệnh gặp thì dâm xảo dung; y lộc tuy đầy nhưng cuối cùng không đẹp; làm thiếp, tư thông với người (hình ảnh đạo đức truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (淫巧容，終不美，偏房侍妾)', domains: ['MORALITY', 'STATUS', 'MARRIAGE', 'WEALTH'], kinRole: 'SPOUSE',
        condition: S(and(SEX('female'), HOST('thien_dong'), HOST('thai_am'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: [], disputes: [],
        legacy: ['CSI-v2-thien_dong-menh-23'],
        extraAlternatives: [{ convention: 'M3W2A-EX-DOMAIN', alternative: 'ENTAILED_AS_ARM (clause c reversed: this verse becomes the exclusion arm of its peer, so the LIVE_PEER is dropped)', rewrite: 'RELATION_DROP', side: 'relation', path: '$', dropsRelations: ['M3:menh:thien_dong:06'] }],
        notes: '同 is the shared palace (as wave 2a thien_co:17 reads the parallel verse J2:159); Thái Âm co-hosts only at Tí/Ngọ, so the seat follows. 衣祿雖豐 is a favourable phrase inside an adverse verdict (終不美): kept whole, domains include WEALTH. LIVE_PEER of the Tí table row thien_dong:06 on female charts (M3W2A-EX-DOMAIN clause c), which makes this unit depend on D-8. EX-1 arm of thien_dong:16b. Same wording family as the Thiên Cơ verse J2:159 (same file, not corroboration). QA layer: 梁月沖破，合作偏房 (a different condition). OD-INTERP-02: kept whole; Rule A, Rule G. The legacy class POLICY_RESTRICTED_FROM_PUBLICATION of SPECS -23 is not inherited: OD-INTERP-02 supersedes it, and a consumer must not reapply it.',
    },
];

/** Clauses of the plan cell that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [
    { plan: 'M3B1-thien_dong-01', host: 'thien_dong', line: 201, clause: '天同水，南鬥化福，為福德主', reason: 'STAR_IDENTITY: element (水), 南鬥, 化福 and 為福德主 (governs Phúc Đức: "governs is not occupies", contract §3.2). star-library-v2.thien_dong attributes.element / governs / themes.blessing_good_fortune.' },
];
export const NOT_AUTHORED = [
    { cell: 'menh:thien_dong', startLine: 215, endLine: 217, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan (j2Layout.excludedTimeLimit).' },
    { cell: 'menh:thien_dong', startLine: 338, endLine: 338, reason: 'J2:338 (Thiên Lương entry, 與天同同度) is reserved for the Thiên Lương cell: thien_luong:13 is MIGRATION_PENDING against CSI-v2-thien_dong-menh-24 (reconciliation crossCellAnchors). Not encoded twice.' },
];

const ext = (cellId, plan, line, clause, extra = {}) => ({ cellId, planClauseId: plan, line, clause, ...extra });
const AUTHORED_RELATIONS = [
    // ---- internal live peers (fail-closed, both shown)
    { left: 'thien_dong:05a', right: 'thien_dong:05b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Packet-authored: female Tị/Hợi, 作命婦…極賢能 against 雖美而淫 in the same sentence (雖美 looks back to the praise; CHARACTER both). Not an EX-1 arm, in the spirit of DSP-66 REPORT_BOTH; DSP-66 itself does not name -07.' },
    ...['03a', '09', '16a', '16b'].map((k) => ({ left: `thien_dong:${k}`, right: 'thien_dong:05b', convention: 'DSP-66', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'DSP-66 (P1, chosen): 若居巳亥 is a standalone condition reported together with the favourable female readings of the same seats (SPECS -02/-12/-22/-33: declared SOURCE_CONFLICT, REPORT_BOTH): both shown, no winner.' })),
    { left: 'thien_dong:13b', right: 'thien_dong:04a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Male Canh at Hợi (a 廟 seat): 食祿譽傳揚 against 下局 (STATUS); 13b rests on an open reading (福人), so the conflict is shown, not contested.' },
    { left: 'thien_dong:05a', right: 'thien_dong:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Female Tí/Ngọ: 作命婦 against 偏房侍妾 (STATUS/MARRIAGE); 05a rests on an undefined set: shown together.' },
    { left: 'thien_dong:14c', right: 'thien_dong:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Female Tí/Ngọ: 樂守繡房 against 與人通 (MORALITY); 14c rests on an undefined set: shown together.' },
    // ---- internal, shown together or none
    { left: 'thien_dong:10', right: 'thien_dong:11', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Same row, disjoint stems.' },
    { left: 'thien_dong:03a', right: 'thien_dong:04a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Hợi: Bính against Canh (disjoint stems).' },
    { left: 'thien_dong:09', right: 'thien_dong:04a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', basis: 'Hợi: Nhâm/Bính/Mậu against Canh (disjoint stems).' },
    { left: 'thien_dong:03a', right: 'thien_dong:09', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Bính at Tị/Hợi favourable in both (J2:201 with the gathering, J2:205 as a table row); same file, not corroboration.' },
    { left: 'thien_dong:03c', right: 'thien_dong:17', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Female Ngọ: prose 宜之 against the female verse (different blocks; not an arm): shown together.' },
    // ---- external (other cells: by J2 line and clause, never by unit id)
    { left: 'thien_dong:06', external: ext('menh:thai_am', 'M3B1-thai_am-07 (wave 2c)', 255, '子丑寅宮入廟，丁戊生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Tí, Thiên Đồng with Thái Âm: Đinh agrees; the two entries grade their own star.' },
    { left: 'thien_dong:08', external: ext('menh:thien_luong', 'M3B1-thien_luong-13 (wave 2a, MIGRATION_PENDING)', 338, '寅宮入廟申宮陷地，與天同同度，丁己甲庚生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22 pattern, unlisted: Đinh/Giáp agree; Thân graded 旺 here and 陷地 in the Thiên Lương entry.' },
    { left: 'thien_dong:12', external: ext('menh:cu_mon', 'M3B1-cu_mon (wave 1b table row)', 299, '丑未宮不得地，癸辛丙生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'DSP-22 pattern, unlisted: Tân agrees.' },
    { left: 'thien_dong:17', external: ext('menh:thien_co', 'M3B1-thien_co-17 (wave 2a)', 159, '天機星與太陰同，女命逢之淫巧容，衣祿豐饒終不美，為娼為妾主淫風'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'The same image for Thiên Cơ with Thái Âm; same file, not corroboration.' },
];

// Packet-local disputes (none is resolved here; each stays visible until the owner decides).
export const PACKET_DISPUTES = [
    { id: 'M3W2E-TD-210-SEX', kind: 'SOURCE_STRUCTURE', state: 'OPEN', label: 'OWNER_DECISION_REQUIRED (DSP-58 adjacent)', lines: [208, 210],
        topic: 'J2:210 sits under the 男命 header (J2:208) but its second couplet names both 男子 and 女人. SPECS (CSI-v2-thien_dong-menh-19) folds the line into one male reading and rules the female half is not a separate reading; this packet splits it (14a male by header, 14b male as stated, 14c female as stated) so that the female statement is not dropped.',
        alternatives: ['SPLIT_AS_WRITTEN (this packet)', 'HEADER_GOVERNS (SPECS -19: one male reading; the female half reaches no chart)', 'LINE_UNGATED (14a on every chart)'],
        affects: ['thien_dong:14a', 'thien_dong:14b', 'thien_dong:14c'] },
];

export const UNITS = RAW_UNITS.map(applyExclusionRule);
export const RELATIONS = [
    ...AUTHORED_RELATIONS,
    ...ENTAILED.map((e) => ({ left: e.left, right: e.right, convention: 'M3W2A-EX-DOMAIN', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER',
        basis: `${e.sex === 'female' ? 'Female ' : ''}${e.seats.join('/')}: the row condition entails the counter-verse trigger (Thái Âm always co-hosts there), so the two contradict rather than qualify (M3W2A-EX-DOMAIN clause c): LIVE_PEER, both shown, no winner.` })),
    ...UNITS.flatMap((u) => (u.exclusionRule?.included || []).map((a) => ({ left: u.id, right: a.ref.replace('M3:menh:', ''), type: 'qualifies', relationStatus: 'ENCODED_AS_EXCLUSION', peerEffect: 'NONE', basis: `J2:${a.line} is an ${u.exclusionRule.kind} arm (M3W2A-EX-DOMAIN: ${a.domains.join('/')} overlaps).` }))),
];
