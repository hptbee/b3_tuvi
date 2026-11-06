// Quan Lộc successor packet r2. AI domain research by Claude (claude-sonnet-5-5). Not a human, expert or owner decision; not a
// release. The batch-1 packet docs/knowledge/research/v3-p2-quan-loc-units is frozen and is never edited: this immutable packet
// holds (1) a successor ENCODING of one batch-1 unit under the same id, bound to the exact digest of the unit it supersedes, and
// (2) an authored-but-blocked record that is NOT registered (no unit, no release candidate).
//
// Why a successor of P2:that_sat:quan_loc:2 (J2:753 廉貞同功名顯達, FAVOURABLE): the batch-1 encoding has exclusion null. The
// retained (chosen, not owner-adopted) convention CO-1 (v3-domain-rulings-p1/conventions.json; SPECS rule EX-3 (CO-1); P2_RULINGS
// R-P2-1: "minor-star variants and tails … are EX-1 / CO-1") reaches the SUPPORTING-STAR entries of the same palace section
// (J2:755-763), as every favourable SPECS Quan Lộc candidate encodes (exclusionAudit.co1MinorStarClauses: CSI-v1-tu_vi-quan_loc-02..08,
// CSI-v1-thien_phu-quan_loc-02..04). On a Liêm–Sát chart nothing subsumes those clauses (J2:753 has no own tail), so the
// fail-closed encoding is the CO-1 exclusion union below. Exclusions take the wider reading (SPECS positiveVsExclusion); an
// UNRESOLVED exclusion withholds (contract §5.3); a decisive convention never yields plain APPLIES (contract §7.2).
//
// Arms of the exclusion (host = Quan Lộc; precedent coding in brackets):
//  [0] J2:762 火星晚年功名遂心，早年成敗: a delayed verdict against an undelayed favourable one (DSP-28, applied both ways) →
//      EXCLUDE on host presence [CSI-v1-tu_vi-quan_loc-02 $.items[2], "CO-1 opening or unconditional clause (J2:762)"]. Its own
//      tail 會紫微貪狼吉 is always met through the tam hợp on a Liêm–Sát chart (Tử Vi and Tham Lang share the palace in tam hợp with
//      Sửu/Mùi); under EX-2 a meeting outside the host is UNRESOLVED, so the arm would at most turn from EXCLUDE into UNRESOLVED —
//      either way the reading is withheld. The wider exclusion is encoded and the narrower reading disclosed.
//  [1] J2:756 文曲…加羊陀火鈴空劫平常 / J2:757 左輔…見羊陀火鈴空劫進退聲名 / J2:758 右弼…見羊陀火鈴空劫亦有黜降 → EXCLUDE when one of
//      the three minors and one of the six malefics share the host [CSI-v1-tu_vi-quan_loc-06/-07 "CO-1 co-host minor" + "CO-1
//      trigger"; there only 空劫 because 羊陀火鈴 was subsumed by an own tail; here nothing subsumes it]. The bare 加/見 trigger is
//      host-gated (B3-ADJ-v1-016; host+opposite is the recorded alternative).
//  [2] J2:758 右弼…陷宮成敗有貶謫 → UNRESOLVED (brightness leaf, D-1 open) [every favourable SPECS Quan Lộc unit].
//  [3] J2:760 擎羊…陷地平常，虛名而已 → UNRESOLVED (brightness leaf). Common tables put Kình Dương in miếu at Sửu/Mùi, but no
//      brightness profile is adopted, so the leaf stays UNRESOLVED.
//  [4] J2:761 陀羅…加吉星亦虛名而已 (陀羅獨守 is solo-scoped and not met beside two main stars) → UNRESOLVED (吉星 undefined set).
//  [5] J2:763 鈴星…陷地不美 (獨守旺宮吉 not met) → UNRESOLVED (brightness leaf).
// Checked and not a fragment: J2:755 文昌 and J2:759 祿存 (no adverse verdict); J2:757/758 不利文人 / 不和文人 (about literati, not
// against 功名顯達); J2:764 鬥君 (annual, out of natal scope); the Liêm Trinh opening 廉貞入廟武職權貴不耐久 (generic opening, solo-
// scoped beside the entry's own 七殺同 pair sub-clause; SPECS never encoded J2:744's opening against CSI-v1-thien_phu-quan_loc-03/-04);
// J2:744 紫微會三方文職諭 (always met: Tử Vi is in Liêm Trinh's tam hợp on every chart; its verdict 文職 agrees with 功名顯達).

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const PALACE = 'quan_loc';
export const BASE_PACKET = 'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json';
export const BASE_PACKET_SHA256 = '8629036f6a2950da972de0fcb8c4b8cc9ba3cebfdc1b1617ec493f68ecd679b9';
export const MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
export const MINORS = ['van_khuc', 'ta_phu', 'huu_bat'];

