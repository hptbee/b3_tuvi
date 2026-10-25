# Reference Chart 001: domain acceptance matrix

**Date:** 2026-10-25. **Status:** PLANNING. This is a domain acceptance plan for [TUVI_INTERPRETATION_ROADMAP_V3](../planning/TUVI_INTERPRETATION_ROADMAP_V3.md), under the [interpretation domain contract](INTERPRETATION_DOMAIN_CONTRACT.md).
- It is **not** a golden fixture.
- It is **not** an interpretation of anyone's chart.
- It is **not** a release.
- Nothing here is released by it.

**Author.** Claude (domain owner), model claude-opus-5-5. AI work; no human or expert has verified it.

## 1. Input

| Field | Value |
| --- | --- |
| Gregorian birth date | 1993-03-10 |
| Birth hour | Ngọ; representative input hour `12` (`hourBranchIndex(12) = 7`) |
| Gender | male (`gender: 1`) |
| Calendar convention | `b3-vietnamese-utc7/v1` (Calendar V4, `convertB3`) |
| School | `vn-tam-hop-default` (the only calculating school) |

## 2. Placements: engine snapshot, NOT an oracle

The table below is **the engine's output** on `main` `4f43d6b`, captured by the domain owner for planning. Its oracle class is `SELF_CONSISTENCY_ONLY` (`INDEPENDENT_VALIDATION_PLAN.md` L22).

**Codex must capture and audit it independently (H-P0-1).** Expected values in any test must come from placement rules and sources, never from `calculateTuVi` (`TEST_STRATEGY.md` L20).

Two cross-checks:
- **Calendar paths.** The production path (`convertB3`) and the diagnostic path (`castChart` / `solarToLunar`) gave identical palaces for this date.
- **Placement rules.** The domain owner checked these against the standard rules:
  - the Quý-year Tứ Hóa (Phá Quân Lộc, Cự Môn Quyền, Thái Âm Khoa, Tham Lang Kỵ);
  - Lộc Tồn at Tí;
  - Kình Dương at Sửu and Đà La at Hợi;
  - Thiên Khôi at Mão and Thiên Việt at Tị;
  - Triệt at Tí–Sửu (Mậu/Quý);
  - Tuần at Tuất–Hợi (the Giáp Tý decade);
  - Đại hạn running backwards from Mệnh (Âm Nam).

  These are AI spot-checks, not an audit. An independent AI review session (2026-10-25) re-derived the placements through the production path and from the rules, and agreed. That is still AI evidence, not F-01.

**Chart facts:**
- Lunar date: day 18, month 2, Quý Dậu.
- Mệnh and Thân are both at **Dậu** (Thân cư Mệnh).
- Âm Nam, Âm Dương thuận lý.
- Mộc tam cục; bản mệnh Kiếm Phong Kim; **Mệnh khắc Cục**.
- Chủ Mệnh Văn Khúc; Chủ Thân Thiên Đồng.

| Branch | Function palace | Main stars (engine brightness*) | Tứ Hóa | Relevant supporting stars | Markers | Đại hạn label |
| --- | --- | --- | --- | --- | --- | --- |
| Tí | Điền Trạch | Cự Môn (V) | Hóa Quyền | Lộc Tồn | Triệt | 93 |
| Sửu | Quan Lộc | Thiên Tướng (Đ) | — | Kình Dương | Triệt | 83 |
| Dần | Nô Bộc | Thiên Đồng (M), Thiên Lương (V) | — | — | — | 73 |
| Mão | Thiên Di | Vũ Khúc (Đ), Thất Sát (H) | — | Thiên Khôi | — | 63 |
| Thìn | Tật Ách | Thái Dương (V) | — | Văn Xương, Linh Tinh | — | 53 |
| Tị | Tài Bạch | *(vô chính diệu)* | — | Tả Phù, Thiên Việt, Địa Không, Địa Kiếp | — | 43 |
| Ngọ | Tử Tức | Thiên Cơ (Đ) | — | — | — | 33 |
| Mùi | Phu Thê | Tử Vi (Đ), Phá Quân (V) | Hóa Lộc (Phá Quân) | — | — | 23 |
| Thân | Huynh Đệ | *(vô chính diệu)* | — | — | — | 13 |
| **Dậu** | **Mệnh (Thân)** | Thiên Phủ (B) | — | Hữu Bật, Hỏa Tinh | — | 3 |
| Tuất | Phụ Mẫu | Thái Âm (M) | Hóa Khoa | Văn Khúc | Tuần | 113 |
| Hợi | Phúc Đức | Tham Lang (H), Liêm Trinh (H) | Hóa Kỵ (Tham Lang) | Đà La, Thiên Mã | Tuần | 103 |

