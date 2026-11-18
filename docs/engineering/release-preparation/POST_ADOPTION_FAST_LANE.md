# Post-Adoption Fast Lane Runbook (`KA-03`: Anti 2 -> Anti 1)

> **Status:** `PREFLIGHT_INFRASTRUCTURE_READY` (`publication: "WITHHELD"`, `registeredInV3Release: false`).
> All four supporting contextual contracts (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`) remain `DRAFT_PENDING_LEAD_SELECTION` / `INERT` under live `AUTHORITY_V2` until explicit Owner adoption merges to `main` and advances `V3_DOMAIN_AUTHORITY_V2_BASE`.

## 1. Purpose & Governance Boundary

[scripts/release/preflight-supporting-batches.mjs](../../../scripts/release/preflight-supporting-batches.mjs) implements the **Anti 2 -> Anti 1** fast-lane preflight and review-package builder specified in `KA-03` of [THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md).

Strict separation of gates is enforced at all times:

1. **Source & Rights Provenance (`UNRESOLVED`):** Every candidate must bind an LF-normalized source file and line/span SHA-256 digest on disk while explicitly preserving `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.
2. **Semantic & Witness Preflight (`Anti 2`):** Validates `p2Unit` decision keys, `FORBIDDEN_BRIGHTNESS_5`, mandatory `selfExclusionDisclosure`, live `AUTHORITY_V2` fail-closed `UNRESOLVED` behavior, and cached `ENGINE_CAST` structural witness consistency (`OFFLINE_STRUCTURAL_WITNESS_CONSISTENCY_NOT_AUTHORITY`, `promotionAuthorized: false`).
3. **Domain Contract Authority (`Owner`):** Promotion readiness (`promotionAuthorized: true`) is **never** granted by a caller flag, plain object, boolean, `Set`, or `SIMULATED_ADOPTION_TEST_ONLY` capability. Only a genuine frozen capability loaded via `loadPublishedDomainAuthority` and verified by `inspectAuthority` + `activeDecisions` can unlock `authorityUnlocked`.
4. **Independent Editorial Review & Canonical Registration (`Anti 1`):** Even when `promotionAuthorized === true`, the output package (`b3.anti1-supporting-review-package/1`) keeps `publication: "WITHHELD"`, `registeredInV3Release: false`, and `interpretationAllowed: false`. Only **Anti 1** runs official `b3-release-policy/3` AI editorial verification ([RELEASE_GOVERNANCE_V2.md](../../tuvi/RELEASE_GOVERNANCE_V2.md)) and updates [v3-release.v1.json](../../../backend/src/knowledge/v3Release/v3-release.v1.json).

## 2. Supported Input Formats

`preflight-supporting-batches.mjs` accepts one or more `--input <path>` files across both schemas:

- **Wave 5 Release Batch (`b3.supporting-wave5-release-batch/1`):** `candidates[]` carrying `sourceProvenance` (`filePath`, `line`/`lineSpan`, `lineSha256`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`), 8-field `editorial`, `conditionsAndExceptions.p2Unit` (+ `selfExclusionDisclosure`), `witnesses.engineCastControls` (+ `expectedStatuses`), and `releaseEligibility` (`publication: "WITHHELD"`, `registeredInV3Release: false`).
- **Prepared Cohort Packages (`cohorts[]`):** Legacy Wave 3–15 cohort bundles such as [wave15-prepared-cohorts.json](./supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json).

## 3. Six Mandatory Preflight Gates

| Gate | Enforcement Summary | Representative Failure / Conflict Codes |
| --- | --- | --- |
| **1. Genuine `AUTHORITY_V2`** | Loads `loadPublishedDomainAuthority(repoRoot)` and checks `inspectAuthority(cap)` (`adopted === true`, `simulated === false`, `OWNER_ADOPTION` / `OWNER_ADOPTION_V1_V2`). Rejects booleans, plain objects, `Set`s, `Array`s, unfrozen objects, and simulated capabilities. | `FORGED_OR_INVALID_AUTHORITY_REJECTED` |
| **2. Source, Rights & Quarantine** | Verifies LF file + line/span SHA-256 digests on disk; enforces `sourceAuthentication === "UNRESOLVED"` and `rights === "UNRESOLVED"`; blocks raw Tân Biên / external PDF text under [OD-SRC-TB-01](../../planning/adoption/OD-SRC-TB-01.decision.md) and Class D modern copyrighted commentary. | `SOURCE_LINE_SHA256_MISMATCH`, `SOURCE_AUTHENTICATION_MUST_BE_UNRESOLVED`, `RIGHTS_STATUS_MUST_BE_UNRESOLVED`, `OD_SRC_TB_01_RAW_TEXT_FORBIDDEN`, `CLASS_D_MODERN_COPYRIGHTED_FORBIDDEN` |
| **3. Vietnamese Editorial Policy** | Validates all 8 fields (`paragraphs`, `conditionVi`, `exclusionVi`, `cautionVi`, `detailVi`, `relationNoticeVi`, `attributionVi`, `sourceDisclosureVi`) per [INTERPRETATION_EDITORIAL_POLICY.md](../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md): zero Han (`/[\u4e00-\u9fff]/`), zero internal code leaks, `personalPredictionHits === []`, [OD-H5-SCOPE-01](../../planning/adoption/OD-H5-SCOPE-01.decision.md) notices (`phu_mau`, `tu_tuc`), and `J2:604` notice (`tu_tuc`). | `EDITORIAL_HAN_LEAK`, `EDITORIAL_INTERNAL_CODE_LEAK`, `EDITORIAL_PERSONAL_PREDICTION_HIT`, `SECTION_SCOPE_NOTICE_MISSING`, `J2_604_NOTICE_MISSING` |
| **4. Semantic & Cached Witnesses** | Validates `SUPPORTING_REACHABLE_DECISION_KEYS`, `FORBIDDEN_BRIGHTNESS_5` (`hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`), `selfExclusionDisclosure`, live `AUTHORITY_V2` fail-closed `UNRESOLVED`, and cached (`<1s` for 99 cohorts) offline `ENGINE_CAST` witness completeness. | `FORBIDDEN_BRIGHTNESS_5_VIOLATION`, `SELF_EXCLUSION_DISCLOSURE_MISSING`, `LIVE_AUTHORITY_DID_NOT_FAIL_CLOSED`, `MISSING_POSITIVE_MATCH_WITNESS`, `MISSING_NEGATIVE_WITNESS` |
| **5. Duplicate & Conflict Detection** | Detects duplicate `unitId`s, exact `v3-release.v1.json` `unitId` collisions, `REGISTERED_WITHHELD` cell overlaps (`loc_ton:dien_trach`), `RELEASED` cell overlaps (`dia_kiep:menh`), `mutualExclusionGroup` collisions, and non-disjoint candidates on the same `cell + sourceLine` (e.g. `P2:loc_ton:dien_trach:2` vs `:4` on `J2:783`). | `DUPLICATE_UNIT_ID_IN_BATCH`, `V3_RELEASE_UNIT_ID_COLLISION`, `V3_REGISTERED_WITHHELD_CELL_OVERLAP`, `V3_RELEASED_CELL_OVERLAP`, `MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT`, `NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT` |
| **6. Deterministic Anti-1 Package** | Emits canonical key-sorted `b3.anti1-supporting-review-package/1` with `packageSha256`, grouped `contractSubsets` (exact prerequisite-closed decision sets, unit/cell/source counts), `publication: "WITHHELD"`, and `registeredInV3Release: false`. | Deterministic `packageSha256` |

## 4. CLI Usage & Exit Codes

```bash
# Pre-adoption structural, editorial, witness & conflict check (defaults to Wave 15 cohorts):
node scripts/release/preflight-supporting-batches.mjs

# Multi-input JSON preflight + deterministic Anti-1 review package output:
node scripts/release/preflight-supporting-batches.mjs \
  --input docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json \
  --json

# Post-adoption gate (exits 0 ONLY when live AUTHORITY_V2 genuinely unlocks all required decisions):
node scripts/release/preflight-supporting-batches.mjs \
  --input <wave5-release-batch.json> \
  --require-active-authority \
  --json
```

- **Exit `0`:** `preflightValid === true` (zero validation errors, zero conflicts) and either `--require-active-authority` was omitted or `promotionAuthorized === true`.
- **Exit `1`:** Validation error, conflict, malformed input, or rejected CLI/authority flag.
- **Exit `2`:** `--require-active-authority` was specified and `promotionAuthorized === false` (e.g., `BLOCKED_AWAITING_OWNER_ADOPTION` or `BLOCKED_EXTRA_UNRESOLVED_OPERANDS`).

## 5. Fast-Lane Handoff Sequence After Owner Adoption

1. **Owner Adoption Merge (`main`):** Owner merges `AUTHORITY_V2.scope-002` (or subset), adopted `MDC-SUP*` decision record(s), `adoptionPins.v2.json`, and the reviewed `V3_DOMAIN_AUTHORITY_V2_BASE` pin update in `v3Runtime.js`.
2. **Subset Selection & Preflight (`Anti 2`):** Select only clean-evaluatable batches whose `contractSubsets[].requiredDecisions` are 100% active on the new `V3_DOMAIN_AUTHORITY_V2_BASE` and free of `V3_*_CELL_OVERLAP` / `NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`. Run with `--require-active-authority --json` and verify exit code `0` (`promotionStatus: "READY_FOR_ANTI1_EDITORIAL_REVIEW"`).
3. **Editorial Verification & Registration (`Anti 1`):** Anti 1 ingests the `packageSha256`-bound review package, executes official registered AI reviewer passes under `b3-release-policy/3`, reconciles any superseded `REGISTERED_WITHHELD` records (such as `P2:loc_ton:dien_trach:1`), and performs serialized canonical registration in `v3-release.v1.json`.
