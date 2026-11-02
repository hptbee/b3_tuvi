#!/usr/bin/env node
// Witness search for wave2f-units.json (M3 Menh wave 2f, Tu Vi and Thien Phu). Evidence tool, deterministic, read-only on the
// engine: it casts charts with the production calendar and chart engine, moves no star, and writes only ../witness-inputs.json.
//   node tools/search-witnesses.mjs          write witness-inputs.json
//   node tools/search-witnesses.mjs --check  exit 1 if the committed file differs
//
// Order of search (per witness requirement, first match wins):
//   1. the distinct ENGINE_CAST witness casts of the existing M3 wave packets (the wave witness corpus), in file order;
//   2. a seeded pool of birth inputs (mulberry32, seed POOL.seed; COMPUTED calendar certainty only).
// Every requirement below states the chart facts the unit's tree and relations need; the EXPECTED result and the live peers are
// authored here from the trees and relations (contract 7.1: no live peer -> APPLIES, a live LIVE_PEER -> CONTESTED, a failed
// operand -> DOES_NOT_APPLY), never read back from the evaluator. verify-witnesses.mjs then compares the evaluator with these
// expectations and live peers.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRS, castChart, chartFacts, core, evaluator, factProblems, ROOT } from './eval-lib.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lf = (t) => t.replace(/\r\n/g, '\n');
const POOL = { birthInputs: 400000, years: [1940, 2024], hours: 'even hours 0-22', seed: 20261102 };
const CORPUS_FILES = [
    'v3-m3-menh-wave1a-units/menh-wave1a-units.json', 'v3-m3-menh-wave1b-units/wave1b-units.json', 'v3-m3-menh-wave2a-units/wave2a-units.json',
    'v3-m3-menh-wave2b-units/wave2b-units.json', 'v3-m3-menh-wave2c-units/wave2c-units.json', 'v3-m3-menh-wave2-existing-reconciliation/gap-units.json',
    'v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json',
];
const SAT = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const KK = ['dia_khong', 'dia_kiep'];
const ext = (star, id) => `menh:${star}@${id}`;
const X = { tu_vi_10: ext('tu_vi', 'CSI-v1-tu_vi-menh-10'), tp_v2_01: ext('thien_phu', 'CSI-v2-thien_phu-menh-01'), tp_12: ext('thien_phu', 'CSI-v1-thien_phu-menh-12'), tp_13: ext('thien_phu', 'CSI-v1-thien_phu-menh-13'), tp_v2_04: ext('thien_phu', 'CSI-v2-thien_phu-menh-04'),
    tp_08: ext('thien_phu', 'CSI-v1-thien_phu-menh-08'), tp_11: ext('thien_phu', 'CSI-v1-thien_phu-menh-11'), tp_v2_02: ext('thien_phu', 'CSI-v2-thien_phu-menh-02'), tp_09: ext('thien_phu', 'CSI-v1-thien_phu-menh-09'), kk246: 'menh:thien_phu@J2:246' };

// ---- chart summary used by the requirements
function summary(chart, hourBranch) {
    const facts = chartFacts(chart, hourBranch);
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const at = (k) => chart.palaces.find((x) => x.branchId === ((menh.branchId - 1 + k) % 12) + 1);
    const zone = [menh, at(4), at(8), at(6)]; // tam phuong tu chinh: Menh, quan loc, tai bach, thien di
    const ids = (p) => p.stars.map((s) => s.starId);
    const trine = zone.slice(0, 3);
    const inMenh = new Set(ids(menh));
    let st = null;
    return {
        // the production-evaluator status of a literal tree on this chart (D-3 guard on), built lazily: used only by the R5 co-host peers
        status: (tree) => (st ??= evaluator(chart, true))(tree),
        facts, menh, zone, stem: chart.lunar.canName, sex: facts.sex, seat: menh.branchName, main: facts.menhMain, inMenh,
        satZone: SAT.filter((s) => zone.some((p) => ids(p).includes(s))),
        satTrine: SAT.filter((s) => trine.some((p) => ids(p).includes(s))),
        kk: KK.filter((s) => inMenh.has(s)),
        tuViTrine: trine.some((p) => ids(p).includes('tu_vi')),
        has: (s) => inMenh.has(s),
        hostIs: (s) => facts.menhMain.includes(s),
    };
}
const TV = 'tu_vi', TP = 'thien_phu';

