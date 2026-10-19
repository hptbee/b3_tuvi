# Human verification and owner decisions (source reproducibility v3)

No human judgement exists yet for any item below.

## Earlier queues

These queues stay open:

- v2's HUMAN_VERIFICATION_QUEUE: OD-01–04, HV-01–06 and HWF-01–13.
- The earlier HQ, HW, HW3 and HW31 queues.

## Resolved by this wave

This wave answered four earlier items:

- **HWF-09.** The owner chose to commit bounded Qing excerpts.
- **v2 OD-02.** T1 was re-downloaded independently, and its hash matches.
- **v2 OD-03.** A re-pin map now exists; applying it is OD-1 below.
- **v2 OD-04.** It is shown to have conflated two vocabularies. Closing it formally is HQ-B-02 below.

## Owner decisions

| ID | Decision | Evidence |
| --- | --- | --- |
| **OD-1** | Whether to apply the 850734 re-pin map to the frozen records, or keep it as an addendum only. Applying it needs a validated addendum plus frozen-file overrides. | `repin-850734/REPIN_MAP.json`. 37 entries need human confirmation first. |
| **OD-2** | **What to do about T1/V1/H1 quotation.** The research tree holds 1,982 quoted occurrences, and `sources.json` says "Không chép nguyên văn" for each source. The options are: keep them with attribution, shorten them, replace them with locator + hash, or seek permission. **This is not legal advice.** | `quotation-rights/OPTIONS.md`, `QUOTATION_INVENTORY.json` |
| **OD-3** | Whether to close v2 OD-04 (de-ngo-hung-do). The evidence shows the status is consistent with the documented rules. | `reading-conflicts/STATUS_CONSISTENCY_AUDIT.json`, HQ-B-02 |
| **OD-4** | Whether to extend the Qing excerpts to the 52 Qing rows whose only repo copy is a variant from the same family, and to the 3 section-level locators. | `qing-excerpts/README.md` |
| **OD-5** | Whether to record the NAJ image reuse terms. This is Source Review criterion 8 for every candidate. | `source-review-update/CANDIDATE_REASSESSMENT.json` |

## Questions for a reviewer

| ID | Question | Evidence |
| --- | --- | --- |
| HQ-B-01 | 諸兇 or 諸吉 at WS1 L222: which reading should B3 follow, and is it noted as a variant? | `reading-conflicts/ZHU_XIONG_ZHU_JI.json` |
| HQ-B-02 | Confirm the de-ngo-hung-do status reading (CONFLICT is the formula label; the comparator gives AI_ACCEPTED) | `reading-conflicts/` |
| HQ-B-03 | Confirm that re-serialising `fortune/modern-decadal-stem` was legitimate. Its first comparison was CONFLICT on the `verdict` field because reviewer B wrote APPROVE; the record has a documented reason, so it is not an unexplained inconsistency. | `reading-conflicts/HUMAN_QUESTIONS.json`, `STATUS_CONSISTENCY_AUDIT.json` |
| Repin review | The 37 re-pin entries flagged `humanReviewRequired`, and the 文曲 AMBIGUOUS entry | `repin-850734/REPIN_MAP.json` |
| Excerpt review | 2 HUMAN_REVIEW_REQUIRED and 3 SCRIPT_VARIANT Qing rows | `qing-excerpts/EXCERPT_INDEX.json` |
| Source Review | For every candidate: a criterion-7 panel decision and a criterion-9 independent designer | `source-review-update/` |

## Boundary

- A text match is not authenticity, corroboration, interpretation, expert approval, runtime authorization or release permission.
- Re-acquiring a file does not authenticate its edition.
- **Nothing here is SOURCE_VERIFIED.**