const sp = starId => ({ op: 'star_present', target: PALACE, starId });
const bright = star => ({ op: 'brightness', target: PALACE, star, grades: ['H'] });
// The CO-1 exclusion union for a Liêm–Sát (or any not-otherwise-subsumed) favourable Quan Lộc clause. Order = arm index above.
export const CO1_EXCLUSION = {
    op: 'or', items: [
        sp('hoa_tinh'),
        { op: 'and', items: [{ op: 'or', items: MINORS.map(sp) }, { op: 'or', items: MALEFICS.map(sp) }] },
        { op: 'and', items: [sp('huu_bat'), bright('huu_bat')] },
        { op: 'and', items: [sp('kinh_duong'), bright('kinh_duong')] },
        { op: 'and', items: [sp('da_la'), { op: 'unresolved', operand: 'formation' }] },
        { op: 'and', items: [sp('linh_tinh'), bright('linh_tinh')] },
    ],
};
// Node provenance for CO1_EXCLUSION. `w` = within CO-1. Evidence lines per arm are recorded in ARM_LINES.
const W = ['CO-1'];
export const CO1_NODES = [
    { path: '$', op: 'or', origin: 'PROJECT_CONVENTION', conventions: ['CO-1'] },
    { path: '$.items[0]', op: 'star_present', origin: 'SOURCE_STATED', conventions: [], withinConventions: W },
    { path: '$.items[1]', op: 'and', origin: 'SOURCE_STATED', conventions: [], withinConventions: W },
    { path: '$.items[1].items[0]', op: 'or', origin: 'SOURCE_STATED', conventions: [], withinConventions: W },
    ...MINORS.map((_, i) => ({ path: `$.items[1].items[0].items[${i}]`, op: 'star_present', origin: 'SOURCE_STATED', conventions: [], withinConventions: W })),
    { path: '$.items[1].items[1]', op: 'or', origin: 'PROJECT_CONVENTION', conventions: ['B3-ADJ-v1-016'], withinConventions: W },
    ...MALEFICS.map((_, i) => ({ path: `$.items[1].items[1].items[${i}]`, op: 'star_present', origin: 'SOURCE_STATED', conventions: [], withinConventions: ['CO-1', 'B3-ADJ-v1-016'] })),
    ...[2, 3, 5].flatMap(i => [
        { path: `$.items[${i}]`, op: 'and', origin: 'PROJECT_CONVENTION', conventions: ['R-GRADE'], withinConventions: W },
        { path: `$.items[${i}].items[0]`, op: 'star_present', origin: 'SOURCE_STATED', conventions: [], withinConventions: ['CO-1', 'R-GRADE'] },
        { path: `$.items[${i}].items[1]`, op: 'brightness', origin: 'SCHOOL_RULE', conventions: ['SCH.BRIGHTNESS'], withinConventions: ['CO-1', 'R-GRADE'] },
    ]),
    { path: '$.items[4]', op: 'and', origin: 'SOURCE_STATED', conventions: [], withinConventions: W },
    { path: '$.items[4].items[0]', op: 'star_present', origin: 'SOURCE_STATED', conventions: [], withinConventions: W },
    { path: '$.items[4].items[1]', op: 'unresolved', origin: 'RESEARCH_UNRESOLVED', conventions: ['RU.UNDEFINED_SET'], withinConventions: W },
].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
export const ARM_LINES = [[762], [756, 757, 758], [758], [760], [761], [763]];
export const ARM_RULES = ['CO-1 opening or unconditional clause (J2:762, delayed against undelayed favourable, DSP-28)', 'CO-1 co-host minor + CO-1 trigger (J2:756-758; bare 加/見 host gate B3-ADJ-v1-016)',
    'CO-1 brightness-keyed (J2:758 陷宮; R-GRADE leaf)', 'CO-1 brightness-keyed (J2:760 陷地; R-GRADE leaf)', 'CO-1 undefined auspicious set (J2:761 加吉星; 獨守 not met)', 'CO-1 brightness-keyed (J2:763 陷地; R-GRADE leaf; 獨守 not met)'];

