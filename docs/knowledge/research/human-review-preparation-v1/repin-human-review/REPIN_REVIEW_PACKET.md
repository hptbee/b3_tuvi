# Re-pin review packet: the 12 open 850734 citations

This packet prepares the work for a human reviewer. It is an AI preparation only, and **no human review has taken place**. No outcome is selected. It applies no re-pin and edits no frozen record. Every case is `HUMAN_REVIEW_PENDING` and also `OWNER_DECISION_PENDING` (OD-1). No passage text appears here. Spans are named by occurrence id, sha256 and locator; the full data is in `REPIN_REVIEW_CASES.json`.

## What the reviewer needs to know first

- **The old pin pins no text.** `紫微斗數全書/全覽?oldid=850734` contains only three transclusions. Its sha1 is `2c7366e0…` (v2 `TRANSCLUSION_850734.json`).
- **The text lives in three stored revisions:**

  | Chapter | Revision | Date | sha1 | sha256 |
  | --- | --- | --- | --- | --- |
  | 卷一 | 7913704 | 2026-08-07 | `b13e1db3…` | `9beb8038…` |
  | 卷二 | 1963110 | 2020-09-04 | `0e567caa…` | `1e255c6a…` |
  | 卷三 | 2268626 | 2023-03-15 | `c66d7a54…` | `ed327a68…` |

  Source: v2 `REVISION_EVIDENCE.json`.
- **The citers read the zh-hant render, not the stored text.** The render has sha256 `0f7bed43…`. It is context, not a pin, and it converts simplified characters to traditional ones.
- **Selection rule.** A case is included when its `REPIN_ADJUDICATION.json` entry has `review.humanAdjudicationStillNecessary === true`. That gives **12 cases**, which matches the stored count and the `HUMAN_REVIEW_NEEDED` status. `counts.mjs` checks this.
- **OD-1 is separate.** For all 12 cases (and every other entry), the project owner decides whether a re-pin is applied to the frozen records as overrides or kept as an addendum only. See `source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:25`. The reviewer answers come first; OD-1 follows. OD-1 must be decided consistently with rights-policy RP-04 (`human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md:16`), the general mechanism for how frozen files may change: choosing overrides under OD-1 presupposes an RP-04 option that permits them.
- **Who decides.** Each case's reviewer question is for a qualified domain reviewer (`decisionOwner.reviewerQuestion: DOMAIN_REVIEWER`). The project owner acts only through the linked OD-1, plus HQ-B-02, OD-3 and HQ-B2-02 for R850734-054.
- **Span numbering.** `spanIndex` is 0-based. Text carried over from B1 counts spans from 1, so B1's "spans 4-5" are spanIndex 3-4 (卷一 L44 and L22).

## Summary

| Id | Group | Ambiguity | Original locator: file:line (record) | Proposed locator | Competing locator | B1 confidence | Linked |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R850734-002 | G1 Thạch Trung | claim scope | `docs/archive/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:15` (excerpt section) | 卷一 L661, L661, L657, L44, L22, L39, L40 | none (clause parallels of spanIndex 3-4 at 卷三 L515/L603 excluded) | HIGH | SA-22, OD-1 |
| R850734-004 | G1 Thạch Trung | claim scope | `…/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:55` (prose, records[4]) | 卷一 L661, L663 | none | HIGH | SA-22, OD-1 |
| R850734-020 | G1 Thạch Trung | claim scope | `docs/knowledge/research/B3_S9_ADJUDICATION_EVIDENCE_21.json:76` `$.records[4].sourceUrl` | 卷一 L661, L663 | none | HIGH | SA-22, OD-1 |
| R850734-013 | G2 Nhật Lệ | 4-char span + scope | `…/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:161` (prose, records[19]) | 卷一 L39 | 卷三 L380 | MEDIUM | SA-23, OD-1 |
| R850734-029 | G2 Nhật Lệ | 4-char span + scope | `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:302` `$.records[19].additionalUrl` | 卷一 L39 | 卷三 L380 | MEDIUM | SA-23, OD-1 |
| R850734-014 | G3 Thủy Trừng | 4-char span + scope | `…/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:175` (prose, supplementalWarnings[0]) | 卷一 L40 | 卷三 L386 | MEDIUM | SA-24, OD-1 |
| R850734-030 | G3 Thủy Trừng | 4-char span + scope | `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:332` `$.supplementalWarnings[0].sourceUrl` | 卷一 L40 | 卷三 L386 | MEDIUM | SA-24, OD-1 |
| R850734-035 | G3 Thủy Trừng | claim scope (inherited span) | `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json:9604` `$.entries[60].sprint9Lead` | 卷一 L40 | none | HIGH | SA-24, OD-1 |
| R850734-009 | G4 Cự Nhật | source attribution | `…/prompts/B3_S9_ADJUDICATION_EVIDENCE_21.md:112` (prose, records[12]) | 卷一 L557 | 108s article 223 (witness) | HIGH (text) | OD-1 |
| R850734-025 | G4 Cự Nhật | source attribution | `…/B3_S9_ADJUDICATION_EVIDENCE_21.json:197` `$.records[12].additionalUrl` | 卷一 L557 | 108s article 223 (witness) | HIGH (text) | OD-1 |
| R850734-052 | G5 文曲 | no unique line | `sprint-9c-search-exhaustion.json:19` `$.rows[1].observation` | none (REPIN_AMBIGUOUS) | 64 lines (27/29/8); P4 narrows to 5 | HIGH (presence) | OD-1 |
| R850734-054 | G6 de-ngo-hung-do | witness layer | `sprint-9c-url-verification.json:406` `$.candidates[23].identityNote` | 卷一 L45 | render layer (兇 vs stored 凶) | HIGH | HQ-B-02, OD-3, TC-02, HQ-B2-02, OD-1 |

