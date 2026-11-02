// Authored P2 STAR_PLACEMENT units for menh:tu_vi and menh:thien_phu (M3 Mệnh wave 2f: wave-format successor encodings of
// five legacy SPECS candidates whose clause is fully source-stated and needs no unadopted decision).
// AI domain research by Claude (claude-opus-5-5). Not a human, expert or owner decision; not a release.
//
// Format: the wave 2e format (../v3-m3-menh-wave2e-thien-dong-units/units.src.mjs), helper for helper, with these changes:
//  - two cells (menh:tu_vi, menh:thien_phu), and only the plan rows listed below (the other rows of both cells stay with the
//    legacy SPECS candidates and the wave 2d gap units; see NOT_AUTHORED);
//  - `legacy` names the contextual-stars-v2 SPECS candidate this unit re-encodes (V3_SUCCESSOR_ENCODING). The legacy
//    candidates stay frozen in SPECS and the P2 corpus unchanged (evaluation context only); the two are never two witnesses;
//  - the RELATION RULE of this packet (RELATION_RULE below) carries every relation already recorded for the legacy candidate,
//    and re-expresses each SPECS exclusion arm of the legacy candidate as a LIVE_PEER to the candidate that states it.
// Every tree node is built with an explicit origin wrapper (S); no unit carries a convention or an alternative.

import { readFileSync } from 'node:fs';

export const NEUTRAL = { op: '__neutral' };
export const TRUE = { op: '__truth' };
const ann = (o, c, n, alt) => { if (n._o) throw new Error(`origin already set on ${n.op}`); return { ...n, _o: o, ...(c && c.length ? { _c: c } : {}), ...(alt ? { _alt: alt } : {}) }; };
const S = (n) => ann('SOURCE_STATED', null, n);

const BRANCH = { Tí: 1, Sửu: 2, Dần: 3, Mão: 4, Thìn: 5, Tị: 6, Ngọ: 7, Mùi: 8, Thân: 9, Dậu: 10, Tuất: 11, Hợi: 12 };
const and = (...items) => ({ op: 'and', items });
const sp = (starId) => ({ op: 'star_present', target: 'menh', starId });
const br = (...names) => ({ op: 'branch', target: 'menh', branchIds: names.map((n) => BRANCH[n]) });

// ---- leaves
const HOST = (star) => S(sp(star));
const BR = (...names) => S(br(...names));
const STEM = (...stems) => S({ op: 'birth_stem', stems });
const SEX = (sex) => S({ op: 'native_sex', sex });
const SAME = (...starIds) => S({ op: 'same_palace', target: 'menh', starIds });

// No unit of this packet has a brightness leaf, a Tứ Hóa operand or a day/night operand.
export const SOURCE_BOUND_HOSTS = [];
export const QA_VARIANTS = {};
export const DAY_NIGHT_ALTERNATIVES = [];

/**
 * RELATION_RULE (packet rule, stated once; it adds no relation that weakens a recorded one):
 *  R1. Every relation already recorded for the legacy candidate is carried to its successor with the same effect:
 *      SPECS conflictDisputes and mutual-exclusion groups (opposite verdicts) become LIVE_PEER; SPECS READING_DISPUTE /
 *      DIFFERENT_AXIS pairs ("no class change") stay SHOWN_TOGETHER; the wave 2d gap-unit relations keep their effect.
 *  R2. Each SPECS exclusion arm of the legacy candidate is re-expressed as a LIVE_PEER with the legacy candidate that states
 *      that clause as its own reading, never as an exclusion (fail-closed: CONTESTED wherever that clause is APPLIES or
 *      UNRESOLVED). Where a recorded alternative of the arm would widen it (DSP-58 ALL_CHARTS: a 男命 counter-verse acting on
 *      every chart), a packet-authored LIVE_PEER carries the widened trigger as a literal guard (fail-closed, no decision
 *      taken). With that, every chart where any recorded reading of an arm can fire is CONTESTED, and the successor's APPLIES
 *      set is contained in the legacy candidate's plain APPLIES set (equal to it except where only an unadopted alternative fires).
 *  R3. A specific seat clause of the same entry that gives the opposite verdict at an overlapping seat and stem, and that
 *      SPECS could not evaluate (BLOCKED), is a LIVE_PEER (fail-closed).
 *  Disclosure: the conventions inside a peer's tree (DSP-59 quorum, DSP-64 zone, DSP-12 any-or-both, DSP-58) decide whether a
 *  CONTESTED result could have been APPLIES under an alternative. The packet lists them in each unit's `disputes`; the research
 *  evaluator reports decisive conventions on the unit's own nodes only (limitation, stated in the README).
 *  R4. No other relation is added (R5 excepted). Generic openings and verses that SPECS and wave 2d did not relate to the legacy
 *      candidate are SHOWN_TOGETHER (wave 1b/2c/2e practice), never netted.
 *  R5. Co-host clauses: an opposite-verdict, domain-overlapping Mệnh clause of a star that shares the host's palace on the unit's own seats is a LIVE_PEER (literal guard for clauses outside Wave 2), fail-closed.
 */
