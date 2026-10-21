# Decision packet 02: claim #2 `interp-quanshu-tai-bach-tu-vi-four-adverse-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register rows: [D-04, D-05](OWNER_DECISION_REGISTER.md) (related X-04). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/財帛宮/紫微`; profile `quanshu-iztro-2f00e2ab`; pin `2f00e2ab0c80…`, artifact `438d8a20…`. Single mirror, `bookVerified: false`; MIT notice vs all-rights-reserved footer unresolved (D-R6-11) |
| Span | `docs/knowledge/research/juan2-palace/tai-tuvi-span.txt`, sha256 `e1775da2696c9c9069a6f6229b7bb606bfebad004c9e41dc38bab1eb6928599c`, 63 chars (187 bytes) |
| Context | `I02-full-section.txt`, sha256 `d01cdb3c1b04aefd5a835d6829c416cab5ccdb46a257d55c4466dfb4288430f5`, 1194 chars |
| Governing lines | `I02:2` sha256 `5b50961aeced61850790ec65857f704baf5f576f31b4fed7428fd10c2e82f100`, 38 chars; `I02:3` sha256 `fec22143479c3860e3a5c40b7d23ecb761b1c590151d71f0c9fcca3616bce306`, 34 chars. Reciprocal entries: `I02:11`, `:13`, `:16`, `:19-20` (hashes in the adjudication JSON) |
| Product wording | sha256 `9547777c07d6557d074baf62d5669d78b53f03caaa92ed90604a538f39866067`, 307 chars, Han run 2 |

## 2. What the claim says now

When Tử Vi sits in Tài Bạch together with at least one of Kình, Đà, Hỏa, Linh in the same palace, the product reports that this Tử Vi entry uses the phrase 不旺, names the four stars, and declines to treat the abundance opening as a conclusion. Gate: `and(star_present(tai_bach, Tử Vi), or(star_present(tai_bach, four)))`. **Fires on 22 charts.** Limitations include `direct_host_sufficient_subset_only` and `khong_kiep_aliases_not_implemented`. The six-star run appears on 9 lines of the section; there is no Tham Lang branch.

## 3. Questions to decide

1. **D-04 Membership.** Does 空劫 mean Địa Không + Địa Kiếp, or 空 = Thiên Không (a separate year-placed star)? The projection contract forbids a Thiên Không → Địa Không merge without a record, so this is an identity decision, not an alias.
2. **D-05 Co-host scope.** Does the 不旺 note apply with every co-host, or only where the co-host has no clause of its own (Phá, Tướng, Phủ, Thất Sát have one; Tham Lang has none), or only to solo Tử Vi?
3. Inter-claim: #2 and #6 co-fire on 2 cohort charts (1988-08-15 h6 g-1, 1991-02-15 h18 g-1), classed COMPLEMENTARY. Options D and E remove that co-fire.

## 4. Options, predicate change and cohort delta

| Option | Reading | Tree on `tai_bach` | Fires | Delta |
| --- | --- | --- | --- | --- |
| I2-A (current) | four, every co-host | `and(TV, or(four))` | 22 → 22 | none |
| **I2-B** | 空劫 = Địa Không + Địa Kiếp | `and(TV, or(six))` | 22 → 28 | +6 gained (1984-03-15 h0 g±1; 1987-09-15 h18 g±1; 1987-10-15 h18 g±1) |
| I2-C | 空 = Thiên Không | `and(TV, or(four + Thiên Không + Địa Kiếp))` | 22 → 34 | +12 (B's 6 plus 1989-10-15 h0, 1992-07-15 h12, 1994-12-15 h18, each g±1) |
| I2-C2 | either Không | `or(six + Thiên Không)` | 22 → 34 | same as C |
| I2-D4 / D6 | not with a branched co-host | `and(TV, or(four or six), not(or(Phá, Tướng, Phủ, Sát)))` | 22 → 11 / 11 | -11 lost |
| I2-E4 / E6 | solo Tử Vi only | as D, plus `Tham` in the `not` | 22 → 5 / 5 | -17 lost |

D4 equals D6 and E4 equals E6, so combining B with D or E gains nothing. Low-plausibility bound only: I2-Z6 (zone broadened) 22 → 72.

## 5. Checkable cases

Check: Tài Bạch branch, stars in the Tài Bạch palace, which adverse stars are in that palace.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current I2-A** | 1985-08-15 h18 g1: Ất, Tài Bạch Ngọ, Tử Vi solo, Hỏa in host. 1984-06-15 h0 g-1: Giáp, Dần, Tử+Phủ, Hỏa in host | 1984-03-15 h0 g-1: Hợi, Tử+Sát; host has Không+Kiếp only. 1985-01-15 h18 g-1: Tý, solo; none of six in host (Kiếp in tam hợp) |
| **Recommended I2-B** | 1984-03-15 h0 g-1 (gained). 1987-09-15 h18 g-1: Thân, Tử+Phủ, Kiếp in host (gained) | 1985-01-15 h18 g-1 (as above). 1989-10-15 h0 g-1: Ngọ solo; Thiên Không in host, none of six; separates I2-B from I2-C |

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_02_tai-bach-tu-vi.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | PARTIAL (aliases unsettled) | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 3, PARTIAL 3, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-04 and D-05: accept or narrow the c3 operand set (star identities, including whether Thiên Không is in or out); record `scopedOut` for the co-host clauses and the Tả/Hữu and auspicious riders; decide whether #2 and #6 are one scope group (shared span family); record c10 bounding for the co-host precedence on Tử+Sát charts, which stays unresolved. Note that the extreme-poverty clause sits in the reciprocal Phá entry and must not surface.
- **c9 designer**, after operand acceptance, from the c2 locators only: cases over Tử Vi in Tài Bạch with each accepted adverse star in and out of the host, and each co-host partition the panel keeps in scope; label alias/identity cases (Thiên Không versus Địa Không) as the panel's decision, not source-defined. Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**I2-B**: 空劫 = Địa Không + Địa Kiếp, scope covers every co-host, kept explicitly under R-CO (an adverse modifier against favourable co-host clauses, applied by function) and host zone under R-ZONE. **Strongest alternative I2-D** (22 → 11): the entry's own co-host branches are favourable (Tướng, Phủ, Sát with auspicious stars) or mixed (Phá) and more specific than 不旺; on 11 hits (Phủ 2, Sát 4, Phá 2, Tướng 3) both apply, and the six Không/Kiếp gains of I2-B are all co-host charts, so D removes them too. **Caveat to confirm:** 不旺 comes before the co-host branches rather than trailing them. If the owner rules R-CO covers only clauses positioned as tails, I2-D becomes the reading. Why I2-B: the six-star run is the section's recurring adverse group (9 lines); the 天空 term on `I02:10` is in a different combination; reciprocal entries for Phủ, Tướng and Phá carry their own same-direction adverse clauses for the same six stars, so on a co-host chart with adverse stars both entries point the same way; the framework classes #2 × #6 COMPLEMENTARY. Cohort effect 22 → 28 (+6, all co-host charts). It needs a new claim version with six leaves and a wording revision that names six. Source confidence: medium for membership, low for co-host scope. Residual question: precedence on Tử+Sát charts where the auspicious rider and adverse stars are both present.

## 9. Full evidence

[Adjudication §3](../adjudication/CLAIMS_01_02_07.md) · [JSON](../adjudication/claims_01_02_07.json) · [Source Review package #2](../source-review-packages/CLAIM_02_tai-bach-tu-vi.md) · [Claim semantics #1-#7](../claim-semantics/CLAIMS_01_07.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md)