**Line numbers.** Every 卷一 line is in revision 7913704, and every 卷三 line is in revision 2268626.

**Original citations.** Rows 002–030 cite the URL `https://zh.wikisource.org/zh-hant/紫微斗數全書/全覽?oldid=850734`. Rows 035, 052 and 054 are bare references: the first two read "Wikisource oldid 850734" and 054 reads "oldid 850734".

**Four of the cases are canonical B3_S9 records:** 020, 025, 029 and 030.

### Grouping

| Ambiguity type | Cases |
| --- | --- |
| Claim scope only; the locator is unique | 002, 004, 020, 035 |
| Short span that is not unique in the render, plus claim scope | 013, 029, 014, 030 |
| Source attribution | 009, 025 |
| No unique line | 052 |
| Witness layer | 054 |

Cases in the same group should be decided together: G1 = 002/004/020, G2 = 013/029, G3 = 014/030/035 and G4 = 009/025.

## Answer options for the context cases (G1–G3)

All eight cases in G1–G3 use these answer options. `SA-xx` stands for the case's linked semantic question.

| Option | Meaning |
| --- | --- |
| **A** | Confirm the locator, and record it now with a pointer to SA-xx. |
| **B** | Confirm the locator, but hold it until SA-xx is answered. |
| **C** | Reject or amend the locator. The reviewer names the line or lines. |
| **D** | Cannot determine. |

What each answer would lead to. Nothing below is applied now.

| Answer | What happens later |
| --- | --- |
| **A** | An addendum entry, in the form OD-1 sets, records the 卷一 line or lines and points to SA-xx. The record's scope wording is untouched. |
| **B** | The entry stays CONTEXT_REVIEW_REQUIRED until SA-xx is answered. |
| **C** | The lines the reviewer names are re-verified mechanically before any addendum entry is made. |
| **D** | The entry stays open. |

## Cases

### G1: Thạch Trung Ẩn Ngọc (R850734-002, -004, -020), linked to SA-22

**Textual match.** Every span has a unique match.

- The 卷一 L661, L663 and L657 spans are script variants, differing only by 論/论, 門/门, 隱/隐 and 祿/禄. Each appears once in the render.
- The 002 spans at L44, L22, L39 and L40 are literal.
- These sections were confirmed against the heading structure: 女命骨髓賦 (L618–L740) and 太微賦 (L10–L62).

**Evidence against.** Proof P3 finds three more formulations in the book:

- 卷一 L594 supports the record's reading.
- 卷二 L843 supports the upgrade tier, widens the seat to Thân/Mệnh, and adds a negative outcome.
- 卷三 L495 conflicts with the two-tier split.

In 004/020, spanIndex 1 (on L663) also starts mid-clause, so it is a partial quotation.

**Remaining ambiguity.** Only the claim scope (SA-22). The locator is not in doubt.

**Reviewer question.**

- *002:* Do the seven 卷一 lines identify the seven excerpts, and may they be recorded before SA-22 is answered?
- *004 and 020:* Do 卷一 L661 and L663 identify the passages, with spanIndex 1 (L663) recorded as a partial clause, and may they be recorded before SA-22 is answered?

### G2: Nhật Lệ Trung Thiên (R850734-013, -029), linked to SA-23

**Textual match.**

- The 4-character span is literal and unique at 卷一 L39 in the stored text.
- In the render it occurs twice, because 卷三 L380 folds to it via 陽/阳.
- Confidence is MEDIUM.

**Evidence for 卷一 L39.** Proof P1 gives two independent grounds:

