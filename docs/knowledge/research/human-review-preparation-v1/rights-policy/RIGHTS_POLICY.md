# Quotation rights policy: owner decision packet (worker R1)

**This is not legal advice and not a human review.** It turns the existing classification of the 1,982 T1/V1/H1 quotation occurrences into a short set of owner choices. Rights holders are `UNKNOWN` for every T1, V1 and H1 layer. No text was replaced, shortened or removed. No rights holder was contacted. `RELEASE_AUTHORIZED` is not claimed for anything. No T1, V1 or H1 text appears here: groups are defined over fields of the C1 matrix and are recounted by [counts.mjs](counts.mjs). The machine-readable form is [RIGHTS_POLICY_OPTIONS.json](RIGHTS_POLICY_OPTIONS.json).

**Units.** Unless stated otherwise, every count is in **occurrences**: one row of `citation-readiness-v1/quotation-classification/REMEDIATION_MATRIX.json`, which is one row of the v3 `QUOTATION_INVENTORY.json`. Distinct texts are given two ways: by **core hash** (`coreSha256`, letters and digits only; 1,111 overall) and by **exact NFC** (`sha256`; 1,229 overall). Copies outside the inventory are counted in the v3 awareness unit, **runs of 20+ core characters**, which is not an occurrence count.

## 1. Minimum viable owner decision

Four owner choices, **RP-01 to RP-04**, unblock migration **planning** for the most rows:

| ID | Choice | Why it is needed |
| --- | --- | --- |
| RP-01 | Adopt the interim rule: no new T1/V1/H1 text in any new file. Use ids, locators, hashes and lengths only. | Stops exposure growing. Costs nothing and touches no frozen file. |
| RP-02 | Set a default handling for each source: keep pending legal advice, reduce by default, or mixed per source. Same question as citation-readiness-v1 R-1 and v3 OD-2 (`source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:26`); one answer settles all three. | This is decision R-1 from the rights register. Every migration plan depends on it. |
| RP-03 | Fix the consolidation unit: core hash or exact NFC. | Settles what "one passage" means for consolidation, review and permission scope. |
| RP-04 | Choose how frozen files may change: addendum only; addendum plus Markdown overrides; addendum plus all overrides (an explicit exception to "Non-Markdown evidence must use an addendum"); or defer. This is the general mechanism; v3 OD-1 (`HUMAN_VERIFICATION_QUEUE.md:25`, re-pin map application; `repin-human-review/` `ownerDecision`) is the re-pin instance, and the two must be decided consistently. | Every row carries `FROZEN_OVERRIDE_REQUIRED`. Without this choice, only RETAIN or PERMISSION can be carried out. |

**What it unblocks.** If RP-02 chooses REDUCE or MIXED, migration planning can start for **795 occurrences** (T1 462, V1 286, H1 47). That is 541 distinct texts by core hash and 590 by NFC, in 70 files. It covers all 80 P1 rows, 360 of the 475 P2 rows and 355 of the 515 P3 rows. These are the rows outside the engineering-bound files whose C1 strategy is LOCATOR_AND_HASH, MINIMAL_EXCERPT or CANONICAL_REFERENCE. Setting locator + hash as the H1 default raises the figure to **880**.

**What it does not resolve:**

- **Rights.** Every row stays `RIGHTS_PENDING` until RP-09 or RP-10 is answered.
- **Execution.** 723 of the 795 rows have no source character offsets, so they are `ENGINEERING_PENDING`.
- **The 308 engineering-bound rows.** These wait on RP-05.
- **114 canonical-reference rows.** Their canonical copy sits in an engineering-bound file.
- **Git history.** See RP-12.

Under the RETAIN_PENDING_LEGAL choice for RP-02, no rows become plannable.

**AI-prepared default for the owner to consider.** This is not a legal conclusion.

