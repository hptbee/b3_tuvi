# Wave 8 Supporting Blocker Specifications & Additive Domain Boundaries (`INERT`)

> **Posture:** Strictly `DRAFT_PENDING_OWNER_DECISION_INERT` (**`INERT`**).
> All JSON specifications are deterministically generated and verified by [build-and-verify.mjs](./build-and-verify.mjs) (`--write` / `--check`) and tested in [supportingWave8BlockerBoundaries.test.mjs](../../../../../backend/test/supportingWave8BlockerBoundaries.test.mjs).
> Frozen Wave 5 (`SUP-EXT-BLOCKERS`) and Wave 7 (`D7`) SHA-256-pinned artifacts remain **byte-untouched**:
> - [supporting-extended-blockers-spec.v1.draft.json](../SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json)
> - [supbr-ext-primary-witness-matrix.v1.json](../SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json)
> - [D7.decision-record.md](../D7/D7.decision-record.md)
> - [D7.adoption.v2.staged.json](../D7/D7.adoption.v2.staged.json)

## Package Contents

| Artifact | Purpose | Scope / Verified Count |
| --- | --- | --- |
| [OD-SUP-J3-COMPOUND-PALACE-01.memo.md](./OD-SUP-J3-COMPOUND-PALACE-01.memo.md) | Compound `財福` (`tai_bach` + `phuc_duc`) decision memo | `4` Batch P3 units (`J3:564–566` / `WS3:668` + `W1` truncation + `GR-01`) |
| [OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json](./OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json) | Machine-verifiable J3 compound-palace & cross-batch audit | `4` compound P3 units; `5` total J3 units across 18 batches |
| [OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json](./OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json) | Full `OD-P3-COSTARS` / `COSTAR_RELATION_SCOPE` scan & `J2:596` proof | `18` declared units; all `32` mixed-star `J2:596` casts proven reachable |
| [OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json](./OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json) | Batch P2 `+2` delta addendum (`hoa_tinh:phu_the`, `linh_tinh:phu_the`) | `26 + 2 = 28` non-`supbr-j2-wave3` cells; `9_Than` `linh_tinh` conflict |
| [DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md](./DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md) | Natal vs classical transit `Đẩu Quân` separation memo | `11` non-`menh` Batch P4 clauses (`1/12` match, `11/12` diverge) |
| [DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json](./DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json) | Machine-verifiable `D7_DAU_QUAN_BOUNDARY_LOCK` & 12x12 proof | `1,728` natal states checked (`0` mismatches); `NGUYET_HAN` gated |
| [OD-H5-AND-SUPGRP-AUDIT.v1.json](./OD-H5-AND-SUPGRP-AUDIT.v1.json) | Dynamic `OD-H5` (`tu_tuc`/`phu_mau`) & 12-pair `SUPGRP` audit | `20/20` `OD-H5` notices valid; `12/12` `SUPGRP` pairs verified |

## Additive Pure Runtime Boundaries (`backend/src/knowledge/semantics/domainContracts/`)

- [supGrp.js](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js): exports deep-frozen `SUPGRP_COHOST_REACHABILITY_GEOMETRY` (all 12 canonical pairs) and `inspectSupGrpPairGeometry(stars, branchId)` without altering `evalSupGrpCohost` or activating authority.
- [d7Temporal.js](../../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js): exports deep-frozen `D7_DAU_QUAN_BOUNDARY_LOCK` and `computeNatalVsAnnualDauQuanBoundary(...)` (zero Han characters) without altering `D7_WAVE2_BOUNDARY_LOCKS` or `d7ConventionAdoption`.
