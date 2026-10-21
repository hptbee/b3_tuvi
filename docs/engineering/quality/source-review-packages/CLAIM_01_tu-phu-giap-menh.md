# Source Review evidence package — claim #1 (`interp-tu-phu-dong-cung-giap-menh`)

> **AI preparation, not human review.** This is an evidence inventory for a future c7 panel and an independent c9 designer. It records no criterion result, no panel or reviewer outcome, no release decision, and no rights or legal conclusion. Status words below describe whether an evidence file exists or a human decision is still needed; they are not outcomes of any criterion. Protected text is described by locator, sha256 and length only. No claim, decision, binding, `RECORD_GRANTS`, runtime, test or frozen research file was changed. See [README](README.md).

## 0. Identity and shared facts

| Field | Value | Cite |
| --- | --- | --- |
| Claim | `interp-tu-phu-dong-cung-giap-menh` (#1) | `docs/knowledge/interpretation-claims.json:6` |
| Source / edition / locator | `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` / `phu-giai/57` | `docs/knowledge/interpretation-claims.json:8`, :9 |
| Profile / school | `tan-bien` / `vn-tam-hop-default` | `docs/knowledge/interpretation-claims.json`:14 |
| Palace(s) | `menh` | `docs/knowledge/interpretation-claims.json:6`–33 |
| State recorded | `sourceReviewStatus: AI_CROSS_REVIEWED` (two AI reviews), `releasePermission: withheld`, `expertVerified: false` | `docs/knowledge/interpretation-claims.json:11`, :18, :19 |
| Decision record | `docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json` (`decision: AI_CROSS_REVIEWED`, verdict `INTERPRETATION_SUPPORTED_WITH_LIMITS`) | `docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json:26` |
| Cohort hits (engineering grid, not prevalence) | 2 | `docs/engineering/quality/SOURCE_REVIEW_PREP.md:52`; `docs/engineering/quality/INTERPRETATION_READINESS.md:44` |
| Candidate-scope status | Not among the 19 Source Review candidates; no owner scope decision admits interpretation claims; no c1–c10 record exists for this claim | `docs/engineering/quality/INTERPRETATION_READINESS.md:26`; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:39` |

Shared blockers for all 14 claims (missing owner scope decision, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-COI/DIST/C7/C9/REACH records, rights record R-B2, scoring addendum): `docs/engineering/quality/SOURCE_REVIEW_PREP.md:46`; `docs/engineering/quality/INTERPRETATION_READINESS.md:86`.

## 1. c1–c10 readiness checklist

Status vocabulary: EVIDENCE_AVAILABLE (a file exists to put before the human), EVIDENCE_PARTIAL, EVIDENCE_MISSING, HUMAN_DECISION_REQUIRED. None of these is a criterion result.

| Item | Status | One-line basis |
| --- | --- | --- |
| c1 source identity | EVIDENCE_PARTIAL | Binding pins live in code; decision record carries no digests (P-1). |
| c2 governing text | EVIDENCE_PARTIAL | Span file only; no wider context file; no recorded digest. |
| c3 operands | EVIDENCE_PARTIAL | Formula id and stem recorded; the no-sát operand has no definition. |
| c4 endpoints | EVIDENCE_PARTIAL | Formula geometry only; flanking question open. |
| c5 modifiers | EVIDENCE_PARTIAL | Co-host, brightness, tail or other clauses retained, not evaluated. |
| c6 exclusions | HUMAN_DECISION_REQUIRED | Adverse tail or co-host branch scope/precedence is a panel call. |
| c7 profile / panel | HUMAN_DECISION_REQUIRED | No panel, no TPL-C7 record. |
| c8 provenance and rights | EVIDENCE_PARTIAL | Span hash and locator exist; rights holder UNKNOWN or unresolved; no owner rights record. |
| c9 independent cases | EVIDENCE_MISSING | No human designer, no TPL-C9, no TPL-REACH. |
| c10 ambiguity resolution | HUMAN_DECISION_REQUIRED | Open ambiguities recorded as limitations; no accepted bounded reading. |

Counts for this claim: EVIDENCE_AVAILABLE 0, EVIDENCE_PARTIAL 6, EVIDENCE_MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 2. Item detail

### c1 source identity

**Status: EVIDENCE_PARTIAL**

- Recorded identity: thai-thu-lang-tan-bien / tan-bien-retypeset-277-cover-1956 / phu-giai/57; `docs/knowledge/interpretation-claims.json:8`, :9.
- Edition entry: digital file accepted by the project owner as working text only; `originalEditionAuthenticated` is false (`docs/knowledge/sources.json:283`, :289).
- Binding pins live in code, not in the decision record: `backend/src/knowledge/interpretationBinding.js:11-19`, :25-36 (as cited at `docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:32`).
- Gap: `docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json` has no `claimId`, `sourceDigest`, `contextFile`, `wordingDigest`, `conditions` or `exceptions` fields (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:32`).
- Not available: a human acceptability judgment for the profile and edition (that is the c7 decision), print-edition identity.