const GEN = 'Generic openings and verses not related to the legacy candidate by SPECS or wave 2d are shown together, never netted (RELATION_RULE R4; wave 1b/2c/2e practice).';
const NO_DECISION = 'Every operand is SOURCE_STATED on the pinned line; no convention, no alternative, no brightness, Tứ Hóa or body-palace operand.';

// Wave 1 units whose clause is carried as a literal guard (R5): read from the pinned Wave 1a packet, never retyped.
const W1A = JSON.parse(readFileSync(new URL('../v3-m3-menh-wave1a-units/menh-wave1a-units.json', import.meta.url), 'utf8').replace(/\r\n/g, '\n'));
const W1A_UNIT = (id) => W1A.units.find((u) => u.unitId === id);

const RAW_UNITS = [
    // ===================================================== Tử Vi (紫微), J2:126-142
    {
        id: 'tu_vi:09', host: 'tu_vi', line: 128, plan: 'M3B1-tu_vi-09', layer: 'BRANCH_TABLE', kind: 'TABLE_ROW', seatText: '子宮',
        clause: '壬癸生人不耐久',
        gloss: 'Tí palace: for Nhâm or Quý births, it does not last.', glossVi: 'Cung Tí: người sinh năm Nhâm, Quý thì không bền lâu.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_VERDICT (不耐久)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('tu_vi'), BR('Tí'), STEM('Nhâm', 'Quý'))), exclusion: null,
        encodeStatus: 'READY', blockers: [], disputes: [],
        legacy: ['CSI-v1-tu_vi-menh-02'],
        notes: `${NO_DECISION} The row J2:128 writes no seat grade (子宮, no 廟/旺/陷 word), so the D-1 seat-label question (SCH.BRIGHTNESS/GRADE_AS_CONDITION) does not arise. An unfavourable row: EX-4 takes no exclusion (wave 1a pha_quan:12/14, wave 1b cu_mon:10). Tử Vi at Tí never has a main co-host, so SCOPE-1 does not arise (co-host Rule E, R5: engine-checked on 194 pool charts where the condition holds, Tử Vi stands alone at Tí; no co-host peer is added). Domains follow the legacy candidate (STATUS_AND_WEALTH_GRADE: the row grades Đinh/Kỷ/Canh 貴格 and Nhâm/Quý 不耐久); what does not last is not stated, and the gloss keeps it unstated. Relations carried (R1): SPECS conflict -02~-10 (與祿存同奇特: Quý puts Lộc Tồn at Tí) is a LIVE_PEER; wave 2d 17a~-02 and 17b~-02 (male verse J2:136) are LIVE_PEERs; 18a~-02 SHOWN_TOGETHER; 21~-02 none (disjoint). The sibling clause 子宮喜丁己庚生人貴格 (CSI-v1-tu_vi-menh-01, a favourable row under EX-4/D-8) has disjoint stems. ${GEN}`,
    },
    {
        id: 'tu_vi:19b', host: 'tu_vi', line: 138, plan: 'M3B1-tu_vi-19', split: 'b', layer: 'VERSE_MALE', kind: 'CO_HOST_VARIANT',
        clause: '若逢貪狼在卯酉，為臣失義不相應',
        gloss: 'Male verse: if [Tử Vi in Mệnh] meets Tham Lang at Mão or Dậu, as a minister one fails in righteousness and does not respond in accord.',
        glossVi: 'Thơ nam mệnh: nếu [Tử Vi thủ Mệnh] gặp Tham Lang ở Mão, Dậu thì làm bề tôi mất nghĩa, không tương ứng.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (為臣失義)', domains: ['MORALITY'],
        condition: S(and(SEX('male'), SAME('tu_vi', 'tham_lang'), BR('Mão', 'Dậu'))), exclusion: null,
        encodeStatus: 'READY', blockers: [], disputes: ['DSP-58'],
        legacy: ['CSI-v1-tu_vi-menh-19'],
        notes: `${NO_DECISION} The verse sits under the 男命 header J2:135; the header gate on a verse used as its own reading is SOURCE_STATED (DSP-58 concerns counter-conditions only), so a female chart is DOES_NOT_APPLY. 逢 names no zone, and none is needed: Tham Lang is at Mão or Dậu exactly when Tử Vi shares its palace there (Tử Vi and Thiên Phủ mirror on the Dần–Thân axis; Tham Lang is two palaces after Thiên Phủ), so 若逢貪狼在卯酉 for Tử Vi in Mệnh is the same palace at Mão/Dậu, as the legacy candidate encodes it (RD-07). Split b of J2:138: the first couplet 紫微辰戌遇破軍，富而不貴有虛名 (CSI-v1-tu_vi-menh-18, Thìn/Tuất) is a different seat and is not encoded here. Relations carried (R1): SPECS READING_DISPUTE/DIFFERENT_AXIS pairs with -10, -21 and -22 stay SHOWN_TOGETHER ("no class change"); wave 2d 17a~-19, 17b~-19 and 18a~-19 SHOWN_TOGETHER (disjoint verdict domains). The same-seat table row J2:130 卯酉宮貪狼同度，乙辛甲庚生人貴不耐久 (MIXED) is shown together. Co-host Rule E (R5): Tham Lang always shares Mệnh with Tử Vi at Mão and Dậu (engine-checked on 2149 pool charts where the condition holds), but no Tham Lang Mệnh clause is both favourable and in the MORALITY domain, so no co-host peer is added. Rule A: a traditional moral image, never a judgement of a person.`,
    },
    // ===================================================== Thiên Phủ (天府), J2:236-249
    {
        id: 'thien_phu:05', host: 'thien_phu', line: 237, plan: 'M3B1-thien_phu-05', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '命坐寅午戌亥卯未，六己生人貴格',
        gloss: 'Mệnh seated at Dần, Ngọ, Tuất, Hợi, Mão or Mùi, for the six Kỷ years: a noble pattern.',
        glossVi: 'Mệnh ngồi Dần, Ngọ, Tuất, Hợi, Mão, Mùi, người sinh sáu năm Kỷ: quý cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT (貴格)', domains: ['STATUS'],
        condition: S(and(HOST('thien_phu'), BR('Dần', 'Ngọ', 'Tuất', 'Hợi', 'Mão', 'Mùi'), STEM('Kỷ'))), exclusion: null,
        encodeStatus: 'READY', blockers: [], disputes: ['DSP-58', 'DSP-59', 'DSP-64', 'DSP-12'],
        legacy: ['CSI-v1-thien_phu-menh-01'],
        disputesNote: 'DSP-58, DSP-59, DSP-64 and DSP-12 act only inside the LIVE_PEER trees (they can decide whether a CONTESTED chart would APPLY under an alternative); never on an APPLIES chart.',
        notes: `${NO_DECISION} 六己 reads as the six Kỷ years of the cycle (as 六癸甲 in pha_quan:05); any reading gives the stem set {Kỷ}. Prose, not a table row: EX-4 (table scope) does not apply. Recorded difference from SPECS: SPECS files -01/-02/-03 as sourceEntry.kind menh_branch_table and applies EX-4 (with DSP-58) to -01/-02; this packet follows the released wave practice for J2 prose (pha_quan:05, wave 2e) and keeps every SPECS arm as a LIVE_PEER instead (R2). DSP-01 (the Nhâm Hóa Khoa variant of Thiên Phủ) is not carried: Nhâm is not in the stem set. The clause names its seats, so SCOPE-1 does not arise (co-hosts Tử Vi at Dần, Vũ Khúc at Ngọ, Liêm Trinh at Tuất; engine-checked on 1141 pool charts where the condition holds, Hợi, Mão and Mùi have no main co-host; the pair rows J2:240 and J2:238 also favour Kỷ at Dần and Ngọ, J2:242 is silent on Kỷ). The legacy candidate carries a SPECS exclusion (J2:237 羊陀火鈴會合; male J2:246 三方會 and 空劫同垣); here each arm is a LIVE_PEER with the legacy candidate that states it (R2): CSI-v2-thien_phu-menh-01 (好詐), CSI-v1-thien_phu-menh-12 (男命 奸詐多勞碌), CSI-v1-thien_phu-menh-13 (男命 空劫同垣不為佳); the female counter-verse CSI-v2-thien_phu-menh-04 (J2:249 來沖會) is also carried, as SPECS declared it a conflict of the legacy candidate. Geometry (Kỷ: Lộc Tồn Ngọ, Kình Dương Mùi, Đà La Tị): at Hợi, Mão and Mùi a Kình Dương or Đà La always sits in tam phương tứ chính, so the clause is CONTESTED there on every chart; it can APPLY only at Dần, Ngọ or Tuất with none of the four sát in the zone (and no Địa Không or Địa Kiếp in Mệnh: on a male chart through CSI-v1-thien_phu-menh-13, on any chart through the packet-authored DSP-58 ALL_CHARTS guard, R2). Co-host Rule E (R5, contract §6.3): the opposite-verdict, domain-overlapping Mệnh clauses of the three co-host stars that are live on the unit's own charts are LIVE_PEERs: P2M3:vu_khuc:menh:06b (Vũ Khúc, Ngọ), M3:menh:liem_trinh:25 (Liêm Trinh, Tuất) and CSI-v1-tu_vi-menh-12 (Tử Vi, Dần). After R5 the clause can APPLY only on a female chart, at Dần with Tả Phù or Hữu Bật in Mệnh (otherwise CSI-v1-tu_vi-menh-12 is live) or at Tuất (the wave 2b peer is male-only), and with none of the four sát in the zone and neither Địa Không nor Địa Kiếp in Mệnh; never at Ngọ (the Vũ Khúc clause is live on every Ngọ chart) and on no male chart (exhaustive enumeration of 279,444 male casts, 1940-2024, days 1-30, every hour branch: none APPLIES; 477 male charts hold the unit condition, each with at least one live peer). SCOPE-1 is inadmissible: the clause is not a generic opening, and its own seat list (Dần, Ngọ, Tuất) forces the co-hosts, so a solo-gate reading would void three of its six seats. 空 in 空劫 is Địa Không only; no recorded reading takes it as Thiên Không. ${GEN}`,
    },
    {
        id: 'thien_phu:06a', host: 'thien_phu', line: 237, plan: 'M3B1-thien_phu-06', split: 'a', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '若居巳酉丑宮，乙丙戊辛生人，文武財官格',
        gloss: 'If seated at Tị, Dậu or Sửu, for Ất, Bính, Mậu or Tân births: a civil-and-military wealth-and-office pattern.',
        glossVi: 'Nếu ở cung Tị, Dậu, Sửu, người sinh năm Ất, Bính, Mậu, Tân: văn võ tài quan cách.',
        valence: 'FAVOURABLE', valenceBasis: 'SOURCE_VERDICT (文武財官格)', domains: ['STATUS', 'WEALTH'],
        condition: S(and(HOST('thien_phu'), BR('Tị', 'Dậu', 'Sửu'), STEM('Ất', 'Bính', 'Mậu', 'Tân'))), exclusion: null,
        encodeStatus: 'READY', blockers: [], disputes: ['DSP-58', 'DSP-59', 'DSP-64', 'DSP-12'],
        legacy: ['CSI-v1-thien_phu-menh-02'],
        disputesNote: 'DSP-58, DSP-59, DSP-64 and DSP-12 act only inside the LIVE_PEER trees (they can decide whether a CONTESTED chart would APPLY under an alternative); never on an APPLIES chart.',
        notes: `${NO_DECISION} Prose: EX-4 does not apply (recorded difference from SPECS, as for thien_phu:05); DSP-01 is not carried (Nhâm is not in the stem set); the clause names its seats (SCOPE-1 does not arise). Same-entry rows agree or are silent: J2:239 (Dậu, 乙丙辛), J2:241 (Tị, 乙丙戊辛); J2:243 (Sửu, 加吉星財官格) is favourable. Split a of plan row thien_phu-06; split b (如亥卯未辰酉宮安命者，甲庚生人不貴…) has disjoint stems (Dậu is in both seat lists). The legacy SPECS exclusion arms are LIVE_PEERs (R2) as for thien_phu:05. Geometry: for Ất, Bính, Mậu and Tân no Kình Dương or Đà La falls in the tam phương tứ chính of Tị, Dậu or Sửu, so the clause can APPLY wherever Hỏa Tinh and Linh Tinh are also outside the zone and no Địa Không or Địa Kiếp in Mệnh (male: CSI-v1-thien_phu-menh-13; any sex: the packet-authored DSP-58 ALL_CHARTS guard, R2). Co-host Rule E (R5): Thiên Phủ stands alone at Tị, Dậu and Sửu (engine-checked on 2426 pool charts where the condition holds); no co-host peer is added. ${GEN}`,
    },
    {
        id: 'thien_phu:06b', host: 'thien_phu', line: 237, plan: 'M3B1-thien_phu-06', split: 'b', layer: 'PROSE', kind: 'STEM_SEAT',
        clause: '如亥卯未辰酉宮安命者，甲庚生人不貴，先大後小，有始無終',
        gloss: 'Where Mệnh is set at Hợi, Mão, Mùi, Thìn or Dậu, for Giáp or Canh births: not noble; big first and small after; a beginning without an end.',
        glossVi: 'Nếu an Mệnh ở Hợi, Mão, Mùi, Thìn, Dậu, người sinh năm Giáp, Canh: không quý; trước lớn sau nhỏ, có đầu không có cuối.',
        valence: 'UNFAVOURABLE', valenceBasis: 'SOURCE_WORDING (不貴，先大後小，有始無終)', domains: ['STATUS', 'FORTUNE'],
        condition: S(and(HOST('thien_phu'), BR('Hợi', 'Mão', 'Mùi', 'Thìn', 'Dậu'), STEM('Giáp', 'Canh'))), exclusion: null,
        encodeStatus: 'READY', blockers: [], disputes: [],
        legacy: ['CSI-v1-thien_phu-menh-03'],
        notes: `${NO_DECISION} Prose. Unfavourable: no exclusion (the legacy candidate has none). DSP-01 is not carried (Nhâm is not in the stem set). MX-05 is kept visible, never resolved: at Thìn the same entry's row J2:242 (辰戌宮入廟，與廉貞同度，甲庚壬生人財官格, CSI-v1-thien_phu-menh-08) and the Liêm Trinh row J2:224 (CSI-v1-thien_phu-menh-11) grade Giáp/Canh favourably; both are LIVE_PEERs (R1: SPECS conflictDisputes), so a Thìn chart is CONTESTED. SPECS also declared the female prose 女命清白機巧，旺夫益子 (CSI-v2-thien_phu-menh-02) a conflict: LIVE_PEER (R1), so every female chart is CONTESTED. Wave 2d 16b~-03 (J2:248 更得紫微三合照) is a LIVE_PEER (R1); it is reachable only at Thìn here. At Mùi the same entry's row J2:243 丑未宮入廟加吉星財官格 (CSI-v1-thien_phu-menh-09, BLOCKED: 吉星 undefined) is a LIVE_PEER (R3). The clause can therefore APPLY only on a male chart at Hợi, Mão or Dậu, where Thiên Phủ stands alone (engine-checked on 2178 pool charts where the condition holds). Co-host Rule E (R5): Liêm Trinh always shares Mệnh with Thiên Phủ at Thìn, so the favourable Liêm Trinh Mệnh clauses that are live there are LIVE_PEERs: M3:menh:liem_trinh:03a, :04, :10a, :14a, :14b, :15a, :22, :24 and :27 (a Thìn chart is already CONTESTED by the MX-05 peers; the R5 peers make the disclosure complete). M3:menh:liem_trinh:03b is examined and not added: it is co-live only through the D-3 guard (its Tứ Hóa operand is UNRESOLVED without an adopted profile) and no complete D-3 profile makes it live on any Thìn chart, and a conflict that only the guard produces is not a live peer. ${GEN}`,
    },
];

