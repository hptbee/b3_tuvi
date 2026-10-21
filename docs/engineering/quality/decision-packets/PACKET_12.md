# Decision packet 12: claim #12 `interp-quanshu-huynh-de-tu-vi-host`

> AI-prepared. No decision, approval or scoring. Nothing is MET. For owner, c7 panel and LEAD only; **not for a c9 designer (IND-05)**. Register row: [D-08](OWNER_DECISION_REGISTER.md) (related X-01, X-02, X-03). Withheld under every option.

## 1. Source, edition, locator

| Field | Value |
| --- | --- |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/兄弟宮/紫微`; profile `quanshu-iztro-2f00e2ab`; claim at `interpretation-claims.json:564`. Original edition not authenticated; MIT notice vs footer unresolved (D-R6-11) |
| Span | `docs/knowledge/research/juan2-palace/foundational-family-packet/huynh-de-tu-vi-span.txt`, sha256 `fe1d0cd0683232fa5ab9bf3cfd9e81608314f94f9195e673bce0622ee8183e5a`, 50 chars |
| Context | `huynh-de-tu-vi-context.txt` (span is line 2), sha256 `942fc38de490d0204a85ed272da3f982db415162f69da9ae74623930ecfe2c97` |
| Product wording | sha256 `13f6fd1a623b3e5b2d1b74517941a8a15a6f7710b2b1dea6f765f6bfa8f877b8`, 324 chars, Han run 0 |
| Decision / reviews | `juan2-family-huynh-de-tu-vi.json`, AI_ACCEPTED, two AI reviews both MATCH |

## 2. What the claim says now

When Tử Vi is in the Huynh Đệ (siblings) palace, the product states the entry's opening about an elder brother to rely on, with a note that adverse branches are not evaluated. Gate: `star_present(huynh_de, Tử Vi)`. **Fires on 88 charts.** The entry then gives sibling-count clauses for Phủ, Tướng, Phá co-hosts (modifiers, not opposite), a different-mothers alternative, and a closing tail: with the six adverse stars there is harm (克害), and where siblings exist, a lack of harmony (欠和). The tail points opposite to the opening and is not evaluated.

## 3. Questions to decide

**D-08.** (1) Tail precedence: ignore, exclude, or add an alternative-case note? (2) Tail scope: the particle 加 does not state it. Host only (43 of 88 meet the tail), host plus Thiên Không (50; the tail does not name it), or tam phương tứ chính (73). The reciprocal Phủ and Phá entries (other sibling counts) are not adjudicated.

## 4. Options, predicate change and cohort delta

| Option | Predicate change (target `huynh_de`) | Fires | Removed M/F |
| --- | --- | --- | --- |
| 12A (current) | none | 88 → 88 | 0/0 |
| **12B-host** | `and(star_present(Tử Vi), star_absent(X) for X in six)` | 88 → **45** | 23/20 |
| 12B-hostTK | the same plus `star_absent(Thiên Không)` | 88 → 38 | 27/23 |
| 12B-tptc | `and(star_present(Tử Vi), not(tam_phuong_tu_chinh([X])) for X in six)` | 88 → 15 | 36/37 |
| 12C-host / -hostTK / -tptc | opening unchanged, plus note `and(star_present(Tử Vi), or(star_present(X)))` (tam phương form for tptc) | 88 → 88 (note on 43 / 50 / 73) | 0/0 |

12C needs a new attributed sibling-harm sentence, which conflicts with the existing mitigation "never surface the harm tail as a forecast". 12B withholds the image and surfaces nothing negative; under 12B the sentence's clause about unevaluated adverse branches becomes partly redundant (trimming it is an owner wording task).

## 5. Checkable cases

Check: Huynh Đệ branch, stars in the palace, adverse stars in the palace.

| Reading | Positive (fires) | Negative (does not fire) |
| --- | --- | --- |
| **Current 12A** | 1984-02-15 h12 g1: Mùi, Tử Vi+Phá. 1984-05-15 h6 g1: Sửu, Tử Vi+Phá, Đà La and Thiên Không in host | 1984-03-15 h12 g1: Thân, Sát with Hỏa Tinh (no Tử Vi). 1984-07-15 h18 g1: Dậu, no major star |
| **Recommended 12B-host** | 1984-02-15 h12 g1 (as above). 1985-01-15 h12 g1: Ngọ, Tử Vi | 1984-05-15 h6 g1: Đà La in host (removed). 1984-09-15 h6 g1: Tị, Tử Vi+Sát, Hỏa Tinh in host (removed) |

## 6. c1-c10 status (copied from the [Source Review package](../source-review-packages/CLAIM_12_huynh-de-tu-vi.md); not criterion results)

| c1 | c2 | c3 | c4 | c5 | c6 | c7 | c8 | c9 | c10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AVAILABLE | AVAILABLE | AVAILABLE | AVAILABLE | PARTIAL | HUMAN_DECISION_REQUIRED | HUMAN_DECISION_REQUIRED | PARTIAL | MISSING | HUMAN_DECISION_REQUIRED |

Totals: AVAILABLE 4, PARTIAL 2, MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 7. What the panel and the designer must do for this claim

- **c7 panel**, after the owner answers D-08: accept the c3 operand (Tử Vi in Huynh Đệ) and decide whether each of the six adverse stars is an exclusion operand or `scopedOut`; fix the tail zone (host / plus Thiên Không / tam phương tứ chính); treat #12, #13, #14 (shared family) as a group for the precedence rule; record c10 bounding for the 加 scope. The harm wording is medium severity (family harm).
- **c9 designer**, after operand acceptance, from the c2 locators only: Tử Vi in Huynh Đệ with each accepted adverse star in and out of the accepted zone, each sibling-count co-host, and a no-adverse baseline; label zone choices as panel convention unless the source defines them. Must not receive section 5.

## 8. AI recommendation (not an owner decision)

**12B-host** (45/88): exclude the tail, failing closed. R-ZONE: no tail scope is stated and no tail-specific convention is cited, so host scope; wider scopes are alternatives. The sibling-count clauses are not opposite-valence, and on tail charts the tail overrides them (R-CO). 12B-tptc would leave 15/88 on a scope the text does not state. Fallback: 12A if the owner rules textual attribution only. Reason: 12A keeps the reliance image on 43 charts whose own sentence predicts sibling harm. Confidence: medium for tail direction, low for scope. Reading 空 as Địa Không follows the conventional pairing.

## 9. Full evidence

[Adjudication §4](../adjudication/CLAIMS_09_12_13_14.md) · [JSON](../adjudication/claims_09_12_13_14.json) · [Source Review package #12](../source-review-packages/CLAIM_12_huynh-de-tu-vi.md) · [Claim semantics #8-#14](../claim-semantics/CLAIMS_08_14.md) · [Claim quality audit](../CLAIM_QUALITY_AUDIT.md)