\* **Brightness is `SCHOOL_SPECIFIC` and unapproved:**
- The runtime table equals Tân Biên (T1) for the 14 main stars (audit A-01). No brightness profile is approved (Q-BR-01).
- The engine also prints brightness for the four Hóa stars (Quyền H, Lộc B, Khoa V, Kỵ H). Those values are `UNSOURCED` (audit A-02) and are **not** used anywhere in this matrix.

## 3. Expected-result vocabulary (maps one-to-one to contract §7)

Every expected value below is a **contract result per unit**. A unit is an existing entry id, or a proposed P2 unit `P2:<star>:<palace>:<n>`. Coverage and publication are separate columns.

| Column | Values | Meaning |
| --- | --- | --- |
| **Result** | `APPLIES`, `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY`, `EXCLUDED`, `UNRESOLVED`, `CONTESTED`, `NOT_EVALUABLE` | Contract §7, evaluated on this chart. For a not-yet-encoded clause it is the result the unit **must** give once encoded (the post-P2 expectation). |
| **Decisive conventions** | Rule or dispute ids | Conventions whose **recorded alternative reading would change the result** (contract §7.2). Non-decisive conventions are listed in Notes. |
| **Coverage today** | `ENCODED` (in the profile or claims) / `SPEC_ONLY` (in SPECS, not encodable) / `RESEARCH_ONLY` (a record or locator, no spec) | What exists now |
| **Publication** | Every placement unit below is **WITHHELD** | The only released item is the general (identity) record of Tử Vi |

**About the source text.** The Chinese is the cited J2 line (`docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`; the W2 iztro transcription, a single witness family). The gloss is the research packet's own summary. Neither is a new interpretation.

## 4. The 14 main stars as placed: unit-level expectations

> **P2 re-specification (2026-10-25):** [STAR_SPECS](../knowledge/research/v3-p2-ref001-star-specs/STAR_SPECS.md) (packet [v3-p2-ref001-star-specs](../knowledge/research/v3-p2-ref001-star-specs/README.md)) re-specifies this section unit by unit. It covers 119 units for the 14 stars, the supporting-star clauses, the section-wide units and the gaps. Results are checked on the engine (`ref001-verification.json`), including 78 witnesses (72 synthetic star moves and 6 engine-cast charts), and where this section differs, that file governs. Corrections it makes to rows here: the J2:797 tail is pair level (DOES_NOT_APPLY, decisive EX-1); J2:607's branch keys cannot be met (research blocker RB-607).
>
> **Update 2026-10-25: P1 domain rulings** ([v3-domain-rulings-p1](../knowledge/research/v3-domain-rulings-p1/README.md)). The rows below are as merged in #200. The complete per-unit list of changed results and decisive conventions, each labelled as engine-verified or hand-derived, is the consequences table in [P2_RULINGS](../knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md). The P2 star specifications re-specify §4 in full. In short:
> - **R-P2-1 is escalated** (convention SCOPE-1, owner decision D-8a; readings REPLACE, DIRECTIONAL, ADD).
>   - Encoded co-hosted openings keep their result and list SCOPE-1 as decisive: 4.1 -01 and 4.6 base DOES_NOT_APPLY; 4.7 claim APPLIES_UNDER_CONVENTION.
>   - New opening units whose result differs by reading are UNRESOLVED: 4.2 unit 1, 4.8 unit 1, 4.9 unit 1, 4.13 unit 1.
>   - 4.14 unit 1 stays DOES_NOT_APPLY on its source-stated 獨守.
> - **R-P2-2 (UNRESOLVED, escalated):** 4.1 -05 and -06 are **CONTESTED**, as a live peer, fail-closed. Both are shown with CSI-D-027.
> - **R-P2-3:** a preamble adds no hidden condition.
>   - 4.10 L667 太陽頭風 **APPLIES**, as a traditional symbolic image (Rule G). Its 陷宮 clause is UNRESOLVED (D-1).
>   - 4.11 and 4.12 unit 1 stay UNRESOLVED on brightness only.
>   - The section clauses (L601, L603, L604, L818) are their own units. L602 is D-5 evidence.
> - **R-P2-4 (compatible, not qualifies):** 4.8 unit 2 and 4.9 unit 2 are shown together, and neither is CONTESTED.
>   - 4.8 unit 2 APPLIES.
>   - 4.9 unit 2 is **APPLIES_UNDER_CONVENTION** (B3-ADJ-v1-016, through its tail exclusion; Hỏa Tinh is in the opposite palace).
> - **New rows with a decisive convention:**
>   - L577 tail (`CSI-v1-tu_vi-phu_the-09`), L691 tail, L700 tail and L828 tail (now with 不然過房棄祖): DOES_NOT_APPLY, decisive B3-ADJ-v1-016;
>   - L797 tail: APPLIES_UNDER_CONVENTION (EX-1 entry-level, R-P1-1-ATT-04; decisive), because Đà La is in Phúc Đức.
> - **4.5:**
>   - unit 1 is split into the 入廟 clause (EXCLUDED by the L751 tail, decisive R-P1-1-ATT-01) and the 陷地成敗 clause (UNRESOLVED, D-1);
>   - unit 2's decisive convention is ATT-01. DSP-12 and B3-ADJ-v1-016 change nothing, because Kình Dương is in the host.
> - **4.3:** -12 is decisive on **DSP-59 only**: DSP-11 is not decisive and DSP-12 is inadmissible. -14's DSP-12 is not testable (its liked-star node is a placeholder).
> - **Citation corrections:** CSI-D-066 (Liêm–Phủ) and CSI-D-061 (Dương–Cự) concern other pairs than this chart's. CSI-D-032 concerns a Thiên Cơ pair clause, not the solo reading.
> - **Verification:** [ref001-decisiveness.json](../knowledge/research/v3-domain-rulings-p1/ref001-decisiveness.json) evaluates all 242 SPECS candidates with the resolver's per-entry path, with 0 mismatches against the resolver.

