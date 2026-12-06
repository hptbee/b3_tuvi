# Level-C Controlled Derived Supporting-Star Inference (`139` Cells — `NON_CANONICAL_PRIVATE_RESEARCH`)

> [!IMPORTANT]
> **FAIL-CLOSED GOVERNANCE LOCK (`INERT` PRIVATE RESEARCH ONLY):**
> - `status: "INERT"` | `canonicalStatus: "NON_CANONICAL_PRIVATE_RESEARCH"` | `inert: true` | `servingEligible: false`
> - `regime: "derived_rule"` | `explicitRulePresent: false` | `proseFabricated: false`
> - `ownerDecisionRequired: "OD-SUP-DERIVED-01"` (`odSupDerived01Adopted: false`) | `pilotDecisionId: "MDC-LEVEL-C-DERIVED-PILOT-01"`
> - `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `publicExposure: false`
> - `publicV3CountDelta: 0` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - **Inference Engine:** [`levelCSupportingInference.js`](../../../../backend/private/integrationHub/levelCSupportingInference.js) (re-exported via [`controlledDerivedSupportingPilot.js`](../../../../backend/private/integrationHub/controlledDerivedSupportingPilot.js))
> - **Batch Evaluator & Tests:** [`batch-evaluate-139.mjs`](./batch-evaluate-139.mjs) | [`batch-evaluate-139.test.mjs`](./batch-evaluate-139.test.mjs) | [`controlledDerivedSupportingPilot.test.mjs`](../../../../backend/test/controlledDerivedSupportingPilot.test.mjs)

---

## 1. Scope & Epistemic Architecture

Under [`supporting-phase-de-reconciliation-and-triage.v1.json`](../supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json) and [`acquisition-and-recovery.v1.json`](../supporting-open-source-acquisition-and-recovery/acquisition-and-recovery.v1.json), **`139`** `NO_SOURCE` supporting-star cells across **`18`** supporting stars belong to `GENERAL_GLOSS_OR_FORMULA_ONLY` (`cells139Digest = f67e0e5ed0f39b496617d7946b11bea0df658fca51b9979d37f90e98b131ea07`).

The Level-C inference engine evaluates any real server-cast chart (`normalizedChartCastOf` / `castLocalChart` / validated birth input) for `(starId, palaceId)` with strict fail-closed invariants:

1. **Spoof & Authority Gate:** Rejects proxies, prototype pollution, non-plain structures, and any spoofed authority, serving, or `OD-SUP-DERIVED-01` / `MDC-LEVEL-C-DERIVED-PILOT-01` adoption flag (`BLOCKED_PUBLIC_SERVING_ASSERTION`).
2. **Canonical Contextual Precedence:** Evaluates `v3Runtime` first. If a canonical contextual reading exists and applies on the chart, Level-C derived inference abstains (`DEFERRED_TO_CANONICAL_CONTEXTUAL`, `derivedFallbackBlocked: true`) and never replaces canonical contextual output.
3. **`general_released` Gate:** Verifies via `supportingStarRelease` that `supporting-stars-v1.<starId>` is `publication.state === 'released'` and passes `supportingReleaseContentProblems` + `contentDigestOf`. Missing or unreleased general records fail closed (`BLOCKED_GENERAL_STAR_NOT_RELEASED`).
4. **Palace & Tam Phương Tứ Chính Major-Star Context:** Inspects target palace occupancy (`voChinhDieu` / occupying Major stars — keeping `"governs" !== "occupies"`), `tam_hop` (2 palaces), and `doi_cung` (`xung_chieu`), plus all `RELEASED` Major-star V3 interpretations on those palaces.
5. **Structured Non-Canonical Output Only:** Emits `basis: ["general_released", "palace_function", "major_star_context"]`, exact cited `generalUnit` and `releasedMajorUnits` digests/IDs, supporting-star polarity/nature without numeric scoring or polarity netting, and `proseFabricated: false`.

---

## 2. Deterministic 139-Cell Batch Readiness Summary

Evaluated across `20` real server-cast witness charts from [`supporting-948-reachability-verification.v1.json`](../supporting-948-reachability-verification/supporting-948-reachability-verification.v1.json):

| Metric | Observed Value |
| :--- | :--- |
| `schema` | `b3.private-level-c-139-batch-evaluation/1` |
| `canonicalStatus` | `NON_CANONICAL_PRIVATE_RESEARCH` |
| `totalCells` / `evaluatedCells` / `readyCells` | `139` / `139` / `139` |
| `failedCells` / `crashes` | `0` / `0` |
| `deterministic` | `true` |
| `uniqueStarsCovered` | `18` |
| `palacesCoveredCount` | `12` |
| `uniqueWitnessChartsUsed` | `20` |
| `voChinhDieuTargetCellsCount` | `16` |
| `cellsWithReleasedMajorContextCount` | `43` |
| `totalReleasedMajorCitationsCount` | `59` |
| `publicV3CountBefore` / `publicV3CountAfter` / `publicV3CountDelta` | `270` / `270` / `0` |
| `cells139Digest` | `f67e0e5ed0f39b496617d7946b11bea0df658fca51b9979d37f90e98b131ea07` |
| `batchDigest` | `05855662a1a7ec29e781ef88b0677b96621632d3998edcc35f8a3bfb0b0defe1` |

---

## 3. Verification Commands

```bash
node docs/engineering/release-preparation/supporting-level-c-derived-inference/batch-evaluate-139.mjs --json
node --test docs/engineering/release-preparation/supporting-level-c-derived-inference/batch-evaluate-139.test.mjs
node --test backend/test/controlledDerivedSupportingPilot.test.mjs
```