- RP-01: ADOPT.
- RP-02: MIXED_PER_SOURCE. H1 is replaced by locator + hash. For T1 and V1, the actionable groups are reduced.
- RP-03: plan by core hash, but require exact NFC equality before any hash is asserted.
- RP-04: owner's choice. Note that ADDENDUM_ONLY does not reduce exposure in the tree.

## 2. Recommended approval sequence

Each step depends only on earlier steps (`dependsOn` in the JSON; `counts.mjs` checks the order).

| Step | Decisions | Who | Note |
| --- | --- | --- | --- |
| 1 | RP-01 no new text; RP-11 repository posture | OWNER | No file change. The repository is public and has no licence (EV-GH-REPO). |
| 2 | **RP-02, RP-03, RP-04** | OWNER | Completes the minimum viable decision. |
| 3 | RP-10 legal questions; RP-14 pilot scope | LEGAL_ADVISOR; OWNER + ENGINEERING_OWNER | RP-10 runs in parallel. The prepared pilot is the 80 P1 rows: 35 files, none engineering-bound. |
| 4 | RP-07 wording-comparison rows; RP-08 editorial rows and project wording | OWNER + DOMAIN_REVIEWER | 275 rows need a human. |
| 5 | RP-05 engineering-bound rows; RP-06 term sequences; RP-09 permission | OWNER, ENGINEERING_OWNER, LEGAL_ADVISOR | These depend on RP-02, RP-04 and RP-10. |
| 6 | RP-12 Git history; RP-13 copies outside the inventory | OWNER | Scope extensions. |

Decision owners are roles (OWNER, LEGAL_ADVISOR, DOMAIN_REVIEWER, ENGINEERING_OWNER). No person is named.

## 3. Decision partition

The groups below are disjoint and together cover all 1,982 occurrences. Each one maps to the decision that governs it.

| Group | Occurrences | T1 / V1 / H1 | Distinct (core / NFC) | Files | Priority | Governing decision |
| --- | --- | --- | --- | --- | --- | --- |
| PG-01 engineering-bound, D3 projection inputs | 211 | 85 / 124 / 2 | 168 / 179 | 27 | P4 | RP-05 |
| PG-02 engineering-bound, D6 supplement | 70 | 37 / 33 / 0 | 65 / 70 | 1 | P4 | RP-05 |
| PG-03 engineering-bound, S9C sprint-9c | 27 | 8 / 8 / 11 | 13 / 14 | 14 | P4 | RP-05 |
| PG-04 term and name sequences (C1-R1) | 604 | 264 / 282 / 58 | 341 / 379 | 179 | P4 | RP-06 |
| PG-05 canonical reference (C1-R7) | 389 | 242 / 129 / 18 | 280 / 297 | 54 | P1 31, P2 180, P3 178 | RP-02, RP-03, RP-04 |
| PG-06 locator + hash | 339 | 183 / 132 / 24 | 339 / 339 | 40 | P1 41, P2 121, P3 177 | RP-02, RP-04 |
| PG-07 minimal excerpt | 67 | 37 / 25 / 5 | 67 / 67 | 17 | P1 8, P2 59 | RP-02, RP-04 |
| PG-08 wording comparison (C1-R6) | 152 | 62 / 72 / 18 | 138 / 139 | 8 | P2 68, P3 84 | RP-07 |
| PG-09 human editorial (C1-R3, C1-R4, C1-R8) | 123 | 70 / 44 / 9 | 103 / 104 | 32 | P2 47, P3 76 | RP-08 |

**Engineering-bound rows.** PG-01 to PG-03 hold the **308** engineering-bound occurrences: D3 211, D6 70, S9C 27. Of these, 140 are ENGINEERING_BLOCKED and 168 are RETAIN under C1-R1, the same split C1 reports. They cannot change without a backend change:

- D3: `researchInputs.js assertFrozen` ignores `frozenOverrides`.
- D6: `formationIntegration.test.mjs` binds the supplement by sha256.
- S9C: `sprint9cDiscovery.test.mjs` binds the span digest and requires the quotation to lie inside the span.