### 4.1 Tử Vi @ Phu Thê (Mùi), co-host Phá Quân

| Unit | Locator and source text | Valence | Result | Decisive conventions | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `CSI-v1-tu_vi-phu_the-01` | J2:577 紫微晚聘諧老性剛: late betrothal, grow old together, strong-willed spouse | FAVOURABLE | **DOES_NOT_APPLY** | **SCOPE-1** (P1: R-P2-1 escalated, D-8a; under ADD it would APPLY) | ENCODED | Encoded as the host-only reading (`HOST_EXACT`, Tí/Ngọ). Tử Vi is not alone here. |
| `CSI-v1-tu_vi-phu_the-05` | J2:577 破軍同刑克 (+ J2:592–598): with Phá Quân, harm | UNFAVOURABLE | **CONTESTED** (P1: R-P2-2 UNRESOLVED, a live peer) | — (SI-1 implied branch non-decisive: Tử–Phá occurs only at Sửu/Mùi) | ENCODED | The `POLICY_RESTRICTED` (KIN) label is historical (audit A-22). Served under Rule G as a traditional image. |
| `CSI-v1-tu_vi-phu_the-06` | J2:591 紫微同宜年長之妻: (Phá Quân entry) with Tử Vi, an older wife is suitable | MIXED | **CONTESTED** (P1: R-P2-2 UNRESOLVED, a live peer) | — (RD-10 male gate non-decisive on a male chart) | ENCODED | **CSI-D-027:** harm in the Tử Vi entry vs an older wife (no harm stated) in the Phá Quân entry. **R-P2-2:** does -06 `qualify` or `contradict` -05? Until it is ruled, both are shown with the dispute. |

