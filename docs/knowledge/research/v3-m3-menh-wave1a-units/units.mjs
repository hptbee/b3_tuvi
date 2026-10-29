// Authored P2 interpretation units for the cells menh:pha_quan and menh:vu_khuc (M3 Mệnh batch 1, wave 1a).
// AI domain research by Claude (V3 domain owner). Not a human, expert or owner decision. Not a release: every unit is
// WITHHELD.
//
// Each unit is cut from one clause row of ../v3-m3-menh-batch-1/menh-batch.authored.json (planClauseId). A row that
// holds several conditions is split (EDITORIAL_SPLIT, `part`). `clause` is a literal substring of the pinned J2 line.
//
// Trees use the existing operator set (contextualLeaves / conditional contract). Convention nodes are tagged with
// tag(node, { id, alts }) and the builder (build-units.mjs) turns the tags into conventions[], nodes[] with origins,
// and alternatives[] (whole replacement trees). Origins are derived, never defaulted:
//   - brightness / tu_hoa leaves, and nodes tagged SCH.*            -> SCHOOL_RULE
//   - nodes tagged RU.*                                             -> RESEARCH_UNRESOLVED
//   - nodes tagged with another convention                          -> PROJECT_CONVENTION
//   - need(pred) placeholders (a source-stated condition without an evaluator predicate) -> SOURCE_STATED, with
//     predicateNeed and unresolvedReason PREDICATE_UNSUPPORTED (contract §5.3)
//   - every other node                                              -> SOURCE_STATED
// A placeholder that is neither tagged nor a need() is a build error.
//
// Witness slots (`slots`) are requirements written by hand: the chart facts a witness must have and the result the
// rule implies. tools are not in this file: the witnesses were found by a scratch search outside the repository and
// are recorded in witnesses.json; the validator re-casts each one and checks facts and results.

export const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const PLAN_PATH = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const P = 'menh';
const BR = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const bid = (names) => names.map((n) => BR.indexOf(n) + 1);
const notIn = (all, xs) => all.filter((x) => !xs.includes(x));

// ---------------------------------------------------------------- tree helpers
export const tag = (node, ...convs) => ({ ...node, $c: [...(node.$c || []), ...convs] });
const sp = (s) => ({ op: 'star_present', target: P, starId: s });
const and = (...items) => ({ op: 'and', items });
const or = (...items) => ({ op: 'or', items });
const not = (item) => ({ op: 'not', item });
const branch = (names) => ({ op: 'branch', target: P, branchIds: bid(names) });
const stem = (list) => ({ op: 'birth_stem', stems: list });
const sex = (s) => ({ op: 'native_sex', sex: s });
const pair = (...ids) => ({ op: 'same_palace', target: P, starIds: ids });
const opposite = (ids) => ({ op: 'opposite', target: P, starIds: ids });
const bright = (s, grades) => ({ op: 'brightness', target: P, star: s, grades });
const tuHoa = (s, hoa) => ({ op: 'tu_hoa', target: P, star: s, hoa });
const solo = (s) => ({ op: 'host_stars', target: P, stars: [s], mode: 'exact' });
const Uraw = () => ({ op: 'unresolved', operand: 'formation' });
const U = (id, note) => tag(Uraw(), { id, note });
const need = (pred) => ({ ...Uraw(), $need: pred });
export const TRUE = (s) => or(sp(s), not(sp(s)));
const TRANSFORMED = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
// A zone leaf. A drawn Tứ Hóa star (hoa_ky, hoa_loc) is read from the chart and is school-bound (D-3): SCH.TU_HOA.
const Z = (zone, ids) => {
    const n = zone === 'host' ? (ids.length === 1 ? sp(ids[0]) : pair(...ids))
        : { op: zone === 'tam_hop' ? 'tam_hop' : 'tam_phuong_tu_chinh', target: P, starIds: ids };
    return ids.some((i) => TRANSFORMED.has(i)) ? tag(n, { id: 'SCH.TU_HOA' }) : n;
};
const chunk = (items) => (items.length <= 8 ? items : [or(...items.slice(0, 8)), ...chunk(items.slice(8))]);
const orN = (items) => (items.length === 1 ? items[0] : or(...chunk(items)));
// A member is a star id, an array of alternative ids (any one), or { all: [...] } (all of them).
const memberIds = (m) => (typeof m === 'string' ? [[m]] : Array.isArray(m) ? m.map((x) => [x]) : [m.all]);
const zm = (zone, m) => orN(memberIds(m).map((ids) => Z(zone, ids)));
const zmm = (zone, a, b) => orN(memberIds(a).flatMap((x) => memberIds(b).map((y) => Z(zone, [...x, ...y]))));
// DSP-59 quorum (ML-1) for a meeting list in a positive condition: two or more members in the zone MATCH; exactly one
// UNRESOLVED (the DSP-11 arm); none NO_MATCH. Zone tam phương tứ chính when the source names none (DSP-64).
function quorumTree(zone, members) {
    const pairs = [];
    for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) pairs.push(zmm(zone, members[i], members[j]));
    return or(orN(pairs), and(orN(members.map((m) => zm(zone, m))), U('DSP-11')));
}
const plain = (zone, members) => strip(quorumTree(zone, members));
export function strip(n) {
    if (!n || typeof n !== 'object') return n;
    const { $c, $need, ...rest } = n;
    if (rest.items) rest.items = rest.items.map(strip);
    if (rest.item) rest.item = strip(rest.item);
    return rest;
}
function meetQ(members, { conj } = {}) {
    const zoneAlts = { ZONE_TAM_HOP: plain('tam_hop', members), ZONE_HOST: plain('host', members) };
    const t = tag(quorumTree('tptc', members),
        { id: 'DSP-59', alts: { ALL_MEMBERS: and(...members.map((m) => strip(zm('tptc', m)))), HOST_ANY: orN(members.map((m) => strip(zm('host', m)))) } },
        { id: 'DSP-64', alts: zoneAlts });
    // DSP-12 PAIR_CONJUNCTIVE: admissible only for a 左右 or 空劫 pair in a positive condition (A2).
    return conj ? tag(t, { id: 'DSP-12', alts: { PAIR_CONJUNCTIVE: strip(quorumTree('tptc', conj)) } }) : tag(t, { id: 'DSP-12', inadmissible: { PAIR_CONJUNCTIVE: 'no 左右 or 空劫 pair in this list (A2)' } });
}
// A single named star with a meeting verb or an unstated zone (DSP-64): tam phương tứ chính, alternatives host / tam hợp.
const meet1 = (ids) => tag(Z('tptc', ids), { id: 'DSP-64', alts: { ZONE_TAM_HOP: strip(Z('tam_hop', ids)), ZONE_HOST: strip(Z('host', ids)) } });
// EX-2: a meeting list in a counter-condition. Host presence of any member EXCLUDES; presence only elsewhere in tam phương
// tứ chính is UNRESOLVED. Alternative NO_ZONE: host only. 空劫 is read disjunctively on the exclusion side (DSP-12).
function meetEx(ids, { kongJie } = {}) {
    const host = orN(ids.map((i) => Z('host', [i])));
    const t = tag(or(host, and(orN(ids.map((i) => Z('tptc', [i]))), Uraw())), { id: 'EX-2', alts: { NO_ZONE: strip(host) } });
    return kongJie ? tag(t, { id: 'DSP-12', inadmissible: { PAIR_CONJUNCTIVE: 'exclusion side (A2: PAIR_CONJUNCTIVE is condition-side only)' } }) : t;
}
// 會貪遇火: two verbs, one object each, both required; one DSP-64 zone choice covers both (one convention node).
const meetBoth = () => tag(and(Z('tptc', ['tham_lang']), Z('tptc', ['hoa_tinh'])), { id: 'DSP-64', alts: { ZONE_TAM_HOP: and(Z('tam_hop', ['tham_lang']), Z('tam_hop', ['hoa_tinh'])), ZONE_HOST: and(sp('tham_lang'), sp('hoa_tinh')) } });
// B3-ADJ-v1-016: a bare 加 names the host palace as a sufficient gate. Alternative: host plus opposite (UNRESOLVED arm).
const addGate = (s) => tag(sp(s), { id: 'B3-ADJ-v1-016', alts: { HOST_PLUS_OPPOSITE: or(sp(s), and(opposite([s]), Uraw())) } });
// SCOPE-1 (D-8a) opening: solo MATCH; any main co-host UNRESOLVED. REPLACE: solo only; ADD: host only; DIRECTIONAL not computable.
const scope1 = (s) => tag(or(solo(s), Uraw()), { id: 'SCOPE-1', alts: { REPLACE: solo(s), ADD: TRUE(s) } });
// ATT-CONT (packet convention): a later clause carries the condition of the clause it continues (更, 若還, verse chain).
// Alternative INDEPENDENT: the carried condition is dropped (replaced by TRUE).
const carried = (node, s) => tag(node, { id: 'ATT-CONT', alts: { INDEPENDENT: TRUE(s) } });
// DSP-58 (lead ruling rev. 4): a counter-condition under a 男命 / 女命 header is sex-gated on the exclusion side.
// Alternative ALL_CHARTS: the gate is removed.
// RD-10: an outcome naming the husband (夫) scopes the line to female charts. Alternative NO_SEX_GATE: both sexes.
const husbandGate = (s) => tag(sex('female'), { id: 'RD-10', alts: { NO_SEX_GATE: TRUE(s) } });
// W1A-YEAR-PILLAR (packet convention): 丙戊寅 read as the year pillars Bính Dần / Mậu Dần. Alternative STEMS_ONLY.
const yearPillar = (s, pred) => tag(need(pred), { id: 'W1A-YEAR-PILLAR', alts: { STEMS_ONLY: TRUE(s) } });
const gatedArm = (sx, ...rest) => tag(and(sex(sx), ...rest), { id: 'DSP-58', alts: { ALL_CHARTS: and(...rest.map(strip)) } });

// ---------------------------------------------------------------- EX-4 counter-condition unions (own entry)
// EX-4 (SPECS rules EX-4): the host star's own counter-verses and prose tails act as exclusions of its favourable Mệnh
// table lines. Alternative NOT_EXCLUSION (NEUTRALIZE): the counter-verse is reported as its own unit only.
const SAT4 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const PQ_EX4 = () => tag(or(
    and(bright('pha_quan', ['H']), meetEx(['liem_trinh', ...SAT4])),                     // J2:367 遇廉貞羊陀火鈴於陷宮
    and(bright('pha_quan', ['H']), U('RU.UNDEFINED_SET', '殺')),                          // J2:368 陷地加殺
    gatedArm('male', bright('pha_quan', ['H']), U('RU.UNDEFINED_SET', '殺')),             // J2:378 若還陷地仍加殺 (男命)
    gatedArm('male', carried(need('body_palace'), 'pha_quan'), meetEx(['liem_trinh', 'hoa_tinh', 'kinh_duong', 'da_la'])), // J2:379 身宮 … 會兇 (男命)
    gatedArm('female', addGate('kinh_duong'), bright('pha_quan', ['H']))                  // J2:382 擎羊加陷便為兇 (女命)
), { id: 'EX-4' });
const PQ_EX4_LINES = [367, 368, 378, 379, 382];
const VK_EX4 = () => tag(or(
    and(carried(bright('vu_khuc', ['H']), 'vu_khuc'), meetEx(['liem_trinh', 'pha_quan', 'kinh_duong', 'hoa_ky', 'dia_khong', 'dia_kiep'], { kongJie: true })), // J2:183 陷地…更遇…沖破下局
    and(husbandGate('vu_khuc'), bright('vu_khuc', ['H']), U('RU.UNDEFINED_SET', '殺')),     // J2:183 女命…陷地值殺…刑夫 (RD-10)
    gatedArm('male', U('RU.UNDEFINED_SET', '耗殺'))                                        // J2:192 若加耗殺來沖破 (男命)
), { id: 'EX-4' });
const VK_EX4_LINES = [183, 192];