### c2 governing text (locator + hash + length only; no text reproduced)

**Status: EVIDENCE_PARTIAL**

- Span: `docs/knowledge/passages/tu-phu-dong-cung/span.txt` · sha256 `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b` · length 293 chars (394 bytes, LF-normalised) · longest Han run 0 · no digest recorded in decision.
- Claim wording field (product text, for panel comparison): sha256 `59501bc9c1bbffbc59ffdaa0c2658d9ceb96d71dde9262f4d63c7ad2734f034b` · length 172 chars · longest Han run 0 · no wordingDigest recorded in decision; `docs/knowledge/interpretation-claims.json:24`.
- Span is the verse line plus a modern Vietnamese commentary paragraph; the claim's wording is taken from the commentary, not the verse (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:33`). The decision's `disagreement` field records the verse/prose difference on the no-sát condition (`docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json:27`).
- AI audit note on governing text: Span only; no wider commentary context file (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`).
- Still needed from humans: panel ratification of which clause is the governing scope.

### c3 operands (candidate list for the panel to accept; not accepted)

**Status: EVIDENCE_PARTIAL**

- Recorded: formula `tu_phu_dong_cung`, `yearStem: Giáp` (`docs/knowledge/interpretation-claims.json:13`–23).
- Undefined operand: the verse condition on sát stars has no operand in the claim (limitation `verse_vo_sat_not_in_approved_sentence`, `docs/knowledge/interpretation-claims.json:25`).
- Convention dependency: the year-stem boundary (TP-03, owner-pending) governs which births count as the recorded stem (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:69`).
- AI audit note: Giáp stem (TP-03 boundary), Tử+Phủ same palace, Mệnh Dần/Thân, **no-sát operand undefined** (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`).
- Needed: human acceptance of each operand (and, for any alias or subset question above, a decision whether it is in scope).

### c4 endpoints

**Status: EVIDENCE_PARTIAL**

- Recorded: formula geometry (same palace); AI audit note: Same palace (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`).
- No span was found to depend on opposite palace, day/night or year branch (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:39`).
- Needed: human acceptance of the endpoint set.

### c5 modifiers

**Status: EVIDENCE_PARTIAL**

- Recorded limitations: `giap_age_only`, `not_a_verified_life_event`, `verse_vo_sat_not_in_approved_sentence`, `grade_not_certified`, `breaking_not_implemented` (`docs/knowledge/interpretation-claims.json:25`).
- Unevaluated items per the parallel semantic audit: Grade and breaking are unevaluated; the verse no-sát condition has no operand in the claim. (`claude/claim-semantics-01-07:docs/engineering/quality/claim-semantics/CLAIMS_01_07.md:45-47`). Counts are AI audit readings; "host-palace reading" assumes the adverse-star particle reaches the host palace only.
- Earlier checklist note: Grade not certified; breaking not implemented (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`). Engine brightness label of the host star (not source brightness): Tử Vi M 2/2 (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:43`).
- Needed: accepted modifier semantics, or an explicit scopedOut entry. Silence in the source is not an accepted exclusion (TPL-C7 template :42).

### c6 exclusions

**Status: HUMAN_DECISION_REQUIRED**

- AI audit note: Whether flanking Kình/Đà counts as sát (2/2 cohort hits) (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`).
- Measured context (engineering cohort, 1152 charts): fires 2; predicate vs literal clause: **Over-match on the verse:** the verse carries a no-sát condition that is not evaluated (`verse_vo_sat_not_in_approved_sentence`). Giáp check at `eligibility.js:151-154`; formula gate `:155-161`. Both hits are Mệnh at Dần; hits with any of the six adverse stars in host: 0 in host; **2/2 have Kình, Đà, Hỏa and Linh in the two flanking palaces**, and both co-fire the `kinh_da_giap_menh` formula on the same palace; co-host with own clause: n/a (Thiên Phủ 2/2, by definition) (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:43`).
- Inference/harm-risk note (description only): Copies a commentator's certainty markers (certain, lifelong) and a wealth-and-rank promise; drops the verse's no-sát condition; adds nothing about the 2/2 flanking Kình/Đà context; severity **High** (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:84`).
- Needed: panel decision per exclusion item (scoped out, or an operand/condition), and precedence when an opposite-valence branch of the same entry also holds. No claim declares `contradicts` (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:69`).

### c7 profile / panel (what the panel must decide)

**Status: HUMAN_DECISION_REQUIRED**

The panel (not AI) must decide, for this exact scope:
1. Whether the named profile and edition are compatible with the wording scope (outcome values: ACCEPT_FOR_SCOPE, ACCEPT_WITH_NARROWED_SCOPE, REJECT_FOR_SCOPE, DEFER_PENDING_EVIDENCE, NO_QUORUM; `docs/knowledge/research/human-review-preparation-v1/human-review-protocol/templates/c7-panel-decision.md:70`).
2. Accept, narrow or reject each c3 operand above (template :38-42).
3. The `scopedOut` list: which c5 and c6 items above are excluded, and which remain as conditions.
4. Which open items in c10 are bounded by an operand decision or scopedOut entry, and which remain open (template :51).
5. Whether the scope is this claim alone or a group (sibling claims share spans or reviews: #2/#6, #4/#7, #8–#11, #12–#14; `docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:34`).
Owner prerequisites that do not exist yet: scope decision admitting interpretation claims, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-COI forms (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:46`; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:37`). No AI fills a panel role (IND-01, `docs/engineering/quality/SOURCE_REVIEW_PREP.md:30`).

**TPL-C7 pre-filled scope fields — DRAFT, not a record, not decided, no signature.**

| TPL-C7 field | DRAFT value (for the chair to confirm or replace) |
| --- | --- |
| scope.sourceId / editionId | `thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956` |
| scope.profileId | `tan-bien` |
| scope.subject | `interp-tu-phu-dong-cung-giap-menh`, locator `phu-giai/57`, palace `menh` |
| scope.wordingRef | locator `phu-giai/57`; file `docs/knowledge/passages/tu-phu-dong-cung/span.txt`; sha256 `107476e3995c1079965e52f718cd90696e226a9dcab0ca27b43d1c0f4b6b559b`; length 293 chars (LF-normalised). Product wording (separate): sha256 `59501bc9c1bbffbc59ffdaa0c2658d9ceb96d71dde9262f4d63c7ad2734f034b`, length 172 chars |
| scope.scopedOut[] | NOT DECIDED. Candidates for the panel to consider, taken from recorded limitations: `giap_age_only`, `verse_vo_sat_not_in_approved_sentence`, `grade_not_certified`, `breaking_not_implemented` |
| prerequisites.ownerDecisionRecordIds[] | none exist |
| prerequisites.readingRecordIds[] | none exist |
| prerequisites.missingPrerequisites[] | scope decision, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-PANEL, TPL-COI, TPL-DIST (outcome would be DEFER_PENDING_EVIDENCE while any is missing; template :34) |
| operand rows (§4) | operand list in c3 above; every decision cell blank |
| panel, votes, outcome | blank; to be completed by humans only |

### c8 provenance and rights (state as recorded; no legal conclusion)

**Status: EVIDENCE_PARTIAL**

- Provenance: T1 span file with hash (recorded digests absent in the decision, P-1); reviewers: `docs/knowledge/reviews/tu-phu-dong-cung-interpretation/review-a.json` (decision :16), `docs/knowledge/reviews/tu-phu-dong-cung-interpretation/review-b.json` (decision :22).
- Review independence is per batch, not per claim (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:34`); these are AI reviews, not c7/c9 evidence (IND-01).
- Rights holder of T1: UNKNOWN. Retaining T1 passages in product text is classed BLOCKED (REQUIRES_RIGHTS_CLEARANCE) by A12, as recorded at `docs/engineering/quality/INTERPRETATION_READINESS.md:78`–81. The quotation state of `docs/knowledge/passages/` is UNKNOWN (outside the inventory scan; same section).
- Longest Han run in the claim wording field: 0.
- Needed: owner rights record (R-B2) for any text that is displayed; this package does not provide one.

