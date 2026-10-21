# Decision packet 14: claim #14 `interp-quanshu-phu-the-thien-tuong-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel, reader and LEAD only; **not for a c9 designer (IND-05)**. Register rows: [D-11, D-12, D-13 (= Q-BR-05), D-14](OWNER_DECISION_REGISTER.md) (related X-01 to X-05, X-07). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/夫妻宮/天相`; profile `quanshu-iztro-2f00e2ab`; claim at `interpretation-claims.json:664`. Original edition not authenticated; MIT notice vs footer unresolved (D-R6-11) |
| Span | `docs/knowledge/research/juan2-palace/foundational-family-packet/phu-the-thien-tuong-span.txt`, sha256 `37ecb598f32da2f117340fa258b14e6c262a6004079f7b42e38b80e52e0fca73`, 45 chars (W2 line 588) |
| Context | `phu-the-thien-tuong-context.txt` (span is line 13), sha256 `d889dcd19caabb150b5b371fbf20b3bc33d1aed2b7a9e36db4bf03e7b0060104` |
| Product wording | sha256 `5a1c85f939f4f0c75b44cbf3d6090fa6509a7397333a0c867260b63677e57f91`, 404 chars, Han run 4 (the kin-marriage phrase; X-07) |
| Decision / reviews | `juan2-family-phu-the-thien-tuong.json`, AI_ACCEPTED, two AI reviews both MATCH |
| Brightness witness | `BRIGHTNESS_SOURCE_MATRIX.json` W2 cells, sha256 prefix `1b9a6511…` |

## 2. What the claim says now

When Thiên Tướng is in the Phu Thê palace, the product states the entry's opening: a fair and virtuous wife, a husband who should be older, ending with the kin-marriage phrase 親上成親 (quoted with "historical, not endorsed" framing). Gate: `star_present(phu_the, Thiên Tướng)`. **Fires on 114 charts, 57 of them female-owner.** Co-host clauses: Tử Vi (growing old together; same direction; 14 hits), Vũ Khúc (少和, little harmony; **opposite**; 28 hits, 22 also meeting the tail), Liêm Trinh (入廟免刑, harm avoided if 入廟; 18 hits, all at Tí/Ngọ). Closing tail: the six adverse stars bring harm to the spouse (刑克); it is met on 52 charts at host scope. The reciprocal Tử Vi entry gives a younger-age reading for the Tử Vi pair; recorded, not adjudicated.

## 3. Questions to decide

1. **D-11 Tail.** Ignore, exclude or note? Scope: host (52), host plus Thiên Không (54), tam phương tứ chính (93).
2. **D-12 Vũ Khúc.** Does the opposite-direction 少和 clause override the opening (28 hits have Vũ Khúc)?
3. **D-13 / Q-BR-05 入廟 (reader question).** Reading **L**: 入廟 qualifies Liêm Trinh. In the claim's own edition (W2) Liêm Trinh is 平和 at Tí and Ngọ on 18/18, so the exemption is never met. Reading **T**: it qualifies the shared palace / Thiên Tướng, which W2 grades 廟 on 18/18, so the exemption always holds (redundant). **U**: undeterminable. W2 uses the same construction inconsistently (three rows can fire only under the palace reading, which are about 2 independent cases; one row only under the co-star reading; one undecidable; one neither); the evidence leans slightly to T, mainly the 免刑 parallel (the three T-only parallel rows are about 2 independent cases, not 3), and does not settle it. The runtime table (where Tướng and Liêm are both V at Tí/Ngọ) answers neither reading and must not be used.
4. **D-14 Owner sex.** Same question as #13; here the older-husband clause reads the same from either side, so the case for restriction is weaker.
5. **X-07** (independent): keep the kin-marriage phrase in the wording?

## 4. Options, predicate change and cohort delta