/** Authored live-peer sets (RELATION_RULE R1-R3), from the relation list in units.src.mjs and the CSI/wave 2d literal conditions. */
const M3W2 = (id) => `M3W2:menh:${id}`;
const peersTv09 = (c) => [...(c.seat === 'Tí' && c.has('loc_ton') ? [X.tu_vi_10] : []), ...(c.sex === 'male' ? [M3W2('tu_vi:17a'), M3W2('tu_vi:17b')] : [])];
const peersTpArms = (c) => [...(c.satZone.length ? [X.tp_v2_01] : []), ...(c.sex === 'male' && c.satTrine.length ? [X.tp_12] : []), ...(c.sex === 'male' && c.kk.length ? [X.tp_13] : []), ...(c.kk.length ? [X.kk246] : []), ...(c.sex === 'female' && c.satZone.length ? [X.tp_v2_04] : [])];
const peers06b = (c) => [...(c.seat === 'Thìn' ? [X.tp_08, X.tp_11] : []), ...(c.sex === 'female' ? [X.tp_v2_02] : []), ...(c.sex === 'female' && c.seat === 'Thìn' && c.tuViTrine ? [M3W2('thien_phu:16b')] : []), ...(c.seat === 'Mùi' ? [X.tp_09] : [])];

// ---- R5 co-host peers (Rule E, contract 6.3). A peer is live when its LITERAL condition is MATCH or UNRESOLVED (the production absence guard of an
// external peer); a wave 2b peer (relation `right`) is live when its intrinsic result is MATCH or UNRESOLVED (production: the batch member).
const jr = (p) => JSON.parse(lf(readFileSync(join(ROOT, 'docs/knowledge/research', p), 'utf8')));
const W1A = jr('v3-m3-menh-wave1a-units/menh-wave1a-units.json'), W2B = jr('v3-m3-menh-wave2b-units/wave2b-units.json'), SPECS = jr('contextual-stars-v2/SPECS.json');
const VK06B = W1A.units.find((u) => u.unitId === 'P2M3:vu_khuc:menh:06b');
const CSI_TV12 = SPECS.candidates.find((x) => x.id === 'CSI-v1-tu_vi-menh-12');
const LT = (id) => W2B.units.find((u) => u.unitId === `M3:menh:liem_trinh:${id}`);
const isLive = (r) => r === 'MATCH' || r === 'UNRESOLVED';
const X5 = { vk06b: `menh:vu_khuc@J2:${VK06B.locator.line}`, tv12: ext('tu_vi', 'CSI-v1-tu_vi-menh-12') };
const ltLive = (c, id) => isLive(core(c.status, LT(id), LT(id).condition, LT(id).exclusion));
const R5_05 = { [X5.vk06b]: (c) => isLive(c.status(VK06B.condition)), 'M3:menh:liem_trinh:25': (c) => ltLive(c, '25'), [X5.tv12]: (c) => isLive(c.status(CSI_TV12.condition)) };
const R5_06B_IDS = ['03a', '04', '10a', '14a', '14b', '15a', '22', '24', '27'];
const R5_06B = Object.fromEntries(R5_06B_IDS.map((id) => [`M3:menh:liem_trinh:${id}`, (c) => ltLive(c, id)]));
const r5Of = (table) => (c) => Object.entries(table).filter(([, f]) => f(c)).map(([id]) => id);
const r5_05 = r5Of(R5_05), r5_06b = r5Of(R5_06B);
const peers05 = (c) => [...peersTpArms(c), ...r5_05(c)];
const peers06bAll = (c) => [...peers06b(c), ...r5_06b(c)];

// ---- requirements (id, role, expected, predicate, facts to record, why)
const sexName = (c) => (c.sex === 'male' ? 'male' : 'female');
const seatFacts = (c, extra = {}) => ({ palace: 'menh', branch: c.seat, main: [...c.main], has: extra.has ?? [], lacks: extra.lacks ?? [] });
const zoneFacts = (c, lacks) => c.zone.slice(1).map((p) => ({ palace: p.functionId, branch: p.branchName, lacks: [...lacks] }));
const base = (c, extra) => ({ palaces: [seatFacts(c, extra), ...(extra?.zoneLacks ? zoneFacts(c, extra.zoneLacks) : [])], birthStem: c.stem, sex: sexName(c) });
const hostMain = (s) => (c) => c.hostIs(s);
const REQ = [];
const add = (unit, id, role, expected, test, facts, peersOf, why) => REQ.push({ unit, id, role, expected, test, facts, peersOf, why });

// ===== tu_vi:09  (子宮 .. 壬癸生人不耐久; Tí, Nhâm/Quý)
const U09 = 'M3:menh:tu_vi:09';
add(U09, 'positive', 'POSITIVE', 'APPLIES', (c) => hostMain(TV)(c) && c.seat === 'Tí' && c.sex === 'female' && c.stem === 'Nhâm' && !c.has('loc_ton'),
    (c) => base(c, { lacks: ['loc_ton'] }), peersTv09, 'Tử Vi in Mệnh at Tí, female, Nhâm year: host, seat and stem hold. Lộc Tồn is at Hợi in a Nhâm year, so the CSI-v1-tu_vi-menh-10 guard fails, and the male-only wave 2d peers 17a/17b fail on the sex operand: no live peer.');
