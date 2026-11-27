# Supporting Wave 24 (Workstream C: C01–C06) — Tier-1 Integrity, Split-Regime Verification, `decisionCatalog16` Audit & Major-Star Residuals

> **GOVERNANCE LOCK (FAIL-CLOSED / `INERT` / `WITHHELD`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - **Baseline `HEAD`:** `28f083d383a003682edf5632090edb47705f8b92`
> - **Canonical Artifact:** [`wave24-tier1-and-decisions.v1.json`](./wave24-tier1-and-decisions.v1.json) (`packageSha256 = 13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b`)
> - **Detailed Audits:** [`TIER1_SUBMISSION_AND_DECISION_AUDIT.md`](./TIER1_SUBMISSION_AND_DECISION_AUDIT.md) (C01–C05) | [`MAJOR_STAR_RESIDUALS_AUDIT.md`](./MAJOR_STAR_RESIDUALS_AUDIT.md) (C06)
> - **Verifier & Test Suite:** [`verify.mjs`](./verify.mjs) | [`anti2Wave24Tier1AndDecisions.test.mjs`](../../../../backend/test/anti2Wave24Tier1AndDecisions.test.mjs)

---

## Summary of Findings (C01–C06)

1. **C01 — Tier-1 Integrity Reconciliation (`0` Byte Drift):**
   - Verified all **`24` pure-`J2` cells / `33` atomic units** (`20` single-regime + `13` split-regime across `4` split cells), `4` Wave 15 pre-editorial defect fixes, `4` isolated Wikisource `Batch K1` cells (`GATE-RIGHTS-WIKISOURCE-02`, including the 5th minor `"bán"` defect on `P2:thien_hu:phu_mau:1`), [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json), [`OD-DEL-TIER1-01.delegation.proposed.json`](../../../planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json), and prior Wave 10/14/15/16 advisory reviews on `28f083d3` with **`0` byte drift** across all `27` pinned artifacts and all `33` recomputed V3 `recordOf()` digests.
   - Reconciled why PR `#990` observed **`0/301` progressable** under active `AUTHORITY_V2` (`048371b397227c5c585fb26be3c106e1a71eddd7`, activating `MDC-SUPCTX/1` `S1–S3` only): `V3_DECISION_FOR_BLOCKER` in [`v3Inputs.js`](../../../../backend/src/knowledge/v3Release/v3Inputs.js) omits `SUP-BR`, `SUP-JI`, `SUP-SISHA`, `SUP-SHA`, `SUP-GRP`; all `33` atomic units remain outside [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`editorialReviewStatus: "NOT_REVIEWED_AUTOMATED_PRECHECK_ONLY"`); and the `3` `S1–S3`-only split-regime atomic sub-units (`P2:da_la:phuc_duc:1`, `P2:van_khuc:no_boc:3`, `P2:da_la:tai_bach:3`) cannot advance standalone without sibling `SUPBR`/`SUPSET` coherence.
2. **C02 — Split-Regime Independent Verification (`33` Atomic Units, `174` Controls, Anti-Partial-Coverage Guard):**
   - Independently verified all **`13` split-regime candidates** (`85` control evaluations across `da_la:phuc_duc`, `kinh_duong:thien_di`, `van_khuc:no_boc`, `da_la:tai_bach`) and all **`20` single-regime candidates** (`89` control evaluations) = **`174` control evaluations** via both deterministic `evalPredicateAst` and `evaluateSupportingPendingUnit` against real `castLocalChart` charts (`174/174` `UNRESOLVED` under live `048371b3`; `174/174` parity under simulated `scope-003` for both `kleeneOrder: false` and `kleeneOrder: true`).
   - Enforced the explicit **anti-partial-coverage guard**: approving any proper subset (`1 <= k < N`) of sibling regimes in a split cell (`fullCellCoverageAllowed: false`, `partialCellClaimRejected: true`, `cellReleaseDelta: 0`) can never be misrepresented as full cell coverage.
3. **C03 — Editorial Submission Index (`33` Atomic Candidates, `0` Approved / `0` Published):**
   - Full `33`-unit digest-bound submission index in [`TIER1_SUBMISSION_AND_DECISION_AUDIT.md`](./TIER1_SUBMISSION_AND_DECISION_AUDIT.md) §3 (`contentDigest`, `sourceRevision`, `editorialVersion`, `derived-juan2.txt` lines & `lfSpanSha256`, `requiredDecisions`, `cellCoherenceGateDecisions`, `scope-003` pin), ready for Anti 1 to invoke `gemini-4-carbon-high` (`b3-release-policy/3`) **only after** `OD-SUP-TIER1-01` (`scope-003`) + PR1/PR2 base move + V3 `WITHHELD` registration.
4. **C04–C05 — `decisionCatalog16` Set-Based Audit & Minimal Owner Sequence:**
   - Audited all `16` entries of `decisionCatalog16` from [`wave23-supporting-activation-readiness.v1.json`](../supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json) against committed Owner records (`docs/planning/adoption/**`) and the `334` active-scope cells: naive summation yields `268` due to triple-counting Tier-1 (`24 × 3 = 72`), strict subset `Q1-COSTAR-MAJOR-TAIL (12) ⊂ OD-COSTAR-PAIRING-01 (46)`, `SUPCTX-S4 (4) ⊂ 94-cell clusters ∩ scope-003`, `Wanli-1607 (43) ⊂ GATE-RIGHTS-WIKISOURCE-02 ∩ GATE-HIST-AUTH-04`, and inclusion of `2` **already-committed** Owner bars (`OD-SRC-TB-01` `171` cells, `OD-SUP-KV-01` `13` cells; `0` new cells).
   - Recommends the smallest genuine high-ROI Owner action: **`OD-SUP-TIER1-01`** (`AUTHORITY_V2.scope-003.staged.json`, `+24` cells / `+33` atomic units `33 -> 57` conditional on `gemini-4-carbon-high` review; manual PRs suffice while `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE`), alongside **`M3:menh:that_sat:19`** (`+0` cells / `+1` Mệnh unit). **`33 -> 334` is explicitly NOT assured.**
5. **C06 — Major-Star Residuals (`13` Missing Cells + `M3:menh:that_sat:19`):**
   - Preserves `155/168` released distinct Major-Star cells (`14/14` Mệnh) and reconciles the `13` missing cells: **`8` lacking new primary passages** in PR `#971`/`#981` vs **`5` newly contextualized** cells (without overclaiming standalone palace-specific support on `huynh_de:thai_duong`, `phuc_duc:thien_luong`, `tat_ach:thien_luong`, `tat_ach:thai_duong`, or `tu_tuc:thai_duong`), while keeping **`M3:menh:that_sat:19`** (`+1` unit, unstaged `REVISIONS-32` `contentDigest = 2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616`, `0/237` drift on `M3:menh:liem_trinh:09`) strictly separate from distinct-cell counts.

---

## Verification Commands

```bash
node docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/verify.mjs --check
node --test backend/test/anti2Wave24Tier1AndDecisions.test.mjs
```