/** Clauses of the plan cells that are not STAR_PLACEMENT units. */
export const IDENTITY_CLAUSES = [];
export const NOT_AUTHORED = [
    { cell: 'menh:tu_vi', reason: 'All other plan rows of menh:tu_vi stay with the legacy SPECS candidates (evaluation context only) and the wave 2d gap units (17a, 17b, 18a, 21). Each needs an unadopted decision, a predicate or research: favourable table rows (EX-4 arm selection, D-8); rows with a seat grade word (D-1 GRADE_AS_CONDITION: J2:129, J2:131-134); meeting quorums (DSP-11/59/64); body palace (H-P2-1).' },
    { cell: 'menh:tu_vi', startLine: 130, endLine: 130, reason: 'J2:130 卯酉宮貪狼同度，乙辛甲庚生人貴不耐久 (MIXED, CSI-v1-tu_vi-menh-05) examined and not authored: under RELATION_RULE R1-R2 it is a LIVE_PEER of CSI-v1-tu_vi-menh-21 (MX-01, Ất/Tân) and of CSI-v1-tu_vi-menh-14 (its SPECS EX-2 arm, live whenever a sát is in tam phương tứ chính). For Giáp and Canh, Kình Dương sits at Mão or Dậu, inside the zone of both seats, so the row can never APPLY; for Ất and Tân the MX-01 peer always holds. No unit would be verifiable.' },
    { cell: 'menh:thien_phu', reason: 'All other plan rows of menh:thien_phu stay with the legacy SPECS candidates and the wave 2d gap unit 16b. Each needs an unadopted decision or research: table rows J2:238-243 (EX-4 arm selection, D-8; seat grade words, D-1); meeting quorums (DSP-59/64); 權祿 (DSP-65); 空劫 any-or-both (DSP-12); 吉星 (RU.UNDEFINED_SET).' },
];

