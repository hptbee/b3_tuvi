# Human decision packet (Lead)

This packet lists, in order, the decisions the owner and qualified reviewers need to make. Each item points to the worker evidence it rests on.

**No AI review in this packet is a human review.** A locator match or a reproducible quote is not approval, and it does not authorise rewriting a frozen record. **RELEASE_AUTHORIZED is NO for everything here**, and it is never inferred from any other state.

## Recommended decision order

The order is set by impact and by dependency. Later decisions depend on earlier ones.

| # | Decision | Who | Why it comes first | Evidence |
| --- | --- | --- | --- | --- |
| 1 | **Quotation handling policy for T1, V1 and H1 (R-1).** The 1,982 occurrences can be kept, shortened, replaced with locator + hash, or kept while permission is sought. | Owner (legal) | The repository is public and has no licence, and `sources.json` says "Không chép nguyên văn". Every migration plan depends on this decision. | RIGHTS_DECISION_REGISTER; quotation-classification/ |
| 2 | **Rights records R-3, R-4 and R-5.** Wikisource attribution and share-alike; the conflict in the iztro notices; the NAJ terms (gate c8). | Owner | These close the rights part of Source Review gate c8. | rights-readiness/ |
| 3 | **Unit of judgement for R10 (SA-01).** Is support judged on the whole entry or on each attribute? | Domain lead | This decides how the legacy meaning audit is read, and it underlies several of the questions that follow. | semantic-adjudication/ SA-01 |
| 4 | **What 陷/閑宮 refers to (SA-04 to SA-06).** Schedule this as **one** decision, because HW31-A-10 = HW31-B-06 = HW31-C-12. | Domain lead | Every clause keyed to brightness depends on it. | SA-04, SA-05, SA-06 |
| 5 | **The 12 re-pin entries that still need a human**, followed by OD-1: whether to apply the re-pin map to the frozen records. | Reviewer, then owner | Locators are already supported by evidence for 25 of the 37 flagged entries. Applying any of them needs a validated addendum. | repin-adjudication/ |
| 6 | **Textual readings.** 諸兇/諸吉 (HQ-B-01); the 叠/迭 and 凋/雕 converter question (HQ-B2-03); the 天空 mapping (SA-21 / HW3-B-09). | Reviewer | These affect the citations they touch, including TV-06 and TV-09. | textual-conflicts/ |
| 7 | **The proposed Source Review batch (tuhoa_nham + NC-01).** It needs a c7 panel decision, a c9 independent designer, HW-01 (the Ming 庚/壬 cell), and HW-10. | Panel and owner | This is the first real path to an actual human review. **Eligibility stays at 0/19 until then.** | source-review-readiness/ |
| 8 | **The remaining SA questions** (Tứ Hóa 庚/辛/壬, branch vs brightness, exceptions, SA-22 to SA-24) | Domain lead | Each one unblocks particular conditional specs. | semantic-adjudication/DECISION_TABLES.md |

## State of each item

| Item | EVIDENCE_AVAILABLE | HUMAN_REVIEW_NEEDED | OWNER_DECISION_NEEDED | RIGHTS_UNCERTAIN | ENGINEERING_READY | RELEASE_AUTHORIZED |
| --- | --- | --- | --- | --- | --- | --- |
| 136 citations to oldid 850734 | yes for all 136 (B1 re-check): locator reproducible for 91 (73 + 18 variant); 33 have no cited text (34 including the manifest key R850734-137) | 12 entries | yes (OD-1) | no | no | **NO** |
| 1,982 quotation occurrences | yes | 275 (123 HUMAN_EDITORIAL_REVIEW + 152 REQUIRED_FOR_TEXTUAL_COLLATION) | yes (R-1) | yes, all of them | no; 140 are blocked by engineering | **NO** |
| 19 Source Review candidates | partly | yes; c7 and c9 for all 19 | yes (c8 terms, HW-10) | c8 is PARTLY for all 19 | no | **NO**; 0 eligible |
| 24 SA questions | yes | 19 | 5 | — | no | **NO** |
| 99 supporting rows with no repo copy | locators and hashes only | — | yes (R-1, plus v3 OD-4) | yes for 96 | no | **NO** |

## Not authorised by this packet

- No citation is migrated.
- No predicate is activated.
- No profile is changed.
- No public interpretation is permitted.
- No Sprint 3B release.
