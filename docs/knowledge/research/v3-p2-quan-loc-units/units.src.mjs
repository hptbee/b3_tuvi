// Authored P2 STAR_PLACEMENT units for the Quan Lộc (quan_loc) functional palace, batch 1: convention-free same-palace
// co-host clauses of Juan 2 官祿宮 (J2:737-764). AI domain research by Claude (claude-sonnet-5-5). Not a human, expert or
// owner decision; not a release. Format: the frozen Ref001 unit shape (docs/knowledge/research/v3-p2-ref001-star-specs),
// e.g. P2:thien_tuong:quan_loc:5 (武曲同邊夷之職). That packet is never edited; this is a separate immutable packet.
//
// One unit per clause. A pair clause is symmetric on the chart, but each unit states the HOST star's reading with the named
// co-host. Condition: the host is in Quan Lộc AND host and co-host share Quan Lộc (star_present + same_palace, both
// SOURCE_STATED). Exclusion: null, because none of these clauses states one.
//
// Decisions common to every unit (disclosed, none adopted as a project decision):
//  - The entry's seat-grade opening (入廟 / 廟旺 / 陷地 ...) is NOT encoded and no brightness operand is used: the co-host clause
//    is read as its own clause, as Ref001 does for P2:thien_tuong:quan_loc:5/6. D-1 and D-3 record no adoption.
//  - No convention, no alternative, no notComputable: encoding needs no owner decision.

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const PALACE = 'quan_loc';
// Branch ids Tý=1 .. Hợi=12 (engine normalisation). `branches` are the Quan Lộc branches where the engine places host and
// co-host together (observed with castLocalChart over a seeded grid; not an independently audited placement table).
const NO_DECISION = 'Co-host clause only: the entry\'s seat-grade opening is not encoded and no brightness operand is used (D-1/D-3 record no adoption), as in P2:thien_tuong:quan_loc:5/6. No exclusion: the clause states none. No convention, alternative or owner decision is used.';

export const UNITS = [
    { id: 'P2:that_sat:quan_loc:1', host: 'that_sat', cohost: 'vu_khuc', line: 753, clause: '武曲同權貴', branches: [4, 10],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], gloss: 'With Vũ Khúc, power and rank.',
      notes: `${NO_DECISION} J2:753 opens 七殺廟旺…; that opening is not a gate here. The clause is the second-to-last of the entry and no tail follows it.` },
    { id: 'P2:that_sat:quan_loc:2', host: 'that_sat', cohost: 'liem_trinh', line: 753, clause: '廉貞同功名顯達', branches: [2, 8],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], gloss: 'With Liêm Trinh, achievement and fame reach eminence.',
      notes: `${NO_DECISION} The clause closes the entry (J2:753); no tail follows it. The same chart pair is read from the Liêm Trinh entry by P2:liem_trinh:quan_loc:2 (J2:744, military origin): compatible readings, shown together, never netted.` },
    { id: 'P2:liem_trinh:quan_loc:1', host: 'liem_trinh', cohost: 'tham_lang', line: 744, clause: '貪狼同鬧中權貴', branches: [6, 12],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], gloss: 'With Tham Lang, power and rank amid bustle.',
      notes: `${NO_DECISION} J2:744 has no malefic tail. 鬧中 is glossed as amid bustle; it adds no operand.` },
    { id: 'P2:liem_trinh:quan_loc:2', host: 'liem_trinh', cohost: 'that_sat', line: 744, clause: '七殺同軍旅出身', branches: [2, 8],
      valence: 'NEUTRAL', domains: ['OFFICE', 'VOCATION'], gloss: 'With Thất Sát, a start in military service.',
      notes: `${NO_DECISION} Valence NEUTRAL: 出身 states an origin, not a verdict. The same chart pair is read from the Thất Sát entry by P2:that_sat:quan_loc:2 (J2:753): compatible readings, shown together, never netted.` },
    { id: 'P2:thai_am:quan_loc:1', host: 'thai_am', cohost: 'thien_dong', line: 746, clause: '天同同文武皆宜', branches: [1, 7],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'VOCATION'], gloss: 'With Thiên Đồng, suited to both civil and military paths.',
      notes: `${NO_DECISION} J2:746 places 陷地氣高橫破難顯達 BEFORE this clause; it is not taken as an exclusion (legacy candidate CSI-v2-thien_dong-quan_loc-05 is OPERAND_BRIGHTNESS for that reason; not carried). Only 天機同… follows, which is another co-host clause (CSI-D-052 holds that one back).` },
    { id: 'P2:thai_duong:quan_loc:1', host: 'thai_duong', cohost: 'thai_am', line: 740, clause: '太陰同貴顯', branches: [2, 8],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS'], gloss: 'With Thái Âm, honoured and distinguished.',
      notes: `${NO_DECISION} The preceding 不見羊陀火鈴吉 (J2:740) is a separate favourable arm, not a gate or exclusion of this clause. No tail follows.` },
    { id: 'P2:tu_vi:quan_loc:1', host: 'tu_vi', cohost: 'thien_phu', line: 738, clause: '天府同權貴名利兩全', branches: [3, 9],
      valence: 'FAVOURABLE', domains: ['OFFICE', 'STATUS', 'WEALTH'], gloss: 'With Thiên Phủ, power and rank, fame and gain both complete.',
      notes: `${NO_DECISION} The mid-entry 加羊陀火鈴平常 (J2:738) PRECEDES this clause and is not taken as an exclusion. Legacy candidate CSI-v1-tu_vi-quan_loc-03 (ELIGIBLE_CONTEXTUAL_CANDIDATE) states this clause with exclusion arms from J2:745 and J2:758; those arms are neither adopted nor rejected here (open attachment question).` },
];

/**
 * Batch-1 candidates that were read against the exact characters and NOT authored, with the reason. A record here is a
 * decision to withhold, not an encoding. Quoted text is the literal J2 clause.
 */
export const NOT_AUTHORED = [
    { star: 'thien_co', cohost: 'thien_luong', line: 739, clause: '天梁同文武之材',
      reason: 'Not convention-free. The sentence is 天機入廟權貴，會文曲為良巨，見羊陀火鈴方宜，天梁同文武之材，太陰同名振邊夷，陷宮退官失職，吏員立腳: the clause is followed by a 陷宮 (seat-grade) clause that runs against its favourable verdict. Whether that tail excludes the co-host clause is the same open entry/pair attachment question as EX-1 / B3-ADJ-v1-016 (R-P1-1-ATT-01), and the exclusion would need the unadopted brightness profile (D-1/D-3). The tail-bearing Tham Lang entry (J2:747, 陷宮貪汙之官) was withheld from batch 1 for the same reason. Encoding it with exclusion null would risk APPLIES where the source tail may exclude. Withheld, not rejected.' },
];
