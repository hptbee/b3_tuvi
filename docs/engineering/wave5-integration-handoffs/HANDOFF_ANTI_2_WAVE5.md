# Actionable Wave 5 Integration Handoff: Anti 3 `<->` Anti 2 (`HANDOFF_ANTI_2_WAVE5`)

> **Status: `PRIVATE_WAVE5_INTEGRATION_READY_INERT` — Prepared 2026-11-18 against `main` (`12172812`).**
> **Required Governance & Publication Locks:** `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`.
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this document or in [`backend/private/integrationHub/`](../../../backend/private/integrationHub/) or [`backend/private/supportingBridge/`](../../../backend/private/supportingBridge/) adopts a domain contract, registers a V3 candidate in [`v3-release.v1.json`](../../../backend/src/knowledge/v3Release/v3-release.v1.json), approves an editorial review, or alters [`backend/src/**`](../../../backend/src/). **Anti 1** remains the sole designated integration writer for `backend/src/knowledge/v3Release/**`, `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope extensions (`KA-01`, `KA-03`, `KA-04`, `KA-06`).

---

## 1. Executive Summary & Anti 3 `<->` Anti 2 Contract Matrix

This handoff documents the bidirectional technical interfaces, Layer-1/2/3 cross-engine verification contracts, 4-school supporting-star placement/brightness findings, and post-`OD-SUP-ALL-01` unlock sequences between **Anti 3** (Private Four-Layer Integration Hub & Comparative Verifiers: `#760`, `#761`, `#764`, `#765`, `#767`) and **Anti 2** (Supporting-Star Cross-Engine Bridge `#763`, 13-Batch Dependency Queue `#766` / `#769` / `#770` / `#771`, and Hardened Supporting Contract Evaluators `#772`).

