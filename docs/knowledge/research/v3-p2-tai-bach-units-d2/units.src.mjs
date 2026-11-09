// Tài Bạch (財帛宮) decision-gated packet d2: the Thiên Tướng entry J2:648. AI domain research by Claude (claude-opus-5-5); not a
// human, expert or owner decision; not a release. New immutable packet; every earlier Tài Bạch packet is frozen and untouched.
//
// FORM. Palace-family form (../v3-p2-palace-units-lib buildPacket, compiler wave 5), not the Tài Bạch successor form
// (../v3-p2-tai-bach-units-2 buildPacket, wave 4). Only wave 5 runs p2Encoding.palacePendingDecisions, so only a wave-5 unit can be
// READY_PENDING_DECISION with decision keys in `blockers` and have its positive withheld (P2_DECISION_PENDING) until every key is
// active. A wave-4 (tai-bach-registry-pins) unit carries `blockers` into provenance but never yields pendingDecisions, so a gated
// unit there would not be withheld: that form must not carry these units. Wave 5 accepts palace 'tai_bach' (anchor check is
// raw.palace === family.palace) provided the unit id is not in tai-bach-registry-pins. The Tài Bạch supporting-star CO-1 arms
// (J2:653-656) and NOT_COMPUTABLE list are reused unchanged from ../v3-p2-tai-bach-units-2/lib.mjs, as in batch 5.
//
// J2:648 天相富足，紫微同財氣橫進，武曲同加四殺百工生財，廉貞同商賈生財，加羊陀火鈴空劫耗忌，成敗無積聚。
//  - Opening 天相富足 (favourable). Thiên Tướng can co-host only Tử Vi, Vũ Khúc and Liêm Trinh and the entry reads all three, so the
//    opening is solo-scoped (SCOPE-1 REPLACE, D-8a) with no UNRESOLVED pair arm.
//  - End tail 加羊陀火鈴空劫耗忌，成敗無積聚 (adverse: success and failure, nothing accumulates). EX-1: the tail reaches every clause of
//    the entry (batch-1 ruling for 紫微同財氣橫進); bare 加 is the host gate B3-ADJ-v1-016 (adopted D8-REG S1). Members, as decided:
//      羊陀火鈴 = kinh_duong, da_la, hoa_tinh, linh_tinh; 空劫 = dia_khong + dia_kiep (a named pair, not a bare 空: P2-KONG not needed);
//      耗 = or(dai_hao, tieu_hao) (MDC-P2SETS/1 S5 HAO-A; HAO-B 大耗-only recorded in decisionDisclosures);
//      忌 = Hóa Kỵ in Tài Bạch (MDC-D3/1 L-10, bare 忌 = 化忌; the M3 host-presence leaf star_present hoa_ky, SCH.TU_HOA).
//    Every member is an explicit predicate; nothing is dropped. The tail verdict itself is not authored as a served unit here.
//  - 紫微同財氣橫進 (pair, Thìn/Tuất): authored. Co-host Tử Vi entry J2:634-635 has no end tail (its mid-line 加羊陀火鈴空劫不旺
//    qualifies its opening; batch-1 ruling); its own clause for the pair, 天相同財帛蓄積, is favourable and different: disclosed, never merged.
//  - 武曲同加四殺百工生財 and 廉貞同商賈生財: NOT_AUTHORED (see below).
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';
import { ARM_A, ARM_B, ARM_C, ARM_D, ARM_NOTES, NOT_COMPUTABLE as TB_NOT_COMPUTABLE, withChild, hostPlusOpposite } from '../v3-p2-tai-bach-units-2/lib.mjs';

export const PALACE = 'tai_bach';
const { sp, or, and } = trees(PALACE);
const ADJ = 'B3-ADJ-v1-016', TAILC = ['EX-1', ADJ];
export const HAO = ['dai_hao', 'tieu_hao'];
export const TAIL_STARS = [...SAT6, ...HAO, 'hoa_ky'];
export const KEYS = { HAO: 'MDC-P2SETS/1#P2-HAO', L10: 'MDC-D3/1#L-10' };

const tail = () => or([
    or(SAT6.map(s => sp(s, TAILC)), 'SOURCE_STATED', [], TAILC),
    or(HAO.map(s => sp(s, TAILC)), 'SOURCE_STATED', [], TAILC),                       // 耗: HAO-A, disjunctive
    m({ op: 'star_present', target: PALACE, starId: 'hoa_ky' }, 'SCHOOL_RULE', ['SCH.TU_HOA'], TAILC), // 忌 = 化忌 (L-10)
], 'PROJECT_CONVENTION', TAILC);
const co1 = () => or([ARM_A(), ARM_B(), ARM_C(), ARM_D()], 'PROJECT_CONVENTION', ['CO-1']);
const exclusionTree = () => or([tail(), co1()]);

