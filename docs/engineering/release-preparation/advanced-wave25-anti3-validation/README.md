# Wave 25 Workstream E: Independent Validation of Anti 3 Wave 24 Engines (`E01–E10`)

- **Workstream:** `[Anti2][SchoolEvidence]` Wave 25 Workstream E (`E01–E10`, `P0/P1`)
- **Pinned Base SHA:** `ef398e6382d982b92acfb20c4f3b52db01718263`
- **Evaluated Anti 3 Wave 24 PRs:** `#1004`, `#1003`, `#1000`, `#1005`
- **Canonical Package:** [wave25-anti3-evidence-validation.v1.json](./wave25-anti3-evidence-validation.v1.json) (`2,061` lines `< 4,500`)
- **Pinned `packageSha256`:** `ec57484d6d50297ed74cd6f23a9bc9af29b44de48250fc950282f4ab1270165e`
- **Audit Reports:**
  - [FORMATIONS_AND_TUHOA_AUDIT_E01_E07.md](./FORMATIONS_AND_TUHOA_AUDIT_E01_E07.md) (`E01–E07`)
  - [SYNTHESIS_AND_GOLDEN_HANDOFF_E08_E10.md](./SYNTHESIS_AND_GOLDEN_HANDOFF_E08_E10.md) (`E08–E10`)
- **Deterministic Verifier & Test Suite:**
  - [verify.mjs](./verify.mjs)
  - [anti2Wave25Anti3Validation.test.mjs](../../../../backend/test/anti2Wave25Anti3Validation.test.mjs)

## Governance Locks (`21` Fail-Closed Locks)

- `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `registeredInV3Release: false`
- `interpretationAllowed: false`, `publicExposure: false`, `promotedToCatalog: false`, `runtimeActivated: false`
- `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`
- `winnerProfileId: null`, `decisionOutcome: "AI_NO_DECISION"`, `definiteFutureEventPredictionsAllowed: false`
- `scoring: "NONE"`, `netting: false`, `universalPrecedence: null`

## Deliverable & Finding Highlights (`E01–E10`)

1. **`E01` (`combo_22` D-3 bypass — OPEN DEFECT REPRODUCED):** `#1004` left [`operatorsBasicExt.js`](../../../../backend/private/formationsV3Ext/operatorsBasicExt.js) untouched. On live witness `1975-03-14 h=22 gender=1` (`Ất`) with D-3 closed, `evaluateTreeV3Ext`, `evaluateRelativeOffsetBranchLeaf`, `WF12-08`, `evaluateWm22Combo22ThienTuongFlankCanonical`, and `integrationHub` (`includeWave24Reconciliation: true`) still match `hoa_loc` via `relative_offset_branch` / unguarded `hoa_loc` checks (public `formationsV3` does not support `EXT-07` and stays closed).
2. **`E02` (`combo_46` AST/procedural parity — VERIFIED FIXED):** `#1004` raised `guardSafePlainData` in [`evaluateExt.js`](../../../../backend/private/formationsV3Ext/evaluateExt.js) L909 (`maxDepth: 24, maxNodes: 2048`) and aligned `WF16-07` in [`wave16FormationsExt.js`](../../../../backend/private/trungChau60/wave16FormationsExt.js) L3376 to `getTptcStarIds`. Verified `100%` parity across all `5` geometry classes (`SAME_PALACE`, `TRINE_ONLY`, `OPPOSITE_AND_TRINE`, `OUTSIDE_TPTC`, `NO_COHOST`) plus adversarial `64` / `81` / `300`-item / `16`-depth budget checks.
3. **`E03–E04` (`combo_01, 03, 09, 10, 41a/b` & `63` dispositions):**
   - **Open `combo_01` breaker gap:** `wave24FormationsReconciliation.js` L1010 and `#989` `spec.astTrees[1].ast` still omit `hoa_tinh` / `linh_tinh` (`1977-06-23 h=8` returns `THANH_CACH`, `matchedBreakerStars: []`, `activeBreakers: []` despite `linh_tinh` in `Mệnh Dần`).
   - Verified `combo_03` (`CONV-HOI-HOP-ZONE` + D-3), `combo_09` (`0/22` clean `Tý`-hour & `Hợi`-hour `DN_BOUNDARY_OPEN`), `combo_10` (`sourceStarId: "thai_duong"` excluding non-Thái-Dương `hoa_ky` on `1985-08-15 h=8`), `combo_41a/b` split (`canonicalCombo41Count: 1`, `catalogSubEntriesCount: 2`, `subEntriesIndividuallyCountedToward63: false`), `36 + 12 + 10 + 1 + 4 = 63 / 63` catalog partition, `11/11` impossibility invariants, `0` double-counting, and `0` invented restorations.
4. **`E05–E07` (`#1003` Tứ Hóa, `44` Wanli & `WPQ-01..08` Temporal):** Verified `400` slots (`381` attested / `19` unresolved), Khâm Thiên `21/40` attested with zero cross-profile fallback, `44` Wanli 1607 records (`6+10+23+5`, `0` `VERIFIED_EQUIVALENT`, zero Nam Phái mutation), and `WPQ-01..08` including `2023-04-05` leap day-15 rollover (`b3AnSaoMonth: 3`), `1995-10-03` leap day-10 block, and `2117-02-01` `LUNAR_YEAR_BOUNDARY_UNCERTAIN`.
5. **`E08–E10` (`#1000` Synthesis & Golden Handoff):** Verified `7` axes / `18` rules (`5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE`), `7` conclusion categories, shared-star non-collapse across profiles/periods, `106/106` committed golden corpus, `10` new non-duplicate live golden entries (`W25-GC-01..10`), and Anti 1 `TEST_FIXTURES` handoff.

## Verification Commands

- `node docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs --check --strict-pr-scope`
- `node --test backend/test/anti2Wave25Anti3Validation.test.mjs`
- `node scripts/check-doc-links.mjs`