// ---------------------------------------------------------------- witness slot templates
const M = (o) => ({ palace: P, ...o });
function tableSlots(H, seats, stems, cohost, expectPos, whyPos) {
    const has = cohost ? [H, cohost] : [H];
    return [
        { id: 'pos', slot: 'positive', req: { palaces: [M({ branchIn: seats, mainHas: has })], stemIn: stems }, expect: expectPos, why: whyPos },
        { id: 'neg_stem', slot: 'negative', req: { palaces: [M({ branchIn: seats, mainHas: has })], stemIn: notIn(STEMS, stems) }, expect: 'DOES_NOT_APPLY', why: 'Same seat and co-host; the birth stem is outside the list.' },
        { id: 'neg_seat', slot: 'negative', req: { palaces: [M({ branchNotIn: seats, mainHas: [H] })], stemIn: stems }, expect: 'DOES_NOT_APPLY', why: 'A listed stem, but the host sits in Mệnh at another branch.' }
    ];
}
const EX4_POS = 'Condition MATCH. The EX-4 union is UNRESOLVED on every chart (J2 陷地 arms: brightness unapproved, D-1; 殺 undefined), so the unit fails closed (§7.1 row 5). EX-4 NOT_EXCLUSION would give APPLIES: EX-4 is decisive. The D-1 seat-label alternative (SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE) is recorded in alternatives; it is a school alternative and is not counted as a decisive convention.';
// D-1 alternative: the host entry own table labels as the brightness profile (J2:368-374, J2:184-189). Grade codes:
// 入廟 M, 旺 V, 得 Đ, 和平 B, 陷 H; 利(益) is its own label (neither M nor H). A seat without a label stays UNRESOLVED.
export const SEAT_LABELS = {
    pha_quan: { lines: [368, 369, 370, 371, 372, 373, 374], seats: { Tí: 'M', Ngọ: 'M', Mão: 'H', Dậu: 'H', Thìn: 'V', Tuất: 'V', Sửu: 'V', Mùi: 'V', Dần: 'Đ', Thân: 'Đ' } },
    vu_khuc: { lines: [184, 185, 186, 187, 188, 189], seats: { Tí: 'V', Ngọ: 'V', Mão: 'LI', Dậu: 'LI', Dần: 'Đ', Thân: 'Đ', Tị: 'B', Hợi: 'B', Thìn: 'M', Tuất: 'M', Sửu: 'M', Mùi: 'M' } }
};
export const EX4_SEAT_LABEL_NOTES = {
    pha_quan: 'Under the D-1 seat-label alternative (own table: only Mão/Dậu is 陷地, J2:370; Tị/Hợi carries no grade) the 陷 arms are NO_MATCH at Tí/Ngọ, Thìn/Tuất, Sửu/Mùi and Dần/Thân: female charts then APPLY (unless a DSP-61 peer is live), male charts stay UNRESOLVED only through the J2:379 body-palace arm when Liêm/Hỏa/Kình/Đà are in the zone; at Mão/Dậu (:13) the J2:367 arm fires (Liêm Trinh is always in the seat) and the row is EXCLUDED; at Tị/Hợi (:18) the 陷 leaves stay UNRESOLVED.',
    vu_khuc: 'Under the D-1 seat-label alternative (own table J2:184-189 labels no seat 陷) every 陷 arm is NO_MATCH: female charts then reach MATCH and are CONTESTED by J2:195 (:17); male charts stay UNRESOLVED through the J2:192 耗殺 arm.'
};
function openingSlots(H, gate, cleanSeats, why = '') {
    const g = gate ? { sex: gate } : {};
    const out = [
        { id: 'pos_solo', slot: 'positive', req: { ...g, palaces: [M({ main: [H], branchIn: cleanSeats })] }, expect: 'APPLIES', why: `${H} alone in Mệnh: MATCH under every SCOPE-1 reading.${why}` },
        { id: 'unres_cohost', slot: 'unresolved', req: { ...g, palaces: [M({ mainHas: [H], mainCountMin: 2 })] }, expect: 'UNRESOLVED', why: 'A main co-host: the SCOPE-1 node is UNRESOLVED (D-8a open); REPLACE gives DOES_NOT_APPLY and ADD gives APPLIES, so SCOPE-1 is decisive.' },
        { id: 'neg_opposite', slot: 'negative', req: { ...g, palaces: [M({ mainLacks: [H] })], oppositeHas: [H] }, expect: 'DOES_NOT_APPLY', why: 'The host is in the opposite palace, not in Mệnh.' }
    ];
    out.push(gate
        ? { id: 'neg_sex', slot: 'negative', req: { sex: gate === 'male' ? 'female' : 'male', palaces: [M({ main: [H] })] }, expect: 'DOES_NOT_APPLY', why: `The verse is under the ${gate === 'male' ? '男命' : '女命'} heading; this chart is of the other sex (source-stated gate).` }
        : { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [H] })], oppositeLacks: [H] }, expect: 'DOES_NOT_APPLY', why: 'The host is neither in Mệnh nor opposite.' });
    return out;
}
const hostSlots = (H, gate, expectPos, whyPos, extra = {}) => {
    const g = gate ? { sex: gate } : {};
    return [
        { id: 'pos', slot: 'positive', req: { ...g, ...(extra.pos || {}), palaces: [M({ mainHas: [H], ...(extra.posMenh || {}) })] }, expect: expectPos, why: whyPos },
        gate ? { id: 'neg_sex', slot: 'negative', req: { sex: gate === 'male' ? 'female' : 'male', palaces: [M({ mainHas: [H] })] }, expect: 'DOES_NOT_APPLY', why: 'Other sex: the source-stated sex gate is NO_MATCH.' }
            : { id: 'neg_opposite', slot: 'negative', req: { palaces: [M({ mainLacks: [H] })], oppositeHas: [H] }, expect: 'DOES_NOT_APPLY', why: 'The host is in the opposite palace, not in Mệnh.' },
        { id: 'neg_absent', slot: 'negative', req: { ...g, palaces: [M({ mainLacks: [H] })], oppositeLacks: [H] }, expect: 'DOES_NOT_APPLY', why: 'The host is not in Mệnh.' }
    ];
};

// ---------------------------------------------------------------- units
const PQ = 'pha_quan', VK = 'vu_khuc';
const pq = (n, o) => ({ starId: PQ, unitId: `P2M3:pha_quan:menh:${n}`, ...o });
const vk = (n, o) => ({ starId: VK, unitId: `P2M3:vu_khuc:menh:${n}`, ...o });
const SEAT_LABEL = 'Seat-label precedent (CSI-v1-tu_vi-menh-03): the grade written in the table row is read as a label of the seat, so the seat is a branch leaf, not a brightness leaf. If D-1 reads the label as a condition, add a brightness leaf (the row becomes D-1-dependent).';