### c9 independent cases (what a designer needs; no case is proposed here)

**Status: EVIDENCE_MISSING**

- No c9 record exists. No human designer is engaged. Model-derived fixtures exist for Juan2 claims (`docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json:n/a`) but are not c9 cases; under IND-05 the designer must not see them or any researcher example before submitting (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:47`; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:33`).
- Design cannot start until the panel has accepted the operands (TPL-C9 :33). Each case then needs a TPL-REACH confirmation by a different person.
- **Designer-safe material** (give only this section and the c2 locators to a designer, after panel acceptance):
  - Required case kinds under the standard: at least one positive, one negative, and every required boundary partition or a reason it does not apply (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:14`).
  - Dimensions that can vary in a case, taken from the panel-accepted c3 operands: the Tử Vi and Thiên Phủ placement, the recorded stem, the Mệnh palace, and the sát condition once defined.
  - Source-defined partitions to look for in the source text itself: modifier or clause transitions the panel keeps in scope (see c5 and c10; whether a transition is source-defined is for the designer and panel, not this package).
  - Scope items whose in/out status the panel must fix first, because they decide whether a case is a negative or out of scope: Whether flanking Kình/Đà counts as sát (2/2 cohort hits) (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:69`).
  - Conventions every case depends on, each tied to an owner record or open decision: birth-year stem boundary TP-03 (matters especially for stem-bound claims), leap month TP-04, 子 hour and day/night TP-05, temporal boundary HW3-C-10 (`docs/knowledge/research/human-review-preparation-v1/human-review-protocol/PROCESS.md:202-203`, :210). All are owner-pending; none is decided.
  - Boundary kinds to label: SOURCE_DEFINED_PARTITION, CONVENTION_PARTITION, PROFILE_MISMATCH, MALFORMED_OR_UNKNOWN_METADATA (TPL-C9 :52). A convention partition is never filed as source-defined.
  - Unsatisfied predicate versus missing metadata must be stated per negative (TPL-C9 :50).