**Frozen history.** All 1,982 rows carry `D1_FROZEN_HISTORY` and `V3_QR_COUNTS_RELOCATE`. 1,123 rows are in non-Markdown files, which current policy says must change only through an addendum.

## 4. Highest-risk quotation groups

These groups overlap. The ranking is AI-prepared and is not a legal ranking. Risk is weighed in this order: a restrictive term was observed; the text is on a product pathway; length or missing attribution; scope or code behaviour.

| Rank | Group | Occurrences | T1 / V1 / H1 | Distinct core | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | HRG-01 all H1 | 145 | 0 / 0 / 145 | 86 | The only source with a specific restrictive term observed (H1-WEB). The terms allow personal, non-commercial research only and forbid copying without written consent (EV-XT-QUYDINH); the page footer conflicts with this. |
| 1 | HRG-02 H1 passages (not C1-R1) | 82 | 0 / 0 / 82 | 47 | Of these, 8 are engineering-blocked (S9C 7, D3 1); 74 are outside the engineering-bound files. |
| 2 | HRG-03 project wording | 192 | 49 / 139 / 4 | 118 | Source wording reused in project fields. 123 of these sit in D3 projection inputs. RIGHTS.md calls this the most exposed use. C1 classes 151 of them as term sequences; a human may disagree. |
| 2 | HRG-04 D3 projection inputs | 211 | 85 / 124 / 2 | 168 | Read by the backend projection. Whether any of this text reaches a public output was not examined, so it is UNKNOWN. |
| 3 | HRG-05 P1 rows | 80 | 22 / 47 / 11 | 74 | Prose over 80 code points, or prose not attributed in place. None is engineering-bound. |
| 3 | HRG-10 passages not attributed in place | 150 | 44 / 70 / 36 | 114 | |
| 3 | HRG-06 occurrences over 150 code points | 8 | 3 / 5 / 0 | 7 | The ids are listed in the JSON. Four are V1 snippets in `evidence-integration/vietnamese-reacquisition.json`. |
| 4 | HRG-07 copies of approved claim spans | 51 | 50 / 1 / 0 | 32 | The spans themselves are outside the inventory (RP-13). |
| 4 | HRG-08 whole `.txt` file content | 70 | 29 / 32 / 9 | 52 | |
| 5 | HRG-09 code or test literals | 57 | 42 / 14 / 1 | 30 | Changing them changes code behaviour. |

**Outside the inventory** (RP-13; unit: runs of 20+ core characters, from the v3 awareness scan; not itemised):

| Location | Runs | Note |
| --- | --- | --- |
| `docs/knowledge/passages/*/span.txt` | 83 | |
| `docs/knowledge/reviews/` | 230 | |
| `backend/src/data` | 33 | product side |
| `frontend/src` | 7 | product side |

The three committed PNG crops taken from the T1 PDF (R-2) are also outside the inventory.

## 5. Options

Every option's rights uncertainty, required evidence, migration dependencies and what it unblocks are recorded in the JSON (`options`). In short:

