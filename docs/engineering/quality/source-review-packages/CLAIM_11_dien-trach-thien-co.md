# Source Review evidence package — claim #11 (`interp-quanshu-dien-trach-thien-co-host`)

> **AI preparation, not human review.** This is an evidence inventory for a future c7 panel and an independent c9 designer. It records no criterion result, no panel or reviewer outcome, no release decision, and no rights or legal conclusion. Status words below describe whether an evidence file exists or a human decision is still needed; they are not outcomes of any criterion. Protected text is described by locator, sha256 and length only. No claim, decision, binding, `RECORD_GRANTS`, runtime, test or frozen research file was changed. See [README](README.md).

## 0. Identity and shared facts

| Field | Value | Cite |
| --- | --- | --- |
| Claim | `interp-quanshu-dien-trach-thien-co-host` (#11) | `docs/knowledge/interpretation-claims.json:516` |
| Source / edition / locator | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` / `juan2/田宅宮/天機` | `docs/knowledge/interpretation-claims.json:520`, :521 |
| Profile / school | `quanshu-iztro-2f00e2ab` / `vn-tam-hop-default` | `docs/knowledge/interpretation-claims.json`:523 |
| Palace(s) | `dien_trach` | `docs/knowledge/interpretation-claims.json:516`–563 |
| State recorded | `sourceReviewStatus: AI_CROSS_REVIEWED` (two AI reviews), `releasePermission: withheld`, `expertVerified: false` | `docs/knowledge/interpretation-claims.json:524`, :529, :530 |
| Decision record | `docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json` (`decision: AI_ACCEPTED`, verdict `INTERPRETATION_SUPPORTED_WITH_LIMITS`) | `docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json:6` |
| Cohort hits (engineering grid, not prevalence) | 92 | `docs/engineering/quality/SOURCE_REVIEW_PREP.md:62`; `docs/engineering/quality/INTERPRETATION_READINESS.md:54` |
| Candidate-scope status | Not among the 19 Source Review candidates; no owner scope decision admits interpretation claims; no c1–c10 record exists for this claim | `docs/engineering/quality/INTERPRETATION_READINESS.md:26`; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:39` |

Shared blockers for all 14 claims (missing owner scope decision, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-COI/DIST/C7/C9/REACH records, rights record R-B2, scoring addendum): `docs/engineering/quality/SOURCE_REVIEW_PREP.md:46`; `docs/engineering/quality/INTERPRETATION_READINESS.md:86`.

## 1. c1–c10 readiness checklist

Status vocabulary: EVIDENCE_AVAILABLE (a file exists to put before the human), EVIDENCE_PARTIAL, EVIDENCE_MISSING, HUMAN_DECISION_REQUIRED. None of these is a criterion result.

| Item | Status | One-line basis |
| --- | --- | --- |
| c1 source identity | EVIDENCE_AVAILABLE | Pin, edition, profile recorded and runtime-checked; authenticity is not established. |
| c2 governing text | EVIDENCE_AVAILABLE | Span, context and full-section files exist; digests recorded. |
| c3 operands | EVIDENCE_AVAILABLE | Condition tree explicit; operands not yet accepted by a human. |
| c4 endpoints | EVIDENCE_AVAILABLE | Direct host only, same palace. |
| c5 modifiers | EVIDENCE_PARTIAL | Co-host, brightness, tail or other clauses retained, not evaluated. |
| c6 exclusions | HUMAN_DECISION_REQUIRED | Adverse tail or co-host branch scope/precedence is a panel call. |
| c7 profile / panel | HUMAN_DECISION_REQUIRED | No panel, no TPL-C7 record. |
| c8 provenance and rights | EVIDENCE_PARTIAL | Span hash and locator exist; rights holder UNKNOWN or unresolved; no owner rights record. |
| c9 independent cases | EVIDENCE_MISSING | No human designer, no TPL-C9, no TPL-REACH. |
| c10 ambiguity resolution | HUMAN_DECISION_REQUIRED | Open ambiguities recorded as limitations; no accepted bounded reading. |

Counts for this claim: EVIDENCE_AVAILABLE 4, EVIDENCE_PARTIAL 2, EVIDENCE_MISSING 1, HUMAN_DECISION_REQUIRED 3.

## 2. Item detail

### c1 source identity

**Status: EVIDENCE_AVAILABLE**

- Recorded identity: ziwei-quanshu-iztro-transcription / iztro-juan2-2f00e2ab0c80 / juan2/田宅宮/天機; `docs/knowledge/interpretation-claims.json:520`, :521.
- Pin `2f00e2ab0c80b1632e55bc362f2ae26e121245cb`, artifact sha256 `438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a`, profile `quanshu-iztro-2f00e2ab`: `docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json:32`, :33, :24.
- Runtime binding is hard-coded to one pin, one HTML digest and one profile and checks `authenticated: false` and `originalEditionAuthenticated: false` (`backend/src/knowledge/sourcePalaceBinding.js:8-14`, :287-288, as cited at `docs/engineering/quality/INTERPRETATION_READINESS.md:64`).
- Entry for the transcription page: `docs/knowledge/sources.json:232` (`bookVerified: false`, `expertVerified: false`).
- Not available: a human acceptability judgment for the profile and edition (that is the c7 decision), print-edition identity.

### c2 governing text (locator + hash + length only; no text reproduced)

**Status: EVIDENCE_AVAILABLE**

- Span: `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-thien-co-span.txt` · sha256 `4aeb0c94263499259240be3230a90c6aa9227135c49131029c638d834fadecdd` · length 48 chars (144 bytes, LF-normalised) · longest Han run 9 · MATCHES recorded digest.
- Context: `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-thien-co-context.txt` · sha256 `dcc35fed124101895768b322b65bca804bfd9279afd747f20dd3579e02a05971` · length 1413 chars (4147 bytes, LF-normalised) · longest Han run 16 · MATCHES recorded digest.
- Full-section file (context for the panel): `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-full-section.txt` · sha256 `9faf5bda3f394161267039e63915d61a9ab37319ebf1a9adc833f52730ed6877` · length 869 chars (2561 bytes, LF-normalised) · longest Han run 16 · no digest recorded in decision.
- Claim wording field (product text, for panel comparison): sha256 `2e86d4a925be056009cb346b566e539650374c9b9637fad04608bb8634cc623e` · length 244 chars · longest Han run 0 · MATCHES decision wordingDigest; `docs/knowledge/interpretation-claims.json:545`.
- Decision-side pins: `spanFile` :29, `contextFile` :30, `conditionTreeDigest` :35, `wordingDigest` :36.
- AI audit note on governing text: as #8 (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`).
- Still needed from humans: panel ratification of which clause is the governing scope.

### c3 operands (candidate list for the panel to accept; not accepted)

**Status: EVIDENCE_AVAILABLE**

- Condition tree `docs/knowledge/interpretation-claims.json:535–540` (top operator `star_present`; digest `b29b13f211f2928407a4ef7c6ac77a7b8b4cf64db177ca3bb1c2981fa7557b9e` at `docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json:35`). Operands, one panel acceptance row each in TPL-C7 §4:
  1. `star_present` · target `dien_trach`
- Condition ids as recorded: `direct_host_only`, `palace_dien_trach`, `thien_co_in_host` (`docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json:14`).
- AI audit note: Cơ in host (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`).
- Needed: human acceptance of each operand (and, for any alias or subset question above, a decision whether it is in scope).

### c4 endpoints

**Status: EVIDENCE_AVAILABLE**

- Recorded: `direct_host_only` (the claim concerns stars in the named host palace only); AI audit note: Same palace (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`).
- No span was found to depend on opposite palace, day/night or year branch (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:39`).
- Needed: human acceptance of the endpoint set.

### c5 modifiers

**Status: EVIDENCE_PARTIAL**

- Recorded limitations: `literal_source_opening_annotation_only`, `direct_host_only`, `not_a_standalone_star_predicate`, `cohost_branches_preserved_not_evaluated`, `not_an_integrated_palace_judgment`, `not_a_whole_chart_judgment`, `natal_star_section_retained_not_imported_as_palace_conditions`, `not_a_brightness_change`, `source_brightness_not_engine_equivalence`, `not_a_verified_life_event`, `no_public_release`, `mao_dau_cohost_distinction_retained_not_evaluated`, `not_a_property_prediction` (`docs/knowledge/interpretation-claims.json:546`).
- Unevaluated items per the parallel semantic audit: Four co-host clauses are unevaluated: Cự Môn 22 (Mão 12, Dậu 10), Thiên Lương 16, Thái Âm 12; the span has no tail. (`claude/claim-semantics-08-14:docs/engineering/quality/claim-semantics/CLAIMS_08_14.md:78-85`). Counts are AI audit readings; "host-palace reading" assumes the adverse-star particle reaches the host palace only.
- Earlier checklist note: Mão/Dậu split of Cự branch (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`). Engine brightness label of the host star (not source brightness): M 38, Đ 34, V 8, H 12 (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:53`).
- Needed: accepted modifier semantics, or an explicit scopedOut entry. Silence in the source is not an accepted exclusion (TPL-C7 template :42).

### c6 exclusions

**Status: HUMAN_DECISION_REQUIRED**

- AI audit note: Co-host branches 50/92 (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`).
- Measured context (engineering cohort, 1152 charts): fires 92; predicate vs literal clause: As #8; hits with any of the six adverse stars in host: 49/92 (no adverse tail in span); co-host with own clause: **Cự 22 (Mão 12 favourable, Dậu 10 adverse)**, Lương 16, Thái Âm 12 (50/92); none 42 (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:53`).
- Inference/harm-risk note (description only): Leaving ancestral property / founding anew; disclaims property prediction; 10/92 hits fall on an adverse Dậu co-host branch; severity Low–medium (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:94`).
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
| scope.sourceId / editionId | `ziwei-quanshu-iztro-transcription` / `iztro-juan2-2f00e2ab0c80` |
| scope.profileId | `quanshu-iztro-2f00e2ab` |
| scope.subject | `interp-quanshu-dien-trach-thien-co-host`, locator `juan2/田宅宮/天機`, palace `dien_trach` |
| scope.wordingRef | locator `juan2/田宅宮/天機`; file `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-thien-co-span.txt`; sha256 `4aeb0c94263499259240be3230a90c6aa9227135c49131029c638d834fadecdd`; length 48 chars (LF-normalised). Product wording (separate): sha256 `2e86d4a925be056009cb346b566e539650374c9b9637fad04608bb8634cc623e`, length 244 chars |
| scope.scopedOut[] | NOT DECIDED. Candidates for the panel to consider, taken from recorded limitations: `literal_source_opening_annotation_only`, `direct_host_only`, `not_a_standalone_star_predicate`, `cohost_branches_preserved_not_evaluated`, `not_an_integrated_palace_judgment`, `not_a_whole_chart_judgment`, `natal_star_section_retained_not_imported_as_palace_conditions`, `not_a_brightness_change`, `source_brightness_not_engine_equivalence`, `mao_dau_cohost_distinction_retained_not_evaluated`, `not_a_property_prediction` |
| prerequisites.ownerDecisionRecordIds[] | none exist |
| prerequisites.readingRecordIds[] | none exist |
| prerequisites.missingPrerequisites[] | scope decision, HW3-C-08, HRP-01, PANEL-APPOINT, TPL-PANEL, TPL-COI, TPL-DIST (outcome would be DEFER_PENDING_EVIDENCE while any is missing; template :34) |
| operand rows (§4) | operand list in c3 above; every decision cell blank |
| panel, votes, outcome | blank; to be completed by humans only |

### c8 provenance and rights (state as recorded; no legal conclusion)

**Status: EVIDENCE_PARTIAL**

- Provenance: span/context digests re-hash to the recorded values; reviewers: `docs/knowledge/research/juan2-palace/foundational-single-star-packet/review-a.json` (decision :66), `docs/knowledge/research/juan2-palace/foundational-single-star-packet/review-b.json` (decision :76).
- Review independence is per batch, not per claim (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:34`); these are AI reviews, not c7/c9 evidence (IND-01).
- Rights as recorded: the repository MIT notice and a separate all-rights-reserved footer conflict and are unresolved (`docs/knowledge/sources.json:248`; `docs/engineering/quality/INTERPRETATION_READINESS.md:78`–80). No rights holder is resolved in the record; the state stays UNKNOWN. Owner tension D-R6-11 (inherited advice not to display the transcription vs claims built from it) is recorded at the same place.
- Longest Han run in the claim wording field: 0.
- Needed: owner rights record (R-B2) for any text that is displayed; this package does not provide one.

### c9 independent cases (what a designer needs; no case is proposed here)

**Status: EVIDENCE_MISSING**

- No c9 record exists. No human designer is engaged. Model-derived fixtures exist for Juan2 claims (`docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json:37`) but are not c9 cases; under IND-05 the designer must not see them or any researcher example before submitting (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:47`; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:33`).
- Design cannot start until the panel has accepted the operands (TPL-C9 :33). Each case then needs a TPL-REACH confirmation by a different person.
- **Designer-safe material** (give only this section and the c2 locators to a designer, after panel acceptance):
  - Required case kinds under the standard: at least one positive, one negative, and every required boundary partition or a reason it does not apply (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:14`).
  - Dimensions that can vary in a case, taken from the panel-accepted c3 operands: each operand in the c3 list (host palace, each named star, branch where listed).
  - Source-defined partitions to look for in the source text itself: modifier or clause transitions the panel keeps in scope (see c5 and c10; whether a transition is source-defined is for the designer and panel, not this package).
  - Scope items whose in/out status the panel must fix first, because they decide whether a case is a negative or out of scope: Co-host branches 50/92 (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:69`).
  - Conventions every case depends on, each tied to an owner record or open decision: birth-year stem boundary TP-03 (matters especially for stem-bound claims), leap month TP-04, 子 hour and day/night TP-05, temporal boundary HW3-C-10 (`docs/knowledge/research/human-review-preparation-v1/human-review-protocol/PROCESS.md:202-203`, :210). All are owner-pending; none is decided.
  - Boundary kinds to label: SOURCE_DEFINED_PARTITION, CONVENTION_PARTITION, PROFILE_MISMATCH, MALFORMED_OR_UNKNOWN_METADATA (TPL-C9 :52). A convention partition is never filed as source-defined.
  - Unsatisfied predicate versus missing metadata must be stated per negative (TPL-C9 :50).
- **Not for the designer (LEAD/panel only):** cohort hit counts, fixtures, researcher notes in the audit, and the c6 measurements above.
- Independence: designer is a human who did not write or edit this scope's research packets, did not implement or run the candidate, and is not a voting panel member for this scope (IND-02 to IND-06; `docs/engineering/quality/SOURCE_REVIEW_PREP.md:33`).

### c10 ambiguity resolution

**Status: HUMAN_DECISION_REQUIRED**

- Ambiguities recorded by the AI audit: Opening vs co-host precedence (`docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:117`).
- Open items carried in readiness: As #8; Mão/Dậu cohost distinction (`docs/engineering/quality/SOURCE_REVIEW_PREP.md:62`).
- Parallel AI semantic audit classification (an analysis label, not a review outcome): SEMANTICALLY_ALIGNED (`claude/claim-semantics-08-14:docs/engineering/quality/claim-semantics/CLAIMS_08_14.md`; summary table).
- Needed: for each predicate-affecting ambiguity, the panel records whether it is bounded by an operand decision or scopedOut entry, or remains open (TPL-C7 optional `c10Bounding`, template :51). Recording that does not score c10.

## 3. Evidence index (all cites used)

- Claim record: `docs/knowledge/interpretation-claims.json:516`–563
- Decision record: `docs/knowledge/interpretation-decisions/juan2-foundational-dien-trach-thien-co.json`
- Review files: `docs/knowledge/research/juan2-palace/foundational-single-star-packet/review-a.json` (decision :66), `docs/knowledge/research/juan2-palace/foundational-single-star-packet/review-b.json` (decision :76)
- Packet files: span `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-thien-co-span.txt`, context `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-thien-co-context.txt`, full section `docs/knowledge/research/juan2-palace/foundational-single-star-packet/dien-trach-full-section.txt`, execution `docs/knowledge/research/juan2-palace/foundational-single-star-packet/execution.json`, review bundle `docs/knowledge/research/juan2-palace/foundational-single-star-packet/review-bundle.json`
- Preparation rows: `docs/engineering/quality/SOURCE_REVIEW_PREP.md:62`; `docs/engineering/quality/INTERPRETATION_READINESS.md:54`; audit `docs/engineering/quality/CLAIM_QUALITY_AUDIT.md:27` (provenance), :53 (applicability), :94 (risk), :117 (checklist)
- Standard: `docs/knowledge/research/knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md:13`–22 (as cited at `docs/engineering/quality/SOURCE_REVIEW_PREP.md:9`)