### 4.2 Phá Quân @ Phu Thê (Mùi), Hóa Lộc, co-host Tử Vi

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:pha_quan:phu_the:1` | J2:591 破軍男女俱克別聚主生離: for either sex, harm and separation | UNFAVOURABLE | **UNRESOLVED** until R-P2-1. DOES_NOT_APPLY under the replace reading used for -01; APPLIES under the add reading. | R-P2-1 | RESEARCH_ONLY | The co-host clause (紫微同…) is unit -06 above |
| `P2:pha_quan:phu_the:hoa_loc` | — | — | **UNRESOLVED** | — | none | No Hóa-interpretation research (audit A-50) |

### 4.3 Thiên Phủ @ Mệnh (Dậu)

**Brightness at Dậu is itself disputed:**
- J2:239 卯宮入廟，**酉宮旺地** grades it vượng;
- T1 and the engine give B (Bình).

Under BRIGHTNESS_PROVENANCE's rule, B is never a hard conflict, so fixture F-05 must target "grades differ on the decisive leaf" (§10).

| Unit | Locator and source text | Valence | Result | Decisive conventions | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `CSI-v1-thien_phu-menh-12` | J2:244/246 (男命): Hỏa, Linh, Kình, Đà meeting in the three directions (三方會), so crafty and deceitful (奸詐), toils much (多勞碌) | UNFAVOURABLE | **APPLIES_UNDER_CONVENTION** | ML-1 quorum (**DSP-59**, incl. the Lead ruling 2 intersection quorum; under its "all members" alternative: DOES_NOT_APPLY). *P1 correction:* DSP-11 is not decisive (engine) | ENCODED | Met by Hỏa Tinh (Mệnh) plus Kình Dương (Sửu, tam hợp). Linh is at Thìn and Đà at Hợi, outside the zone. Non-decisive here: DSP-12 (its alternative concerns other lists), DSP-58 (a male chart), DSP-01 (a Quý year, not Nhâm). |
| `CSI-v2-thien_phu-menh-01` | J2:237 羊陀火鈴…會合好詐: Kình, Đà, Hỏa, Linh meeting and combining, fond of deceit | UNFAVOURABLE | **APPLIES_UNDER_CONVENTION** | DSP-59; **ML-1b zone (DSP-64 / OQ-ML1)**: narrowed to the host palace only Hỏa counts, giving UNRESOLVED | ENCODED | Sex-neutral; split from -12 (`EDITORIAL_SPLIT`) |
| `CSI-v1-thien_phu-menh-14` | J2:237 喜紫微昌曲左右祿存魁鉞權祿，居廟旺必中高第: likes these stars; in a temple or strong seat, high honours | FAVOURABLE | **UNRESOLVED** | Brightness (**D-1 / Q-BR-01**: 旺 by J2:239 vs B by T1). *P1 correction:* DSP-12 is not testable: the liked-star node is an unresolved placeholder | SPEC_ONLY (OPERAND_BLOCKED) | Liked stars present: Hữu Bật (Mệnh), Tả Phù and Thiên Việt (Tị, tam hợp), Thiên Khôi (Mão, xung chiếu). **It must be listed with -12 and v2-01, never dropped.** |
| `CSI-v1-thien_phu-menh-15` | J2:245 天府之星守命宮，加之權祿喜相逢，魁昌左右來相會: with Quyền and Lộc and the supports meeting | FAVOURABLE | **DOES_NOT_APPLY** | — | SPEC_ONLY (EVIDENCE_INSUFFICIENT) | Under the DSP-65 ruling (a Hóa Quyền carrier and a 祿 star together in tam phương tứ chính), Hóa Quyền is at Tí and neither Lộc Tồn (Tí) nor Hóa Lộc (Mùi) is in Mệnh's zone (Dậu, Sửu, Tị, Mão). The condition fails under every recorded reading of 祿. |
| `CSI-v1-thien_phu-menh-05` | J2:239 卯宮入廟，酉宮旺地，乙丙辛生人財官格: at Mão/Dậu, people born Ất, Bính, Tân have the wealth-and-office pattern | FAVOURABLE | **DOES_NOT_APPLY** (stem Quý) | — | ENCODED | — |
| `CSI-v1-thien_phu-menh-02` | J2:237 (Tị/Dậu/Sửu; stems Ất, Bính, Mậu, Tân) | FAVOURABLE | **DOES_NOT_APPLY** (stem) | — | ENCODED | — |
| `CSI-v1-thien_phu-menh-03` | J2:237 (Hợi/Mão/Mùi/Thìn/Dậu; stems Giáp, Canh) | UNFAVOURABLE | **DOES_NOT_APPLY** (stem) | — | ENCODED | SOURCE_DISPUTED entry; dispute disclosed, not live |
| `CSI-v1-thien_phu-menh-13` | J2:244/246 (男命): Không or Kiếp in Mệnh | UNFAVOURABLE | **DOES_NOT_APPLY** | — | ENCODED | Không and Kiếp are at Tị |
| The other 11 encoded Thiên Phủ/Mệnh candidates (incl. `interp-tu-phu-dong-cung-giap-menh`) | — | — | **DOES_NOT_APPLY** | — | ENCODED | Branch, co-host or sex conditions fail (resolver: 15 NO_MATCH = these 11 plus -05, -02, -03, -13) |

### 4.4 Cự Môn @ Điền Trạch (Tí), Hóa Quyền, Lộc Tồn, Triệt

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:cu_mon:dien_trach:1` | J2:776: bright, buys property suddenly; fallen, no share (CSI-D-061) | MIXED (by grade) | **UNRESOLVED** | D-1 brightness | RESEARCH_ONLY | Triệt: the marker predicate is refused (A-17). Hóa Quyền effect: UNRESOLVED (A-50). |

