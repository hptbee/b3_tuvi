// Authored P2 STAR_PLACEMENT units for the Tài Bạch (tai_bach) functional palace, batch 1: own-entry same-palace co-host clauses
// of Juan 2 財帛宮 (J2:633-662), each attached to the entry it is written in (host = entry star, cohost = the star named before 同),
// as P2:vu_khuc:thien_di:2 and P2:that_sat:thien_di:2 are (P2_RULINGS.md R-P2-1). AI domain research by Claude (claude-opus-5-5),
// following the independent audit of the Tài Bạch section; not a human, expert or owner decision; not a release.
// Format: the frozen Ref001 unit shape (docs/knowledge/research/v3-p2-ref001-star-specs). That packet is never edited.
//
// Condition: the host is in Tài Bạch AND host and co-host share Tài Bạch (star_present + same_palace, SOURCE_STATED).
// No seat-grade (入廟/陷宮) operand, no Tứ Hóa condition, no age gate: neither clause states one.
// Exclusion: null. Neither the Tử Vi entry (J2:634-635) nor the Thiên Phủ entry (J2:643) has an end-of-entry malefic tail. The
// mid-line 加羊陀火鈴空劫不旺 (J2:634) and 見羊陀火鈴空劫有成敗 (J2:643) directly follow the entry openings (紫微豐足倉箱 /
// 天府富足) and qualify those openings, not the later pair sub-clause; under CO-1 a pair sub-clause governs its pair, and both
// pair sub-clauses for this pair are favourable, so CO-1 never fires (NO_MATCH).

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const PALACE = 'tai_bach';

const PAIR_NOTE = 'Own-entry pair clause (host = entry star). No seat-grade, Tứ Hóa or age operand: the clause states none. No exclusion: the entry has no end-of-entry malefic tail.';
export const UNITS = [
    { id: 'P2:tu_vi:tai_bach:1', host: 'tu_vi', cohost: 'thien_phu', line: 635, clause: '天府同富足終身保守', branches: [3, 9],
      valence: 'FAVOURABLE', domains: ['WEALTH'], gloss: 'With Thiên Phủ, ample wealth kept and conserved for life.',
      notes: `${PAIR_NOTE} 加羊陀火鈴空劫不旺 (J2:634) qualifies the opening 紫微豐足倉箱. 加左右為財富之官 that follows is a separate favourable arm, not a gate. 保守 (conserving, keeping) is kept. The same chart pair is read from the Thiên Phủ entry by P2:thien_phu:tai_bach:1 (紫微同巨積, same direction): shown separately per selected star, never netted.` },
    { id: 'P2:thien_phu:tai_bach:1', host: 'thien_phu', cohost: 'tu_vi', line: 643, clause: '紫微同巨積', branches: [3, 9],
      valence: 'FAVOURABLE', domains: ['WEALTH'], gloss: 'With Tử Vi, great accumulation.',
      notes: `${PAIR_NOTE} The Thiên Phủ entry is J2:643 only; 見羊陀火鈴空劫有成敗 qualifies the opening 天府富足. The same chart pair is read from the Tử Vi entry by P2:tu_vi:tai_bach:1 (天府同富足終身保守, same direction): shown separately per selected star, never netted.` },
];

/** Batch-1 clauses read against the exact characters and deliberately NOT authored, with the reason (WITHHELD, not rejected). */
export const NOT_AUTHORED = [
    { star: 'tu_vi', cohost: 'thien_tuong', line: 634, clause: '天相同財帛蓄積',
      reason: 'Fails closed on every chart. Under CO-1 the co-host Thiên Tướng entry tail 加羊陀火鈴空劫耗忌，成敗無積聚 (J2:648) withholds it. 忌 is Hóa Kỵ, and no Tứ Hóa profile is adopted (D-3): the Hóa Kỵ operand evaluates UNRESOLVED (TU_HOA_BINDING_UNRESOLVED) on every chart, and an engine-cast positive (1960-04-01 16h, female) is UNRESOLVED with CO-1 decisive. 耗 is also open (大耗, 小耗 or 破軍化耗). Dropping 忌/耗 to make it executable is not allowed. Unblock: a D-3 Tứ Hóa adoption and a 耗 ruling.' },
    { star: 'thien_tuong', cohost: 'tu_vi', line: 648, clause: '紫微同財氣橫進',
      reason: 'Fails closed on every chart for the same reason: the entry\'s own EX-1 tail 加羊陀火鈴空劫耗忌 names 忌 (Hóa Kỵ, UNRESOLVED without a D-3 adoption) and the open 耗. The engine-cast positive (1960-04-01 16h, female) is UNRESOLVED with EX-1 decisive. Unblock: D-3 and a 耗 ruling.' },
    { star: 'that_sat', reason: 'No Thất Sát entry exists in J2:633-662: a Thất Sát selection in Tài Bạch has no own-entry reading.' },
];
