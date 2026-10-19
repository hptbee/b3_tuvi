# Final assessment: citation readiness v1

This packet prepares the existing evidence for **human adjudication and owner decisions**.

**Scope limits.**
- Nothing is migrated, activated, approved or released. **RELEASE_AUTHORIZED is NO everywhere**, and it is never inferred from another state.
- No AI review counts as a human review. A reproducible quote is not a true interpretation.
- Rights findings are not legal advice.

**Counting units.** These are defined in [CROSS_TRACK_RECONCILIATION.md](CROSS_TRACK_RECONCILIATION.md).

**Reproducibility.** The matrices are rebuilt by `build-matrices.mjs`. Each worker's `counts.mjs` checks its own figures.

## 1. Re-pinning the `oldid=850734` citations (B1)

The 137 occurrences break down as 136 citations plus 1 manifest key. All 137 were re-checked mechanically, and the 37 flagged entries were also reviewed in detail.

| Triage label | All 137 | Flagged 37 |
| --- | ---: | ---: |
| LOCATOR_REPRODUCIBLE | 73 | 7 |
| LOCATOR_VARIANT_REPRODUCIBLE | 18 | 18 |
| CONTEXT_REVIEW_REQUIRED | 8 | 8 |
| SOURCE_ATTRIBUTION_UNCERTAIN | 2 | 2 |
| MULTIPLE_POSSIBLE_LOCATORS (文曲) | 1 | 1 |
| HUMAN_DECISION_REQUIRED | 1 | 1 |
| NO_CITED_TEXT | 34 | 0 |

**Of the 37 flagged entries, 25 now have a locator settled by evidence, and 12 still need a human.**

`humanAdjudicationScope` records that a "false" value applies only beyond OD-1. **Applying any re-pin to a frozen record is still an owner decision.**

## 2. Textual conflicts (B2)

There are 15 conflicts. 7 confirm v3 and 8 extend it; none is new, and **none is a genuine contradiction**. No canonical reading was chosen.

- **New evidence:** the iztro zh_CN pages for 卷二 and 卷三.
  - The differences are consistent with substitutions made by the zh_TW converter: 凶→兇 289/289, 迭→叠 10/10, 凋→雕 1/1, confirmed position by position by R1.
  - The tool and the direction of conversion are unconfirmed.
- **天空/地空:** 5 substitutions, plus one heading that only W2 has.
- **帝遇兇徒:** a **test-gate** hazard (`sprint9cDiscovery.test.mjs`). It is not a runtime risk.

## 3. Semantic adjudication (B3)

There are **24 question records (SA-01–24)**: 5 need an owner decision and 19 need human review.

- They reference 48 distinct existing question IDs and 8 B1 occurrence IDs.
- Of the 24, 2 are new and 2 are partially new.
- Each decision table lists the possible outcomes and what each would technically permit. **No outcome is selected.**
- HW31-A-10, HW31-B-06 and HW31-C-12 (SA-04 to SA-06) must be scheduled as one question.

Read-only observations of the runtime:

- combo_09 and combo_61 have no time gate. For combo_61, the 全書 night condition is carried by a proposal whose scope is still open.
- combo_49 has no brightness gate.

## 4. Quotation remediation (C1)

All **1,982 occurrences** (T1 988, V1 849, H1 145) have exactly one strategy, with a reproducible rule. They map one-to-one to the v3 inventory.

| Strategy | Occurrences |
| --- | ---: |
| RETAIN_PENDING_RIGHTS_REVIEW | 772 |
| CANONICAL_REFERENCE_CANDIDATE | 389 |
| LOCATOR_AND_HASH_CANDIDATE | 339 |
| REQUIRED_FOR_TEXTUAL_COLLATION | 152 |
| ENGINEERING_BLOCKED | 140 |
| HUMAN_EDITORIAL_REVIEW | 123 |
| MINIMAL_EXCERPT_CANDIDATE | 67 |

- **Priorities:** P1 80, P2 475, P3 515, P4 912.
- **Engineering bindings:** 308 occurrences are under D3, D6 or S9C bindings. Of these, 140 are ENGINEERING_BLOCKED and 168 are RETAIN, with the blocker carried on each row.
- **Use by Codex:** the matrix gives every occurrence's file, location, sha256, priority, blockers and dependent checks, so Codex's migration tooling can consume it directly. **Nothing was replaced.**

## 5. Rights (C2)

See [RIGHTS_DECISION_REGISTER.md](RIGHTS_DECISION_REGISTER.md). It has 17 source/layer entries, each with primary evidence: URL, date and hash.

- **The repository is public, with no licence.**
- **T1, V1, H1:** no licence observed; rights holders UNKNOWN. H1's terms forbid copying without written consent.
- **NAJ:** free reuse is allowed with attribution and marking of modifications. This covers only the NAJ part of gate c8, and the owner has not yet recorded it.
- **Wikisource:** offered under CC BY-SA 4.0 (some older edits may be 3.0) and GFDL. Whether the transcription layer can be copyrighted is undecided.
- **iztro:** the software is MIT. The transcription page's notices conflict.
- **T1 crops:** three PNG crops of the T1 PDF are already committed in `visual-collation/`.

## 6. Source Review (C3)

All **19 candidates are reviewed gate by gate**. **0 are eligible.** No scores or gates were changed.

- Of the 190 gates, 0 are MET, 69 PARTLY, 108 NOT_MET and 13 N_A.
- **c7 (panel decision) and c9 (independent human-designed cases) are NOT_MET for all 19.**
- c8 is PARTLY for all 19. The NAJ, Wikisource and iztro terms are EVIDENCE_AVAILABLE (observed by AI, not recorded by the owner).
- **Proposed next batch for actual human review:** tuhoa_nham + NC-01. The selection rule is stated, and the batch is not claimed to be minimal. Its known risks are disclosed: tuhoa_nham has a HIGH conflict, and WS2 lines 77, 79, 81 and 83 of its ratified 76–84 range are not committed.

## 7. Supporting rows

The **99 supporting rows with no repo copy** carry over unchanged from v3:

- 96 are T1/V1/H1 rows, which are never committed. Their handling falls under R-1.
- 3 are section-level locators, under v3 OD-4.

## Decision order for the owner

See [HUMAN_DECISION_PACKET.md](HUMAN_DECISION_PACKET.md). The recommended order is:

1. the quotation policy;
2. the rights records;
3. R10's unit of judgement;
4. 陷/閑宮, decided as one question;
5. the 12 re-pin entries, then OD-1;
6. the textual readings;
7. the proposed Source Review batch;
8. the remaining SA questions.