export const UNITS = [
    // ============ Phá Quân (J2:366 heading; prose 367; table 368-374; 男命 375-379; 女命 380-382; 入限 383-386 excluded)
    pq('02', { plan: 'M3B1-pha_quan-02', line: 367, clause: '體型五短背厚眉寬腰斜，性剛寡合，好爭強', kind: 'OPENING',
        gloss: 'Thân hình ngắn, lưng dày, mày rộng, eo lệch; tính cứng, ít hợp với người, thích tranh hơn thua.',
        valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING: the source gives no cát/hung verdict word; physique and temperament only.', domains: ['CHARACTER'],
        condition: and(sp(PQ), scope1(PQ)), slots: openingSlots(PQ, null, ['Tí', 'Ngọ', 'Dần', 'Thân', 'Thìn', 'Tuất']) }),
    pq('03', { plan: 'M3B1-pha_quan-03', line: 367, clause: '棄祖發福，好博禽捕獵', kind: 'OPENING',
        gloss: 'Rời bỏ tổ nghiệp thì phát phúc; ưa cờ bạc, săn bắt chim thú.',
        valence: 'MIXED', valenceBasis: 'B3_ENCODING: 發福 is favourable; it is tied to 棄祖 (leaving the ancestral home), and 好博禽捕獵 is not graded by the source.', domains: ['FORTUNE', 'KIN', 'CHARACTER'],
        notes: '棄祖 is part of the statement, not a chart condition: it is not encoded.',
        condition: and(sp(PQ), scope1(PQ)), slots: openingSlots(PQ, null, ['Tí', 'Ngọ', 'Dần', 'Thân', 'Thìn', 'Tuất']) }),
    pq('04a', { plan: 'M3B1-pha_quan-04', part: 'a', line: 367, clause: '喜紫微有威權', kind: 'CO_STAR_VARIANT',
        gloss: 'Thích gặp Tử Vi: có uy quyền.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 有威權', domains: ['STATUS', 'OFFICE'],
        notes: '喜 names no zone. Tử Vi and Phá Quân share Mệnh only at Sửu/Mùi, face each other only at Thìn/Tuất (J2:367 同垣或對居), and are trines when Phá Quân is at Mão/Dậu or Tị/Hợi; at Tí/Ngọ and Dần/Thân Tử Vi is two branches away (outside every zone). The zone is the DSP-64 convention (tam phương tứ chính), with host and tam hợp as alternatives.',
        condition: and(sp(PQ), meet1(['tu_vi'])),
        slots: [
            { id: 'pos_cohost', slot: 'positive', req: { palaces: [M({ mainHas: [PQ, 'tu_vi'] })] }, expect: 'APPLIES', why: 'Tử Vi in Mệnh with Phá Quân: MATCH under every zone reading.' },
            { id: 'unres_zone', slot: 'unresolved', req: { palaces: [M({ mainHas: [PQ], mainLacks: ['tu_vi'] })], oppositeHas: ['tu_vi'] }, expect: 'APPLIES_UNDER_CONVENTION', decisive: ['DSP-64'], why: 'Tử Vi opposite (Thìn/Tuất): MATCH under the tam phương tứ chính reading only; ZONE_HOST and ZONE_TAM_HOP give DOES_NOT_APPLY, so DSP-64 is decisive.' },
            { id: 'unres_trine', slot: 'unresolved', req: { palaces: [M({ mainHas: [PQ], mainLacks: ['tu_vi'] })], oppositeLacks: ['tu_vi'], zoneHas: ['tu_vi'] }, expect: 'APPLIES_UNDER_CONVENTION', decisive: ['DSP-64'], why: 'Tử Vi in a trine (Phá Quân at Mão/Dậu or Tị/Hợi): MATCH under tam phương tứ chính and under ZONE_TAM_HOP; ZONE_HOST gives DOES_NOT_APPLY, so DSP-64 is decisive.' },
            { id: 'neg_nozone', slot: 'negative', req: { palaces: [M({ mainHas: [PQ] })], zoneLacks: ['tu_vi'] }, expect: 'DOES_NOT_APPLY', why: 'Tử Vi outside the zone: with Phá Quân at Tí/Ngọ or Dần/Thân, Tử Vi sits two branches away.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('04b', { plan: 'M3B1-pha_quan-04', part: 'b', line: 367, clause: '天梁天府能製其惡', kind: 'CO_STAR_VARIANT',
        gloss: 'Thiên Lương, Thiên Phủ chế được cái ác [của Phá Quân: B3 chú, nguồn không ghi chủ ngữ].', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 能製其惡 (a restraint of its harm)', domains: ['CHARACTER', 'FORTUNE'],
        notes: 'No relation verb or zone is written. In standard placement Thiên Phủ sits two branches and Thiên Lương five branches from Phá Quân, so neither is ever in its palace, opposite, trines or flanking palaces (research blocker RB-W1A-01). The relation is a placeholder (RU.READING_OPEN).',
        condition: and(sp(PQ), U('RU.READING_OPEN', 'relation of 天梁天府 to Phá Quân')), researchBlocker: 'RB-W1A-01',
        slots: hostSlots(PQ, null, 'UNRESOLVED', 'Phá Quân in Mệnh: the relation placeholder is UNRESOLVED (research blocker RB-W1A-01).') }),
    pq('04c', { plan: 'M3B1-pha_quan-04', part: 'c', line: 367, clause: '與文曲同度一生貧士', kind: 'CO_STAR_VARIANT',
        gloss: 'Cùng cung với Văn Khúc: suốt đời là kẻ sĩ nghèo.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 一生貧士', domains: ['WEALTH', 'STATUS'],
        notes: 'DSP-61 (SOURCE_CONFLICT, OPEN): runs against the favourable wealth and status lines of the same seat. Existing narrower encoding: CSI-v2-tu_vi-menh-01 (Tử Phá at Sửu/Mùi only). This unit is the clause as written (any seat).',
        existingEncoding: { candidateId: 'CSI-v2-tu_vi-menh-01', relation: 'SAME_LOCATOR_NARROWER', note: 'SPECS encodes the clause only for Tử Vi + Phá Quân at Sửu/Mùi (Tử Vi cell). The clause names no seat.' },
        condition: and(sp(PQ), pair(PQ, 'van_khuc')),
        slots: [
            { id: 'pos_contested', slot: 'positive', req: { palaces: [M({ branchIn: ['Dần', 'Thân'], mainHas: [PQ], has: ['van_khuc'] })], stemIn: ['Giáp', 'Canh', 'Đinh', 'Kỷ'] }, expect: 'CONTESTED', why: 'Văn Khúc with Phá Quân at Dần/Thân, stem Giáp, Canh, Đinh or Kỷ: MATCH; the 財官格 line :17 is UNRESOLVED there (a live contradicts peer, DSP-61 extension), so CONTESTED (§7.1 row 6).' },
            { id: 'pos_clean', slot: 'positive', req: { palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: [PQ], has: ['van_khuc'] })] }, expect: 'APPLIES', why: 'Văn Khúc with Liêm Phá at Mão/Dậu: MATCH; no contradicting line covers this seat, so no live peer.' },
            { id: 'neg_no_vk', slot: 'negative', req: { palaces: [M({ mainHas: [PQ], lacks: ['van_khuc'] })] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân in Mệnh without Văn Khúc.' },
            { id: 'neg_vk_only', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ], has: ['van_khuc'] })] }, expect: 'DOES_NOT_APPLY', why: 'Văn Khúc in Mệnh without Phá Quân.' }] }),
    pq('04d', { plan: 'M3B1-pha_quan-04', part: 'd', line: 367, clause: '更入水鄉殘疾，雖富不久、夭折', kind: 'CO_STAR_VARIANT',
        gloss: '[ATT-CONT: tiếp điều kiện cùng cung Văn Khúc] Nếu lại vào "thủy hương" thì tàn tật; tuy giàu cũng không lâu, chết yểu.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 殘疾, 雖富不久, 夭折', domains: ['HEALTH', 'WEALTH', 'LONGEVITY'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: '更 continues the Văn Khúc clause (ATT-CONT). 水鄉 is undefined: a birthplace or residence region (not chart data) or a water seat; neither reading is source-defined (RU.READING_OPEN). Rule G: a traditional image, never a medical or mortality prediction.',
        condition: and(sp(PQ), carried(pair(PQ, 'van_khuc'), PQ), U('RU.READING_OPEN', '水鄉')),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [PQ], has: ['van_khuc'] })] }, expect: 'UNRESOLVED', why: 'Phá Quân with Văn Khúc: the 水鄉 placeholder is UNRESOLVED.' },
            { id: 'unres_indep', slot: 'unresolved', req: { palaces: [M({ mainHas: [PQ], lacks: ['van_khuc'] })] }, expect: 'DOES_NOT_APPLY', decisive: ['ATT-CONT'], why: 'Without Văn Khúc the carried condition is NO_MATCH; under ATT-CONT INDEPENDENT the unit would be UNRESOLVED, so ATT-CONT is decisive.' },
            { id: 'neg_vk_only', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ], has: ['van_khuc'] })] }, expect: 'DOES_NOT_APPLY', why: 'Văn Khúc in Mệnh without Phá Quân.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('05', { plan: 'M3B1-pha_quan-05', line: 367, clause: '六癸甲生人，坐子午宮者位至三公', kind: 'STEM_SEAT',
        gloss: 'Người sinh năm Quý, Giáp, (Mệnh) ngồi cung Tí Ngọ: chức vị đến Tam công.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 位至三公', domains: ['STATUS', 'OFFICE'],
        sourceStrength: { wording: '位至三公', gloss: 'chức vị đến Tam công' },
        notes: '六癸甲 is read as the six Quý years and the six Giáp years of the sexagenary cycle (六 counts the years of a stem, as 六甲 / 六丙 in J2:219); any reading of the list gives the same stem set {Quý, Giáp}. Prose, not a table line: EX-4 (table scope) is not applied. Phá Quân at Tí/Ngọ has no main co-host.',
        condition: and(sp(PQ), branch(['Tí', 'Ngọ']), stem(['Quý', 'Giáp'])),
        slots: tableSlots(PQ, ['Tí', 'Ngọ'], ['Quý', 'Giáp'], null, 'APPLIES', 'Phá Quân in Mệnh at Tí/Ngọ, stem Quý or Giáp, no Văn Khúc in Mệnh (the DSP-61 peer is not live).').map((s) => (s.id === 'pos' ? { ...s, req: { ...s.req, palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ], lacks: ['van_khuc'] })] } } : s)) }),
    pq('06', { plan: 'M3B1-pha_quan-06', line: 367, clause: '若丙戊寅生人命坐子午宮，則孤單殘疾，雖富貴不久、夭折', kind: 'STEM_SEAT',
        gloss: 'Nếu người sinh năm Bính Dần, Mậu Dần, Mệnh ngồi cung Tí Ngọ: cô đơn, tàn tật; tuy giàu sang cũng không lâu, chết yểu.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 孤單殘疾, 雖富貴不久, 夭折', domains: ['KIN', 'HEALTH', 'WEALTH', 'LONGEVITY'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: '丙戊寅 is read as the year pillars Bính Dần and Mậu Dần (stem and year branch): packet convention W1A-YEAR-PILLAR; its alternative STEMS_ONLY drops the 寅 (then the unit equals the J2:369 seat and stems with a harsher verdict). The birth stem leaf exists; the year-branch leaf does not (predicate birth_year_branch, NEEDS_PREDICATE). It narrows M3B1-pha_quan-12 (子午 丙戊生人主困) to the Dần years. Rule G.',
        condition: and(sp(PQ), branch(['Tí', 'Ngọ']), stem(['Bính', 'Mậu']), yearPillar(PQ, 'birth_year_branch')),
        slots: [
            { id: 'pos_dan', slot: 'positive', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })], stemIn: ['Bính', 'Mậu'], yearBranch: 'Dần' }, expect: 'UNRESOLVED', why: 'A Bính Dần or Mậu Dần chart: every computable leaf holds; the year-branch leaf has no predicate. With birth_year_branch the unit would APPLY (fixture for Codex).' },
            { id: 'unres_other_year', slot: 'unresolved', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })], stemIn: ['Bính', 'Mậu'], yearBranchNot: 'Dần' }, expect: 'UNRESOLVED', why: 'Bính or Mậu but not a Dần year: UNRESOLVED today; with birth_year_branch it would be DOES_NOT_APPLY (fixture).' },
            { id: 'neg_stem', slot: 'negative', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })], stemIn: notIn(STEMS, ['Bính', 'Mậu']) }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Bính/Mậu.' },
            { id: 'neg_seat', slot: 'negative', req: { palaces: [M({ branchNotIn: ['Tí', 'Ngọ'], mainHas: [PQ] })], stemIn: ['Bính', 'Mậu'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân in Mệnh at another branch.' }] }),
    pq('07', { plan: 'M3B1-pha_quan-07', line: 367, clause: '丙戊生人，命坐辰戌丑未，與紫微同垣或對居，富貴不小', kind: 'STEM_SEAT',
        gloss: 'Người sinh năm Bính, Mậu, Mệnh ngồi Thìn Tuất Sửu Mùi, cùng cung hoặc đối cung với Tử Vi: giàu sang không nhỏ.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 富貴不小', domains: ['WEALTH', 'STATUS'],
        sourceStrength: { wording: '富貴不小', gloss: 'giàu sang không nhỏ' },
        notes: 'The OR (同垣或對居) is source-stated and kept. Tử Vi shares the seat only at Sửu/Mùi and faces it only at Thìn/Tuất. SPECS cites this line as restating evidence of CSI-v1-tu_vi-menh-25. Prose: EX-4 not applied.',
        condition: and(sp(PQ), branch(['Thìn', 'Tuất', 'Sửu', 'Mùi']), stem(['Bính', 'Mậu']), or(pair(PQ, 'tu_vi'), opposite(['tu_vi']))),
        slots: [
            { id: 'pos_opposite', slot: 'positive', req: { palaces: [M({ branchIn: ['Thìn', 'Tuất'], mainHas: [PQ], lacks: ['van_khuc'] })], stemIn: ['Bính', 'Mậu'], oppositeHas: ['tu_vi'] }, expect: 'APPLIES', why: 'Phá Quân at Thìn/Tuất facing Tử Vi, stem Bính or Mậu (the 對居 arm), no Văn Khúc in Mệnh.' },
            { id: 'pos_same', slot: 'positive', req: { palaces: [M({ branchIn: ['Sửu', 'Mùi'], mainHas: [PQ, 'tu_vi'], lacks: ['van_khuc'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'APPLIES', why: 'Tử Phá at Sửu/Mùi, stem Bính or Mậu (the 同垣 arm).' },
            { id: 'neg_stem', slot: 'negative', req: { palaces: [M({ branchIn: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], mainHas: [PQ] })], stemIn: notIn(STEMS, ['Bính', 'Mậu']) }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Bính/Mậu.' },
            { id: 'neg_seat', slot: 'negative', req: { palaces: [M({ branchNotIn: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], mainHas: [PQ] })], stemIn: ['Bính', 'Mậu'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch (Tử Vi is then neither in the seat nor opposite).' }] }),
    pq('08', { plan: 'M3B1-pha_quan-08', line: 367, clause: '遇廉貞羊陀火鈴於陷宮，爭鬥疾病', kind: 'GRADE_MEETING',
        gloss: 'Ở cung hãm mà gặp Liêm Trinh, Kình Dương, Đà La, Hỏa Tinh, Linh Tinh: tranh đấu, bệnh tật.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 爭鬥疾病', domains: ['WELLBEING', 'HEALTH'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: '於陷宮: a brightness leaf (D-1). 遇 + list: DSP-59 quorum, DSP-64 zone. Under the seat-label reading the table labels only Mão/Dậu 陷地 (J2:370); that reading is a D-1 option, not encoded.',
        condition: and(sp(PQ), bright(PQ, ['H']), meetQ(['liem_trinh', ...SAT4])),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [PQ] })], zoneCountMin: { ids: ['liem_trinh', ...SAT4], n: 2 } }, expect: 'UNRESOLVED', why: 'Two or more of the five in the zone: the quorum MATCHes; the brightness leaf is UNRESOLVED (D-1).' },
            { id: 'neg_nozone', slot: 'negative', req: { palaces: [M({ mainHas: [PQ] })], zoneCountMax: { ids: ['liem_trinh', ...SAT4], n: 0 } }, expect: 'DOES_NOT_APPLY', why: 'None of the five in tam phương tứ chính: the quorum is NO_MATCH, which masks the brightness leaf.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('09', { plan: 'M3B1-pha_quan-09', line: 367, clause: '僧道宜之', kind: 'TAIL',
        gloss: 'Hợp với người tu hành (tăng, đạo sĩ).', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 宜 (suits), for clergy only', domains: ['VOCATION'],
        notes: 'Valence follows the verdict word: 宜 (suits) is FAVOURABLE, scoped to the clergy vocation. The other two 僧道 clauses differ on purpose: J2:183 陷地巧藝之人及僧道 writes no verdict (vu_khuc :06a, NEUTRAL), and J2:379 只宜僧道 sits inside a verse whose verdict is 會兇 (pha_quan :22, UNFAVOURABLE). Attachment (ATT-CONT): read as continuing the preceding 陷宮 clause, as J2:379 (只宜僧道度平生 after an adverse clause) and J2:183 (陷地…僧道) write it. INDEPENDENT (entry level) is the recorded alternative.',
        condition: and(sp(PQ), carried(and(bright(PQ, ['H']), meetQ(['liem_trinh', ...SAT4])), PQ)),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [PQ] })], zoneCountMin: { ids: ['liem_trinh', ...SAT4], n: 2 } }, expect: 'UNRESOLVED', why: 'The carried 陷宮 condition is UNRESOLVED (D-1).' },
            { id: 'unres_indep', slot: 'unresolved', req: { palaces: [M({ mainHas: [PQ] })], zoneCountMax: { ids: ['liem_trinh', ...SAT4], n: 0 } }, expect: 'DOES_NOT_APPLY', decisive: ['ATT-CONT'], why: 'None of the five in the zone: the carried condition is NO_MATCH; under INDEPENDENT the unit would APPLY, so ATT-CONT is decisive.' },
            { id: 'neg_opposite', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ] })], oppositeHas: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân opposite, not in Mệnh.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('10a', { plan: 'M3B1-pha_quan-10', part: 'a', line: 368, clause: '子午入廟', kind: 'SEAT_LABEL',
        gloss: 'Ở Tí, Ngọ là miếu địa.', valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING: a seat-grade label, no verdict.', domains: ['SEAT_GRADE'],
        notes: `${SEAT_LABEL} Agrees with J2:369 子午宮入廟.`, labelPrecedent: true,
        condition: and(sp(PQ), branch(['Tí', 'Ngọ'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'APPLIES', why: 'Phá Quân in Mệnh at Tí/Ngọ.' },
            { id: 'neg_seat', slot: 'negative', req: { palaces: [M({ branchNotIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainLacks: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Mệnh at Tí/Ngọ without Phá Quân.' }] }),
    pq('10b', { plan: 'M3B1-pha_quan-10', part: 'b', line: 368, clause: '陷地加殺則殘疾下賤淫欲', kind: 'GRADE_TAIL',
        gloss: 'Ở hãm địa mà thêm sát tinh thì tàn tật, hạ tiện, dâm dục.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 殘疾下賤淫欲', domains: ['HEALTH', 'STATUS', 'MORALITY'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: '陷地: brightness leaf (D-1). 殺 is an undefined set in this file (J2:580 四殺, J2:623 破殺, J2:459 劫殺): RU.UNDEFINED_SET. If 殺 were defined, the bare 加 would take the B3-ADJ-v1-016 host gate. Rule G.',
        condition: and(sp(PQ), bright(PQ, ['H']), U('RU.UNDEFINED_SET', '殺')),
        slots: hostSlots(PQ, null, 'UNRESOLVED', 'Phá Quân in Mệnh: brightness (D-1) and the 殺 set are open.') }),
    pq('11', { plan: 'M3B1-pha_quan-11', line: 369, clause: '子午宮入廟，丁己癸生人福厚', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Tí Ngọ, miếu địa: người sinh năm Đinh, Kỷ, Quý phúc dày.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 福厚', domains: ['FORTUNE'],
        notes: SEAT_LABEL, ex4Lines: PQ_EX4_LINES,
        condition: and(sp(PQ), branch(['Tí', 'Ngọ']), stem(['Đinh', 'Kỷ', 'Quý'])), exclusion: PQ_EX4(),
        slots: [...tableSlots(PQ, ['Tí', 'Ngọ'], ['Đinh', 'Kỷ', 'Quý'], null, 'UNRESOLVED', EX4_POS), { id: 'pos_female', slot: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ], lacks: ['van_khuc'] })], stemIn: ['Đinh', 'Kỷ', 'Quý'] }, expect: 'UNRESOLVED', decisive: ['EX-4'], why: 'Female chart: UNRESOLVED today (EX-4); under the D-1 seat-label alternative every EX-4 arm is NO_MATCH on a female chart at Tí/Ngọ, so it would APPLY (recorded in alternatives).' }] }),
    pq('12', { plan: 'M3B1-pha_quan-12', line: 369, clause: '丙戊生人主困', seatClause: '子午宮入廟', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Tí Ngọ, miếu địa: người sinh năm Bính, Mậu chủ khốn khó.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 主困', domains: ['FORTUNE', 'WELLBEING'],
        notes: `${SEAT_LABEL} An unfavourable row: the counter-conditions run in the same direction, so EX-4 does not exclude it.`,
        condition: and(sp(PQ), branch(['Tí', 'Ngọ']), stem(['Bính', 'Mậu'])),
        slots: tableSlots(PQ, ['Tí', 'Ngọ'], ['Bính', 'Mậu'], null, 'APPLIES', 'Phá Quân at Tí/Ngọ, stem Bính or Mậu: every leaf is source-stated and holds.') }),
    pq('13', { plan: 'M3B1-pha_quan-13', line: 370, clause: '卯酉宮陷地與廉貞同度，乙辛癸生人利', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Mão Dậu, hãm địa, cùng cung Liêm Trinh: người sinh năm Ất, Tân, Quý thì lợi.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 利', domains: ['FORTUNE'],
        notes: `${SEAT_LABEL} The row itself labels the seat 陷地; under PROFILE_W2 the J2:368 tail (陷地加殺) would be live here.`, ex4Lines: PQ_EX4_LINES,
        condition: and(sp(PQ), branch(['Mão', 'Dậu']), pair(PQ, 'liem_trinh'), stem(['Ất', 'Tân', 'Quý'])), exclusion: PQ_EX4(),
        slots: tableSlots(PQ, ['Mão', 'Dậu'], ['Ất', 'Tân', 'Quý'], 'liem_trinh', 'UNRESOLVED', EX4_POS) }),
    pq('14', { plan: 'M3B1-pha_quan-14', line: 370, clause: '甲庚丙生人不耐久', seatClause: '卯酉宮陷地與廉貞同度', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Mão Dậu, hãm địa, cùng cung Liêm Trinh: người sinh năm Giáp, Canh, Bính thì không bền lâu.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 不耐久', domains: ['FORTUNE'],
        notes: `${SEAT_LABEL} The source does not say what does not last; the gloss keeps it unstated.`,
        condition: and(sp(PQ), branch(['Mão', 'Dậu']), pair(PQ, 'liem_trinh'), stem(['Giáp', 'Canh', 'Bính'])),
        slots: tableSlots(PQ, ['Mão', 'Dậu'], ['Giáp', 'Canh', 'Bính'], 'liem_trinh', 'APPLIES', 'Liêm Phá at Mão/Dậu, stem Giáp, Canh or Bính.') }),
    pq('15', { plan: 'M3B1-pha_quan-15', line: 371, clause: '辰戌宮旺地，甲癸生人為福', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Thìn Tuất, vượng địa: người sinh năm Giáp, Quý được phúc.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 為福', domains: ['FORTUNE'],
        notes: SEAT_LABEL, ex4Lines: PQ_EX4_LINES,
        condition: and(sp(PQ), branch(['Thìn', 'Tuất']), stem(['Giáp', 'Quý'])), exclusion: PQ_EX4(),
        slots: tableSlots(PQ, ['Thìn', 'Tuất'], ['Giáp', 'Quý'], null, 'UNRESOLVED', EX4_POS) }),
    pq('16', { plan: 'M3B1-pha_quan-16', line: 372, clause: '丑未宮旺地與紫微同度，丙戊乙生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Sửu Mùi, vượng địa, cùng cung Tử Vi: người sinh năm Bính, Mậu, Ất là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: `${SEAT_LABEL} DSP-22: the Tử Vi entry (J2:134) gives the same pair other stems; each line is its own unit (no union, no intersection). DSP-61: J2:367 與文曲同度一生貧士 runs against it.`, ex4Lines: PQ_EX4_LINES,
        existingEncoding: { candidateId: 'CSI-v1-tu_vi-menh-25', relation: 'SAME_LOCATOR', note: 'J2:372 is the primary locator of CSI-v1-tu_vi-menh-25 (starId tu_vi, sourceEntry pha_quan). Its exclusion uses the Tử Vi counter-verses (J2:127/135/137/139); this unit uses the Phá Quân entry\'s own (EX-4). Migrate, do not encode twice.' },
        condition: and(sp(PQ), branch(['Sửu', 'Mùi']), pair(PQ, 'tu_vi'), stem(['Bính', 'Mậu', 'Ất'])), exclusion: PQ_EX4(),
        slots: tableSlots(PQ, ['Sửu', 'Mùi'], ['Bính', 'Mậu', 'Ất'], 'tu_vi', 'UNRESOLVED', EX4_POS) }),
    pq('17', { plan: 'M3B1-pha_quan-17', line: 373, clause: '寅申宮得地，甲庚丁己生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Dần Thân, đắc địa: người sinh năm Giáp, Canh, Đinh, Kỷ là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: SEAT_LABEL, ex4Lines: PQ_EX4_LINES,
        condition: and(sp(PQ), branch(['Dần', 'Thân']), stem(['Giáp', 'Canh', 'Đinh', 'Kỷ'])), exclusion: PQ_EX4(),
        slots: tableSlots(PQ, ['Dần', 'Thân'], ['Giáp', 'Canh', 'Đinh', 'Kỷ'], null, 'UNRESOLVED', EX4_POS) }),
    pq('18', { plan: 'M3B1-pha_quan-18', line: 374, clause: '巳亥宮與武曲同度，戊生人福厚', kind: 'TABLE_ROW',
        gloss: 'Cung Tị Hợi, cùng cung Vũ Khúc: người sinh năm Mậu phúc dày.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 福厚', domains: ['FORTUNE'],
        notes: 'No grade is written for this seat. Rule E: the Vũ Khúc table line J2:187 (巳亥宮和平，與破軍同度，壬戊生人財官格) is a same-direction co-host line for Mậu (SHOWN_TOGETHER).', ex4Lines: PQ_EX4_LINES,
        condition: and(sp(PQ), branch(['Tị', 'Hợi']), pair(PQ, 'vu_khuc'), stem(['Mậu'])), exclusion: PQ_EX4(),
        slots: tableSlots(PQ, ['Tị', 'Hợi'], ['Mậu'], 'vu_khuc', 'UNRESOLVED', EX4_POS) }),
    pq('19', { plan: 'M3B1-pha_quan-19', line: 376, clause: '破軍七殺與貪狼，入廟英雄不可當，關羽命逢為上將，庶人富足置田莊', kind: 'GRADE',
        gloss: '(Nam mệnh) Phá Quân, Thất Sát với Tham Lang nhập miếu: anh hùng không ai địch nổi; Quan Vũ gặp mà làm thượng tướng; thường dân thì giàu đủ, tậu ruộng vườn.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 英雄不可當, 富足置田莊', domains: ['STATUS', 'OFFICE', 'WEALTH', 'PROPERTY'],
        notes: 'Under the 男命 heading (J2:375): male gate, SOURCE_STATED (DSP-58: header gate on the condition side). The three names are the star group; for this cell the host Phá Quân in temple is encoded (brightness, D-1). A formation reading (all three) is P3 (D-2), not encoded. Rule G (關羽).',
        condition: and(sex('male'), sp(PQ), bright(PQ, ['M'])),
        slots: hostSlots(PQ, 'male', 'UNRESOLVED', 'Male, Phá Quân in Mệnh: brightness M is UNRESOLVED (D-1).') }),
    pq('20', { plan: 'M3B1-pha_quan-20', line: 377, clause: '破軍子午會文昌，左右雙雙入廟廊，財帛豐盈多慷慨，祿官昭著佐君王', kind: 'MEETING',
        gloss: '(Nam mệnh) Phá Quân ở Tí Ngọ hội Văn Xương, Tả Phù Hữu Bật cả đôi: vào chốn triều đình; tiền của dồi dào, nhiều hào phóng; lộc quan rạng rỡ, phò vua.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財帛豐盈, 祿官昭著', domains: ['WEALTH', 'OFFICE', 'STATUS', 'CHARACTER'],
        notes: '入廟廊 is 廟廊 (the court), not a grade. 雙雙 states both Tả and Hữu, so the three are encoded jointly (source-stated); the zone of 會 is unstated (DSP-64). DSP-59 is not applied: the members are written jointly.',
        condition: and(sex('male'), sp(PQ), branch(['Tí', 'Ngọ']), meet1(['van_xuong', 'ta_phu', 'huu_bat'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'male', zoneHas: ['van_xuong', 'ta_phu', 'huu_bat'], palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ], lacksAny: ['van_xuong', 'ta_phu', 'huu_bat'] })] }, expect: 'APPLIES_UNDER_CONVENTION', decisive: ['DSP-64'], why: 'Male, Phá Quân at Tí/Ngọ with Văn Xương, Tả Phù and Hữu Bật all in tam phương tứ chính but not all in Mệnh: MATCH under the chosen zone; ZONE_HOST gives DOES_NOT_APPLY.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Female chart: the 男命 gate is NO_MATCH.' },
            { id: 'neg_missing', slot: 'negative', req: { sex: 'male', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })], zoneLacksAny: ['van_xuong', 'ta_phu', 'huu_bat'] }, expect: 'DOES_NOT_APPLY', why: 'Male, Phá Quân at Tí/Ngọ, but one of the three is outside the zone.' }] }),
    pq('21a', { plan: 'M3B1-pha_quan-21', part: 'a', line: 378, clause: '破軍一曜最難當', kind: 'OPENING',
        gloss: '(Nam mệnh) Riêng một sao Phá Quân là khó đương đầu nhất.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 最難當', domains: ['FORTUNE', 'CHARACTER'],
        notes: 'Male gate (header J2:375). 一曜 is read as "this one star", encoded as an opening with SCOPE-1. Rule E: contradicts the 男命 temple verse J2:376 (P2M3:pha_quan:menh:19), a live peer whenever that one is UNRESOLVED.',
        condition: and(sex('male'), sp(PQ), scope1(PQ)),
        slots: [
            { id: 'pos_solo', slot: 'positive', req: { sex: 'male', palaces: [M({ main: [PQ] })] }, expect: 'CONTESTED', why: 'Male, Phá Quân alone: MATCH; the contradicting temple verse (:19) is UNRESOLVED (D-1), a live peer, so CONTESTED (§7.1 row 6).' },
            { id: 'unres_cohost', slot: 'unresolved', req: { sex: 'male', palaces: [M({ mainHas: [PQ], mainCountMin: 2 })] }, expect: 'UNRESOLVED', why: 'A main co-host: SCOPE-1 is UNRESOLVED and decisive.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'female', palaces: [M({ main: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Female chart.' },
            { id: 'neg_absent', slot: 'negative', req: { sex: 'male', palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('21b', { plan: 'M3B1-pha_quan-21', part: 'b', line: 378, clause: '化祿科權喜異常', kind: 'TU_HOA',
        gloss: '(Nam mệnh) Hóa Lộc, Hóa Khoa, Hóa Quyền thì vui mừng khác thường.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 喜異常', domains: ['FORTUNE'],
        notes: 'Read as a transformation on the host (tu_hoa leaves, D-3). The list is read disjunctively (DSP-12): one star carries at most one natal transformation from the year stem, so a conjunctive reading cannot occur (A3). Whether a transformation on another star in Mệnh counts is not encoded (reading note).',
        condition: and(sex('male'), sp(PQ), tag(or(tuHoa(PQ, 'hoa_loc'), tuHoa(PQ, 'hoa_khoa'), tuHoa(PQ, 'hoa_quyen')), { id: 'DSP-12', inadmissible: { PAIR_CONJUNCTIVE: 'not a 左右 or 空劫 pair; conjunctive transformations on one star are structurally impossible (A2, A3)' } })),
        slots: [
            { id: 'pos_hoa', slot: 'positive', req: { sex: 'male', palaces: [M({ mainHas: [PQ] })], stemIn: ['Giáp', 'Quý'] }, expect: 'APPLIES', why: 'Male, Phá Quân in Mệnh, Giáp (Quyền) or Quý (Lộc) year: the tu_hoa leaf MATCHes when every registered table agrees. DSP-12 has no admissible alternative here (A2), so no convention is decisive.' },
            { id: 'neg_stem', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [PQ] })], stemIn: ['Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'] }, expect: 'DOES_NOT_APPLY', why: 'A stem whose tables give Phá Quân no Lộc, Khoa or Quyền.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [PQ] })], stemIn: ['Giáp', 'Quý'] }, expect: 'DOES_NOT_APPLY', why: 'Female chart.' }] }),
    pq('21c', { plan: 'M3B1-pha_quan-21', part: 'c', line: 378, clause: '若還陷地仍加殺，破祖離宗出遠鄉', kind: 'GRADE_TAIL',
        gloss: '(Nam mệnh) Nếu lại ở hãm địa mà thêm sát tinh: phá tổ nghiệp, lìa tông tộc, đi xa quê.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 破祖離宗出遠鄉', domains: ['KIN', 'TRAVEL'],
        notes: 'Male gate. 陷地: D-1. 殺: RU.UNDEFINED_SET.',
        condition: and(sex('male'), sp(PQ), bright(PQ, ['H']), U('RU.UNDEFINED_SET', '殺')),
        slots: hostSlots(PQ, 'male', 'UNRESOLVED', 'Male, Phá Quân in Mệnh: brightness and 殺 are open.') }),
    pq('22', { plan: 'M3B1-pha_quan-22', line: 379, clause: '破軍不喜在身宮，廉貞火羊陀會兇，不見傷殘定壽夭，只宜僧道度平生', kind: 'BODY_PALACE',
        gloss: '(Nam mệnh) Phá Quân không ưa ở cung Thân; hội Liêm Trinh, Hỏa Tinh, Kình Dương, Đà La thì hung: không thương tàn thì cũng yểu thọ, chỉ nên làm tăng đạo mà sống.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 會兇, 傷殘, 壽夭', domains: ['HEALTH', 'LONGEVITY', 'VOCATION'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: 'For a Mệnh unit 在身宮 holds when Mệnh is the body palace (Thân cư Mệnh). The engine computes the body palace (isThan) but no evaluator predicate exists: body_palace (NEEDS_PREDICATE). 會 + list: DSP-59/DSP-64. The meeting is read as continuing 身宮 (ATT-CONT). Rule G.',
        condition: and(sex('male'), sp(PQ), carried(need('body_palace'), PQ), meetQ(['liem_trinh', 'hoa_tinh', 'kinh_duong', 'da_la'])),
        slots: [
            { id: 'pos_body', slot: 'positive', req: { sex: 'male', bodyPalace: 'menh', palaces: [M({ mainHas: [PQ] })], zoneCountMin: { ids: ['liem_trinh', 'hoa_tinh', 'kinh_duong', 'da_la'], n: 2 } }, expect: 'UNRESOLVED', why: 'Male, Thân cư Mệnh, two or more of the four in the zone: only the body_palace leaf is open. With the predicate the unit would APPLY under DSP-59 (fixture).' },
            { id: 'unres_not_body', slot: 'unresolved', req: { sex: 'male', bodyPalace: 'not_menh', palaces: [M({ mainHas: [PQ] })], zoneCountMin: { ids: ['liem_trinh', 'hoa_tinh', 'kinh_duong', 'da_la'], n: 2 } }, expect: 'UNRESOLVED', why: 'The body palace is elsewhere: UNRESOLVED today; with body_palace it would be DOES_NOT_APPLY, and under ATT-CONT INDEPENDENT it would apply (fixture).' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Female chart.' },
            { id: 'neg_nozone', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [PQ] })], zoneCountMax: { ids: ['liem_trinh', 'hoa_tinh', 'kinh_duong', 'da_la'], n: 0 } }, expect: 'DOES_NOT_APPLY', why: 'None of the four in the zone: the quorum is NO_MATCH.' }] }),
    pq('23', { plan: 'M3B1-pha_quan-23', line: 381, clause: '破軍子午為入廟，女命逢之福壽昌，性格有能偏出眾，旺夫益子姓名香', kind: 'SEAT_VERSE', labelPrecedent: true,
        gloss: '(Nữ mệnh) Phá Quân ở Tí Ngọ là nhập miếu; nữ mệnh gặp thì phúc thọ thịnh, tính cách có tài, nổi trội hơn người, vượng chồng lợi con, danh tiếng thơm.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 福壽昌, 旺夫益子', domains: ['FORTUNE', 'LONGEVITY', 'CHARACTER', 'MARRIAGE', 'CHILDREN'],
        kinRole: 'SPOUSE_AND_CHILDREN',
        notes: `Female gate (header J2:380). 子午為入廟 names the seat and labels it temple: a branch leaf under the seat-label precedent. ${SEAT_LABEL} Rule E: contradicts 破軍女命不宜逢 (:24a).`,
        condition: and(sex('female'), sp(PQ), branch(['Tí', 'Ngọ'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'CONTESTED', why: 'Female, Phá Quân at Tí/Ngọ: MATCH; the contradicting :24a is MATCH there (Phá Quân is alone at Tí/Ngọ), so both are CONTESTED (§7.1 row 6).' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_seat', slot: 'negative', req: { sex: 'female', palaces: [M({ branchNotIn: ['Tí', 'Ngọ'], mainHas: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch.' }] }),
    pq('24a', { plan: 'M3B1-pha_quan-24', part: 'a', line: 382, clause: '破軍女命不宜逢', kind: 'OPENING',
        gloss: '(Nữ mệnh) Phá Quân, nữ mệnh không nên gặp.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 不宜', domains: ['FORTUNE'],
        notes: 'Female gate (header J2:380); 女命 is also written in the clause. A host-level verdict with no trigger: an opening (SCOPE-1). Rule E: contradicts :23.',
        condition: and(sex('female'), sp(PQ), scope1(PQ)),
        slots: [
            { id: 'pos_solo', slot: 'positive', req: { sex: 'female', palaces: [M({ main: [PQ], branchIn: ['Dần', 'Thân', 'Thìn', 'Tuất'] })] }, expect: 'APPLIES', why: 'Female, Phá Quân alone at Dần/Thân or Thìn/Tuất: MATCH; :23 (Tí/Ngọ only) is not live.' },
            { id: 'pos_contested', slot: 'positive', req: { sex: 'female', palaces: [M({ main: [PQ], branchIn: ['Tí', 'Ngọ'] })] }, expect: 'CONTESTED', why: 'Female, Phá Quân alone at Tí/Ngọ: :23 is MATCH, a live contradicts peer.' },
            { id: 'unres_cohost', slot: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: [PQ], mainCountMin: 2 })] }, expect: 'UNRESOLVED', why: 'A main co-host: SCOPE-1 is UNRESOLVED and decisive.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ main: [PQ] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_absent', slot: 'negative', req: { sex: 'female', palaces: [M({ mainLacks: [PQ] })], oppositeLacks: [PQ] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' }] }),
    pq('24b', { plan: 'M3B1-pha_quan-24', part: 'b', line: 382, clause: '擎羊加陷便為兇，克害良人非一次，須教悲哭度朝昏', kind: 'GRADE_TAIL',
        gloss: '(Nữ mệnh) Thêm Kình Dương và ở hãm thì hung: khắc hại chồng không chỉ một lần, phải khóc than sớm tối.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 為兇, 克害良人', domains: ['MARRIAGE', 'KIN', 'WELLBEING'],
        kinRole: 'SPOUSE',
        notes: 'Female gate. 加 is a bare tail: host gate (B3-ADJ-v1-016). 陷: D-1. Rule G.',
        condition: and(sex('female'), sp(PQ), addGate('kinh_duong'), bright(PQ, ['H'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'female', palaces: [M({ mainHas: [PQ], has: ['kinh_duong'] })] }, expect: 'UNRESOLVED', why: 'Female, Kình Dương in Mệnh: the brightness leaf is UNRESOLVED (D-1).' },
            { id: 'unres_opposite', slot: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: [PQ], lacks: ['kinh_duong'] })], oppositeHas: ['kinh_duong'] }, expect: 'DOES_NOT_APPLY', decisive: ['B3-ADJ-v1-016'], why: 'Kình Dương only opposite: the host gate is NO_MATCH; HOST_PLUS_OPPOSITE would give UNRESOLVED, so B3-ADJ-v1-016 is decisive.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [PQ], has: ['kinh_duong'] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_absent', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [PQ], lacks: ['kinh_duong'] })], oppositeLacks: ['kinh_duong'] }, expect: 'DOES_NOT_APPLY', why: 'No Kình Dương in Mệnh or opposite.' }] }),

    // ============ Vũ Khúc (J2:182 heading; prose 183; table 184-189; 男命 190-192; 女命 193-195; 入限 196-199 excluded)
    vk('02', { plan: 'M3B1-vu_khuc-02', line: 183, clause: '武曲性剛果決，心直無毒，形小聲高而量大，有毛發之異', kind: 'OPENING',
        gloss: 'Vũ Khúc tính cứng rắn, quả quyết; lòng thẳng không độc; dáng nhỏ, tiếng cao mà độ lượng lớn; tóc lông có điểm khác thường.', valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING: temperament and physique; no cát/hung verdict word.', domains: ['CHARACTER'],
        condition: and(sp(VK), scope1(VK)), slots: openingSlots(VK, null, ['Thìn', 'Tuất']) }),
    vk('03a', { plan: 'M3B1-vu_khuc-03', part: 'a', line: 183, clause: '最喜甲己生人福厚', kind: 'STEM',
        gloss: 'Hợp nhất người sinh năm Giáp, Kỷ: phúc dày.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 福厚', domains: ['FORTUNE'],
        notes: 'A stem-keyed clause of the opening prose (not a generic opening): no SCOPE-1. Prose: EX-4 (table scope) not applied.',
        condition: and(sp(VK), stem(['Giáp', 'Kỷ'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'male', palaces: [M({ mainHas: [VK] })], stemIn: ['Giáp', 'Kỷ'] }, expect: 'APPLIES', why: 'Male chart (no female-only peer is live), Vũ Khúc in Mệnh, stem Giáp or Kỷ.' },
            { id: 'pos_female', slot: 'positive', req: { sex: 'female', palaces: [M({ mainHas: [VK] })], stemIn: ['Giáp', 'Kỷ'] }, expect: 'CONTESTED', why: 'Female chart: J2:195 (:17, 衣祿…終有破) is a live contradicts peer.' },
            { id: 'neg_stem', slot: 'negative', req: { palaces: [M({ mainHas: [VK] })], stemIn: notIn(STEMS, ['Giáp', 'Kỷ']) }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Giáp/Kỷ.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], stemIn: ['Giáp', 'Kỷ'], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' }] }),
    vk('03b', { plan: 'M3B1-vu_khuc-03', part: 'b', line: 183, clause: '入廟與昌曲同行，則出將入相，武職最旺，文人多學多能', kind: 'GRADE_MEETING',
        gloss: 'Nhập miếu mà cùng đi với Văn Xương, Văn Khúc thì ra ngoài làm tướng, vào triều làm tể tướng; võ chức thịnh nhất; người văn thì học rộng tài nhiều.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 出將入相, 武職最旺', domains: ['OFFICE', 'STATUS', 'VOCATION'],
        notes: '入廟: brightness (D-1). 昌曲 is a pair list read disjunctively (DSP-12; PAIR_CONJUNCTIVE is inadmissible for 昌曲, A2). 同行 names no zone (DSP-64).',
        condition: and(sp(VK), bright(VK, ['M']), tag(or(Z('tptc', ['van_xuong']), Z('tptc', ['van_khuc'])),
            { id: 'DSP-12', inadmissible: { PAIR_CONJUNCTIVE: '昌曲 is not a DSP-12 alternative list (A2: 左右 or 空劫 only)' } },
            { id: 'DSP-64', alts: { ZONE_TAM_HOP: or(Z('tam_hop', ['van_xuong']), Z('tam_hop', ['van_khuc'])), ZONE_HOST: or(sp('van_xuong'), sp('van_khuc')) } })),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [VK] })], zoneHasAny: ['van_xuong', 'van_khuc'] }, expect: 'UNRESOLVED', why: 'Xương or Khúc in the zone: the brightness leaf is UNRESOLVED (D-1).' },
            { id: 'neg_nozone', slot: 'negative', req: { palaces: [M({ mainHas: [VK] })], zoneLacks: ['van_xuong', 'van_khuc'] }, expect: 'DOES_NOT_APPLY', why: 'Neither Xương nor Khúc in the zone: NO_MATCH masks the brightness leaf.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' }] }),
    vk('04a', { plan: 'M3B1-vu_khuc-04', part: 'a', line: 183, clause: '會貪遇火化吉為上格', kind: 'MEETING',
        gloss: 'Hội Tham Lang, gặp Hỏa Tinh thì hóa cát, là thượng cách.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 化吉為上格', domains: ['STATUS', 'FORTUNE'],
        notes: '化吉 is read as "turns auspicious" (the verdict), not as a Tứ Hóa. Two verbs with one object each: both are required (source-stated); one DSP-64 zone choice covers both. The next clause (丙丁庚辛壬癸中格斷) runs against it for six stems: own-entry tail exclusion (EX-1).',
        condition: and(sp(VK), meetBoth()),
        exclusion: tag(stem(['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý']), { id: 'EX-1' }),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'male', palaces: [M({ mainHas: [VK, 'tham_lang'], has: ['hoa_tinh'] })], stemIn: ['Giáp', 'Ất', 'Mậu', 'Kỷ'] }, expect: 'APPLIES', why: 'Male (the female-only :17 peer is not live), Vũ Tham in Mệnh with Hỏa Tinh, stem Giáp, Ất, Mậu or Kỷ: MATCH under every zone reading; the EX-1 stems do not fire.' },
            { id: 'excl_stem', slot: 'unresolved', req: { sex: 'male', palaces: [M({ mainHas: [VK, 'tham_lang'], has: ['hoa_tinh'] })], stemIn: ['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'EXCLUDED', decisive: ['EX-1'], why: 'One of the six stems: the 中格 tail excludes it (EX-1); NO_TAIL would give APPLIES.' },
            { id: 'neg_nohoa', slot: 'negative', req: { palaces: [M({ mainHas: [VK] })], zoneLacks: ['hoa_tinh'] }, expect: 'DOES_NOT_APPLY', why: 'No Hỏa Tinh in the zone.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' }] }),
    vk('04b', { plan: 'M3B1-vu_khuc-04', part: 'b', line: 183, clause: '丙丁庚辛壬癸中格斷', kind: 'STEM_TAIL',
        gloss: '[ATT-CONT: cùng điều kiện hội Tham Lang, gặp Hỏa Tinh] người sinh năm Bính, Đinh, Canh, Tân, Nhâm, Quý thì đoán là trung cách.', valence: 'MIXED', valenceBasis: 'B3_ENCODING: 中格 is a middle grade, neither cát nor hung.', domains: ['STATUS'],
        notes: 'Continues 會貪遇火 (ATT-CONT).',
        condition: and(sp(VK), carried(meetBoth(), VK), stem(['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [VK, 'tham_lang'], has: ['hoa_tinh'] })], stemIn: ['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'APPLIES', why: 'Vũ Tham with Hỏa Tinh in Mệnh, one of the six stems.' },
            { id: 'unres_indep', slot: 'unresolved', req: { palaces: [M({ mainHas: [VK] })], zoneLacks: ['tham_lang'], stemIn: ['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'DOES_NOT_APPLY', decisive: ['ATT-CONT'], why: 'Tham Lang outside the zone: the carried condition fails; under INDEPENDENT it would APPLY.' },
            { id: 'neg_stem', slot: 'negative', req: { palaces: [M({ mainHas: [VK, 'tham_lang'], has: ['hoa_tinh'] })], stemIn: ['Giáp', 'Ất', 'Mậu', 'Kỷ'] }, expect: 'DOES_NOT_APPLY', why: 'Stem outside the six.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK], stemIn: ['Bính', 'Đinh', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' }] }),
    vk('05a', { plan: 'M3B1-vu_khuc-05', part: 'a', line: 183, clause: '與府相梁月祿馬會主貴', kind: 'MEETING', reachabilityNote: 'RB-W1A-02',
        gloss: 'Hội với Thiên Phủ, Thiên Tướng, Thiên Lương, Thái Âm, sao Lộc, Thiên Mã thì chủ quý.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 主貴', domains: ['STATUS'],
        notes: 'Reachability (RB-W1A-02): Thiên Lương (f+5) and Thái Âm (f+1) are always an odd number of branches from Vũ Khúc (z−4), so neither is ever in its palace, opposite or trines; the quorum is decided by Thiên Phủ, Thiên Tướng, 祿 and Thiên Mã only. 會 + list: DSP-59 quorum, DSP-64 zone. Bare 祿 is Lộc Tồn or Hóa Lộc (either; the DSP-65 intersection rule is for 權祿 only); Hóa Lộc is read from the chart and is school-bound (SCH.TU_HOA).',
        condition: and(sp(VK), meetQ(['thien_phu', 'thien_tuong', 'thien_luong', 'thai_am', ['loc_ton', 'hoa_loc'], 'thien_ma'])),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'male', palaces: [M({ mainHas: [VK] })], zoneCountMin: { ids: ['thien_phu', 'thien_tuong', 'thien_luong', 'thai_am', 'thien_ma'], n: 2 } }, expect: 'APPLIES_UNDER_CONVENTION', why: 'Two or more of the list in the zone: MATCH under DSP-59; ALL_MEMBERS or ZONE_HOST would give DOES_NOT_APPLY.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' },
            { id: 'neg_opposite', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeHas: [VK] }, expect: 'DOES_NOT_APPLY', why: 'Vũ Khúc opposite, not in Mệnh.' }] }),
    vk('05b', { plan: 'M3B1-vu_khuc-05', part: 'b', line: 183, clause: '西北生人為福', kind: 'BIRTHPLACE',
        gloss: 'Người sinh ở phương Tây Bắc thì được phúc.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 為福', domains: ['FORTUNE'],
        notes: 'Birthplace region is not chart data: predicate birthplace_region needs a birth-place input and a region rule; it stays UNRESOLVED.',
        condition: and(sp(VK), need('birthplace_region')),
        slots: hostSlots(VK, null, 'UNRESOLVED', 'Vũ Khúc in Mệnh: the birthplace leaf is not computable.') }),
    vk('05c', { plan: 'M3B1-vu_khuc-05', part: 'c', line: 183, clause: '東南生人平常', kind: 'BIRTHPLACE',
        gloss: 'Người sinh ở phương Đông Nam thì bình thường.', valence: 'NEUTRAL', valenceBasis: 'SOURCE_VERDICT: 平常 (ordinary)', domains: ['FORTUNE'],
        notes: 'As :05b.', condition: and(sp(VK), need('birthplace_region')),
        slots: hostSlots(VK, null, 'UNRESOLVED', 'Vũ Khúc in Mệnh: the birthplace leaf is not computable.') }),
    vk('06a', { plan: 'M3B1-vu_khuc-06', part: 'a', line: 183, clause: '陷地巧藝之人及僧道', kind: 'GRADE',
        gloss: 'Ở hãm địa là người khéo tay nghề, hoặc tăng đạo.', valence: 'NEUTRAL', valenceBasis: 'B3_ENCODING: a vocation; no cát/hung verdict word.', domains: ['VOCATION'],
        condition: and(sp(VK), bright(VK, ['H'])),
        slots: hostSlots(VK, null, 'UNRESOLVED', 'Vũ Khúc in Mệnh: brightness H is UNRESOLVED (D-1).') }),
    vk('06b', { plan: 'M3B1-vu_khuc-06', part: 'b', line: 183, clause: '更遇廉貞破軍羊忌空劫沖破下局，破家敗祖', kind: 'GRADE_MEETING',
        gloss: '[ATT-CONT: tiếp điều kiện hãm địa] lại gặp Liêm Trinh, Phá Quân, Kình Dương, Hóa Kỵ, Địa Không, Địa Kiếp xung phá thì là hạ cục, phá nhà bại tổ.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 下局, 破家敗祖', domains: ['STATUS', 'KIN', 'PROPERTY'],
        notes: '更 continues 陷地 (ATT-CONT). 遇…沖破 + list: DSP-59/DSP-64. 忌 = Hóa Kỵ (SCH.TU_HOA, D-3). 空劫 is a pair: disjunctive (DSP-12) with PAIR_CONJUNCTIVE recorded. Liêm Trinh is always in Vũ Khúc\'s tam hợp, so the list always has at least one member in the zone.',
        condition: and(sp(VK), carried(bright(VK, ['H']), VK), meetQ(['liem_trinh', 'pha_quan', 'kinh_duong', 'hoa_ky', 'dia_khong', 'dia_kiep'], { conj: ['liem_trinh', 'pha_quan', 'kinh_duong', 'hoa_ky', { all: ['dia_khong', 'dia_kiep'] }] })),
        slots: [
            { id: 'pos', slot: 'positive', req: { palaces: [M({ mainHas: [VK] })], zoneCountMin: { ids: ['pha_quan', 'kinh_duong', 'hoa_ky', 'dia_khong', 'dia_kiep'], n: 1 } }, expect: 'UNRESOLVED', why: 'Liêm Trinh plus at least one more in the zone: quorum MATCH; the carried brightness leaf is UNRESOLVED (D-1).' },
            { id: 'unres_one', slot: 'unresolved', req: { palaces: [M({ mainHas: [VK] })], zoneCountMax: { ids: ['pha_quan', 'kinh_duong', 'hoa_ky', 'dia_khong', 'dia_kiep'], n: 0 } }, expect: 'UNRESOLVED', why: 'Only Liêm Trinh in the zone: the DSP-11 single-member arm is UNRESOLVED.' },
            { id: 'neg_absent', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' },
            { id: 'neg_opposite', slot: 'negative', req: { palaces: [M({ mainLacks: [VK] })], oppositeHas: [VK] }, expect: 'DOES_NOT_APPLY', why: 'Vũ Khúc opposite, not in Mệnh.' }] }),
    vk('07a', { plan: 'M3B1-vu_khuc-07', part: 'a', line: 183, clause: '女命入廟權貴', kind: 'GRADE',
        gloss: 'Nữ mệnh nhập miếu thì có quyền quý.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 權貴', domains: ['STATUS'],
        notes: '女命 is written in the prose: the sex leaf is source-stated (not a DSP-58 header gate). 入廟: D-1.',
        condition: and(sex('female'), sp(VK), bright(VK, ['M'])),
        slots: hostSlots(VK, 'female', 'UNRESOLVED', 'Female, Vũ Khúc in Mệnh: brightness M is UNRESOLVED (D-1).') }),
    vk('07b', { plan: 'M3B1-vu_khuc-07', part: 'b', line: 183, clause: '陷地值殺孤單，刑夫克子兼且不正', kind: 'GRADE_TAIL',
        gloss: '(Nữ mệnh) ở hãm địa gặp sát tinh thì cô đơn, hình chồng khắc con, lại thêm không chính đính.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 孤單, 刑夫克子, 不正', domains: ['KIN', 'MARRIAGE', 'CHILDREN', 'MORALITY'],
        kinRole: 'SPOUSE_AND_CHILDREN',
        notes: 'Continues 女命 (J2:183) and names the husband (刑夫): female gate under RD-10 (alternative NO_SEX_GATE). 陷地: D-1. 殺: RU.UNDEFINED_SET. Rule G.',
        condition: and(husbandGate(VK), sp(VK), bright(VK, ['H']), U('RU.UNDEFINED_SET', '殺')),
        slots: hostSlots(VK, 'female', 'UNRESOLVED', 'Female, Vũ Khúc in Mệnh: brightness and 殺 are open.') }),
    vk('08', { plan: 'M3B1-vu_khuc-08', line: 184, clause: '子午宮旺地，與天府同度，丁己庚生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Tí Ngọ, vượng địa, cùng cung Thiên Phủ: người sinh năm Đinh, Kỷ, Canh là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: `${SEAT_LABEL} DSP-22: the Thiên Phủ entry (J2:238 子午宮與武曲同度，丁己癸生人為福，財官格) gives the pair other stems; each line is its own unit.`, ex4Lines: VK_EX4_LINES,
        existingEncoding: { candidateId: 'CSI-v1-thien_phu-menh-10', relation: 'SAME_LOCATOR', note: 'J2:184 is the primary locator of CSI-v1-thien_phu-menh-10 (starId thien_phu, sourceEntry vu_khuc). Its exclusion uses the Thiên Phủ counter-verses (J2:237/244/246); this unit uses the Vũ Khúc entry\'s own (EX-4). Migrate, do not encode twice.' },
        condition: and(sp(VK), branch(['Tí', 'Ngọ']), pair(VK, 'thien_phu'), stem(['Đinh', 'Kỷ', 'Canh'])), exclusion: VK_EX4(),
        slots: tableSlots(VK, ['Tí', 'Ngọ'], ['Đinh', 'Kỷ', 'Canh'], 'thien_phu', 'UNRESOLVED', EX4_POS) }),
    vk('09', { plan: 'M3B1-vu_khuc-09', line: 185, clause: '卯酉宮利益，與七殺同度，乙辛生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Mão Dậu, lợi địa, cùng cung Thất Sát: người sinh năm Ất, Tân là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: SEAT_LABEL, ex4Lines: VK_EX4_LINES,
        condition: and(sp(VK), branch(['Mão', 'Dậu']), pair(VK, 'that_sat'), stem(['Ất', 'Tân'])), exclusion: VK_EX4(),
        slots: tableSlots(VK, ['Mão', 'Dậu'], ['Ất', 'Tân'], 'that_sat', 'UNRESOLVED', EX4_POS) }),
    vk('10', { plan: 'M3B1-vu_khuc-10', line: 186, clause: '寅申宮得地，與天相同度，丁己甲庚生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Dần Thân, đắc địa, cùng cung Thiên Tướng: người sinh năm Đinh, Kỷ, Giáp, Canh là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: SEAT_LABEL, ex4Lines: VK_EX4_LINES,
        condition: and(sp(VK), branch(['Dần', 'Thân']), pair(VK, 'thien_tuong'), stem(['Đinh', 'Kỷ', 'Giáp', 'Canh'])), exclusion: VK_EX4(),
        slots: tableSlots(VK, ['Dần', 'Thân'], ['Đinh', 'Kỷ', 'Giáp', 'Canh'], 'thien_tuong', 'UNRESOLVED', EX4_POS) }),
    vk('11', { plan: 'M3B1-vu_khuc-11', line: 187, clause: '巳亥宮和平，與破軍同度，壬戊生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Tị Hợi, bình hòa, cùng cung Phá Quân: người sinh năm Nhâm, Mậu là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: `${SEAT_LABEL} Rule E: same palace as the Phá Quân line J2:374 (巳亥宮與武曲同度，戊生人福厚), same direction for Mậu (SHOWN_TOGETHER); J2:367 與文曲同度一生貧士 runs against it (DSP-61 pattern, proposed).`, ex4Lines: VK_EX4_LINES,
        condition: and(sp(VK), branch(['Tị', 'Hợi']), pair(VK, 'pha_quan'), stem(['Nhâm', 'Mậu'])), exclusion: VK_EX4(),
        slots: tableSlots(VK, ['Tị', 'Hợi'], ['Nhâm', 'Mậu'], 'pha_quan', 'UNRESOLVED', EX4_POS) }),
    vk('12', { plan: 'M3B1-vu_khuc-12', line: 188, clause: '辰戌宮入廟，甲乙生人財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Thìn Tuất, miếu địa: người sinh năm Giáp, Ất là cách tài quan.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財官格', domains: ['WEALTH', 'OFFICE'],
        notes: SEAT_LABEL, ex4Lines: VK_EX4_LINES,
        condition: and(sp(VK), branch(['Thìn', 'Tuất']), stem(['Giáp', 'Ất'])), exclusion: VK_EX4(),
        slots: [...tableSlots(VK, ['Thìn', 'Tuất'], ['Giáp', 'Ất'], null, 'UNRESOLVED', EX4_POS), { id: 'pos_female', slot: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Thìn', 'Tuất'], mainHas: [VK] })], stemIn: ['Giáp', 'Ất'] }, expect: 'UNRESOLVED', decisive: ['ATT-CONT', 'EX-4'], why: 'Female chart with Kình Dương in Mệnh: UNRESOLVED today (EX-4). ATT-CONT is also decisive: under INDEPENDENT the J2:183 更遇 arm fires on the host Kình Dương and the row is EXCLUDED. Under the D-1 seat-label alternative the exclusion is NO_MATCH and the J2:195 peer (:17) makes it CONTESTED (recorded in alternatives).' }] }),
    vk('13', { plan: 'M3B1-vu_khuc-13', line: 189, clause: '丑未宮入廟，與貪狼同度，戊辛生人大貴財官格', kind: 'TABLE_ROW', labelPrecedent: true,
        gloss: 'Cung Sửu Mùi, miếu địa, cùng cung Tham Lang: người sinh năm Mậu, Tân là cách tài quan đại quý.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 大貴財官格', domains: ['WEALTH', 'OFFICE', 'STATUS'],
        sourceStrength: { wording: '大貴', gloss: 'đại quý' },
        notes: SEAT_LABEL, ex4Lines: VK_EX4_LINES,
        condition: and(sp(VK), branch(['Sửu', 'Mùi']), pair(VK, 'tham_lang'), stem(['Mậu', 'Tân'])), exclusion: VK_EX4(),
        slots: tableSlots(VK, ['Sửu', 'Mùi'], ['Mậu', 'Tân'], 'tham_lang', 'UNRESOLVED', EX4_POS) }),
    vk('14', { plan: 'M3B1-vu_khuc-14', line: 191, clause: '武曲守命化為權，吉曜來臨福壽全，誌氣崢嶸多出眾，超凡入聖向人前', kind: 'TU_HOA',
        gloss: '(Nam mệnh) Vũ Khúc thủ Mệnh hóa Quyền, lại có cát tinh đến thì phúc thọ vẹn toàn; chí khí cao vời, nhiều phần xuất chúng, vượt phàm nhập thánh, đứng trước người.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 福壽全, 出眾', domains: ['FORTUNE', 'LONGEVITY', 'CHARACTER', 'STATUS'],
        notes: 'Male gate (header J2:190). 化為權: tu_hoa leaf (D-3). 吉曜 is an undefined set (RU.UNDEFINED_SET).',
        condition: and(sex('male'), sp(VK), tuHoa(VK, 'hoa_quyen'), U('RU.UNDEFINED_SET', '吉曜')),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'male', palaces: [M({ mainHas: [VK] })], stemIn: ['Canh'] }, expect: 'UNRESOLVED', why: 'Male, Vũ Khúc in Mệnh, Canh year (Vũ Khúc Hóa Quyền in every registered table): the 吉曜 placeholder is UNRESOLVED.' },
            { id: 'neg_stem', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [VK] })], stemIn: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu'] }, expect: 'DOES_NOT_APPLY', why: 'No table gives Vũ Khúc Quyền for this stem.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [VK] })], stemIn: ['Canh'] }, expect: 'DOES_NOT_APPLY', why: 'Female chart.' }] }),
    vk('15a', { plan: 'M3B1-vu_khuc-15', part: 'a', line: 192, clause: '武曲之星守命宮，吉星守照始榮昌', kind: 'UNDEFINED_SET',
        gloss: '(Nam mệnh) Sao Vũ Khúc thủ cung Mệnh, có cát tinh thủ chiếu mới vinh hiển.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 榮昌', domains: ['FORTUNE', 'STATUS'],
        notes: 'Male gate. 吉星 is an undefined set; 守照 (host and 照 zone) is not defined either (ZHAO-ZONE). Placeholder.',
        condition: and(sex('male'), sp(VK), U('RU.UNDEFINED_SET', '吉星守照')),
        slots: hostSlots(VK, 'male', 'UNRESOLVED', 'Male, Vũ Khúc in Mệnh: the 吉星 placeholder is UNRESOLVED.') }),
    vk('15b', { plan: 'M3B1-vu_khuc-15', part: 'b', line: 192, clause: '若加耗殺來沖破，任是財多畢竟空', kind: 'UNDEFINED_SET',
        gloss: '(Nam mệnh) Nếu thêm hao, sát đến xung phá thì dù tiền nhiều rốt cuộc cũng không.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 財多畢竟空', domains: ['WEALTH'],
        notes: 'Male gate. 耗 (大耗, 小耗 or 破軍化耗) and 殺 are open sets (RU.UNDEFINED_SET).',
        condition: and(sex('male'), sp(VK), U('RU.UNDEFINED_SET', '耗殺')),
        slots: hostSlots(VK, 'male', 'UNRESOLVED', 'Male, Vũ Khúc in Mệnh: the 耗殺 placeholder is UNRESOLVED.') }),
    vk('16a', { plan: 'M3B1-vu_khuc-16', part: 'a', line: 194, clause: '女人武曲命中逢，天府加之誌氣雄', kind: 'CO_STAR_VARIANT',
        gloss: '(Nữ mệnh) Đàn bà gặp Vũ Khúc ở Mệnh, thêm Thiên Phủ thì chí khí hùng mạnh.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 誌氣雄', domains: ['CHARACTER'],
        notes: 'Female gate (header J2:193; 女人 also written). 加之 is a bare 加: host gate (B3-ADJ-v1-016); Thiên Phủ shares Vũ Khúc\'s palace only at Tí/Ngọ.',
        condition: and(sex('female'), sp(VK), addGate('thien_phu')),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'female', palaces: [M({ mainHas: [VK, 'thien_phu'] })] }, expect: 'CONTESTED', why: 'Female, Vũ Phủ in Mệnh: MATCH; J2:195 (:17) is a live contradicts peer on female charts.' },
            { id: 'unres_opposite', slot: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: [VK], mainLacks: ['thien_phu'] })], oppositeHas: ['thien_phu'] }, expect: 'DOES_NOT_APPLY', decisive: ['B3-ADJ-v1-016'], why: 'Thiên Phủ opposite only: host gate NO_MATCH; HOST_PLUS_OPPOSITE gives UNRESOLVED.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [VK, 'thien_phu'] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_nophu', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [VK], mainLacks: ['thien_phu'] })], oppositeLacks: ['thien_phu'] }, expect: 'DOES_NOT_APPLY', why: 'No Thiên Phủ in Mệnh or opposite.' }] }),
    vk('16b', { plan: 'M3B1-vu_khuc-16', part: 'b', line: 194, clause: '左右祿存相逢聚，富貴雙全美無窮', kind: 'MEETING',
        gloss: '(Nữ mệnh) [ATT-CONT: tiếp điều kiện có Thiên Phủ] Tả Phù, Hữu Bật, Lộc Tồn cùng hội tụ thì giàu sang vẹn cả hai, tốt đẹp vô cùng.', valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 富貴雙全', domains: ['WEALTH', 'STATUS'],
        notes: 'Continues the 天府 hemistich (ATT-CONT, the narrower reading: PVE). 相逢聚 + list: DSP-59/DSP-64; 左右 is a DSP-12 pair (PAIR_CONJUNCTIVE recorded).',
        condition: and(sex('female'), sp(VK), carried(addGate('thien_phu'), VK), meetQ(['ta_phu', 'huu_bat', 'loc_ton'], { conj: [{ all: ['ta_phu', 'huu_bat'] }, 'loc_ton'] })),
        slots: [
            { id: 'pos', slot: 'positive', req: { sex: 'female', palaces: [M({ mainHas: [VK, 'thien_phu'] })], zoneCountMin: { ids: ['ta_phu', 'huu_bat', 'loc_ton'], n: 2 } }, expect: 'CONTESTED', why: 'Female, Vũ Phủ, two or more of Tả, Hữu, Lộc Tồn in the zone: MATCH under DSP-59; J2:195 (:17) is a live contradicts peer.' },
            { id: 'unres_indep', slot: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: [VK], mainLacks: ['thien_phu'] })], oppositeLacks: ['thien_phu'], zoneCountMin: { ids: ['ta_phu', 'huu_bat', 'loc_ton'], n: 2 } }, expect: 'DOES_NOT_APPLY', decisive: ['ATT-CONT'], why: 'No Thiên Phủ: the carried condition fails; under INDEPENDENT the meeting would decide.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ mainHas: [VK, 'thien_phu'] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_nozone', slot: 'negative', req: { sex: 'female', palaces: [M({ mainHas: [VK, 'thien_phu'] })], zoneCountMax: { ids: ['ta_phu', 'huu_bat', 'loc_ton'], n: 0 } }, expect: 'DOES_NOT_APPLY', why: 'None of the three in the zone.' }] }),
    vk('17', { plan: 'M3B1-vu_khuc-17', line: 195, clause: '將星一宿最剛強，女命逢之性異常，衣祿滔滔終有破，不然壽夭或兇亡', kind: 'OPENING',
        gloss: '(Nữ mệnh) Tướng tinh (Vũ Khúc) cứng mạnh nhất; nữ mệnh gặp thì tính khác thường; áo cơm dồi dào nhưng rốt cuộc cũng hao phá, bằng không thì yểu thọ hoặc chết dữ.', valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT: 終有破, 壽夭, 兇亡', domains: ['CHARACTER', 'WEALTH', 'LONGEVITY', 'DEATH'],
        healthStatus: 'TRADITIONAL_SYMBOLIC_NOT_MEDICAL',
        notes: 'Female gate (header J2:193; 女命 also written). 將星 is Vũ Khúc by the heading. A host-level verdict with no trigger: an opening (SCOPE-1). It names no counter-condition, so it is not an EX-4 exclusion; it is a Rule E contradicts peer of the favourable Vũ Khúc lines on female charts (proposed). Rule G: never a mortality prediction.',
        condition: and(sex('female'), sp(VK), scope1(VK)),
        slots: [
            { id: 'pos_solo', slot: 'positive', req: { sex: 'female', palaces: [M({ main: [VK] })] }, expect: 'CONTESTED', why: 'Female, Vũ Khúc alone (Thìn/Tuất): MATCH; :07a (女命入廟權貴) is UNRESOLVED on every female chart with Vũ Khúc in Mệnh, a live peer.' },
            { id: 'unres_cohost', slot: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: [VK], mainCountMin: 2 })] }, expect: 'UNRESOLVED', why: 'A main co-host: SCOPE-1 is UNRESOLVED and decisive.' },
            { id: 'neg_sex', slot: 'negative', req: { sex: 'male', palaces: [M({ main: [VK] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart.' },
            { id: 'neg_absent', slot: 'negative', req: { sex: 'female', palaces: [M({ mainLacks: [VK] })], oppositeLacks: [VK] }, expect: 'DOES_NOT_APPLY', why: 'No Vũ Khúc in Mệnh.' }] })
];

// ---------------------------------------------------------------- Rule E relations (contract §6.3, Amendment A3)
// PROPOSED by this packet unless a SPECS dispute already records the pair. Not ruled by R-P1-2. LIVE_PEER relations
// change results (§7.1 row 6); SHOWN_TOGETHER and NONE do not.
const R = (left, right, type, peerEffect, basis, status = 'PROPOSED_W1A') => ({ left: `P2M3:${left}`, right: `P2M3:${right}`, type, peerEffect, status, basis });
export const RELATIONS = [
    R('pha_quan:menh:04c', 'pha_quan:menh:16', 'contradicts', 'LIVE_PEER', 'DSP-61 (SOURCE_CONFLICT, OPEN): J2:367 一生貧士 against the Tử–Phá 財官格 line J2:372.', 'DSP-61'),
    R('pha_quan:menh:04c', 'pha_quan:menh:07', 'contradicts', 'LIVE_PEER', 'DSP-61 pattern within J2:367: 富貴不小 (Tử Phá seats) against 一生貧士. SPECS records DSP-61 against CSI-v1-tu_vi-menh-25, which cites J2:367 as restating evidence.'),
    R('pha_quan:menh:04c', 'pha_quan:menh:05', 'contradicts', 'LIVE_PEER', 'Extension of DSP-61 (flagged): 位至三公 at Tí/Ngọ against 一生貧士.'),
    R('pha_quan:menh:04c', 'pha_quan:menh:17', 'contradicts', 'LIVE_PEER', 'Extension of DSP-61 (flagged): 財官格 at Dần/Thân against 一生貧士.'),
    R('pha_quan:menh:04c', 'vu_khuc:menh:11', 'contradicts', 'LIVE_PEER', 'Extension of DSP-61 to the co-host line (flagged): Vũ Phá at Tị/Hợi 財官格 (J2:187) against J2:367 一生貧士; Rule E covers different stars in one palace.'),
    R('pha_quan:menh:19', 'pha_quan:menh:21a', 'contradicts', 'LIVE_PEER', 'Same 男命 heading: J2:376 入廟英雄不可當 against J2:378 破軍一曜最難當.'),
    R('pha_quan:menh:23', 'pha_quan:menh:24a', 'contradicts', 'LIVE_PEER', 'Same 女命 heading: J2:381 子午 福壽昌 against J2:382 破軍女命不宜逢.'),
    R('pha_quan:menh:06', 'pha_quan:menh:12', 'qualifies', 'SHOWN_TOGETHER', 'J2:367 narrows J2:369 (子午, 丙戊) to the Dần years with a harsher verdict; same direction.'),
    R('pha_quan:menh:07', 'pha_quan:menh:16', 'supports', 'SHOWN_TOGETHER', 'Same direction for Bính/Mậu at Sửu/Mùi with Tử Vi; same witness family (SAME_FAMILY: not corroboration).'),
    R('pha_quan:menh:18', 'vu_khuc:menh:11', 'supports', 'SHOWN_TOGETHER', 'Vũ Phá at Tị/Hợi: J2:374 (戊 福厚) and J2:187 (壬戊 財官格) agree in direction for Mậu; the other stem is silence (DSP-22 practice). Same family.'),
    R('vu_khuc:menh:04b', 'vu_khuc:menh:04a', 'qualifies', 'NONE', 'Encoded as the EX-1 exclusion of :04a (the six stems).'),
    ...['03a', '03b', '04a', '05a', '07a', '08', '09', '10', '11', '12', '13', '16a', '16b'].map((n) => R('vu_khuc:menh:17', `vu_khuc:menh:${n}`, 'contradicts', 'LIVE_PEER', 'J2:195 (女命, 衣祿滔滔終有破，不然壽夭或兇亡) against a favourable Vũ Khúc Mệnh line; the gate makes it live on female charts only.'))
];
// Peers in cells this packet does not author (Rule E, for the later waves). Not evaluated here.
export const EXTERNAL_PEERS = [
    { unit: 'P2M3:pha_quan:menh:16', peer: 'CSI-v1-tu_vi-menh-25', kind: 'SAME_LOCATOR', note: 'J2:372 primary locator (existing SPECS candidate).' },
    { unit: 'P2M3:pha_quan:menh:16', peer: 'CSI-v1-tu_vi-menh-09', kind: 'DSP-22', note: 'J2:134 (Tử Vi table, same pair, stems 乙己甲庚丁壬).' },
    { unit: 'P2M3:pha_quan:menh:04c', peer: 'CSI-v2-tu_vi-menh-01', kind: 'SAME_LOCATOR_NARROWER', note: 'J2:367 primary locator, encoded for Tử Phá at Sửu/Mùi only.' },
    { unit: 'P2M3:pha_quan:menh:04c', peer: 'CSI-v1-tu_vi-menh-09', kind: 'DSP-61', note: 'Recorded by DSP-61.' },
    { unit: 'P2M3:pha_quan:menh:13', peer: 'menh:liem_trinh J2:221', kind: 'CO_HOST_LINE', note: 'Liêm Trinh table, 卯酉宮和平 with Phá Quân (plan M3B1-liem_trinh-17, Ất Tân Quý): same seat, same stems, same direction.' },
    { unit: 'P2M3:pha_quan:menh:14', peer: 'menh:liem_trinh J2:221', kind: 'CO_HOST_LINE', note: 'Disjoint stems (Giáp Canh Bính vs Ất Tân Quý): no interaction.' },
    { unit: 'P2M3:vu_khuc:menh:08', peer: 'CSI-v1-thien_phu-menh-10', kind: 'SAME_LOCATOR', note: 'J2:184 primary locator (existing SPECS candidate).' },
    { unit: 'P2M3:vu_khuc:menh:08', peer: 'J2:238 (Thiên Phủ table)', kind: 'DSP-22', note: '子午宮與武曲同度，丁己癸生人為福，財官格.' },
    { unit: 'P2M3:vu_khuc:menh:09', peer: 'menh:that_sat J2:351', kind: 'CO_HOST_LINE', note: 'Thất Sát table 卯酉宮旺地 with Vũ Khúc (plan M3B1-that_sat-11, Ất Tân).' },
    { unit: 'P2M3:vu_khuc:menh:10', peer: 'menh:thien_tuong J2:318', kind: 'CO_HOST_LINE', note: 'Thiên Tướng table 寅申宮入廟 with Vũ Khúc (plan M3B1-thien_tuong-11, Đinh Giáp Canh).' },
    { unit: 'P2M3:vu_khuc:menh:13', peer: 'menh:tham_lang J2:274', kind: 'CO_HOST_LINE', note: 'Tham Lang table, the Vũ Tham seat (DSP-22 family).' }
];

export const RESEARCH_BLOCKERS = [
    { id: 'RB-W1A-02', kind: 'PARTIAL_REACHABILITY', units: ['P2M3:vu_khuc:menh:05a'], clause: 'J2:183 與府相梁月祿馬會主貴',
        problem: 'Thiên Lương sits at f+5 and Thái Âm at f+1, Vũ Khúc at z−4 with f = 4−z: the offsets 13−2z and 9−2z are odd, so neither star is ever in the palace of Vũ Khúc, its opposite or its trines. Two of the six named members can never count toward the meeting quorum.',
        effect: 'Not blocking: the unit is evaluable through Thiên Phủ, Thiên Tướng, 祿 and Thiên Mã. Whether 梁月 points to another zone (or another reading of 會) is a source question. The validator re-checks it on every witness chart.' },
    { id: 'RB-W1A-01', units: ['P2M3:pha_quan:menh:04b'], clause: 'J2:367 天梁天府能製其惡',
        problem: 'No relation is written, and no structural relation can hold: Thiên Phủ sits at f and Phá Quân at f+10, Thiên Lương at f+5 (Thiên Phủ group offsets), so neither star is ever in Phá Quân\'s palace, opposite, trines or flanks. Checked on the engine sweep recorded in witnesses.json (reachability).',
        effect: 'The clause cannot be encoded as a placement condition. It may be a star-nature statement (STAR_IDENTITY) rather than a Mệnh reading; that is a source question.' }
];

// Clauses of the located passages that are not authored as STAR_PLACEMENT units, with the reason.
export const NOT_AUTHORED = [
    { plan: 'M3B1-pha_quan-01', line: 367, clause: '破軍水，北鬥化耗星，主妻子、奴仆', reason: 'STAR_IDENTITY: element, 化耗 and 主 (governs) 妻子/奴仆. "Governs" is not "occupies" (contract §3.2): a star attribute, not a Mệnh placement reading.' },
    { plan: 'M3B1-vu_khuc-01', line: 183, clause: '武曲金，北鬥化財，為財帛主', reason: 'STAR_IDENTITY: element, 化財 and 為財帛主 (governs Tài Bạch), contract §3.2.' },
    { plan: null, line: 366, clause: '破軍', reason: 'Heading line (J2:366); no clause.' },
    { plan: null, line: 182, clause: '武曲', reason: 'Heading line (J2:182); no clause.' },
    { plan: null, lines: [375, 380, 190, 193], reason: '男命 / 女命 headings: used as the source-stated sex gates of the verse units.' },
    { plan: null, lines: [383, 384, 385, 386], reason: '入限 verses (time limits, not natal): excluded by the plan and by the KRB35 record.' },
    { plan: null, lines: [196, 197, 198, 199], reason: '入限 verses (time limits, not natal): excluded by the plan and by the KRB25 record.' },
    { plan: null, lines: [741, 742], reason: 'KRB25-MENH-VU-KHUC also cites J2:741-742. These lines are in the Quan Lộc section (武曲入廟與昌曲左右同宮，武職崢嶸…), outside the Mệnh block: not a menh:vu_khuc clause (flagged for the ledger).' }
];

// Findings against the merged plan and ledger (research only; nothing frozen is changed). Severity is editorial triage.
export const FINDINGS = [
    { id: 'W1A-F01', severity: 'HIGH', topic: 'Existing encodings missed by the plan',
        finding: 'Two wave-1 "first clauses" are the primary locators of existing SPECS candidates: M3B1-pha_quan-16 (J2:372) = CSI-v1-tu_vi-menh-25 and M3B1-vu_khuc-08 (J2:184) = CSI-v1-thien_phu-menh-10. J2:367 一生貧士 is the primary locator of CSI-v2-tu_vi-menh-01 (Tử Phá only). The plan and the ledger list existing encodings by candidate starId; these candidates carry the co-host\'s starId (tu_vi, thien_phu) with sourceEntry pha_quan / vu_khuc, so menh:pha_quan and menh:vu_khuc show no existing encoding. The units here are authored for the cell anchor and marked existingEncoding; Codex must migrate the SPECS candidate (H-P1-3) and add the host anchor rather than encode a second unit on the same locator.',
        evidence: ['contextual-stars-v2/SPECS.json candidates CSI-v1-tu_vi-menh-25, CSI-v1-thien_phu-menh-10, CSI-v2-tu_vi-menh-01 (evidence role primary)', 'v3-m3-menh-batch-1/menh-batch.authored.json cells menh:pha_quan, menh:vu_khuc: existing.contextualSpecsCandidates is empty'] },
    { id: 'W1A-F02', severity: 'MEDIUM', topic: 'EX-4 makes the favourable table rows fail closed',
        finding: 'Under EX-4 (the SPECS precedent for Mệnh table candidates) each favourable table row takes its own entry\'s counter-conditions as its exclusion. Phá Quân J2:368 陷地加殺 (brightness and the undefined 殺 set) and Vũ Khúc J2:183 陷地…更遇廉貞… (brightness; Liêm Trinh is always in Vũ Khúc\'s tam hợp) are UNRESOLVED on every chart, so every favourable table row of both cells is UNRESOLVED today, with EX-4 decisive. The plan\'s expectation that DETERMINATE_SEAT_LABEL positives APPLY holds only under EX-4 NOT_EXCLUSION, or once D-1 and the 殺 set are decided. The unfavourable rows (pha_quan -12, -14) APPLY. This rests on D-1 reading the 陷 of those counter-conditions as a brightness leaf. Under the D-1 seat-label alternative (the host entry own table as the profile, recorded as SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE on every such unit) the outcome changes: Vũ Khúc J2:184-189 label no seat 陷, so female vu_khuc -08..-13 reach MATCH and are CONTESTED by J2:195 (male charts stay UNRESOLVED through J2:192 耗殺); Phá Quân labels only Mão/Dậu 陷 (J2:370), so female pha_quan -11, -15, -16, -17 APPLY (unless a DSP-61 peer is live), -13 is EXCLUDED (the J2:367 arm fires: Liêm Trinh is always in that seat), -18 at Tị/Hợi stays UNRESOLVED (no grade written), and male charts stay UNRESOLVED only through the J2:379 body-palace arm.',
        evidence: ['contextual-stars-v2/SPECS.json rules EX-4, EX-4-TD', 'v3-domain-rulings-p1/conventions.json EX-4'] },
    { id: 'W1A-F03', severity: 'MEDIUM', topic: 'Unreachable clause',
        finding: 'J2:367 天梁天府能製其惡 names no relation, and in standard placement neither Thiên Phủ nor Thiên Lương is ever in Phá Quân\'s palace, opposite, trines or flanks (RB-W1A-01; the validator re-checks it on a cast sweep).',
        evidence: ['RB-W1A-01'] },
    { id: 'W1A-F04', severity: 'MEDIUM', topic: 'DSP-61 is wider than recorded',
        finding: 'DSP-61 records J2:367 與文曲同度一生貧士 only against the Tử–Phá lines (J2:134, J2:372). The clause names no seat; it runs equally against J2:367 位至三公 and 富貴不小, the 財官格 row J2:373 and the co-host row J2:187 (Vũ Phá). Proposed here as contradicts relations (PROPOSED_W1A), not ruled. Criterion: a favourable line of the same Mệnh whose verdict is wealth or status (富貴, 財官格, 位至三公) at a seat where Phá Quân and Văn Khúc can share Mệnh; lines whose verdict is 福 or 利 only (-11, -13, -15, -18) are not related. Following the DSP-61 chosenForm (report both), J2:367 與文曲同度 is a Rule E peer, not an EX-4 exclusion; the DSP-61 alternative (an exclusion on the favourable lines) is not encoded.',
        evidence: ['SPECS.json DSP-61'] },
    { id: 'W1A-F05', severity: 'LOW', topic: 'Rows holding several conditions',
        finding: 'Eleven plan rows hold more than one condition and are split here (EDITORIAL_SPLIT): pha_quan -04 (4 units), -10 (2), -21 (3), -24 (2); vu_khuc -03, -04, -06, -07, -15, -16 (2 each), -05 (3).',
        evidence: ['units.mjs part fields'] },
    { id: 'W1A-F06', severity: 'LOW', topic: 'Seat label inside a verse',
        finding: 'J2:381 破軍子午為入廟 names the seat and labels it; it is encoded as a branch leaf under the seat-label precedent (the plan classed the row DECISION_DEPENDENT on D-1). J2:377 入廟廊 is 廟廊 (the court), not a grade, as the plan\'s flags already show.',
        evidence: ['J2:381', 'J2:377'] },
    { id: 'W1A-F07', severity: 'LOW', topic: 'Identity clauses',
        finding: 'M3B1-pha_quan-01 and M3B1-vu_khuc-01 state element, transformation and 主 (governs). They are STAR_IDENTITY facts (contract §3.2), not Mệnh placement units, and are not authored.',
        evidence: ['INTERPRETATION_DOMAIN_CONTRACT.md §3.2'] },
    { id: 'W1A-F08', severity: 'LOW', topic: 'Located passage outside Mệnh',
        finding: 'KRB25-MENH-VU-KHUC lists J2:741-742 among its sourceSpans; these lines are in the Quan Lộc section. They are not menh:vu_khuc clauses.',
        evidence: ['knowledge-first-batch-25/knowledge-records.json KRB25-MENH-VU-KHUC'] },
    { id: 'W1A-F09', severity: 'LOW', topic: 'Token flag',
        finding: 'The plan flags M3B1-vu_khuc-04 HUA_JI. The row writes 化吉 ("turns auspicious", a verdict) and names no Tứ Hóa. Encoded as a verdict.',
        evidence: ['J2:183 會貪遇火化吉為上格'] },
    { id: 'W1A-F11', severity: 'MEDIUM', topic: 'Partly unreachable meeting list',
        finding: 'J2:183 與府相梁月祿馬會主貴 (vu_khuc :05a): Thiên Lương and Thái Âm are always an odd number of branches from Vũ Khúc, so neither is ever in its palace, opposite or trines (RB-W1A-02). The quorum is decided by the other four members only.',
        evidence: ['RB-W1A-02'] },
    { id: 'W1A-F10', severity: 'INFO', topic: 'Same-palace co-host lines',
        finding: 'Vũ Phá at Tị/Hợi: J2:374 (戊 福厚) and J2:187 (壬戊 財官格) agree for Mậu (SHOWN_TOGETHER). The other co-host table lines of these seats belong to cells not yet authored (Liêm Trinh J2:221, Thất Sát J2:351, Thiên Tướng J2:318, Tham Lang J2:274): listed as externalPeers for the later waves.',
        evidence: ['externalPeers'] }
];
