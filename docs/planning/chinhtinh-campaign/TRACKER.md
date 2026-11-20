# Chính tinh campaign tracker

> **Live checkpoint (2026-11-20, Wave 7.4 Anti 1 Release Activation & Product Integration on `43ea1348`, post-PR #829 & PR #830):** **203/213 major V3 records RELEASED** (**218/229** total V3 records including **15/16** supporting; **11 WITHHELD**), **155/168 distinct cells RELEASED (92.26%)**, **155/168 cells registered** (`0` `WITHHELD`-only cells + `13` unregistered unreleased cells = `13` total unreleased across `BD1: 1` `huynh_de:thai_duong`, `BD3: 1` `tat_ach:thai_duong`, `BOD: 4` `phu_the:thien_phu`[`OPEN:XIANGSHENG-LEFT`] / `phu_the:thai_am`[`OPEN:HAOJI-COMPOUND`] / `tu_tuc:thai_duong` / `thien_di:liem_trinh`, `SL: 3` `tai_bach:that_sat` / `thien_di:thien_phu` / `quan_loc:thien_dong`, `NS: 4` `phuc_duc:thien_luong` / `dien_trach:that_sat` / `tat_ach:tham_lang` / `tat_ach:thien_luong`, with **`0` remaining `NO_OPEN_DOMAIN_DECISION` / `READY_TO_RELEASE` / `NEEDS_EDITORIAL_REVIEW` cells**; **Wave 7.4 Anti 1** merged PR [#829](https://github.com/hptbee/b3_tuvi/pull/829) fixing `crossWave.js`/`v3Execution.js` unit-component scoping (`warmChartMs: 3993ms -> 55ms`), hardening frontend `v3PublicInterpretations.js` leak guards (`CSI-D-*`, `CLM-*`, `DE-P*`, `B3-*-v*-*`, unadopted `MDC-*`), adding `StarQuickView` / `useV3PublicInterpretations` retry recovery, and verifying Mệnh/Thân geometry + fail-closed restrictions on the **3 `RELEASED` `not_evaluable` units** (`M3:menh:that_sat:02` `CONTESTED`, `M3:menh:thai_duong:02a` `UNRESOLVED`, `P2:vu_khuc:tat_ach:1` `OVERLAY_PENDING_QBR01A`); merged PR [#830](https://github.com/hptbee/b3_tuvi/pull/830) hardening supporting preflight leak codes and adding strictly `INERT` `plan-wave7-supporting-activation.mjs`; and confirmed all **13/13** remaining Chính Tinh cells remain blocked without a new Owner decision or human plate sign-off; the remaining **11 `WITHHELD` records** are audited in [chinhtinh-withheld-remediation-wave5](../../engineering/release-preparation/chinhtinh-withheld-remediation-wave5/README.md), and the `Q-BR-01a` (`OVERLAY_PENDING_QBR01A` on `P2:vu_khuc:tat_ach:1`) turnkey Owner decision package stays staged `INERT` at [Q-BR-01A](../adoption/pending/Q-BR-01A/DECISION_MEMO.md)). See [CURRENT_STATUS](../CURRENT_STATUS.md) and generated [COVERAGE_MATRIX.md](COVERAGE_MATRIX.md). Historical `feature/chinhtinh` (`ec154f33`) rows below are retained for provenance.

## Integration and publication

| Item | Verified state |
| --- | --- |
| Integration branch | `feature/chinhtinh` |
| Final PR | [#438](https://github.com/hptbee/b3_tuvi/pull/438) → `main`, OPEN/DRAFT; Git mergeable is not release acceptance |
| Main sync | [#489](https://github.com/hptbee/b3_tuvi/pull/489) MERGED, main baseline `c52fb6cd` |
| Full-suite fix | [#490](https://github.com/hptbee/b3_tuvi/pull/490) MERGED; latest-head full-suite PASS NOT_VERIFIED |
| D-1 simulations | [#493](https://github.com/hptbee/b3_tuvi/pull/493) MERGED, research only, no adoption |
| Further domain evidence | [#494](https://github.com/hptbee/b3_tuvi/pull/494) MERGED, AI-delegated recommendations only, not activated |
| Coverage correction | [#492](https://github.com/hptbee/b3_tuvi/pull/492) OPEN and not integrated |
| V3 artifact | 116 candidates / 104 RELEASED / 12 WITHHELD |
| Distinct major-star×palace cells | 77/168 RELEASED (45.8%); 11/14 Mệnh |
| Runtime-authorized | 104 units / 77 cells **DERIVED** from accepted base `57eee207`; real deployment not verified |

## Coverage and domain blockers

- The currently generated matrix says **63 SOURCE_READY** cells among the 91 unreleased cells. **PR #492 disputes all 63** using the remaining-cells source packet and proposes 0 SOURCE_READY, 30 D-1-only, 9 D-3, 2 H5, 41 other, 5 source-limited, 4 no-source. Until reviewed/merged, these are proposed counts; use neither the 63 nor 0 as guaranteed publication work.
- D-1 owner-decision package #454 is not adopted. #493 simulated the D1-B path; **0 new cells release from adoption alone** in its bounded test. H5 T-D/P-D was recorded in #458 but is not pinned; J2:604 remains unresolved.
- #494 models a maximum of **99/168** under D1-B with considered decisions and **147/168** under a hypothetical complete D-1. These conditional modeling outputs do not prove a universal ceiling or authorize release. They challenge the 85–90% target and require independent source/predicate verification.
- Outstanding domain/correctness work: D-3, undefined classical sets, CO-1/EX-1, 空亡/耗 identity, relation and scope contradictions, rights; #488 corrections V3-CORR-02/03/04 acceptance; known defects in [remaining-cells packet](../../knowledge/research/chinhtinh-remaining-cells/README.md).

## Next work in the existing session

1. Review, validate and integrate [#492](https://github.com/hptbee/b3_tuvi/pull/492) if sound, then regenerate the matrix with `node scripts/planning/build-chinhtinh-coverage.mjs --check`.
2. Fix the confirmed public-content defects, maintain exact editorial digests/independent review, and verify full backend/frontend suites at the real final HEAD.
3. Pursue genuinely source-backed, executable new cells according to their actual remaining blockers; no fabricated approvals or coverage percentages.
4. Complete domain adoption only through existing legitimate authority/pins, then verify matching real charts, HTTP→React and fail-closed behavior.

All implementation PRs target `feature/chinhtinh`. Preserve concurrent `feature/phutinh`; do not merge directly into `main` or change release artifacts in this documentation-only update. Hosted CI/Docker/deployment are not claimed as PASS.

