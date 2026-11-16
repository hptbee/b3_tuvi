# OD-REV-CLAIMS-02: main-library structured-claim corrections in per-record revisions

- **Status:** engineering / release-governance specification implemented under the owner's campaign instruction (2026-11-16, *"Complete the final 3 general major stars (14/14)"* / *"Implement a governed structured-field correction path"*).
- **Recorded by:** Antigravity Orchestrator, an AI agent. This document does not claim a new human-signed key or fabricate any human approval; repository acceptance rests on the reviewed pull request to `main`.

## Problem

Under `b3.star-record-revisions/1`, `star-library-v2` per-record revisions previously allowed only `summaryVi`, `explainerVi`, `limitationsVi`, and `themeLabelsVi`. For the final three withheld general Chính Tinh records (`thai_duong`, `thai_am`, `thien_luong`), the `.r1` prose revisions in `REVISIONS-3.json` resolved prose defects identified in the initial raw-digest AI rejections (`81e5229ab2ac`, `8ffde51a350a`, `9fcb8e8ac489`), but could not correct conflicting structured fields baked into the frozen `STAR_LIBRARY.json` packet:

1. Outdated `attributes.governs.otherVi` text still claiming kinship/gender symbolism was withheld (contradicting revised prose on `thai_duong` and `thai_am`), or alluding to an uncommitted external `WS1` witness and verification status wording (`thien_luong`).
2. `themes[].polarity` values (`wealth_and_property` on `thai_am`, `weighty_refined_bearing` on `thien_luong`) flagged by independent reviewers as `neutral` despite clearly favourable source lines.
3. Uncommitted external `WS1` dispute entries (`disputedReadings` / `externalWitnesses` / `sourceCorrections`) and obsolete `editorial.disputeNotes` / `gaps` entries contradicting the revised entry.

Re-assembling `STAR_LIBRARY.json` would change the digests of all 14 stars, including the 11 already `RELEASED` general stars.

## Decision

Extend `PATCH_KEYS` in `backend/src/knowledge/stars/recordRevisions.js` to allow `claimsPatch` on `star-library-v2` revisions, governed by `applyMainClaimsPatch` with a strict allowlist (`MAIN_CLAIMS_PATCH_KEYS`):

1. **`governsOtherVi`** (non-empty string, `isSafeText(..., 400)`, differing from base `attributes.governs.otherVi`): updates `attributes.governs.otherVi`. Requires existing `attributes.governs` with cited `evidence` locators listed in `rev.citationsUsed`.
2. **`themePolarities`** (non-empty object mapping existing `theme.key` values to `'neutral' | 'favourable' | 'cautionary'`, differing from current polarity): updates `themes[].polarity`. Requires each targeted theme's cited `evidence` locators to be listed in `rev.citationsUsed`.
3. **`disputeNotes`** (non-empty object mapping existing keys of `editorial.disputeNotes` to `null` to delete an obsolete note, or a non-empty `isSafeText(..., 600)` string differing from current `textVi`): updates internal `editorial.disputeNotes`.
4. **`dropExternalDisputes`** (`true` only): removes `disputedReadings` entries that rely on `externalEvidence` (never committed-source disputes), removes `externalWitnesses` blocks from `sourceCheck`, and removes `missing_alternative` `sourceCorrections` entries for external uncommitted witnesses.
5. **`gaps`** (non-empty strict ordered subset of existing `record.gaps`): prunes obsolete withheld-topic or uncommitted-external-witness notes without inventing new gap claims.

When a `star-library-v2` revision carries `claimsPatch`, `motivatedBy` may cite either the revision's immediate `base.contentDigest` rejection or an ancestor rejection digest recorded earlier in the same star's revision chain (so `.r2` can complete the structured fixes deferred by `.r1` on the basis of the recorded raw-digest rejection).

## Invariants preserved

- `docs/knowledge/research/star-library-v2/STAR_LIBRARY.json` and `REVISIONS-1.json`..`REVISIONS-4.json` remain completely immutable.
- All 11 previously `RELEASED` general Chính Tinh records remain byte-identical.
- Supporting star revisions (`supporting-stars-v1`) continue through `applyClaimsPatch` (`OD-REV-CLAIMS-01`) unchanged.
- Every validation failure fails closed (`REVISION_CLAIMS_NOT_ALLOWED`, `REVISION_CLAIMS_INVALID`, `REVISION_REPORT_MISMATCH`) and withholds the library.
- Every revised record produces a new `contentDigest`, remains `WITHHELD` (`AI_NO_DECISION`), and requires a fresh independent AI editorial review (`claude-opus-5-5` / `b3-release-policy/3`) bound to the new digest before publication.
- `sourceAuthentication` and `rights` remain `UNRESOLVED`.
