# Owner decision record: calendar V4 (2026-10-22)

**Recorded by:** the Lead (AI), from the product owner's sprint instruction of 2026-10-22. The decisions are the owner's. This file records them and does not interpret beyond them. It supersedes the open calendar items in [CHART_ONLY_RELEASE_READINESS](CHART_ONLY_RELEASE_READINESS.md) and the calendar parts of OD-CHART sub-decision 3 for chart generation.

| ID | Decision (owner's wording, condensed) | Consequence in code |
| --- | --- | --- |
| OD-CAL-01 | Supported birth-date range: **1960-01-01 through 2199-12-31**, inclusive. Dates outside it are unsupported for chart generation. | Every public chart entry point refuses other dates with one error code. |
| OD-CAL-02 | Default calendar convention: the **modern Vietnamese lunisolar calendar on UTC+7** across the whole supported range. This is a B3 product convention, not a claim that UTC+7 was used historically everywhere in Vietnam in every year. No regional calendar selection in the current product. | Default convention `b3-vietnamese-utc7/v1`. Where the legacy converter differs from UTC+7 in the range, the default follows UTC+7. |
| OD-CAL-03 | Stop historical calendar research before 1960. Preserve existing research, reference tables and comparison tools; delete no historical evidence. | The V3 research, profiles, oracles and fixtures stay, as internal reference. |
| OD-CAL-04 | Calendar uncertainty: do not invent certainty where credible evidence identifies a specific unresolved date. Keep four things separate: the B3 convention, confidence in the astronomical calculation, historical usage, and unsupported or unresolved computation. Historical disagreement with a regional calendar does not by itself invalidate a consistently computed UTC+7 result, but genuine computational uncertainty must not be concealed. | Charts on computationally uncertain dates are still produced under the convention, but carry an explicit certainty flag. Historical notes such as the 1968 North/South split stay documentation, not runtime windows. |
| OD-CAL-05 | Product priorities after the calendar convention: (1) classical Đại hạn, (2) classical Tiểu hạn, (3) Lưu niên, (4) source-backed interpretation improvements. No further broad pre-1960 calendar research. | Ordering of the roadmap backlog. |

These are owner product decisions. They are not source approvals, expert verification or publication grants. `RECORD_GRANTS`, `owner_released` and the 14 withheld claims are not affected.