add(U09, 'contested_quy', 'CONTESTED', 'CONTESTED', (c) => hostMain(TV)(c) && c.seat === 'Tí' && c.sex === 'female' && c.stem === 'Quý' && c.has('loc_ton'),
    (c) => base(c, { has: ['loc_ton'] }), peersTv09, 'Tử Vi in Mệnh at Tí, female, Quý year: the unit holds. Lộc Tồn is at Tí in a Quý year, so the literal condition of CSI-v1-tu_vi-menh-10 (與祿存同奇特, SPECS conflict, R1) is MATCH: a live peer, so Rule E gives CONTESTED. Female: the male-only 17a/17b are not live.');
add(U09, 'contested_male', 'CONTESTED', 'CONTESTED', (c) => hostMain(TV)(c) && c.seat === 'Tí' && c.sex === 'male' && c.stem === 'Nhâm' && !c.has('loc_ton'),
    (c) => base(c, { lacks: ['loc_ton'] }), peersTv09, 'Tử Vi in Mệnh at Tí, male, Nhâm year: the unit holds. The male verse peers carried from wave 2d (17a, 17b, R1) are evaluated on a male chart with Tử Vi in Mệnh and both stay UNRESOLVED (unresolved formation operand): live peers, so CONTESTED. Lộc Tồn is at Hợi, so CSI-v1-tu_vi-menh-10 is not live.');
add(U09, 'negative_stem', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => hostMain(TV)(c) && c.seat === 'Tí' && !['Nhâm', 'Quý'].includes(c.stem) && c.sex === 'female',
    (c) => base(c), peersTv09, 'Tử Vi in Mệnh at Tí, but the birth stem is not Nhâm or Quý: the stem operand fails.');
add(U09, 'negative_seat', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => hostMain(TV)(c) && c.seat === 'Ngọ' && ['Nhâm', 'Quý'].includes(c.stem) && c.sex === 'female',
    (c) => base(c), peersTv09, 'Tử Vi in Mệnh at Ngọ (not Tí) in a Nhâm or Quý year: the seat operand fails.');
add(U09, 'negative_absent', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => !c.main.includes(TV) && !c.inMenh.has(TV) && c.seat === 'Tí' && ['Nhâm', 'Quý'].includes(c.stem) && c.sex === 'female',
    (c) => base(c), peersTv09, 'Mệnh at Tí in a Nhâm or Quý year, but Tử Vi is not in Mệnh: the host operand fails.');

// ===== tu_vi:19b  (male verse: 若逢貪狼在卯酉)
const U19 = 'M3:menh:tu_vi:19b';
const tv19 = (c) => hostMain(TV)(c) && hostMain('tham_lang')(c);
add(U19, 'positive', 'POSITIVE', 'APPLIES', (c) => c.sex === 'male' && tv19(c) && c.seat === 'Mão', (c) => base(c), () => [], 'Male, Tử Vi and Tham Lang share Mệnh at Mão: sex, same-palace pair and seat hold. The unit has no LIVE_PEER (the pairs with CSI-v1-tu_vi-menh-10/-21/-22/-05 and wave 2d 17a/17b/18a are SHOWN_TOGETHER, R1/R4): APPLIES.');
add(U19, 'positive_dau', 'POSITIVE', 'APPLIES', (c) => c.sex === 'male' && tv19(c) && c.seat === 'Dậu', (c) => base(c), () => [], 'Male, Tử Vi and Tham Lang share Mệnh at Dậu: sex, same-palace pair and seat hold; no LIVE_PEER: APPLIES.');
add(U19, 'negative_female', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => c.sex === 'female' && tv19(c) && c.seat === 'Mão', (c) => base(c), () => [], 'Female chart with Tử Vi and Tham Lang in Mệnh at Mão: the 男命 header gate (native_sex male) fails.');
add(U19, 'negative_seat', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => c.sex === 'male' && hostMain(TV)(c) && !tv19(c) && !['Mão', 'Dậu'].includes(c.seat), (c) => base(c), () => [], 'Male chart with Tử Vi in Mệnh at a seat other than Mão or Dậu, so Tham Lang does not share the palace: the pair and seat operands fail.');
add(U19, 'negative_absent', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => c.sex === 'male' && !c.inMenh.has(TV) && c.seat === 'Mão', (c) => base(c), () => [], 'Male chart with Mệnh at Mão but Tử Vi not in Mệnh: the host operand fails.');

