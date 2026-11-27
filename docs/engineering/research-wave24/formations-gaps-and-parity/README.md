# Wave 24 — Private Formations Gaps, Duplicate Consolidation & Parity Audit

> **Governance Lock (`WITHHELD` / Private Research Layer 2):** `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `scoring: "NONE"`, `netting: false`, `winnerProfileId: null`. Domain contracts `D-2`, `D-4`, `D-5`, and `D-7` remain strictly unadopted.

## 1. Consumed Handoff & Scope

- **Consumed Handoff (`#989`):** [`wave23-advanced-anti3-handoffs.v1.json`](../../release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json)
  - `packageSha256`: `4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545`
  - `workstreamD01_formationImplementationReadiness.proofReceiptSha256`: `1d1349c8ac454f906bec1ec02ea72bd45c68a6cacbd85a89e8438e79657d7a32`
- **Canonical Implementation Module:** [`wave24FormationsReconciliation.js`](../../../../backend/private/trungChau60/wave24FormationsReconciliation.js)
- **Wave 16 Parity Fix (`combo_46`):** [`wave16FormationsExt.js`](../../../../backend/private/trungChau60/wave16FormationsExt.js)
- **AST V3-ext Sanitizer Fix (49-node ASTs):** [`evaluateExt.js`](../../../../backend/private/formationsV3Ext/evaluateExt.js)
- **Unified Barrel & Partition Disposition:** [`extendedFormationsUnified.js`](../../../../backend/private/trungChau60/extendedFormationsUnified.js), [`index.js`](../../../../backend/private/trungChau60/index.js)
- **Deterministic Audit Artifact:** [`wave24-formations-reconciliation.v1.json`](./wave24-formations-reconciliation.v1.json)
- **Deterministic Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)

## 2. 24-Entry Gap Matrix Reconciliation

| Gap ID | Combination | Upstream Status | Wave 24 Disposition | Workstream |
| :--- | :--- | :--- | :--- | :--- |
| `GAP-WM22-01` | `combo_01` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B01` |
| `GAP-WM22-02` | `combo_03` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B02` |
| `GAP-WM22-03` | `combo_13 / combo_14` | `DUPLICATED` | `CONSOLIDATED_DUPLICATE` | `C01` |
| `GAP-WM22-04` | `combo_10` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B03` |
| `GAP-WM22-05` | `combo_09` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B04` |
| `GAP-WM22-06` | `combo_15` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-WM22-07` | `combo_22` | `DUPLICATED` | `CONSOLIDATED_DUPLICATE` | `C02` |
| `GAP-WM22-08` | `combo_18 + combo_25` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B05` |
| `GAP-WM22-09` | `combo_11 / combo_04` | `DUPLICATED` | `CONSOLIDATED_DUPLICATE` | `C03` |
| `GAP-WM22-10` | `combo_32 / combo_23 / combo_63` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B06` |
| `GAP-WM22-11` | `menh_than_phuc_di_ext` | `MISSING` | `IMPLEMENTED_MISSING` | `C04` |
| `GAP-WM22-12` | `combo_41b + multi_coexistence_d7` | `MISSING` | `IMPLEMENTED_MISSING` | `C05` |
| `GAP-W16-01` | `combo_17` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-02` | `combo_23` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-03` | `combo_35` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-04` | `combo_37` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-05` | `combo_41 (combo_41a / combo_41b)` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B07` |
| `GAP-W16-06` | `combo_45` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-07` | `combo_46` | `PARTIAL` | `REMEDIATED_PARTIAL` | `B08` |
| `GAP-W16-08` | `combo_47` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-09` | `combo_50` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-10` | `combo_62` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |
| `GAP-W16-11` | `combo_21` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C06` |
| `GAP-W16-12` | `combo_31, combo_42, combo_51, combo_52` | `IMPLEMENTED` | `REGRESSION_VERIFIED_IMPLEMENTED` | `C07` |

## 3. B08 (`WF16-07 / combo_46`) Root Cause & Parity Proof

1. **Source Text (`WS1:365, 367` & `IZ2:403`):** *Văn Khúc + Cự Môn* co-resident (`逢巨門共其度`) aggravated at `Ngọ` or `Tuất` when clashed/broken by Kình Dương or Đà La (`午戌之地，巨門羊陀沖破`). Because Đà La sits at `Ngọ` on `0/10` birth stems (`INV-W24-COMBO46-TPTC-ALGEBRA`), `羊陀沖破` at `Ngọ` requires `tam_phuong_tu_chinh` geometry rather than same-palace co-residence alone.
2. **Code Discrepancy Found:**
   - `WF16-07.astProfiles[0].breakingConditions.ast` (and `astProfiles[1]`) already encoded the 49-node depth-3 12-palace disjunction with `at: "tam_phuong_tu_chinh"`.
   - Procedural `evaluateWave16Formation` (`wave16FormationsExt.js` L3378) checked `coHostPalace.stars` (`at: "target"`) only, missing trine and opposite Kình/Đà breakers.
   - In addition, `evaluateTreeV3Ext` (`evaluateExt.js` L909) passed `maxNodes: 256` to `guardSafePlainData`, rejecting valid 49-AST-node trees (~340 JSON nodes) with `TREE_LIMIT_OR_SHAPE` even though `validateTreeV3Ext` accepted up to `64` AST nodes (`maxNodes: 2048`).
3. **Fix & Verification:** Aligned `wave16FormationsExt.js` L3378 to `getTptcStarIds(chart, coHostPalace.functionId)` and raised `evaluateExt.js` L909 plain-data budget to `{ maxDepth: 24, maxNodes: 2048 }` while retaining the `64`-AST-node / depth-`8` AST bounds in `checkTreeBoundsV3Ext`. Verified 100% parity across same-palace, trine-only, opposite+trine, outside-TPTC, and non-cohost charts.

## 4. Reproducible Verification

```bash
node docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs --check
```
