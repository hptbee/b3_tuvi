# Supporting-Star Wave 17 (Workstream C) — Domain Clusters & Candidate Predicates Specification

> [!IMPORTANT]
> **GOVERNANCE STATUS: `PROPOSED_AWAITING_OWNER_DECISION`**
> - Package SHA-256: `bbde19927a776ecc23e3c175a577e79aa35321e4d51a67179ecf7c17fed58822`.
> - Base SHA: `a5e244b0e5015b3c5825dfa3d3a669e46a7888f2`.
> - Live V3 release status: strictly preserved at `33` released supporting cells (`34` units) and `237/248` total V3 units in [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json).

---

## 1. Domain Clustering Architecture

The Wave 16 candidate pipeline established that 118 candidate cells are fully researched and verified on disk but blocked on unresolved domain decisions. Rather than addressing 118 isolated decisions, Wave 17 clusters them into 5 systemic domain specifications:

### 1.1 Cluster 1: Tier-1 Pure-J2 Ready Candidates (`CLUSTER_TIER1_PURE_J2`)
- **Scope:** 24 cells, 33 atomic candidate units.
- **Priority Tier:** `P0_IMMEDIATE_33_TO_57`.
- **Target Owner Decision:** `OD-SUP-TIER1-01` approving `scope-003`.
- **Specification:**
  - Governs the pure J2 classical interpretations for stars: Đà La (`menh`, `tai_bach`, `phuc_duc`, `dien_trach`, `thien_di`, `no_boc`), Kình Dương (`dien_trach`, `tat_ach`, `thien_di`, `no_boc`, `quan_loc`, `tai_bach`), Hỏa Tinh (`phu_mau`, `thien_di`, `dien_trach`), Linh Tinh (`phuc_duc`), Lộc Tồn (`quan_loc`, `tat_ach`, `tu_tuc`), Văn Xương (`huynh_de`, `dien_trach`), and Văn Khúc (`huynh_de`, `phu_mau`, `no_boc`).
  - Integrates PR `#928` v2 remediated candidate text and PR `#928` split-regime candidates.
  - Zero orphaned required decisions, zero dark holes, and 100% Kleene order simulation parity.

### 1.2 Cluster 2: Hao Stars Systemic Interpretation (`CLUSTER_HAO_INTERPRETATION`)
- **Scope:** 8 cells across 4 palaces (`menh`, `phu_the`, `phuc_duc`, `dien_trach`).
- **Priority Tier:** `P4_CLASSICAL_EXPANSION_W12_W13_Q2_Q4`.
- **Target Owner Decision:** `OD-P2-HAO-01` (`OD-SUP-VERB-HAO-01` + `GATE-P2-HAO-IDENTITY-05`).
- **Specification:**
  - Distinguishes Bác Sĩ ring Đại Hao/Tiểu Hao from Thái Tuế ring counterparts via explicit star token qualification.
  - Excludes 11 mathematically impossible ring placements (e.g., configurations that cannot occur geometrically on real charts).
  - Preserves verb "Hao" as condition and dissipation evidence when conjoined with malefic stars (`HAO_KY_IDENTITY`).

### 1.3 Cluster 3: Co-Star Pairing Formations (`CLUSTER_COSTAR_PAIRING`)
- **Scope:** 46 cells across auspicious stars (Tả Phụ, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt) and malefic stars (Địa Không, Địa Kiếp).
- **Priority Tier:** `P3_EXTENDED_J2_COHORT_63_TO_139`.
- **Target Owner Decision:** `OD-COSTAR-PAIRING-01` (`OD-Q1-COSTAR-01` + `OD-P3-COSTARS`).
- **Specification:**
  - Auspicious pairs amplify positive indications when co-present in the same palace or in tam phương tứ chính.
  - Solo occurrences evaluate under `SUP-SOLO` without assuming companion presence.
  - Địa Không and Địa Kiếp evaluate under `GEOMETRIC_DIA_KIEP_INVARIANT` respecting palace distance geometry.
  - Resolves compound couplet palaces (`OD-SUP-J3-COMPOUND-PALACE-01`) across Tài-Phúc and Điền-Trạch.

