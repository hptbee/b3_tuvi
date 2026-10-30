// Authored P2 STAR_PLACEMENT units for menh:thien_co and menh:thien_luong (M3 Mệnh wave 2a).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Format: the wave 1b units.src.mjs format (v3-m3-menh-wave1b-units). Every tree node is built with an explicit origin
// wrapper (S, PC, PCw, SR, RU); the builder refuses a node without one. A wrapper may carry `_alt` (recorded
// alternative readings, contract §7.2) as a replacement subtree or NEUTRAL (A2 NEUTRALIZE, side-aware).
// Metadata keys (stripped from the emitted trees, recorded in nodes[]): _o origin, _c conventions, _alt alternatives,
// _pf placeholderFor, _need predicateNeed, _inadm inadmissible alternatives, _w the clause's own brightness word
// (source-bound D-1 semantics; the leaf letters are only the wave 1 authoring encoding).
// Each clause is a literal substring of its J2 line; the builder checks that, the line hash and the plan row.
//
// Both cells are DISPUTED (B4D08 Thiên Cơ grades; B4D03 Thiên Lương at Thân; DSP-40 two-seat attachment). Every
// disputed reading is kept: the variant member or seat is UNRESOLVED in the chosen (fail-closed) form, and each
// reading is a recorded alternative. Nothing here picks a side of a classical conflict.

export const NEUTRAL = { op: '__neutral' };
const ann = (o, c, n, alt) => { if (n._o) throw new Error(`origin already set on ${n.op}`); return { ...n, _o: o, ...(c && c.length ? { _c: c } : {}), ...(alt ? { _alt: alt } : {}) }; };
const S = (n) => ann('SOURCE_STATED', null, n);
const PC = (c, n, alt) => ann('PROJECT_CONVENTION', c, n, alt);
const PCw = (n) => ann('PROJECT_CONVENTION', null, n); // inside a convention subtree, no convention of its own
const SR = (c, n, alt) => ann('SCHOOL_RULE', c, n, alt);
const RU = (c, n, alt) => ann('RESEARCH_UNRESOLVED', c, n, alt);

const BRANCH = { Tí: 1, Sửu: 2, Dần: 3, Mão: 4, Thìn: 5, Tị: 6, Ngọ: 7, Mùi: 8, Thân: 9, Dậu: 10, Tuất: 11, Hợi: 12 };
export const BRANCH_NAMES = Object.fromEntries(Object.entries(BRANCH).map(([k, v]) => [v, k]));
const HOA = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const and = (...items) => ({ op: 'and', items });
const or = (...items) => ({ op: 'or', items });
const sp = (starId) => ({ op: 'star_present', target: 'menh', starId });
const tp = (starIds) => ({ op: 'tam_phuong_tu_chinh', target: 'menh', starIds });
const th = (starIds) => ({ op: 'tam_hop', target: 'menh', starIds });
const unres = (operand) => ({ op: 'unresolved', operand });
const br = (...names) => ({ op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) });
const stem = (...stems) => ({ op: 'birth_stem', stems });

// ---- leaves
const HOST = (star) => S(sp(star));
const BR = (...names) => S(br(...names));
const STEM = (...stems) => S(stem(...stems));
const SEX = (sex) => S({ op: 'native_sex', sex });
// A brightness leaf: SCH.BRIGHTNESS (D-1). `grades` is the wave 1 letter encoding (M 廟, V 旺, Đ 得地, B 平和, H 陷);
// `_w` is the clause's own word, which the source-bound alternative (seatLabelAlternative below) evaluates against the
// host's own J2 Mệnh table. The letters are never compared with the runtime table.
const BRIGHT = (star, grades, word) => ({ ...SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star, grades }), _w: word });
// 落閑宮: the clause names 閑. Its meaning is open (Q-BR-01 part A), so the node is an SCH.BRIGHTNESS placeholder; the
// source-bound evaluator also returns UNRESOLVED (WORD_PENDING_QBR01A) for 閑. J2:59 lists the seats J2 itself calls
// 閑 for the host; that list is the recorded school alternative IDLE_SEAT_J2_59 (a seat list, not a meaning of 閑).
const IDLE = (host, seats) => ({
    ...SR(['SCH.BRIGHTNESS'], unres('brightness'), [{ conv: 'SCH.BRIGHTNESS', id: 'IDLE_SEAT_J2_59', rewrite: `SCHOOL_SEAT_LIST (J2:59 天${host === 'thien_co' ? '機在巳' : '梁在巳酉'}為閑宮: the host's own 閑 seats; Q-BR-01 part A still open)`, replace: BR(...seats) }]),
    _pf: `落閑宮 (閑宮 for ${host}: meaning open, Q-BR-01 part A; J2:59 lists ${seats.join('/')})`, _w: '閑',
});
// A Tứ Hóa carried by a named star (化忌 of the host): the resolver's tu_hoa leaf, evaluated under every registered
// table (determinate only when all agree, D-3 L-10). SCH.TU_HOA.
const TUHOA = (star, hoa) => SR(['SCH.TU_HOA'], { op: 'tu_hoa', target: 'menh', star, hoa });
// The evaluator accepts only the registered placeholder operands; `formation` is the placeholder class (never a
// formation predicate). RUN: an open reading or undefined set. NEED: a source-stated condition with no predicate.
const RUN = (conv, what) => ({ ...RU([conv], unres('formation')), _pf: what });
const NEED = (predicate, what) => ({ ...S(unres('formation')), _need: predicate, _pf: what });
const hostLeaf = (s) => (HOA.has(s) ? SR(['SCH.TU_HOA'], sp(s)) : S(sp(s)));
const zoneLeaf = (ids, z = tp) => (ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], z(ids)) : S(z(ids)));
const sameLeaf = (ids) => (ids.length === 1 ? hostLeaf(ids[0]) : ids.some((s) => HOA.has(s)) ? SR(['SCH.TU_HOA'], { op: 'same_palace', target: 'menh', starIds: ids }) : S({ op: 'same_palace', target: 'menh', starIds: ids }));
// Tree limits (64 nodes, depth 8, 8 children): long or-lists are regrouped in groups of at most 8 (same disjunction).
const chunk = (xs) => { if (xs.length <= 8) return S(or(...xs)); const g = []; for (let i = 0; i < xs.length; i += 8) g.push(xs.length - i === 1 ? xs[i] : S(or(...xs.slice(i, i + 8)))); return S(or(...g)); };
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