// ===== thien_phu:05  (六己生人; Dần Ngọ Tuất Hợi Mão Mùi)
const U05 = 'M3:menh:thien_phu:05';
const tp = (c) => hostMain(TP)(c);
const SEAT_OK = ['Dần', 'Ngọ', 'Tuất'];
const noSat = (c) => c.satZone.length === 0;
const zoneRec = (c) => base(c, { lacks: [...SAT, ...KK], zoneLacks: SAT });
const sat1 = (c) => { const p = c.zone.find((z) => z.stars.some((s) => SAT.includes(s.starId))); const s = p.stars.find((x) => SAT.includes(x.starId)).starId; return { palace: p.functionId, branch: p.branchName, has: [s] }; };
const zoneHas = (c, extra = {}) => ({ palaces: [seatFacts(c, extra), (() => { const z = sat1(c); return z.palace === 'menh' ? null : z; })()].filter(Boolean), birthStem: c.stem, sex: sexName(c) });
add(U05, 'positive', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && noSat(c) && !c.kk.length && r5_05(c).length === 0, zoneRec, peers05,
    'Thiên Phủ in Mệnh at Dần, Ngọ or Tuất, female, Kỷ year, with none of Kình Dương, Đà La, Hỏa Tinh, Linh Tinh in the tam phương tứ chính and neither Địa Không nor Địa Kiếp in Mệnh (the DSP-58 ALL_CHARTS guard of J2:246 is not live): host, seat and stem hold, and every SPECS exclusion-arm peer (R2) is not live (CSI-v2-thien_phu-menh-01 and -04 need a sát in the zone; -12/-13 are male-only); and none of the R5 co-host peers is live (the Vũ Khúc clause is live on every Ngọ chart, so a plain APPLIES chart is at Dần with Tả Phù or Hữu Bật in Mệnh, which makes CSI-v1-tu_vi-menh-12 NO_MATCH, or at Tuất, where the wave 2b clause liem_trinh:25 is male-only and the chart is female): APPLIES.');
add(U05, 'contested_zone', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && c.satZone.length > 0, (c) => zoneHas(c), peers05,
    'Thiên Phủ in Mệnh at Dần, Ngọ or Tuất, female, Kỷ year, with a sát star in the tam phương tứ chính: the unit holds, and the SPECS exclusion arm J2:237 (R2) is the live reading of CSI-v2-thien_phu-menh-01 (and the female counter-verse -04, R1): CONTESTED.');
add(U05, 'contested_zone_male', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && c.satTrine.length > 0 && !c.kk.length, (c) => zoneHas(c, { lacks: KK }), peers05,
    'Thiên Phủ in Mệnh at Dần, Ngọ or Tuất, male, Kỷ year, with a sát star among the tam hợp palaces: the unit holds, and CSI-v2-thien_phu-menh-01 and the male counter-verse CSI-v1-thien_phu-menh-12 (J2:246, R2) are live: CONTESTED.');
add(U05, 'contested_kongkie', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && noSat(c) && c.kk.length > 0, (c) => base(c, { has: [c.kk[0]], zoneLacks: SAT }), peers05,
    'Thiên Phủ in Mệnh at Dần, Ngọ or Tuất, male, Kỷ year, no sát in the zone but Địa Không or Địa Kiếp in Mệnh: the unit holds and the male counter-verse CSI-v1-thien_phu-menh-13 (空劫同垣不為佳, J2:246, R2) is live: CONTESTED.');
add(U05, 'contested_kongkie_female', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && noSat(c) && c.kk.length > 0, (c) => base(c, { has: [c.kk[0]], zoneLacks: SAT }), peers05,
    'Thiên Phủ in Mệnh at Dần, Ngọ or Tuất, female, Kỷ year, no sát in the zone but Địa Không or Địa Kiếp in Mệnh: the unit holds. The 男命 verse 空劫同垣不為佳 (J2:246) does not apply to a female chart under the source gate, but its unadopted DSP-58 ALL_CHARTS alternative is carried as a packet-authored LIVE_PEER guard (R2, fail-closed): CONTESTED, never APPLIES.');
add(U05, 'contested_seat', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && ['Hợi', 'Mão', 'Mùi'].includes(c.seat), (c) => zoneHas(c), peers05,
    'Thiên Phủ in Mệnh at Hợi, Mão or Mùi in a Kỷ year (Kỷ puts Kình Dương at Mùi and Đà La at Tị, always inside the zone of these seats): the unit holds and CSI-v2-thien_phu-menh-01 and -04 are live (R2, R1): CONTESTED on every such chart.');
// R5 co-host witnesses: one per co-host LIVE_PEER, isolated from the exclusion-arm peers (no sát in the zone, no Địa Không or Địa Kiếp in Mệnh).
add(U05, 'contested_r5_vu_khuc', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && c.seat === 'Ngọ' && noSat(c) && !c.kk.length && r5_05(c).includes(X5.vk06b), zoneRec, peers05,
    'Thiên Phủ with Vũ Khúc in Mệnh at Ngọ, female, Kỷ year, no sát in the zone and neither Địa Không nor Địa Kiếp in Mệnh: the unit holds and no exclusion-arm peer is live. Vũ Khúc always shares Mệnh with Thiên Phủ at Ngọ, and the Wave 1 clause 更遇廉貞破軍羊忌空劫沖破下局，破家敗祖 (P2M3:vu_khuc:menh:06b, UNFAVOURABLE, STATUS) is live as a literal guard (R5, Rule E): CONTESTED, never APPLIES.');
