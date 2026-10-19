# R10: whole entry or single attribute (reviewer packet)

**State:** `HUMAN_REVIEW_PENDING` and `OWNER_DECISION_PENDING`. R10 is **OPEN**. No outcome is selected and no default is proposed. Data: [R10_DECISION.json](R10_DECISION.json).

**Why both states.** A domain reviewer has to judge what an entry means. The record also classes the question as a classification standard (a policy matter) that the sources cannot settle:

- SA-01 is `STANDARD_OWNER` / `OWNER_DECISION_NEEDED` (`citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json:130-131`).
- HWF-01 is `STANDARD_OWNER` (`source-reproducibility-v2/conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json:6, :16`).
- `source-reproducibility-v1/R10_REEXAMINATION.json:43` calls it "a classification rule ... not a fact the sources can decide".

`citation-readiness-v1/HUMAN_DECISION_PACKET.md:15` names the domain lead instead. This conflict is recorded here, not resolved.

## What is disputed

Only the unit of judgement is disputed. All records agree on the texts.

| Item | Detail |
| --- | --- |
| Entries | `backend/src/data/meanings/legacy-stars.v1.json:68` (Thái Dương Mệnh) and `:91` (Thái Âm Mệnh). Both are served by the API. |
| Statements (audit unit) | TD-08, TD-09, TA-07, TA-08. All four are `SOURCE_SUPPORTED` in `knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json` (lines 1898, 1925, 2534, 2560). |
| Origin | `knowledge-wave-3-1/integration/VALIDATION.md:48`, `CROSS_DOMAIN_RECONCILIATION.md:16`. No R10 record exists in `knowledge-wave-2/` or `knowledge-wave-3/`. |
| Merged into | SA-01, together with HWF-01, HWSR-08 and the unit part of HW31-C-06. |
| Sub-questions | SA-02 = HWF-03 (scope of the 入廟 clause in W2:164) and SA-03 = HWF-02 (the TA-07 locator). Neither is asked here. |

## Positions in the record

| | A: whole entry | C: each attribute | P: both side by side |
| --- | --- | --- | --- |
| **Held by** | Track A (`MAJOR_STAR_COMPARISON_MATRIX.json:233, :423`) | Track C, rule R3 (`LEGACY_MEANING_AUDIT.json:12`) | A proposal only (`R10_REEXAMINATION.json:44`; HWF-01 option c) |
| **Class** | `LEGACY_FLATTENS_CONDITIONS` on the entry | `SOURCE_SUPPORTED` per attribute | Attribute class plus the entry flag `ENTRY_OMITS_ADVERSE_BRANCH` |
| **For** | W2:164 has a 陷 branch and a day/night clause in the same passage as TD-08's trait. W2:254 has a 陷 branch in the same line as TA-08's trait. W2:256-257 are further 陷 branches. The entries omit all of them. QA:duong:13-15 conditions some temperament statements on brightness. The entry is what a user sees. | QA:duong:7 (TD-08) is conditioned only by the 身命 seat. QA:duong:5 (TD-09) is unconditioned. W2:254 and QA:am:3 (TA-08) are unconditioned in their clause. | Both A and C hold at their own unit (`CONFLICT_REASSESSMENT.json:99`; Track C `SELF_CRITIQUE.md:26`). |
| **Against** | None of the four attributes is itself stated under 陷. The omitted branches are outcome clauses. QA:duong:13-15 does not touch the four (`CONFLICT_REASSESSMENT.json:41-42`). | TA-07's cited W2:74 does not state it. TD-08 depends on how W2:164 is scoped. TD-09's mapping is inference. R3 is unratified (HW31-C-06; R9). | Not ratified. The audit builder has no such field (`ADJUDICATION_QUESTIONS.json:173-175`). |

Two items are linked but are not positions on the unit:

- **HW31-C-02, the most-restrictive-layer rule.** The attribute stays the unit, but a different source layer governs. The record says this rule would move TD-08, TD-09 and TA-08 (among 8 statements) to `WITH_CONDITIONS`.
- **Clause scope** (`CONFLICT_REASSESSMENT.json:29`). This is carried as SA-02.

## Affected records (recomputed by `counts.mjs`)

| Scope | Count | Unit and IDs |
| --- | ---: | --- |
| Recorded R10 scope | 4 | Audit statements TD-08, TD-09, TA-07, TA-08 |
| | 2 | Palace entries: store lines 68 and 91 |
| | 7 | Statements inside those 2 entries. The 3 not named by R10 are TD-07 (SS), TD-09b (LEGACY_UNATTRIBUTED) and TA-09 (INSUFFICIENT_EVIDENCE). C records the omitted branches on TD-09b and TA-09. |
| If the rule is applied to every entry | 5 | Entries Track A labels `LEGACY_FLATTENS_CONDITIONS`: store lines 68, 91, 69, 106 and 93 |
| | 14 | Statements inside those 5 entries |
| | 7 | `SOURCE_SUPPORTED` statements among the 14. Three of them (TD-07, VK-11, TA-14, all STAR_SYMBOLISM) are not named in any R10 record. |
| | 13 of 29 | Palace entries with no entry-level result from Track A: store lines 28-33, 54-56, 92, 131, 132 and 193. The 14 basicMeaning entries and 5 rule entries have none either. |
| Baseline | 178 / 69 | Current audit statements / `SOURCE_SUPPORTED` |

The 3 extra entries are listed because they are within reach of a general ruling. The record does not place them in scope.