// ---- conventions (same helpers and alternatives as wave 1b)
// DSP-11: the single-member arm of a meeting is quorum/zone-open (CONVENTION_OPEN).
const singleArm = (list, z = tp) => PC(['DSP-11'], and(S(or(...list.map((s) => zoneLeaf([s], z)))), PCw(unres('formation'))), [
    { conv: 'DSP-11', id: 'RULED_ZONE_COUNTS', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: S(or(...list.map((s) => zoneLeaf([s], z)))) },
    { conv: 'DSP-11', id: 'RULED_ZONE_EXCLUDES', rewrite: 'RESOLVE_PLACEHOLDER_BOTH', replace: NEUTRAL },
]);
// Single-star meeting verbs (遇, 逢, 會合 of one star). Exclusion side EX-2; condition side DSP-64 (zone unstated).
const meetEX2 = (list) => PC(['EX-2'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'EX-2', id: 'NO_ZONE', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
]);
const meetCond = (list) => PC(['DSP-64'], or(...list.map(hostLeaf), singleArm(list)), [
    { conv: 'DSP-64', id: 'ZONE_HOST', rewrite: 'ZONE_TO_HOST', replace: S(or(...list.map(hostLeaf))) },
    { conv: 'DSP-64', id: 'ZONE_TAM_HOP', rewrite: 'ZONE_TO_TAM_HOP', replace: S(or(...list.map(hostLeaf), singleArm(list, th))) },
]);
// DSP-59 (ML-1) quorum for a meeting list: >= 2 listed stars in the zone MATCH, exactly one UNRESOLVED, none NO_MATCH.
// opts.unreachable: alternatives that can never MATCH for this host (A3, engine geometry): listed, not generated.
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
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(...list.map(hostLeaf))), S(and(S(or(...list.map((s) => S({ op: 'opposite', target: 'menh', starIds: [s] })))), PCw(unres('formation')))))) },
]);
// DSP-12 practice: a list of alternative co-hosts read as "any one of them in the palace".
const ANY_COHOST = (...stars) => PC(['DSP-12'], or(...stars.map(HOST)));
// ATT-CONT (wave 1a registry, D-8): the second hemistich / trailing remark carries the condition of the clause it
// continues (narrower reading). Alternative INDEPENDENT replaces the carried node by TRUE. Applied only where the
// convention's own scope says so (更 / 若還 / 則, a trailing remark, or the second hemistich of a verse line).
const ATT = (carried) => PC(['ATT-CONT'], and(carried), [{ conv: 'ATT-CONT', id: 'INDEPENDENT', rewrite: 'CARRIED_CONDITION_REMOVE', replace: NEUTRAL }]);
// M3W2A-WITNESS-VARIANT (packet-local, D-8): a stem listed in J2 but absent from the same row of the S90 scan witness
// (KRB6-M-CO-SCAN, knowledge-first-batch-6/scan-collation.json) is UNRESOLVED; the J2 reading and the scan reading
// are both recorded alternatives. Neither witness is preferred.
const STEMS_VARIANT = (agreed, variantOnly) => PC(['M3W2A-WITNESS-VARIANT'], or(S(stem(...agreed)), PCw(and(PCw(stem(...variantOnly)), PCw(unres('formation'))))), [
    { conv: 'M3W2A-WITNESS-VARIANT', id: 'J2_TEXT', rewrite: 'VARIANT_MEMBER_COUNTS (J2 stem list as transcribed)', replace: S(stem(...agreed, ...variantOnly)) },
    { conv: 'M3W2A-WITNESS-VARIANT', id: 'SCAN_S90', rewrite: 'VARIANT_MEMBER_DROPPED (scan leaf 90 stem list)', replace: S(stem(...agreed)) },
]);
// M3W2A-TWO-SEAT (packet-local, D-8; DSP-40 OPEN, B4D03): in a favourable two-seat row whose second seat is graded
// 陷 (and whose 陷 grade is itself contested within J2), the second seat is UNRESOLVED. Alternatives: INTERSECTION
// (SPECS chosenForm for the same line, CSI-v2-thien_dong-menh-24) and BOTH_SEATS.
const TWO_SEAT = (graded, contested) => PC(['M3W2A-TWO-SEAT'], or(S(br(graded)), PCw(and(PCw(br(contested)), PCw(unres('formation'))))), [
    { conv: 'M3W2A-TWO-SEAT', id: 'INTERSECTION', rewrite: `SEAT_DROP (${contested} is not a seat of the row; SPECS DSP-40 chosenForm)`, replace: S(br(graded)) },
    { conv: 'M3W2A-TWO-SEAT', id: 'BOTH_SEATS', rewrite: `SEAT_KEEP (${graded} and ${contested}; DSP-40 alternative)`, replace: S(br(graded, contested)) },
]);
// M3W2A-341-READING (packet-local, D-8; B4D03 / HWF-10): J2:341 子午寅申為入廟 is either the seats of the 機日文昌左右
// configuration (SEAT_LIST) or a brightness statement (GRADE_TEMPLE: the host in a 廟 seat). Chosen: UNRESOLVED.
const READ341 = () => ({ ...PC(['M3W2A-341-READING'], unres('formation'), [
    { conv: 'M3W2A-341-READING', id: 'SEAT_LIST', rewrite: 'PLACEHOLDER_TO_SEATS (子午寅申 as the Mệnh seats)', replace: BR('Tí', 'Ngọ', 'Dần', 'Thân') },
    { conv: 'M3W2A-341-READING', id: 'GRADE_TEMPLE', rewrite: 'PLACEHOLDER_TO_BRIGHTNESS (入廟 as a grade condition; SCH.BRIGHTNESS stays UNRESOLVED until D-1)', replace: { ...SR(['SCH.BRIGHTNESS'], { op: 'brightness', target: 'menh', star: 'thien_luong', grades: ['M'] }) } },
]), _pf: '子午寅申為入廟 (seat list or grade statement; B4D03, HWF-10)' });
// FDEF (P1 registry): a structural derivation from the star layout, engine-verified on the pool (README).
// The derivation is stated in the unit notes (README F3 records the pool check).
const FDEF_SEATS = (names) => PC(['FDEF'], br(...names));
// Exclusion wrappers.
const SEXARM = (sex, trigger, conv = 'DSP-58') => PC([conv], and(SEX(sex), trigger), [{ conv, id: conv === 'RD-10' ? 'NO_SEX_GATE' : 'ALL_CHARTS', rewrite: 'SEX_GATE_REMOVE', replace: trigger }]);
const EX4 = (...arms) => PC(['EX-4'], or(...arms), [{ conv: 'EX-4', id: 'NOT_EXCLUSION', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);
const EX1 = (...arms) => PC(['EX-1'], or(...arms), [{ conv: 'EX-1', id: 'NO_TAIL', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);

// M3W1B-ROW-SEAT (wave 1b registry, D-8): a stem verdict that follows another verdict inside a table row is read on the
// row's seat; UNATTACHED drops the branch leaf (review L4: J2:153 乙壬生人祿合格, J2:337 六戊生人大貴).
const ROWSEAT = (...names) => PC(['M3W1B-ROW-SEAT'], br(...names), [{ conv: 'M3W1B-ROW-SEAT', id: 'UNATTACHED', rewrite: 'NEUTRALIZE', replace: NEUTRAL }]);

// ---- counter-condition triggers (shared by units and exclusion arms)
const CO_LIST_04 = ['cu_mon', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky'];
// J2:147 加巨門羊陀火鈴忌: B3-ADJ-v1-016 host presence, the list read disjunctively (DSP-12, chosen). Review M1: the
// conjunctive reading (巨門 together with one of 羊陀火鈴忌, the wave 1b thien_tuong:15a shape) is recorded as
// DSP-12/PAIR_CONJUNCTIVE. Under it the trigger is no longer always true at Dậu, so the J2:147/J2:149 contradiction
// (README F1) holds only under the chosen disjunctive reading.
const ADD_LIST_04 = () => PC(['B3-ADJ-v1-016', 'DSP-12'], or(...CO_LIST_04.map(hostLeaf)), [
    { conv: 'B3-ADJ-v1-016', id: 'HOST_PLUS_OPPOSITE', rewrite: 'HOST_PLUS_OPPOSITE_UNRESOLVED', replace: S(or(S(or(...CO_LIST_04.map(hostLeaf))), S(and(S(or(...CO_LIST_04.map((s) => S({ op: 'opposite', target: 'menh', starIds: [s] })))), PCw(unres('formation')))))) },
    { conv: 'DSP-12', id: 'PAIR_CONJUNCTIVE', rewrite: 'LIST_CONJUNCTIVE (巨門 together with one of 羊陀火鈴忌; wave 1b thien_tuong:15a shape)', replace: S(and(HOST('cu_mon'), S(or(...CO_LIST_04.slice(1).map(hostLeaf))))) },
]);
const CO_04 = () => S(and(BR('Tị', 'Dậu', 'Sửu', 'Hợi'), ADD_LIST_04()));                         // J2:147 加巨門羊陀火鈴忌，巳酉丑亥為下局
// J2:147 天梁太陰巨門見…: any one of Thiên Cơ's three possible co-hosts in the palace (DSP-12 practice, chosen). Review
// M2: 見 names no zone; the zone readings are recorded: any one in tam phương tứ chính (DSP-64) and all three there
// (DSP-59 ALL_MEMBERS, reachable only at Tí/Ngọ: engine geometry).
const CO_06_HOSTS = () => PC(['DSP-12', 'DSP-64'], or(HOST('thien_luong'), HOST('thai_am'), HOST('cu_mon')), [
    { conv: 'DSP-64', id: 'ZONE_TAM_PHUONG', rewrite: 'HOST_TO_ZONE (見: any of 梁陰巨 in tam phương tứ chính)', replace: S(or(S(tp(['thien_luong'])), S(tp(['thai_am'])), S(tp(['cu_mon'])))) },
    { conv: 'DSP-59', id: 'ALL_MEMBERS', rewrite: 'QUORUM_ALL_MEMBERS (all three in tam phương tứ chính; only at Tí/Ngọ)', replace: S(tp(['thien_luong', 'thai_am', 'cu_mon'])) },
]);
const CO_06 = () => S(and(CO_06_HOSTS(), RUN('RU.READING_OPEN', '見羊陀火鈴忌沖合財帛 (malefics and Kỵ seen clashing with or joining the Tài Bạch palace: zone and quorum open)'))); // J2:147
const CO_15 = () => S(and(TUHOA('thien_co', 'hoa_ky'), IDLE('thien_co', ['Tị'])));               // J2:156 天機化忌落閑宮
const CO_17 = () => HOST('thai_am');                                                             // J2:159 天機星與太陰同 (female heading)
const TL_05B = () => S(and(BRIGHT('thien_luong', ['H'], '陷地'), meetEX2(['hoa_tinh', 'kinh_duong']))); // J2:332 陷地遇火羊破局
const TL_07C = () => S(and(BRIGHT('thien_luong', ['H'], '陷地'), RUN('RU.UNDEFINED_SET', '殺 (加殺: which malefics)')));  // J2:333 陷地加殺
const TL_16 = () => S(and(meetEX2(['hoa_tinh']), IDLE('thien_luong', ['Tị', 'Dậu'])));               // J2:342 天梁遇火落閑宮
const TL_17B = () => S(and(FDEF_SEATS(['Thìn', 'Tuất']), RUN('RU.READING_OPEN', '破軍卯酉 (as thien_luong:17b)')));  // J2:343 破軍卯酉不為良 (ENTAILED_AS_ARM only)

// ---- M3W2A-EX-DOMAIN (packet-local AI ruling, D-8). It is M3W1B-EX-DOMAIN plus clause (c):
// An own-entry adverse clause is an EX-4 arm of a favourable Mệnh table row (or an EX-1 arm of a favourable clause in
// the same verse block or sentence) only when (a) its verdict domains overlap the clause's domains, (b) its conditions
// can hold on the same chart (seat, stem, sex), and (c) its trigger is CONTINGENT on that chart: if, under the chosen
// (literal) reading of both clauses, the row's own condition entails the arm's trigger on every reachable chart
// (structural co-host geometry), the two clauses contradict rather than qualify each other, and the pair is a
// LIVE_PEER (CONTESTED, both shown, no winner; SPECS DSP-66 precedent) instead of an exclusion that would silently
// pick the adverse side. The relation carries `convention: M3W2A-EX-DOMAIN`, so both of its units depend on D-8 and
// neither can be READY. The arm reading (SPECS precedent CSI-v2-thien_dong-menh-09, where an always-holding
// counter-verse excludes) is the computed alternative M3W2A-EX-DOMAIN/ENTAILED_AS_ARM: on the entailed unit the arm is
// added to the exclusion and the relation dropped; on its peer the relation is dropped. Clause (c) is new against
// M3W1B-EX-DOMAIN; no wave 1b arm is entailed (checked: every wave 1b arm needs a stem, sex, malefic or seat the row
// does not fix), so wave 1b results are unchanged by it (review L2). Stems in (b) for a Tứ Hóa
// trigger come from the D-3 profile registry (backend/src/knowledge/tuHoa/profiles.v1.json): an arm is not selected
// where no registered complete profile can give the trigger for any of the row's stems.
const CATALOG = {
    CO_TABLE: { kind: 'EX-4', arms: [
        { ref: 'thien_co:04', line: 147, domains: ['STATUS', 'WEALTH', 'VOCATION'], seats: ['Tị', 'Dậu', 'Sửu', 'Hợi'], tree: CO_04 },
        // No seat restriction (review M2): under the chosen in-palace reading the trigger can hold only at the co-hosted
        // seats, but under the recorded zone readings (DSP-64, DSP-59 ALL_MEMBERS at Tí/Ngọ) it can hold elsewhere.
        { ref: 'thien_co:06', line: 147, domains: ['MORALITY', 'STATUS', 'MARRIAGE', 'CHILDREN'], sex: 'female', sexConv: 'RD-10', tree: CO_06 },
        { ref: 'thien_co:15', line: 156, domains: ['STATUS', 'WEALTH', 'LONGEVITY', 'VOCATION'], sex: 'male', stems: ['Mậu'], stemsWhy: 'every registered D-3 profile gives Thiên Cơ Hóa Kỵ for Mậu only', tree: CO_15 },
        { ref: 'thien_co:17', line: 159, domains: ['MORALITY', 'STATUS', 'WEALTH'], sex: 'female', seats: ['Dần', 'Thân'], seatsWhy: 'Thái Âm shares Thiên Cơ\'s palace only at Dần/Thân', tree: CO_17 },
    ] },
    CO_MALE: { kind: 'EX-1', arms: [
        { ref: 'thien_co:15', line: 156, domains: ['STATUS', 'WEALTH', 'LONGEVITY', 'VOCATION'], sex: 'male', tree: CO_15 },
    ] },
    CO_FEMALE: { kind: 'EX-1', arms: [
        { ref: 'thien_co:17', line: 159, domains: ['MORALITY', 'STATUS', 'WEALTH'], sex: 'female', seats: ['Dần', 'Thân'], tree: CO_17 },
    ] },
    TL_TABLE: { kind: 'EX-4', arms: [
        { ref: 'thien_luong:05b', line: 332, domains: ['STATUS', 'KIN', 'LONGEVITY'], seats: ['Thân', 'Dậu', 'Tị', 'Hợi'], seatsWhy: 'a 陷 leaf is NO_MATCH at every seat the J2 table grades otherwise (source-bound); it can hold only at Thân (陷, contested B4D03), Dậu (得地;閑, Q-BR-01 A) and Tị/Hợi (ungraded)', tree: TL_05B },
        { ref: 'thien_luong:07c', line: 333, domains: ['MARRIAGE', 'CHILDREN', 'MORALITY', 'STATUS'], sex: 'female', seats: ['Thân', 'Dậu', 'Tị', 'Hợi'], seatsWhy: 'as thien_luong:05b (陷 leaf)', tree: TL_07C },
        { ref: 'thien_luong:16', line: 342, domains: ['KIN', 'HEALTH', 'WEALTH', 'VOCATION'], sex: 'male', tree: TL_16 },
        { ref: 'thien_luong:17b', line: 343, domains: ['FORTUNE'], sex: 'male', seats: ['Thìn', 'Tuất'], tree: TL_17B },
        { ref: 'thien_luong:17c', line: 343, domains: ['KIN', 'MARRIAGE', 'CHILDREN'], sex: 'female' },
    ] },
    TL_MALE: { kind: 'EX-1', arms: [
        { ref: 'thien_luong:16', line: 342, domains: ['KIN', 'HEALTH', 'WEALTH', 'VOCATION'], sex: 'male', tree: TL_16 },
        { ref: 'thien_luong:17b', line: 343, domains: ['FORTUNE'], sex: 'male', seats: ['Thìn', 'Tuất'], tree: TL_17B },
    ] },
};
function applyExclusionRule(u) {
    if (!u.ex) return u;
    const cat = CATALOG[u.ex];
    const items = u.condition.items;
    const seats = items.filter((i) => i.op === 'branch').flatMap((i) => i.branchIds.map((b) => BRANCH_NAMES[b]))
        .concat(items.filter((i) => i._c?.includes('M3W2A-TWO-SEAT')).flatMap((i) => [i.items[0].branchIds, i.items[1].items[0].branchIds].flat().map((b) => BRANCH_NAMES[b])));
    const stems = items.filter((i) => i.op === 'birth_stem').flatMap((i) => i.stems)
        .concat(items.filter((i) => i._c?.includes('M3W2A-WITNESS-VARIANT')).flatMap((i) => [...i.items[0].stems, ...i.items[1].items[0].stems]));
    const sex = items.find((i) => i.op === 'native_sex')?.sex ?? null;
    const entailed = new Set((u.entailedArms || []).map((e) => e.ref));
    const included = [], notIncluded = [], arms = [], entailedTrees = [];
    for (const a of cat.arms) {
        if (a.ref === u.id) continue;
        const why = [];
        if (!a.domains.some((d) => u.domains.includes(d))) why.push(`domains ${a.domains.join('/')} do not overlap ${u.domains.join('/')}`);
        if (a.seats && seats.length && !a.seats.some((s) => seats.includes(s))) why.push(`seats ${a.seats.join('/')} cannot hold with ${seats.join('/')}${a.seatsWhy ? ` (${a.seatsWhy})` : ''}`);
        if (a.stems && stems.length && !a.stems.some((s) => stems.includes(s))) why.push(`stems ${a.stems.join('/')} cannot hold with ${stems.join('/')}${a.stemsWhy ? ` (${a.stemsWhy})` : ''}`);
        if (a.sex && sex && a.sex !== sex) why.push(`sex ${a.sex} cannot hold with ${sex}`);
        if (!why.length && entailed.has(a.ref)) {
            why.push(`ENTAILED (clause c): ${u.entailedArms.find((e) => e.ref === a.ref).why}; recorded as a LIVE_PEER (ENTAILED_AS_ARM computed as an alternative)`);
            if (!a.tree) throw new Error(`${u.id}: entailed arm ${a.ref} has no trigger for ENTAILED_AS_ARM`);
            entailedTrees.push(a.sex && !sex ? SEXARM(a.sex, a.tree(), a.sexConv) : a.tree());
        }
        if (why.length) { notIncluded.push({ ref: `M3:menh:${a.ref}`, line: a.line, reason: why.join('; ') }); continue; }
        if (!a.tree) throw new Error(`${u.id}: arm ${a.ref} selected but has no encodable trigger`);
        included.push({ ref: `M3:menh:${a.ref}`, line: a.line, domains: a.domains });
        arms.push(a.sex && !sex ? SEXARM(a.sex, a.tree(), a.sexConv) : a.tree());
    }
    const exclusion = arms.length ? (cat.kind === 'EX-4' ? EX4(...arms) : EX1(...arms)) : null;
    // ENTAILED_AS_ARM: the exclusion this unit would have if every entailed counter-clause were an arm (a full tree, with
    // its own origin wrappers; the builder cleans it and drops the LIVE_PEER relations to those units).
    const entailedAlt = entailedTrees.length ? { exclusion: S(or(...arms, ...entailedTrees)), drops: [...entailed] } : null;
    return { ...u, exclusion, ...(entailedAlt ? { entailedAlt } : {}), exclusionRule: { convention: 'M3W2A-EX-DOMAIN', kind: cat.kind, catalog: u.ex, included, notIncluded } };
}

// ---- D-1: the source-bound seat-label alternative (SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE), same id as wave 1a/1b but
// with the OD-D1-D6 proposal semantics (v3-d1-d6-brightness-authority ENGINEERING_HANDOFF §2): the host's own J2 Mệnh
// table only; no crosswalk, no runtime table; words after the INF-W2-FOLD-01 fold (入廟→廟, 旺地→旺, 陷地→陷,
// 和平→平和); 利益 and 不得地 are their own grades; an ungraded or contested seat is UNRESOLVED; a 閑 overlay seat is
// decided only if the leaf gives the same value for {printed grade, 陷, 閑}; a word no seat of the table carries is
// UNRESOLVED (no-referent), never NO_MATCH; a clause word 閑 is UNRESOLVED.
// Seat data: J2:148-153 and J2:334-338 (the rows themselves), J2:59 (閑 list). It equals profile w2-iztro-juan2 v1
// cell by cell, except 天梁 申: the profile prints 陷 (J2:338) only, while J2:341 lists 申 among 入廟 seats (B4D03).
// Here that seat is CONTESTED (UNRESOLVED) until HWF-10 says whether J2:341 is a grade statement (README finding F4).
export const SEAT_LABELS = {
    thien_co: { lines: [59, 148, 149, 150, 151, 152, 153], seats: {
        Tí: { grade: '廟', printed: '入廟' }, Ngọ: { grade: '廟', printed: '入廟' },
        Mão: { grade: '旺', printed: '旺地' }, Dậu: { grade: '旺', printed: '旺地' },
        Dần: { grade: '得地', printed: '得地' }, Thân: { grade: '得地', printed: '得地' },
        Tị: { grade: '平和', printed: '和平', overlay: ['閑'] }, Hợi: { grade: '平和', printed: '和平' },
        Thìn: { grade: '利益', printed: '利益' }, Tuất: { grade: '利益', printed: '利益' },
        Sửu: { grade: '陷', printed: '陷地' }, Mùi: { grade: '陷', printed: '陷地' },
    } },
    thien_luong: { lines: [59, 334, 335, 336, 337, 338, 341], seats: {
        Tí: { grade: '廟', printed: '入廟' }, Ngọ: { grade: '廟', printed: '入廟' },
        Mão: { grade: '廟', printed: '入廟' }, Dậu: { grade: '得地', printed: '得地', overlay: ['閑'] },
        Thìn: { grade: '廟', printed: '入廟' }, Tuất: { grade: '廟', printed: '入廟' },
        Sửu: { grade: '廟', printed: '入廟' }, Mùi: { grade: '廟', printed: '入廟' },
        Dần: { grade: '廟', printed: '入廟' },
        Thân: { status: 'CONTESTED', grades: ['陷', '廟'], printed: '陷地 (J2:338) / 入廟 (J2:341 子午寅申為入廟)', note: 'B4D03 SOURCE_VARIANT; HWF-10 open' },
        Tị: { status: 'UNKNOWN', overlay: ['閑'], note: 'no table row for 巳亥; J2:59 lists 巳 as 閑 (OVERLAY_ONLY)' },
        Hợi: { status: 'UNKNOWN', note: 'no table row for 巳亥 (NOT_LISTED)' },
    } },
};
// Review M3: 天梁 申 is CONTESTED only if J2:341 is a grade statement (M3W2A-341-READING/GRADE_TEMPLE). Under SEAT_LIST
// J2 grades 申 陷 only (J2:338), which is also what profile w2-iztro-juan2 v1 prints (OD-D1-D6 R11 counts 0 contested
// W2 cells). The chosen SEAT_LABELS keep the open state (CONTESTED); this variant is generated as a second seat-label
// alternative, so the SEAT_LIST × D-1 combination is recorded. Every unit with a Thiên Lương brightness leaf therefore
// also depends on M3W2A-341-READING / HWF-10 (blocker derived by the builder).
// On the leaf value: OD-D1-D6 item 3 says a CONTESTED cell gives a CONTESTED leaf. The P2 tree evaluator is three-valued
// (MATCH / NO_MATCH / UNRESOLVED) and has no CONTESTED leaf, so the packet emits UNRESOLVED for such a seat; a unit's
// CONTESTED result is reserved for live peers (contract §7.1). A source-bound runtime that keeps a CONTESTED leaf must
// still never turn it into NO_MATCH; the two agree on every result in this packet.
export const SEAT_LABEL_VARIANTS = {
    thien_luong: [{ id: 'M3W2A-341-READING/SEAT_LIST', seats: { Thân: { grade: '陷', printed: '陷地 (J2:338; J2:341 read as a seat list)' } } }],
};
const FOLD = { 入廟: '廟', 庙: '廟', 旺地: '旺', 旺宮: '旺', 陷地: '陷', 陷宮: '陷', 和平: '平和' };
const LETTER_WORD = { M: '廟', V: '旺', 'Đ': '得地', B: '平和', H: '陷' };
const tableOf = (host, variantId) => {
    const t = SEAT_LABELS[host];
    if (!t || !variantId) return t;
    const v = (SEAT_LABEL_VARIANTS[host] || []).find((x) => x.id === variantId);
    if (!v) throw new Error(`unknown seat-label variant ${variantId} for ${host}`);
    return { ...t, seats: { ...t.seats, ...v.seats } };
};
/** Source-bound value of one brightness leaf at one seat: 'MATCH' | 'NO_MATCH' | 'UNRESOLVED'. */
export function seatValue(host, leaf, branchName, variantId = null) {
    const table = tableOf(host, variantId);
    if (!table) return 'UNRESOLVED';
    let words, negated = false;
    if (leaf._w === '閑') return 'UNRESOLVED';
    if (leaf._w && leaf._w.startsWith('不')) { words = [FOLD[leaf._w.slice(1)] ?? leaf._w.slice(1)]; negated = true; }
    else if (leaf._w) words = [FOLD[leaf._w] ?? leaf._w];
    else words = leaf.grades.map((g) => LETTER_WORD[g]);
    const cells = Object.values(table.seats);
    // A CONTESTED cell (two J2 grades) supplies both of its grades as referents; an UNKNOWN cell supplies none.
    const graded = new Set(cells.flatMap((c) => (c.grade ? [c.grade] : c.grades || [])));
    if (words.some((w) => !graded.has(w))) return 'UNRESOLVED'; // no-referent (OD-D1-D6 R13), never NO_MATCH
    const cell = table.seats[branchName];
    if (!cell || (!cell.grade && !cell.grades)) return 'UNRESOLVED'; // UNKNOWN (ungraded) seat
    // Candidate grades at this seat: the printed grade; a CONTESTED seat's grades; a 閑 overlay adds 陷 and 閑 (R12).
    const base = cell.grade ? [cell.grade] : cell.grades;
    const cands = cell.overlay?.includes('閑') ? [...base, '陷', '閑'] : base;
    const vals = cands.map((c) => words.includes(c) !== negated);
    if (!vals.every((v) => v === vals[0])) return 'UNRESOLVED';
    return vals[0] ? 'MATCH' : 'NO_MATCH';
}
/** The rewritten leaf (a clean tree) for the generated alternative. */
export function seatLabelLeaf(host, leaf, variantId = null) {
    const names = Object.keys(BRANCH);
    const hit = names.filter((b) => seatValue(host, leaf, b, variantId) === 'MATCH');
    const open = names.filter((b) => seatValue(host, leaf, b, variantId) === 'UNRESOLVED');
    const parts = [...(hit.length ? [br(...hit)] : []), ...(open.length ? [and(br(...open), unres('brightness'))] : [])];
    if (!parts.length) return and(sp(host), { op: 'not', item: sp(host) }); // never MATCH, never UNRESOLVED (no such case here)
    return parts.length === 1 ? parts[0] : or(...parts);
}

const SEAT_LABEL_NOTE = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the row labels the seat; it is not a brightness leaf. Under D-1 the label may be read as a condition (SCH.BRIGHTNESS/GRADE_AS_CONDITION, NOT_COMPUTABLE_YET).';
const B4D08_NOTE = 'B4D08 (INTERPRETATION_DIFFERENCE, KRB4-M-CO, comparison B4C01): the attributed Tử Vi Hàm Số web witness (Nguyễn Phát Lộc attribution, family ham-so-attributed-web, not retained; disposition basis "Q148–153 and V2158–2166") grades Thiên Cơ differently from J2:148–153. The source-reproducibility reassessment CR-05 compares the 全書 side with the Tân Biên table (T1 §3; H1 a copy of T1), whose cells (子午丑未 得地, 寅亥 陷) equal the runtime rt-engine-convention profile. Under the proposed source-bound D-1 a J2 clause is never evaluated with any of these tables, so no J2 result changes; the difference stays visible, not resolved. Ming W1C (AI read) prints 酉 廟 where J2:149 prints 旺地 (HWF-11 open).';

const RAW_UNITS = [
    // ===================================================== Thiên Cơ (天機), J2:147-159
    {
        id: 'thien_co:02a', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-02', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '入廟身長肥胖',
        gloss: 'In a temple seat: tall and stout.', glossVi: 'Nhập miếu: người cao, đẫy đà.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a physique; the source writes no cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(HOST('thien_co'), SCOPE1('thien_co'), BRIGHT('thien_co', ['M'], '入廟'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'], disputes: ['B4D08'],
        notes: `Grade-keyed (入廟): SCH.BRIGHTNESS stays UNRESOLVED while D-1 is open. Source-bound J2 table: 廟 only at Tí/Ngọ, both solo seats, so SCOPE-1 never interferes there. ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:02b', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-02', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '性急心慈，機謀多變',
        gloss: 'Quick-tempered but kind-hearted, resourceful and changeable in schemes.', glossVi: 'Tính nóng vội mà lòng từ, mưu cơ nhiều biến hóa.',
        valence: 'MIXED', valenceBasis: 'B3_ENCODING (性急 against 心慈; no cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(HOST('thien_co'), SCOPE1('thien_co'), ATT(BRIGHT('thien_co', ['M'], '入廟')))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a', 'D-8 (ATT-CONT)'], disputes: ['B4D08'],
        notes: 'A trailing remark after the grade-keyed 入廟身長肥胖: ATT-CONT carries 入廟 (narrower); INDEPENDENT reads it of every Thiên Cơ Mệnh (decisive on a solo non-temple chart: UNRESOLVED vs APPLIES).',
    },
    {
        id: 'thien_co:03a', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-03', split: 'a', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '與天梁會合善談兵',
        gloss: 'Meeting Thiên Lương: skilled in discussing strategy.', glossVi: 'Hội hợp với Thiên Lương: giỏi bàn việc binh.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (善談兵)', domains: ['CHARACTER'],
        condition: S(and(HOST('thien_co'), meetCond(['thien_luong']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-11', 'DSP-64'],
        notes: '會合 with one named star: host presence MATCH (Thiên Lương shares the palace only at Thìn/Tuất); in tam phương tứ chính only (Tí, Sửu, Dần, Ngọ, Mùi, Thân: engine geometry) UNRESOLVED (DSP-11); at Mão, Tị, Dậu, Hợi Thiên Lương is outside the zone: NO_MATCH. KRB4-M-CO: Cơ–Lương here is a meeting relation, the table (J2:152) records the co-seat; the two are not merged.',
    },
    {
        id: 'thien_co:03b', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-03', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '乙丙丁生人遇之入廟化吉',
        gloss: 'For Ất, Bính and Đinh births who meet it in a temple seat, it transforms auspiciously.', glossVi: 'Người sinh năm Ất, Bính, Đinh gặp sao này nhập miếu thì hóa cát.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (化吉)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_co'), STEM('Ất', 'Bính', 'Đinh'), BRIGHT('thien_co', ['M'], '入廟'), RUN('RU.READING_OPEN', '遇之 (what is met: Thiên Cơ itself, or the 天梁 of the preceding clause)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.READING_OPEN (遇之)'], disputes: ['B4D08'],
        hoaStatement: { star: 'thien_co', stems: { Ất: 'hoa_loc', Bính: 'hoa_quyen', Đinh: 'hoa_khoa' }, expect: 'ALL_PROFILES_AGREE' },
        notes: '化吉 is the verdict, not a condition: no tu_hoa leaf is added. The statement agrees with every registered D-3 complete profile (Thiên Cơ carries Lộc at Ất, Quyền at Bính, Khoa at Đinh in all five; hoaStatement, checked mechanically). 遇之 has no fixed object (RU.READING_OPEN). Source-bound 廟 seats are Tí/Ngọ.',
    },
    {
        id: 'thien_co:03c', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-03', split: 'c', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '得左右昌曲魁鉞太陰湊合，坐於巳酉丑亥卯未宮，權祿不小，文武皆大貴極品',
        gloss: 'Gathering Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt and Thái Âm, seated at Tị, Dậu, Sửu, Hợi, Mão or Mùi: no small authority and emolument; civil or military, greatly noble, of the highest rank.',
        glossVi: 'Được Tả Hữu, Xương Khúc, Khôi Việt, Thái Âm tụ hợp, tọa ở Tị, Dậu, Sửu, Hợi, Mão, Mùi: quyền lộc không nhỏ, văn võ đều đại quý cực phẩm.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (大貴極品)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(HOST('thien_co'), BR('Tị', 'Dậu', 'Sửu', 'Hợi', 'Mão', 'Mùi'), quorum(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thai_am']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-11'],
        inadmissible: ['ATT-CONT carrying 入廟 from 03b: no seat of 巳酉丑亥卯未 is graded 廟 in J2\'s own Thiên Cơ table (J2:148-153), so the carried reading can never MATCH under the source-bound table (A3); the clause opens no continuation marker (更/若還/則), so ATT-CONT does not apply (its own scope).'],
        notes: '湊合 is read as a meeting list (DSP-59 quorum, zone unstated DSP-64), by analogy with 會合. 權祿不小 is the verdict (authority and emolument), not a Tứ Hóa condition. Thái Âm is in the zone only at Tị/Hợi (opposite). Live peer (Rule E): thien_co:04 (加巨門羊陀火鈴忌，巳酉丑亥為下局) on the shared seats.',
    },
    {
        id: 'thien_co:04', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-04', layer: 'PROSE', kind: 'TAIL',
        clause: '加巨門羊陀火鈴忌，巳酉丑亥為下局，孤窮，縱有財官貴顯亦不耐久，只宜經商巧藝之輩耳',
        gloss: 'With Cự Môn, Kình Dương, Đà La, Hỏa Tinh, Linh Tinh or Hóa Kỵ added, at Tị, Dậu, Sửu or Hợi: a low pattern, solitary and poor; even wealth, office and eminence do not last; suited only to trade and crafts.',
        glossVi: 'Thêm Cự Môn, Kình, Đà, Hỏa, Linh, Hóa Kỵ, ở Tị, Dậu, Sửu, Hợi là hạ cục: cô độc nghèo khó; dù có tài quan hiển quý cũng không bền; chỉ hợp buôn bán, nghề khéo.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (下局，孤窮，不耐久)', domains: ['STATUS', 'WEALTH', 'VOCATION'],
        condition: S(and(HOST('thien_co'), ...CO_04().items)), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-12', 'B3-ADJ-v1-016', 'D-3'],
        hoaLeaves: ['hoa_ky (加…忌: host presence of the Hóa Kỵ star; per-profile carriers recorded per witness)'],
        notes: 'A bare 加 list (B3-ADJ-v1-016, host presence; 羊陀/火鈴 read disjunctively, DSP-12). Structural fact: at Dậu Cự Môn always shares the palace, so the trigger always holds there (MATCH at Dậu on every chart); at Tị, Sửu, Hợi Cự Môn never shares it. Hóa Kỵ in the palace is profile-independent for Thiên Cơ (the Canh carriers Thiên Đồng / Thiên Tướng never share its palace), but the D-3 transformed-operand guard keeps the hoa_ky leaf UNRESOLVED. Live peers: thien_co:08 at Dậu (entailment, M3W2A-EX-DOMAIN clause c), thien_co:03c, and the Cự Môn table J2:295 at Dậu.',
    },
    {
        id: 'thien_co:05', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-05', layer: 'PROSE', kind: 'GRADE',
        clause: '女命入廟性剛有權柄，持家助夫益子',
        gloss: 'A woman\'s chart, in a temple seat: firm in temperament, holds authority; manages the household, helps her husband and benefits her children.',
        glossVi: 'Nữ mệnh nhập miếu: tính cương, có quyền bính; quán xuyến gia đình, giúp chồng lợi con.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (助夫益子)', domains: ['CHARACTER', 'MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thien_co'), SCOPE1('thien_co'), BRIGHT('thien_co', ['M'], '入廟'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'], disputes: ['B4D08'],
        notes: '女命 in the prose is a source-stated sex gate. Grade-keyed (D-1); source-bound 廟 seats Tí/Ngọ (solo).',
    },
    {
        id: 'thien_co:06', host: 'thien_co', line: 147, plan: 'M3B1-thien_co-06', layer: 'PROSE', kind: 'TAIL',
        clause: '天梁太陰巨門見羊陀火鈴忌沖合財帛，淫賤偏房娼婢，否則傷夫克子',
        gloss: 'With Thiên Lương, Thái Âm or Cự Môn, and Kình, Đà, Hỏa, Linh or Kỵ seen clashing with or joining the Tài Bạch palace: licentious and lowly, a concubine or courtesan; otherwise harm to husband and children (traditional image).',
        glossVi: 'Thiên Lương, Thái Âm, Cự Môn gặp Kình, Đà, Hỏa, Linh, Kỵ xung hợp cung Tài Bạch: dâm tiện, thiên phòng, xướng tì; nếu không thì thương phu khắc tử (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (淫賤, 傷夫克子)', domains: ['MORALITY', 'STATUS', 'MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(HOST('thien_co'), PC(['RD-10'], { op: 'native_sex', sex: 'female' }, [{ conv: 'RD-10', id: 'NO_SEX_GATE', rewrite: 'SEX_GATE_REMOVE', replace: NEUTRAL }]), ...CO_06().items)), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['DSP-12', 'DSP-64', 'RU.READING_OPEN (見…沖合財帛)'],
        notes: 'OTHER_PALACE-conditioned: the malefics are tied to the Tài Bạch palace (沖合財帛), which no target-menh operator expresses; kept as RU.READING_OPEN. 天梁太陰巨門 are exactly Thiên Cơ\'s three possible co-hosts (Thìn/Tuất, Dần/Thân, Mão/Dậu: engine geometry), read as any one in the palace (DSP-12 practice, chosen). 見 names no zone, so the zone readings are recorded: any one in tam phương tứ chính (DSP-64/ZONE_TAM_PHUONG) and all three there (DSP-59/ALL_MEMBERS, reachable only at Tí/Ngọ). The sentence follows the 女命 sentence and names the husband (傷夫): RD-10 gate (female). 否則 gives the alternative outcome under the same condition; kept in one unit. OD-INTERP-02: kept whole; Rule G.',
    },
    // ---- branch table J2:148-153
    {
        id: 'thien_co:07', host: 'thien_co', line: 148, plan: 'M3B1-thien_co-07', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '子午宮入廟，丁己癸甲庚壬生人財官格',
        gloss: 'Tí/Ngọ, a temple seat: Đinh, Kỷ, Quý, Giáp, Canh, Nhâm births form a wealth-and-office pattern.', glossVi: 'Cung Tý, Ngọ nhập miếu: người sinh năm Đinh, Kỷ, Quý, Giáp, Canh, Nhâm được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_co'), BR('Tí', 'Ngọ'), STEMS_VARIANT(['Đinh', 'Kỷ', 'Quý', 'Giáp', 'Canh'], ['Nhâm']))), ex: 'CO_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'D-8 (M3W2A-WITNESS-VARIANT)'], disputes: ['DSP-29', 'B4D08'],
        variantEvidence: { witness: 'S90 (KRB6-M-CO-SCAN)', path: 'docs/knowledge/research/knowledge-first-batch-6/scan-collation.json', excerpt: 'S90', scanRow: '子午宮入廟丁己癸甲庚生人財官格', j2Only: ['壬'] },
        notes: `${SEAT_LABEL_NOTE} Stem variant: the scan witness S90 (same family, leaf 90) lists 丁己癸甲庚 without 壬. Nhâm charts are UNRESOLVED (M3W2A-WITNESS-VARIANT); J2_TEXT and SCAN_S90 are both recorded. ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:08', host: 'thien_co', line: 149, plan: 'M3B1-thien_co-08', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '旺地',
        clause: '卯酉宮旺地與巨門同度，乙辛戊癸生人財官格',
        gloss: 'Mão/Dậu, a strong seat, with Cự Môn: Ất, Tân, Mậu, Quý births form a wealth-and-office pattern.', glossVi: 'Cung Mão, Dậu vượng địa, đồng độ Cự Môn: người sinh năm Ất, Tân, Mậu, Quý được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_co'), BR('Mão', 'Dậu'), HOST('cu_mon'), STEM('Ất', 'Tân', 'Mậu', 'Quý'))), ex: 'CO_TABLE',
        entailedArms: [{ ref: 'thien_co:04', why: 'at Dậu Cự Môn always shares Thiên Cơ\'s palace, so 加巨門 (J2:147) holds on every Dậu chart of this row' }],
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'B4D08'],
        notes: `${SEAT_LABEL_NOTE} Live peers (Rule E, unruled): (1) thien_co:04 at Dậu (the own-entry 下局 clause always holds there: M3W2A-EX-DOMAIN clause c); (2) the Cự Môn table J2:295 丁戊生人有成敗 for Mậu (same pair, same seats; DSP-22 pattern not listed in DSP-22; wave 1b recorded the same pair from the Cự Môn side). Ất/Tân agree with J2:295 (財官格 both); Quý only here. Seat-label difference: W1C (Ming, AI read) prints 酉 廟 (HWF-11). ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:09', host: 'thien_co', line: 150, plan: 'M3B1-thien_co-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '得地',
        clause: '寅申宮得地與太陰同度，丁己癸甲庚壬生人財官格',
        gloss: 'Dần/Thân, a fitting seat, with Thái Âm: Đinh, Kỷ, Quý, Giáp, Canh, Nhâm births form a wealth-and-office pattern.', glossVi: 'Cung Dần, Thân đắc địa, đồng độ Thái Âm: người sinh năm Đinh, Kỷ, Quý, Giáp, Canh, Nhâm được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_co'), BR('Dần', 'Thân'), HOST('thai_am'), STEMS_VARIANT(['Đinh', 'Kỷ', 'Quý', 'Giáp', 'Canh'], ['Nhâm']))), ex: 'CO_TABLE',
        entailedArms: [{ ref: 'thien_co:17', why: 'Thái Âm always shares the palace at Dần/Thân, so the 女命 counter-verse J2:159 (天機星與太陰同) holds on every female chart of this row' }],
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'D-8 (M3W2A-WITNESS-VARIANT)'], disputes: ['DSP-29', 'B4D08'],
        variantEvidence: { witness: 'S90 (KRB6-M-CO-SCAN)', path: 'docs/knowledge/research/knowledge-first-batch-6/scan-collation.json', excerpt: 'S90', scanRow: '寅申宮得地太陰同丁己甲庚癸生人財官格', j2Only: ['壬'] },
        notes: `${SEAT_LABEL_NOTE} Stem variant as thien_co:07 (S90 has no 壬). On female charts the J2:159 verse always holds (entailment): LIVE_PEER, so a female chart that matches is CONTESTED, not EXCLUDED. Shown with the Thái Âm rows J2:255 (Dần: 丁戊) and J2:257 (Thân: 丁庚甲). ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:10', host: 'thien_co', line: 151, plan: 'M3B1-thien_co-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '和平',
        clause: '巳亥宮和平，丙壬戊生人合局不耐久',
        gloss: 'Tị/Hợi, a level seat: Bính, Nhâm, Mậu births fit the pattern but it does not last.', glossVi: 'Cung Tị, Hợi hòa bình: người sinh năm Bính, Nhâm, Mậu hợp cục nhưng không bền.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (合局 / 不耐久)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_co'), BR('Tị', 'Hợi'), STEM('Bính', 'Nhâm', 'Mậu'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'B4D08'],
        notes: `${SEAT_LABEL_NOTE} A MIXED row takes no EX-4 exclusion. Internal grade variant (CR-02): J2:59 lists 天機在巳 as 閑宮 while this row prints 和平; the row's seat is the row itself, so the variant only matters under GRADE_AS_CONDITION. ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:11', host: 'thien_co', line: 152, plan: 'M3B1-thien_co-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '利益',
        clause: '辰戌宮利益與天梁同度，壬庚丁生人為福',
        gloss: 'Thìn/Tuất, a beneficial seat, with Thiên Lương: Nhâm, Canh, Đinh births are blessed.', glossVi: 'Cung Thìn, Tuất lợi ích, đồng độ Thiên Lương: người sinh năm Nhâm, Canh, Đinh được phúc.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (為福)', domains: ['FORTUNE'],
        condition: S(and(HOST('thien_co'), BR('Thìn', 'Tuất'), HOST('thien_luong'), STEM('Nhâm', 'Canh', 'Đinh'))), ex: 'CO_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'B4D08'],
        notes: `${SEAT_LABEL_NOTE} 利益 is its own grade (OD-D1-D6 R14/R15), never folded into 利 or 得地. Same charts as the Thiên Lương row J2:336 (thien_luong:10: 丁己壬庚 財官格; Kỷ only there) and the verse J2:343 (thien_luong:17a/17b). Live peer: thien_luong:17b (破軍卯酉不為良, FORTUNE, male) on the same charts.`,
    },
    {
        id: 'thien_co:12', host: 'thien_co', line: 153, plan: 'M3B1-thien_co-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地',
        clause: '丑未宮陷地，丙戊丁壬生人財官格',
        gloss: 'Sửu/Mùi, a fallen seat: Bính, Mậu, Đinh, Nhâm births form a wealth-and-office pattern.', glossVi: 'Cung Sửu, Mùi hãm địa: người sinh năm Bính, Mậu, Đinh, Nhâm được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_co'), BR('Sửu', 'Mùi'), STEM('Bính', 'Mậu', 'Đinh', 'Nhâm'))), ex: 'CO_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'B4D08'],
        notes: `${SEAT_LABEL_NOTE} The row grades the seat 陷 and still gives 財官格 for these stems (KRB4-M-CO: 陷 does not erase every branch). ${B4D08_NOTE}`,
    },
    {
        id: 'thien_co:13', host: 'thien_co', line: 153, plan: 'M3B1-thien_co-13', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '陷地', seatText: '丑未宮陷地',
        clause: '乙壬生人祿合格',
        gloss: 'Sửu/Mùi: Ất and Nhâm births form the "emolument-joined" pattern.', glossVi: 'Cung Sửu, Mùi: người sinh năm Ất, Nhâm được cách Lộc hợp.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (named 格)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('thien_co'), ROWSEAT('Sửu', 'Mùi'), STEM('Ất', 'Nhâm'))), ex: 'CO_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'B4D08'],
        notes: `${SEAT_LABEL_NOTE} 祿合格 is the verdict (a named pattern); its formation is not defined in the line and is not encoded as a condition. Nhâm appears in both J2:153 sentences (thien_co:12 and :13), both favourable. The second verdict names no seat: it is read on the row's seat (M3W1B-ROW-SEAT; UNATTACHED recorded, review L4).`,
    },
    // ---- 男命 verses J2:155-156 (heading J2:154)
    {
        id: 'thien_co:14a', host: 'thien_co', line: 155, plan: 'M3B1-thien_co-14', split: 'a', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '機月天梁合太陽，常人富足置田莊',
        gloss: 'Thiên Cơ, the Moon and Thiên Lương joining the Sun: a commoner is well-off and acquires fields and estates.', glossVi: 'Cơ, Nguyệt, Thiên Lương hợp Thái Dương: người thường giàu đủ, tậu ruộng vườn.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富足置田莊)', domains: ['WEALTH', 'PROPERTY'],
        condition: S(and(SEX('male'), HOST('thien_co'), quorum(['thai_am', 'thien_luong', 'thai_duong'], false, { unreachable: { ALL_MEMBERS: 'Thái Dương never enters Thiên Cơ\'s tam phương tứ chính (engine geometry, all 12 seats)' } }))), ex: 'CO_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-11'],
        notes: '合 is read as a meeting list (DSP-59; the verb is not in the DSP-59 list, analogy with 會合). Structural facts: Thái Dương is never in the zone, so the quorum is met only by Thái Âm with Thiên Lương (Tí, Dần, Thìn, Ngọ, Thân, Tuất); 常人 scopes the statement (status of the native), not a condition. Counter-verse J2:156 is its EX-1 arm (WEALTH overlaps).',
    },
    {
        id: 'thien_co:14b', host: 'thien_co', line: 155, plan: 'M3B1-thien_co-14', split: 'b', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '官員得遇科權祿，職位高遷面帝王',
        gloss: 'An official who also meets Khoa, Quyền and Lộc rises high in office and faces the emperor.', glossVi: 'Quan chức gặp thêm Khoa, Quyền, Lộc thì chức vị thăng cao, diện kiến đế vương.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (職位高遷)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(SEX('male'), HOST('thien_co'), ATT(quorum(['thai_am', 'thien_luong', 'thai_duong'], false, { unreachable: { ALL_MEMBERS: 'Thái Dương never enters Thiên Cơ\'s tam phương tứ chính' } })), quorum(['hoa_khoa', 'hoa_quyen', 'hoa_loc']))), ex: 'CO_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-3', 'D-8 (ATT-CONT)', 'DSP-59', 'DSP-65'],
        notComputableExtra: ['DSP-65/DISJUNCTIVE (權祿 with the 祿 carrier as Hóa Lộc or Lộc Tồn: NOT_COMPUTABLE_YET on this tree)'],
        hoaLeaves: ['hoa_khoa, hoa_quyen, hoa_loc in the zone: carriers differ between D-3 profiles at Canh (Khoa), Tân (Quyền), Nhâm (Khoa); per-profile results recorded per witness'],
        notes: 'The second couplet of the verse continues the first (ATT-CONT: the carried 機月天梁合太陽 quorum; INDEPENDENT recorded). 官員 scopes the statement. Tứ Hóa operands are Tứ Hóa star ids under the D-3 transformed-operand guard (UNRESOLVED); the per-profile result of the 科權祿 quorum is recorded on each witness (never mixing slots across profiles).',
    },
    {
        id: 'thien_co:15', host: 'thien_co', line: 156, plan: 'M3B1-thien_co-15', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天機化忌落閑宮，縱有財官亦不榮，退盡家財兼壽夭，飄蓬僧道住山中',
        gloss: 'Thiên Cơ transformed Kỵ and fallen in an idle seat: even with wealth and office no glory; family wealth spent, life cut short; adrift, a monk or Taoist dwelling in the mountains (traditional image).',
        glossVi: 'Thiên Cơ hóa Kỵ lạc nhàn cung: dù có tài quan cũng không vinh; tán hết gia tài, lại yểu thọ; phiêu bồng làm tăng đạo ở núi (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不榮, 退盡家財, 壽夭)', domains: ['STATUS', 'WEALTH', 'LONGEVITY', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('thien_co'), ...CO_15().items)), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-3', 'Q-BR-01 part A (閑)'],
        hoaStatement: { star: 'thien_co', stems: { Mậu: 'hoa_ky' }, expect: 'ALL_PROFILES_AGREE' },
        notes: '天機化忌 is the tu_hoa leaf (target menh, star thien_co, hoa_ky): every registered table and every D-3 complete profile give it for Mậu births only, so it is determinate (TU_HOA_ALL_TABLES_AGREE). 落閑宮 is UNRESOLVED (閑 meaning open, Q-BR-01 A); the J2:59 seat list (天機在巳) is the recorded IDLE_SEAT_J2_59 alternative. Two conditions (化忌 and 閑宮) are both required (KRB4-M-CO: 條件 kép). 僧道 scopes the image. Rule G.',
    },
    // ---- 女命 verses J2:158-159 (heading J2:157)
    {
        id: 'thien_co:16a', host: 'thien_co', line: 158, plan: 'M3B1-thien_co-16', split: 'a', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '天機女命吉星扶，作事操持過丈夫',
        gloss: 'A woman\'s chart with Thiên Cơ supported by auspicious stars: in managing affairs she surpasses a man.', glossVi: 'Nữ mệnh Thiên Cơ được cát tinh phù trợ: làm việc, quán xuyến hơn cả đàn ông.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (過丈夫)', domains: ['CHARACTER'],
        condition: S(and(SEX('female'), HOST('thien_co'), RUN('RU.UNDEFINED_SET', '吉星扶 (which auspicious stars, and in which zone)'))), ex: 'CO_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (吉星)'],
        notes: '吉星 is undefined (RU.UNDEFINED_SET), never filled from a roster. Counter-verse J2:159 is not its EX-1 arm (CHARACTER does not overlap MORALITY/STATUS/WEALTH).',
    },
    {
        id: 'thien_co:16b', host: 'thien_co', line: 158, plan: 'M3B1-thien_co-16', split: 'b', layer: 'VERSE_FEMALE', kind: 'VERSE',
        clause: '權祿宮中逢守照，榮膺誥命貴無倫',
        gloss: 'Meeting Quyền and Lộc guarding or shining on the palace: honoured with an imperial title, noble beyond compare.', glossVi: 'Quyền Lộc trong cung gặp thủ chiếu: vinh nhận cáo mệnh, quý không ai bằng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (貴無倫)', domains: ['STATUS'],
        condition: S(and(SEX('female'), HOST('thien_co'), ATT(RUN('RU.UNDEFINED_SET', '吉星扶 (carried from the first hemistich)')), RUN('RU.READING_OPEN', '守照 (in the palace, or shining from which seats)'), PC(['DSP-65'], and(zoneLeaf(['hoa_quyen']), S(or(zoneLeaf(['hoa_loc']), S(tp(['loc_ton'])))))))), ex: 'CO_FEMALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-3', 'D-8 (ATT-CONT)', 'DSP-65', 'RU.READING_OPEN (守照)'],
        notComputableExtra: ['DSP-65/DISJUNCTIVE (either reading of the 祿 carrier: NOT_COMPUTABLE_YET on this tree)'],
        hoaLeaves: ['hoa_quyen, hoa_loc in the zone: carriers differ between D-3 profiles at Tân (Quyền); per-profile results recorded per witness'],
        notes: 'Second hemistich: ATT-CONT carries 吉星扶. 權祿 follows the DSP-65 lead ruling (a Quyền carrier and a 祿 star: Hóa Lộc or Lộc Tồn). 守照 has no ruled zone (ZHAO-ZONE is defined for J2:604 only): RU.READING_OPEN; the zone leaves use tam phương tứ chính as the outer bound. Counter-verse J2:159 is its EX-1 arm (STATUS overlaps).',
    },
    {
        id: 'thien_co:17', host: 'thien_co', line: 159, plan: 'M3B1-thien_co-17', layer: 'VERSE_FEMALE', kind: 'CO_HOST_VARIANT',
        clause: '天機星與太陰同，女命逢之淫巧容，衣祿豐饒終不美，為娼為妾主淫風',
        gloss: 'Thiên Cơ together with Thái Âm in a woman\'s chart: licentious and artful in looks; ample clothing and emolument, yet not good in the end; a courtesan or concubine, given to licentiousness (traditional image).',
        glossVi: 'Thiên Cơ cùng Thái Âm, nữ mệnh gặp thì dâm, khéo dung nhan; y lộc dồi dào nhưng rốt cuộc không đẹp; làm xướng làm thiếp, chủ dâm phong (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (終不美, 主淫風)', domains: ['MORALITY', 'STATUS', 'WEALTH'],
        condition: S(and(SEX('female'), HOST('thien_co'), HOST('thai_am'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: 'Not READY (review H1): its result depends on M3W2A-EX-DOMAIN clause (c) through the LIVE_PEER with thien_co:09 (CONTESTED on female charts with a J2:150 stem; under ENTAILED_AS_ARM the peer is dropped and this unit APPLIES); the builder derives the D-8 blocker from the relation. 同 is the shared palace (Dần/Thân, the only seats where Thái Âm co-hosts). 衣祿豐饒 is a favourable phrase inside an adverse verdict (終不美): kept whole, domains include WEALTH. Same wording family as the Thiên Đồng verse J2:214 (天同若與太陰同，女命逢之淫巧容…), which SPECS uses as an exclusion of Thiên Đồng rows (DSP-41); here it is a live peer of thien_co:09 on female charts (M3W2A-EX-DOMAIN clause c). OD-INTERP-02: kept whole; Rule G.',
    },
    // ===================================================== Thiên Lương (天梁), J2:332-343
    {
        id: 'thien_luong:02', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-02', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '厚重清秀，聰明耿直，心無私曲好濟施，有壽',
        gloss: 'Dignified and refined, intelligent and upright, without selfish crookedness, fond of giving; long-lived (traditional image).', glossVi: 'Đôn hậu, thanh tú, thông minh, cương trực, lòng không tư khúc, thích bố thí; có thọ (hình ảnh truyền thống).',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (有壽; virtues)', domains: ['CHARACTER', 'LONGEVITY'],
        condition: S(and(HOST('thien_luong'), SCOPE1('thien_luong'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only generic description (SCOPE-1). 有壽 is a classical longevity image (Rule G), never a prediction.',
    },
    {
        id: 'thien_luong:03', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-03', layer: 'PROSE', kind: 'CO_HOST_VARIANT',
        clause: '與天機同行居翰苑，善談兵',
        gloss: 'Travelling with Thiên Cơ: a place in the academy, skilled in discussing strategy.', glossVi: 'Cùng Thiên Cơ đồng hành thì ở Hàn uyển, giỏi bàn việc binh.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (居翰苑, 善談兵)', domains: ['STATUS', 'CHARACTER'],
        condition: S(and(HOST('thien_luong'), S(or(HOST('thien_co'), S(and(S(tp(['thien_co'])), RUN('RU.READING_OPEN', '同行 beyond the shared palace (which zone)'))))))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (同行 zone)'],
        notes: '同行 certainly includes the shared palace (Thìn/Tuất, where Thiên Cơ always co-hosts): MATCH there. Whether it also covers Thiên Cơ elsewhere in tam phương tứ chính (Tí, Sửu, Dần, Ngọ, Mùi, Thân) is open (wave 1b read 同行 as RU.READING_OPEN). Shown with the reciprocal Thiên Cơ clause J2:147 與天梁會合善談兵 (thien_co:03a; same verdict 善談兵, SAME_FAMILY).',
    },
    {
        id: 'thien_luong:04', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-04', layer: 'PROSE', kind: 'MINOR_VARIANT',
        clause: '左右昌曲嘉會，則出將入相',
        gloss: 'With Tả Phù, Hữu Bật, Văn Xương and Văn Khúc gathering: a general abroad and a minister at court.', glossVi: 'Tả Hữu Xương Khúc gia hội thì xuất tướng nhập tướng.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (出將入相)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(HOST('thien_luong'), quorum(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-11'],
        notes: '嘉會 is in the DSP-59 list (quorum; zone unstated, DSP-64). The sentence is separate from 與天機同行 (。), so it carries no Thiên Cơ condition.',
    },
    {
        id: 'thien_luong:05a', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-05', split: 'a', layer: 'PROSE', kind: 'GRADE',
        clause: '要入廟方富貴',
        gloss: 'Only in a temple seat is there wealth and nobility.', glossVi: 'Phải nhập miếu mới phú quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('thien_luong'), SCOPE1('thien_luong'), BRIGHT('thien_luong', ['M'], '入廟'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'], disputes: ['B4D03'],
        notes: '要…方 is restrictive ("only if"); the unit encodes the positive half. Source-bound J2 廟 seats: Tí, Sửu, Dần, Mão, Thìn, Ngọ, Mùi, Tuất; Thân is contested (陷 J2:338 / 入廟 J2:341, B4D03): UNRESOLVED; Dậu (得地;閑) NO_MATCH; Tị/Hợi ungraded: UNRESOLVED.',
    },
    {
        id: 'thien_luong:05b', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-05', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '陷地遇火羊破局，則下賤孤寡夭折',
        gloss: 'In a fallen seat meeting Hỏa Tinh or Kình Dương the pattern breaks: lowly, solitary or widowed, cut short (traditional image).', glossVi: 'Hãm địa gặp Hỏa, Kình thì phá cục: hạ tiện, cô quả, yểu chiết (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (破局, 下賤孤寡夭折)', domains: ['STATUS', 'KIN', 'LONGEVITY'],
        condition: S(and(HOST('thien_luong'), BRIGHT('thien_luong', ['H'], '陷地'), meetCond(['hoa_tinh', 'kinh_duong']))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'DSP-11', 'DSP-64'], disputes: ['B4D03'],
        notes: 'Source-bound J2: the only seat graded 陷 is Thân, and it is contested (B4D03); Dậu carries 閑 (a 陷 leaf is pending there, Q-BR-01 A); Tị/Hợi are ungraded. So under the J2 table this unit is never APPLIES on any chart: at best UNRESOLVED (recorded, not a defect). 遇 with two named stars read disjunctively (any); host presence MATCH, zone-only UNRESOLVED (DSP-11/DSP-64). Rule G.',
    },
    {
        id: 'thien_luong:06a', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-06', split: 'a', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '逢天機耗殺清閑，僧道受製誥',
        gloss: 'Meeting Thiên Cơ, with the "wasting" and killing stars, a quiet leisure; a monk or Taoist receives an imperial title.', glossVi: 'Gặp Thiên Cơ cùng Hao, Sát thì thanh nhàn; tăng đạo được nhận chế cáo.',
        valence: 'MIXED', valenceBasis: 'SOURCE_WORDING (清閑, 受製誥)', domains: ['VOCATION', 'STATUS'],
        condition: S(and(HOST('thien_luong'), meetCond(['thien_co']), RUN('RU.UNDEFINED_SET', '耗殺 (which 耗 and which 殺 stars)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.UNDEFINED_SET (耗殺)', 'DSP-11', 'DSP-64'],
        notes: '清閑 here is a verdict (a quiet life), not the 閑 seat grade. 耗殺 is undefined (Đại/Tiểu Hao, Phá Quân as 耗, and the sát set are all candidates; never filled from a roster). 僧道 scopes the statement (wave 1a handling).',
    },
    {
        id: 'thien_luong:06b', host: 'thien_luong', line: 332, plan: 'M3B1-thien_luong-06', split: 'b', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '六壬生人，亥卯未宮安命者，富貴雙全',
        gloss: 'Nhâm births with Mệnh at Hợi, Mão or Mùi: both wealth and nobility.', glossVi: 'Người sinh năm Nhâm, an Mệnh tại Hợi, Mão, Mùi: phú quý song toàn.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴雙全)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(HOST('thien_luong'), BR('Hợi', 'Mão', 'Mùi'), STEM('Nhâm'))), exclusion: null,
        encodeStatus: 'READY', blockers: [],
        notes: 'A self-contained stem-and-seat formula (no 更/若還/則, not a remark): not continued from 僧道受製誥 (ATT-CONT\'s own scope does not reach it). Thiên Lương co-hosts Thái Dương at Mão; solo at Hợi and Mùi. Shown with the table row J2:335 (Mão, Nhâm 財官格) and with the Thái Âm prose J2:254 (最喜六壬戊生人，在亥卯未宮立命合局: same formula in another entry, SAME_FAMILY).',
    },
    {
        id: 'thien_luong:07a', host: 'thien_luong', line: 333, plan: 'M3B1-thien_luong-07', split: 'a', layer: 'PROSE', kind: 'PROSE_CLAUSE',
        clause: '女命有男子之誌',
        gloss: 'A woman\'s chart: she has a man\'s ambition.', glossVi: 'Nữ mệnh có chí khí như nam nhi.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING (a character trait; no cát/hung word)', domains: ['CHARACTER'],
        condition: S(and(SEX('female'), HOST('thien_luong'), SCOPE1('thien_luong'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: '男子之誌 describes the native; it is not a sex gate (plan flag SEX_TEXT_MALE is not a condition).',
    },
    {
        id: 'thien_luong:07b', host: 'thien_luong', line: 333, plan: 'M3B1-thien_luong-07', split: 'b', layer: 'PROSE', kind: 'GRADE',
        clause: '入廟富貴',
        gloss: 'In a temple seat: wealthy and noble.', glossVi: 'Nhập miếu thì phú quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴)', domains: ['WEALTH', 'STATUS'],
        condition: S(and(SEX('female'), HOST('thien_luong'), SCOPE1('thien_luong'), BRIGHT('thien_luong', ['M'], '入廟'))), exclusion: null,
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1', 'D-8a'], disputes: ['B4D03'],
        notes: 'Grade-keyed (D-1); source-bound seats as thien_luong:05a.',
    },
    {
        id: 'thien_luong:07c', host: 'thien_luong', line: 333, plan: 'M3B1-thien_luong-07', split: 'c', layer: 'PROSE', kind: 'GRADE',
        clause: '陷地加殺傷夫克子又淫賤',
        gloss: 'In a fallen seat with malefics added: harm to husband and children, and licentious and lowly (traditional image).', glossVi: 'Hãm địa thêm sát tinh: thương phu khắc tử, lại dâm tiện (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (傷夫克子, 淫賤)', domains: ['MARRIAGE', 'CHILDREN', 'MORALITY', 'STATUS'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thien_luong'), ...TL_07C().items)), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['D-1', 'RU.UNDEFINED_SET (殺)'], disputes: ['B4D03'],
        notes: '加殺: 殺 is undefined (RU.UNDEFINED_SET). The 陷 leaf has the same source-bound seats as thien_luong:05b (never APPLIES under J2). OD-INTERP-02: kept whole; Rule G.',
    },
    // ---- branch table J2:334-338
    {
        id: 'thien_luong:08', host: 'thien_luong', line: 334, plan: 'M3B1-thien_luong-08', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '子午宮入廟，丁己癸生人福厚財格',
        gloss: 'Tí/Ngọ, a temple seat: Đinh, Kỷ, Quý births have ample fortune and a wealth pattern.', glossVi: 'Cung Tý, Ngọ nhập miếu: người sinh năm Đinh, Kỷ, Quý phúc dày, được cách tài.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (福厚財格)', domains: ['FORTUNE', 'WEALTH'],
        condition: S(and(HOST('thien_luong'), BR('Tí', 'Ngọ'), STEM('Đinh', 'Kỷ', 'Quý'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29'],
        notes: SEAT_LABEL_NOTE,
    },
    {
        id: 'thien_luong:09', host: 'thien_luong', line: 335, plan: 'M3B1-thien_luong-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '卯入廟／酉得地',
        clause: '卯宮入廟酉宮得地，與太陽同度，乙壬辛生人財官格',
        gloss: 'Mão a temple seat, Dậu a fitting seat, with Thái Dương: Ất, Nhâm, Tân births form a wealth-and-office pattern.', glossVi: 'Cung Mão nhập miếu, Dậu đắc địa, đồng độ Thái Dương: người sinh năm Ất, Nhâm, Tân được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_luong'), BR('Mão', 'Dậu'), HOST('thai_duong'), STEM('Ất', 'Nhâm', 'Tân'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29', 'DSP-40'],
        notes: `${SEAT_LABEL_NOTE} DSP-40: two grades, both favourable, and the verdict follows both, so both seats are kept (wave 1b thien_tuong:10 precedent; DSP-40's intersection concerns seats of opposite polarity). Dậu also carries 閑 (J2:59 天梁在巳酉為閑宮), which matters only under GRADE_AS_CONDITION. Tân: the T1 profile gives Thiên Lương Hóa Quyền at Tân (others: Thái Dương); no Hóa condition here, so no result changes. Shown with the Thái Dương row J2:166 (卯宮廟酉宮和平，乙辛生人財官格: Ất/Tân agree; Nhâm only here).`,
    },
    {
        id: 'thien_luong:10', host: 'thien_luong', line: 336, plan: 'M3B1-thien_luong-10', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '辰戌宮入廟，與天機同度，丁己壬庚生人財官格',
        gloss: 'Thìn/Tuất, a temple seat, with Thiên Cơ: Đinh, Kỷ, Nhâm, Canh births form a wealth-and-office pattern.', glossVi: 'Cung Thìn, Tuất nhập miếu, đồng độ Thiên Cơ: người sinh năm Đinh, Kỷ, Nhâm, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_luong'), BR('Thìn', 'Tuất'), HOST('thien_co'), STEM('Đinh', 'Kỷ', 'Nhâm', 'Canh'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29'],
        notes: `${SEAT_LABEL_NOTE} Same charts as the Thiên Cơ row J2:152 (thien_co:11, 壬庚丁 為福: agree; Kỷ only here; DSP-22 pattern not listed in DSP-22). Seat labels differ between the two entries (天梁 入廟, 天機 利益), each its own star's grade.`,
    },
    {
        id: 'thien_luong:11', host: 'thien_luong', line: 337, plan: 'M3B1-thien_luong-11', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟',
        clause: '丑未宮入廟，壬乙生人財官格',
        gloss: 'Sửu/Mùi, a temple seat: Nhâm and Ất births form a wealth-and-office pattern.', glossVi: 'Cung Sửu, Mùi nhập miếu: người sinh năm Nhâm, Ất được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_luong'), BR('Sửu', 'Mùi'), STEM('Nhâm', 'Ất'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29'],
        notes: `${SEAT_LABEL_NOTE} Mùi Nhâm also matches thien_luong:06b (亥卯未, Nhâm 富貴雙全): shown together.`,
    },
    {
        id: 'thien_luong:12', host: 'thien_luong', line: 337, plan: 'M3B1-thien_luong-12', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '入廟', seatText: '丑未宮入廟',
        clause: '六戊生人大貴',
        gloss: 'Sửu/Mùi: Mậu births are greatly noble.', glossVi: 'Cung Sửu, Mùi: người sinh năm Mậu đại quý.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (大貴)', domains: ['STATUS'],
        condition: S(and(HOST('thien_luong'), ROWSEAT('Sửu', 'Mùi'), STEM('Mậu'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)'], disputes: ['DSP-29'],
        notes: `${SEAT_LABEL_NOTE} The second verdict of J2:337 names no seat: it is read on the row's seat (M3W1B-ROW-SEAT; UNATTACHED recorded, review L4).`,
    },
    {
        id: 'thien_luong:13', host: 'thien_luong', line: 338, plan: 'M3B1-thien_luong-13', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatLabel: '寅入廟／申陷地',
        clause: '寅宮入廟申宮陷地，與天同同度，丁己甲庚生人財官格',
        gloss: 'Dần a temple seat, Thân a fallen seat, with Thiên Đồng: Đinh, Kỷ, Giáp, Canh births form a wealth-and-office pattern.', glossVi: 'Cung Dần nhập miếu, Thân hãm địa, đồng độ Thiên Đồng: người sinh năm Đinh, Kỷ, Giáp, Canh được cách tài quan.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_luong'), TWO_SEAT('Dần', 'Thân'), HOST('thien_dong'), STEM('Đinh', 'Kỷ', 'Giáp', 'Canh'))), ex: 'TL_TABLE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-1 (seat label)', 'D-8 (M3W2A-TWO-SEAT)'], disputes: ['DSP-29', 'DSP-40', 'B4D03'],
        existingEncoding: { candidateId: 'CSI-v2-thien_dong-menh-24', relation: 'SAME_LOCATOR', primary: 'J2:338', entryStar: 'thien_dong', specsExclusionAlternative: true,
            note: 'J2:338 is the primary locator of CSI-v2-thien_dong-menh-24 (starId thien_dong, sourceEntry thien_luong; same_palace(thien_dong, thien_luong) at Dần, stems 丁己甲庚). The SPECS candidate takes the DSP-40 INTERSECTION (Dần only); this unit keeps Thân UNRESOLVED (M3W2A-TWO-SEAT) with INTERSECTION and BOTH_SEATS recorded. Exclusion forms differ: the SPECS candidate uses the Thiên Đồng entry counter-verses (J2:211, 男命 header J2:208); this unit uses the Thiên Lương entry (EX-4, M3W2A-EX-DOMAIN). Both kept: the SPECS exclusion is the EX-4/WHICH_ENTRY_THIEN_DONG alternative. Migrate (H-P1-3) and add this cell\'s anchor; do not encode twice; which entry governs the pair is D-8.' },
        notes: `${SEAT_LABEL_NOTE} The disputed seat: J2:338 grades Thân 陷 while J2:341 lists 申 among 入廟 seats (B4D03 SOURCE_VARIANT, unresolved in every record). DSP-40 (OPEN) asks whether the stem verdict covers Thân at all. Chosen fail-closed form: Dần MATCH, Thân UNRESOLVED. Shown with the Thiên Đồng row J2:204 (寅宮利申宮旺，與天梁同度，乙甲丁生人福厚: Giáp/Đinh agree; Ất only there; Kỷ/Canh only here; DSP-22 pattern not listed).`,
    },
    // ---- 男命 verses J2:340-343 (heading J2:339)
    {
        id: 'thien_luong:14a', host: 'thien_luong', line: 340, plan: 'M3B1-thien_luong-14', split: 'a', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天梁之曜數中強，形神穩重性溫良',
        gloss: 'Thiên Lương is a strong star among the numbers: steady in form and spirit, gentle and good-natured.', glossVi: 'Thiên Lương là sao mạnh trong số: hình thần vững vàng, tính ôn lương.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (數中強, 溫良)', domains: ['CHARACTER'],
        condition: S(and(SEX('male'), HOST('thien_luong'), SCOPE1('thien_luong'))), ex: 'TL_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['D-8a'],
        notes: 'Host-only generic verse (SCOPE-1). 數中強 is said of the star; the verdict is the native\'s character. No counter-verse of the block shares CHARACTER, so no EX-1 arm.',
    },
    {
        id: 'thien_luong:14b', host: 'thien_luong', line: 340, plan: 'M3B1-thien_luong-14', split: 'b', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '左右昌曲來會合，管教富貴列朝綱',
        gloss: 'With Tả Phù, Hữu Bật, Văn Xương and Văn Khúc coming to meet: surely wealthy, noble and ranked at court.', glossVi: 'Tả Hữu Xương Khúc đến hội hợp: ắt phú quý, đứng hàng triều cương.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (富貴列朝綱)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(SEX('male'), HOST('thien_luong'), quorum(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc']))), ex: 'TL_MALE',
        encodeStatus: 'READY_PENDING_DECISION', blockers: ['DSP-59', 'DSP-64', 'DSP-11'],
        notes: '來會合 is a DSP-59 meeting verb (quorum; zone unstated, DSP-64). The first couplet carries no condition beyond the host, so nothing is carried (ATT-CONT not applied). Counter-verse J2:342 is its EX-1 arm (WEALTH overlaps).',
    },
    {
        id: 'thien_luong:15', host: 'thien_luong', line: 341, plan: 'M3B1-thien_luong-15', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天梁星宿壽星逢，機日文昌左右同，子午寅申為入廟，官資清顯至三公',
        gloss: 'Meeting Thiên Lương, the longevity star, together with Thiên Cơ, the Sun, Văn Xương, Tả Phù and Hữu Bật; Tí, Ngọ, Dần and Thân are its temple seats: an office pure and eminent, up to the three highest ministers.',
        glossVi: 'Gặp Thiên Lương là sao thọ, cùng Cơ, Nhật, Văn Xương, Tả Hữu; Tý, Ngọ, Dần, Thân là nhập miếu: quan tư thanh hiển đến tam công.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (官資清顯至三公)', domains: ['STATUS', 'OFFICE'],
        condition: S(and(SEX('male'), HOST('thien_luong'), RUN('RU.READING_OPEN', '機日文昌左右同 (同: shared palace, zone, or quorum of the list)'), READ341())), ex: 'TL_MALE',
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (機日文昌左右同)', 'D-8 (M3W2A-341-READING)', 'B4D03 / HWF-10'], disputes: ['B4D03'],
        inadmissible: ['機日 同 as one shared palace: Thiên Lương co-hosts Thiên Cơ only at Thìn/Tuất and Thái Dương only at Mão/Dậu, so both can never share its palace (A3).'],
        notes: 'The B4D03 verse: 子午寅申為入廟 puts 申 among 入廟 seats against J2:338 申陷地. Whether it is a grade statement or the seats of the 機日 configuration is HWF-10; both are recorded (M3W2A-341-READING: SEAT_LIST, GRADE_TEMPLE), the chosen form is UNRESOLVED. Structural fact: Thiên Cơ and Thái Dương are both in Thiên Lương\'s tam phương tứ chính only at Tí/Ngọ; at Dần/Thân Thái Dương is outside it. Counter-verse J2:342 is not its EX-1 arm (KIN/HEALTH/WEALTH/VOCATION do not overlap STATUS/OFFICE).',
    },
    {
        id: 'thien_luong:16', host: 'thien_luong', line: 342, plan: 'M3B1-thien_luong-16', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '天梁遇火落閑宮，陀殺重逢更是兇，孤刑帶疾破家財，空門技藝可營工',
        gloss: 'Thiên Lương meeting Hỏa Tinh, fallen in an idle seat, and Đà La and killing stars meeting again, still worse: solitary, punished, ailing, family wealth broken; may work in religious life or crafts (traditional image).',
        glossVi: 'Thiên Lương gặp Hỏa lạc nhàn cung, Đà và sát tinh trùng phùng càng hung: cô hình, mang tật, phá gia tài; có thể làm việc ở cửa thiền hay nghề kỹ nghệ (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (更是兇, 孤刑帶疾破家財)', domains: ['KIN', 'HEALTH', 'WEALTH', 'VOCATION'],
        condition: S(and(SEX('male'), HOST('thien_luong'), ...TL_16().items)), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['Q-BR-01 part A (閑)', 'DSP-11', 'DSP-64'],
        notes: '遇火 (single star, DSP-64/DSP-11) and 落閑宮 (UNRESOLVED; J2:59 天梁在巳酉為閑宮 is the recorded IDLE_SEAT_J2_59 alternative). 陀殺重逢更是兇 intensifies; it states no separate outcome and adds no condition. 空門技藝可營工 is a vocational remark on the same condition; one unit (the conditions do not differ). Rule G.',
    },
    {
        id: 'thien_luong:17a', host: 'thien_luong', line: 343, plan: 'M3B1-thien_luong-17', split: 'a', layer: 'VERSE_MALE', kind: 'CO_HOST_VARIANT',
        clause: '辰戌機梁非小補',
        gloss: 'Thiên Cơ with Thiên Lương at Thìn or Tuất: no small benefit.', glossVi: 'Cơ Lương ở Thìn, Tuất: lợi ích không nhỏ.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_WORDING (非小補)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thien_luong'), BR('Thìn', 'Tuất'), HOST('thien_co'))), ex: 'TL_MALE',
        entailedArms: [{ ref: 'thien_luong:17b', why: 'Phá Quân sits at Mão/Dậu exactly when Thiên Lương is at Tuất/Thìn (engine geometry), so the next hemistich holds on every chart of this one' }],
        encodeStatus: 'READY_PENDING_DECISION', blockers: [],
        notes: 'Live peer: thien_luong:17b in the same verse line (破軍卯酉不為良), which on its literal reading holds on exactly these charts: the two hemistichs contradict (M3W2A-EX-DOMAIN clause c), so every matching chart is CONTESTED. The other reading of 17b (a Phá Quân Mệnh at Mão/Dậu, a different chart) would leave this unit APPLIES; it is not computable here (17b is RU.READING_OPEN).',
    },
    {
        id: 'thien_luong:17b', host: 'thien_luong', line: 343, plan: 'M3B1-thien_luong-17', split: 'b', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '破軍卯酉不為良',
        gloss: 'Phá Quân at Mão or Dậu: not good.', glossVi: 'Phá Quân ở Mão, Dậu: không tốt.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不為良)', domains: ['FORTUNE'],
        condition: S(and(SEX('male'), HOST('thien_luong'), FDEF_SEATS(['Thìn', 'Tuất'], 'Phá Quân at Mão/Dậu ⇔ Thiên Lương at Tuất/Thìn (structural, engine-verified)'), RUN('RU.READING_OPEN', '破軍卯酉: Phá Quân placed at Mão/Dậu on this Thiên Lương chart, or a Phá Quân Mệnh at Mão/Dậu (another chart, not this cell)'))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (破軍卯酉)'],
        inadmissible: ['破軍 in Thiên Lương\'s tam phương tứ chính: Phá Quân is never in the zone (engine geometry, all 12 seats), so a meeting reading is impossible (A3).'],
        notes: 'FDEF is used here beyond its registered scope (P1 registry: structural completeness of a named formation, D-2): it states a star-position equivalence instead, verified on the engine pool (review L1); a star_at_branch predicate would remove it. No operator states "star X at branch Y" for a non-Mệnh palace; the FDEF seat leaf is the exact structural equivalent (Phá Quân at Dậu when Thiên Lương is at Thìn, at Mão when it is at Tuất). The reading itself stays open (RU), so the unit is UNRESOLVED on those charts and DOES_NOT_APPLY elsewhere.',
    },
    {
        id: 'thien_luong:17c', host: 'thien_luong', line: 343, plan: 'M3B1-thien_luong-17', split: 'c', layer: 'VERSE_MALE', kind: 'VERSE',
        clause: '女人得此為孤獨，克夫刑子守空房',
        gloss: 'A woman who has this is solitary, harms her husband and punishes her children, keeping an empty chamber (traditional image).', glossVi: 'Đàn bà gặp cách này thì cô độc, khắc phu hình tử, giữ phòng không (hình ảnh truyền thống).',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (孤獨, 克夫刑子)', domains: ['KIN', 'MARRIAGE', 'CHILDREN'], kinRole: 'SPOUSE_AND_CHILDREN',
        condition: S(and(SEX('female'), HOST('thien_luong'), ATT(S(and(FDEF_SEATS(['Thìn', 'Tuất'], 'carried from 破軍卯酉 (structural equivalent)'), RUN('RU.READING_OPEN', '得此: antecedent (the 破軍卯酉 hemistich, the 辰戌機梁 hemistich, or the whole verse)')))))), exclusion: null,
        encodeStatus: 'ENCODABLE_PENDING_RESEARCH', blockers: ['RU.READING_OPEN (得此)', 'D-8 (ATT-CONT)'],
        notes: 'Under the 男命 heading (J2:339) but the hemistich names 女人: the explicit text gives the sex gate (female); the DSP-58 header scope cannot apply against it. 得此 continues the preceding hemistich (ATT-CONT, pair level); INDEPENDENT reads it of every female Thiên Lương Mệnh. OD-INTERP-02: kept whole; Rule G.',
    },
];

/** Clauses of the plan's two cells that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [
    { plan: 'M3B1-thien_co-01', host: 'thien_co', line: 147, clause: '天機屬木，南鬥化善星，為兄弟主', reason: 'STAR_IDENTITY: element (木), dipper (南斗), transformation (化善) and 為兄弟主 (governs the Huynh Đệ palace: "governs is not occupies", contract §3.2). Not a Mệnh placement.' },
    { plan: 'M3B1-thien_luong-01', host: 'thien_luong', line: 332, clause: '天梁屬土，南鬥化蔭，主壽星', reason: 'STAR_IDENTITY: element (土), dipper, 化蔭 and 主壽 (a star attribute, not a placement; contract §3.2). The plan tags it DETERMINATE/SCOPE-1; it is not authored as a Mệnh unit.' },
];
export const NOT_AUTHORED = [
    { cell: 'menh:thien_co', startLine: 160, endLine: 162, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan (j2Layout.excludedTimeLimit) and by KRB5-M-CO-COLLATION (nguyên cục 146–159 tách khỏi nhập hạn 160–162).' },
    { cell: 'menh:thien_luong', startLine: 344, endLine: 347, reason: '入限 (time-limit) verses: TEMPORAL, not natal; excluded by the plan and by KRB3-M-LUONG (nhập hạn 344–347 riêng).' },
    { cell: 'menh:thien_co', startLine: 59, endLine: 59, reason: 'OTHER_ENTRY: the general 閑宮 list (天梁在巳酉為閑宮，天機在巳為閑宮). Used only as seat evidence for IDLE_SEAT_J2_59 and SEAT_LABELS, never as a unit.' },
];

// Rule E relations (contract §6.3, A3). Rule used (AI ruling, as wave 1b): an opposite-polarity pair whose conditions
// can hold on the same chart and whose domains overlap is a LIVE_PEER unless one side is already the other's exclusion
// arm; disjoint domains or operands are SHOWN_TOGETHER or NONE. MIXED counts as opposite to both polarities only where
// its adverse half overlaps. The candidate pairs were enumerated mechanically on the engine pool (README §Method 6).
const ext = (cellId, plan, line, clause, extra = {}) => ({ cellId, planClauseId: plan, line, clause, ...extra });
export const AUTHORED_RELATIONS = [
    // ---- live peers (unruled, fail-closed)
    { left: 'thien_co:08', right: 'thien_co:04', convention: 'M3W2A-EX-DOMAIN', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Dậu: 財官格 (J2:149) against 下局，孤窮 (J2:147); under the chosen disjunctive reading of the 加 list (DSP-12) Cự Môn alone triggers it and always co-hosts at Dậu, so the adverse clause holds on every Dậu chart of the row (M3W2A-EX-DOMAIN clause c). Under DSP-12/PAIR_CONJUNCTIVE (巨門 with a malefic) it would be contingent, i.e. an ordinary arm.' },
    { left: 'thien_co:09', right: 'thien_co:17', convention: 'M3W2A-EX-DOMAIN', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Female Dần/Thân: 財官格 (J2:150) against 終不美，為娼為妾 (J2:159, STATUS/WEALTH); Thái Âm always co-hosts there (clause c).' },
    { left: 'thien_co:03c', right: 'thien_co:04', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Tị/Dậu/Sửu/Hợi: 大貴極品 against 下局 (both STATUS); different sentences of J2:147, so neither is the other\'s EX-1 arm; no ruling.' },
    { left: 'thien_luong:17a', right: 'thien_luong:17b', convention: 'M3W2A-EX-DOMAIN', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'J2:343: 辰戌機梁非小補 against 破軍卯酉不為良 (FORTUNE); on the literal reading of 17b both hold on exactly the same charts (clause c).' },
    { left: 'thien_co:11', right: 'thien_luong:17b', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Male Thìn/Tuất Cơ–Lương charts: 為福 (J2:152, FORTUNE) against 不為良 (J2:343, FORTUNE); cross-cell, same charts.' },
    { left: 'thien_co:08', external: ext('menh:cu_mon', 'M3B1-cu_mon-12 (wave 1b unit; cited by line)', 295, '丁戊生人有成敗', {
        condition: and(sp('thien_co'), sp('cu_mon'), br('Mão', 'Dậu'), stem('Đinh', 'Mậu')),
        conditionNote: 'Literal row condition for liveness only (J2:295 卯酉宮入廟，與天機同度 … 丁戊生人有成敗).' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Mậu: 財官格 (J2:149) against 有成敗 (J2:295), same pair and seats (DSP-22 MX pattern, not listed in DSP-22). Fail-closed.' },
    { left: 'thien_co:04', external: ext('menh:cu_mon', 'M3B1-cu_mon-11 (wave 1b unit; cited by line)', 295, '卯酉宮入廟，與天機同度，乙辛己丙生人財官格', {
        condition: and(sp('thien_co'), sp('cu_mon'), br('Mão', 'Dậu'), stem('Ất', 'Tân', 'Kỷ', 'Bính')),
        conditionNote: 'Literal row condition for liveness only.' }),
    type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', basis: 'Dậu: 下局 (J2:147) against 財官格 (J2:295) for Ất/Tân/Kỷ/Bính; the same pair wave 1b recorded from the Cự Môn side.' },
    // ---- shown together
    { left: 'thien_co:08', external: ext('menh:cu_mon', 'M3B1-cu_mon-11', 295, '卯酉宮入廟，與天機同度，乙辛己丙生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất/Tân agree (財官格 both); SAME_FAMILY, not corroboration; Mậu/Quý only J2:149, Kỷ/Bính only J2:295.' },
    { left: 'thien_co:11', right: 'thien_luong:10', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same charts (Cơ–Lương at Thìn/Tuất): 壬庚丁 為福 and 丁己壬庚 財官格 agree; Kỷ only J2:336 (DSP-22 pattern, unlisted).' },
    { left: 'thien_co:11', right: 'thien_luong:17a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same charts, both favourable (FORTUNE).' },
    { left: 'thien_luong:10', right: 'thien_luong:17a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Same seat and co-host, both favourable.' },
    { left: 'thien_luong:10', right: 'thien_luong:17b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'STATUS/WEALTH against FORTUNE: disjoint domains.' },
    { left: 'thien_co:03a', right: 'thien_luong:03', type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'Reciprocal clauses (Cơ 與天梁會合善談兵 / Lương 與天機同行…善談兵); same file, not corroboration.' },
    { left: 'thien_luong:06b', right: 'thien_luong:09', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mão, Nhâm: 富貴雙全 and 財官格 agree.' },
    { left: 'thien_luong:06b', right: 'thien_luong:11', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Mùi, Nhâm: both favourable.' },
    { left: 'thien_co:09', external: ext('menh:thai_am', '(Thái Âm table J2:255)', 255, '子丑寅宮入廟，丁戊生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Dần, Đinh agree (財官格 both).' },
    { left: 'thien_co:09', external: ext('menh:thai_am', '(Thái Âm table J2:257)', 257, '午宮陷未申宮利益，丁庚甲入生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Thân, Đinh/Canh/Giáp agree (財官格 both).' },
    { left: 'thien_luong:09', external: ext('menh:thai_duong', '(Thái Dương table J2:166)', 166, '卯宮廟酉宮和平，乙辛生人財官格'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Ất/Tân agree; Nhâm only J2:335; the 甲庚生人困 clause of J2:166 names no stem of this row.' },
    { left: 'thien_luong:13', external: ext('menh:thien_dong', 'CSI-v2-thien_dong-menh-24 region (Thiên Đồng table J2:204)', 204, '寅宮利申宮旺，與天梁同度，乙甲丁生人福厚'), type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', basis: 'Giáp/Đinh agree (favourable both); Ất only J2:204; Kỷ/Canh only J2:338 (DSP-22 pattern, unlisted).' },
    { left: 'thien_co:17', external: ext('menh:thien_dong', '(Thiên Đồng 女命 verse J2:214)', 214, '女命逢之淫巧容'), type: 'supports', relationStatus: 'SAME_FAMILY', peerEffect: 'SHOWN_TOGETHER', basis: 'The same image for Thiên Đồng with Thái Âm; same file, not corroboration.' },
];

// Units with an exclusion rule get their arms here (M3W2A-EX-DOMAIN); each included arm is also an
// ENCODED_AS_EXCLUSION relation (peerEffect NONE), so the counter-clause is never evaluated as a peer as well.
export const UNITS = RAW_UNITS.map(applyExclusionRule);
export const RELATIONS = [
    ...AUTHORED_RELATIONS,
    ...UNITS.flatMap((u) => (u.exclusionRule?.included || []).map((a) => ({ left: u.id, right: a.ref.replace('M3:menh:', ''), type: 'qualifies', relationStatus: 'ENCODED_AS_EXCLUSION', peerEffect: 'NONE', basis: `J2:${a.line} is an ${u.exclusionRule.kind} arm (M3W2A-EX-DOMAIN: ${a.domains.join('/')} overlaps).` }))),
];