1. The record attributes the passage to 太微賦, which covers 卷一 L10–L62.
2. Only L39 carries both the span and the pattern name.

**Evidence against.** 卷三 L380 attaches birth-stem conditions to the same head.

**Reviewer question.** Is 卷一 L39, rather than 卷三 L380, the passage relied on, and may it be recorded before SA-23 is answered?

### G3: Thủy Trừng Quế Ngạc (R850734-014, -030, -035), linked to SA-24 (night boundary: SA-11)

**014 and 030.** The 4-character span is unique at 卷一 L40 in the stored text. It occurs twice in the render because of 卷三 L386 (陰/阴). Confidence is MEDIUM. Proof P2: the pattern name occurs only on 卷一 L40.

**035.** This is a bare reference. Its 23-character span is inherited from the Sprint 9C decision (the sourceDigest reproduces). The line already names WS1:40, and the match is unique (literal 1, folded 1).

**Evidence against.** 卷三 L386 adds stem conditions and a night-birth note, which bears on the record's "only requires" and "two definitions".

**Reviewer question.** Is 卷一 L40, rather than 卷三 L386, the passage relied on? For 035: does the inherited span at L40 identify what is cited? In both cases, may it be recorded before SA-24 is answered?

### G4: Cự Nhật Đồng Cung (R850734-009, -025)

**Textual match.** The phrase is a unique folded match at 卷一 L557 (斗數骨髓賦). The only difference is 宮/宫, and the render shows it once. Confidence is HIGH, for the text only.

**Evidence against.**

- In `$.records[12]`, the sourceUrl is 108s article 223 and the researchFinding names 108s. Wikisource appears only in additionalUrl.
- The 108s page was not re-read.
- The phrase does not address the disputed branches.

No SA is linked: this is an attribution question, not a semantic one.

**Reviewer question.** Which witness did the record cite for the phrase: Wikisource, through additionalUrl 850734, or 108s article 223?

| Option | Meaning | What happens later |
| --- | --- | --- |
| **A** | Wikisource | L557 becomes this occurrence's script-variant locator. |
| **B** | 108s | L557 is recorded as a corroborating parallel only. 108s would need its own pinned capture. |
| **C** | Cannot determine | L557 is recorded as "also present" with attribution UNKNOWN. |

### G5: 文曲 presence claim (R850734-052)

This is a bare reference and a presence claim. The term occurs on 64 lines: 27 in 卷一, 29 in 卷二 and 8 in 卷三 (REPIN_MAP candidates; proof P5).

- Proof P4 narrows these to 5 lines that also carry 巨門: 卷一 L102, L306, L352, L365 and 卷二 L187.
- The widened searches P4b (54 lines) and P4c (10 lines) are over-inclusive.
- "That occurrence" (singular) cannot be identified.
- Whether any line states the formation is a semantic question. It is not covered by SA-01–24, and it is not answered here.

**Reviewer question.** Should the claim be re-cited by the three chapter revisions without a line, or by a specific line that the reviewer can show was the one examined?

| Option | Meaning | What happens later |
| --- | --- | --- |
| **A** | Chapters only | The three revisions, with their hashes, are recorded as the locator. |
| **B** | A specific line | The reviewer names the line and gives the evidence. It is re-verified, then recorded. |
| **C** | Cannot determine | The entry stays MULTIPLE_POSSIBLE_LOCATORS. |

### G6: Đế Ngộ Hung Đồ identity note (R850734-054), linked to HQ-B-02, OD-3, TC-02 and HQ-B2-02

**Textual match.** The phrase is a unique folded match at 卷一 L45 (太微賦). The render shows the 兇 form; the stored wikitext has 凶. The note's negative half is therefore true of the render and false of the stored revision. The 4-character phrase also ends mid-clause.

**Reviewer question.** Which layer should the note, and any re-pin of it, describe?

| Option | Meaning | What happens later |
| --- | --- | --- |
| **A** | Stored wikitext | L45 is recorded, and the note's negative half is stated as false for the stored text. Any change to the span or sourceDigest waits for HQ-B2-02, because of the test-gate hazard noted in TC-02. |
| **B** | Render | L45 is recorded as the script-variant line, with the caveat that the render is not a pin. |
| **C** | Both layers | Both facts are recorded. |
| **D** | Cannot determine | The entry stays HUMAN_DECISION_REQUIRED. |

## Not decided here

- the outcome of any of the 12 reviewer questions;
- OD-1;
- SA-22, SA-23 and SA-24;
- HQ-B-02, OD-3 and HQ-B2-02;
- the 文曲 semantic question;
- any rewrite of a frozen record or of span text.

`RELEASE_AUTHORIZED` is NO for every case.