add(U05, 'contested_r5_liem_trinh', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && c.stem === 'Kỷ' && c.seat === 'Tuất' && noSat(c) && !c.kk.length && r5_05(c).includes('M3:menh:liem_trinh:25'), zoneRec, peers05,
    'Thiên Phủ with Liêm Trinh in Mệnh at Tuất, male, Kỷ year, no sát in the zone and neither Địa Không nor Địa Kiếp in Mệnh: the unit holds and no exclusion-arm peer is live. Liêm Trinh always shares Mệnh with Thiên Phủ at Tuất, and the wave 2b clause 廉貞坐命落閑宮，貪破羊火忌相逢… (M3:menh:liem_trinh:25, UNFAVOURABLE, WEALTH/STATUS, male) is live (R5, Rule E): CONTESTED, never APPLIES.');
add(U05, 'contested_r5_tu_vi', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && c.stem === 'Kỷ' && c.seat === 'Dần' && noSat(c) && !c.kk.length && r5_05(c).includes(X5.tv12), zoneRec, peers05,
    'Thiên Phủ with Tử Vi in Mệnh at Dần, female, Kỷ year, no sát in the zone and neither Địa Không nor Địa Kiếp in Mệnh: the unit holds and no exclusion-arm peer is live. Tử Vi always shares Mệnh with Thiên Phủ at Dần, and the SPECS candidate CSI-v1-tu_vi-menh-12 (J2:127 孤君, UNFAVOURABLE, STATUS) is live as a literal guard (R5, Rule E): CONTESTED, never APPLIES.');
add(U05, 'negative_stem', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && c.stem !== 'Kỷ' && SEAT_OK.includes(c.seat) && c.sex === 'female', (c) => base(c), peers05,
    'Thiên Phủ in Mệnh at a listed seat, but the birth stem is not Kỷ: the stem operand fails.');
add(U05, 'negative_seat', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && c.stem === 'Kỷ' && ['Tị', 'Dậu', 'Sửu', 'Thìn', 'Thân', 'Tí'].includes(c.seat) && c.sex === 'female', (c) => base(c), peers05,
    'Thiên Phủ in Mệnh in a Kỷ year at a seat the clause does not list (Tị, Dậu, Sửu, Thìn, Thân, Tí): the seat operand fails.');
add(U05, 'negative_absent', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => !c.inMenh.has(TP) && c.stem === 'Kỷ' && SEAT_OK.includes(c.seat) && c.sex === 'female', (c) => base(c), peers05,
    'Mệnh at a listed seat in a Kỷ year, but Thiên Phủ is not in Mệnh: the host operand fails.');