/** Successor encodings. Every field not listed in `replace` is copied verbatim from the superseded batch-1 unit. */
export const SUCCESSORS = [
    { id: 'P2:that_sat:quan_loc:2', host: 'that_sat', cohost: 'liem_trinh',
      notes: 'Successor of the batch-1 encoding (same id, same clause, condition, gloss, valence and domains), bound to the exact digest of the unit it supersedes. The batch-1 encoding had exclusion null; the retained CO-1 reaches the supporting-star entries J2:755-763 of the same 官祿宮 section, and on a Liêm–Sát chart no own tail subsumes them (J2:753 has none). Exclusion = the CO-1 union: J2:762 Hỏa Tinh in the host EXCLUDES (delayed against undelayed favourable, DSP-28; its own tail 會紫微貪狼吉 is always met through the tam hợp, which under EX-2 would make the arm UNRESOLVED instead: both withhold, the wider is encoded); Văn Khúc / Tả Phù / Hữu Bật with any of Kình, Đà, Hỏa, Linh, Không, Kiếp in the host EXCLUDES (J2:756-758; host gate B3-ADJ-v1-016); Hữu Bật (J2:758 陷宮), Kình Dương (J2:760 陷地) and Linh Tinh (J2:763 陷地) in the host are UNRESOLVED brightness leaves (D-1 open; R-GRADE); Đà La in the host is UNRESOLVED (J2:761 加吉星, undefined set). CO-1, R-GRADE and B3-ADJ-v1-016 are retained AI conventions, not owner-adopted: REPORT_BOTH / REVISION_1 / HOST_PLUS_OPPOSITE are the recorded alternatives, so wherever an arm fires the unit is EXCLUDED, UNRESOLVED or APPLIES_UNDER_CONVENTION and is never served; it is served only where it APPLIES convention-free (no arm can fire). The J2:753 seat-grade opening 七殺廟旺 is not a gate (as batch 1). The same chart pair is read from the Liêm Trinh entry by P2:liem_trinh:quan_loc:2 (J2:744): compatible readings, shown together (QL1-REL-001), never netted.' },
];

/**
 * Authored but BLOCKED: the encoding is recorded for review, it is NOT a registered unit and NOT a release candidate.
 * P2:pha_quan:quan_loc:3 (J2:754 廉貞同文人不耐久，胥吏最美, Phá Quân + Liêm Trinh at Mão/Dậu, MIXED).
 */
