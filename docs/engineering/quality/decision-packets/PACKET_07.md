# Decision packet 07: claim #7 `interp-quanshu-quan-co-cu-mao-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register row: [D-06](OWNER_DECISION_REGISTER.md) (related X-01, X-02). Decide together with sibling #4, which shares the span. Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/官祿宮/巨門`; profile `quanshu-iztro-2f00e2ab`. Single mirror; MIT notice vs footer unresolved (D-R6-11) |
| Span | `quan-co-cu-mao-source-span.txt`, sha256 `ae7aec7a8cb175d88b956f6562e7ccc138b45c65268c7bd0f7a7aba5a0966443`, 68 chars (202 bytes); same text as #4 |
| Context | `quan-co-cu-mao-context.txt`, sha256 `bc5cb3737a70e083f983b4498af51281a266ae35ba2df71aa75fa46e7ad42ba4`, 2260 chars |
| Governing lines | `ctx:12` sha256 `1dd3b02487479b28c56af886e56c56b32276e02cce49949fc8e6c4e3077f1476`, 45 chars (Cự entry: 入廟 opening, Thái Dương branch, Cơ branch at Mão and Dậu). `ctx:13` sha256 `3047f52f7baddd0a00ef7afcf000157bf833788c09e4426fe83c441684e93911`, 22 chars (the 陷宮 clause, then the six-adverse 更不美 tail, then a dismissal phrase) |
| Related lines | `ctx:32` (182 chars), `ctx:49` (177 chars, Mệnh-section Giáp + Kình note), `ctx:52`; `ctx:30` labels the Mệnh-section blocks as "not blanket Quan qualifiers" |
| Product wording | sha256 `4ac9b9acbb853b7c601c5d2df4e13c2b41522eb489125177ad101fc500efbb62`, 266 chars, Han run 2 (吉美) |

## 2. What the claim says now

When Thiên Cơ and Cự Môn share the Quan Lộc palace at Mão, the product attributes the favourable phrase 吉美 to that branch and says explicitly that the paragraph's adverse-star conditions are **not evaluated**. Gate: `and(same_palace(quan_loc, [Thiên Cơ, Cự Môn]), branch(quan_loc, [Mão]))`. **Fires on 18 charts.** Cự at Mão is temple in every profile (M on 18/18).

## 3. Question to decide

**D-06 Tail scope.** Is the 加…更不美 tail (adding any of the six adverse stars makes it worse) (a) a separate statement, or a continuation of the 陷宮 clause (更 builds on it), so it never reaches Mão; or (b) an entry-wide exclusion that also removes the Mão note? Sub-questions: star set (four and six give identical results in the cohort) and zone (host versus tam phương matters a great deal). Option G asks whether to import the Mệnh-section note (Giáp-born, Kình), which its own file labels as not a Quan qualifier.

## 4. Options, predicate change and cohort delta

| Option | Reading | Tree on `quan_loc` | Fires | Lost |
| --- | --- | --- | --- | --- |
| I7-A (current) | tail separate, or scoped to 陷宮 | registered tree | 18 → 18 | none |
| **I7-B6** | tail excludes the Mão note; six in host | `and(base, not(or(star_present(six))))` | 18 → 14 | 4: 1984-11-15 h0 g±1 (Kình in host), 1989-11-15 h0 g±1 (Hỏa in host) |
| I7-B4 | same, four only | `and(base, not(or(four)))` | 18 → 14 | same 4 |
| I7-Bz (bound only) | exclusion over tam phương tứ chính | `not(or(tam_phuong_tu_chinh(X)))`, X in six | 18 → 1 | 17; only 1991-02-15 h6 g1 survives |
| I7-G | import Mệnh-section Giáp + Kình note | base AND NOT(stem Giáp AND Kình in host); no stem operand exists | 18 → 16 | 1984-11-15 h0 g±1 |

Sibling #4 (Dậu) is unchanged by the same tail decision (0 of 4 #4 hits has any of the six in the host).

## 5. Checkable cases

Check: Quan Lộc branch, stars in the palace, adverse stars in the palace.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current I7-A** | 1985-06-15 h12 g-1: Ất, Quan Lộc Mão, Cơ+Cự (Cự M); host clean; Hỏa opposite. 1984-11-15 h0 g-1: Giáp, Mão, Cơ+Cự; Kình in host | 1984-08-15 h6 g-1: Cơ+Cự at Dậu (the #4 branch). 1985-02-15 h18 g-1: Cơ+Cự at Dậu |
| **Recommended I7-B6** | 1985-06-15 h12 g-1 (as above). 1987-08-15 h18 g-1: Đinh, Mão; host clean; Kình in tam hợp | 1984-11-15 h0 g-1: Kình in host (lost). 1989-11-15 h0 g-1: Kỷ, Mão; Hỏa in host (lost) |

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_07_quan-loc-co-cu-mao.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | AVAILABLE | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 4, PARTIAL 2, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-06: treat #4 and #7 as one scope group (shared span); accept the base operands (Cơ and Cự same palace, Mão); decide whether the six-star non-presence is an operand or a `scopedOut` item; record c10 bounding for the tail scope; note that the favourable branch note disclaims ranking and that the wording's "not evaluated" disclosure becomes inaccurate under B.
- **c9 designer**, after operand acceptance, from the c2 locators only: Mão versus Dậu partition, Cơ+Cự presence, each accepted adverse star in and out of the host (and in tam phương only if the panel keeps that zone), including a case where the Mệnh-section Giáp/Kình situation arises if the panel keeps it; label convention dependencies (stem boundary TP-03). Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**I7-B6**: the tail excludes the Mão note when any of the six is in the host. Justified by **R-CO** (an adverse tail overrides a favourable co-host clause: the Mão note is a favourable Thiên Cơ clause and the tail is an adverse tail of the same entry; the framework agrees) and **R-ZONE** (the tail states no zone, so host; the tam phương alternative I7-Bz would erase the claim, 18 → 1). Cost is small (18 → 14) and sibling #4 is unchanged. Minor counter-evidence, low weight: the Quan Lộc Thiên Cơ entry (ctx:3) says meeting Kình/Đà/Hỏa/Linh is suitable; it is a different entry, names four stars and has no Cự branch. **Fallback I7-A** (no change) if the owner reads 更 as tying the tail to the 陷宮 clause: textually faithful, and the existing disclosure stays accurate. However, the claims' own edition W2 has no 陷-class cell for 巨門, so under I7-A the 陷宮 clause and its tail are unreachable on every chart on W2 (a dead letter; not proof either way). I7-G is not recommended (its own file says it is not a Quan qualifier). Source confidence: medium on the branch clause, low on tail scope.

## 9. Full evidence

[Adjudication §4](../adjudication/CLAIMS_01_02_07.md) · [JSON](../adjudication/claims_01_02_07.json) · [Source Review package #7](../source-review-packages/CLAIM_07_quan-loc-co-cu-mao.md) · [package #4](../source-review-packages/CLAIM_04_quan-loc-co-cu-dau.md) · [Claim semantics #1-#7](../claim-semantics/CLAIMS_01_07.md) · [Brightness adjudication §6](../../BRIGHTNESS_ADJUDICATION.md)