## Effect on future conditional interpretation

These points hold under every ruling:

- Executable: **NO**. Formula reachability: `NOT_A_FORMULA`.
- Served text does not change (HW31-C-01 governs serving).
- Any chart-level use of a branch still needs a brightness profile (SA-06) and a day/night definition (SA-11).
- The omitted branches are already proposal clauses in CIS-A-06 and CIS-A-07 (`CONDITIONAL_INTERPRETATION_SPECS.json:352, :410`). Both have runtime authorization NONE.

## Decision table (no row selected)

| Ruling | Consequences | Affected | Conditional specs | Unblocks | Still blocked |
| --- | --- | --- | --- | --- | --- |
| **ENTRY** (A; SA-01 b) | Lines :68 and :91 are reclassed as flattening conditions in a new audit run. The builder recomputes the totals; they are not computed here. | 2 entries / 7 statements. If applied to every entry: 5 entries / 14 statements, and 13 palace entries first need an entry-level reading. | Omitted branches count as the entry's missing conditions, which CIS-A-06/07 must cover. The class is never a predicate. | R10, SA-01, HWF-01, HWSR-08, the unit part of HW31-C-06. CIS-A-06 loses its SA-01 dependency. | CIS-A-06: HW31-A-07, SA-11, SA-06. CIS-A-07: questions SA-10, SA-11, SA-06; existing blocker HW31-A-11 (inventory `ADJUDICATION_QUESTIONS.json:2550-2566`; `DECISION_TABLES.md:435`). R1-R4 ratification. HW31-C-01. SA-02 cannot change the entry finding. |
| **ATTRIBUTE** (C; SA-01 a) | TD-08, TD-09 and TA-08 stay SS. TA-07 stays subject to SA-03. Branches stay only on TD-09b, TA-09 and in notes. | 4 statements, no class change. If applied to every entry: 69 SS unchanged, still resting on the unratified R3. | A condition attaches only where a clause states that attribute under it. No condition on the four from co-located outcome branches. | Same as ENTRY. | SA-02, SA-03, HW31-C-02 (could still move 3 of the 4), R1-R4 ratification, CIS-A-06 blockers, HW31-C-01 |
| **BOTH** (P; SA-01 c) | Attribute classes stay. Lines :68 and :91 get the flag. The schema field is `ENGINEERING_PENDING` and is not done here. | 2 entries flagged, 4 statements unchanged. If applied to every entry: 5 candidates, of which the record names only 2. | The flag may be cited as a pointer to the branches. It is never a predicate. | Same as ENTRY. | Schema field, SA-02, SA-03, HW31-C-02, R1-R4, CIS-A-06 blockers, HW31-C-01 |
| **NO_DECISION** (SA-01 d) | R10 stays OPEN. Both labels stay. | 2 entries / 4 statements, disputed | CIS-A-06 keeps SA-01 open | Nothing | Everything above. "0 contradicted" and SS cannot be reported as settled. |

## Decision requested from the domain reviewer

> When a legacy star-meaning entry is classified against the retained sources, which unit decides its support class?
>
> - **(A)** The whole palace entry. An entry that omits an adverse brightness branch carried in the same source passage is `LEGACY_FLATTENS_CONDITIONS`.
> - **(C)** Each attribute on its own. An attribute stated without a condition in any retained layer is `SOURCE_SUPPORTED` (rule R3).
> - **(P)** Both, recorded side by side as the attribute class plus an entry flag `ENTRY_OMITS_ADVERSE_BRANCH`.

**Read first:** W2:164, W2:254, W2:256-257, QA:duong:5, QA:duong:7, QA:duong:13-15, QA:am:3, and store lines :68 and :91. The paths, sha256 values and lengths are in the JSON `primaryLocators`.

**Answer format:**

```
questionId: R10 / SA-01
ruling:     ENTRY | ATTRIBUTE | BOTH | NO_DECISION
scope:      R10_ENTRIES_ONLY | ALL_LEGACY_MEANING_ENTRIES
perStatementNotes: [ { statementId, note } ]   (optional; TD-08, TD-09, TA-07, TA-08)
reasons:    locators only, no copied passage
locatorsRead: [...]
reviewerRole: role only (the human process records the identity)
date:       YYYY-MM-DD
```

**Not asked here:**

- SA-02 and SA-03.
- HW31-C-02, and the rule part of HW31-C-06.
- HW31-C-01.
- SA-06 and SA-11.

**Linked IDs:**

- SA: SA-01, SA-02, SA-03, SA-06, SA-10, SA-11.
- HW: HWF-01, HWF-02, HWF-03, HWSR-08, HW31-C-01, HW31-C-02, HW31-C-06, HW31-A-07, HW31-A-11.
- Other: R9, CR-01, CIS-A-06, CIS-A-07.

## Open uncertainties

- **Who decides.** The domain lead or the standard owner (see the top of this packet). The Lead will settle this at integration: the reading goes to the domain reviewer, and adopting it as a standard goes to the owner.
- **Scope.** HWF-01 is worded generally, but SA-01 (b) names only two entries.
- **HW31-C-02 count.** HW31-C-02 lists 8 statements, but Track C `SELF_CRITIQUE.md:34` says 5. Separately, `CONFLICT_REASSESSMENT.json:75` notes that W2:164 has no TD-09-type word.
- **CIS-A-07.** It omits SA-01 although R10 covers menh:thai_am.
- **Source family.** All governing locators are one Qing family under one iztro pin, so their agreement is not corroboration.