### 1.4 Cluster 4: Extended Brightness & Branch Degradation (`CLUSTER_EXTENDED_BRIGHTNESS`)
- **Scope:** 26 cells across Hỏa Tinh (10), Linh Tinh (11), Kình Dương (3 non-Tier1), and Đà La (2 non-Tier1).
- **Priority Tier:** `P3_EXTENDED_J2_COHORT_63_TO_139`.
- **Target Owner Decision:** `OD-SUPBR-EXT-01` (`OD-SUPBR-EXT-01` + `OD-SUP-QUANTITY-01`).
- **Specification:**
  - Binds canonical brightness tables for Hỏa Tinh and Linh Tinh across 12 earth branches under D-1 policy:
    - Miếu: Dần, Ngọ, Tuất (Hỏa cục).
    - Đắc: Thân, Tý, Thìn.
    - Hãm: Hợi, Mão, Mùi và Tỵ, Dậu, Sửu.
  - Malefic star quantity threshold (`QUANTITY_THRESHOLD`) requires $\ge 3$ malefic stars in TPTC to trigger extreme adversity.
  - Evaluates birth region and triad predicates (`BIRTH_REGION_DONG_NAM_XI_BEI`, `BIRTH_YEAR_TRIAD_J2_480`).

### 1.5 Cluster 5: Special Auxiliary Stars & Edition Variants (`CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS`)
- **Scope:** 14 cells across Đào Hoa (4), Lộc Tồn (5 non-Tier1), Thiên Hình (3), Thiên Diêu (1), and Kiếp Sát (1).
- **Priority Tier:** `P3_EXTENDED / P4`.
- **Target Owner Decision:** `OD-SPEC-AUX-VAR-01` (`GATE-EDITION-VARIANT-04` + `OD-SUPCTX-S4-01`).
- **Specification:**
  - Preserves classical edition disagreements (e.g. Ming W1 vs Qing J3 polarity splits) without synthetic compromise.
  - Đào Hoa in female charts evaluates multi-palace scope (Mệnh, Phu, Tử, Nô) with neutral classical tone.
  - Lộc Tồn evaluates solo protection vs disciplinary confinement when conjoined with Sát tinh (`COSTAR_SAT_TINH_AND_CONJUNCTION_HINH_SAT`).

---

## 2. Input Artifact Pins

All input artifacts are cryptographically pinned in [`supporting-wave17-domain-clusters.v1.json`](supporting-wave17-domain-clusters.v1.json):

1. `evidence-readiness-contract-and-241-ledger.v1.json`: packageSha256 `03857b6541e255870ef66caaec7349bc591509d3561c9ce25c1c09c41608953b`.
2. `supporting-priority-blockers-handoff.v1.json`: packageSha256 `fd59075b90587b8faf28fff989542e3eac81f92b0fe364b020e1a700ce9a291c`.
3. `tier1-pure-j2-editorial-remediated.v2.json`: packageSha256 `17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5`.
4. `tier1-split-regime-candidates.v1.json`: packageSha256 `c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339`.
5. `backend/src/knowledge/v3Release/v3-release.v1.json`: LF SHA-256 `ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`.

---

## 3. Anti-Impersonation Governance & Security Invariants

The contract enforces 10 strict anti-impersonation rules:
- `GUARD-IMP-01`: Rejects `ownerAuthorized: true`.
- `GUARD-IMP-02`: Rejects `releaseAuthorized: true`.
- `GUARD-IMP-03`: Rejects `isPermissionToPublish: true`.
- `GUARD-IMP-04`: Rejects `interpretationAllowed: true`.
- `GUARD-IMP-05`: Rejects unverified `sourceAuthentication: "AUTHENTICATED"`.
- `GUARD-IMP-06`: Rejects unverified `rights: "CLEARED"`.
- `GUARD-IMP-07`: Rejects missing `automatedPrecheckIsNotApproval: true`.
- `GUARD-IMP-08`: Rejects unreleased `claimedReleasedDelta > 0`.
- `GUARD-IMP-09`: Rejects unreleased `registeredInV3Release: true`.
- `GUARD-IMP-10`: Rejects unauthorized `editorialApproval: "APPROVED"`.
