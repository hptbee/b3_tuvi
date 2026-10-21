# Decision packet 01: claim #1 `interp-tu-phu-dong-cung-giap-menh`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register rows: [D-01, D-02, D-03, X-09](OWNER_DECISION_REGISTER.md). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` / `phu-giai/57`. Profile `tan-bien`. Retypeset, `originalEditionAuthenticated: false`; rights holder UNKNOWN, display blocked pending R-B2 |
| Span | `docs/knowledge/passages/tu-phu-dong-cung/span.txt`, sha256 `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b`, 293 chars (394 bytes) |
| Line 1 (verse) | sha256 `62999b1b889612f8754e805a43707859911f17727767f41537a13932236ea110`, 57 chars. Carries the no-Sát condition |
| Line 2 (commentary) | sha256 `f9984f6c7f8bd2a36497587658db0b3f6a85bf1a2d202ba780e56e683ad1e2f1`, 234 chars. Places the configuration in Mệnh at Dần/Thân. The approved sentence comes from it and omits the no-Sát condition |
| Product wording | sha256 `59501bc9c1bbffbc59ffdaa0c2658d9ceb96d71dde9262f4d63c7ad2734f034b`, 172 chars, Han run 0. Near-verbatim commentary; not reproduced |
| Reviews | Decision file records a `disagreement`; review A notes the verse/prose gap, review B does not |

## 2. What the claim says now

For a Giáp-year chart with Tử Vi and Thiên Phủ in Mệnh at Dần or Thân, the product states the commentary's sentence: a certainty marker, a lifelong blessing, wealth and rank, then an attribution disclaimer. The gate is the formula `tu_phu_dong_cung` plus year stem Giáp. There is no `conditionTree`. The verse's no-Sát condition is not evaluated (limitation `verse_vo_sat_not_in_approved_sentence`). Cohort: **fires on 2 charts** (outside-cohort scan, labelled, 120 charts).

## 3. Questions to decide

1. **D-01 Authority.** Does "this configuration" in the commentary point back to the verse (which carries no-Sát) or to the commentary's own placement sentence (which does not)?
2. **D-02 Membership and zone.** If the verse governs (the updated adjudication applies R-ZONE: host unless a convention is cited): is "Sát" the four (Kình, Đà, Hỏa, Linh) or the six (adding Địa Không, Địa Kiếp)? Host only, or tam phương tứ chính? (The reading "Sát = Thất Sát" was checked structurally and is not proposed: it always sits opposite a Tử-Phủ palace, 120/120.)
3. **D-03 Flanks.** Does a flanking Kình/Đà pair count? For Giáp at Dần it is always present (72/72 outside-scan Dần charts), so counting it removes the whole Dần half and fires the separate formation `kinh_da_giap_menh` on the same geometry.
4. **X-09** (separately): should the certainty and lifelong-wealth wording go back to owner review before any release?

## 4. Options, predicate change and cohort delta