| Handoff ID | Workstream | Anti 3 Private Module (`backend/private/integrationHub/`) | Anti 2 Module / Release-Preparation Artifact | Governing Domain Contracts & Decision Keys | Current Live Status on `main` (`12172812`) |
| :---: | --- | --- | --- | --- | --- |
| **H2-A** (`KA-03` / `KA-04`) | **Layer-2/3 Cross-Engine Supporting Bridge & 4-Palace Synthesis Evidence** | [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) (`#760`), [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`) | [`backend/private/supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) (`#763`), [`supportingPendingEval.js`](../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js) (`#772`), [`dependency-queue.v1.json`](../release-preparation/supporting-wave5-batches/dependency-queue.v1.json) (`#771`), Batches A–E (`#769`), F–J (`#770`), K–M (`#766`) | `MDC-SUPCTX/1` (`#SUP-EX1`, `#SUP-ZONE`, `#SUP-SOLO`, `#SUP-XIANGSHENG`), `MDC-SUPBR/1` (`#SUP-BR`), `MDC-SUPGRP/1` (`#SUP-GRP`), `MDC-SUPSET/1` (`#SUP-JI`, `#SUP-SISHA`, `#SUP-SHA`) — `9` `SUPPORTING_REACHABLE_DECISION_KEYS` | `INERT` (`0/9` supporting decision keys active under live `AUTHORITY_V2`; all `99` prepared cohorts across `94` cells evaluate fail-closed `UNRESOLVED`; `15/16` registered supporting V3 units are `RELEASED` and `1` `loc_ton:dien_trach:1` is `WITHHELD`). |
| **H2-B** (`KA-04` / `KA-06`) | **Cross-School Supporting Placement & Brightness Verification (`4` Schools)** | [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`), [`crossSchoolComparators.js`](../../../backend/private/formationParity/crossSchoolComparators.js) | [`supCtx.js`](../../../backend/src/knowledge/semantics/domainContracts/supCtx.js), [`supBr.js`](../../../backend/src/knowledge/semantics/domainContracts/supBr.js), [`supGrp.js`](../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), [`supSet.js`](../../../backend/src/knowledge/semantics/domainContracts/supSet.js) (`#772`), [`supbr-j2-wave3.v1.json`](../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json), [`SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md`](../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) | `MDC-SUPBR/1#SUP-BR`, `OD-CALC-LH-01`, `OD-SUP-KV-01`, `OD-SUP-TK`, `SP-01`, `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01` | `supBr.js` strictly isolated from `starStatus.json`; `FORBIDDEN_BRIGHTNESS_5` enforced; 4-school placement/brightness deltas classified under `DIFFERENCE_TAXONOMY` with `doctrinalSelection: "NONE"`. |
| **H2-C** (`KA-01` / `KA-03`) | **Post-`OD-SUP-ALL-01` & Tier-2 `SUP-EXT-BLOCKERS` Unlock Verification Sequence** | [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) (`#760`), [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`), [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`) | [`supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) (`#763`), [`OWNER_WAVE5_DECISION_PACKAGE.md`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md) (`#762`), [`supporting-wave5-batches/README.md`](../release-preparation/supporting-wave5-batches/README.md) (`#771`) | `OD-SUP-ALL-01` (`AUTHORITY_V2.scope-002`) + Tier-2 `SUP-EXT-BLOCKERS` (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`) | Turnkey 16-subset `closeDecisions()` matrix verified across `99` cohorts (`52` clean-AST cohorts in Tiers 1/3/5 + `47` ext-gated cohorts in Tiers 2/4/5). |

---

## 2. Workstream H2-A (`KA-03` / `KA-04`): Integration Contract Between `supportingBridge/index.js` (`#763`), Batches A–M (`#766`–`#772`), and Anti 3 (`#760`, `#761`, `#767`)

### 2.1 Direct Shared-Chart Interoperability Between `supportingBridge` (`#763`) and `integrationHub` (`#760`, `#767`)

Anti 2's [`backend/private/supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) (`#763`, `SUPPORTING_BRIDGE_VERSION = 'b3.private-supporting-bridge/1'`) directly imports and composes Anti 3's Wave 4 structural engines ([`formationsV3Ext/index.js`](../../../backend/private/formationsV3Ext/index.js) and [`trungChau60/index.js`](../../../backend/private/trungChau60/index.js)) and operates over the exact same normalized B3 natal chart (`castLocalChart`) as Anti 3's Wave 5 pipeline:

```mermaid
flowchart TD
    CHART["castLocalChart(birthInput)<br/>Canonical 93-Star Natal Chart & chartDigest"]
    CHART --> WCP["Anti 3: runFourLayerChartPipeline (#760)<br/>evaluateFourLayerNormalizedChart"]
    CHART --> XSV["Anti 3: verifyCrossSchoolChart (#761)<br/>4-School Comparative Verifier"]
    CHART --> M6B["Anti 3: buildM6EvidenceBridgeSync (#767)<br/>Dual-Envelope M6 Bridge"]
    CHART --> SBR["Anti 2: supportingBridge/index.js (#763)<br/>projectSupportingUnitToFormationSignals<br/>evaluateSupportingTrungChauContext<br/>buildFourPalaceSupportingEvidence<br/>runOfflineSupportingCrossEngineComparison"]

    QUEUE["Anti 2: dependency-queue.v1.json (#771)<br/>99 Cohorts / 94 Cells (Batches A–M)"] --> SBR
    SEM["Anti 2: supportingPendingEval.js (#772)<br/>supCtx.js, supBr.js, supGrp.js, supSet.js"] --> SBR

    SBR <-->|"FOUR_SYNTHESIS_PALACES:<br/>menh, phuc_duc, tai_bach, quan_loc"| M6B
    SBR <-->|"TRACKED_14_SUPPORTING_STARS &<br/>TRACKED_SUPPORTING_GROUPS"| WCP
```

### 2.2 Entrypoint-by-Entrypoint Contract Between Anti 2 (`#763`) and Anti 3 (`#760`, `#761`, `#767`)

| Anti 2 `supportingBridge` Export (`#763`) | Signature & Input Contract | Shared Structural Output & Anti 3 Consumer Alignment | Governance & Authority Enforcement |
| --- | --- | --- | --- |
| `resolveBridgeAuthority(options)` / `loadBridgePublishedAuthority(repoRoot, now)` | Accepts `options` with optional real B3 `authority` (`inspectAuthority`) or `repoRoot`. Rejects any spoofed boolean, plain object, `Set`, or simulated capability (`CALLER_AUTHORITY_CLAIM_REJECTED`). | Computes active supporting decision keys from `SUPPORTING_REACHABLE_DECISION_KEYS` (`9` keys across `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`) matching `wholeChartPipeline.js` (`#760`) and `m6EvidenceBridge.js` (`#767`). | Live `AUTHORITY_V2` fail-closed (`0/9` keys active on `main`); caller spoof attempts fail closed with `authorityStatus: "REJECTED_CALLER_AUTHORITY_CLAIM"`. |
| `projectSupportingUnitToFormationSignals(chart, rawP2Unit, options)` | Evaluates a single prepared supporting P2 unit (from Batches A–M) against a normalized B3 `chart` via [`evaluateSupportingPendingUnit`](../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js) (`#772`). | Maps the unit's `starId` and `palaceId` to Layer-2 formation operands (`TRACKED_SUPPORTING_GROUPS`: `locMa`, `lucCat`, `tuSat`, `khongKiep`, `lucSat`), `TRUSTED_FORMATION_DEFINITIONS`, and `evaluateFormationBatchV3Ext` (`formationsV3Ext`), preserving `borrowedOppositePreviewOnly: true` on VCD palaces. | Returns `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicServingAllowed: false`, `prose: null`, `score: null`, `netPolarity: null`. |
| `evaluateSupportingTrungChauContext(chart, options)` | Evaluates `TRACKED_14_SUPPORTING_STARS` (`loc_ton`, `thien_ma`, `van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_khoi`, `thien_viet`, `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`) across all 12 palaces. | Calls Anti 3's `evaluateAll12PalaceStarSystems`, `compareLucVuongVariantsOnChart`, and `evaluateTrungChauVcdVirtualLayer` (`trungChau60`), pairing each palace's 60-system major-star host state with its resident/converging supporting stars (`branchIndexRelations`). | Preserves `natalOccupancyMutated: false` and `d5BorrowingStatus: "UNRESOLVED"`; VCD opposite-palace stars are never promoted to *tọa thủ* host stars. |
| `buildFourPalaceSupportingEvidence(chart, rawP2Units, options)` | Aggregates supporting-star structural signals across `FOUR_SYNTHESIS_PALACES = ['menh', 'phuc_duc', 'tai_bach', 'quan_loc']` for a batch of prepared P2 units. | Aligns directly with `phucTaiQuanLinkage` and `tamPhuongTuChinhLinkage` in Anti 3's [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`). Belongs strictly to `EXPERIMENTAL_STRUCTURAL_ENVELOPE` until individual units are canonically `RELEASED` in `v3-release.v1.json`. | Never injects un-released or `WITHHELD` supporting cohorts into `RELEASED_EDITORIAL_ENVELOPE` (`verifyM6EnvelopeIsolation` enforces `0` experimental leakage). |
| `runOfflineSupportingCrossEngineComparison(chart, rawP2Units, options)` | Compares live fail-closed evaluation (`0` active `MDC-SUP*` keys) against an strictly internal offline structural probe (`OFFLINE_RESEARCH_SUP_KEYS = new Set(SUPPORTING_REACHABLE_DECISION_KEYS)`). | Verifies how each of the `99` prepared cohorts in Batches A–M transitions from `UNRESOLVED` (live) to `MATCH` / `NO_MATCH` / `UNRESOLVED` (offline 9-key probe) alongside Layer-2 formation and Trung Châu signals on the same `chart`. | `OFFLINE_RESEARCH_SUP_KEYS` is strictly internal to the comparison report, never exported as an authority capability, and keeps `publication: "WITHHELD"` and `interpretationAllowed: false`. |

### 2.3 Canonical 13-Batch Dependency Queue (`99` Cohorts Across `94` Cells in `#766`, `#769`, `#770`, `#771`, `#772`)

Anti 3's verification harnesses and `supportingBridge` respect the 5-tier, 13-batch partition defined in [`docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json`](../release-preparation/supporting-wave5-batches/dependency-queue.v1.json) (`#771`):

- **Tier 1 — Clean Contract-Subset Ready (`42` cohorts / `41` cells in `#769`):**
  - `batch-a-supctx-ready-1` (`9/9`, `MDC-SUPCTX/1`), `batch-b-supctx-ready-2` (`9/9`, `MDC-SUPCTX/1`), `batch-c-supbr-ready` (`8/8`, `MDC-SUPBR/1` + `MDC-SUPCTX/1`), `batch-d-supset-ready-1` (`8/8`, `MDC-SUPCTX/1` + `MDC-SUPSET/1`), `batch-e-supset-and-trio-ready` (`8/7`, `MDC-SUPBR/1` + `MDC-SUPCTX/1` + `MDC-SUPSET/1`, including all `5/5` Wave 3 Handoff Trio cells: `kinh_duong:thien_di`, `da_la:phuc_duc`, `da_la:no_boc`, `da_la:thien_di`, `van_khuc:tat_ach`).
- **Tier 2 — Source-Ready Extended-Blocker Gated (`40` cohorts / `40` cells in `#770`):**
  - `batch-f-supctx-ext-gated` (`10/10`), `batch-g-supbr-ext-gated` (`7/7`), `batch-h-supset-ext-gated-1` (`8/8`), `batch-i-supset-ext-gated-2` (`8/8`), `batch-j-supset-ext-gated-3` (`7/7`) — gated on `SUP-EXT-BLOCKERS` (`OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01`), with `5` `or`-branching cohorts (`van_khuc:quan_loc:1`, `van_khuc:tat_ach:1`, `hoa_tinh:no_boc:1`, `linh_tinh:dien_trach:1`, `linh_tinh:huynh_de:1`) already yielding `MATCH` on their clean limb while keeping their unresolved limb fail-closed (`#772`).
- **Tiers 3, 4 & 5 — `SUPGRP` Co-Host & V3 Sibling/Successors (`17` cohorts / `13` cells in `#766`):**
  - `batch-k-supgrp-cohost-ready` (`7/7` clean `SUPGRP` co-host cohorts, including `4` `thien_khoc`/`thien_hu` × `menh`/`phu_mau` and `2` `van_xuong`/`van_khuc` × `huynh_de`), `batch-l-supgrp-blocked-ext` (`6/4` ext-gated `SUPGRP` cohorts), and `batch-m-v3-sibling-successors` (`4/2`: `P2:dia_kiep:menh:1` sibling of released `:2`, plus `P2:loc_ton:dien_trach:2..4` superseding `HOLD_DO_NOT_SUBMIT` `:1`).

---

## 3. Workstream H2-B (`KA-04` / `KA-06`): Cross-School Supporting Placement & Brightness Verification Findings

Anti 3's [`verifyCrossSchoolChart(chartOrBirthInput, options)`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`) and [`compareSupportingPlacementsBySchool`](../../../backend/private/formationParity/crossSchoolComparators.js) audit supporting-star placement and brightness across the 4 traditions (`vn-tam-hop-default`, `trung-chau-luc-ban-trieu`, `trung-chau-vuong-dinh-chi`, `bac-phai-phi-tinh`). Below are the exact verification findings handed off to Anti 2:

### 3.1 Supporting Brightness Isolation (`supBr.js` vs `starStatus.json` & `FORBIDDEN_BRIGHTNESS_5`)

1. **`supBr.js` vs `starStatus.json` Discrepancies Classified as `SOURCE_DISPUTE` / `DELIBERATE_SCHOOL_CONVENTION`:**
   - Under `MDC-SUPBR/1#SUP-BR`, [`supBr.js`](../../../backend/src/knowledge/semantics/domainContracts/supBr.js) (`#772`) binds **exclusively** to [`supbr-j2-wave3.v1.json`](../../../backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json) (`contentSha256: a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff`) covering only `van_khuc` (12 branches, `J2:404–407`), `kinh_duong` (8 reachable branches, `J2:454–455`), and `da_la` (8 reachable branches, `J2:468–469`).
   - `compareBrightnessBySchool` in `crossSchoolVerifier.js` (`#761`) explicitly records and preserves (without averaging or overriding `supBr.js`):
     - **`van_khuc`:** 5 polarity inversions between `J2`/`WQC` and B3's Layer-1 UI table `starStatus.json` at `Sửu (2)`, `Thìn (5)`, `Tỵ (6)`, `Hợi (12)` (`J2` favourable `入廟`/`得地`/`旺地` vs `starStatus.json` `H`) and `Tuất (11)` (`J2` `陷地` vs `starStatus.json` `Đ`), plus `Dần (3)` (`J2` `和平` folded via `INF-SUPBR-FOLD-01` vs `starStatus.json` `Đ`).
     - **`kinh_duong`:** Branch conflicts at `Tý (1)` and `Dậu (10)` (`W1C`/`W1V` `旺` vs `J2`/`WQC`/`WS3` `陷地`), plus unmapped token `閑宮` at `J2:459` (`kinh_duong:menh`), which `supBr.js` rightly evaluates as fail-closed `UNRESOLVED`. Structurally impossible branches (`Dần, Thân, Tỵ, Hợi` — the *Tứ Sinh* branches where `Lộc Tồn` never places `Kình Dương`) are rejected by `supBr.js` as `UNRESOLVED`.
     - **`da_la`:** Branch conflict at `Hợi (12)` (`W1V` `地` vs `J2`/`WQC`/`WS3` `陷地`). Structurally impossible branches (`Tý, Ngọ, Mão, Dậu` — the *Tứ Chính* branches where `Lộc Tồn` never places `Đà La`) are rejected by `supBr.js` as `UNRESOLVED`.
2. **`FORBIDDEN_BRIGHTNESS_5` & 26 Non-`J2` Supporting Brightness Cells (`OD-SUPBR-EXT-01`):**
   - `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, and `van_xuong` (`FORBIDDEN_BRIGHTNESS_5`), along with `loc_ton:menh`, have **no** `J2` brightness table in `supbr-j2-wave3.v1.json`.
   - Anti 3's comparative tables never leak `starStatus.json` or Trung Châu brightness grades into `supBr.js`; all 26 non-`J2` brightness-conditioned supporting cells remain gated on [`OD-SUPBR-EXT-01`](../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md).

### 3.2 Supporting Placement Invariants & School-Variant Audits (`compareSupportingPlacementsBySchool`)

| Supporting Star / Ring Group | B3 Layer-1 Engine Invariant & `MDC-SUP*` Contract Rule | Cross-School Verification Finding (`crossSchoolVerifier.js` `#761`) | Taxonomy Classification & Governing Decision |
| --- | --- | --- | --- |
| **`Lộc Tồn`, `Kình Dương`, `Đà La`** (`#SUP-RING-LOC-TON`) | Placed by birth-year stem (`luuNien` / natal year stem); `Kình Dương` is always `Lộc Tồn + 1` (clockwise) and `Đà La` is always `Lộc Tồn - 1` (counter-clockwise). `Kình Dương` and `Đà La` **never co-occupy** the same palace (`SUPGRP_NEVER_COHOST_PAIRS`) and occupy only 8 branches each. | Identical across `vn-tam-hop-default`, `trung-chau-luc-ban-trieu`, and `trung-chau-vuong-dinh-chi`. Excluded from `bac-phai-phi-tinh` 18-star core mode (`KHAM_THIEN_18_CORE_STAR_IDS`), which includes only 14 Chính Tinh + `Văn Xương`, `Văn Khúc`, `Tả Phụ`, `Hữu Bật`. | **Invariant (`0` implementation errors)**; `Kình–Đà` same-palace conjunctions in `catalogV2.js` flagged in the 10 unreachable predicates. |
| **`Hỏa Tinh`, `Linh Tinh`** (`#SUP-SET-LUC-SAT` / `SISHA-A`) | Placed by birth-year branch *Tam Hợp* group + birth-hour branch (`phuRing.json` Vietnam/Toàn Thư default). | Compares B3's default year-branch + hour-branch rule against alternative Trung Châu / gender-directed (`Dương Nam Âm Nữ thuận, Âm Nam Dương Nữ nghịch`) variants without mutating Layer-1 natal occupancy. | `DELIBERATE_SCHOOL_CONVENTION` (`doctrinalSelection: "NONE"`). |
| **`Thiên Khôi`, `Thiên Việt`** (`OD-SUP-KV-01` & `#SUP-PAIR-RULE`) | Placed by birth-year stem via `khoiMap.json` and `vietMap.json`. `Thiên Khôi` and `Thiên Việt` **never co-occupy** the same palace on any of the 10 Heavenly Stems (`SUPGRP_NEVER_COHOST_PAIRS`). | Compares `Canh` / `Tân` / `Nhâm` / `Quý` stem-table variants (`Toàn Thư` `J1:16` vs Vietnamese *Tân Biên* `W4`) and confirms 0/10 stems co-locate `Khôi` and `Việt`. | `SOURCE_DISPUTE` / `DELIBERATE_SCHOOL_CONVENTION` governed by [`OD-SUP-KV-01`](../../planning/adoption/OD-SUP-KV-01.decision.md) (`12` `Khôi–Việt` `JOINT` cells remain permanently barred under `CO_HOST_ONLY`). |
| **`Lưu Hà`** (`OD-CALC-LH-01` / `SP-01`) | `LUU_HA_TABLES` in [`schoolProfile.js`](../../../backend/src/engine/schoolProfile.js) holds multiple table variants across stems. | `compareSupportingPlacementsBySchool` exposes the stem-table delta across `LUU_HA_TABLES` without altering the default profile; contextual `luu_ha` stays held (`SP-01` / `OD-CALC-LH-01`). | `UNADOPTED_DOMAIN_DECISION` / `SOURCE_DISPUTE` (`SP-01` closed at runtime). |
| **`Tả Phụ`–`Hữu Bật` & `Văn Xương`–`Văn Khúc`** (`#SUP-PAIR-RULE` / `#SUP-SET-LUC-CAT`) | Placed by lunar birth month (`Tả/Hữu` from `Thìn/Tuất`) and birth hour (`Xương/Khúc` from `Thìn/Tuất`). Co-locate at `Sửu (2)` and `Mùi (8)`. | Confirms Anti 2's `508/508` `ta_phu`/`huu_bat:phu_the` co-host geometry theorem and mandatory host/co-host self-exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH` in `supSet.js` `#772`) so `Tả/Hữu/Xương/Khúc` never self-match `加吉`. | **Invariant (`0` implementation errors)**; `batch-k-supgrp-cohost-ready` (`#766`) ready for `MDC-SUPGRP/1` + `MDC-SUPCTX/1`. |
| **6 Mandatory Identity Quarantines (`#734`, `OD-SUP-TK`)** | `天空` in *Toàn Thư* = `dia_khong` (hour-based, never `thien_khong` `Thái Tuế + 1`); `DZ1485` (`死符=天刑`) excluded; `兩重華蓋` != `hoa_cai`; `武曲寡宿` != `qua_tu`; `台輔/三台/八座` office nouns != star IDs; `dai_hao` != `tue_pha`. | `crossSchoolVerifier.js` and `supportingPendingEval.js` (`#772`) enforce all 6 quarantines and reject `DZ1485_SHIBA_FEIXING_SYSTEM`. | **Hard Quarantine Active (`0` leakage across all 4 schools)**. |

---

## 4. Workstream H2-C (`KA-01` / `KA-03`): Actionable Unlock Verification Sequence Post-`OD-SUP-ALL-01` & Tier-2 `SUP-EXT-BLOCKERS`

### 4.1 Phase 1 — Immediate Verification Once Owner Posts `OD-SUP-ALL-01` (or `OD-WAVE5-ALL-01`)

When the Owner posts `OD-SUP-ALL-01` (or `OD-WAVE5-ALL-01` from [`OWNER_WAVE5_DECISION_PACKAGE.md §1 / §5.4`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md)):

1. **Step 1 — Anti 1 Materializes `AUTHORITY_V2.scope-002` & the 4 Supporting Adoption Records (`KA-01`):**
   - Anti 1 promotes the staged `.adoption.v2.json` files for `MDC-SUPCTX/1` (`S1..S4`), `MDC-SUPBR/1` (`S1`), `MDC-SUPGRP/1` (`S1`), and `MDC-SUPSET/1` (`S1..S3`) along with `AUTHORITY_V2.scope-002.json`, updates `adoptionPins.v2.json`, and advances `V3_DOMAIN_AUTHORITY_V2_BASE`.
   - `closeDecisions()` in [`contracts.js`](../../../backend/src/knowledge/semantics/domainContracts/contracts.js) activates all **9 `SUPPORTING_REACHABLE_DECISION_KEYS`** (respecting `SUP-ZONE` -> `SUP-EX1`, `SUP-JI`, `SUP-SISHA` -> `SUP-SHA`).
2. **Step 2 — Run Anti 2 + Anti 3 Joint Cross-Engine Verification (`KA-04` / `KA-06`):**
   - Run `resolveBridgeAuthority()` and `runOfflineSupportingCrossEngineComparison(chart, units)` in [`backend/private/supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) (`#763`): live `resolveBridgeAuthority()` now reports all `9` supporting decision keys active (`activeCount === 9`), matching the offline 9-key structural probe `100%` (`divergenceCount === 0`).
   - Verify the exact 99-cohort / 94-cell unlock counts from [`unlock-simulation-wave15.json`](../../planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json) (`Subset 15`):
     - **`52` clean-AST cohorts** across **Tier 1 (`Batches A–E`, `42` cohorts / `41` cells)**, **Tier 3 (`Batch K`, `7` cohorts / `7` cells)**, and **Tier 5 (`Batch M`, `3` clean `loc_ton:dien_trach:2..4` cohorts / `1` cell)** transition to `CLEAN_CONTRACT_ELIGIBLE` (subject to the 3 non-`J2` locator/plate gates on `thien_ma:phu_the:1..2` and `van_khuc:phuc_duc:1`).
     - **`5` `or`-branching Tier-2 cohorts** (`van_khuc:quan_loc:1`, `van_khuc:tat_ach:1`, `hoa_tinh:no_boc:1`, `linh_tinh:dien_trach:1`, `linh_tinh:huynh_de:1`) evaluate `MATCH` on their clean limb (`52 + 5 = 57` total positive-match cohorts across `54` cells), while their unresolved limb stays fail-closed pending Tier-2 `SUP-EXT-BLOCKERS`.
     - **`42` remaining ext-gated cohorts** across Tiers 2, 4, and 5 (`P2:dia_kiep:menh:1`) remain fail-closed `UNRESOLVED` on all host witnesses until their specific `SUP-EXT-BLOCKERS` decisions are adopted.
3. **Step 3 — Clean-Batch Registration, Independent Gemini Editorial Review & Dual-Envelope Check (`KA-03` / `KA-07`):**
   - Anti 1 registers the unlocked clean cohorts (starting with `batch-a`..`batch-e`, `batch-k`, and `loc_ton:dien_trach:2..4` in `batch-m`) as `WITHHELD` in `v3-release.v1.json` (keeping `P2:loc_ton:dien_trach:1` `HOLD_DO_NOT_SUBMIT`).
   - Each registered candidate undergoes two independent `default`-tier Gemini editorial reviews (`gemini-4-carbon-high` and `gemini-4-hydrogen-high` under [`OD-REV-DEFAULT-AGY-01`](../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)).
   - As each batch transitions to `RELEASED` in `v3-release.v1.json`, Anti 3's `buildM6EvidenceBridge` (`#767`) automatically surfaces the newly released supporting units inside `releasedEditorialEnvelope` (and across `phucTaiQuanLinkage` / `tamPhuongTuChinhLinkage`) while `verifyM6EnvelopeIsolation` continues to guarantee `experimentalInjectionCount === 0`.

### 4.2 Phase 2 — Tier-2 & Tier-4 Extended-Blocker Unlock Sequence (`SUP-EXT-BLOCKERS`)

To unlock the remaining **`47` unresolved-leaf cohorts** across **Tier 2 (`Batches F–J`, `40` cohorts)**, **Tier 4 (`Batch L`, `6` cohorts)**, and **Tier 5 (`P2:dia_kiep:menh:1`)**, the Owner selects options in [`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md`](../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md):

1. **`OD-SUPBR-EXT-01` (Secondary Supporting Brightness Profile for 26 Non-`J2` Cells):** Resolves whether `FORBIDDEN_BRIGHTNESS_5` (`van_xuong`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`) and `loc_ton:menh` / `kinh_duong:menh` (`閑宮`) adopt a secondary brightness profile (`W1C`/`WQC`/`starStatus.json`) or remain permanently fail-closed `UNRESOLVED`.
2. **`OD-SUP-VERB-HAO-01` (Supporting Tail Verbs `湊`/`分`/`助`/`合照`, `耗忌` Identity, and Co-Star Relation Scope):** Resolves `HAO_KY_IDENTITY` (`9` cohorts, coordinated with `MDC-D3/1#L-10`), `TAIL_VERB_THAU`, `COSTAR_RELATION_SCOPE`, and `TAIL_VERB_HUU` (`P2:dia_kiep:menh:1`).
3. **`OD-SUP-THAN-01` (`身命` / `身宮` Scope in Supporting Palace Entries):** Resolves whether supporting clauses naming `身` or `身命` (`van_xuong:menh`, `ta_phu:thien_di`, etc.) require an explicit `body_palace` predicate or evaluate on the functional palace host.

---

## 5. Verification Commands for Anti 2 `<->` Anti 3 Integration

```bash
node --test \
  backend/test/supportingWave5Anti3Bridge.test.mjs \
  backend/test/supportingWave5Queue.test.mjs \
  backend/test/supportingWave5BatchesReady.test.mjs \
  backend/test/supportingWave5BatchesExtGated.test.mjs \
  backend/test/supportingWave5BatchesBlockedOverlap.test.mjs \
  backend/test/supportingWave5Semantics.test.mjs \
  backend/test/anti3Wave6SupportingWitnesses.test.mjs \
  backend/test/anti3Wave5FourLayerPipeline.test.mjs \
  backend/test/anti3Wave5CrossSchoolVerification.test.mjs \
  backend/test/anti3Wave5M6EvidenceBridge.test.mjs \
  backend/test/anti3Wave5HandoffsAndIntegration.test.mjs \
  && node scripts/check-doc-links.mjs
```

---

## 6. Wave 6 Supporting Structural Witnesses & 14-Batch Parity Update (`PRs #776, #779, #783–#796, #799, #801, #806, #808`)

1. **Wave 5 Batch N (`#776`) & Fast-Lane / Wave 6 Supporting Expansion (`#779`, `#783`–`#796`, `#799`, `#801`):**
   - **14-Batch Dependency Queue (`105` cohorts across `100` distinct cells):** Expanded from 13 batches (`99` cohorts / `94` cells) to **14 batches (`batch-a`..`batch-n`, `105` cohorts / `100` distinct cells)** with [`batch-n-pre553-menh-ext-6/batch.v1.json`](../release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json) (`6` cohorts / `6` cells: `P2:loc_ton:menh:1`, `P2:kinh_duong:menh:1`, `P2:thien_ma:phu_the:1..2`, `P2:van_khuc:phuc_duc:1`, `P2:thien_khoc:menh:1`).
   - **Post-Adoption Fast-Lane (`#775` / `#779`):** [`POST_ADOPTION_FAST_LANE.md`](../release-preparation/POST_ADOPTION_FAST_LANE.md) documents the inert promotion preflight over live `AUTHORITY_V2` without registering or releasing candidates.
   - **Anti 2 Wave 6 Deliverables (`sa01`..`sa16`, `#783`–`#796`, `#799`, `#801`):** Delivered [`wave6SemanticPredicates.js`](../../../backend/private/supportingWave6/wave6SemanticPredicates.js) and [`supporting-wave6-expansion`](../release-preparation/supporting-wave6-expansion) while keeping `backend/src/**` and live `MDC-SUP*` contracts untouched.
2. **Anti 3 Wave 6 `supportingStructuralWitnesses.js` (`#806`, [`supportingStructuralWitnesses.js`](../../../backend/private/integrationHub/supportingStructuralWitnesses.js)):**
   - **`verifySupportingStructuralWitnessCatalog()`:** Independently verifies all 6 WS-06 supporting-star structural interaction dimensions across real `castLocalChart` witnesses:
     - `FAMILY_1_LUC_CAT_LOC_MA` (`ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `loc_ton`, `thien_ma` across `menh`, `tai_bach`, `quan_loc`, `thien_di`),
     - `FAMILY_2_LUC_SAT_TU_SAT` (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`),
     - `FAMILY_3_CAT_SAT_GIAI_NO_NETTING` (side-by-side retention of `catCount`, `satCount`, `giaiCount` across all 6 Trung Châu formation states with `netScore: null` and `polarityNetting: "FORBIDDEN"`),
     - `FAMILY_4_COHOST_PAIRS_AND_IMPOSSIBILITY` (positive co-host witnesses at `Mùi (8)` / `Sửu (2)` for `Tả–Hữu` and `Xương–Khúc` + exhaustive 10-stem `0/10` non-co-occupancy proof for `Kình–Đà` and `Khôi–Việt`),
     - `FAMILY_5_BRIGHTNESS_AND_PLACEMENT_DISPUTES` (`supBr.js` 3-star `28`-cell `J2` profile verification + `FORBIDDEN_BRIGHTNESS_5` fail-closed `UNRESOLVED` enforcement),
     - `FAMILY_6_SELF_EXCLUSION_AND_XIANGSHENG` (`supSet.js` `EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH` verification + `supCtx.js` `supctx_xiangsheng` male vs female branch encodings).
   - **`verifySupportingWave5BatchesStructuralParity()`:** Audits all **14 Wave 5 batch JSONs (`105` cohorts across `100` distinct cells, `379` `ENGINE_CAST` witness controls)**, confirming 100% live fail-closed (`UNRESOLVED` under default `0/9` active `MDC-SUP*` keys), 100% offline 9-key evaluation parity (`58` clean `MATCH` cohorts + `47` ext-gated `UNRESOLVED` cohorts), 100% `tam_phuong_tu_chinh` zone agreement with Anti 2's `supportingBridge`, and `0` ID collisions with [`supporting-star-release.v1.json`](../../../backend/src/knowledge/stars/supporting-star-release.v1.json).

