# Decision packet 09: claim #9 `interp-quanshu-no-boc-thien-luong-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register row: [D-07](OWNER_DECISION_REGISTER.md) (related X-01, X-04). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/奴仆宮/天梁`; profile `quanshu-iztro-2f00e2ab`; claim at `interpretation-claims.json:420`. Original edition not authenticated; MIT notice vs footer unresolved (D-R6-11) |
| Span | `docs/knowledge/research/juan2-palace/foundational-single-star-packet/no-boc-thien-luong-span.txt`, sha256 `525f6d99ce9ea7241944b550fe9587f318eaad1e32c4d24bca43bc6380549989`, 23 chars |
| Context | `no-boc-thien-luong-context.txt` (span is line 13), sha256 `5c5f7a54b37ec1695bd08f0b6c8691760955c3c3c1bdc33cae4569838986acf2` |
| Product wording | sha256 `c3002bfb51953aece27e0871bf9df6bbe60fca73083685f892a503af6f4f130f`, 244 chars, Han run 0 |
| Decision / reviews | `juan2-foundational-no-boc-thien-luong.json`, AI_ACCEPTED, two AI reviews both MATCH |

## 2. What the claim says now

When Thiên Lương is in the Nô Bộc palace, the product states the entry's opening about many servants who help the master, with a note that co-host branches are not interpreted. Gate: `star_present(no_boc, Thiên Lương)`. **Fires on 92 charts.** The entry has no adverse tail. Its co-host clauses: Thiên Đồng (servants guard the house; same direction as the opening, 4/92) and Thiên Cơ (servants not of one heart; **opposite direction**, 18/92: Thìn 12, Tuất 6).

## 3. Question to decide

**D-07.** Does the Thiên Cơ co-host clause override the opening on its 18 charts? And does the same-direction Thiên Đồng clause also displace it? The source does not state precedence. The reciprocal Thiên Cơ entry (context line 3) is a separate statement, not adjudicated here.

## 4. Options, predicate change and cohort delta

| Option | Predicate (target `no_boc`) | Fires | Removed M/F |
| --- | --- | --- | --- |
| 9A (current) | `star_present(Thiên Lương)` | 92 → 92 | 0/0 |
| **9B** | `and(star_present(Lương), star_absent(Thiên Cơ))` | 92 → **74** | 9/9 |
| 9C | opening unchanged, plus a separate note claim `and(star_present(Lương), star_present(Thiên Cơ))` | 92 → 92 (note on 18) | 0/0 |
| 9D | `and(star_present(Lương), star_absent(Cơ), star_absent(Đồng))` | 92 → 70 | 11/11 |

9B and 9D fail closed. 9C adds a negative relationship note that needs its own harm review and a new attributed sentence.

## 5. Checkable cases

Check: Nô Bộc branch, stars in the Nô Bộc palace, adverse stars in it.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current 9A** | 1985-01-15 h18 g1: Dậu, Thái Dương+Lương. 1985-04-15 h18 g1: Tí, Lương | 1984-01-15 h18 g1: Dậu, no major star. 1984-02-15 h0 g1: Mùi, Cơ (no Lương) |
| **Recommended 9B** | 1985-01-15 h18 g1 (as above). 1985-04-15 h18 g1 (as above) | 1986-11-15 h0 g1: Thìn, Cơ+Lương, Đà La present. 1987-12-15 h0 g1: Thìn, Cơ+Lương, Thiên Không present |

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_09_no-boc-thien-luong.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | AVAILABLE | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 4, PARTIAL 2, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-07: accept the c3 operand (Thiên Lương in Nô Bộc) and decide whether Thiên Cơ is an exclusion operand or a `scopedOut` item, and the same for Thiên Đồng; decide whether #8 to #11 (same packet family) form one scope group; record c10 bounding for clause precedence. The sentence itself is unchanged under 9B and 9D; under 9B the co-host limitation would cover Thiên Đồng only.
- **c9 designer**, after operand acceptance, from the c2 locators only: Lương present or absent in Nô Bộc, Cơ co-host (Thìn/Tuất) versus Đồng co-host versus none, each labelled as source-defined or panel convention. Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**9B** (74/92): apply "specific over general" to the opposite-direction clause and keep the same-direction Đồng clause, the same treatment as #14's Vũ Khúc. It can be expressed today with `star_absent`. Conforms to R-CO (excludes the opposite-valence Cơ clause, keeps the same-direction Đồng clause); 9D goes beyond R-CO and is not recommended. Fallback: 9A with an owner-approved disclosure, if the owner rules the claim a textual attribution only. Confidence: medium that the Cơ clause points the opposite way; low on any precedence reading (an owner call). Both AI reviews kept the Cơ clause as a qualification that does not erase the opening.

## 9. Full evidence

[Adjudication §3](../adjudication/CLAIMS_09_12_13_14.md) · [JSON](../adjudication/claims_09_12_13_14.json) · [Source Review package #9](../source-review-packages/CLAIM_09_no-boc-thien-luong.md) · [Claim semantics #8-#14](../claim-semantics/CLAIMS_08_14.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md)