function alternatives(solo, host) {
    const ex = clean(exclusionTree()), co = ex.items[1];
    return [
        ...(solo ? [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } }] : []),
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) },
        { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(TAIL_STARS)) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: withChild(ex, 1, null) },
        { convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1].items[0]', exclusion: withChild(ex, 1, withChild(co, 0, null)) },
    ];
}
/** Decision alternatives and disclosures (not convention alternatives: p2AlternativePlan accepts registered conventions only). */
function decisionDisclosures() {
    const ex = clean(exclusionTree()), t = ex.items[0];
    return [
        { decision: KEYS.HAO, path: '$.items[0].items[1]', members: HAO, rule: 'HAO-A: bare 耗 in the malefic list 羊陀火鈴空劫耗忌 = 大耗 (dai_hao) or 小耗 (tieu_hao), read disjunctively (J2:103). 破軍 is not 耗.',
          disclose: 'Every result names the member that matched (dai_hao or tieu_hao) and states that the alternative reading HAO-B (大耗 only) exists.',
          alternative: { id: 'HAO-B', reading: '大耗 only', exclusion: withChild(ex, 0, { ...t, items: t.items.map((c, i) => i === 1 ? { op: 'star_present', target: PALACE, starId: 'dai_hao' } : c) }) } },
        { decision: KEYS.L10, path: '$.items[0].items[2]', members: ['hoa_ky'], rule: 'D3-B modified: bare 忌 = 化忌 (J2:97, 467; 陀 is listed separately in this tail). Natal Hóa only, host presence (verb 加). Evaluated only through the pinned M3-D3 agreement table; 庚 Kỵ (and 庚 Khoa, 辛 Quyền, 壬 Khoa) stay UNRESOLVED per chart.',
          disclose: 'The stem table is external to Juan 2 (attributed per school); where a disputed stem decides the outcome the school disagreement is shown and the adverse reading is never suppressed; the minority reading 忌 = 陀羅 is disclosed. Hóa Lộc / Quyền / Khoa never enter.' },
    ];
}
const ARMS = (line) => [
    { path: '$.items[0]', lines: [line], rule: 'EX-1 own end tail 加羊陀火鈴空劫耗忌，成敗無積聚 (J2:648; bare 加: host gate B3-ADJ-v1-016, adopted D8-REG S1). 耗 = 大耗 | 小耗 (MDC-P2SETS/1 HAO-A); 忌 = 化忌 (MDC-D3/1 L-10).' },
    { path: '$.items[1]', lines: [653, 654, 655, 656], rule: `CO-1 supporting-star arms: ${['A', 'B', 'C', 'D'].map(k => ARM_NOTES[k]).join('; ')}. J2:657-660 subsumed by the six-malefic tail. The 家忌 / 耗忌 halves of arms B-D are kept as authored in v3-p2-tai-bach-units-2 (UNRESOLVED, fail-closed); this packet does not re-decide them.` },
];
const NOT_COMPUTABLE = [...TB_NOT_COMPUTABLE, 'SCH.TU_HOA (忌 = 化忌, J2:648: MDC-D3/1#L-10 not active; the hoa_ky leaf is TU_HOA_BINDING_UNRESOLVED on every chart and the positive is withheld P2_DECISION_PENDING until L-10 and P2-HAO are active)'];

