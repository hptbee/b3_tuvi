# P2 decision contract MDC-P2BR/1: brightness of J2 palace clauses and D-6 labels

| Field | Value |
| --- | --- |
| **Contract id / version** | `MDC-P2BR/1` |
| **Decision spec** | `P2-BR-DFR/1` (`backend/src/knowledge/semantics/domainContracts/p2-brightness-decisions.v1.json`) |
| **Status** | **AI_DECISION_PENDING_OWNER_ADOPTION.** This text activates nothing. It records no adoption, approval, reviewer or authorization. |
| Implements | Owner decision [OD-D1D6-P2-01](../../../../../docs/planning/adoption/OD-D1D6-P2-01.decision.md) (Q1-Q4) with its clarification [OD-D1D6-P2-01a](../../../../../docs/planning/adoption/OD-D1D6-P2-01a.clarification.md) (Q1b), answering [OWNER_DECISION_PACKAGE.md](../../../../../docs/knowledge/research/d1-d6-brightness-decision/OWNER_DECISION_PACKAGE.md) |

This contract is separate from `M3-DFR/1` and `P2-DFR/1`. Their specs and pinned sha256 values are unchanged. The Mệnh scope of `MDC-D1-D6/1#D1` is unchanged: this contract is a new key, not a widening of that record.

A decision below becomes active only through the existing authority path: an owner adoption record or an `AI_DELEGATED_DOMAIN_DECISION` record for `MDC-P2BR/1`, pinned and present, with its pin, on the trusted base. On any other branch it stays inactive.

Activating `P2-BR` does not approve the `w2-iztro-juan2` profile. The hook evaluates only against a profile set whose W2 approval is carried by the capability. Without it, every leaf stays `UNRESOLVED` (`PROFILE_NOT_APPROVED`).

## Statements

| Statement | Decision id | Owner answer | Rule |
| --- | --- | --- | --- |
| S1 | `P2-BR` | Q1 = B; Q1a-Q1e; Q2 rejected | A brightness leaf of a J2 clause in a P2 palace unit is graded only by J2's own table `w2-iztro-juan2` v1 (pin `f5bfb1c5…`). The grade is read at the branch of the function palace that holds the star. A palace the star only governs is never treated as occupied. `INF-W2-FOLD-01` applies; it is a software label fold, not a proven equivalence of terms. BR-CONTEST/1 is agreement-only: a leaf the candidate grades disagree on is `CONTESTED`, and 天梁申 stays contested (no FX-1 exception). 閑 is strict (OD-D1D6-P2-01a): at every seat carrying the 閑 overlay, every brightness leaf, favourable or 陷, is `UNRESOLVED` (`OVERLAY_PENDING_QBR01A`); the printed base grade of a 閑 seat is never used. The Mệnh R12 rule is unchanged. A grade word with no seat in the star's own row stays `UNRESOLVED` (`NO_REFERENT`); no other school's table and no 賦 or verse line is used. A W2 gap stays `UNRESOLVED` (`UNKNOWN_CELL`). No T1, WQC or Ming table is read for a J2 clause. A non-J2 clause is `PROFILE_NOT_BOUND`. BR-ATTRIBUTION/1: the evaluated J2 grade is reported apart from the displayed Tân Biên grade. Variants that never decide (B10D18, B4D08) are disclosed. |
| S2 | `P2-BR-DN` | Q3 accepted, limited | DN-AGREE/1 + COMBINED for Thái Dương leaves of P2 units at Nô Bộc and Tài Bạch only. Decided only at 子 (night) or 午 (day) birth hours; the other ten hours stay `UNRESOLVED` (`DN_BOUNDARY_OPEN`). No new day/night boundary. Thái Dương leaves elsewhere stay `DN_GRADE_OPEN`. Requires `P2-BR`. |
| S3 | `P2-D6-LABELS` | Q4 = D6-B | The 14 Chính Tinh brightness grades on the chart are labelled "theo Tân Biên". Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn and the four Hóa show "chưa có nguồn". Labels and provenance only: no value changes, and no interpretation authority. |

Mệnh-targeted leaves are never decided under this contract (`MENH_NOT_IN_P2_SCOPE`); they stay under `MDC-D1-D6/1#D1`.

No P2 unit is released by this contract. Each still needs authoring, AI editorial verification and regression. No source is authenticated and no rights are cleared.
