# Human verification queue (Lead, consolidated)

No human judgement exists yet for any item here. Earlier queues still stand: HQ, HW, HW3, HW31 and V1 HWSR-01…09.

Two V1 items are now settled, because the question each one asked has been answered:

- **HWSR-01** (re-check the revision ids) is done by Agent D's re-observation.
- **HWSR-09** (inventory the Wave 3 supporting scratch rows) is done by Agent E.

## Owner decisions

| ID | Decision | Why it matters |
| --- | --- | --- |
| OD-01 | **Copyright of frozen T1/V1 excerpts.** The frozen Wave 3 supporting packet holds 55 T1/V1 excerpts longer than 15 characters (48 distinct). They are also relayed in its Markdown files and in Wave 2 `SUPPORTING_STAR_INVENTORY.json` and `OPERAND_TERMINOLOGY_COLLATION.json`. The choices are: redact them through a separately validated addendum and frozen-file overrides, accept them as fair-use research quotation, or remove them in a new versioned packet. | The research cannot decide this; it is the owner's call. |
| OD-02 | **Re-download the T1 PDF** (`tuvithuchanh.com`, 2,202,452 bytes, to scratch only, never committed) so that the served bytes can be hashed. | This would turn "URL reachable, not re-downloaded" into an independent re-acquisition. It needs explicit permission. |
| OD-03 | **Sprint 9 `oldid=850734` citations** (136 occurrences, 60 files). Re-pin them to 卷一 7913704 through a separately validated addendum, or keep them as they are with this report attached. | Today these pins fix the page revision, not the text. |
| OD-04 | **`de-ngo-hung-do.json` records AI_ACCEPTED although both reviewers returned CONFLICT** (raised by R1, outside its scope) | A possible status inconsistency in a frozen record |

## Textual questions (priority 1: affect a cited reading)

| ID | Item | Frames or lines |
| --- | --- | --- |
| HV-01 | T1 internal anomalies: the verse at L2311 reads Tý while the glosses read Tỵ (row 5); §8.5 lists Tý twice and has no Tỵ (rows 18–19) | T1 text layer, as listed in t1-batch-1 |
| HV-02 | 19 T1 rows flagged for omitted qualifiers, conditions or severity, or for misprints | t1-batch-1 (11 rows) and t1-batch-2 (8 rows); see T1_VERIFICATION_REPORT |
| HV-03 | Row 54 page error: the note says p.136, the page is 137 | SC-04 |
| HV-04 | **諸兇 vs 諸吉** at WS1 L222: the repo's iztro Q&A excerpt has the opposite reading | Affected citations include Wave 3.1 TV-06 |
| HV-05 | **叠/迭** disputed pair (WS3:546; IZ3 ×6, Q&A ×3) | X1 |
| HV-06 | WS3:546 human-review row, and the 1 MATERIAL_TEXT_DIFFERENCE row in the supporting inventory | supporting-scratch |

## Adjudication questions (from Agent F)

HWF-01 to HWF-13 are in `conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json`:

| Questions | Item |
| --- | --- |
| HWF-01–03 | R10 |
| HWF-04–06 | 陷/閑宮 |
| HWF-07–08 | SC-04 and SC-05 |
| HWF-09 | Retaining bounded excerpts |
| HWF-10–13 | Brightness and Tứ Hóa |

## Boundary

- A text match is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission.
- AI boundary labels are not human review.
- **Nothing here is SOURCE_VERIFIED.**