export const UNITS = [
    { id: 'P2:thien_tuong:tai_bach:2', host: 'thien_tuong', cohost: null, palace: PALACE, line: 648, clause: '天相富足',
      gloss: 'Thiên Tướng (alone): rich and well supplied.', valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'SOLO_OPENING',
      condition: m({ op: 'host_stars', target: PALACE, stars: ['thien_tuong'], mode: 'exact' }, 'PROJECT_CONVENTION', ['SCOPE-1']),
      exclusion: exclusionTree(), alternatives: alternatives(true, 'thien_tuong'), decisionDisclosures: decisionDisclosures(),
      notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE], branches: [2, 4, 6, 8, 10, 12], arms: ARMS(648),
      blockers: [KEYS.L10, KEYS.HAO],
      notes: 'Opening of the Thiên Tướng entry; Thiên Tướng is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. Solo-scoped (SCOPE-1 REPLACE): the entry\'s own pair clauses govern tu_vi, vu_khuc, liem_trinh. The end tail 加羊陀火鈴空劫耗忌，成敗無積聚 (success and failure, nothing accumulates) is carried whole as the exclusion: the adverse verdict wins wherever any member is in Tài Bạch.',
      roleSeat: 'solo', listed: ['tu_vi', 'vu_khuc', 'liem_trinh'] },
    { id: 'P2:thien_tuong:tai_bach:3', host: 'thien_tuong', cohost: 'tu_vi', palace: PALACE, line: 648, clause: '紫微同財氣橫進',
      gloss: 'With Tử Vi: wealth comes in abundantly and unexpectedly.', valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'CO_HOST_VARIANT',
      condition: and([sp('thien_tuong'), m({ op: 'same_palace', target: PALACE, starIds: ['thien_tuong', 'tu_vi'] })]),
      exclusion: exclusionTree(), alternatives: alternatives(false), decisionDisclosures: decisionDisclosures(),
      notComputable: NOT_COMPUTABLE, branches: [5, 11], arms: ARMS(648), blockers: [KEYS.L10, KEYS.HAO],
      notes: 'Own pair clause of the Thiên Tướng entry (Thiên Tướng + Tử Vi, Thìn/Tuất). The entry end tail reaches it (EX-1; PAIR_LEVEL alternative). The co-host Tử Vi entry (J2:634-635) has no end tail; its own clause for the same pair, 天相同財帛蓄積 (wealth accumulates), is favourable and different: disclosed beside this one per selected star, never merged or netted. 橫進 is kept (sudden, unexpected inflow).',
      roleSeat: 'pair' },
];

/** Clauses of J2:648 read and deliberately NOT authored (WITHHELD, not rejected). */
export const NOT_AUTHORED = [
    { line: 648, clause: '武曲同加四殺百工生財', reason: 'Not encodable as one honest unit. Its own condition 加四殺 (MDC-P2SETS/1 S2 SISHA-A: 擎羊/陀羅/火星/鈴星 in Tài Bạch) names exactly the 羊陀火鈴 members of the entry end tail 加羊陀火鈴空劫耗忌 (EX-1), and the co-host Vũ Khúc entry tail 加羊陀火鈴不聚極怕空亡 (J2:639, CO-1) excludes on the same members: under the primary attachment the unit would be EXCLUDED on every chart where its condition holds. Whether a clause that names 四殺 itself is outside the generic tail is an EX-1 attachment question that no decision in MDC-P2SETS/1 or MDC-D3/1 covers; the J2:506 count gradation would also have to be carried. Unblock: an EX-1 ruling for clause-named malefics (and the Vũ Khúc 空亡 KONG-A J2:639 arm).' },
    { line: 648, clause: '廉貞同商賈生財', reason: 'The co-host Liêm Trinh entry (J2:640-642) reads the same pair as 天相同富足倉箱，如耗劫天空常在官府中破財; under CO-1 its adverse 如耗劫天空 clause must be an exclusion arm. Its verb 如 ("if") has no decided zone (P2-KIAN covers bare tail 見 only), so encoding it as host presence would be an undecided operand. 耗 (HAO-A) and 天空 (KONG-A J2:642, Thiên Không or 地空 with the alternative) are decided, but the zone is not. Unblock: a zone ruling for 如.' },
    { line: 648, clause: '加羊陀火鈴空劫耗忌，成敗無積聚', reason: 'Adverse end tail: encoded as the exclusion of both authored units (never dropped). Not authored as its own served unit: a solo adverse-tail unit needs a condition shape (host gate AND malefic) the cohort anchor does not accept yet.' },
];

