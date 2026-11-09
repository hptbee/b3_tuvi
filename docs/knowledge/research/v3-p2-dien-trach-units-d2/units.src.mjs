// Điền Trạch (田宅宮) decision-gated batch D2: the two entry openings whose end tails need the MDC-P2SETS/1 operand decisions and
// the Tứ Hóa decision L-10: Phá Quân J2:779 (耗忌全無) and Thiên Đồng J2:771 (加羊陀火鈴空忌全無).
// AI domain research by Claude (claude-opus-5-5), every filter re-checked by hand against the exact characters of J2:765-788; not a
// human, expert or owner decision; not a release. New immutable packet: batches 1, 3 and 4 (../v3-p2-dien-trach-units,
// ../v3-p2-dien-trach-units-3, ../v3-p2-dien-trach-units-4) are frozen and not edited. The exclusion builder and the CO-1
// supporting-star arms J2:780-787 (release precondition H4) are batch 1/4's, copied unchanged; the solo seat gate (SCOPE-1, D-8a S1)
// is the batch-4 form.
//
// Decision gating (MDC-P2SETS/1, RECOMMENDED_DECISIONS, AI_DECISION_PENDING_OWNER_ADOPTION): build-units.mjs marks each unit
// READY_PENDING_DECISION with the exact decision keys it needs (BLOCKERS below). The members are encoded explicitly; the decisions only
// authorise that encoding. While a key is inactive the repo evaluates the unit as encoded (baseline) and the 化忌 leaf stays
// TU_HOA_BINDING_UNRESOLVED, so no positive result can be produced today.
//
// Attachment (re-read against J2:771, 779-787):
//  - J2:779 破軍在子午宮守祖業榮昌，但見有進退，加羊陀火鈴退祖田少，紫微同有見成家業，廉貞同先破後有置，耗忌全無.
//    Opening 破軍在子午宮守祖業榮昌，但見有進退 (MIXED: keeps the ancestral estate with honour, but sees advance and retreat; both
//    limbs kept). Branch-keyed (子午 = Tý/Ngọ), not a 廟/旺/陷 grade; Phá Quân has no main co-host at Tý/Ngọ, so the branch gate is
//    the seat. Tail 加羊陀火鈴退祖田少 follows the opening directly: EX-1 over the four listed malefics (an explicit list, not the term
//    四殺, so P2-SISHA is not needed; 空劫 are not in this list). End tail 耗忌全無 (entry level, EX-1): 耗 = 大耗 or 小耗 (P2-HAO,
//    HAO-A; 破軍 is never its own 耗; HAO-B alternative 大耗 only), 忌 = 化忌 (MDC-D3/1 L-10; 陀羅 minority reading disclosed).
//  - J2:771 天同先少後多，自置甚旺，巨門同田少，太陰同入廟大富，天梁同先退後進，加羊陀火鈴空忌全無.
//    Opening 天同先少後多，自置甚旺 (FAVOURABLE). The entry reads all three possible co-hosts (巨門, 太陰, 天梁): exact solo gate.
//    End tail 加羊陀火鈴空忌全無 (entry level, EX-1, host gate): 羊陀火鈴 explicit; bare 空 in a 羊陀火鈴 list = 地空 (P2-KONG, KONG-A;
//    KONG-B Tuần/Triệt alternative disclosed, marker predicate refused, SP-01); 忌 = 化忌 (L-10). 地劫 is not in this tail.
import { m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'dien_trach';
const { sp, or, and, unresolved, bright, malefics } = trees(PALACE);
const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', S1 = ['SCOPE-1'];
const K = { HAO: 'MDC-P2SETS/1#P2-HAO', KONG: 'MDC-P2SETS/1#P2-KONG', L10: 'MDC-D3/1#L-10' };

// ---- Batch-1/4 CO-1 supporting-star arms J2:780-787 (unchanged).
function co1Arms({ hpo = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('van_xuong', W), sp('van_khuc', W), sp('ta_phu', W), sp('loc_ton', W)], 'SOURCE_STATED', [], W),
            malefics(SAT6, { hpo, conventions: [], within: W })], 'SOURCE_STATED', [], W),
        sp('da_la', W),
        sp('linh_tinh', W),
        and([sp('hoa_tinh', W), malefics(['dia_khong', 'dia_kiep'], { hpo, within: [...W, ADJ] })], 'SOURCE_STATED', [], W),
        and([sp('hoa_tinh', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    return or(arms, 'PROJECT_CONVENTION', ['CO-1']);
}
const GRADE_ARM = 5;

// ---- Decided operand leaves (encoded explicitly; the decision only authorises them).
const TAILC = ['EX-1', ADJ];
const hoaKy = within => m({ op: 'star_present', target: PALACE, starId: 'hoa_ky' }, 'SCHOOL_RULE', ['SCH.TU_HOA'], within);   // 忌 = 化忌 (L-10)
const hao = within => or([sp('dai_hao', within), sp('tieu_hao', within)], 'SOURCE_STATED', ['DSP-12'], within);              // 耗 = 大耗 | 小耗 (HAO-A)
// A tail is a list of members: plain star ids, 'HAO' or 'KY'. Host-gated; hpo = B3-ADJ-v1-016 HOST_PLUS_OPPOSITE rewrite.
const memberIds = member => member === 'HAO' ? ['dai_hao', 'tieu_hao'] : member === 'KY' ? ['hoa_ky'] : [member];
function tailNode(members, { hpo = false, haoOnlyDai = false } = {}) {
    if (hpo) {
        const ids = members.flatMap(x => (x === 'HAO' && haoOnlyDai ? ['dai_hao'] : memberIds(x)));
        return m({ op: 'or', items: [{ op: 'or', items: ids.map(s => ({ op: 'star_present', target: PALACE, starId: s })) },
            { op: 'and', items: [{ op: 'or', items: ids.map(s => ({ op: 'opposite', target: PALACE, starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] }] },
            'PROJECT_CONVENTION', TAILC, TAILC);
    }
    const items = members.map(x => x === 'HAO' ? (haoOnlyDai ? sp('dai_hao', TAILC) : hao(TAILC)) : x === 'KY' ? hoaKy(TAILC) : sp(x, TAILC));
    return or(items, 'PROJECT_CONVENTION', TAILC);
}
/** exclusion = or([...tails, CO-1 arms]); tails[i] = { members, lines, text }. */
// `pre` (Phá Quân): the branch scope 子午 as the first exclusion arm, so the solo gate stays the condition root (host_stars exact), the
// form of the released Huynh Đệ Thất Sát unit (../v3-p2-huynh-de-units-2): Phá Quân alone outside Tý / Ngọ is EXCLUDED.
export const PQ_OTHER_BRANCHES = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12];
const branchArm = () => m({ op: 'branch', target: PALACE, branchIds: PQ_OTHER_BRANCHES });
function exclusion(tails, { pre = false, hpo = null, dropTail = null, dropCo1 = false, dropArm = null, haoOnlyDai = false } = {}) {
    const items = [...(pre ? [branchArm()] : []), ...tails.map((t, i) => (i === dropTail ? null : tailNode(t.members, { hpo: hpo === i, haoOnlyDai })))];
    if (!dropCo1) items.push(co1Arms({ hpo: hpo !== null, dropArm }));
    const kept = items.filter(Boolean);
    return kept.length === 1 ? kept[0] : or(kept);
}
function alternatives(tails, host, { soloGate, pre = false }) {
    const o = pre ? 1 : 0, alts = [], co1 = `$.items[${tails.length + o}]`;
    if (soloGate) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    tails.forEach((t, i) => {
        alts.push({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${t.text} does not reach the opening)`, path: `$.items[${i + o}]`, exclusion: clean(exclusion(tails, { pre, dropTail: i })) });
        alts.push({ convention: ADJ, alternative: `HOST_PLUS_OPPOSITE (generated, tail ${t.text})`, path: `$.items[${i + o}]`, exclusion: clean(exclusion(tails, { pre, hpo: i })) });
        const h = t.members.indexOf('HAO');
        if (h >= 0) alts.push({ convention: 'DSP-12', alternative: `HAO-B (MDC-P2SETS/1#P2-HAO disclosed alternative: 耗 = 大耗 only, 小耗 not a member)`, path: `$.items[${i + o}].items[${h}]`, exclusion: clean(exclusion(tails, { pre, haoOnlyDai: true })) });
    });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: co1, exclusion: clean(exclusion(tails, { pre, dropCo1: true })) });
    alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${co1}.items[${GRADE_ARM}]`, exclusion: clean(exclusion(tails, { pre, dropArm: GRADE_ARM })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1; J2:784 Kình Dương arm)', 'SOLO-DEF (獨守, J2:786: not adopted; the Hỏa Tinh arm is UNRESOLVED whenever the star is present)', 'RU.UNDEFINED_SET (吉星 not defined: J2:780-787)',
    'SCH.TU_HOA (化忌: MDC-D3/1 L-10 agreement table; disputed stems 庚 Khoa, 庚 Kỵ, 辛 Quyền, 壬 Khoa stay UNRESOLVED with the school disagreement shown; the table is external to Juan 2; natal Hóa only)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:780-787): J2:780-783 Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED (host gate B3-ADJ-v1-016); J2:785 Đà La 退祖辛勤度日 and J2:787 Linh Tinh 退祖 EXCLUDED; J2:786 Hỏa Tinh + 空劫 EXCLUDED, Hỏa Tinh otherwise UNRESOLVED (獨守 / 會吉星 open); J2:784 Kình Dương brightness leaf (R-GRADE, D-1 open) UNRESOLVED. J2:788 鬥君 is annual.';
const armList = (tails, line, pre = false) => [...(pre ? [{ path: '$.items[0]', lines: [line], rule: 'Branch scope of the opening 破軍在子午宮 (J2:779): Phá Quân alone in Điền Trạch outside Tý / Ngọ is EXCLUDED from this opening (the opening is stated only for 子午).' }] : []),
    ...tails.map((t, i) => ({ path: `$.items[${i + (pre ? 1 : 0)}]`, lines: [line], rule: t.rule })),
    { path: `$.items[${tails.length + (pre ? 1 : 0)}]`, lines: [780, 781, 782, 783, 784, 785, 786, 787], rule: `${ARM_RULE} Arms naming a malefic of an own tail are subsumed by that tail.` }];

const DISCLOSE = {
    HAO: 'Decision P2-HAO (HAO-A, MDC-P2SETS/1, AI recommendation pending owner adoption): bare 耗 = 大耗 (Đại Hao) or 小耗 (Tiểu Hao), read disjunctively (J2:103); every result names the member that matched; the alternative HAO-B (大耗 only) exists and is recorded in alternatives. 破軍 is never counted as 耗.',
    KONG: 'Decision P2-KONG (KONG-A narrowed, MDC-P2SETS/1, AI recommendation pending owner adoption): bare 空 in a 羊陀火鈴 list = 地空 (Địa Không; J2:506). The KONG-B alternative (空 = Tuần / Triệt 空亡) is disclosed; that marker predicate is refused (SP-01), so it is not encoded.',
    KY: 'Decision MDC-D3/1 L-10 (D3-B modified, AI recommendation pending owner adoption): bare 忌 = 化忌 (Hóa Kỵ; J2:97, 467; tails list 陀 separately). The 陀羅 reading of 忌 is a disclosed minority alternative (Đà La is in this tail anyway). Natal Hóa only, evaluated through the registered agreement table (external to Juan 2); disputed stems (庚 Kỵ among them) stay UNRESOLVED with the school disagreement shown and never hide the adverse tail.',
};
export const BLOCKERS = {
    'P2:pha_quan:dien_trach:1': [K.HAO, K.L10].sort(),
    'P2:thien_dong:dien_trach:1': [K.KONG, K.L10].sort(),
};

const PQ_TAILS = [
    { members: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], text: '加羊陀火鈴退祖田少', rule: 'EX-1 own tail 加羊陀火鈴退祖田少 (J2:779, directly after the opening; host gate B3-ADJ-v1-016): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh in Điền Trạch EXCLUDE.' },
    { members: ['HAO', 'KY'], text: '耗忌全無', rule: 'EX-1 entry-level end tail 耗忌全無 (J2:779; host gate): 耗 = Đại Hao or Tiểu Hao (P2-HAO, HAO-A; HAO-B alternative), 忌 = Hóa Kỵ (MDC-D3/1 L-10, SCH.TU_HOA) in Điền Trạch EXCLUDE.' },
];
const TD_TAILS = [
    { members: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'KY'], text: '加羊陀火鈴空忌全無', rule: 'EX-1 entry-level end tail 加羊陀火鈴空忌全無 (J2:771; host gate B3-ADJ-v1-016): Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không (bare 空, P2-KONG KONG-A) and Hóa Kỵ (忌, MDC-D3/1 L-10, SCH.TU_HOA) in Điền Trạch EXCLUDE. 地劫 is not in this tail.' },
];

export const UNITS = [
    { id: 'P2:pha_quan:dien_trach:1', host: 'pha_quan', cohost: null, palace: PALACE, line: 779, clause: '破軍在子午宮守祖業榮昌，但見有進退',
        gloss: 'Phá Quân in Tý or Ngọ: keeps the ancestral estate with honour, but sees advance and retreat.', valence: 'MIXED', domains: ['PROPERTY'], kind: 'SOLO_OPENING',
        condition: m({ op: 'host_stars', target: PALACE, stars: ['pha_quan'], mode: 'exact' }, 'PROJECT_CONVENTION', S1),
        exclusion: exclusion(PQ_TAILS, { pre: true }), alternatives: alternatives(PQ_TAILS, 'pha_quan', { soloGate: true, pre: true }), branches: [1, 7],
        notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: armList(PQ_TAILS, 779, true),
        notes: `Opening of the Phá Quân entry, kept whole with both limbs (守祖業榮昌 / 但見有進退). Branch-keyed 子午 (Tý / Ngọ), not a brightness grade; Phá Quân has no main co-host at Tý or Ngọ. Solo gate host_stars exact is the condition root (paired seats DOES_NOT_APPLY; the entry reads 紫微同 and 廉貞同 in its own pair clauses, Vũ Khúc seat not read by this opening either); the 子午 scope is the first exclusion arm (Phá Quân alone at Dần, Thân, Thìn, Tuất: EXCLUDED). The tail 加羊陀火鈴退祖田少 (leaves the ancestral estate, few fields) follows the opening directly and the entry-level end tail 耗忌全無 (none at all) is never dropped; both are carried as the exclusion. The pair clauses 紫微同有見成家業 and 廉貞同先破後有置 read other seats and are not encoded here. ${DISCLOSE.HAO} ${DISCLOSE.KY}`,
        tails: PQ_TAILS, listed: [], openCohosts: [] },
    { id: 'P2:thien_dong:dien_trach:1', host: 'thien_dong', cohost: null, palace: PALACE, line: 771, clause: '天同先少後多，自置甚旺',
        gloss: 'Thiên Đồng (alone): little at first, more later; acquires property by own effort, very prosperous.', valence: 'FAVOURABLE', domains: ['PROPERTY'], kind: 'SOLO_OPENING',
        condition: m({ op: 'host_stars', target: PALACE, stars: ['thien_dong'], mode: 'exact' }, 'PROJECT_CONVENTION', S1),
        exclusion: exclusion(TD_TAILS), alternatives: alternatives(TD_TAILS, 'thien_dong', { soloGate: true }), branches: [4, 5, 6, 10, 11, 12],
        notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: armList(TD_TAILS, 771),
        notes: `Opening of the Thiên Đồng entry; Thiên Đồng is alone among main stars at Mão, Thìn, Tỵ, Dậu, Tuất, Hợi. Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern cu_mon, thai_am, thien_luong. The entry-level end tail 加羊陀火鈴空忌全無 (none at all) is never dropped and is carried as the exclusion. ${DISCLOSE.KONG} ${DISCLOSE.KY}`,
        tails: TD_TAILS, listed: ['cu_mon', 'thai_am', 'thien_luong'], openCohosts: [] },
];
export const NOT_AUTHORED = [];

// ---- Witness search plan (tools/search-witnesses.mjs). Predicates run on the observed Điền Trạch facts (f) and its main stars (ms).
// Expected values are the INTRINSIC results under the decided semantics (the encoded trees evaluated with the decided members; Hóa Kỵ
// read from the cast on a non-disputed stem). The registered path today gives UNRESOLVED (P2_DECISION_PENDING) for every role, by design
// for a READY_PENDING_DECISION unit: recorded per witness as registeredToday.
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const tailIds = u.tails.flatMap(t => t.members.flatMap(memberIds)), plainTail = tailIds.filter(s => s !== 'hoa_ky');
    const seat = u.id.startsWith('P2:pha_quan') ? (f, ms) => ms.includes('pha_quan') && [1, 7].includes(f.branchId) : (f, ms) => ms.length === 1 && ms[0] === u.host;
    const clear = f => !has(f.stars, [...SAT6, ...tailIds, ...SUPPORT]);
    const agreed = f => ![0, 1].includes(f.year % 10);   // keep clear of 庚 (disputed 庚 Kỵ) and its lunar-year boundary
    const r = {
        positive: [(f, ms) => seat(f, ms) && agreed(f) && clear(f) && !has(f.oppositeStars, [...SAT6, ...tailIds]), 'APPLIES'],
        hoa_ky_member: [(f, ms) => seat(f, ms) && agreed(f) && f.stars.includes('hoa_ky') && !has(f.stars, [...SAT6, ...plainTail]), 'EXCLUDED'],
        tail_malefic: [(f, ms) => seat(f, ms) && has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']), 'EXCLUDED'],
        support_with_kiep: [(f, ms) => seat(f, ms) && has(f.stars, SUPPORT) && f.stars.includes('dia_kiep') && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']), 'EXCLUDED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    if (u.id.startsWith('P2:pha_quan')) {
        r.hao_member_dai_hao = [(f, ms) => seat(f, ms) && f.stars.includes('dai_hao') && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']), 'EXCLUDED'];
        r.hao_member_tieu_hao = [(f, ms) => seat(f, ms) && f.stars.includes('tieu_hao') && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']), 'EXCLUDED'];
        r.other_branch = [(f, ms) => ms.length === 1 && ms[0] === 'pha_quan' && ![1, 7].includes(f.branchId), 'EXCLUDED'];
        r.paired_seat = [(f, ms) => ms.includes('pha_quan') && ms.length > 1, 'DOES_NOT_APPLY'];
    } else {
        r.kong_member_dia_khong = [(f, ms) => seat(f, ms) && f.stars.includes('dia_khong') && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...SUPPORT]), 'EXCLUDED'];
        r.kiep_only_not_in_tail = [(f, ms) => seat(f, ms) && agreed(f) && f.stars.includes('dia_kiep') && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'hoa_ky', ...SUPPORT]) && !has(f.oppositeStars, SAT6), 'APPLIES'];
        r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
    }
    u.roles = r;
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'The seat holds on a stem whose Hóa Kỵ is agreed (not 庚), with no tail member (Hóa Kỵ included), no other malefic and no supporting star in Điền Trạch, and no tail star opposite: intrinsic APPLIES under the decided semantics.',
    hoa_ky_member: 'The seat holds on a non-disputed stem with Hóa Kỵ (忌 = 化忌, MDC-D3/1 L-10) in Điền Trạch (possibly carried by a supporting star) and no plain tail malefic: the end tail fires, intrinsic EXCLUDED. On a 庚 chart it would stay UNRESOLVED with the school disagreement shown.',
    tail_malefic: 'The seat holds and Kình Dương, Đà La, Hỏa Tinh or Linh Tinh of the own tail is in Điền Trạch: the adverse tail governs, EXCLUDED.',
    support_with_kiep: 'The seat holds with Văn Xương, Văn Khúc, Tả Phù or Lộc Tồn together with Địa Kiếp in Điền Trạch (CO-1 arms J2:780-783): EXCLUDED.',
    wrong_host: 'The host star is not in Điền Trạch: the unit does not apply.',
    hao_member_dai_hao: 'The seat holds with Đại Hao in Điền Trạch: 耗 member 大耗 (P2-HAO HAO-A; also a member under HAO-B) fires the end tail 耗忌全無: EXCLUDED; the matched member is Đại Hao.',
    hao_member_tieu_hao: 'The seat holds with Tiểu Hao in Điền Trạch: 耗 member 小耗 (P2-HAO HAO-A) fires the end tail 耗忌全無: EXCLUDED; the matched member is Tiểu Hao, and under the disclosed HAO-B alternative it would not be a member.',
    other_branch: 'Phá Quân is alone in Điền Trạch outside Tý / Ngọ: the first exclusion arm (branch scope 子午) fires, EXCLUDED.',
    paired_seat: 'Phá Quân shares Điền Trạch with another main star: the solo gate fails, DOES_NOT_APPLY (the entry reads its pairs in its own clauses).',
    kong_member_dia_khong: 'The seat holds with Địa Không in Điền Trạch: bare 空 = 地空 (P2-KONG KONG-A) fires the end tail: EXCLUDED (KONG-B Tuần / Triệt alternative disclosed, not encoded).',
    kiep_only_not_in_tail: 'The seat holds with Địa Kiếp only (not in the 加羊陀火鈴空忌 tail), no supporting star, no Hóa Kỵ, non-disputed stem: no exclusion fires, intrinsic APPLIES (地劫 is never added to the tail).',
    listed_cohost: 'The host shares Điền Trạch with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.',
}[role] ?? `${role}: ${expected}`);
