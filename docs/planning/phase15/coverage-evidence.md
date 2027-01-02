# Phase 15 — current Tết coverage & root-cause evidence (DRAFT)

## Exact accepted baseline and scope

Accepted code base: `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9` (PR #1214, Phase 14A). This is independent Phase 15 development work, not a new Phase 14 release. `06c9fc0f` is the prior accepted Phase 13L comparison reference; `ae23a354` was Dot’s old study baseline. No sealed holdout was opened, no 50k benchmark rerun, no permission/reviewer/registry change, no source material redistribution.

- [Current aggregate receipt](coverage-baseline.aggregate.json): exact current 624 primary + 96 adjacent control run via existing `phase13EvalWorker.mjs`; one worker, each cohort separate, READY 1,655 authorized release records and 86 decisions; all 10,080 occupied major-star selections COMPLETE, no selection errors. Real charts are synthetic development manifest inputs, not individual users.
- Canonical release SHA-256 LF `0de19b1455a28bf7ee4a79d34d5faac66fa63c3219b0d84fb4d7e01a3a153b13`, ledger `bf40d209fe9218a8ae42e591069a81541948f66874668bd6a4fa33ea7f2ad4c6`; worker blob `5c743e4b0398d1810e9da621a4847f1b1b2d4a1e`. Ad hoc command SHA d1ed52bb2d4897027c912c094b37738c2210183752ed969fca279abd96dbd026, log SHA 10264345499b08edb72f48d83ee81061d9791814ace234afaf0d6c5f462ce8b4. Node 22.24.0.
- Provenance qualification: baseline worker started and invoked warm() before subsequent formation patch; no affected late dynamic imports. Old ready receipt exposed only released/authority census, not warm return/readiness/diagnostics; 10,080 COMPLETE actual selections were observed, not an explicit warm-ready assertion. Ad hoc run did not implement the later reusable CLI’s strict start/end clean snapshot guard. Treat it as observed accepted-code baseline only, not exact final-candidate proof. Reuse valid rows; final candidate must measure same population at its own exact clean snapshot.
- Initial read-only child probe FAILED CLOSED before any selection (105 released, zero active decisions; AUTHORITY_V1_UNAVAILABLE because normal trust adapter temp write unavailable). Root reran with ordinary legitimate temporary allocation, not trust bypass; successful run above supersedes that environment-only failure.

## Baseline parity and exact denominator

| Metric | Current priority | Current controls | Phase13L change |
|---|---:|---:|---|
| Inputs | 624 | 96 | Current observation |
| Reporting / canonical groups | 338 / 312 | 52 / 48 | Current observation |
| Clean slots | 2248 | 310 | Equal to recorded aggregate |
| Explicit clean | 1680 | 246 | Equal to recorded aggregate |
| Derived / fallback / formation-only | 400 / 38 / 130 | 44 / 4 / 16 | Equal to recorded aggregate |
| Released with undetermined peers | 212 | 26 | Equal to recorded aggregate |
| NO_APPLICABLE | 3614 | 602 | Equal to recorded aggregate |
| NOT_EVALUABLE | 2662 | 406 | Equal to recorded aggregate |
| Errors / none-released | 0 / 0 | 0 / 0 | Equal to recorded aggregate |
| Empty major raw inputs | 10 | 0 | Equal to recorded aggregate |
| Empty major distinct (all members) | 7 | 0 | Equal to recorded aggregate |
| Empty Tier1 raw inputs | 2 | 2 | Equal to recorded aggregate |
| Empty Tier1 distinct (all members) | 1 | 1 | Equal to recorded aggregate |
| All four Priority Tier1 raw inputs | 10 | 2 | Equal to recorded aggregate |
| All four Priority Tier1A raw inputs | 0 | 0 | Current observation |
| Thân host Tier1 raw inputs | 332 | 46 | Equal to recorded aggregate |
| Within-group major / tier vector disagreement | 0 / 0 | 0 / 0 | Current observation |

The [Phase13L Tết report](../../engineering/release-preparation/phase13l-final-evaluation/PHASE13L_TET2027_FINAL_REPORT.md) already showed historical 1,810→2,248 net clean, −278 NE, 15→7 major-empty groups and 22 priority raw clean losses (all contract-governed, 0 unexplained). Those are Phase 13 gains, not Dot Phase 15. Current accepted #1214 changed disclosed source wording only, and observed aggregate parity is exact; no new coverage gain attributable to REVISIONS-92 or this diagnostic. Selection rendering is the genuine server public-response pipeline, not a browser/UI proof.

## Current top 50 — priority Tết ranking (not dev10k/50k ranking)

Accepted Phase13L `phase13l-dev-and-bench50k.v1.json` records candidate aggregate/by-palace counts (dev10k 39,670 NE) but no current star×palace or per-slot outcomes. Its reducer explicitly discards worker `notEvaluableByCell`, `notEvaluableByUnitId` and root-cause histograms while preserving outcome and palace vector in memory. This is a measurement limitation, not a production defect. Historical Phase13A top15 50k ranking is not current; its layout/blocking-cell table also pairs separate global rankings by row index, not a per-layout causal join (historical first row prints 153 empty charts and 411 blocking-cell count). Do not use that row as per-layout incidence. The new actual Tết624 ranking is the bounded permitted population; 150 cells have nonzero NE, top50 contributes 1,472/2,662 (55.30%) NE slots; distinct groups overlap across cells. Prior23 total 692 slots and 19/23 in top50.

| Rank | Cell | Occupied slots | NE slots | Any reporting group NE (F/M) | All members NE | Current historical-empty groups with NE | Prior23 |
|---:|---|---:|---:|---:|---:|---:|:---:|
| 1 | `thai_duong\|no_boc` | 68 | 46 | 25 (13/12) | 25 | 0 | yes |
| 2 | `thai_duong\|tai_bach` | 64 | 46 | 25 (11/14) | 25 | 0 | yes |
| 3 | `tu_vi\|huynh_de` | 64 | 46 | 25 (13/12) | 25 | 0 | yes |
| 4 | `tham_lang\|huynh_de` | 60 | 44 | 28 (14/14) | 28 | 0 | yes |
| 5 | `cu_mon\|thien_di` | 56 | 40 | 22 (11/11) | 22 | 0 | yes |
| 6 | `thai_duong\|tat_ach` | 68 | 40 | 20 (10/10) | 20 | 0 | new |
| 7 | `thien_luong\|tai_bach` | 56 | 40 | 20 (9/11) | 20 | 0 | yes |
| 8 | `tham_lang\|dien_trach` | 52 | 36 | 18 (9/9) | 18 | 0 | yes |
| 9 | `that_sat\|tu_tuc` | 56 | 36 | 20 (10/10) | 20 | 0 | yes |
| 10 | `thien_phu\|dien_trach` | 56 | 36 | 20 (10/10) | 20 | 0 | new |
| 11 | `thai_duong\|thien_di` | 68 | 34 | 17 (9/8) | 17 | 0 | new |
| 12 | `cu_mon\|tai_bach` | 52 | 32 | 16 (5/11) | 16 | 0 | yes |
| 13 | `cu_mon\|tat_ach` | 56 | 32 | 16 (8/8) | 16 | 1 | new |
| 14 | `pha_quan\|tai_bach` | 52 | 32 | 20 (9/11) | 20 | 0 | yes |
| 15 | `thai_duong\|huynh_de` | 52 | 32 | 18 (8/10) | 18 | 1 | new |
| 16 | `thien_co\|tai_bach` | 68 | 32 | 16 (7/9) | 16 | 0 | yes |
| 17 | `thien_luong\|huynh_de` | 48 | 32 | 18 (9/9) | 18 | 0 | new |
| 18 | `vu_khuc\|tat_ach` | 64 | 32 | 16 (8/8) | 16 | 0 | yes |
| 19 | `liem_trinh\|phu_mau` | 68 | 28 | 16 (8/8) | 16 | 0 | new |
| 20 | `pha_quan\|thien_di` | 52 | 28 | 14 (7/7) | 14 | 0 | new |
| 21 | `tham_lang\|tu_tuc` | 48 | 28 | 16 (8/8) | 16 | 0 | yes |
| 22 | `that_sat\|menh` | 48 | 28 | 16 (7/9) | 16 | 0 | yes |
| 23 | `thien_co\|thien_di` | 56 | 28 | 16 (9/7) | 16 | 0 | new |
| 24 | `thien_dong\|tai_bach` | 48 | 28 | 14 (5/9) | 14 | 0 | yes |
| 25 | `thien_phu\|tu_tuc` | 60 | 28 | 20 (10/10) | 20 | 0 | new |
| 26 | `thien_tuong\|tai_bach` | 56 | 28 | 16 (7/9) | 16 | 1 | yes |
| 27 | `tu_vi\|tai_bach` | 68 | 28 | 16 (7/9) | 16 | 0 | new |
| 28 | `tham_lang\|no_boc` | 56 | 26 | 13 (6/7) | 13 | 0 | new |
| 29 | `tham_lang\|phu_the` | 52 | 26 | 13 (6/7) | 13 | 0 | yes |
| 30 | `thien_co\|tat_ach` | 68 | 26 | 13 (7/6) | 13 | 0 | new |
| 31 | `thien_dong\|thien_di` | 64 | 26 | 13 (7/6) | 13 | 0 | new |
| 32 | `tu_vi\|phu_the` | 68 | 26 | 15 (8/7) | 15 | 0 | new |
| 33 | `tu_vi\|phuc_duc` | 52 | 26 | 15 (11/4) | 15 | 0 | new |
| 34 | `cu_mon\|dien_trach` | 48 | 24 | 14 (7/7) | 14 | 0 | new |
| 35 | `pha_quan\|no_boc` | 48 | 24 | 12 (6/6) | 12 | 0 | new |
| 36 | `pha_quan\|quan_loc` | 48 | 24 | 12 (7/5) | 12 | 0 | new |
| 37 | `thai_am\|tu_tuc` | 52 | 24 | 12 (6/6) | 12 | 0 | new |
| 38 | `thien_co\|quan_loc` | 40 | 24 | 16 (8/8) | 16 | 0 | new |
| 39 | `thien_dong\|phu_the` | 36 | 24 | 14 (7/7) | 14 | 6 | yes |
| 40 | `thien_luong\|tu_tuc` | 56 | 24 | 14 (7/7) | 14 | 0 | new |
| 41 | `thien_phu\|phuc_duc` | 56 | 24 | 14 (9/5) | 14 | 0 | new |
| 42 | `thien_tuong\|tu_tuc` | 52 | 24 | 12 (6/6) | 12 | 0 | new |
| 43 | `tu_vi\|tat_ach` | 56 | 24 | 12 (6/6) | 12 | 0 | new |
| 44 | `vu_khuc\|quan_loc` | 68 | 24 | 14 (8/6) | 14 | 0 | new |
| 45 | `tham_lang\|quan_loc` | 56 | 22 | 11 (6/5) | 11 | 0 | new |
| 46 | `tham_lang\|tai_bach` | 48 | 22 | 13 (6/7) | 13 | 0 | yes |
| 47 | `tham_lang\|thien_di` | 56 | 22 | 13 (7/6) | 13 | 0 | new |
| 48 | `that_sat\|phu_mau` | 48 | 22 | 11 (4/7) | 11 | 0 | new |
| 49 | `thien_co\|phuc_duc` | 36 | 22 | 13 (8/5) | 13 | 0 | new |
| 50 | `thien_luong\|thien_di` | 52 | 22 | 11 (6/5) | 11 | 0 | new |

The actual NE group column is a slot-based set intersection with still-empty historical groups, not a counterfactual guaranteed improvement. Multiple units can contribute unresolved peers to a single NE slot; top40 unit frequencies in JSON are not disjoint. A NO_APPLICABLE is determined non-match, not a candidate to force open. No broad claims based on a single representative cause.

## Reconcile all prior 23 (not a repeated source audit)

The accepted [Phase14A reconciliation](../phase14/PHASE_14_DOT_HANDOFF_RECONCILIATION.md) accounts for all prior studies. Independently joined decoded artifact IDs from `ae23a354`, `06c9fc0f`, `585f53ec`: 89 old released → 90 released / 21 withheld (count includes M3 Thất Sát/Mệnh :19/:02). 14 cells changed in Phase 13 (11 successor/released cells, 3 withheld-only); other cells unchanged. REVISIONS-92 preserves identities and changes only Tham Lang/Tử Tức :3 to `d364198a…`, :4 to `14e410f4…`. No candidate/ID duplicate or fresh authority decision. Wave14A already disclosed DJ2/W1 discrepancy; Wave14B owns remaining eligible CO1-NONNET successors and Wave14D owns residual Scope-010 research. Do not duplicate those migrations or claim J2:616 still missing.

| Prior cell | NE raw | NE reporting groups any | Still-empty actual group flags | In current top50 |
|---|---:|---:|---:|:---:|
| `thai_duong\|no_boc` | 46 | 25 | 0 | yes |
| `thai_duong\|tai_bach` | 46 | 25 | 0 | yes |
| `tu_vi\|huynh_de` | 46 | 25 | 0 | yes |
| `tham_lang\|huynh_de` | 44 | 28 | 0 | yes |
| `cu_mon\|thien_di` | 40 | 22 | 0 | yes |
| `thien_luong\|tai_bach` | 40 | 20 | 0 | yes |
| `tham_lang\|dien_trach` | 36 | 18 | 0 | yes |
| `that_sat\|tu_tuc` | 36 | 20 | 0 | yes |
| `cu_mon\|tai_bach` | 32 | 16 | 0 | yes |
| `pha_quan\|tai_bach` | 32 | 20 | 0 | yes |
| `thien_co\|tai_bach` | 32 | 16 | 0 | yes |
| `vu_khuc\|tat_ach` | 32 | 16 | 0 | yes |
| `tham_lang\|tu_tuc` | 28 | 16 | 0 | yes |
| `that_sat\|menh` | 28 | 16 | 0 | yes |
| `thien_dong\|tai_bach` | 28 | 14 | 0 | yes |
| `thien_tuong\|tai_bach` | 28 | 16 | 1 | yes |
| `tham_lang\|phu_the` | 26 | 13 | 0 | yes |
| `thien_dong\|phu_the` | 24 | 14 | 6 | yes |
| `tham_lang\|tai_bach` | 22 | 13 | 0 | yes |
| `thien_phu\|quan_loc` | 22 | 11 | 0 | no |
| `thien_phu\|huynh_de` | 12 | 8 | 4 | no |
| `tu_vi\|quan_loc` | 12 | 6 | 0 | no |
| `that_sat\|tai_bach` | 0 | 0 | 0 | no |

Specific current improvement of evidence: historical groups flagged Thiên Phủ/Huynh Đệ, Thiên Đồng/Phu Thê and Thái Âm/Mệnh together on the same six residual groups. Actual current Thiên Đồng/Phu remains NE on six; Phủ/Huynh actual NE only four. Current rank also finds Cự Môn/Tật Ách, Thái Dương/Huynh Đệ and Thiên Tướng/Tài Bạch on one residual group each; accepted Phase14A attributes these to the same seventh male pattern. These are not additive. Thai Âm/Mệnh did not enter top50; no new exact count from this aggregate beyond that. Source and selection traces still needed before any eligibility claim.

## Female and Thân overlay (raw inputs, not unique groups)

| Slice | Clean | NE | Empty major | Empty Tier1 | All4 Tier1 | Thân Tier1 | Thân Tier1A |
|---|---:|---:|---:|---:|---:|---:|---:|
| female 312 inputs | 1136 | 1332 | 4 | 2 | 4 | 142 | 64 |
| male 312 inputs | 1112 | 1330 | 6 | 0 | 6 | 190 | 54 |

169 reporting groups per gender. Prior F01/F02/F03 remain major-empty (4 female raw inputs) by accepted exact 15-key reconciliation; F04/F05/F06/F07 lifted (clean after 1/1/2/1). Current measured counts match earlier accepted 06c9 cohort, with zero member disagreement. Distinct female empty groups = 3 and male = 4 per accepted record, no new group lift. The sole remaining priority Tier1-empty group is female (2 raw).

| Thân host | Inputs | Tier1 | Tier1A | Female inputs | Female Tier1 | Female Tier1A |
|---|---:|---:|---:|---:|---:|---:|
| menh | 104 | 82 | 10 | 52 | 46 | 6 |
| phuc_duc | 104 | 60 | 28 | 52 | 20 | 16 |
| quan_loc | 104 | 34 | 20 | 52 | 10 | 10 |
| thien_di | 104 | 40 | 16 | 52 | 14 | 8 |
| tai_bach | 104 | 80 | 24 | 52 | 36 | 14 |
| phu_the | 104 | 36 | 20 | 52 | 16 | 10 |

Thân/Tài 104 raw (52F) now has 24 Tier1A raw (14F) versus historical 0 Tier1A on all 52 reporting groups in old baseline. Exact per-group lift is not reconstructible from these raw totals; new reducer supplies group host any/all for final candidate. Thân remains overlay, not a 13th palace.

| Priority palace | Tier1 raw /624 | Tier1A raw /624 | Female Tier1 /312 | Female Tier1A /312 |
|---|---:|---:|---:|---:|
| menh | 426 | 150 | 246 | 90 |
| tai_bach | 274 | 110 | 140 | 66 |
| quan_loc | 220 | 140 | 106 | 78 |
| phu_the | 202 | 154 | 106 | 80 |

## Technical change and verification

Root cause fixed by the independent measurement implementation: existing worker already supplies exact slot vectors, cell histograms and canonical per-chart tier bitmasks; consume those in [the strict reducer](../../../scripts/evaluation/phase15TetCoverageReducer.mjs) and [bounded CLI](../../../scripts/evaluation/phase15TetCoverage.mjs) rather than change frozen Phase13L evidence or rerun a 50k benchmark. Strict runner requires exact HEAD, clean tracked/nonignored untracked worktree at start/end, identical tree and artifact/ledger/historical/worker/reducer/CLI LF hashes, expected release/key counts, explicit worker warm success, readiness ready and empty boot diagnostics, and full COMPLETE trace. Ordered major outcome and palace byte vectors, separate Tier1/Tier1A u16LE vector hashes, and ordered synthetic input/group digests are recorded for exact paired parity; equal aggregate counts alone are insufficient. Existing worker ready message gained only additive readiness fields; older consumers read original fields. All per-slot counts and histogram sums checked; unfilled palace index 255 rejected rather than counting worker’s initialized code0 as clean. Reporting/canonical keys retained only in process; aggregate output separates raw, any/all reporting groups, sex and host. Controls stay separate. No new authority, source, runtime admissions or rule side effects.

Targeted pure [test](../../../backend/test/phase15TetCoverageReducer.test.mjs): 8/8 PASS Node22.24.0, 546 ms (strict count and group disagreement/late-Tý, no raw group keys, fail-closed unfilled index, incomplete/mismatched hist, group/host/control drift, tier flags, tie ordering, fail-closed warm/readiness gate with identical counts, and exact vector hashes distinguish equal aggregate counts). CLI syntax PASS. Actual accepted ad hoc worker result is separate; strict reusable CLI final candidate invocation pending independent integration. No repeated broad run merely to reproduce old baseline.

Command (after exact committed snapshot and outside-worktree output):

```sh
node scripts/evaluation/phase15TetCoverage.mjs --expected-head=<40hex> --expected-released=1655 --expected-active-decisions=86 > /tmp/phase15-tet.json
```

Batch7/12 scope: current baseline and top50 representative mechanisms complete; per-population root-cause prevalence beyond sampled witnesses is UNKNOWN. No new official release or actual Phase15 before/after gain. Final candidate paired run and actual source-backed technical fixes remain integration tasks. Historical Phase14A data and current slot observations do not authorize newly missing predicates.

## Top50 exact representative pipeline trace

[Per-cell root-cause aggregate receipt](coverage-top50-probe.aggregate.json) records 50/50 selected actual NE, 50 COMPLETE, zero served; genuine accepted runtime boot ready/1,655/86 with empty diagnostics, unchanged published executor wrapped only to observe actual evaluation output. All 50 placement witnesses independently recast via canonical caster: target star actually occupies target function palace; display grade known and cohost geometry recorded. Display grade is not an adopted source-grade inference. No raw birth/chart payload or ordinal in committed receipt. First-NE order picked 49 male/1 female; this is a representative mechanism audit, not a female-generalization or incidence study.

All 55 unique undetermined unit identities match current artifact RELEASED and ledger exact contentDigest; sourceAuthentication/rights remain UNRESOLVED on all 55. 50 executor results UNRESOLVED, 3 APPLIES_UNDER_CONVENTION, 1 EXCLUDED, 1 DOES_NOT_APPLY; zero executor error/null or selection exception. Two negative results have decisive conventions, so the [gateway](../../../backend/src/knowledge/v3Release/v3Runtime.js) correctly holds them rather than counting convention-dependent negatives as settled. Three convention-positive units use `B3-ADJ-v1-016`, explicitly REJECT in accepted [current status](../CURRENT_STATUS.md). Do not activate them. One unresolved live peer in Thất Sát/Mệnh remains separate.

| Mechanism code | Representative cells | Undetermined unit identities | Disposition |
|---|---:|---:|---|
| `CONVENTION_OPEN` | 9 | 9 | Existing open domain/scope; needs decision |
| `CROSS_LINE_GRADE_CONTEST` | 2 | 2 | Conflicting source grades |
| `DN_BOUNDARY_OPEN` | 4 | 5 | Preserve Owner intermediate-hour hold |
| `FORMATION_UNDEFINED` | 37 | 40 | Explicit unresolved source operand; no geometry defect inferred |
| `OVERLAY_ONLY` | 2 | 2 | Overlay scope does not imply natal grade |
| `OVERLAY_PENDING_QBR01A` | 2 | 2 | Explicit Q-BR-01a hold |
| `READING_OPEN` | 3 | 3 | Reading/qualifier remains open |
| `UNKNOWN_CELL` | 4 | 4 | Source grade unresolved; no display promotion |
| `UNMARKED_IN_SOURCE` | 2 | 2 | Source not graded |
| `convention:B3-ADJ-v1-016` | 4 | 4 | Explicit rejected convention |
| `convention:CO-1` | 4 | 4 | Check frozen eligible nonnet scope; Anti Wave14B |
| `convention:EX-1` | 1 | 1 | Decisive exclusion convention; not clean negative |
| `convention:SCOPE-1` | 5 | 5 | Decisive source scope; not clean negative |
| `peer:UNRESOLVED` | 1 | 1 | Preserve unresolved peer; no suppression |

Non-additive across cells and units: 37/50 representative cells have FORMATION_UNDEFINED (40 units). [p2Encoding.js](../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js) annotates explicit `unresolved` nodes with research operand codes (including UNDEFINED_SET and fallback FORMATION_UNDEFINED); [reviewedPacket.js](../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js) maps RU.UNDEFINED_SET/RU.ERSHA to that code. This is not evidence that formation topology failed or that generic new formation detection can unlock 37 cells. Exact condition/exclusion paths retained in receipt. CO-1 eligible successors already belong to Phase14B; do not duplicate. Remaining source-grade/reading/authority open conditions require the exact scoped permission/source, not MATCH by default.

| Rank | Cell | Selected representative geometry (display) | Actual undetermined unit(s) | Mechanism tags |
|---:|---|---|---|---|
| 1 | `thai_duong\|no_boc` | Tị/M / solo | `P2:thai_duong:no_boc:1` UNRESOLVED<br>`P2:thai_duong:no_boc:2` UNRESOLVED | DN_BOUNDARY_OPEN; FORMATION_UNDEFINED |
| 2 | `thai_duong\|tai_bach` | Ngọ/M / solo | `P2:thai_duong:tai_bach:1` UNRESOLVED | DN_BOUNDARY_OPEN; FORMATION_UNDEFINED |
| 3 | `tu_vi\|huynh_de` | Dậu/B / tham_lang | `P2:tu_vi:huynh_de:1` UNRESOLVED | FORMATION_UNDEFINED; convention:SCOPE-1 |
| 4 | `tham_lang\|huynh_de` | Tuất/V / solo | `P2:tham_lang:huynh_de:1` UNRESOLVED | CROSS_LINE_GRADE_CONTEST; FORMATION_UNDEFINED |
| 5 | `cu_mon\|thien_di` | Mão/M / thien_co | `P2:cu_mon:thien_di:2` UNRESOLVED | CONVENTION_OPEN; READING_OPEN |
| 6 | `thai_duong\|tat_ach` | Ngọ/M / solo | `P2:thai_duong:tat_ach:2` UNRESOLVED | DN_BOUNDARY_OPEN; FORMATION_UNDEFINED |
| 7 | `thien_luong\|tai_bach` | Tị/H / solo | `P2:thien_luong:tai_bach:1` EXCLUDED<br>`P2:thien_luong:tai_bach:4` UNRESOLVED | FORMATION_UNDEFINED; OVERLAY_ONLY; UNKNOWN_CELL; convention:EX-1 |
| 8 | `tham_lang\|dien_trach` | Ngọ/H / solo | `P2:tham_lang:dien_trach:1` UNRESOLVED | FORMATION_UNDEFINED; convention:CO-1 |
| 9 | `that_sat\|tu_tuc` | Tị/V / tu_vi | `P2:that_sat:tu_tuc:2` UNRESOLVED | FORMATION_UNDEFINED; convention:CO-1 |
| 10 | `thien_phu\|dien_trach` | Tí/M / vu_khuc | `P2:thien_phu:dien_trach:1` UNRESOLVED<br>`P2:thien_phu:dien_trach:5` UNRESOLVED | FORMATION_UNDEFINED; convention:SCOPE-1 |
| 11 | `thai_duong\|thien_di` | Tị/M / solo | `P2:thai_duong:thien_di:1` UNRESOLVED | READING_OPEN; convention:CO-1 |
| 12 | `cu_mon\|tai_bach` | Hợi/Đ / solo | `P2:cu_mon:tai_bach:5` UNRESOLVED | FORMATION_UNDEFINED |
| 13 | `cu_mon\|tat_ach` | Mão/M / thien_co | `P2:cu_mon:tat_ach:1` UNRESOLVED | FORMATION_UNDEFINED; READING_OPEN |
| 14 | `pha_quan\|tai_bach` | Dậu/H / liem_trinh | `P2:pha_quan:tai_bach:5` UNRESOLVED<br>`P2:pha_quan:tai_bach:6` UNRESOLVED | FORMATION_UNDEFINED |
| 15 | `thai_duong\|huynh_de` | Dậu/H / thien_luong | `P2:thai_duong:huynh_de:1` UNRESOLVED | DN_BOUNDARY_OPEN; FORMATION_UNDEFINED |
| 16 | `thien_co\|tai_bach` | Mùi/Đ / solo | `P2:thien_co:tai_bach:5` UNRESOLVED | CONVENTION_OPEN |
| 17 | `thien_luong\|huynh_de` | Dậu/H / thai_duong | `P2:thien_luong:huynh_de:1` UNRESOLVED | FORMATION_UNDEFINED; OVERLAY_PENDING_QBR01A |
| 18 | `vu_khuc\|tat_ach` | Tị/H / pha_quan | `P2:vu_khuc:tat_ach:1` UNRESOLVED | FORMATION_UNDEFINED |
| 19 | `liem_trinh\|phu_mau` | Dậu/H / pha_quan | `P2:liem_trinh:phu_mau:3` UNRESOLVED | FORMATION_UNDEFINED |
| 20 | `pha_quan\|thien_di` | Tị/H / vu_khuc | `P2:pha_quan:thien_di:1` UNRESOLVED | FORMATION_UNDEFINED; UNKNOWN_CELL; UNMARKED_IN_SOURCE |
| 21 | `tham_lang\|tu_tuc` | Tuất/V / solo | `P2:tham_lang:tu_tuc:1` UNRESOLVED | CROSS_LINE_GRADE_CONTEST; FORMATION_UNDEFINED |
| 22 | `that_sat\|menh` | Dậu/H / vu_khuc | `M3:menh:that_sat:02` UNRESOLVED | CONVENTION_OPEN; convention:SCOPE-1; peer:UNRESOLVED |
| 23 | `thien_co\|thien_di` | Mùi/Đ / solo | `P2:thien_co:thien_di:1` APPLIES_UNDER_CONVENTION | convention:B3-ADJ-v1-016 |
| 24 | `thien_dong\|tai_bach` | Dần/M / thien_luong | `P2:thien_dong:tai_bach:3` UNRESOLVED | FORMATION_UNDEFINED |
| 25 | `thien_phu\|tu_tuc` | Thân/M / tu_vi | `P2:thien_phu:tu_tuc:4` UNRESOLVED | FORMATION_UNDEFINED |
| 26 | `thien_tuong\|tai_bach` | Hợi/Đ / solo | `P2:thien_tuong:tai_bach:7` UNRESOLVED | CONVENTION_OPEN |
| 27 | `tu_vi\|tai_bach` | Tí/B / solo | `P2:tu_vi:tai_bach:2` APPLIES_UNDER_CONVENTION | convention:B3-ADJ-v1-016 |
| 28 | `tham_lang\|no_boc` | Dần/Đ / solo | `P2:tham_lang:no_boc:2` UNRESOLVED | OVERLAY_PENDING_QBR01A |
| 29 | `tham_lang\|phu_the` | Tuất/V / solo | `P2:tham_lang:phu_the:5` UNRESOLVED | CONVENTION_OPEN |
| 30 | `thien_co\|tat_ach` | Mão/M / cu_mon | `P2:thien_co:tat_ach:2` UNRESOLVED | FORMATION_UNDEFINED |
| 31 | `thien_dong\|thien_di` | Sửu/H / cu_mon | `P2:thien_dong:thien_di:2` UNRESOLVED | FORMATION_UNDEFINED |
| 32 | `tu_vi\|phu_the` | Tị/M / that_sat | `P2:tu_vi:phu_the:1` UNRESOLVED | FORMATION_UNDEFINED |
| 33 | `tu_vi\|phuc_duc` | Tí/B / solo | `P2:tu_vi:phuc_duc:5` UNRESOLVED | FORMATION_UNDEFINED |
| 34 | `cu_mon\|dien_trach` | Dậu/M / thien_co | `P2:cu_mon:dien_trach:5` UNRESOLVED | FORMATION_UNDEFINED; convention:SCOPE-1 |
| 35 | `pha_quan\|no_boc` | Tị/H / vu_khuc | `P2:pha_quan:no_boc:1` DOES_NOT_APPLY<br>`P2:pha_quan:no_boc:3` UNRESOLVED | FORMATION_UNDEFINED; UNKNOWN_CELL; UNMARKED_IN_SOURCE; convention:SCOPE-1 |
| 36 | `pha_quan\|quan_loc` | Ngọ/M / solo | `P2:pha_quan:quan_loc:7` UNRESOLVED | FORMATION_UNDEFINED |
| 37 | `thai_am\|tu_tuc` | Thân/V / thien_co | `P2:thai_am:tu_tuc:1` UNRESOLVED | FORMATION_UNDEFINED; convention:CO-1 |
| 38 | `thien_co\|quan_loc` | Mùi/Đ / solo | `P2:thien_co:quan_loc:2` UNRESOLVED | FORMATION_UNDEFINED; convention:B3-ADJ-v1-016 |
| 39 | `thien_dong\|phu_the` | Tị/Đ / solo | `P2:thien_dong:phu_the:1` UNRESOLVED | FORMATION_UNDEFINED |
| 40 | `thien_luong\|tu_tuc` | Tị/H / solo | `P2:thien_luong:tu_tuc:2` UNRESOLVED | FORMATION_UNDEFINED; OVERLAY_ONLY; UNKNOWN_CELL |
| 41 | `thien_phu\|phuc_duc` | Hợi/Đ / solo | `P2:thien_phu:phuc_duc:7` UNRESOLVED | CONVENTION_OPEN |
| 42 | `thien_tuong\|tu_tuc` | Tí/V / liem_trinh | `P2:thien_tuong:tu_tuc:1` UNRESOLVED | CONVENTION_OPEN; FORMATION_UNDEFINED |
| 43 | `tu_vi\|tat_ach` | Tí/B / solo | `P2:tu_vi:tat_ach:1` APPLIES_UNDER_CONVENTION | convention:B3-ADJ-v1-016 |
| 44 | `vu_khuc\|quan_loc` | Sửu/M / tham_lang | `P2:vu_khuc:quan_loc:2` UNRESOLVED | FORMATION_UNDEFINED |
| 45 | `tham_lang\|quan_loc` | Hợi/H / liem_trinh | `P2:tham_lang:quan_loc:2` UNRESOLVED | FORMATION_UNDEFINED |
| 46 | `tham_lang\|tai_bach` | Tị/H / liem_trinh | `P2:tham_lang:tai_bach:4` UNRESOLVED | FORMATION_UNDEFINED |
| 47 | `tham_lang\|thien_di` | Tí/H / solo | `P2:tham_lang:thien_di:3` UNRESOLVED | FORMATION_UNDEFINED |
| 48 | `that_sat\|phu_mau` | Dậu/H / vu_khuc | `P2:that_sat:phu_mau:3` UNRESOLVED | FORMATION_UNDEFINED |
| 49 | `thien_co\|phuc_duc` | Tí/Đ / solo | `P2:thien_co:phuc_duc:7` UNRESOLVED | CONVENTION_OPEN |
| 50 | `thien_luong\|thien_di` | Dậu/H / thai_duong | `P2:thien_luong:thien_di:4` UNRESOLVED | CONVENTION_OPEN |

Confirmed root causes: explicit source/policy uncertainty and convention-dependent behavior in all 50 representatives. No missing placement or proven predicate/brightness/formation/selection/rendering runtime defect among these traced representatives; all traced blockers are existing RELEASED digest-bound identities, but missing additional eligible interpretations elsewhere cannot be ruled out; do not infer none exists elsewhere, and current exact NE prevalence by cause remains UNKNOWN. The separate prepared-cast binding and formation correctness implementation lanes address independently reproduced technical defects, not automatic coverage lifts. No new officially admitted or served interpretation, no new actual Phase15 gain claim.


## Counterfactual unique-group ceiling (actual NE incidence, not eligibility)

From the immutable accepted development outcome/palace vectors and exact normalized reporting keys, the union of top50 NE cells touches 566 raw inputs / 309 reporting groups (154 female, 155 male) / 283 canonical keys, including all 7 residual groups; prior23 touches 410 / 227 (107F,120M) / 205. Union of both = 570 / 311 / 285 (155F,156M), 1518 NE slots; no double count. All NE touches 622 / 337 / 311. These are upper-bound incidence sets if all corresponding blockers could legitimately be resolved; they are not eligibility or expected gains. No raw keys stored.