| Option | Rights uncertainty | Required evidence | Migration dependencies | Unblocks |
| --- | --- | --- | --- | --- |
| **RETAIN** with permission or a confirmed exception | Highest. Holders are UNKNOWN, and every source note in `sources.json` says "Không chép nguyên văn". H1-WEB forbids copying without consent. | A legal record (RP-10) or a written grant (RP-09) covering the public repo, Git history and PRs. An owner reconciliation of the `sources.json` note. Attribution in place (642 rows lack it). | None; no file changes. | Closes R-1 for the subset it covers. Needs no backend change. |
| **SHORTEN** to the minimum span | High. A shorter span is still a copy, and length does not decide. | A per-span editorial choice (C1 gives only a length bound). New hashes. Source offsets. | D1/D2 overrides (RP-04), D7/D8 recounts (72 + 55 rows), D3/D6/S9C, D4/D5 non-empty fields (148 rows). | MINIMAL_EXCERPT rows (67) and compared segments (RP-07). |
| **LOCATOR + HASH** through an addendum | Lowest for the current tree. The text stays in Git history (D10). | Source offsets, missing for 1,910 rows; the 72 recorded use two conventions. A pinned source copy per layer. Disambiguation for 227 PARTIAL rows; human boundaries for 441 non-contiguous rows. | D1/D2, D4/D5 placeholders (the planner prefers a typed reference), D7/D8, D3/D6/S9C (RP-05). Comparisons need a short diff. | The largest exposure reduction. The 127 v1/v2 hash rows survive unchanged. |
| **CONSOLIDATE** duplicates | Medium. The canonical copy remains. | The unit (RP-03). An exact-NFC check before any hash assertion. A stable canonical identity. | D1/D2. 114 references point into engineering-bound canonical copies; 51 point at approved spans outside the inventory. | PG-05 (389). Shrinks the review surface. |
| **PERMISSION** from the rights holder (no contact made) | Resolves rights only for whoever grants it. Every holder is UNKNOWN, so identification comes first. | An identified holder per layer and a written grant scoped to the repo, history, PRs and product. | None. | Makes RETAIN viable for that source. |
| **REMOVE** unnecessary copies | Low for the removed rows; Git-history caveat applies. | A per-file record that the copy is illustrative and its canonical copy keeps the anchor. | D1/D2. D4/D5 forbid empty fields. 57 code literals change behaviour. | 325 illustrative non-canonical copies outside the engineering-bound files. |

**Technical applicability.** These counts show which rows an option could address. They are not recommendations.

| Option basis | All | T1 | V1 | H1 |
| --- | --- | --- | --- | --- |
| Locator + hash preserves the evidence (YES / YES_HASH_STORED) | 1,179 | 652 | 443 | 84 |
| Locator + hash: locator ambiguous (PARTIAL) | 227 | 136 | 78 | 13 |
| Locator + hash does not preserve it (NO_*) | 576 | 200 | 328 | 48 |
| Shorten to at most 15 characters, or to the compared segment (length bound) | 1,166 | 659 | 438 | 69 |
| Shorten, targeted (MINIMAL_EXCERPT) | 68 | 38 | 25 | 5 |
| Consolidate: non-canonical copies by core hash | 871 | 403 | 409 | 59 |
| Remove: illustrative non-canonical copies outside the engineering-bound files | 325 | 200 | 109 | 16 |

## 6. Options by source

| | T1 | V1 | H1 |
| --- | --- | --- | --- |
| Occurrences (distinct core / NFC) | 988 (585 / 658) | 849 (446 / 484) | 145 (86 / 92) |
| Layers (RIGHTS_MATRIX ids) | T1-WORK, T1-ED2012, T1-PDF2014, T1-IA2017 | V1-TRANSLATION, V1-ED1973, V1-PDF | H1-WORK, H1-WEB |
| Text layer quoted | T1-PDF2014 | V1-PDF | H1-WEB |
| Terms observed | No licence. The host claims copyright in its site only. | No licence. The host footer says "All rights reserved". | Personal, non-commercial research only; no copying without written consent. The footer conflicts. |
| Rights holder | UNKNOWN | UNKNOWN | UNKNOWN |
| Engineering-bound (D3 / D6 / S9C) | 85 / 37 / 8 | 124 / 33 / 8 | 2 / 0 / 11 |
| Terms C1-R1 (outside the engineering-bound files) | 264 | 282 | 58 |
| Canonical reference / locator + hash / minimal excerpt | 242 / 183 / 37 | 129 / 132 / 25 | 18 / 24 / 5 |
| Wording comparison / editorial | 62 / 70 | 72 / 44 | 18 / 9 |
| Plannable after RP-01 to RP-04 | 462 | 286 | 47 (132 with an H1 default) |
| Prepared default (owner decides) | Consolidate, then locator + hash for PG-05 and PG-06; shorten PG-07; retain only where the wording is the evidence, pending RP-10. | As for T1. Send the 139 project-wording rows (113 of them in D3 inputs) to RP-08 for independent rewording. | Locator + hash for all 82 passages. Alternatively, retain only with written consent (RP-09). |
| Permission target | Unknown. The 2012 publisher is a lead only. | Unknown. The 1973 imprint is unverified. | Unknown. Whether the site can grant consent for the author's text is a legal question. |
| States | OWNER_DECISION_PENDING, RIGHTS_PENDING | OWNER_DECISION_PENDING, RIGHTS_PENDING | OWNER_DECISION_PENDING, RIGHTS_PENDING |