### 4.5 Thiên Tướng @ Quan Lộc (Sửu), Kình Dương, Triệt

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thien_tuong:quan_loc:1` | J2:750 天相入廟文武皆宜食祿千鐘，陷地成敗: in temple, civil and military office both suit; fallen, ups and downs | MIXED (by grade) | **UNRESOLVED** | D-1 brightness | RESEARCH_ONLY | — |
| `P2:thien_tuong:quan_loc:2` | J2:751 加羊陀火鈴空劫有貶謫: with Kình, Đà, Hỏa, Linh, Không, Kiếp, demotion | UNFAVOURABLE | **APPLIES_UNDER_CONVENTION** | EX-1 attachment (R-P1-1-ATT-01: entry-level vs after 廉貞同). *Not decisive here:* B3-ADJ-v1-016 and DSP-12 (Kình Dương is in the host) | RESEARCH_ONLY | Kình Dương is in Quan Lộc. COVERAGE_MATRIX flags 空 as a possible Tuần/Triệt alias (open); Triệt is on this palace. **Must not be softened to "an effect".** |

### 4.6 Thiên Đồng @ Nô Bộc (Dần), co-host Thiên Lương

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `CSI-v2-thien_dong-no_boc-04` | J2:717: with Thiên Lương, servants help the master (助主) | FAVOURABLE | **APPLIES** | — (SI-1 implied branch non-decisive: Đồng–Lương occurs only at Dần/Thân) | ENCODED | — |
| `CSI-v2-thien_dong-no_boc-10` | J2:724 (Thiên Lương entry): with Thiên Đồng, servants who guard the house | FAVOURABLE | **APPLIES**, with dispute metadata | — | ENCODED | DSP-60 (CODING: removal of an exclusion cycle) is **disclosed but not live**: its counterparts -05 and -06 are DOES_NOT_APPLY. |
| `CSI-v2-thien_dong-no_boc-05` | J2:717 tail: with Kình, Đà, Hỏa or Linh, servants who turn against the master (背主) | UNFAVOURABLE | **DOES_NOT_APPLY** | — | ENCODED | Fixture F-07 flips it |
| `CSI-v2-thien_dong-no_boc-06` | J2:717 tail: with Không or Kiếp, resentful servants who run away (怨主會走) | UNFAVOURABLE | **DOES_NOT_APPLY** | — | ENCODED | F-07 |
| `P2:thien_dong:no_boc:base` | J2:717: capable and thriving (research gist) | FAVOURABLE | **DOES_NOT_APPLY** as encoded (-01) | **SCOPE-1** (P1; under ADD or DIRECTIONAL it would APPLY) | ENCODED (-01) | The encoded base entry -01 (`HOST_EXACT`) is NO_MATCH under the replace reading. (-09 is the Đồng–Cự Môn co-host entry, NO_MATCH because Cự Môn is absent.) |

### 4.7 Thiên Lương @ Nô Bộc (Dần)

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `interp-quanshu-no-boc-thien-luong-host` | J2:724: many servants who benefit the master | FAVOURABLE | **APPLIES_UNDER_CONVENTION** | **SCOPE-1** (P1: DIRECTIONAL by B3-ADJ-v1-003; under REPLACE it would not apply) | ENCODED (claim) | Claim-to-unit migration (contract §14) |

### 4.8 Vũ Khúc @ Thiên Di (Mão), co-host Thất Sát, Thiên Khôi

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:vu_khuc:thien_di:1` | J2:691 武曲鬧忙中進少不宜靜守: small gains amid bustle; does not suit staying still | MIXED | **UNRESOLVED** until R-P2-1 | R-P2-1 | RESEARCH_ONLY | — |
| `P2:vu_khuc:thien_di:2` | J2:691 七殺破軍同身心不得靜守: with Thất Sát or Phá Quân, body and mind cannot rest | UNFAVOURABLE | **APPLIES** (P1: R-P2-4 compatible, shown together) | — (DSP-12 non-decisive: the conjunctive reading of 七殺破軍 is structurally impossible, because Vũ Khúc never shares a palace with both) | RESEARCH_ONLY | **CSI-D-042** with the unit below; both are shown. A P2 sub-clause of Vũ Khúc's own entry, not a P3 interaction. |

### 4.9 Thất Sát @ Thiên Di (Mão), co-host Vũ Khúc

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:that_sat:thien_di:1` | J2:700 七殺在外日多，在家日少: many days abroad, few at home | NEUTRAL | **UNRESOLVED** until R-P2-1 | R-P2-1 | RESEARCH_ONLY | — |
| `P2:that_sat:thien_di:2` | J2:700 武曲同動中則吉: with Vũ Khúc, auspicious in movement | FAVOURABLE | **APPLIES_UNDER_CONVENTION** (P1: R-P2-4 compatible, shown together) | **B3-ADJ-v1-016**, through the entry tail exclusion (Hỏa Tinh in the opposite palace) | RESEARCH_ONLY | CSI-D-042 (vs 4.8 unit 2). J3:377/419 are SAME_FAMILY, not corroboration. |

### 4.10 Thái Dương @ Tật Ách (Thìn), Văn Xương, Linh Tinh

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thai_duong:tat_ach:1` | J2:667: head-wind ailment (section-preamble condition) | UNFAVOURABLE | **APPLIES** (P1: R-P2-3, a preamble adds no condition) | — | RESEARCH_ONLY | Previously policy-blocked (revoked by OD-INTERP-01). HEALTH: `TRADITIONAL_SYMBOLIC`, never clinical (contract §12). |

