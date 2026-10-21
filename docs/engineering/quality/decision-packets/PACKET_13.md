# Decision packet 13: claim #13 `interp-quanshu-phu-the-thien-luong-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register rows: [D-09, D-10](OWNER_DECISION_REGISTER.md) (related X-01, X-02, X-03, X-05, X-06). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/夫妻宮/天梁`; profile `quanshu-iztro-2f00e2ab`; claim at `interpretation-claims.json:613`. Original edition not authenticated; MIT notice vs footer unresolved (D-R6-11) |
| Span | `docs/knowledge/research/juan2-palace/foundational-family-packet/phu-the-thien-luong-span.txt`, sha256 `c241087fa39c77a40db731dec371f0e141a00c79c80652ce877fd560baa41aed`, 32 chars |
| Context | `phu-the-thien-luong-context.txt` (span is line 14), sha256 `edc5f04d128d12cadd447f093e983621b177c61bdf80a7b048bf42fdcfa3ce38` |
| Product wording | sha256 `bb6f290924b0bcb1483d8400377f7011c9b1c8a8342a9c65c4348dae8a6ff41d`, 387 chars, **longest Han run 5** (above the 4-character convention; X-06) |
| Decision / reviews | `juan2-family-phu-the-thien-luong.json`, AI_ACCEPTED, two AI reviews both MATCH |

## 2. What the claim says now

When Thiên Lương is in the Phu Thê palace, the product states the entry's opening: the wife should be senior and of fine appearance (the co-host clauses and the tail are not evaluated by the engine). Gate: `star_present(phu_the, Thiên Lương)`. **Fires on 96 charts, 48 of them female-owner charts.** Co-host clauses for Đồng (harmony) and Cơ (a fair, virtuous wife) point the same way. The closing tail says the six adverse stars bring discord (不和順), opposite to the opening. The transcription has 朵 where 多 is the likely reading; it is retained, not emended.

## 3. Questions to decide

1. **D-09 Tail.** Ignore, exclude or note? Scope: host (40 of 96 meet the tail), host plus Thiên Không (46), tam phương tứ chính (85).
2. **D-10 Owner sex.** The entry speaks of "the wife" from the husband's side; entries covering both sexes in this section say 男女 explicitly (context lines 10, 11, 16) and this one does not. On 22 of the 48 female-owner hits the tail is met. Restrict to male owners, keep, or reframe neutrally? (Input model: sex 1 and -1 only; other identities are outside it and not decided here.)
3. **X-06** (independent of the above): the approved wording's 5-character Han run.
4. The reading of 大 as seniority rests on AI review B and the reciprocal Thiên Cơ phrase; no human reader has confirmed it.

## 4. Options, predicate change and cohort delta

| Option | Predicate change (target `phu_the`) | Fires | Removed M/F |
| --- | --- | --- | --- |
| 13A (current) | none | 96 → 96 | 0/0 |
| **13B-host** | `and(star_present(Thiên Lương), star_absent(X) for X in six)` | 96 → **56** | 18/22 |
| 13B-hostTK | plus `star_absent(Thiên Không)` | 96 → 50 | 21/25 |
| 13B-tptc | `not(tam_phuong_tu_chinh([X]))` for X in six | 96 → 11 | 41/44 |
| 13C-host / -hostTK / -tptc | opening unchanged, plus a discord note | 96 → 96 (note on 40 / 46 / 85) | 0/0 |
| 13G-male | new owner-sex gate (male). **Not expressible in the current grammar** | 96 → 48 | 0/48 |
| 13G-neutral | predicate unchanged, wording reframed (new claim) | 96 → 96 | 0/0 |
| 13G-keep | none | 96 → 96 | 0/0 |
| **13G-male + B-host** | male gate plus 13B-host | 96 → **30** | 18/48 |

13C needs a new discord sentence. 13G-neutral is a material rewrite (the wife-and-seniority image becomes spouse-level); review A records that the approved match does not generalise to a gender-neutral claim. 13G-keep leaves female owners a "wife" description of their own spouse palace.

## 5. Checkable cases

Check: Phu Thê branch, stars in the palace, adverse stars in the palace, owner gender.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current 13A** | 1984-03-15 h12 g1: Mùi, Lương. 1984-04-15 h12 g1: Thân, Đồng+Lương, Hỏa Tinh in host | 1984-01-15 h6 g1: Thân, no major star, Địa Không in host. 1984-10-15 h6 g1: Tị, Đồng, Hỏa Tinh in host |
| **Recommended 13G-male + B-host** | 1984-03-15 h12 g1: Mùi, Lương. 1984-04-15 h18 g1: Tị, Lương | 1984-04-15 h12 g1: Thân, Đồng+Lương, Hỏa Tinh in host (tail). 1984-05-15 h0 g1: Mão, Thái Dương+Lương, Kình Dương in host (tail) |

Under the male gate, the female-owner twin of every positive above (same date and hour, g-1) is also a negative; e.g. 1984-03-15 h12 g-1 (Mùi, Lương).

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_13_phu-the-thien-luong.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | AVAILABLE | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 4, PARTIAL 2, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-09 and D-10: accept the c3 operands (Thiên Lương in Phu Thê; the owner-sex operand if adopted; the six-star exclusion operands and zone); decide `scopedOut` for the Đồng and Cơ co-host clauses and for the 朵/多 anomaly; record c10 bounding for tail scope and the reading of 大; treat #12 to #14 as one group for the precedence rule. The sex gate needs a runtime contract change in its own PR, so the claim cannot be exercised on it until then.
- **c9 designer**, after operand acceptance, from the c2 locators only: Lương in Phu Thê with each accepted adverse star in and out of the accepted zone, each co-host, and both owner sexes if the gate is adopted; state per negative whether the predicate is unsatisfied or metadata is missing. Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**13G-male + 13B-host** (30/96): restrict to male-owner charts (new sex gate, separate runtime PR; the claim stays withheld until then) and exclude the tail at host scope (R-ZONE; under R-CO the tail overrides the favourable Thiên Đồng and Thiên Cơ clauses, since every tail chart is excluded). Gender-neutral reframing is not recommended: the result would no longer attribute this source sentence. Fallback: **13B-host** (56/96) with the existing gendered limitation, if the owner declines a sex gate. Confidence: medium for the male perspective and the tail direction. The Han-run item X-06 is a separate wording task.

## 9. Full evidence

[Adjudication §5](../adjudication/CLAIMS_09_12_13_14.md) · [JSON](../adjudication/claims_09_12_13_14.json) · [Source Review package #13](../source-review-packages/CLAIM_13_phu-the-thien-luong.md) · [Claim semantics #8-#14](../claim-semantics/CLAIMS_08_14.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md)