| Option | Predicate change (target `phu_the`) | Fires | Removed M/F |
| --- | --- | --- | --- |
| 14A (current) | none | 114 → 114 | 0/0 |
| 14B-host | `and(star_present(Thiên Tướng), star_absent(X) for X in six)` | 114 → 62 | 25/27 |
| 14B-hostTK / -tptc | plus Thiên Không / `not(tam_phuong_tu_chinh([X]))` | 114 → 60 / 21 | 26/28 ; 48/45 |
| 14C-host / -hostTK / -tptc | opening unchanged, plus a spouse-harm note | 114 → 114 (note on 52 / 54 / 93) | 0/0 |
| 14V | `and(star_present(Tướng), star_absent(Vũ Khúc))` | 114 → 86 | 14/14 |
| 14L (reading L) | `and(star_present(Tướng), star_absent(Liêm Trinh))` | 114 → 96 | 9/9 |
| 14T (reading T) | none (exemption holds on 18/18) | 114 → 114 | 0/0 |
| 14G-male | new owner-sex gate; **not expressible today** | 114 → 57 | 0/57 |
| 14G-neutral / -keep | predicate unchanged | 114 → 114 | 0/0 |
| **14P-T** | `and(star_present(Tướng), star_absent(Vũ Khúc), star_absent(X) for X in six)` | 114 → **56** | 28/30 |
| 14P-L | 14P-T plus `star_absent(Liêm Trinh)` | 114 → 41 | 36/37 |
| 14P-T + male | 14P-T plus male gate | 114 → 29 | 28/57 |
| 14G-male + B-host | male gate plus 14B-host | 114 → 32 | 25/57 |

Harm-implied counts by reading (Q-BR-05): L 73/114; T 58/114. 14C is the highest-risk text in this set.

## 5. Checkable cases

Check: Phu Thê branch, stars in the palace, adverse stars in the palace, owner gender; for Liêm cases, W2 grades.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current 14A** | 1984-01-15 h18 g1: Dần, Vũ+Tướng, Địa Không in host. 1984-02-15 h0 g1: Tí, Tướng+Liêm (W2: Liêm 平和, Tướng 廟) | 1985-01-15 h18 g1: Dần, Phá, Địa Không (no Tướng). 1985-04-15 h18 g1: Tị, Vũ+Phá (no Tướng) |
| **Recommended 14P-T** | 1984-02-15 h0 g1: Tí, Tướng+Liêm. 1984-07-15 h12 g1: Hợi, Tướng | 1984-01-15 h18 g1: Vũ+Tướng, Địa Không in host (removed). 1984-02-15 h18 g1: Mão, Tướng, Kình Dương in host (removed) |

With the male gate added (14P-T + male), every female-owner twin of the positives (g-1) is also a negative.

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_14_phu-the-thien-tuong.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | AVAILABLE | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 4, PARTIAL 2, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel, reader and designer must do for this claim

- **Classical reader**: answer D-13 with locators (the W2 line 588 clause and the parallels listed in the [brightness adjudication §5](../../BRIGHTNESS_ADJUDICATION.md)); the owner records the answer.
- **c7 panel**, after the owner answers D-11, D-12, D-14: accept the c3 operands (Thiên Tướng in Phu Thê, Vũ Khúc and the six stars as exclusion operands, the owner-sex operand if adopted); decide `scopedOut` for the Tử Vi pair and the Liêm clause (or an operand if reading L); keep Liêm brightness profile-bound (W2 only, C-STRICT); record c10 bounding for the 入廟 reading and tail scope; treat #12 to #14 as one group. The medium-to-high safety rating (spouse harm, kin marriage, gendered roles) should be recorded explicitly.
- **c9 designer**, after operand acceptance, from the c2 locators only: Tướng in Phu Thê with each accepted co-host (Vũ, Liêm at Tí/Ngọ, Tử Vi), each adverse star in and out of the accepted zone, both owner sexes if gated; label the 入廟 cases as reader-dependent, never source-defined. Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**14P-T** (56/114), **provisional on Q-BR-05**. Under R-CO, exclude the opposite-valence Vũ Khúc clause; the adverse tail overrides the favourable Tử Vi and Liêm clauses, and on the 3 Liêm hits that meet the tail, the tail wins. Under R-ZONE, exclude the tail at host scope. The Liêm clause stays a same-direction modifier only if Q-BR-05 resolves to T. If a reader rules L, use **14P-L** (41/114). Apply the D-10 sex decision consistently (14P-T + male gives 29/114), with lower confidence than for #13. Confidence: medium for tail and Vũ Khúc direction; medium-low for sex scope.

## 9. Full evidence

[Adjudication §6](../adjudication/CLAIMS_09_12_13_14.md) · [JSON](../adjudication/claims_09_12_13_14.json) · [Brightness adjudication §5, §8](../../BRIGHTNESS_ADJUDICATION.md) · [Source Review package #14](../source-review-packages/CLAIM_14_phu-the-thien-tuong.md) · [Claim semantics #8-#14](../claim-semantics/CLAIMS_08_14.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md)