### 4.11 Thiên Cơ @ Tử Tức (Ngọ)

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thien_co:tu_tuc:1` | J2:607: when bright, two children (CSI-D-032) | FAVOURABLE | **UNRESOLVED** | D-1 brightness; R-P2-3 preamble | RESEARCH_ONLY | CHILDREN, under Rule G: never a fertility prediction |

### 4.12 Thái Âm @ Phụ Mẫu (Tuất), Hóa Khoa, Văn Khúc, Tuần

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thai_am:phu_mau:1` | J2:828 太陰入廟無克: in a temple (入廟) seat, no harm | FAVOURABLE | **UNRESOLVED** | D-1 brightness (the grade named is 入廟) | RESEARCH_ONLY | — |
| `P2:thai_am:phu_mau:2` | J2:828 加羊陀火鈴克母，不然過房棄祖: with Kình, Đà, Hỏa, Linh, harm to the mother; otherwise, adopted out and leaving the ancestral home | UNFAVOURABLE | **DOES_NOT_APPLY** | B3-ADJ-v1-016 (host presence for a bare 加 tail). Under a tam phương tứ chính reading, Linh Tinh at Thìn (xung chiếu) would satisfy it. | RESEARCH_ONLY | None of the four is in Phụ Mẫu (Tuất) itself. A decisive convention on a negative result is still listed (contract §7). |
| — | Tuần; the Hóa Khoa effect | — | **UNRESOLVED** | — | none | A-17, A-50 |