Each option keeps the runtime gate and adds one conjunct (new claim version needed; #1 has no tree today).

| Option | Reading | Added conjunct | Cohort | Outside scan (120 →) |
| --- | --- | --- | --- | --- |
| I1-A (current) | commentary stands alone | none | 2 → 2 | 120 |
| I1-B4 / **B6** | no-Sát, host, four / six | `star_absent(menh, X)`, X in four / six | 2 → 2 | 105 / **85** |
| I1-C4 / C6 | no-Sát, tam phương tứ chính, four / six | `star_absent(menh, X, zone: tam_phuong_tu_chinh)` | 2 → 2 | 75 / 35 |
| I1-D4 / D6 | C plus flanks | C and `star_absent(menh, X, zone: flanks)` | 2 → 0 (lost: 1994-02-15 h0 g-1 and g1) | 18 / 2 |
| I1-X | structural check, "Sát" = Thất Sát | `star_absent(menh, Thất Sát, zone: tam_phuong_tu_chinh)` | 2 → 0 | 0 |

## 5. Checkable cases

Check on a cast chart: year stem, Mệnh branch, stars in the host, where the six adverse stars sit. **(out)** = from the outside-cohort scan.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current I1-A** | 1994-02-15 h0 g-1: Giáp, Mệnh Dần, Tử+Phủ; none of six in host, opposite or tam hợp; flanks Sửu (Đà, Hỏa) and Mão (Kình, Linh). **(out)** 1984-02-19 h12 g1: Giáp, Mệnh Thân, Tử+Phủ; Hỏa in host | 1986-11-15 h6 g-1: Bính stem, Mệnh Thân, Tử+Phủ. 1989-05-15 h6 g-1: Kỷ stem, Mệnh Dần, Tử+Phủ |
| **Recommended I1-B6** (host palace, six) | 1994-02-15 h0 g-1: fires (none of six in host; flanks hold Đà, Hỏa, Kình, Linh, not counted). **(out)** 1984-03-20 h14 g1: Giáp, Thân; host clean (Địa Không in tam hợp, Hỏa in flank Dậu) | **(out)** 1984-02-07 h0 g1: Giáp, Dần; Hỏa in host. **(out)** 1984-02-19 h12 g1: Giáp, Thân; Hỏa in host |
| **Alternative I1-C6** | 1994-02-15 h0 g-1 (as above). **(out)** 1984-12-10 h8 g1: Giáp, Thân; none of six in tam phương; Địa Không in flank Mùi only | **(out)** 1984-03-20 h14 g1: Giáp, Thân; host clean, Địa Không in tam hợp (negative under C6 only; host-only B6 keeps it). **(out)** 1984-02-19 h12 g1: Hỏa in host, Linh in tam hợp |

The chart 1984-02-19 h12 g1 is positive under I1-A and negative under I1-B6 and I1-C6 (Hỏa in the host), so it separates the current reading from both.

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_01_tu-phu-giap-menh.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PARTIAL | PARTIAL | PARTIAL | PARTIAL | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 0, PARTIAL 6, MISSING 1, HUMAN_DECISION_REQUIRED 3. Weakest of the seven: the decision record carries no digests (pins live in `interpretationBinding.js`), there is no wider context file, and the no-Sát operand is undefined.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-01 to D-03: accept, narrow or reject the c3 operands (Giáp stem, Tử+Phủ same palace, Mệnh Dần/Thân, and the owner's no-Sát operand with its star set and zone); fill `scopedOut` for `giap_age_only`, `grade_not_certified`, `breaking_not_implemented`; record c10 bounding for verse-versus-commentary authority; decide whether #1 is scoped alone. Needs the shared prerequisites (scope decision, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-COI).
- **c9 designer**, only after the panel accepts the operands and only from the c2 locators plus the package's designer-safe bullets: design own positive, negative and boundary cases over Tử+Phủ placement, stem, Mệnh palace and the defined Sát condition; label each boundary; owner-pending conventions (year-stem boundary TP-03, leap month TP-04, hour TP-05, HW3-C-10) must be named, never filed as source-defined. Must not receive section 5 (IND-05).

## 8. AI recommendation (not an owner decision)

**I1-B6**: verse governs; Sát = the six; zone = host palace (Mệnh), per R-ZONE, because no source, decision or review cites a convention for a "vô Sát" zone; flanks not counted by default, and the `kinh_da_giap_menh` relation decided explicitly. Cohort effect 2 → 2; outside scan 120 → 85 (the 35 charts with any of the six in Mệnh drop out). **Alternative I1-C6** (tam phương; outside 120 → 35) becomes the reading if the owner or a panel cites a convention for checking the meeting palaces; I1-D6 (plus flanks; 2 → 0, outside 2) is the other alternative. An earlier draft recommended I1-C6 on an uncited convention. Confidence in the source is low to medium (one digital witness; the two AI reviews diverge here). Six rather than four is a domain reading.

## 9. Full evidence

[Adjudication §2](../adjudication/CLAIMS_01_02_07.md) · [JSON](../adjudication/claims_01_02_07.json) · [Source Review package #1](../source-review-packages/CLAIM_01_tu-phu-giap-menh.md) · [Claim semantics #1-#7](../claim-semantics/CLAIMS_01_07.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md) · [TPL-C7](../../../knowledge/research/human-review-preparation-v1/human-review-protocol/templates/c7-panel-decision.md) · [TPL-C9](../../../knowledge/research/human-review-preparation-v1/human-review-protocol/templates/c9-case-design.md)