- **Not for the designer (LEAD/panel only):** cohort hit counts, fixtures, researcher notes in the audit, and the c6 measurements above.
- Independence: designer is a human who did not write or edit this scope's research packets, did not implement or run the candidate, and is not a voting panel member for this scope (IND-02 to IND-06; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:33`).

### c10 ambiguity resolution

**Status: HUMAN_DECISION_REQUIRED**

- Ambiguities recorded by the AI audit: Verse vs commentary authority; certainty wording (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:107`).
- Open items carried in readiness: Giáp only; breaking not implemented; grade not certified; one verse part outside the wording (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:52`).
- Parallel AI semantic audit classification (an analysis label, not a review outcome): REQUIRES_OWNER_DECISION (`claude/claim-semantics-01-07:docs/engineering/quality/claim-semantics/CLAIMS_01_07.md`; summary table).
- Needed: for each predicate-affecting ambiguity, the panel records whether it is bounded by an operand decision or scopedOut entry, or remains open (TPL-C7 optional `c10Bounding`, template :51). Recording that does not score c10.

## 3. Evidence index (all cites used)

- Claim record: `docs/knowledge/interpretation-claims.json:6`–33
- Decision record: `docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json`
- Review files: `docs/knowledge/reviews/tu-phu-dong-cung-interpretation/review-a.json` (decision :16), `docs/knowledge/reviews/tu-phu-dong-cung-interpretation/review-b.json` (decision :22)
- Packet files: span `docs/knowledge/passages/tu-phu-dong-cung/span.txt`
- Preparation rows: `docs/engineering/quality/SOURCE_REVIEW_PREP.md:52`; `docs/engineering/quality/INTERPRETATION_READINESS.md:44`; audit `docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:20` (provenance), :43 (applicability), :84 (risk), :107 (checklist)
- Standard: `docs/knowledge/research/knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13`–22 (as cited at `docs/engineering/quality/SOURCE_REVIEW_PREP.md:9`)

