# `P6C-T007B` Atomic Consumer Checklist & Negative-Control Test Matrix (`MDC-LEVELC/2`)

> [!IMPORTANT]
> **STATUS: `INERT / STAGED — NOT ACTIVE`**
> Do **not** execute any item below until **both** `Adoption PR A` (registering `OWNER-DELEGATION-2026-12-26`, real `#issuecomment-` permalink, `AUTHORITY_V2.scope-NNN.json`, `MDC-LEVELC/2`, and `adoptionPins.v2.json`) and `Base-Move PR B` (advancing `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js`) are merged onto `origin/main`.

---

## 1. Exact Post-Base-Move Backend & Frontend Consumers (`9` Required Files)

Every path below has been verified to exist on disk at commit `bd18a9b4107f5962c2fc6202a02a460bbcb41740`:

### Backend (`3` Files)
- [ ] [`backend/src/knowledge/v3Release/v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js)
  - Extend `DERIVED_DECISION_KEYS` (or separate fallback decision key set) to recognize `MDC-LEVELC/2` (`SUP-LEVELC-DFR/2`).
  - Replace unconditional `hasExplicitStar ? rawMatches.filter(r => !isDerivedRecord(r)) : rawMatches` with two-stage evaluation:
    1. Evaluate all explicit single-star records (`!isDerivedRecord(r) && !isFormationRecord(r)`) and all `formation_peer` records (`isFormationRecord(r)`).
    2. Trigger `derived_fallback` evaluation **strictly** when `explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')`.
    3. Emit typed `regime: 'derived_fallback'` on served fallback items (never `'derived_rule'` or `'explicit_rule'`).
    4. Preserve `isFormationRecord` / `formation_peer` non-suppression (`F-06`) and VCD `menh` anchor-star restrictions (`starInPalace === false` never fires `derived_fallback`).
- [ ] [`backend/src/knowledge/v3Release/v3Revisions.js`](../../../../../backend/src/knowledge/v3Release/v3Revisions.js)
  - Register successor revision entries / QA-finding links as needed for the `39` re-authored `:1` cards (`37` shadowed + `2` `EXP-4`, avoiding double AI review with `P7B-T002`) under new digests, preserving frozen prior reports and zero silent overwrite.
- [ ] [`backend/src/knowledge/v3Release/v3ChartReadings.js`](../../../../../backend/src/knowledge/v3Release/v3ChartReadings.js)
  - Classify `r?.regime === 'derived_fallback'` alongside `'derived_rule'` in `supportingSummary.derivedCount` (or an explicit additive count if schema-versioned) without misclassifying fallback items as `'explicit_rule'`, and preserve `formation_peer` filtering/coexistence (`individualItems = (item.interpretations ?? []).filter(r => r?.regime !== 'formation_peer')`).

### Frontend (`6` Files)
- [ ] [`frontend/src/tuvi/v3PublicInterpretations.js`](../../../../../frontend/src/tuvi/v3PublicInterpretations.js)
  - Extend the strict regime allowlist on exact-key DTO validation from `['explicit_rule','derived_rule']` to include `'derived_fallback'` (`['explicit_rule','derived_rule','derived_fallback']`). Keep strict exact-key rejection and `isSafePublicText` checks intact.
- [ ] [`frontend/src/tuvi/chartReadings.js`](../../../../../frontend/src/tuvi/chartReadings.js)
  - Extend `SUPPORTING_REGIMES` from `new Set(['explicit_rule','derived_rule'])` to include `'derived_fallback'`, and update `entry.regimes.length` upper bound from `2` to `3` (matching `explicit_rule`, `derived_rule`, `derived_fallback` uniqueness check).
- [ ] [`frontend/src/tuvi/epistemicBadges.js`](../../../../../frontend/src/tuvi/epistemicBadges.js)
  - Update `classifyV3Regime`, `partitionV3Readings`, and `badgeForV3Reading` to map `reading.regime === 'derived_fallback'` cleanly to the derived bucket / `EPISTEMIC_BADGES.controlled_derived` (never silently falling through to `'explicit'` / `classical_direct`).
- [ ] [`frontend/src/tuvi/readingLayers.js`](../../../../../frontend/src/tuvi/readingLayers.js)
  - Update the `item.regime === 'derived_rule'` tally branch (~line 1390) so `'derived_fallback'` is counted in `derivedCount` / `majorDerivedCount` / `supportingDerivedCount` (never miscounted as `explicitCount`).
- [ ] [`frontend/src/components/ElevenLayerReadingHub.jsx`](../../../../../frontend/src/components/ElevenLayerReadingHub.jsx)
  - Update `activeSupSummaryEntry.regimes.map(...)` (~line 736) so `reg === 'derived_fallback' || reg === 'derived_rule'` maps to `'controlled_derived'` (never falling through to `'source_conditional'`).
- [ ] [`frontend/src/components/ReleasedV3Readings.jsx`](../../../../../frontend/src/components/ReleasedV3Readings.jsx)
  - Switch strictly on typed `c.regime === 'derived_fallback'` (never prose parsing) to render plain-Vietnamese badge copy distinguishing fallback from uncovered `derived_rule` and direct `explicit_rule` (e.g., noting that explicit classical conditions for this cell do not apply on this chart, and this card is a controlled derived complement). Keep `c.regime === 'formation_peer'` rendering untouched.

### Additional Downstream Backend Audit Targets (`5` Files — `C-01` Misclassification Guard)
These `backend/src` modules inspect `regime === 'derived_rule'` (or `DERIVED_DECISION_KEYS`) and **must** be audited/updated atomically in `P6C-T007B` so `derived_fallback` is never silently defaulted to `'explicit_rule'` or `'classical_rule'`:
- [ ] [`backend/src/interpretation/deepStarPalaceInteractions.js`](../../../../../backend/src/interpretation/deepStarPalaceInteractions.js) (`L726`) — include `c.regime === 'derived_fallback'` in `isDerived` so fallback items are never added to `explicitCellKeys`.
- [ ] [`backend/src/interpretation/derivedMajorBasis.js`](../../../../../backend/src/interpretation/derivedMajorBasis.js) (`L103–L109`) — audit `derived_rule` vs `derived_fallback` basis classification consistency (prevent Major/Supporting drift).
- [ ] [`backend/src/interpretation/releasedSynthesisSections.js`](../../../../../backend/src/interpretation/releasedSynthesisSections.js) (`L200`, `L225`) — recognize `derived_fallback` / `MDC-LEVELC/2` decision keys in `ruleBasis` resolution instead of falling through to `classical_rule`.
- [ ] [`backend/src/knowledge/semantics/interpretationV3/temporalNatalOverlay.js`](../../../../../backend/src/knowledge/semantics/interpretationV3/temporalNatalOverlay.js) (`L27–L29`) — add `'derived_fallback'` to `regimeOf` allowlist and `DERIVED_DECISION_KEYS` so fallback items never default to `'explicit_rule'`.
- [ ] [`backend/src/time/sharedTemporalDisplay.js`](../../../../../backend/src/time/sharedTemporalDisplay.js) (`L517–L519`, `L685`) — add `'derived_fallback'` to `regimeOfEvidence`, `DERIVED_DECISION_KEYS`, and `derivedCitations` count so fallback items never default to `'explicit_rule'`.

### Test Suites to Update in `P6C-T007B` (`C-05`)
- [ ] [`frontend/src/tuvi/v3PublicInterpretations.test.js`](../../../../../frontend/src/tuvi/v3PublicInterpretations.test.js) (`L59`) — extend optional typed `regime` assertions to accept `'derived_fallback'` while still rejecting unknown regime strings.
- [ ] Backend/frontend consumer tests covering `v3ChartReadings.js`, `chartReadings.js`, `epistemicBadges.js`, `readingLayers.js`, `ElevenLayerReadingHub.jsx`, `ReleasedV3Readings.jsx`, and the `5` downstream `backend/src` audit targets above.

### Additional Governance/Contract Registration Files (`Adoption PR A` Only — Not `P6C-T007B`)
- `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js` (`OWNER-DELEGATION-2026-12-26`)
- `backend/src/knowledge/semantics/domainContracts/contracts.js` (`MDC-LEVELC/2`)
- `backend/src/knowledge/semantics/domainContracts/authorityV2.js` (`V2_SCOPE_EXTENSIONS`)
- `backend/src/knowledge/v3Release/v3Inputs.js` (`V3_V2_SCOPE_EXTENSIONS`)
- `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` (append-only pin)

---

## 2. Negative-Control & Happy-Path Test Matrix (Mandatory for `P6C-T007B`)

| Case ID | Explicit Record Outcome(s) | `formation_peer` Present? | Expected `derived_fallback` Served? | Expected Response `availability` / `regime` |
| :--- | :--- | :--- | :--- | :--- |
| **NC-01 (Happy Path)** | All `explicitResults` (`length >= 1`) are `conventionFree === true && result === 'DOES_NOT_APPLY'` | No | **YES** (if `:1` applies) | `released` with item `regime: 'derived_fallback'`, `undetermined: false` |
| **NC-02 (Mixed `DOES_NOT_APPLY` + `APPLIES`)** | One `DOES_NOT_APPLY`, one `APPLIES` / lifted `APPLIES_UNDER_CONVENTION` | No | **NO** | `released` with explicit item(s) only |
| **NC-03 (`EXCLUDED` — Convention-Free)** | Any record returns `conventionFree === true && result === 'EXCLUDED'` (alone or mixed with `DOES_NOT_APPLY`) | No | **NO** | `no_applicable` (if no explicit `APPLIES`), `undetermined: false` |
| **NC-04 (`undetermined` — Non-Empty Conventions)** | Any record returns `DOES_NOT_APPLY` or `EXCLUDED` with `conventions.length > 0` | No | **NO** | `not_evaluable` (if no explicit `APPLIES`) |
| **NC-05 (`undetermined` — Executor Null/Throw)** | Any record returns `null`, wrong `unitId`, or throws | No | **NO** | `not_evaluable` (if no explicit `APPLIES`) |
| **NC-06 (`CONTESTED` / `UNRESOLVED`)** | Any record returns `CONTESTED`, `UNRESOLVED`, or `NOT_EVALUABLE` | No | **NO** | `not_evaluable` (if no explicit `APPLIES`) |
| **NC-07 (`not_evaluable` Calendar)** | `certainty !== 'COMPUTED'` or invalid chart | Either | **NO** | `not_evaluable` |
| **NC-08 (`formation_peer` Coexistence — `F-06`)** | All `explicitResults` are convention-free `DOES_NOT_APPLY` | **YES** (applies) | **YES** (coexists) | `released` containing **both** `regime: 'derived_fallback'` and `regime: 'formation_peer'` (non-suppressing, zero netting) |
| **NC-09 (`formation_peer` Alone Does Not Trigger Fallback)** | `0` explicit single-star records (`authorizedExplicit.length === 0`) | **YES** (applies) | **NO** (`derived_rule`, not `derived_fallback`) | `released` containing `regime: 'derived_rule'` and `regime: 'formation_peer'` |
| **NC-10 (Frontend DTO & Badge Parity)** | Serialized `/api/released-interpretations/v3` & chart-readings DTO carrying `regime: 'derived_fallback'` | Optional | Accepted | `normalizeV3PublicInterpretations` & `normalizeChartReadings` succeed; `badgeForV3Reading` returns `controlled_derived`; `readingLayers` counts under `derivedCount`; `ElevenLayerReadingHub` maps badge to `controlled_derived`; `ReleasedV3Readings` renders fallback badge copy; unknown `regime` still fails closed (`invalid_response`) |
| **NC-11 (VCD `menh` Absent Anchor Star)** | `starInPalace === false` on VCD `menh` | **YES** (canonical anchor) | **NO** | Only `formation_peer` item eligible; `derived_fallback` never fires |
