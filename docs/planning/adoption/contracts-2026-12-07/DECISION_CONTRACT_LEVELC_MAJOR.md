# Phase 3 Decision Contract `MDC-LEVELC-MAJOR/1` (`MAJ-LEVELC-DFR/1`) — Clean-Room Major-Star Derived Fallback

- **Contract ID:** `MDC-LEVELC-MAJOR/1` (`adoptionName: "MAJ-LEVELC"`)
- **Decision Spec:** [`major-levelc-decisions.v1.json`](./major-levelc-decisions.v1.json)
- **Campaign Delegation:** [`OD-DEL-CARBON-PHASE3-01`](../OD-DEL-CARBON-PHASE3-01.decision.md)
- **Paired Carbon High Evidence:** [`PHASE3-SCOPE005.primary-analysis.md`](../records-2026-12-07/PHASE3-SCOPE005.primary-analysis.md), [`PHASE3-SCOPE005.adversarial-review.md`](../records-2026-12-07/PHASE3-SCOPE005.adversarial-review.md)
- **Release Posture:** Staged domain contract only (`0` automatic V3 releases; `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`).

## Normative Statement

- **`S1` (`OD-MAJ-DERIVED-01`):** Reconcile `OD-CT13-06` Option A from pure unavailable notice to a narrowly bounded clean-room `regime: "derived_rule"` (`explicitRulePresent: false`) structural orientation covering exclusively uncovered Major cells (the `5` `OD-CT13-06` absent-own-entry cells and temporary fallback on the `3` `GATE-PLATE-NAJ-03`-held cells until explicit rules clear human plate review).

## Mandatory Fail-Closed Invariants

1. **Clean-Room `J1`-Stripped Structural Basis:** Must derive solely from a dedicated `Lớp vấn đáp` (`J1`)-stripped, non-`Mệnh`-bound structural basis manifest extracted from released `star-release.v2.json` structural facts + `palaceCatalog.js` + `sectionScopeNotices.js`. **Zero** `J1` Q&A prose, **zero** `NAJ W1` unverified plates, **zero** co-host synthesis, **zero** reciprocal extrapolation, and **zero** VCD borrowing.
2. **Canonical `explicit_rule` Cell Precedence:** `v3Runtime.js` recognizes both `MDC-LEVELC/1#OD-SUP-DERIVED-01` and `MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01` in `DERIVED_DECISION_KEYS` and suppresses `derived_rule` whenever any `explicit_rule` record exists for `(starId, palaceId)`.
3. **Truthful UI Badge Copy:** `ReleasedV3Readings.jsx` displays `" · Diễn giải suy dẫn có kiểm soát — chưa có diễn giải sách cổ riêng được phát hành tại cung này"` so `GATE-PLATE-NAJ-03`-held cells are never falsely described as lacking any classical sentence.
4. **Independent Review Gate:** `0` automatic releases; every unit requires `b3-release-policy/3` `carbon-high-editorial` approval.
