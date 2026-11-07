// Successor encodings for the six V3 Mệnh records withheld under OD-PP-1 (commissioned post-publication rejections, 2026-11-07).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision. Not a release: every successor is
// WITHHELD. No public text is written here and nothing here is a review.
//
// A successor keeps the unit id and copies every field of the frozen unit verbatim (clause, condition, gloss, valence, domains,
// locator, conventions and alternatives of the condition side). It changes only:
//   - the exclusion side (Phá Quân successors only): a one-directional "open-bearing" arm for each trigger-less opening of the
//     same section whose bearing on this line is open (SCOPE-1 territory, owner D-8), UNRESOLVED wherever that opening applies;
//   - the Rule E relations: proposed LIVE_PEER relations to every contrary clause of the same section that is not itself
//     released (rule R-PP1 below), and SHOWN_TOGETHER relations for the same-direction clauses a rejection names;
//   - the witnesses, the notes, `supersedes` and the `successor` block.
// The frozen packets (v3-m3-menh-wave1a-units, v3-m3-menh-wave2b-units) are read, never written.
//
// Rule R-PP1 (proposed here, PROPOSED_PP1; not ruled by R-P1-2):
//   A clause P of the same star's Mệnh section is CONTRARY to a successor S when they carry opposite polarity on a shared domain,
//   or when either verdict is general (the FORTUNE domain, or a bare 兇 / 不宜 / 難當 verdict that judges the whole placement).
//   Polarity per domain is the unit's valence; a MIXED unit carries the hand map POLARITY below (with its source words).
//   Every contrary P that is live (MATCH or UNRESOLVED) on at least one sweep chart where S's condition MATCHes is encoded:
//   - (a) as a LIVE_PEER relation when P is neither released nor a trigger-less opening judged against a specific line;
//   - (b) as an open-bearing exclusion arm (UNRESOLVED) when P is a trigger-less opening and S a specific line (the scope of such
//     an opening is SCOPE-1 / D-8 territory), or when P is a released record (a symmetric relation would change P's released
//     digest and its served result, which this packet must not do).
//   The validator checks completeness of this rule against the committed sweep (reachability.json).

