# Supporting Cross-Engine Private Bridge (`backend/private/supportingBridge/`)

> **Status:** `WITHHELD` / Private Layer-2/3 Engineering Bridge (`b3.private-supporting-bridge/1`)  
> **Public Runtime Exposure:** `NONE` (`publicServingAllowed: false`, `interpretationAllowed: false`, `registeredInV3Release: false`)

## 1. Purpose & Isolation Boundary

`backend/private/supportingBridge/index.js` bridges **Anti 2** (Supporting-Star Contextual Knowledge & `MDC-SUP*` Domain Contracts) with **Anti 3** (Layer-2/3 Formation AST `formationsV3Ext`, Trung Châu 60-Star-System Geometry `trungChau60`, and future M6 4-Palace Synthesis):

- Lives strictly under `backend/private/supportingBridge/` (covered by `scripts/trust/trust-roots.json`).
- **Zero production reachability:** Nothing inside `backend/src/` or `frontend/src/` imports `backend/private/supportingBridge/`. The locked 8 production `domainContracts/*` importers in `backend/test/domainContractsTrust.test.mjs` remain untouched.
- **Pure deterministic structural output:** All outputs are deep-frozen (`Object.freeze`), free of prose (`prose: null`), free of numeric scoring (`score: null`), and free of polarity netting (`netPolarity: null`) per `docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md`.

## 2. Unforgeable Authority Gate (`resolveBridgeAuthority`)

- Resolves live Owner authority exclusively via `loadPublishedDomainAuthority`, `inspectAuthority`, `decisionLanes`, and `activeDecisions`.
- **Anti-spoofing:** Rejects caller-supplied booleans (`{ d2: true }`, `{ supCtx: true }`, `{ d5: true }`, `{ sp01: true }`, etc.), plain objects, `Set`/`Array` instances, Proxy/getter traps, and `SIMULATED_ADOPTION_TEST_ONLY` capabilities (`spoofRejected: true`, `authorityMode: 'AI_NO_DECISION'`).
- **Fail-closed defaults:** All unadopted contracts (`MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `MDC-D2/1`, `MDC-D4/1`, `MDC-D5/1`, `MDC-D7/1`, `MDC-SP01/1`) report `status: 'UNRESOLVED'` and `gateState: 'AI_NO_DECISION'`.

## 3. Exported Capabilities

1. **`resolveBridgeAuthority(options)`**
   - Verifies live Owner `AUTHORITY_V2` state and reports per-contract gate statuses (`supCtx`, `supBr`, `supGrp`, `supSet`, `d2`, `d4`, `d5`, `d7`, `sp01`).
2. **`projectSupportingUnitToFormationSignals(chart, p2Unit, options)`**
   - Projects a supporting `p2Unit` (or prepared cohort entry, stripped of all editorial fields) across `star_present`, `supctx_zone_tail`, `supctx_solo`, `supgrp_cohost`, `supset_ji`, `supset_sisha`, and `supset_sha` onto `formationsV3Ext` (`prepareFormationChartV3Ext`, `evaluateTreeV3Ext`, `evaluateFormationBatchV3Ext`).
   - Verifies structural zone agreement (`target`, `opposite`, `tam_hop_partners`, `tam_phuong_tu_chinh`) and school-profile isolation (`validateSchoolProfileId`, rejecting `MODERN_HEURISTIC_DO_NOT_ADOPT`).
3. **`evaluateSupportingTrungChauContext(chart, options)`**
   - Combines `evaluateAll12PalaceStarSystems`, `compareLucVuongVariantsOnChart`, and `evaluateTrungChauVcdVirtualLayer` (`DEFAULT_FAIL_CLOSED_D5`) with 14-star supporting occupancy (`loc_ton`, `thien_ma`, `van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_khoi`, `thien_viet`, `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`) across all 12 palaces.
   - **VCD Non-Borrowing Invariant:** On `Vô Chính Diệu` (`VCD`) palaces, `hostMajorStarIds` is strictly `[]`, `d5Status` stays `'UNRESOLVED'`, and opposite-palace major stars appear only in `oppositeMajorPreview` with `borrowedOppositePreviewOnly: true` and `treatedAsToaThuHost: false`.
4. **`buildFourPalaceSupportingEvidence(chart, p2Units, options)`**
   - Projects deterministic structural supporting-star evidence across `{ menh, phuc_duc, tai_bach, quan_loc }`, citing exact `unitId`s, live `AUTHORITY_V2` evaluation statuses (`UNRESOLVED` while `MDC-SUP*` remain inactive), and Cát / Sát / Lộc Mã vectors with `prose: null`, `score: null`, `netPolarity: null`.
5. **`runOfflineSupportingCrossEngineComparison(chart, p2Units, options)`**
   - Quarantined offline structural research helper (`mode: 'OFFLINE_STRUCTURAL_RESEARCH_ONLY'`, `authorityVerified: false`, `decisionAdopted: false`, `publication: 'WITHHELD'`, `interpretationAllowed: false`, `publicServingAllowed: false`). Compares live fail-closed `AUTHORITY_V2` outcomes against offline structural probe statuses and `formationsV3Ext` / `trungChau60` / 4-palace projections without claiming adoption or emitting prose.

## 4. Three-Anti Coordination Alignment (`KA-04` / `KA-06` / `KA-07`)

Per `docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md`:
- **`KA-04` (Supporting Semantics & Evidence) ↔ `KA-06` (School & Structural Integration):** Aligns Anti 2's prepared `MDC-SUP*` predicate semantics (`SUPCTX`, `SUPBR`, `SUPGRP`, `SUPSET`) with Anti 3's Layer-2/3 engines (`formationsV3Ext`, `trungChau60`, and the four-layer structural pipeline `backend/private/integrationHub/wholeChartPipeline.js` `b3.private-four-layer-chart-pipeline/1`) on identical `ENGINE_CAST` charts while keeping school profiles strictly isolated (`validateSchoolProfileId`, never overriding Nam Phái runtime defaults).
- **`KA-07` (M6 4-Palace Synthesis Evidence):** `buildFourPalaceSupportingEvidence` prepares deterministic `{ menh, phuc_duc, tai_bach, quan_loc }` unit citations and Cát / Sát / Lộc Mã vectors with `prose: null`, `score: null`, and `netPolarity: null` while `MDC-D4/1` and `MDC-SUP*` remain `UNRESOLVED`.