export const BLOCKED = [
    { id: 'P2:pha_quan:quan_loc:3', host: 'pha_quan', cohost: 'liem_trinh', line: 754, clause: '廉貞同文人不耐久，胥吏最美', branches: [4, 10],
      valence: 'MIXED', domains: ['OFFICE', 'VOCATION'],
      gloss: 'With Liêm Trinh: for a man of letters (scholar-official path) it does not last; as a clerk, best.',
      status: 'AUTHORED_BUT_BLOCKED_PENDING_R2_RULING',
      blockers: ['R2_RELATION_OR_CO1_RULING_REQUIRED'],
      readings: {
          R1: 'Mid-entry tail 加羊陀火鈴平常 (J2:754) precedes the clause and runs against its favourable limb 胥吏最美: encoded as an exclusion (EX-1 mid-entry extension, as Ref001 Method 3 for J2:678 Văn Xương :3, and SPECS J2:738 practice for CSI-v1-tu_vi-quan_loc-03/-04/-06/-07) with the host gate B3-ADJ-v1-016. EX-1 is decisive where it fires; the reading is never served there. CSI-D-054 (J2 平常 against J3:465 / W1 乞求) concerns this tail and is disclosed as a cell dispute.',
          R2: 'J2:744 紫微會三方文職諭 (Liêm Trinh entry) is structurally met on EVERY positive: Liêm Trinh sits four branches from Tử Vi, so Tử Vi is always in its tam hợp (at Mão, Tử Vi is at Hợi; at Dậu, at Tỵ). Under EX-2 an explicit 三方 uses the tam_hop leaf. The Liêm entry has no 破軍同 sub-clause, so no pair sub-clause governs. Its verdict 文職 (civil office) is on the same axis as, and can be read against, 文人不耐久; 諭 is itself an open reading (likely 論; RU.READING_OPEN). Under the chosen CO-1 the fragment is EXCLUDE or UNRESOLVED on every positive (never servable); under REPORT_BOTH CO-1 is decisive on every positive (never convention-free). No adopted convention resolves this: it needs a recorded domain ruling (a reviewed relation COMPATIBLE / SHOWN_TOGETHER, qualifies or contradicts, or a CO-1 coding with an explicit reading of 諭). Until then the unit is not registered.',
          R3: '胥吏最美 is read as the second limb of the 廉貞同 predicate (as a man of letters not lasting; as a clerk, best), by the internal parallels J2:748 (武職權貴，文人不耐久), J2:739 (吏員立腳), J2:743 (胥更(吏)論), J2:756 (胥吏權貴) and by J2:370 (卯酉宮陷地與廉貞同度 … 不耐久, Mệnh chapter, research evidence only, never imported as a condition or served). The alternative (an entry-closing remark for Phá Quân in Quan Lộc generally) changes the valence to UNFAVOURABLE and removes R1 as this unit\'s exclusion. Recorded as an EDITORIAL_SPLIT-type disclosed reading with its alternative; decided before the encoding is finalised.',
          R4: 'Supporting-star CO-1 arms: 羊陀火鈴 subsumed by R1; J2:758 右弼陷宮 → UNRESOLVED (brightness); 文曲/左輔/右弼 with 空劫 → EXCLUDE (the own tail lacks 空劫); J2:761 陀羅加吉星 subsumed by the Đà arm; J2:762 timing subsumed by the Hỏa arm. The Liêm opening 入廟武職權貴不耐久 (no 破軍同 variant) is a SCOPE-1 case for Liêm units, not an exclusion here (disclosed). CSI-D-053 (Tử–Phá) concerns another clause of the cell: lineage only.',
      },
      condition: { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: 'pha_quan' }, { op: 'same_palace', target: PALACE, starIds: ['pha_quan', 'liem_trinh'] }] },
      exclusion: { op: 'or', items: [
          { op: 'or', items: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'].map(sp) },
          { op: 'and', items: [{ op: 'or', items: MINORS.map(sp) }, { op: 'or', items: ['dia_khong', 'dia_kiep'].map(sp) }] },
          { op: 'and', items: [sp('huu_bat'), bright('huu_bat')] },
          { op: 'and', items: [{ op: 'tam_hop', target: PALACE, starIds: ['tu_vi'] }, { op: 'unresolved', operand: 'formation' }] },
      ] },
      conventions: [{ id: 'EX-1', side: 'exclusion', path: '$.items[0]' }, { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[0]' }, { id: 'CO-1', side: 'exclusion', path: '$.items[1]' },
          { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }, { id: 'R-GRADE', side: 'exclusion', path: '$.items[2]' }, { id: 'SCH.BRIGHTNESS', side: 'exclusion', path: '$.items[2].items[1]' },
          { id: 'CO-1', side: 'exclusion', path: '$.items[3]' }, { id: 'EX-2', side: 'exclusion', path: '$.items[3].items[0]' }, { id: 'RU.READING_OPEN', side: 'exclusion', path: '$.items[3].items[1]' }],
      cellDisputes: ['CSI-D-053', 'CSI-D-054'],
      editorialCautions: 'If unblocked: both limbs at equal prominence; never soften 不耐久 nor inflate 最美; 胥吏 rendered neutrally (a clerical or subordinate official), not as career advice; 不耐久 is a traditional reading, not a prediction of a short tenure; attribution to Tử Vi Đẩu Số Toàn Thư, 官祿宮, J2:754; canonical provenance note only; no quoting of J2:370 or general Phá Quân knowledge.' },
];