export const PACKET = 'docs/knowledge/research/v3-m3-menh-pp1-successors';
export const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const BASES = {
    wave1a: { packetRef: 'docs/knowledge/research/v3-m3-menh-wave1a-units/menh-wave1a-units.json', star: 'pha_quan', idPrefix: 'P2M3:pha_quan:menh:' },
    wave2b: { packetRef: 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json', star: 'that_sat', idPrefix: 'M3:menh:that_sat:' },
};
const REVIEWS = 'docs/knowledge/releases/v3-interpretation-units/ai-reviews';
// Records RELEASED in backend/src/knowledge/v3Release/v3-release.v1.json at authoring time (sha256 pinned below). A symmetric
// relation to one of them would change its released digest and its served result: such a clause is encoded as an arm (rule (b)).
export const RELEASE_ARTIFACT = { path: 'backend/src/knowledge/v3Release/v3-release.v1.json', sha256AtAuthoring: null };
export const RELEASED_AT_AUTHORING = ['P2M3:pha_quan:menh:02', 'P2M3:pha_quan:menh:03', 'P2M3:pha_quan:menh:10a', 'P2M3:pha_quan:menh:24a'];
// Trigger-less host-level openings of the sections (no seat, stem or co-star condition beyond sex and the SCOPE-1 solo gate).
export const OPENINGS = ['P2M3:pha_quan:menh:02', 'P2M3:pha_quan:menh:03', 'P2M3:pha_quan:menh:21a', 'P2M3:pha_quan:menh:24a',
    'M3:menh:that_sat:02', 'M3:menh:that_sat:19'];
// General verdicts that judge the whole placement (rule R-PP1), besides the FORTUNE domain.
export const GENERAL_VERDICT = {
    'P2M3:pha_quan:menh:22': '會兇 (J2:379)', 'P2M3:pha_quan:menh:24b': '便為兇 (J2:382)',
    'P2M3:pha_quan:menh:21a': '最難當 (J2:378)', 'P2M3:pha_quan:menh:24a': '不宜逢 (J2:382)',
    'M3:menh:that_sat:17a': '兇禍 (J2:358)',
};
// Per-domain polarity of the MIXED units of the two sections (source words in brackets).
export const POLARITY = {
    'P2M3:pha_quan:menh:03': { FORTUNE: 'FAV', KIN: 'UNF', note: '發福 is favourable; 棄祖 (leaving the ancestral home) is adverse kin; 好博禽捕獵 is not graded.' },
    'M3:menh:that_sat:19': { CHARACTER: 'FAV', CHILDREN: 'UNF', MARRIAGE: 'UNF', WELLBEING: 'UNF', note: '作事果斷又聰明 is favourable character; 無男女 (children), 刑夫 (husband), 歷苦辛 (hardship) are adverse.' },
    'M3:menh:that_sat:18': { HEALTH: 'UNF', VOCATION: 'FAV', note: '若不傷肢必損骨 is adverse health; 空門僧道可興隆 favours the clergy vocation.' },
};

// ------------------------------------------------------------------ exclusion arms (Phá Quân successors)
const U = { op: 'unresolved', operand: 'formation' };
const sex = (s) => ({ op: 'native_sex', sex: s });
// Each arm: the tree, its J2 line, and the node metadata (origin, convention, note) for every path of the arm.
const OPENING_ARMS = {
    J2_378: { line: 378, unitId: 'P2M3:pha_quan:menh:21a', clause: '破軍一曜最難當', tree: { op: 'and', items: [sex('male'), U] },
        note: 'J2:378 破軍一曜最難當 (男命, trigger-less opening, unit P2M3:pha_quan:menh:21a): whether this host-level verdict bears on (contradicts) the specific line on the same male charts is open (SCOPE-1 territory, owner D-8). Fail-closed: UNRESOLVED on every male chart.' },
    J2_382: { line: 382, unitId: 'P2M3:pha_quan:menh:24a', clause: '破軍女命不宜逢', tree: { op: 'and', items: [sex('female'), U] },
        note: 'J2:382 破軍女命不宜逢 (女命, trigger-less opening, unit P2M3:pha_quan:menh:24a, RELEASED): whether this host-level verdict bears on (contradicts) the specific line on the same female charts is open (SCOPE-1 territory, owner D-8). Fail-closed: UNRESOLVED on every female chart. One-directional, so the released :24a record is unchanged.' },
    J2_367_OPEN: { line: 367, unitId: 'P2M3:pha_quan:menh:03', clause: '棄祖發福，好博禽捕獵', tree: U,
        note: 'J2:367 棄祖發福 (trigger-less opening, unit P2M3:pha_quan:menh:03, RELEASED, MIXED: 發福 favourable): whether this host-level verdict bears on (contradicts) the specific adverse line on the same charts is open (SCOPE-1 territory, owner D-8). Fail-closed: UNRESOLVED on every chart. One-directional, so the released :03 record is unchanged.' },
};
export function armTree(keys) { return keys.length === 1 ? OPENING_ARMS[keys[0]].tree : { op: 'or', items: keys.map((k) => OPENING_ARMS[k].tree) }; }
/** Node rows for an exclusion made of the given arms (origins derived as in the wave 1a builder). */
export function armNodes(keys) {
    const nodes = [], conventions = [];
    const leaf = (k, base) => {
        const a = OPENING_ARMS[k];
        if (a.tree.op === 'unresolved') {
            nodes.push({ side: 'exclusion', path: base, op: 'unresolved', origin: 'RESEARCH_UNRESOLVED', conventions: ['RU.READING_OPEN'], unresolvedReason: 'READING_OPEN' });
            conventions.push({ id: 'RU.READING_OPEN', side: 'exclusion', path: base, operandNote: a.note });
            return;
        }
        nodes.push({ side: 'exclusion', path: base, op: 'and', origin: 'SOURCE_STATED', conventions: [] });
        nodes.push({ side: 'exclusion', path: `${base}.items[0]`, op: 'native_sex', origin: 'SOURCE_STATED', conventions: [] });
        nodes.push({ side: 'exclusion', path: `${base}.items[1]`, op: 'unresolved', origin: 'RESEARCH_UNRESOLVED', conventions: ['RU.READING_OPEN'], unresolvedReason: 'READING_OPEN' });
        conventions.push({ id: 'RU.READING_OPEN', side: 'exclusion', path: `${base}.items[1]`, operandNote: a.note });
    };
    if (keys.length === 1) leaf(keys[0], '$');
    else { nodes.push({ side: 'exclusion', path: '$', op: 'or', origin: 'SOURCE_STATED', conventions: [] }); keys.forEach((k, i) => leaf(k, `$.items[${i}]`)); }
    return { nodes, conventions, lines: [...new Set(keys.map((k) => OPENING_ARMS[k].line))] };
}
export const ARM_DEFS = OPENING_ARMS;

// ------------------------------------------------------------------ relations (proposed, PROPOSED_PP1)
const PQ = (n) => `P2M3:pha_quan:menh:${n}`, TS = (n) => `M3:menh:that_sat:${n}`;
const W1 = (left, right, type, peerEffect, basis, cites) => ({ left: PQ(left), right: PQ(right), type, peerEffect, status: 'PROPOSED_PP1', basis, cites });
const W2 = (left, right, type, relationStatus, peerEffect, basis, cites) => ({ left: TS(left), right: TS(right), type, relationStatus, peerEffect, basis, cites });
const R04A = `${REVIEWS}/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA0YQ-8ec29412cff1-pp1.json`;
const R05 = `${REVIEWS}/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA1-c478a9b4c5ad-pp1.json`;
const R07 = `${REVIEWS}/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjA3-7ad7ffc4f2be-pp1.json`;
const R12 = `${REVIEWS}/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjEy-5511c317d1a7-pp1.json`;
const R14 = `${REVIEWS}/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjE0-f71de84a6bcd-pp1.json`;
const R19 = `${REVIEWS}/v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ-cc85b0998da8-pp1.json`;
const RULE = 'R-PP1 (opposite polarity on a shared or general verdict, live on the same charts)';
const P10B = 'J2:368 陷地加殺則殘疾下賤淫欲 (下賤, STATUS) runs against the favourable verdict. Its 陷地 leaf is open (D-1) and 殺 is an undefined set, so it is UNRESOLVED (live) on every chart with Phá Quân in Mệnh.';
const P22 = 'J2:379 破軍不喜在身宮，廉貞火羊陀會兇，不見傷殘定壽夭 (男命; 會兇 is a general adverse verdict). body_palace has no evaluator predicate (H-P2-1) and the meeting is DSP-59/DSP-64, so it is UNRESOLVED (live) on male charts with any of Liêm Trinh, Hỏa Tinh, Kình Dương, Đà La in the zone.';
const P24B = 'J2:382 擎羊加陷便為兇，克害良人非一次 (女命; 便為兇 is a general adverse verdict). Kình Dương in Mệnh (B3-ADJ-v1-016) with an open 陷 leaf (D-1): UNRESOLVED (live) on female charts with Kình Dương in Mệnh.';
export const NEW_RELATIONS_W1A = [
    // 04a 喜紫微有威權 (FAVOURABLE, STATUS/OFFICE)
    W1('04a', '04c', 'contradicts', 'LIVE_PEER', 'DSP-61 extended to the status verdict: J2:367 與文曲同度一生貧士 against 有威權 on Tử Phá charts with Văn Khúc in Mệnh (the DSP-61 criterion "wealth or status verdicts" covers 有威權, domains STATUS/OFFICE).', [R04A]),
    W1('04a', '10b', 'contradicts', 'LIVE_PEER', `${RULE}. ${P10B}`, []),
    W1('04a', '14', 'contradicts', 'LIVE_PEER', `${RULE}: J2:370 甲庚丙生人不耐久 (general FORTUNE verdict, subject unstated) on Liêm–Phá Mão/Dậu charts, where Tử Vi always sits in a trine of Mệnh so the DSP-64 reading of 喜紫微 MATCHes. The zone question is open (DSP-64).`, [R14]),
    W1('04a', '22', 'contradicts', 'LIVE_PEER', `${RULE}. ${P22} On Tử Phá Sửu/Mùi charts Liêm Trinh is always in the tam hợp of Mệnh.`, [R04A]),
    W1('04a', '24b', 'contradicts', 'LIVE_PEER', `${RULE}. ${P24B}`, [R04A]),
    // 05 六癸甲生人，坐子午宮者位至三公 (FAVOURABLE, STATUS/OFFICE); 04c↔05 is already a frozen relation (DSP-61 extension).
    W1('05', '10b', 'contradicts', 'LIVE_PEER', `${RULE}. ${P10B}`, []),
    W1('05', '22', 'contradicts', 'LIVE_PEER', `${RULE}. ${P22} At Tí/Ngọ Liêm Trinh always sits in the opposite palace.`, [R05]),
    // 07 丙戊生人，命坐辰戌丑未，與紫微同垣或對居，富貴不小 (FAVOURABLE, WEALTH/STATUS); 04c↔07 is already a frozen relation.
    W1('07', '04d', 'contradicts', 'LIVE_PEER', `${RULE}: J2:367 更入水鄉殘疾，雖富不久、夭折 (雖富不久, WEALTH) against 富貴不小 on charts with Văn Khúc in Mệnh; 水鄉 is an open reading and the continuation is ATT-CONT (D-8).`, [R07]),
    W1('07', '08', 'qualifies', 'LIVE_PEER', 'J2:367 遇廉貞羊陀火鈴於陷宮，爭鬥疾病 follows 富貴不小 directly with no new subject: whether it qualifies the 富貴不小 clause (attachment) is not settled by the source, and its 於陷宮 leaf is open (D-1). Fail-closed: a live peer wherever it is MATCH or UNRESOLVED (at Sửu/Mùi Liêm Trinh is always in the trine).', [R07]),
    W1('07', '10b', 'contradicts', 'LIVE_PEER', `${RULE}. ${P10B}`, []),
    W1('07', '22', 'contradicts', 'LIVE_PEER', `${RULE}. ${P22} At Sửu/Mùi Liêm Trinh is always in the tam hợp.`, [R07]),
    // 12 丙戊生人主困 (UNFAVOURABLE, FORTUNE/WELLBEING) at Tí/Ngọ
    W1('12', '23', 'contradicts', 'LIVE_PEER', 'J2:381 破軍子午為入廟，女命逢之福壽昌…旺夫益子 (女命, seat only) against 主困 on every female Bính/Mậu Tí/Ngọ chart: a direct source conflict on the same charts (as :23 against :24a).', [R12]),
    W1('12', '19', 'contradicts', 'LIVE_PEER', `${RULE}: J2:376 入廟英雄不可當…庶人富足置田莊 (男命) against 主困. Phá Quân's own table labels Tí/Ngọ 入廟 (J2:368-369); the encoded brightness leaf is open (D-1), so it is live on every male chart.`, [R12]),
    W1('12', '20', 'contradicts', 'LIVE_PEER', `${RULE}: J2:377 破軍子午會文昌，左右雙雙入廟廊，財帛豐盈 (男命, Tí/Ngọ) against 主困 where Văn Xương, Tả Phù and Hữu Bật meet (DSP-64 zone).`, [R12]),
    W1('12', '09', 'contradicts', 'LIVE_PEER', `${RULE}: J2:367 僧道宜之 (宜, FAVOURABLE, carried by ATT-CONT from the 陷宮 clause) against the general FORTUNE verdict 主困; live wherever :08 is open.`, []),
    W1('12', '04b', 'qualifies', 'LIVE_PEER', 'J2:367 天梁天府能製其惡 (restrains the harm of Phá Quân) qualifies an adverse Phá Quân verdict. Its relation to Phá Quân is an open reading (RU.READING_OPEN, research blocker RB-W1A-01): UNRESOLVED (live) on every chart.', []),
    // 14 甲庚丙生人不耐久 (UNFAVOURABLE, FORTUNE) at Mão/Dậu with Liêm Trinh; 04a↔14 is listed under 04a.
    W1('14', '21b', 'contradicts', 'LIVE_PEER', 'J2:378 化祿科權喜異常 (男命) against 不耐久: every Giáp-born served chart gives Phá Quân Hóa Quyền in Mệnh (MATCH under the registered tables).', [R14]),
    W1('14', '19', 'contradicts', 'LIVE_PEER', `${RULE}: J2:376 入廟英雄不可當 (男命) against 不耐久; the brightness leaf is open (D-1), so it is live on every male chart (the own table labels Mão/Dậu 陷地, J2:370).`, []),
    W1('14', '09', 'contradicts', 'LIVE_PEER', `${RULE}: J2:367 僧道宜之 (FAVOURABLE, carried from the 陷宮 clause) against 不耐久; live wherever :08 is open (Liêm Trinh is always in the seat).`, []),
    W1('14', '04b', 'qualifies', 'LIVE_PEER', 'J2:367 天梁天府能製其惡 qualifies an adverse Phá Quân verdict; open reading (RB-W1A-01): live on every chart.', []),
    // Same-direction clauses a rejection names, disclosed together (no effect on results).
    W1('12', '22', 'supports', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:379 body-palace verse on male charts; named by the :12 rejection for disclosure.', [R12]),
    W1('12', '24b', 'supports', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:382 擎羊加陷便為兇; named by the :12 rejection for disclosure.', [R12]),
    W1('12', '21c', 'supports', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:378 若還陷地仍加殺，破祖離宗出遠鄉; named for disclosure.', [R12]),
    W1('12', '04c', 'supports', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:367 與文曲同度一生貧士 (relevant with Văn Khúc in Mệnh at Tí/Ngọ); named by the :12 rejection for disclosure.', [R12]),
    W1('12', '04d', 'supports', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:367 更入水鄉殘疾，雖富不久、夭折; named by the :12 rejection for disclosure.', [R12]),
    W1('14', '21c', 'qualifies', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:378 若還陷地仍加殺 (Kình Dương always in Mệnh for Giáp-Mão and Canh-Dậu); named by the :14 rejection (qualifies/shown together).', [R14]),
    W1('14', '22', 'qualifies', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:379 body-palace verse (Liêm Trinh always in the seat); named by the :14 rejection.', [R14]),
    W1('14', '24b', 'qualifies', 'SHOWN_TOGETHER', 'Same direction (adverse): J2:382 擎羊加陷便為兇 (Kình Dương always in Mệnh for Giáp-Mão and Canh-Dậu); named by the :14 rejection.', [R14]),
];
export const NEW_RELATIONS_W2B = [
    W2('19', '09a', null, 'UNRESOLVED', 'LIVE_PEER', 'MARRIAGE/CHILDREN: J2:349 女人入廟加權祿，旺夫益子 against 無男女，不免刑夫 on female Thất Sát charts; opposite polarity, overlapping domain and conditions (wave 2b standard). 入廟 is open (D-1), the 權祿 operands are Tứ Hóa slots (D-3 guard) and DSP-65 is open, so the peer is UNRESOLVED (live) on every female chart with Thất Sát in Mệnh. No ruling.', [R19]),
    W2('19', '02', null, 'UNRESOLVED', 'LIVE_PEER', 'CHARACTER: J2:349 作事進退沈吟 (generic prose opening) against J2:361 作事果斷又聰明 (女命 verse): the same subject (作事) with opposite polarity on solo charts. Which line governs a female chart is not ruled (R-P1-2). Found by the R-PP1 sweep, not named by the rejection.', []),
    W2('19', '05', null, 'UNRESOLVED', 'LIVE_PEER', `CHARACTER: J2:349 落空亡無威力 (adverse; 空亡 is an open marker, RU.MARKER) against the favourable character verdict 作事果斷又聰明，氣高誌大; ${RULE}. Found by the sweep, not named by the rejection.`, []),
    W2('19', '07a', null, 'UNRESOLVED', 'LIVE_PEER', `${RULE}: J2:349 安命寅亥子午宮，丁己生人合局 (general FORTUNE verdict, favourable) against the adverse kin and hardship verdict of the 女命 verse on female Đinh/Kỷ solo charts. Found by the sweep, not named by the rejection.`, []),
    W2('19', '07b', null, 'UNRESOLVED', 'LIVE_PEER', `${RULE}: J2:349 不喜壬癸午戌生人 (general FORTUNE verdict, adverse; needs birth_year_branch) against the favourable character verdict of the verse. Found by the sweep, not named by the rejection.`, []),
    W2('19', '08a', null, 'UNRESOLVED', 'LIVE_PEER', `${RULE}: J2:349 辰宮安命六庚生人吉利 (general FORTUNE verdict, favourable) against the adverse kin and hardship verdict on female Canh-born Thìn charts. Found by the sweep, not named by the rejection.`, []),
    W2('19', '09b', 'supports', 'COMPATIBLE_NO_RELATION', 'SHOWN_TOGETHER', 'Same direction (adverse kin): J2:349 陷地遇羊火，則以傷克下賤論; named by the rejection for disclosure (LOW). Thất Sát\'s table grades no seat 陷, so it stays UNRESOLVED.', [R19]),
];

// ------------------------------------------------------------------ successors
// slots: requiredFacts in the wave 1a lib vocabulary (factProblems); expect / livePeers / decisive / withoutArms written by hand.
//   livePeers: peers that must be live on that chart (subset of the observed live set);
//   withoutArms: the result with the open-bearing arms removed (the exclusion set to null): shows that the relations alone
//   already withhold the reading where a contrary clause is live.
// former: the cast of a positive witness of the frozen record, served as APPLIES before the rejection.
const M = (o) => ({ palace: 'menh', ...o });
export const SUCCESSORS = [
    {
        unitId: PQ('04a'), base: 'wave1a', rejection: R04A, arms: ['J2_378', 'J2_382'],
        defects: [
            { id: 'D1', severity: 'HIGH', clause: 'J2:367 與文曲同度一生貧士 (:04c); continuation 更入水鄉殘疾，雖富不久、夭折 (:04d)', fix: 'LIVE_PEER 04a↔04c (DSP-61 extended to the status verdict). :04d always co-occurs with :04c (same Văn Khúc condition), so the same charts are withheld; its full content is a text item for the next author.' },
            { id: 'D2', severity: 'HIGH', clause: 'J2:379 破軍不喜在身宮 … 不見傷殘定壽夭 (:22, 男命)', fix: 'LIVE_PEER 04a↔22: live on every male Tử Phá chart (Liêm Trinh always in the tam hợp; body_palace has no predicate).' },
            { id: 'D3', severity: 'HIGH', clause: 'J2:382 破軍女命不宜逢 (:24a, 女命, RELEASED)', fix: 'Open-bearing exclusion arm J2_382 (female): UNRESOLVED on every female chart. One-directional (the released :24a is not touched). The tail 擎羊加陷便為兇 (:24b) is a LIVE_PEER.' },
            { id: 'D4', severity: 'MEDIUM', clause: 'DSP-61 silently resolved; SCOPE-1 and body-palace gaps not acknowledged', fix: 'Condition side closed by D1-D3 (the reading is never plain APPLIES where they bear). Disclosure is a text item.' },
        ],
        extraFindings: ['J2:378 破軍一曜最難當 (:21a, 男命) is the male counterpart of D3: open-bearing arm J2_378 (male).', 'J2:368 陷地加殺 (:10b) and J2:370 不耐久 (:14, at Mão/Dậu where Tử Vi is in a trine) are contrary under R-PP1: LIVE_PEERs.'],
        slots: [
            { id: 'pos_male_cohost', role: 'positive', req: { sex: 'male', palaces: [M({ mainHas: ['pha_quan', 'tu_vi'], lacks: ['van_khuc'] })] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b', 'P2M3:pha_quan:menh:22'], withoutArms: 'CONTESTED', why: 'Male Tử Phá Sửu/Mùi, no Văn Khúc: the condition MATCHes; the J2:378 arm is UNRESOLVED (row 4-5), and :10b and :22 are live.' },
            { id: 'pos_female_cohost', role: 'positive', req: { sex: 'female', palaces: [M({ mainHas: ['pha_quan', 'tu_vi'], lacks: ['van_khuc', 'kinh_duong'] })] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'Female Tử Phá: the J2:382 arm is UNRESOLVED; :10b is live.' },
            { id: 'contested_van_khuc', role: 'contrary_04c', req: { palaces: [M({ mainHas: ['pha_quan', 'tu_vi'], has: ['van_khuc'] })] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:04c'], withoutArms: 'CONTESTED', why: 'Văn Khúc in Mệnh with Tử Phá: :04c (一生貧士) is MATCH, a live peer.' },
            { id: 'contested_body_male', role: 'contrary_22', req: { sex: 'male', bodyPalace: 'menh', palaces: [M({ mainHas: ['pha_quan', 'tu_vi'] })] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:22'], withoutArms: 'CONTESTED', why: 'Male, Thân cư Mệnh, Tử Phá: the J2:379 verse bears directly; :22 is UNRESOLVED only for want of the body_palace predicate.' },
            { id: 'contested_female_kinh', role: 'contrary_24b', req: { sex: 'female', palaces: [M({ mainHas: ['pha_quan', 'tu_vi'], has: ['kinh_duong'] })] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:24b'], withoutArms: 'CONTESTED', why: 'Female, Kình Dương in Mệnh: :24b (擎羊加陷便為兇) is live.' },
            { id: 'contested_trine_14', role: 'contrary_14', req: { palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: ['pha_quan', 'liem_trinh'] })], stemIn: ['Giáp', 'Canh', 'Bính'] }, expect: 'UNRESOLVED', decisive: ['DSP-64'], livePeers: ['P2M3:pha_quan:menh:14'], withoutArms: 'CONTESTED', why: 'Liêm Phá at Mão/Dậu, Giáp/Canh/Bính: Tử Vi in a trine MATCHes the DSP-64 zone (ZONE_HOST gives DOES_NOT_APPLY: DSP-64 decisive); :14 不耐久 is live.' },
            { id: 'former_pos_cohost', role: 'former_positive', former: 'pos_cohost', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'The frozen record\'s positive witness (served APPLIES before the rejection): now withheld.' },
            { id: 'neg_nozone', role: 'negative', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], zoneLacks: ['tu_vi'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at Tí/Ngọ: Tử Vi two branches away, outside every zone.' },
            { id: 'neg_absent', role: 'negative', req: { palaces: [M({ mainLacks: ['pha_quan'] })], oppositeLacks: ['pha_quan'] }, expect: 'DOES_NOT_APPLY', why: 'No Phá Quân in Mệnh.' },
        ],
    },
    {
        unitId: PQ('05'), base: 'wave1a', rejection: R05, arms: ['J2_378', 'J2_382'],
        defects: [
            { id: 'D1', severity: 'MEDIUM', clause: 'J2:379 body-palace verse (:22, 男命; Liêm Trinh always opposite at Tí/Ngọ)', fix: 'LIVE_PEER 05↔22: live on every male chart in scope.' },
            { id: 'D2', severity: 'MEDIUM', clause: 'J2:382 破軍女命不宜逢 (:24a, RELEASED) and J2:378 破軍一曜最難當 (:21a)', fix: 'Open-bearing exclusion arms J2_382 (female) and J2_378 (male): UNRESOLVED on every chart. One-directional.' },
            { id: 'D3', severity: 'MEDIUM', clause: 'J2:378/379/382 not disclosed; body_palace gap; Văn Khúc content', fix: 'Condition side closed by D1-D2 and the frozen 04c↔05 peer; disclosure is a text item.' },
        ],
        extraFindings: ['J2:368 陷地加殺 (:10b) is contrary under R-PP1: LIVE_PEER.', 'J2:382 擎羊加陷便為兇 (:24b) is contrary but never live here: Kình Dương is never in Mệnh at Tí/Ngọ for Quý or Giáp births (Lộc Tồn at Tí or Dần), so no relation is needed (sweep: 0 co-live charts).', 'J2:367 若丙戊寅生人 (:06) and J2:369 丙戊生人主困 (:12) are stem-disjoint (Bính/Mậu vs Quý/Giáp): never live on the same chart.'],
        slots: [
            { id: 'pos_male', role: 'positive', req: { sex: 'male', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'], lacks: ['van_khuc'] })], stemIn: ['Quý', 'Giáp'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b', 'P2M3:pha_quan:menh:22'], withoutArms: 'CONTESTED', why: 'Male, Tí/Ngọ, Quý/Giáp: the J2:378 arm is UNRESOLVED; :22 is live (Liêm Trinh opposite) and :10b is live.' },
            { id: 'pos_female', role: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'], lacks: ['van_khuc', 'kinh_duong'] })], stemIn: ['Quý', 'Giáp'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'Female: the J2:382 arm is UNRESOLVED; :10b is live.' },
            { id: 'contested_van_khuc', role: 'contrary_04c', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'], has: ['van_khuc'] })], stemIn: ['Quý', 'Giáp'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:04c'], withoutArms: 'CONTESTED', why: 'Văn Khúc in Mệnh: :04c is MATCH (frozen DSP-61 peer).' },
            { id: 'contested_body_male', role: 'contrary_22', req: { sex: 'male', bodyPalace: 'menh', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Quý', 'Giáp'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:22'], withoutArms: 'CONTESTED', why: 'Male, Thân cư Mệnh: the J2:379 verse bears directly; :22 is live.' },
            { id: 'former_pos', role: 'former_positive', former: 'pos', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'The frozen positive (female, Giáp, Ngọ), served APPLIES before the rejection: now withheld.' },
            { id: 'neg_stem', role: 'negative', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm'] }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Quý/Giáp.' },
            { id: 'neg_seat', role: 'negative', req: { palaces: [M({ branchNotIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Quý', 'Giáp'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân in Mệnh at another branch.' },
        ],
    },
    {
        unitId: PQ('07'), base: 'wave1a', rejection: R07, arms: ['J2_378', 'J2_382'],
        defects: [
            { id: 'D1', severity: 'HIGH', clause: 'J2:379 body-palace verse (:22, 男命; Liêm Trinh always in the trine at Sửu/Mùi)', fix: 'LIVE_PEER 07↔22.' },
            { id: 'D2', severity: 'MEDIUM', clause: 'J2:378 破軍一曜最難當 (:21a) and J2:382 破軍女命不宜逢 (:24a, RELEASED)', fix: 'Open-bearing exclusion arms J2_378 / J2_382: UNRESOLVED on every chart. One-directional.' },
            { id: 'D3', severity: 'MEDIUM', clause: 'Văn Khúc clause content (一生貧士; 更入水鄉殘疾，雖富不久、夭折)', fix: 'Frozen 04c↔07 peer kept; LIVE_PEER 07↔04d added (雖富不久 against 富貴不小).' },
            { id: 'D4', severity: 'MEDIUM', clause: 'J2:367 遇廉貞羊陀火鈴於陷宮，爭鬥疾病 (:08): open attachment to 富貴不小 and open D-1', fix: 'LIVE_PEER 07↔08 (qualifies): withheld wherever :08 is MATCH or UNRESOLVED.' },
        ],
        extraFindings: ['J2:368 陷地加殺 (:10b) is contrary under R-PP1: LIVE_PEER.', 'J2:382 擎羊加陷便為兇 (:24b) is contrary but never live here: for Bính/Mậu births Kình Dương sits at Ngọ, never at Thìn/Tuất/Sửu/Mùi (sweep: 0 co-live charts).'],
        slots: [
            { id: 'pos_opposite_male', role: 'positive', req: { sex: 'male', palaces: [M({ branchIn: ['Thìn', 'Tuất'], mainHas: ['pha_quan'], lacks: ['van_khuc'] })], stemIn: ['Bính', 'Mậu'], oppositeHas: ['tu_vi'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'Male, Thìn/Tuất facing Tử Vi, Bính/Mậu: the J2:378 arm is UNRESOLVED; :10b is live.' },
            { id: 'pos_same_female', role: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Sửu', 'Mùi'], mainHas: ['pha_quan', 'tu_vi'], lacks: ['van_khuc', 'kinh_duong'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:08', 'P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'Female Tử Phá, Bính/Mậu: the J2:382 arm is UNRESOLVED; :08 (Liêm Trinh in the trine) and :10b are live.' },
            { id: 'contested_same_male', role: 'contrary_22', req: { sex: 'male', palaces: [M({ branchIn: ['Sửu', 'Mùi'], mainHas: ['pha_quan', 'tu_vi'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:22', 'P2M3:pha_quan:menh:08'], withoutArms: 'CONTESTED', why: 'Male Tử Phá: :22 is live (Liêm Trinh always in the trine), and :08.' },
            { id: 'contested_van_khuc', role: 'contrary_04c_04d', req: { palaces: [M({ branchIn: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], mainHas: ['pha_quan'], has: ['van_khuc'] })], stemIn: ['Bính', 'Mậu'], zoneHas: ['tu_vi'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:04c', 'P2M3:pha_quan:menh:04d'], withoutArms: 'CONTESTED', why: 'Văn Khúc in Mệnh: :04c (MATCH) and :04d (UNRESOLVED) are live.' },
            { id: 'former_pos_opposite', role: 'former_positive', former: 'pos_opposite', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b'], withoutArms: 'CONTESTED', why: 'The frozen positive (Thìn/Tuất, facing Tử Vi), served APPLIES before the rejection: now withheld.' },
            { id: 'former_pos_same', role: 'former_positive', former: 'pos_same', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:10b', 'P2M3:pha_quan:menh:22'], withoutArms: 'CONTESTED', why: 'The frozen positive (male Tử Phá), served APPLIES before the rejection: now withheld; :22 is live.' },
            { id: 'neg_stem', role: 'negative', req: { palaces: [M({ branchIn: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], mainHas: ['pha_quan'] })], stemIn: ['Giáp', 'Ất', 'Đinh', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Bính/Mậu.' },
            { id: 'neg_seat', role: 'negative', req: { palaces: [M({ branchNotIn: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], mainHas: ['pha_quan'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch.' },
        ],
    },
    {
        unitId: PQ('12'), base: 'wave1a', rejection: R12, arms: ['J2_367_OPEN'],
        defects: [
            { id: 'D1', severity: 'MEDIUM', clause: 'J2:381 破軍子午為入廟，女命逢之福壽昌…旺夫益子 (:23, female + seat)', fix: 'LIVE_PEER 12↔23: CONTESTED on every female chart in scope (a direct source conflict, kept visible).' },
            { id: 'D2', severity: 'MEDIUM', clause: 'J2:376 入廟英雄不可當 (:19) and J2:377 破軍子午會文昌 (:20), 男命', fix: 'LIVE_PEERs 12↔19 (live on every male chart: D-1 open) and 12↔20 (where Xương, Tả, Hữu meet).' },
            { id: 'D3', severity: 'MEDIUM', clause: 'J2:367 孤單殘疾，雖富貴不久、夭折 (:06) withheld; other Tí/Ngọ readings only named', fix: 'Frozen 06↔12 (SHOWN_TOGETHER) kept; same-direction :22, :24b, :21c, :04c, :04d added as SHOWN_TOGETHER. Disclosure is a text item.' },
        ],
        extraFindings: ['J2:367 棄祖發福 (:03, RELEASED opening, MIXED: 發福 favourable) is contrary under R-PP1: open-bearing arm J2_367_OPEN (UNRESOLVED on every chart), one-directional.', 'J2:367 天梁天府能製其惡 (:04b) qualifies an adverse verdict: LIVE_PEER (open reading, RB-W1A-01).', 'J2:367 僧道宜之 (:09) is contrary under R-PP1 (general FORTUNE verdict): LIVE_PEER.'],
        slots: [
            { id: 'pos_female', role: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:23', 'P2M3:pha_quan:menh:04b'], withoutArms: 'CONTESTED', why: 'Female, Tí/Ngọ, Bính/Mậu: the J2:367 opening arm is UNRESOLVED; :23 (福壽昌) is MATCH and :04b is open.' },
            { id: 'pos_male', role: 'positive', req: { sex: 'male', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:19', 'P2M3:pha_quan:menh:04b', 'P2M3:pha_quan:menh:09'], withoutArms: 'CONTESTED', why: 'Male: :19 (入廟英雄, D-1 open) and :09 (僧道宜之, :08 open: Liêm Trinh opposite) are live.' },
            { id: 'contested_male_20', role: 'contrary_20', req: { sex: 'male', palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Bính', 'Mậu'], zoneHas: ['van_xuong', 'ta_phu', 'huu_bat'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:20'], withoutArms: 'CONTESTED', why: 'Male, Văn Xương, Tả Phù and Hữu Bật all in the zone: :20 (財帛豐盈) is MATCH.' },
            { id: 'former_pos', role: 'former_positive', former: 'pos', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:23'], withoutArms: 'CONTESTED', why: 'The frozen positive (Bính Thân, female, Ngọ), served APPLIES before the rejection: :23 is MATCH on it.' },
            { id: 'neg_stem', role: 'negative', req: { palaces: [M({ branchIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Giáp', 'Ất', 'Đinh', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Bính/Mậu.' },
            { id: 'neg_seat', role: 'negative', req: { palaces: [M({ branchNotIn: ['Tí', 'Ngọ'], mainHas: ['pha_quan'] })], stemIn: ['Bính', 'Mậu'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch.' },
        ],
    },
    {
        unitId: PQ('14'), base: 'wave1a', rejection: R14, arms: ['J2_367_OPEN'],
        defects: [
            { id: 'D1', severity: 'HIGH', clause: 'J2:378 化祿科權喜異常 (:21b, 男命): Giáp gives Phá Quân Hóa Quyền on every served chart', fix: 'LIVE_PEER 14↔21b.' },
            { id: 'D2', severity: 'HIGH', clause: 'J2:367 喜紫微有威權 (:04a): Tử Vi in a trine on every Liêm–Phá Mão/Dậu chart (open zone)', fix: 'LIVE_PEER 04a↔14 (both successors): live wherever the DSP-64 zone MATCHes, i.e. every chart in scope.' },
            { id: 'D3', severity: 'MEDIUM', clause: 'J2:378 若還陷地仍加殺 (:21c), J2:379 (:22), J2:382 擎羊加陷 (:24b): same direction, not related', fix: 'SHOWN_TOGETHER (qualifies) relations 14↔21c, 14↔22, 14↔24b (no effect on results).' },
            { id: 'D4', severity: 'LOW', clause: 'Co-host Liêm Trinh entry J2:219/J2:221 clauses for this seat', fix: 'Recorded as an external co-host finding (cross-entry governance is an open D-8 question); no relation across packets is encoded here.' },
        ],
        extraFindings: ['J2:376 入廟英雄不可當 (:19, 男命, D-1 open) and J2:367 僧道宜之 (:09) are contrary under R-PP1: LIVE_PEERs.', 'J2:367 棄祖發福 (:03, RELEASED opening): open-bearing arm J2_367_OPEN.', 'J2:367 天梁天府能製其惡 (:04b): LIVE_PEER (open reading, RB-W1A-01).'],
        slots: [
            { id: 'pos_female', role: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: ['pha_quan', 'liem_trinh'] })], stemIn: ['Giáp', 'Canh', 'Bính'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:04a', 'P2M3:pha_quan:menh:04b', 'P2M3:pha_quan:menh:09'], withoutArms: 'CONTESTED', why: 'Female Liêm Phá at Mão/Dậu: the opening arm is UNRESOLVED; :04a (Tử Vi in a trine), :04b and :09 are live.' },
            { id: 'contested_male_giap', role: 'contrary_21b', req: { sex: 'male', palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: ['pha_quan', 'liem_trinh'] })], stemIn: ['Giáp'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:21b', 'P2M3:pha_quan:menh:19', 'P2M3:pha_quan:menh:04a'], withoutArms: 'CONTESTED', why: 'Male, Giáp: Phá Quân Hóa Quyền in Mệnh, so :21b (喜異常) is MATCH; :19 is open (D-1).' },
            { id: 'pos_male_canh_binh', role: 'positive', req: { sex: 'male', palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: ['pha_quan', 'liem_trinh'] })], stemIn: ['Canh', 'Bính'] }, expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:19', 'P2M3:pha_quan:menh:04a'], withoutArms: 'CONTESTED', why: 'Male, Canh/Bính: :21b is not live; :19 and :04a are.' },
            { id: 'former_pos', role: 'former_positive', former: 'pos', expect: 'UNRESOLVED', livePeers: ['P2M3:pha_quan:menh:04a'], withoutArms: 'CONTESTED', why: 'The frozen positive (female), served APPLIES before the rejection: now withheld.' },
            { id: 'neg_stem', role: 'negative', req: { palaces: [M({ branchIn: ['Mão', 'Dậu'], mainHas: ['pha_quan', 'liem_trinh'] })], stemIn: ['Ất', 'Đinh', 'Mậu', 'Kỷ', 'Tân', 'Nhâm', 'Quý'] }, expect: 'DOES_NOT_APPLY', why: 'Stem outside Giáp/Canh/Bính.' },
            { id: 'neg_seat', role: 'negative', req: { palaces: [M({ branchNotIn: ['Mão', 'Dậu'], mainHas: ['pha_quan'] })], stemIn: ['Giáp', 'Canh', 'Bính'] }, expect: 'DOES_NOT_APPLY', why: 'Phá Quân at another branch.' },
        ],
    },
    {
        unitId: TS('19'), base: 'wave2b', rejection: R19, arms: [],
        defects: [
            { id: 'D1', severity: 'HIGH', clause: 'J2:349 女人入廟加權祿，旺夫益子 (:09a)', fix: 'LIVE_PEER 19↔09a: live (UNRESOLVED: D-1 入廟, D-3 權祿 slots, DSP-65) on every female Thất Sát chart, so the verse is CONTESTED wherever it was served.' },
            { id: 'D2', severity: 'MEDIUM', clause: 'exclusionVi misleading on Miếu seats (Dần/Thân, Thìn/Tuất)', fix: 'Condition side closed by D1 (09a is live at every seat). Text item.' },
            { id: 'D3', severity: 'LOW', clause: 'J2:349 陷地遇羊火，則以傷克下賤論 (:09b)', fix: 'SHOWN_TOGETHER 19↔09b (same direction).' },
        ],
        extraFindings: ['R-PP1 sweep finds further contrary clauses on the same solo female charts, not named by the rejection: J2:349 作事進退沈吟 (:02, against 作事果斷), 落空亡無威力 (:05), 丁己生人合局 (:07a), 不喜壬癸午戌生人 (:07b), 辰宮…六庚生人吉利 (:08a). Encoded as LIVE_PEERs.'],
        slots: [
            { id: 'pos_ty_ngo', role: 'positive', req: { sex: 'female', palaces: [M({ branchIn: ['Tí', 'Ngọ'], main: ['that_sat'] })] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:09a', 'M3:menh:that_sat:02', 'M3:menh:that_sat:05'], why: 'Female, Thất Sát alone at Tí/Ngọ (旺地): MATCH; :09a (入廟 open), :02 and :05 are live.' },
            { id: 'contested_temple_seat', role: 'contrary_09a', req: { sex: 'female', palaces: [M({ branchIn: ['Dần', 'Thân', 'Thìn', 'Tuất'], main: ['that_sat'] })] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:09a'], why: 'Female, Thất Sát alone at a Miếu seat (J2:352/354): the reviewer\'s case; :09a is live.' },
            { id: 'contested_loc_ton', role: 'contrary_09a', req: { sex: 'female', palaces: [M({ main: ['that_sat'], has: ['loc_ton'] })] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:09a'], why: 'Female, Lộc Tồn in Mệnh (one 祿 operand present): :09a is live.' },
            { id: 'contested_07a', role: 'contrary_07a', req: { sex: 'female', palaces: [M({ branchIn: ['Dần', 'Tí', 'Ngọ'], main: ['that_sat'] })], stemIn: ['Đinh', 'Kỷ'] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:07a'], why: 'Female, Dần/Tí/Ngọ, Đinh/Kỷ: :07a (合局) is live.' },
            { id: 'contested_07b', role: 'contrary_07b', req: { sex: 'female', palaces: [M({ branchIn: ['Dần', 'Tí', 'Ngọ'], main: ['that_sat'] })], stemIn: ['Nhâm', 'Quý'] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:07b'], why: 'Female, Nhâm/Quý: :07b (不喜壬癸…) is live.' },
            { id: 'contested_08a', role: 'contrary_08a', req: { sex: 'female', palaces: [M({ branchIn: ['Thìn'], main: ['that_sat'] })], stemIn: ['Canh'] }, expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:08a'], why: 'Female, Thìn, Canh: :08a (吉利) is live.' },
            { id: 'former_positive', role: 'former_positive', former: 'positive', expect: 'CONTESTED', livePeers: ['M3:menh:that_sat:09a'], why: 'The frozen positive (female, Thìn, Miếu), served APPLIES before the rejection: now CONTESTED.' },
            { id: 'unres_cohost', role: 'unresolved', req: { sex: 'female', palaces: [M({ mainHas: ['that_sat'], mainCountMin: 2 })] }, expect: 'UNRESOLVED', decisive: ['SCOPE-1'], why: 'A main co-host: SCOPE-1 is UNRESOLVED (not served under D8A-SOLO).' },
            { id: 'neg_male', role: 'negative', req: { sex: 'male', palaces: [M({ main: ['that_sat'] })] }, expect: 'DOES_NOT_APPLY', why: 'Male chart: the 女命 gate is NO_MATCH.' },
            { id: 'neg_absent', role: 'negative', req: { sex: 'female', palaces: [M({ mainLacks: ['that_sat'] })] }, expect: 'DOES_NOT_APPLY', why: 'No Thất Sát in Mệnh.' },
        ],
    },
];

// What each successor still needs before any chart can be served (convention-free APPLIES), in the order an owner would meet them.
export const DECISIONS = {
    'OPENING-BEARING': 'Owner D-8 (SCOPE-1 territory): does a trigger-less host-level opening of the same section (J2:378 破軍一曜最難當, J2:382 破軍女命不宜逢, J2:367 棄祖發福) bear on a specific line on the same charts? REPLACE / DIRECTIONAL readings: it does not (the arm stops firing); ADD: both apply (Rule E CONTESTED). Until ruled, the arm is UNRESOLVED on every chart.',
    'D-1': 'Owner D-1 (brightness profile): the 陷 / 入廟 leaves of J2:368 (:10b), J2:367 於陷宮 (:08, :09), J2:376 (:19), J2:378 若還陷地 (:21c), J2:382 擎羊加陷 (:24b), Thất Sát J2:349 入廟 (:09a). Under the source\'s own seat labels most of these are NO_MATCH at the served seats; the label alternative is not adopted.',
    'RU.UNDEFINED_SET 殺': 'Research: the undefined 殺 set of J2:368 / J2:378 (with D-1).',
    'H-P2-1 body_palace': 'Engineering predicate (not an owner decision): normalizeChart already marks the body palace (palace.isThan); no evaluator leaf exists. With it, :22 is NO_MATCH on male charts whose body palace is elsewhere. ATT-CONT (D-8) also tags the J2:379 meeting.',
    'DSP-64': 'Owner zone ruling (D-8 registry): does 喜紫微 hold with Tử Vi only in a trine (the :04a / :14 pair at Mão/Dậu)?',
    'D-3 / DSP-12': 'Owner D-3 (Tứ Hóa binding): J2:378 化祿科權 (:21b) on male Giáp charts.',
    'D-3 / DSP-65': 'Owner D-3 and DSP-65: Thất Sát J2:349 加權祿 (:09a): the operands are Tứ Hóa slots (UNRESOLVED under the D-3 guard) and the 權祿 quorum is open.',
    'RU.MARKER 空亡': 'Research: the 空亡 marker of Thất Sát J2:349 落空亡無威力 (:05), UNRESOLVED on every chart.',
    'H-P2-1 birth_year_branch': 'Engineering predicate: Thất Sát J2:349 不喜壬癸午戌生人 (:07b) needs the year branch (normalizeChart carries lunar.chiName; no evaluator leaf).',
    'RB-W1A-01': 'Research blocker: the reading of J2:367 天梁天府能製其惡 (:04b), which names no relation to Phá Quân.',
    'R-P1-2 (Rule E precedence)': 'Not a defect: a source conflict that stays CONTESTED until the owner rules precedence (DSP-61 Văn Khúc; J2:381 against J2:369 主困 on female charts; J2:376/377 against 主困; J2:378 化祿科權 against 不耐久 on male Giáp charts; the Thất Sát prose J2:349 against the 女命 verse J2:361).',
};
export const SUCCESSOR_DECISIONS = {
    [PQ('04a')]: ['OPENING-BEARING', 'D-1', 'RU.UNDEFINED_SET 殺', 'H-P2-1 body_palace', 'DSP-64', 'R-P1-2 (Rule E precedence)'],
    [PQ('05')]: ['OPENING-BEARING', 'D-1', 'RU.UNDEFINED_SET 殺', 'H-P2-1 body_palace', 'R-P1-2 (Rule E precedence)'],
    [PQ('07')]: ['OPENING-BEARING', 'D-1', 'RU.UNDEFINED_SET 殺', 'H-P2-1 body_palace', 'R-P1-2 (Rule E precedence)'],
    [PQ('12')]: ['OPENING-BEARING', 'RB-W1A-01', 'D-1', 'R-P1-2 (Rule E precedence)'],
    [PQ('14')]: ['OPENING-BEARING', 'RB-W1A-01', 'DSP-64', 'D-1', 'D-3 / DSP-12', 'R-P1-2 (Rule E precedence)'],
    [TS('19')]: ['D-1', 'D-3 / DSP-65', 'RU.MARKER 空亡', 'H-P2-1 birth_year_branch', 'R-P1-2 (Rule E precedence)'],
};