### 4.13 Tham Lang @ Phúc Đức (Hợi), Hóa Kỵ, co-host Liêm Trinh, Đà La, Thiên Mã, Tuần

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:tham_lang:phuc_duc:1` | J2:800 貪狼勞心不安: mental toil, unsettled | UNFAVOURABLE | **UNRESOLVED** until R-P2-1 | R-P2-1 | RESEARCH_ONLY | — |
| `P2:tham_lang:phuc_duc:2` | J2:800 廉貞同福薄: with Liêm Trinh, thin fortune | UNFAVOURABLE | **APPLIES** | — | RESEARCH_ONLY | **A source-stated co-host clause that applies on this chart.** It must appear in the Phúc Đức dossier, cross-referenced from §4.14. |
| — | Hóa Kỵ effect; Tuần | — | **UNRESOLVED** | — | none | A-50, A-17 |

### 4.14 Liêm Trinh @ Phúc Đức (Hợi), co-host Tham Lang

| Unit | Locator and source text | Valence | Result | Decisive | Coverage | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:liem_trinh:phuc_duc:1` | J2:797 廉貞獨守忙中生福: alone in the palace, finds blessing amid busyness (CSI-D-066) | FAVOURABLE | **DOES_NOT_APPLY** | — | RESEARCH_ONLY | 獨守 ("alone") fails: Tham Lang shares the palace. The co-host reading that applies is 4.13 unit 2 (Tham Lang's entry). J2:797 has no 貪狼同 clause. The built-in counterexample for `solo_host` (F-06). |

### 4.15 Research rulings these rows depend on (Claude, P2)

| Id | Question | Rows affected |
| --- | --- | --- |
| **R-P2-1** | **Base vs co-host clause.** When an entry gives a base reading and then `X同…` variants, does a matching variant **replace** the base (the reading used for Tử Vi -01) or **add** to it? *P1: escalated as convention SCOPE-1 (REPLACE / DIRECTIONAL / ADD), owner decision D-8a.* | 4.1, 4.2, 4.6, 4.8, 4.9, 4.13 |
| **R-P2-2** | The relation of CSI-v1-tu_vi-phu_the-06 to -05 (CSI-D-027): `qualifies` or `contradicts` | 4.1 |
| **R-P2-3** | The encoding of section-preamble conditions (Tật Ách, Tử Tức, Phụ Mẫu sections) | 4.10, 4.11, 4.12 |
| **R-P2-4** | The relation of the Vũ Khúc and Thất Sát co-host clauses (CSI-D-042: 身心不得靜守 vs 動中則吉): `qualifies` or `contradicts` | 4.8, 4.9 |

## 5. Supporting stars relevant to the selected readings

The supporting library has 12 records, 0 released. Supporting **placement** units do not exist (`supporting-stars-v1` excludes placement scopes). Here they matter as **operands**.

| Star | Palace | Role on this chart |
| --- | --- | --- |
| Hỏa Tinh | Mệnh (Dậu) | Decisive operand of 4.3 -12 and v2-01 (ML-1) |
| Kình Dương | Quan Lộc (Sửu) | Decisive operand of 4.3 -12 and v2-01 (tam hợp); host operand of 4.5 unit 2 (貶謫) |
| Đà La | Phúc Đức (Hợi) | Outside Mệnh's zone. Co-host in Phúc Đức (no Đà-specific clause cited in 4.13/4.14). |
| Linh Tinh | Tật Ách (Thìn) | Outside Mệnh's zone, so not an operand of 4.3 here |
| Hữu Bật | Mệnh | A liked star of 4.3 -14 (UNRESOLVED) and a support of -15 (DOES_NOT_APPLY). The Tả Phụ/Hữu Bật conditions of the Tử Vi texts concern Tử Vi in Mệnh/Thân, so they do not apply. |
| Tả Phù, Thiên Việt | Tài Bạch (Tị, tam hợp of Mệnh) | Liked stars of 4.3 -14 |
| Thiên Khôi | Thiên Di (Mão, xung chiếu of Mệnh) | Liked star of 4.3 -14 (zone per DSP-12/64); operand of the formation Thiên Ất Củng Mệnh (§7) |
| Địa Không, Địa Kiếp | Tài Bạch (Tị, VCD) | Operands of 4.3 -13 and 4.6 -06, both DOES_NOT_APPLY (not in the host palace) |
| Lộc Tồn | Điền Trạch (Tí) | Not in Mệnh's zone. That is why 4.3 -15 does not apply. |
| Văn Xương, Văn Khúc | Tật Ách, Phụ Mẫu | Văn Khúc is also Chủ Mệnh. Their engine brightness rows are UNSOURCED (A-02). |
| Thiên Mã | Phúc Đức | Co-host; no clause cited |

## 6. The twelve palaces (P4 acceptance plan)

No source-stated synthesis method is chosen (audit A-42), so each dossier has `method: NONE` and no overall cát/hung verdict. Each dossier lists units by result, using contract §8.1 section kinds (including `not_applicable`) with conventions and disputes:

| Palace | APPLIES / APPLIES_UNDER_CONVENTION | CONTESTED / disputes shown | UNRESOLVED | DOES_NOT_APPLY (listed in `not_applicable`) |
| --- | --- | --- | --- | --- |
| Mệnh (Dậu, Thân cư) | 4.3 -12, v2-01 (under convention) | DSP-59, DSP-64, DSP-11, DSP-12 shown as conventions | 4.3 -14 (brightness); Thân cư Mệnh (no unit) | 4.3 -15, -05, -02, -03, -13 and the other 11 |
| Huynh Đệ (Thân, VCD) | — | — | VCD borrowing (A-43, D-5) | — |
| Phu Thê (Mùi) | 4.1 -05, -06 | CSI-D-027 (R-P2-2) | 4.2 unit 1 (R-P2-1); Hóa Lộc | 4.1 -01 |
| Tử Tức (Ngọ) | — | — | 4.11 | — |
| Tài Bạch (Tị, VCD) | — | — | VCD borrowing; Không–Kiếp in VCD | Every encoded Tài Bạch candidate |
| Tật Ách (Thìn) | 4.10 if R-P2-3 holds | — | 4.10 otherwise | — |
| Thiên Di (Mão) | 4.8 unit 2, 4.9 unit 2 (unless R-P2-4 makes them CONTESTED) | CSI-D-042 (R-P2-4) | 4.8 unit 1, 4.9 unit 1 (R-P2-1) | — |
| Nô Bộc (Dần) | 4.6 -04, -10; 4.7 | DSP-60 (disclosed, not live) | 4.6 base (R-P2-1) | 4.6 -05, -06 |
| Quan Lộc (Sửu) | 4.5 unit 2 (under convention) | Phủ Tướng Triều Viên definition conflict (§7) | 4.5 unit 1 (brightness); Triệt / 空 alias | — |
| Điền Trạch (Tí) | — | — | 4.4; Triệt; Hóa Quyền | — |
| Phúc Đức (Hợi) | 4.13 unit 2 | — | 4.13 unit 1 (R-P2-1); Hóa Kỵ; Tuần | 4.14 |
| Phụ Mẫu (Tuất) | — | — | 4.12 unit 1; Tuần; Hóa Khoa | 4.12 unit 2 |

## 7. Formations (structural matches on this chart)

| Formation | Runtime | Research state | Expected |
| --- | --- | --- | --- |
| Phủ Tướng Triều Viên (combo_54) | Structural match | `AI_ACCEPTED`, `formulaComparison: CONFLICT`, `runtimeGap: rule_conflicts_with_span` (T1 §19.2.5 + §19.5) | **UNRESOLVED (definition dispute, D-2).** Never APPLIES and excluded from synthesis until reconciled (contract §14). CONTESTED is reserved for a live `contradicts` peer. |
| Thiên Ất Củng Mệnh (combo_35) | Structural match (Khôi or Việt sits in, or illuminates, Mệnh) | `PASSAGE_NOT_LOCATED`, `SOURCE_INACCESSIBLE` | **UNRESOLVED (missing evidence).** No interpretation. |

## 8. Whole chart (P5 acceptance plan)

| Item | Chart fact | Interpretation |
| --- | --- | --- |
| Thân cư Mệnh (Mệnh = Thân at Dậu) | CALCULATED | **UNRESOLVED (no unit).** Research needed. |
| Mệnh khắc Cục (Kiếm Phong Kim vs Mộc tam cục) | CALCULATED | **UNRESOLVED (no unit).** No locator in the current packets. |
| Âm Nam, Âm Dương thuận lý | CALCULATED | **UNRESOLVED (no unit)** |
| Chủ Mệnh Văn Khúc / Chủ Thân Thiên Đồng | `SCHOOL_SPECIFIC` (A-32; both rules agree here) | No unit; discriminated by F-03 |
| Overall pattern | — | **No verdict:** `method: NONE` (A-42, D-4) |

## 9. Time and fortune (P7)

- **Calculation.** The Đại hạn labels run backwards from Mệnh (3, 13, 23, …). Modern Đại hạn/Tiểu hạn are opt-in and calculation-only.
- **Interpretation.** **UNRESOLVED for every period** (A-44).
- **Acceptance:**
  1. every period carries its calculation profile;
  2. no period text exists without a temporal unit;
  3. natal units are never re-labelled as period readings.

## 10. Additional and counterexample fixtures required

| Id | Purpose | Requirement |
| --- | --- | --- |
| F-01 | Independent placement audit | A second implementation or hand derivation of every placement in §2 (`CROSS_IMPLEMENTATION_ORACLE` / `RULE_DERIVED_ORACLE`). An independent AI re-derivation on 2026-10-25 agreed; that is review evidence, not F-01. |
| F-02 | Mệnh ≠ Thân | A chart with Thân outside Mệnh |
| F-03 | Chủ Mệnh discrimination | The year branch and the Mệnh branch give different Chủ Mệnh |
| F-04 | Tứ Hóa variants | Canh, Tân and Nhâm years (DSP-01, A-31) |
| F-05 | Brightness disagreement on a decisive leaf | Charts where the grades differ on the decisive leaf of a unit. Include Thiên Phủ at Dậu (J2:239 旺 vs T1 B), even though B is never a "hard" conflict. |
| F-06 | `solo_host` | Liêm Trinh alone in Phúc Đức (J2:797 applies) vs this chart (does not) |
| F-07 | Dispute flip | Thiên Đồng/Nô Bộc with Kình/Đà/Hỏa/Linh (-05 applies) and with Không/Kiếp (-06) |
| F-08 | Convention decisiveness (ML-1 and its zone) | (a) Exactly one of Hỏa/Linh/Kình/Đà in Mệnh's zone: UNRESOLVED (quorum open), not "not met". (b) One in Mệnh plus one in xung chiếu: v2-01 APPLIES_UNDER_CONVENTION (tam phương tứ chính) while -12 is UNRESOLVED (tam hợp only). (c) This chart (two in tam hợp). (d) The DSP-59 "all members" alternative evaluated on (c). |
| F-09 | VCD | Mệnh vô chính diệu, and Tài Bạch VCD with Không/Kiếp (this chart) |
| F-10 | Tuần/Triệt | Units whose source names 空亡, once a `marker` predicate is source-defined; the 空 alias question of 4.5 unit 2 |
| F-11 | Female chart | Sex-gated units (DSP-58, RD-10); this chart as the male counterpart |
| F-12 | Hỏa/Linh direction | A birth hour where forward and backward counting give different palaces. This chart (Ngọ, 6 steps) cannot discriminate. |
| F-13 | Base vs variant (R-P2-1) | Each star's base clause with and without a co-host variant |
