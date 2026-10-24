# Contextual stars v2: reclassification, classical claims and V2 specs

Successor research packet for Contextual Interpretation V2 ([plan](../../../planning/CONTEXTUAL_INTERPRETATION_V2_PLAN.md)), governed by the [interpretation and editorial policy](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (owner decision OD-INTERP-01). It is additive. The frozen [contextual-stars-v1](../contextual-stars-v1/README.md) packet is an immutable input and is never edited.

**What it is not.** Research data only. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED`, rights-cleared or releasable. A classification describes evidence and encodability, never permission to publish. Every candidate built from this packet stays disabled and WITHHELD. A `publicationRestriction` flag tells release reviewers that an existing kin, health, longevity or fertility restriction applies; it is not a research exclusion.

## Layers

| Layer | File | Content |
| --- | --- | --- |
| A, classical claim | `CLAIMS.json` (`b3.contextual-claims/1`, Worker A) | What the source says: claim, polarity, strength, categories, stated conditions and exceptions, attribution, disputes, locators |
| B, applicability | `SPECS.json` and `SPECS.md` (`b3.contextual-specs/2`, Worker B) | Classified candidates with deterministic conditions, exclusions, groups and disabled engine entry drafts. Covers Tử Vi, Thiên Phủ and Thiên Đồng |
| C, Vietnamese | `inputs/editorial-vi.json` and `EDITORIAL.md` | A faithful Vietnamese rendering of each encodable candidate: polarity, conditions, exceptions, disputes and attribution |
| Audit | `RECLASSIFICATION.json` and `.md` (`b3.contextual-reclassification/1`) | All 59 V1 exclusions, each with its classical meaning, conditions, evidence, revised classification and whether the V1 reason was a topic |
| Audit | `EDITORIAL_AUDIT.md` | Where the V1 Vietnamese softened, omitted, generalised or overstated a reading |
| Checks | `validate-contextual-stars-v2.mjs` and `.test.mjs` | Read-only integrity checks and their tests |

## Vocabulary

- **Classification** (policy §3): `ELIGIBLE_CONTEXTUAL_CANDIDATE`, `CONDITIONAL_CANDIDATE`, `SOURCE_DISPUTED`, `OPERAND_BLOCKED`, `EVIDENCE_INSUFFICIENT` or `POLICY_RESTRICTED_FROM_PUBLICATION`. The reclassification adds `UNCHANGED_DUPLICATE` for exact duplicates of an existing withheld claim.
- **Polarity:** `TRADITIONAL_FAVOURABLE`, `TRADITIONAL_UNFAVOURABLE`, `MIXED` or `TRADITIONAL_NEUTRAL`. Neutral covers sibling counts and bare age statements.
- **Brightness:** not approved. Under C-STRICT a source's own seat grade may be recorded as a `sourceSeatGrade` fact with `approved: false`. It never decides a result.

## What the validator checks

- Every locator and source-file digest is recomputed. A locator without a hash is malformed.
- Every V1 exclusion is reclassified exactly once, and only V1 exclusions are.
- Only the policy vocabulary is used, and no topic code serves as a classification.
- `publicationEligibility` stays `WITHHELD`, and unapproved seat grades stay unapproved.
- Claims name known candidates, carry attribution and use the polarity vocabulary.
- Spec candidates: ids, classes, disabled drafts identical to the candidate trees, and no draft for blocked classes.
- No granting values, and no Han run longer than 4 characters.