// ===== thien_phu:06a  (Tị Dậu Sửu; Ất Bính Mậu Tân)
const U06A = 'M3:menh:thien_phu:06a';
const S06A = ['Tị', 'Dậu', 'Sửu'], ST06A = ['Ất', 'Bính', 'Mậu', 'Tân'];
add(U06A, 'positive', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'male' && ST06A.includes(c.stem) && S06A.includes(c.seat) && noSat(c) && !c.kk.length, zoneRec, peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, male, Ất/Bính/Mậu/Tân year, no sát in the zone and neither Địa Không nor Địa Kiếp in Mệnh: the unit holds and every SPECS exclusion-arm peer (R2) is not live: APPLIES.');
add(U06A, 'positive_female', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'female' && ST06A.includes(c.stem) && S06A.includes(c.seat) && noSat(c) && !c.kk.length, zoneRec, peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, female, Ất/Bính/Mậu/Tân year, no sát in the zone: the unit holds, CSI-v2-thien_phu-menh-01 and -04 are not live, -12/-13 are male-only: APPLIES.');
add(U06A, 'contested_zone', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && ST06A.includes(c.stem) && S06A.includes(c.seat) && c.satZone.length > 0, (c) => zoneHas(c), peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, female, Ất/Bính/Mậu/Tân year, with a sát star (Hỏa Tinh or Linh Tinh; Kình Dương and Đà La do not reach these seats for these stems) in the zone: the unit holds and CSI-v2-thien_phu-menh-01 and -04 are live (R2, R1): CONTESTED.');
add(U06A, 'contested_zone_male', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && ST06A.includes(c.stem) && S06A.includes(c.seat) && c.satTrine.length > 0 && !c.kk.length, (c) => zoneHas(c, { lacks: KK }), peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, male, Ất/Bính/Mậu/Tân year, with a sát star among the tam hợp palaces: the unit holds and CSI-v2-thien_phu-menh-01 and the male counter-verse -12 are live (R2): CONTESTED.');
add(U06A, 'contested_kongkie', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && ST06A.includes(c.stem) && S06A.includes(c.seat) && noSat(c) && c.kk.length > 0, (c) => base(c, { has: [c.kk[0]], zoneLacks: SAT }), peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, male, Ất/Bính/Mậu/Tân year, no sát in the zone but Địa Không or Địa Kiếp in Mệnh: the unit holds and the male counter-verse CSI-v1-thien_phu-menh-13 is live (R2): CONTESTED.');
add(U06A, 'contested_kongkie_female', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && ST06A.includes(c.stem) && S06A.includes(c.seat) && noSat(c) && c.kk.length > 0, (c) => base(c, { has: [c.kk[0]], zoneLacks: SAT }), peersTpArms,
    'Thiên Phủ in Mệnh at Tị, Dậu or Sửu, female, Ất/Bính/Mậu/Tân year, no sát in the zone but Địa Không or Địa Kiếp in Mệnh: the unit holds and the unadopted DSP-58 ALL_CHARTS guard of 空劫同垣不為佳 (J2:246) is a packet-authored LIVE_PEER (R2, fail-closed): CONTESTED, never APPLIES.');
add(U06A, 'negative_stem', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && c.stem === 'Giáp' && c.seat === 'Dậu' && c.sex === 'female', (c) => base(c), peersTpArms,
    'Thiên Phủ in Mệnh at Dậu in a Giáp year (the stem is outside Ất/Bính/Mậu/Tân; the sibling 06b covers Giáp/Canh): the stem operand fails.');
add(U06A, 'negative_seat', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && c.stem === 'Ất' && c.seat === 'Mão' && c.sex === 'female', (c) => base(c), peersTpArms,
    'Thiên Phủ in Mệnh at Mão in an Ất year: the seat is outside Tị/Dậu/Sửu, so the seat operand fails.');
add(U06A, 'negative_absent', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => !c.inMenh.has(TP) && ST06A.includes(c.stem) && S06A.includes(c.seat) && c.sex === 'female', (c) => base(c), peersTpArms,
    'Mệnh at a listed seat in a listed stem year, but Thiên Phủ is not in Mệnh: the host operand fails.');

// ===== thien_phu:06b  (Hợi Mão Mùi Thìn Dậu; Giáp Canh)
const U06B = 'M3:menh:thien_phu:06b';
const ST06B = ['Giáp', 'Canh'];
add(U06B, 'positive', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'male' && ST06B.includes(c.stem) && c.seat === 'Hợi', (c) => base(c), peers06bAll,
    'Thiên Phủ in Mệnh at Hợi, male, Giáp or Canh year: host, seat and stem hold. Male: the female prose CSI-v2-thien_phu-menh-02 and the female wave 2d unit 16b are not live; Hợi is neither Thìn (-08/-11) nor Mùi (-09): no live peer, APPLIES.');
add(U06B, 'positive_mao', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'male' && ST06B.includes(c.stem) && c.seat === 'Mão', (c) => base(c), peers06bAll,
    'Thiên Phủ in Mệnh at Mão, male, Giáp or Canh year: no live peer: APPLIES.');
add(U06B, 'positive_dau', 'POSITIVE', 'APPLIES', (c) => tp(c) && c.sex === 'male' && ST06B.includes(c.stem) && c.seat === 'Dậu', (c) => base(c), peers06bAll,
    'Thiên Phủ in Mệnh at Dậu, male, Giáp or Canh year: no live peer: APPLIES.');
add(U06B, 'contested_thin', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && ST06B.includes(c.stem) && c.seat === 'Thìn', (c) => base(c, {}), peers06bAll,
    'Thiên Phủ with Liêm Trinh in Mệnh at Thìn, male, Giáp or Canh year: the unit holds. The same entry grades the Thìn Liêm Phủ palace favourably for Giáp/Canh (CSI-v1-thien_phu-menh-08, J2:242, and -11, J2:224; MX-05, R1): live peers, CONTESTED.');
add(U06B, 'contested_female', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && ST06B.includes(c.stem) && c.seat === 'Thìn' && c.tuViTrine, (c) => base(c, {}), peers06bAll,
    'Thiên Phủ in Mệnh at Thìn, female, Giáp or Canh year, Tử Vi in the tam hợp: the unit holds. The female prose CSI-v2-thien_phu-menh-02 (R1), the Thìn rows -08/-11 (R1) and the female wave 2d unit 16b (J2:248 更得紫微三合照, R1) are live: CONTESTED.');
add(U06B, 'contested_female_other', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'female' && ST06B.includes(c.stem) && ['Hợi', 'Mão', 'Dậu'].includes(c.seat), (c) => base(c, {}), peers06bAll,
    'Thiên Phủ in Mệnh at Hợi, Mão or Dậu, female, Giáp or Canh year: the unit holds and the female prose CSI-v2-thien_phu-menh-02 (SPECS conflict, R1) is live on every female chart with Thiên Phủ in Mệnh: CONTESTED.');
add(U06B, 'contested_mui', 'CONTESTED', 'CONTESTED', (c) => tp(c) && c.sex === 'male' && ST06B.includes(c.stem) && c.seat === 'Mùi', (c) => base(c, {}), peers06bAll,
    'Thiên Phủ in Mệnh at Mùi, male, Giáp or Canh year: the unit holds. The same entry row J2:243 丑未宮入廟加吉星財官格 (CSI-v1-thien_phu-menh-09, 吉星 undefined, UNRESOLVED) is a LIVE_PEER at Mùi (R3, fail-closed): CONTESTED.');
// R5 co-host witnesses: one per Liêm Trinh co-host LIVE_PEER (Liêm Trinh always shares Mệnh with Thiên Phủ at Thìn).
for (const id of R5_06B_IDS) {
    add(U06B, `contested_r5_liem_trinh_${id}`, 'CONTESTED', 'CONTESTED', (c) => tp(c) && ST06B.includes(c.stem) && c.seat === 'Thìn' && r5_06b(c).includes(`M3:menh:liem_trinh:${id}`), (c) => base(c, {}), peers06bAll,
        `Thiên Phủ with Liêm Trinh in Mệnh at Thìn, Giáp or Canh year: the unit holds. Liêm Trinh always shares Mệnh with Thiên Phủ at Thìn, and the favourable wave 2b Liêm Trinh clause M3:menh:liem_trinh:${id} (${LT(id).domains.join('/')}) is live (R5, Rule E): CONTESTED, never APPLIES. The Thìn charts are already CONTESTED by the MX-05 peers (R1); this witness records the co-host peer.`);
}
add(U06B, 'negative_stem', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && !ST06B.includes(c.stem) && ['Hợi', 'Mão', 'Dậu'].includes(c.seat) && c.sex === 'male', (c) => base(c), peers06bAll,
    'Thiên Phủ in Mệnh at Hợi, Mão or Dậu, but the birth stem is not Giáp or Canh: the stem operand fails.');
add(U06B, 'negative_seat', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => tp(c) && ST06B.includes(c.stem) && c.seat === 'Tị' && c.sex === 'male', (c) => base(c), peers06bAll,
    'Thiên Phủ in Mệnh at Tị in a Giáp or Canh year: the seat is outside Hợi/Mão/Mùi/Thìn/Dậu, so the seat operand fails.');
add(U06B, 'negative_absent', 'NEGATIVE', 'DOES_NOT_APPLY', (c) => !c.inMenh.has(TP) && ST06B.includes(c.stem) && ['Hợi', 'Mão', 'Dậu'].includes(c.seat) && c.sex === 'male', (c) => base(c), peers06bAll,
    'Mệnh at a listed seat in a Giáp or Canh year, but Thiên Phủ is not in Mệnh: the host operand fails.');

// ---- search
export { summary, peers05 };
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Key order of a cast as it is written in the Wave 2 packets: the Wave 2 verification groups casts by sorted entries, but other
// consumers count distinct JSON strings, so a reused cast keeps the key order its Wave 2 packet already uses.
const castKey = (c) => JSON.stringify(Object.entries(c).sort());
const WAVE2_ORDER = new Map();
for (const f of CORPUS_FILES.filter((x) => /wave2|existing-reconciliation/.test(x))) {
    const doc = JSON.parse(lf(readFileSync(join(ROOT, 'docs/knowledge/research', f), 'utf8')));
    for (const u of doc.units) for (const w of u.witnesses || []) if (!WAVE2_ORDER.has(castKey(w.cast))) WAVE2_ORDER.set(castKey(w.cast), { ...w.cast });
}
const inWave2Order = (c) => WAVE2_ORDER.get(castKey(c)) ?? c;
export function* corpusCasts() {
    const seen = new Set();
    for (const f of CORPUS_FILES) {
        const doc = JSON.parse(lf(readFileSync(join(ROOT, 'docs/knowledge/research', f), 'utf8')));
        for (const u of doc.units) for (const w of u.witnesses || []) {
            const key = JSON.stringify({ day: w.cast.day, month: w.cast.month, year: w.cast.year, hour: w.cast.hour, gender: w.cast.gender });
            if (!seen.has(key)) { seen.add(key); yield { cast: JSON.parse(key), corpusCast: true }; }
        }
    }
}
export function* poolCasts() {
    const rnd = mulberry32(POOL.seed);
    for (let i = 0; i < POOL.birthInputs; i++) {
        const year = POOL.years[0] + Math.floor(rnd() * (POOL.years[1] - POOL.years[0] + 1)), month = 1 + Math.floor(rnd() * 12), day = 1 + Math.floor(rnd() * 28);
        const hour = 2 * Math.floor(rnd() * 12), gender = rnd() < 0.5 ? 1 : -1;
        yield { cast: { day, month, year, hour, gender }, corpusCast: false };
    }
}

export function search() {
    const open = new Set(REQ.map((r, i) => i));
    const found = new Map();
    let corpusCount = 0, poolCount = 0, cursor = 'corpus';
    const consume = (item) => {
        let cast;
        try { cast = castChart(item.cast); } catch { return; }
        if (cast.certainty !== 'COMPUTED') return;
        const c = summary(cast.chart, cast.hourBranch);
        for (const i of [...open]) {
            const r = REQ[i];
            if (!r.test(c)) continue;
            // a chart is never reused for the same unit under another witness id
            if ([...found.entries()].some(([j, v]) => REQ[j].unit === r.unit && JSON.stringify(v.cast) === JSON.stringify(item.cast))) continue;
            found.set(i, { ...item, c, cast: item.cast, hourBranch: cast.hourBranch, chart: cast.chart });
            open.delete(i);
        }
    };
    for (const item of corpusCasts()) { corpusCount++; consume(item); if (!open.size) break; }
    if (open.size) { cursor = 'pool'; for (const item of poolCasts()) { poolCount++; consume(item); if (!open.size) break; } }
    return { found, open: [...open].map((i) => `${REQ[i].unit} ${REQ[i].id}`), corpusCount, poolCount, cursor };
}

function build() {
    const { found, open, corpusCount, poolCount } = search();
    if (open.length) throw new Error(`unfilled requirements: ${open.join('; ')}`);
    const witnesses = {};
    const sorted = (xs) => [...xs].sort();
    REQ.forEach((r, i) => {
        const f = found.get(i), c = f.c;
        const peers = sorted(r.peersOf(c));
        const holds = r.expected !== 'DOES_NOT_APPLY';
        if (holds && (r.expected === 'CONTESTED') !== (peers.length > 0)) throw new Error(`${r.unit} ${r.id}: authored expectation ${r.expected} is inconsistent with the authored peers ${peers}`);
        if (!holds && (r.role !== 'NEGATIVE')) throw new Error(`${r.unit} ${r.id}: role`);
        const requiredFacts = r.facts(c);
        const problems = factProblems(f.chart, requiredFacts, f.hourBranch);
        if (problems.length) throw new Error(`${r.unit} ${r.id}: ${problems.join('; ')}`);
        (witnesses[r.unit] ??= []).push({
            id: r.id, role: r.role, cast: inWave2Order({ day: f.cast.day, month: f.cast.month, year: f.cast.year, hour: f.cast.hour, gender: f.cast.gender }), ...(f.corpusCast ? { corpusCast: true } : {}),
            requiredFacts, observed: c.facts, expected: r.expected, decisive: [], alternativeResults: {},
            ...(holds && peers.length ? { livePeers: peers } : {}), why: r.why,
        });
    });
    const byRole = {};
    for (const w of Object.values(witnesses).flat()) byRole[w.role] = (byRole[w.role] || 0) + 1;
    return {
        schema: 'b3.v3-m3-wave2f-witness-inputs/1',
        about: 'ENGINE_CAST witness fixtures found by tools/search-witnesses.mjs (committed; deterministic: the wave witness corpus first, then a seeded pool of birth inputs; calendar certainty COMPUTED only). Charts are real production-engine casts, never relocated. Placements come from the production engine (not independently audited; F-01 open). The expected result and live peers of each witness are authored in the search requirements from the trees and relations (contract 7.1), not read back from the evaluator.',
        corpus: { files: CORPUS_FILES, castsSearched: corpusCount, witnessesFromCorpus: Object.values(witnesses).flat().filter((w) => w.corpusCast).length },
        pool: { ...POOL, castsDrawn: poolCount },
        witnessesByRole: byRole,
        witnesses,
    };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const text = `${JSON.stringify(build(), null, 1)}\n`;
    const file = join(PACKET, 'witness-inputs.json');
    if (process.argv.includes('--check')) {
        let cur = ''; try { cur = lf(readFileSync(file, 'utf8')); } catch { /* missing */ }
        if (cur !== text) { console.error('witness-inputs.json is stale (node tools/search-witnesses.mjs)'); process.exit(1); }
        console.log('witness-inputs.json is current');
    } else {
        writeFileSync(file, text);
        const d = JSON.parse(text);
        console.log(JSON.stringify({ witnesses: Object.values(d.witnesses).flat().length, byRole: d.witnessesByRole, corpus: d.corpus.witnessesFromCorpus, pool: d.pool.castsDrawn }));
    }
}
