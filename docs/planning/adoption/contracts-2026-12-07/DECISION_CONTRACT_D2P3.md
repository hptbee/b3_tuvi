# Phase 3 Decision Contract `MDC-D2P3/1` (`D2P3-DFR/1`) — Narrow Tier-1 Formation Tie-Break

- **Contract ID:** `MDC-D2P3/1` (`adoptionName: "D2P3"`)
- **Decision Spec:** [`d2p3-tier1-decisions.v1.json`](./d2p3-tier1-decisions.v1.json)
- **Campaign Delegation:** [`OD-DEL-CARBON-PHASE3-01`](../OD-DEL-CARBON-PHASE3-01.decision.md)
- **Paired Carbon High Evidence:** [`PHASE3-SCOPE005.primary-analysis.md`](../records-2026-12-07/PHASE3-SCOPE005.primary-analysis.md), [`PHASE3-SCOPE005.adversarial-review.md`](../records-2026-12-07/PHASE3-SCOPE005.adversarial-review.md)
- **Release Posture:** Staged domain contract only (grants `0` automatic V3 releases; `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`; every candidate still requires independent `b3-release-policy/3` `carbon-high-editorial` approval).

## Normative Statement

- **`S1` (`D2P-3`):** Authorize a narrow, capability-gated Tier-1 `D2P-3` formation tie-break allowlist strictly keyed by exact `(definitionId, definitionDigestV1)` pairs for **three** definitions only:
  1. `FD-V07A` (*Cự Nhật Đồng Cung*, `combo_07`, `definitionDigestV1: 8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f`),
  2. `FD-V12A` (*Tham Vũ Đồng Hành*, `combo_12`, `definitionDigestV1: 3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d`),
  3. `FD-V55A` (*Nhật Lệ Trung Thiên*, `combo_55`, `definitionDigestV1: 3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5`).

## Mandatory Fail-Closed Invariants

1. **Exact Capability & Digest Gate:** Lifting `CONFLICT_HOLD` and conflict-dispute blocks requires a genuine combined `AUTHORITY_V2` capability carrying `MDC-D2P3/1#D2P-3`. Direct `authority: null`, simulated, or forged calls stay strictly fail-closed.
2. **Hard Exclusions Preserved:** Siblings `FD-V07B`, `FD-V12B`, `FD-V55B`, impossible groups `combo_05/38/48`, blocked groups `combo_11/26/34`, all `12` `capture_bound` definitions (`FD-C*`), and every `formulaComparison: "CONFLICT"` entry (`D2-R2`) stay locked.
3. **Editorial & Source Compliance:** Zero new *Tân Biên* text (`OD-SRC-TB-01`); `combo_55` stem outcomes (*chuyên quyền* unsoftened per `OD-INTERP-02`) stay non-gating `OUTCOME` prose; W1 `combo_07`/`dingfu-06` divergences stay disclosed; `0` automatic releases.
