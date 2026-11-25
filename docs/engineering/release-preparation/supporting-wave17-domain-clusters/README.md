# Supporting-Star Wave 17 (Workstream C) — Semantic Domain Decision Clusters & Candidate Remediation

> [!IMPORTANT]
> **GOVERNANCE LOCK (`INERT` / `WITHHELD` — Zero Un-Delegated Release Authority):**
> - Backing machine-verified artifact: [`supporting-wave17-domain-clusters.v1.json`](supporting-wave17-domain-clusters.v1.json) (`packageSha256 = bbde19927a776ecc23e3c175a577e79aa35321e4d51a67179ecf7c17fed58822`).
> - Evaluator contract: [`domainClustersContract.mjs`](domainClustersContract.mjs).
> - Deterministic verifier: [`verify.mjs`](verify.mjs).
> - Baseline `origin/main`: `a5e244b0e5015b3c5825dfa3d3a669e46a7888f2`.
> - Status: **`PROPOSED_AWAITING_OWNER_DECISION`** (`ownerAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`).
> - All candidate interpretations remain strictly `WITHHELD` until explicit Owner adoption and Gemini editorial verification under `b3-release-policy/3`.

---

## 1. Executive Summary & Objective

In Wave 16, Anti 2 established the comprehensive 241-cell Supporting-Star candidate pipeline in [`evidence-readiness-contract-and-241-ledger.v1.json`](../supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json), proving that **118 candidate cells** are fully evidence-grounded on disk but blocked solely on unresolved Owner domain decisions (`NEEDS_DOMAIN_DECISION`).

Wave 17 Workstream C consolidates these 118 candidate cells into **5 mutually exclusive, complete, reusable semantic domain decision packets**:
1. **`CLUSTER_TIER1_PURE_J2` (24 cells, 33 atomic units):** Immediate release pipeline gated on `OD-SUP-TIER1-01 (scope-003)`.
2. **`CLUSTER_HAO_INTERPRETATION` (8 cells):** Systemic Đại Hao / Tiểu Hao pair vs single host semantics (`OD-P2-HAO-01`).
3. **`CLUSTER_COSTAR_PAIRING` (46 cells):** Auxiliary and malefic co-star pairing formations (`OD-COSTAR-PAIRING-01`).
4. **`CLUSTER_EXTENDED_BRIGHTNESS` (26 cells):** Hỏa Tinh & Linh Tinh brightness and branch degradation rules (`OD-SUPBR-EXT-01`).
5. **`CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS` (14 cells):** Classical edition variants, female chart multi-palace scopes, and disciplinary conjunctions (`OD-SPEC-AUX-VAR-01`).

---

## 2. Cluster Inventory & Accounting Verification

| Cluster ID | Cells | Units | Priority Tier | Proposed Decision Key | Target Scope |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **`CLUSTER_TIER1_PURE_J2`** | `24` | `33` | `P0_IMMEDIATE_33_TO_57` | `OD-SUP-TIER1-01` | `scope-003` (pure J2 Tier-1) |
| **`CLUSTER_HAO_INTERPRETATION`** | `8` | `8` | `P4_CLASSICAL_EXPANSION` | `OD-P2-HAO-01` | Verb Hao & Bác Sĩ ring binding |
| **`CLUSTER_COSTAR_PAIRING`** | `46` | `48` | `P3_EXTENDED_J2_COHORT` | `OD-COSTAR-PAIRING-01` | 6 auspicious & 4 malefic pairs |
| **`CLUSTER_EXTENDED_BRIGHTNESS`** | `26` | `26` | `P3_EXTENDED_J2_COHORT` | `OD-SUPBR-EXT-01` | Hỏa/Linh 12-branch brightness |
| **`CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS`** | `14` | `15` | `P3_EXTENDED / P4` | `OD-SPEC-AUX-VAR-01` | Edition variants & female scopes |
| **Total Disjoint Accounting** | **`118`** | **`130`** | — | — | **Zero overlap, zero omissions** |

**Accounting Proof:**
$$\sum \text{Cells} = 24 + 8 + 46 + 26 + 14 = 118$$
$$\text{Unique Cells} = 118, \quad \text{Missing} = 0, \quad \text{Overlap} = 0$$

---

## 3. Tier-1 Candidate Remediation Integration (Workstream C2)

In accordance with PR `#928` remediation evidence:
- **4 pre-editorial defects resolved:**
  - `P2:van_khuc:no_boc:1` (split regime with non-contradictory exclusion).
  - `P2:da_la:tai_bach:1` (split regime solo vs meeting malefic).
  - `P2:loc_ton:tat_ach:1` (classical typo `"mân"` corrected to `"mai"`).
  - `P2:da_la:menh:1` (prose clarified, condition predicates aligned).
- **4 split regimes resolved into 13 atomic units:**
  - `da_la:phuc_duc` $\rightarrow$ 2 units (`doc_thu`, `hoa_tinh_dong_cung`).
  - `kinh_duong:thien_di` $\rightarrow$ 3 units (`doc_thu`, `dong_hoa_tinh`, `dong_da_la`).
  - `van_khuc:no_boc` $\rightarrow$ 4 units (`cat_dong`, `sat_dong`, `khong_kiep`, `doc_thu`).
  - `da_la:tai_bach` $\rightarrow$ 4 units (`doc_thu`, `dong_loc_ton`, `dong_sat`, `khong_kiep`).
- **Total atomic candidate roster:** Exactly **33 candidates** (20 single-regime + 13 split-regime) embedded in `CLUSTER_TIER1_PURE_J2.atomicCandidateRoster`.

---

## 4. Verification & Testing

Run deterministic check:
```bash
node docs/engineering/release-preparation/supporting-wave17-domain-clusters/verify.mjs
```

Or run automated test suite:
```bash
node --test backend/test/supportingWave17DomainClusters.test.mjs
```