// ---- Witness roles (tools/search-witnesses.mjs). Predicates run on the observed Tài Bạch facts (f) and its main stars (ms).
// ---- Witness roles (tools/search-witnesses.mjs). Predicates run on the observed Tài Bạch facts (f), its main stars (ms) and the cast input.
// `expected` is the INTRINSIC result under the decided semantics (HAO-A, L-10 bare 忌 = 化忌): the primary trees evaluated by the repo
// evaluator with the Hóa Kỵ leaf read as plain host presence (school guard off). Charts whose lunar year could be 庚 are skipped wherever
// the Hóa Kỵ leaf decides the role, because 庚 Kỵ stays UNRESOLVED under L-10. Each witness also records `primaryTreeToday` (school guard
// on, decisions inactive: the Hóa Kỵ leaf is TU_HOA_BINDING_UNRESOLVED) and `registeredPathToday` = UNRESOLVED for every role (by
// design: every determinate result of a READY_PENDING_DECISION unit, DOES_NOT_APPLY included, is UNRESOLVED / P2_DECISION_PENDING).
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
const notCanh = i => (i.year - 4) % 10 !== 6 && (i.year - 5) % 10 !== 6;
for (const u of UNITS) {
    const seat = u.cohost ? ms => ms.includes(u.host) && ms.includes(u.cohost) : ms => ms.length === 1 && ms[0] === u.host;
    const noSat = f => !has(f.stars, SAT6), noHao = f => !has(f.stars, HAO), noSup = f => !has(f.stars, SUPPORT), noKy = f => !f.stars.includes('hoa_ky');
    const r = {
        positive: [(f, ms, i) => seat(ms) && noSat(f) && noHao(f) && noKy(f) && noSup(f) && !has(f.oppositeStars, TAIL_STARS) && notCanh(i), 'APPLIES'],
        excluded_sat6: [(f, ms) => seat(ms) && has(f.stars, SAT6), 'EXCLUDED'],
        excluded_dai_hao: [(f, ms) => seat(ms) && noSat(f) && f.stars.includes('dai_hao'), 'EXCLUDED'],
        excluded_tieu_hao: [(f, ms) => seat(ms) && noSat(f) && f.stars.includes('tieu_hao'), 'EXCLUDED'],
        excluded_hoa_ky: [(f, ms, i) => seat(ms) && noSat(f) && noHao(f) && f.stars.includes('hoa_ky') && notCanh(i), 'EXCLUDED'],
        support_only: [(f, ms, i) => seat(ms) && noSat(f) && noHao(f) && noKy(f) && !noSup(f) && notCanh(i), 'UNRESOLVED'],
        opposite_only_tail_star: [(f, ms, i) => seat(ms) && noSat(f) && noHao(f) && noKy(f) && noSup(f) && has(f.oppositeStars, TAIL_STARS) && notCanh(i), 'APPLIES'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
    if (u.cohost) {
        // No chart of the 1960-2010 search grid puts 大耗 or 小耗 in Tài Bạch with Tử Vi + Thiên Tướng (Thìn/Tuất), so the pair has no
        // 耗 witness; its 耗 arm is the same encoded subtree, witnessed on the solo unit.
        delete r.excluded_dai_hao; delete r.excluded_tieu_hao;
        r.wrong_cohost = [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost) && ms.length > 1, 'DOES_NOT_APPLY'];
        r.solo_host = [(f, ms) => ms.length === 1 && ms[0] === u.host, 'DOES_NOT_APPLY'];
    } else r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
    u.roles = r;
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'The seat holds with no tail member (羊陀火鈴空劫, 大耗/小耗, Hóa Kỵ) and no supporting star of the CO-1 arms in Tài Bạch or opposite, in a non-庚 year: APPLIES under the decided semantics. Today the primary tree is UNRESOLVED (Hóa Kỵ leaf guarded) and the registered path gives UNRESOLVED / P2_DECISION_PENDING.',
    excluded_sat6: 'The seat holds and one of 羊陀火鈴空劫 is in Tài Bạch: the adverse end tail governs, EXCLUDED.',
    excluded_dai_hao: 'Decided operand fires: 大耗 (dai_hao) is in Tài Bạch, a member of 耗 under HAO-A: EXCLUDED (matched member dai_hao; HAO-B 大耗-only agrees).',
    excluded_tieu_hao: 'Decided operand fires: 小耗 (tieu_hao) is in Tài Bạch, a member of 耗 under HAO-A: EXCLUDED (matched member tieu_hao). Under the disclosed HAO-B reading (大耗 only) this chart would not be excluded by 耗.',
    excluded_hoa_ky: 'Decided operand fires: Hóa Kỵ is in Tài Bạch in a non-庚 year (忌 = 化忌, L-10): EXCLUDED. Today the leaf is TU_HOA_BINDING_UNRESOLVED, so the primary tree is UNRESOLVED.',
    support_only: 'A supporting star of the CO-1 arms (J2:653-656) is in Tài Bạch with no tail member: its arm is UNRESOLVED (grade, 家忌 / 耗忌 open as authored in v3-p2-tai-bach-units-2): UNRESOLVED.',
    opposite_only_tail_star: 'A tail member sits only in the opposite palace: the host gate does not fire, so the primary result is APPLIES; the HOST_PLUS_OPPOSITE alternative is decisive, so the served state is APPLIES_UNDER_CONVENTION with disclosure, never a plain positive.',
    wrong_host: 'Thiên Tướng is not in Tài Bạch: the unit does not apply.',
    wrong_cohost: 'Thiên Tướng is in Tài Bạch with another main star, not Tử Vi: the unit does not apply.',
    solo_host: 'Thiên Tướng is alone among main stars in Tài Bạch: the pair unit does not apply.',
    listed_cohost: 'Thiên Tướng shares Tài Bạch with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.',
}[role] ?? `${role}: ${expected}`);