**Layers with no quoted text.** T1-ED2012, T1-IA2017 and V1-ED1973 supply no quoted text. They matter only for identifying rights holders, under RP-09.

## 7. All decisions

| ID | Decision | Owner role | States | Depends on |
| --- | --- | --- | --- | --- |
| RP-01 | Interim rule: no new protected text | OWNER | OWNER_DECISION_PENDING | — |
| RP-02 | Default handling per source (alias: R-1, v3 OD-2) | OWNER | OWNER_DECISION_PENDING, RIGHTS_PENDING | RP-01 |
| RP-03 | Consolidation unit | OWNER | OWNER_DECISION_PENDING | RP-01 |
| RP-04 | Mechanism for changing frozen files (re-pin instance: v3 OD-1) | OWNER | OWNER_DECISION_PENDING, ENGINEERING_PENDING | RP-01 |
| RP-05 | Engineering-bound 308 | OWNER, ENGINEERING_OWNER | OWNER_DECISION_PENDING, ENGINEERING_PENDING, RIGHTS_PENDING | RP-02, RP-04 |
| RP-06 | Term sequences (772; 604 outside the engineering-bound files) | OWNER, LEGAL_ADVISOR | OWNER_DECISION_PENDING, RIGHTS_PENDING | RP-10 |
| RP-07 | Wording-comparison rows (152) | OWNER, DOMAIN_REVIEWER | HUMAN_REVIEW_PENDING, OWNER_DECISION_PENDING, RIGHTS_PENDING | RP-02, RP-04 |
| RP-08 | Editorial rows (123) and project wording (192) | OWNER, DOMAIN_REVIEWER | HUMAN_REVIEW_PENDING, OWNER_DECISION_PENDING | RP-02 |
| RP-09 | Seek permission | OWNER | OWNER_DECISION_PENDING, RIGHTS_PENDING | RP-10 |
| RP-10 | Legal questions | LEGAL_ADVISOR | RIGHTS_PENDING | — |
| RP-11 | Repository posture (public, no licence) | OWNER | OWNER_DECISION_PENDING | — |
| RP-12 | Git history (D10) | OWNER | OWNER_DECISION_PENDING | RP-11 |
| RP-13 | Copies outside the inventory and the 3 PNG crops | OWNER | OWNER_DECISION_PENDING, RIGHTS_PENDING | RP-02 |
| RP-14 | First pilot scope | OWNER, ENGINEERING_OWNER | OWNER_DECISION_PENDING, ENGINEERING_PENDING | RP-02, RP-03, RP-04 |

## 8. Limits

- Every group rests on C1's rule-based fields and the v3 inventory's AI classification, and inherits their limits. In particular, the C1-R6 boundary is based on file names, and the C1-R1 term label covers 151 project-wording rows.
- The Codex citation-remediation planner (`docs/engineering/CITATION_REMEDIATION_PLAN.md`) was read as background only. Its suggestion counts (1,347 / 104 / 531) use a different rule set and are not reconciled with C1 here. It grants no authorisation.
- Whether any D3 string reaches a public output was not examined, so it is UNKNOWN.
- The Qing/Wikisource (R-3), iztro (R-4) and NAJ (R-5) records are outside this packet.