export const PACKET_DISPUTES = [];

// Relations. `extCandidate` names a contextual-stars-v2 SPECS candidate of the same cell (resolved by the builder to its
// /candidates/<index> pointer and literal condition: evaluated only as a literal absence guard). `right` names a unit of
// this packet or of the pinned wave 2d packet.
const AUTHORED_RELATIONS = [
    // ---- tu_vi:09 (legacy CSI-v1-tu_vi-menh-02)
    { left: 'tu_vi:09', extCandidate: 'CSI-v1-tu_vi-menh-10', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'SPECS conflictDisputes (revision 3): -02 against -10, declared on both sides, both SOURCE_DISPUTED. On a Quý chart Lộc Tồn is at Tí with Tử Vi: 與祿存同奇特 against 不耐久.' },
    { left: 'tu_vi:09', right: 'M3W2:menh:tu_vi:17a', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'Carried from wave 2d (17a~CSI-v1-tu_vi-menh-02: opposite valence, overlapping WEALTH). Male charts.' },
    { left: 'tu_vi:09', right: 'M3W2:menh:tu_vi:17b', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'Carried from wave 2d (17b~CSI-v1-tu_vi-menh-02: opposite valence, overlapping STATUS/WEALTH). Male charts.' },
    { left: 'tu_vi:09', right: 'M3W2:menh:tu_vi:18a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'Carried from wave 2d (18a~CSI-v1-tu_vi-menh-02: disjoint verdict domains).' },
    { left: 'tu_vi:09', right: 'M3W2:menh:tu_vi:21', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R1', basis: 'Carried from wave 2d (21~CSI-v1-tu_vi-menh-02: never co-live; 21 needs Tử Vi with Thiên Phủ, only at Dần/Thân).' },
    // ---- tu_vi:19b (legacy CSI-v1-tu_vi-menh-19)
    { left: 'tu_vi:19b', extCandidate: 'CSI-v1-tu_vi-menh-10', type: null, relationStatus: 'READING_DISPUTE', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'SPECS conflictDisputes: DIFFERENT_AXIS, READING_DISPUTE, no class change (Lộc Tồn with Tử Vi at Mão for Ất, Dậu for Tân).' },
    { left: 'tu_vi:19b', extCandidate: 'CSI-v1-tu_vi-menh-21', type: null, relationStatus: 'READING_DISPUTE', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'SPECS conflictDisputes: DIFFERENT_AXIS, READING_DISPUTE, no class change (Tham Lang table J2:274, 乙辛己 財官格: a status grade against a moral image).' },
    { left: 'tu_vi:19b', extCandidate: 'CSI-v1-tu_vi-menh-22', type: null, relationStatus: 'READING_DISPUTE', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'SPECS conflictDisputes: DIFFERENT_AXIS, READING_DISPUTE, no class change (J2:274 見火星貴).' },
    { left: 'tu_vi:19b', right: 'M3W2:menh:tu_vi:17a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'Carried from wave 2d (17a~CSI-v1-tu_vi-menh-19: disjoint verdict domains).' },
    { left: 'tu_vi:19b', right: 'M3W2:menh:tu_vi:17b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'Carried from wave 2d (17b~CSI-v1-tu_vi-menh-19: disjoint verdict domains).' },
    { left: 'tu_vi:19b', right: 'M3W2:menh:tu_vi:18a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R1', basis: 'Carried from wave 2d (18a~CSI-v1-tu_vi-menh-19: disjoint verdict domains).' },
    { left: 'tu_vi:19b', right: 'M3W2:menh:tu_vi:21', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R1', basis: 'Carried from wave 2d (21~CSI-v1-tu_vi-menh-19: never co-live).' },
    { left: 'tu_vi:19b', extCandidate: 'CSI-v1-tu_vi-menh-05', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R4', basis: 'Same pair and seats: the table row J2:130 (貴不耐久, MIXED) and the male verse (為臣失義) are on different axes; shown together.' },
    { left: 'tu_vi:09', right: 'tu_vi:19b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R4', basis: 'Disjoint seats (Tí against Mão/Dậu).' },
    // ---- thien_phu:05 and thien_phu:06a (legacy -01, -02): SPECS exclusion arms as LIVE_PEERs (R2)
    ...['05', '06a'].flatMap((k) => [
        { left: `thien_phu:${k}`, extCandidate: 'CSI-v2-thien_phu-menh-01', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R2', basis: 'The SPECS exclusion arm J2:237 羊陀火鈴會合 (ML-1b, DSP-59/64 inside the peer) is the reading of CSI-v2-thien_phu-menh-01 (好詐); re-expressed as a LIVE_PEER, never an exclusion. SPECS declared the pair a conflict (NEVER_ON_GRID only because of the exclusion).' },
        { left: `thien_phu:${k}`, extCandidate: 'CSI-v1-thien_phu-menh-12', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R2', basis: 'The 男命 counter-verse J2:246 火鈴羊陀三方會 (contained in the SPECS exclusion arm) is the reading of CSI-v1-thien_phu-menh-12; LIVE_PEER on male charts. SPECS declared the pair a conflict.' },
        { left: `thien_phu:${k}`, extCandidate: 'CSI-v1-thien_phu-menh-13', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R2', basis: 'The 男命 counter-verse J2:246 空劫同垣不為佳 (SPECS exclusion arm, DSP-58 sex gate) is the reading of CSI-v1-thien_phu-menh-13; LIVE_PEER on male charts. SPECS declared the pair a conflict.' },
        { left: `thien_phu:${k}`, extCandidate: 'CSI-v2-thien_phu-menh-04', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'SPECS declared the female counter-verse J2:249 火鈴羊陀來沖會 (CSI-v2-thien_phu-menh-04) a conflict of the legacy candidate; LIVE_PEER on female charts.' },
    ]),
    ...['05', '06a'].map((k) => ({ left: `thien_phu:${k}`, extClause: { cellId: 'menh:thien_phu', planClauseId: 'M3B1-thien_phu-15 (J2:246, 男命 header J2:244)', line: 246, clause: '空劫同垣不為佳',
        condition: { op: 'and', items: [sp('thien_phu'), { op: 'or', items: [sp('dia_khong'), sp('dia_kiep')] }] } },
        type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R2', basis: 'Packet-authored literal guard for the unadopted DSP-58 alternative ALL_CHARTS (SEX_GATE_REMOVE): the 男命 counter-verse 空劫同垣不為佳 read as acting on every chart. Sex-free trigger (Địa Không or Địa Kiếp in Mệnh, either one, the SPECS DSP-12 chosen reading); the conjunctive reading is narrower. Fail-closed: female 空劫 charts are CONTESTED, never APPLIES. No decision is taken.' })),
    { left: 'thien_phu:06b', extCandidate: 'CSI-v1-thien_phu-menh-14', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R4', basis: 'J2:237 喜紫微昌曲…居廟旺必中高第 (generic opening, OPERAND_BLOCKED) gives a favourable STATUS verdict that can co-hold; not related by SPECS; shown together, never netted.' },
    { left: 'thien_phu:06b', extCandidate: 'CSI-v1-thien_phu-menh-15', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'SHOWN_TOGETHER', rule: 'R4', basis: 'J2:245 男命 附鳳攀龍上九重 (generic verse, EVIDENCE_INSUFFICIENT) gives a favourable STATUS verdict on male charts; not related by SPECS; shown together, never netted.' },
    { left: 'thien_phu:05', right: 'thien_phu:06a', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R4', basis: 'Disjoint seats and stems; same favourable grade family.' },
    { left: 'thien_phu:05', right: 'thien_phu:06b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R4', basis: 'Hợi/Mão/Mùi overlap; disjoint stems (Kỷ against Giáp/Canh).' },
    { left: 'thien_phu:06a', right: 'thien_phu:06b', type: null, relationStatus: 'COMPATIBLE_NO_RELATION', peerEffect: 'NONE', rule: 'R4', basis: 'Same sentence; Dậu in both seat lists; disjoint stems.' },
    // ---- thien_phu:06b (legacy -03)
    { left: 'thien_phu:06b', extCandidate: 'CSI-v1-thien_phu-menh-08', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'MX-05, SPECS conflictDisputes (both SOURCE_DISPUTED): at Thìn, J2:242 甲庚壬生人財官格 against 甲庚生人不貴. Kept visible, never resolved.' },
    { left: 'thien_phu:06b', extCandidate: 'CSI-v1-thien_phu-menh-11', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'SPECS conflictDisputes (both SOURCE_DISPUTED): at Thìn, the Liêm Trinh row J2:224 甲庚生人財官格 against 不貴.' },
    { left: 'thien_phu:06b', extCandidate: 'CSI-v2-thien_phu-menh-02', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'SPECS conflictDisputes (both SOURCE_DISPUTED): the female prose 女命清白機巧，旺夫益子 against 不貴…有始無終; female charts.' },
    { left: 'thien_phu:06b', right: 'M3W2:menh:thien_phu:16b', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R1', basis: 'Carried from wave 2d (16b~CSI-v1-thien_phu-menh-03: opposite valence, overlapping STATUS). Female charts; reachable only at Thìn.' },
    { left: 'thien_phu:06b', extCandidate: 'CSI-v1-thien_phu-menh-09', type: 'contradicts', relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R3', basis: 'At Mùi the same entry row J2:243 丑未宮入廟加吉星財官格 grades the seat favourably (吉星 undefined, BLOCKED in SPECS): a specific seat conflict, fail-closed.' },
    // ---- R5: co-host clauses (Rule E, contract §6.3). Pool counts: charts of the seeded pool + corpus on which the unit's own condition holds (tools/cohost-sweep.mjs).
    { left: 'thien_phu:05', extClause: { cellId: 'menh:vu_khuc', planClauseId: W1A_UNIT('P2M3:vu_khuc:menh:06b').planClauseId, line: W1A_UNIT('P2M3:vu_khuc:menh:06b').locator.line, clause: W1A_UNIT('P2M3:vu_khuc:menh:06b').clause,
        condition: W1A_UNIT('P2M3:vu_khuc:menh:06b').condition },
        type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R5', basis: "Co-host Rule E (contract §6.3): Vũ Khúc always shares Mệnh with Thiên Phủ at Ngọ; 更遇廉貞破軍羊忌空劫沖破下局，破家敗祖 (J2:183, Wave 1 unit P2M3:vu_khuc:menh:06b; UNFAVOURABLE, STATUS/KIN/PROPERTY) is live on 79 of the 1141 pool charts where thien_phu:05 holds (every Ngọ chart). Packet-authored literal guard of the Wave 1 clause; fail-closed." },
    { left: 'thien_phu:05', right: 'M3:menh:liem_trinh:25', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R5', basis: "Co-host Rule E (contract §6.3): Liêm Trinh always shares Mệnh with Thiên Phủ at Tuất; 廉貞坐命落閑宮，貪破羊火忌相逢，縱有財官也不美，平生何以得從容 (J2:228, wave 2b M3:menh:liem_trinh:25; UNFAVOURABLE, WEALTH/STATUS/WELLBEING) is live on 105 of the 1141 pool charts where thien_phu:05 holds." },
    { left: 'thien_phu:05', extCandidate: 'CSI-v1-tu_vi-menh-12', type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R5', basis: "Co-host Rule E (contract §6.3): Tử Vi always shares Mệnh with Thiên Phủ at Dần; CSI-v1-tu_vi-menh-12 (J2:127 孤君, UNFAVOURABLE, STATUS) is live on 187 of the 1141 pool charts where thien_phu:05 holds (literal guard: UNRESOLVED on its brightness operand)." },
    ...[['03a', '入廟武職貴', 'FAVOURABLE', 'STATUS/OFFICE/VOCATION', 190], ['04', '逢昌曲七殺立武功', 'FAVOURABLE', 'STATUS/OFFICE', 190],
        ['10a', '六甲生人命坐四墓宮，財官格', 'FAVOURABLE', 'STATUS/WEALTH', 110], ['14a', '女命三合吉拱主封贈', 'FAVOURABLE', 'STATUS', 98], ['14b', '雖惡殺沖破不為下局', 'FAVOURABLE', 'STATUS', 98],
        ['15a', '僧道加吉拱，有師號', 'FAVOURABLE', 'VOCATION/STATUS', 190], ['22', '辰戌宮利益，與天府同度，甲庚生人財官格', 'FAVOURABLE', 'STATUS/WEALTH', 190],
        ['24', '廉貞守命亦非常，賦性巍巍誌氣強，格故鼎新官大貴，為官清顯姓名香', 'FAVOURABLE', 'STATUS/OFFICE/CHARACTER', 92], ['27', '女人身命值廉貞，內政清廉格局新，諸吉拱照無殺破，定教封贈在青春', 'FAVOURABLE', 'STATUS/CHARACTER', 98],
    ].map(([id, clause, valence, domains, n]) => ({ left: 'thien_phu:06b', right: `M3:menh:liem_trinh:${id}`, type: null, relationStatus: 'UNRESOLVED', peerEffect: 'LIVE_PEER', rule: 'R5',
        basis: `Co-host Rule E (contract §6.3): Liêm Trinh always shares Mệnh with Thiên Phủ at Thìn; ${clause} (wave 2b M3:menh:liem_trinh:${id}; ${valence}, ${domains}) is live on ${n} of the 2178 pool charts where thien_phu:06b holds (Thìn charts only).` })),
];

export const UNITS = RAW_UNITS;
export const RELATIONS = AUTHORED_RELATIONS;
