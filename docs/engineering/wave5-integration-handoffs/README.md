# Anti 3 Wave 5 — Verified Interpretation Integration & Cross-Anti Technical Handoffs

> **Status: `PRIVATE_WAVE5_INTEGRATION_READY_INERT` — Prepared 2026-11-18 against `main` (`20bb636563ca5248cc6f0c19a8852fa8cd8b9388`).**
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Every Anti 3 Wave 5 module lives strictly under [`backend/private/integrationHub/`](../../../backend/private/integrationHub/) (outside `backend/src/` and `frontend/src/`), emits deep-frozen structural data with `publication: 'WITHHELD'`, `editorialRelease: 'WITHHELD'`, `interpretationAllowed: false`, `publicExposure: false`, and `httpRoutes: false`, and requires an unforgeable B3 domain-authority capability (`inspectAuthority` / `inspectAuthorityV2` or a `WeakSet`-minted `createInertSimulationToken`). Nothing in this directory adopts a domain contract, registers a V3 candidate, submits or approves an editorial review, or serves public prose.

---

## 1. Executive Overview & Architectural Purpose

Anti 3 Wave 5 delivers the **Verified Interpretation Integration Architecture** required by [THREE_ANTI_KNOWLEDGE_ACTIVATION.md](../../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) (`KA-05`, `KA-06`, `KA-07`, `KA-08`), [FOUR_LAYER_ARCHITECTURE_CONTRACT.md](../../tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md), and [MASTER_ROADMAP.md](../../planning/MASTER_ROADMAP.md). It unifies the four Wave 4 private structural engines ([`formationsV3Ext`](../../../backend/private/formationsV3Ext/index.js), [`trungChau60`](../../../backend/private/trungChau60/index.js), [`phiTinh`](../../../backend/private/phiTinh/index.js), and [`formationParity`](../../../backend/private/formationParity/index.js)) with B3's canonical release and domain-contract infrastructure under a strict **Four-Layer Real-Chart Pipeline**:

- **Layer 1 — Natal Casting & Geometry (`LAYER_1_NATAL_AND_GEOMETRY`):** Deterministic B3 natal chart casting (`castLocalChart`), 12-palace functional mapping (`PALACE_FUNCTION_ORDER`), *Tam Phương Tứ Chính* / *Tam Hợp* / *Xung Chiếu* / *Giáp* geometry (`branchIndexRelations`), 14 *Chính Tinh* + 79 *Phụ Tinh* (93-star natal catalog) occupancy, *Vô Chính Diệu* (VCD) identification, and canonical SHA-256 `chartDigest`.
- **Layer 2 — Trung Châu 60 Star Systems & Classical Formations (`LAYER_2_TRUNG_CHAU_AND_FORMATIONS`):** 12-orbit / 60-system / 144-state topography (`identifyChartOrbit`, `evaluateAll12PalaceStarSystems`), Lục Bân Triệu vs Vương Đình Chi 6-state formation pipeline (`evaluateTrungChauFormationState`, `compareLucVuongVariantsOnChart`), VCD virtual-borrowing inspection (`compareAll12PalacesVcdVirtual`, `borrowedStarsMutateOccupancy: false`), and dual V1/V3Ext formation evaluation (`evaluateFormationBatch`, `evaluateFormationBatchV3Ext`) gated on `MDC-D2/1`.
- **Layer 3 — Bắc Phái Phi Tinh & M7 Temporal Overlay (`LAYER_3_PHI_TINH_AND_TEMPORAL`):** Ngũ Hổ Độn palace stems (`resolvePalaceStems`), *Lai Nhân Cung* (`identifyLaiNhanCung`), directed *Phi Hóa* graph across both the 18-star Khâm Thiên subset and the 93-star board (`buildPhiHoaGraph`), `MDC-D3/1#L-10` natal-only guard (`evaluateD3NatalGuardVector`), and the 5-stage M7 temporal pilot (`evaluateTemporalPilotOnChart`) gated on `MDC-D7/1` and `MDC-D3/1`.
- **Layer 4 — Controlled Source-Attributed Evidence Integration (`LAYER_4_CONTROLLED_EVIDENCE_INTEGRATION`):** Dual-envelope M6 synthesis bridging (`buildM6EvidenceBridge`, `buildM6EvidenceBridgeSync`) connecting Anti 1's [`buildReleasedSynthesis`](../../../backend/src/interpretation/releasedSynthesis.js) (`#768`) and [`projectM6Evidence`](../../../backend/src/knowledge/semantics/m6Evidence/index.js) with Wave 4/5 structural evidence across all 9 required linkage dimensions, without mutating `backend/src/**` or `fingerprintM6Software()`.

### Handoff Documents in This Package

1. **[README.md](./README.md) *(this document)*:** Executive architecture overview, Wave 5 module inventory, non-negotiable security & governance invariants, and the Three-Anti integration matrix.
2. **[HANDOFF_ANTI_1_WAVE5.md](./HANDOFF_ANTI_1_WAVE5.md):** Actionable engineering handoff to **Anti 1** (Domain Authority, `FD-P3-28` / `P3C-28-02` first formation pilot under `MDC-D2/1`, M6 dual-envelope synthesis bridge under `MDC-D4/1`, M7 5-stage temporal pilot under `MDC-D7/1` / `MDC-D3/1`, and the 9 `catalogV2.js` conflict groups + 10 mathematical impossibility proofs).
3. **[HANDOFF_ANTI_2_WAVE5.md](./HANDOFF_ANTI_2_WAVE5.md):** Actionable engineering handoff to **Anti 2** (Supporting-Star Contextual Coverage, interoperability with [`backend/private/supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) `#763`, 99-cohort / 94-cell Batches A–M across the 9 `SUPPORTING_REACHABLE_DECISION_KEYS`, 4-school supporting placement & brightness taxonomy, and the post-`OD-SUP-ALL-01` verification checklist).

---

## 2. Anti 3 Wave 5 Module Inventory (`backend/private/integrationHub/`)

All Wave 5 integration modules reside under [`backend/private/integrationHub/`](../../../backend/private/integrationHub/) and are verified by dedicated unit and adversarial test suites under `backend/test/`:

| Module / File | Schema / Version Constant | Merged PR / Workstream | Primary Entrypoints & Exports | KA Workstream & Scope |
| --- | --- | :---: | --- | --- |
| [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) | `FOUR_LAYER_PIPELINE_VERSION = 'b3.private-four-layer-chart-pipeline/1'` | `#760` (`W5-1`) | `runFourLayerChartPipeline(birthInput, options)`, `evaluateFourLayerNormalizedChart(chart, options)`, `FOUR_LAYER_GOVERNANCE_LOCKS` | **`KA-06` / `KA-07`:** End-to-end 4-layer deterministic structural pipeline over real B3 charts across all 12 normalized school profile aliases. |
| [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) | `CROSS_SCHOOL_VERIFIER_VERSION = 'b3.private-cross-school-verifier/1'` | `#761` (`W5-6`) | `verifyCrossSchoolChart(chartOrBirthInput, options)`, `auditCrossSchoolCatalogDisputes()`, `verifyImplementationParityWithProbe(chartOrBirthInput, faultInjector)`, `FOUR_SCHOOL_IDS`, `DIFFERENCE_TAXONOMY`, `LEGITIMATE_SCHOOL_SCOPES` | **`KA-06` / `KA-04`:** Cross-school comparative verifier across `vn-tam-hop-default`, `trung-chau-luc-ban-trieu`, `trung-chau-vuong-dinh-chi`, and `bac-phai-phi-tinh` using a 5-category difference taxonomy and declarative fault injection. |
| [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js) | `FD_P3_28_PILOT_VERSION = 'b3.private-fd-p3-28-pilot/1'` | `#764` (`W5-3`) | `inspectFdP328PilotArtifacts()`, `evaluateFdP328OnChart(chartOrBirthInput, options)`, `runFdP328PilotDemonstration(options)`, `FD_P3_28_PILOT_WITNESSES`, `FD_P3_28_PILOT_GOVERNANCE_LOCKS` | **`KA-05`:** First P3 Formation Pilot for `FD-P3-28` (*Phiếm Thủy Đào Hoa*, `combo_28`, `phu-giai/84`, candidate `P3C-28-02`) verifying `definitionDigestV1`, `passageDigest`, positive/negative witnesses (`P1`, `P2`, `N1..N4`), `FX-02` exclusion with `FD-P3-27`, and `1 / 46` unit eligibility under `MDC-D2/1` (`S1..S3`). |
| [`temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js) | `TEMPORAL_PILOT_VERSION = 'b3.private-temporal-pilot/1'` | `#765` (`W5-5`) | `evaluateTemporalPilotOnChart(birthInput, queryContext, options)`, `runTemporalPilotVectorVerification()`, `runTemporalVectorSuite`, `TEMPORAL_PILOT_GOVERNANCE_LOCKS` | **`KA-08`:** 5-stage private M7 temporal pilot (`natalAnchor -> daiVanPointer -> luuNienPointer -> profileTransformations -> unresolvedBoundaries`) validating `MDC-D7/1#D7-LN1` (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`), non-natal D-3 refusal (`TU_HOA_DECADAL_OUT_OF_SCOPE`), `DV-5_PARALLEL_NAMED_CANDIDATES`, and all committed Part A/B/C golden vectors. |
| [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) | `M6_EVIDENCE_BRIDGE_VERSION = 'b3.private-m6-evidence-bridge/1'` | `#767` (`W5-4`) | `buildM6EvidenceBridge(birthInput, options)`, `buildM6EvidenceBridgeSync(birthInput, options)`, `verifyM6EnvelopeIsolation(bridgeReport)`, `propagateUnknowns(bridgeReport)`, `REQUIRED_LINKAGE_DIMENSIONS`, `M6_BRIDGE_GOVERNANCE_LOCKS` | **`KA-07`:** Dual-envelope M6 synthesis bridge pairing `RELEASED_EDITORIAL_ENVELOPE` ([`buildReleasedSynthesis`](../../../backend/src/interpretation/releasedSynthesis.js)) with `EXPERIMENTAL_STRUCTURAL_ENVELOPE` across all 9 required linkage dimensions with zero prose concatenation. |
| [`index.js`](../../../backend/private/integrationHub/index.js) & [`e2eDemonstration.js`](../../../backend/private/integrationHub/e2eDemonstration.js) | `INTEGRATION_HUB_VERSION = 'b3.private-integration-hub/1'` / `DEMO_VERSION = 'b3.private-e2e-structural-demo/1'` | `#746`, `#751` (Wave 4 base; barrel update queued post-`W5-2R`) | `evaluatePrivateStructural(chart, options)`, `createInertSimulationToken(spec)`, `isInertSimulationToken(token)`, `deriveAuthorityScopeFromDecisions(decisions)`, `runDemo(input, options)` | **`KA-06`:** Core authority capability verification, `WeakSet`-minted inert simulation tokens, spoof-flag rejection, and 4-engine structural hub. |
| `goldenChartCorpus.js` *(sibling workstream `W5-2R`)* | `b3.private-golden-chart-corpus/1` | `W5-2R` (`anti3/w5-golden-chart-corpus`, pending merge) | Golden-chart regression corpus runner and multi-school benchmark harness (wired into `integrationHub/index.js` by the main orchestrator after `W5-2R` merges) | **`KA-06`:** Deterministic golden-chart witness sweeps across classical AST fixtures (`30`), minimal perturbations (`44`), and 518,400-state Sexagenary histograms (`85`) backed by [`witnessPerturbationAndHistograms.js`](../../../backend/private/formationParity/witnessPerturbationAndHistograms.js). |

---

## 3. Non-Negotiable Security, Privacy & Governance Invariants

Every module in `backend/private/integrationHub/` enforces the following eight defense-in-depth invariants:

1. **Strict Directory & Import Isolation (`backend/private/` vs `backend/src/`):**
   - Nothing under `backend/src/` or `frontend/src/` imports any file from `backend/private/**`.
   - `backend/test/domainContractsTrust.test.mjs` and `fingerprintM6Software()` in `backend/src/knowledge/semantics/m6Evidence/` remain completely untouched.
   - Zero public HTTP routes, zero Express middleware registrations, and zero client-reachable endpoints expose Wave 4/5 structural engines.
2. **Hardened Publication & Prose Locks:**
   - Every root report, layer bundle, envelope, and linkage dimension carries:
     - `publication: 'WITHHELD'`
     - `editorialRelease: 'WITHHELD'`
     - `interpretationAllowed: false`
     - `publicExposure: false`
     - `httpRoutes: false`
     - `promotedToCatalog: false`
     - `sourceAuthentication: 'UNRESOLVED'`
     - `rights: 'UNRESOLVED'`
     - `expertVerified: false`
3. **Unforgeable B3 Capability Verification & Fail-Closed Spoof Rejection:**
   - Domain gates (`d1`, `d2`, `d2Struct`, `d2Digest`, `d2Unit`, `d3`, `d3Natal`, `d3NonNatal`, `d4`, `d5`, `d6`, `d7`, `d8`, `d8a`, `sp01`) default to `'NOT_ADOPTED'` (`AUTHORITY_CONTEXT`).
   - A gate opens **only** when the caller supplies either:
     1. A genuine B3 domain-authority capability verified by [`inspectAuthority`](../../../backend/src/knowledge/semantics/domainContracts/authority.js) / [`inspectAuthorityV2`](../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (`authorityMode: 'REAL_CAPABILITY'`, `simulated: false`), or
     2. An explicit inert simulation token minted in-memory by `createInertSimulationToken({ decisions })` and registered in `MINTED_SIMULATION_TOKENS` (`WeakSet`, `authorityMode: 'INERT_SIMULATION'`, `simulated: true`).
   - Any ad-hoc boolean or forged authority object (`{ d2Adopted: true }`, `{ approved: true }`, `{ interpretationAllowed: true }`, `{ kind: 'b3-domain-contract-authority', adopted: true }`) is immediately rejected with `reasonCode: 'CALLER_AUTHORITY_CLAIM_REJECTED'`, recording the offending keys in `spoofedFlags` and forcing all gates closed.
4. **Defensive Input Sanitization & Caller-Chart Immutability:**
   - All inputs and options pass through [`snapshotData`](../../../backend/src/knowledge/semantics/plainSnapshot.js) with bounded node/depth/key/string limits (`INPUT_SNAPSHOT_LIMITS`, `CHART_SNAPSHOT_LIMITS`) and `hasHostileOwnDescriptors` checks.
   - `Proxy` objects, getters/setters, non-enumerable properties, Symbol keys, circular structures, and prototype-pollution keys (`__proto__`, `constructor`, `prototype`) fail closed (`INVALID_OPTIONS` / `INVALID_CHART` / `INVALID_CHART_INPUT`).
   - Caller chart objects are never mutated; `verifyCrossSchoolChart` and `verifyImplementationParityWithProbe` verify `hashCanonical(chart)` before and after execution (`natalOccupancyMutated: false`, `callerChartUnmutated: true`).
5. **Zero Numeric Fortune Scoring & Zero Polarity Netting (`OD-INTERP-01`, `OD-INTERP-02`, `D4-R5`, `D4-R6`):**
   - `numericScoring: 'FORBIDDEN'`, `polarityNetting: 'FORBIDDEN'`, `predictiveClaims: 'FORBIDDEN'`.
   - Countervailing favourable and unfavourable readings or structural catalysts/breakers are retained side-by-side (`bothSidesKept: true`, `winner: null`, `netting: false`, `contradiction: false`).
   - Output finalizers in [`conflictGroupVerifier.js`](../../../backend/private/formationParity/conflictGroupVerifier.js) and [`witnessPerturbationAndHistograms.js`](../../../backend/private/formationParity/witnessPerturbationAndHistograms.js) recursively scan output keys and throw if any forbidden evaluative stem (`score`, `weight`, `rank`, `rate`, `pct`, `prob`, `confidence`, `netPolarity`, `fortune`, `prose`, `advice`) appears.
6. **Strict Two-Envelope Non-Concatenation in M6 Synthesis (`m6EvidenceBridge.js`):**
   - `releasedEditorialEnvelope` (`envelopeId: 'RELEASED_EDITORIAL_ENVELOPE'`, `experimentalInjectionCount: 0`) contains only canonically `RELEASED` and runtime-authorized units served via `v3Runtime.interpretIdentified` inside [`buildReleasedSynthesis`](../../../backend/src/interpretation/releasedSynthesis.js).
   - `experimentalStructuralEnvelope` (`envelopeId: 'EXPERIMENTAL_STRUCTURAL_ENVELOPE'`, `audience: 'PRIVATE_EXPERIMENTAL_STRUCTURAL_ONLY'`) holds private Wave 4/5 evaluations (`formationsV3Ext`, `trungChau60`, `phiTinh`, `formationParity`).
   - `verifyM6EnvelopeIsolation(bridgeReport)` verifies 0 experimental keys leaked into `releasedSynthesis`, 0 non-released units in editorial evidence, and 0 mingled provenance citations.
7. **Legitimate School-Scope Isolation (`crossSchoolVerifier.js`):**
   - Compares `vn-tam-hop-default`, `trung-chau-luc-ban-trieu`, `trung-chau-vuong-dinh-chi`, and `bac-phai-phi-tinh` strictly within their legitimate comparison families (`LEGITIMATE_SCHOOL_SCOPES`) with `doctrinalSelection: 'NONE'` and `selectedSchool: null`.
   - Actively blocks 5 forbidden cross-layer conflations (e.g., stripping Layer-2 Tam Hợp boards to Bắc Phái's 18 stars, injecting Tam Hợp brightness or Tuần/Triệt into Khâm Thiên, or mutating Tam Hợp natal occupancy with Trung Châu VCD borrowed opposite stars).
8. **Natal-First Temporal Ordering & Non-Natal D-3 Lock (`temporalPilot.js`):**
   - Bare civil years (`1990` or `{ year: 1990 }`) are refused (`BARE_CIVIL_YEAR_FORBIDDEN`); full `{ day, month, year }` dates are converted via `convertB3` with explicit Tết (`E-4b`), `leapDay15`, and `1984 UTC+7 vs UTC+8` boundary sensitivity checks.
   - `MDC-D3/1#L-10` remains locked to `NATAL_ONLY`; non-natal Tứ Hóa layers (`DAI_VAN_TU_HOA`, `TIEU_VAN_TU_HOA`, `LUU_NIEN_TU_HOA`, `LAI_NHAN_DECADE_OVERLAY`) are refused with `TU_HOA_DECADAL_OUT_OF_SCOPE` (`NON_NATAL_D3_REFUSED_LAYERS`).

---

## 4. Three-Anti Wave 5 Integration Map

The diagram and table below summarize how Anti 3's Wave 5 modules connect to **Anti 1** (Domain Authority, Canonical V3 Release Ledgers, M6 Released Synthesis & Product QA) and **Anti 2** (Supporting-Star Semantic Contracts `MDC-SUP*`, 13-Batch Dependency Queue & `supportingBridge`):

```mermaid
flowchart TD
    subgraph Anti1["Anti 1 — Authority, Canonical Ledgers & Released Synthesis"]
        A1_PKG["OWNER_WAVE5_DECISION_PACKAGE.md (#762)<br/>MDC-SUP*, MDC-D2/1, MDC-D4/1, MDC-D7/1"]
        A1_AUTH["domainContracts/authority.js & authorityV2.js<br/>contracts.js (closeDecisions)"]
        A1_SYN["interpretation/releasedSynthesis.js (#768)<br/>releasedSynthesisSections.js"]
        A1_V3["v3Release/v3Runtime.js & v3-release.v1.json"]
    end

    subgraph Anti2["Anti 2 — Supporting Semantics, Batches A–M & Supporting Bridge"]
        A2_SEM["domainContracts/supCtx.js, supBr.js, supGrp.js, supSet.js<br/>supportingPendingEval.js (#772)"]
        A2_QUEUE["supporting-wave5-batches/dependency-queue.v1.json (#771)<br/>Batches A–E (#769), F–J (#770), K–M (#766)"]
        A2_BRIDGE["private/supportingBridge/index.js (#763)<br/>9 SUPPORTING_REACHABLE_DECISION_KEYS"]
    end

    subgraph Anti3["Anti 3 — Private Four-Layer Integration Hub & Comparative Verifiers"]
        A3_PIPE["private/integrationHub/wholeChartPipeline.js (#760)"]
        A3_FD28["private/integrationHub/fdP328Pilot.js (#764)"]
        A3_M6["private/integrationHub/m6EvidenceBridge.js (#767)"]
        A3_TEMP["private/integrationHub/temporalPilot.js (#765)"]
        A3_XSCH["private/integrationHub/crossSchoolVerifier.js (#761)"]
    end

    A1_PKG -->|"Post-Owner Comment Pins"| A1_AUTH
    A1_AUTH -->|"Real Capability / closeDecisions()"| A3_PIPE
    A1_AUTH -->|"MDC-D2/1 (S1..S3)"| A3_FD28
    A1_AUTH -->|"MDC-D4/1 (S1)"| A1_SYN
    A1_AUTH -->|"MDC-D7/1 (S1) & MDC-D3/1"| A3_TEMP
    A1_AUTH -->|"MDC-SUP* (9 Keys)"| A2_BRIDGE

    A1_SYN -->|"RELEASED_EDITORIAL_ENVELOPE (read-only)"| A3_M6
    A3_PIPE -->|"EXPERIMENTAL_STRUCTURAL_ENVELOPE"| A3_M6
    A3_FD28 -->|"P3C-28-02 Eligibility & Witness Proof"| A1_V3

    A2_SEM -->|"AST Predicates & Hardened Evaluators"| A2_BRIDGE
    A2_QUEUE -->|"99 Cohorts / 94 Cells"| A2_BRIDGE
    A2_BRIDGE <-->|"Layer 2/3 Formation & 4-Palace Signals"| A3_PIPE
    A2_BRIDGE <-->|"4-School Supporting Placement & Brightness Audit"| A3_XSCH
```

### Cross-Team Handoff Summary Matrix

| Flow ID | Source -> Target | Primary Anti 3 Modules | Target Team Modules / Artifacts | Governing Contracts & Decision Keys | Detailed Handoff Document |
| :---: | --- | --- | --- | --- | --- |
| **H1-A** (`KA-05`) | **Anti 3 -> Anti 1** | [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js) (`#764`) | [`FD-P3-28.interpretation-candidate.withheld.json`](../../planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json), [`d2FormationAuthority.js`](../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js), `v3-release.v1.json` | `MDC-D2/1` (`MDC-D2/1#D2-STRUCT`, `MDC-D2/1#D2-DIGEST`, `MDC-D2/1#D2-UNIT`) via `OD-D2-MIN-01` / `OD-D247-MIN-01` | [HANDOFF_ANTI_1_WAVE5.md §2](./HANDOFF_ANTI_1_WAVE5.md) |
| **H1-B** (`KA-07`) | **Anti 3 <-> Anti 1** | [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`), [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) (`#760`) | [`releasedSynthesis.js`](../../../backend/src/interpretation/releasedSynthesis.js) (`#768`), [`releasedSynthesisSections.js`](../../../backend/src/interpretation/releasedSynthesisSections.js), [`m6Evidence/index.js`](../../../backend/src/knowledge/semantics/m6Evidence/index.js) | `MDC-D4/1` (`MDC-D4/1#D4-A`) via `OD-D4-MIN-01` / `OD-D247-MIN-01` | [HANDOFF_ANTI_1_WAVE5.md §3](./HANDOFF_ANTI_1_WAVE5.md) |
| **H1-C** (`KA-08`) | **Anti 3 -> Anti 1** | [`temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js) (`#765`) | [`temporalEvaluation.js`](../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js), [`d7Temporal.js`](../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js), [`d3TuHoa.js`](../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js) | `MDC-D7/1` (`MDC-D7/1#D7-LN1`) & `MDC-D3/1` (`MDC-D3/1#L-10` natal-only lock) via `OD-D7-MIN-01` | [HANDOFF_ANTI_1_WAVE5.md §4](./HANDOFF_ANTI_1_WAVE5.md) |
| **H1-D** (`KA-06`) | **Anti 3 -> Anti 1** | [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`), [`conflictGroupVerifier.js`](../../../backend/private/formationParity/conflictGroupVerifier.js) | [`catalogV2.js`](../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js), [`D2/DECISION_MEMO.md`](../../planning/adoption/pending/D2/DECISION_MEMO.md) | Post-`MDC-D2/1` follow-up adjudication (`D2P-3`, `D2P-5`, `D2P-6`, `D2P-7`, `D2P-8`, `D2P-11`) | [HANDOFF_ANTI_1_WAVE5.md §5](./HANDOFF_ANTI_1_WAVE5.md) |
| **H2-A** (`KA-03` / `KA-04`) | **Anti 3 <-> Anti 2** | [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) (`#760`), [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`) | [`supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js) (`#763`), [`dependency-queue.v1.json`](../release-preparation/supporting-wave5-batches/dependency-queue.v1.json) (`#771`), [`supportingPendingEval.js`](../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js) (`#772`) | `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` (`9` `SUPPORTING_REACHABLE_DECISION_KEYS`) | [HANDOFF_ANTI_2_WAVE5.md §2](./HANDOFF_ANTI_2_WAVE5.md) |
| **H2-B** (`KA-04` / `KA-06`) | **Anti 3 -> Anti 2** | [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`), [`crossSchoolComparators.js`](../../../backend/private/formationParity/crossSchoolComparators.js) | [`supCtx.js`](../../../backend/src/knowledge/semantics/domainContracts/supCtx.js), [`supBr.js`](../../../backend/src/knowledge/semantics/domainContracts/supBr.js), [`supGrp.js`](../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), [`supSet.js`](../../../backend/src/knowledge/semantics/domainContracts/supSet.js), [`SUP-EXT-BLOCKERS`](../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) | `OD-CALC-LH-01`, `OD-SUP-KV-01`, `OD-SUP-TK`, `SP-01`, `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, `OD-SUP-THAN-01` | [HANDOFF_ANTI_2_WAVE5.md §3](./HANDOFF_ANTI_2_WAVE5.md) |
| **H2-C** (`KA-01` / `KA-03`) | **Anti 3 <-> Anti 2 -> Anti 1** | [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js), [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) | [`supportingBridge/index.js`](../../../backend/private/supportingBridge/index.js), Batches A–E (`#769`), F–J (`#770`), K–M (`#766`) | Post-`OD-SUP-ALL-01` (`AUTHORITY_V2.scope-002`) private preflight & editorial dispatch verification | [HANDOFF_ANTI_2_WAVE5.md §4](./HANDOFF_ANTI_2_WAVE5.md) |

---

## 5. Verification Commands

Run the focused Wave 5 handoff and documentation link checks from the repository root:

```bash
node --test backend/test/anti3Wave5HandoffsAndIntegration.test.mjs && node scripts/check-doc-links.mjs
```

To execute the underlying Anti 3 Wave 5 module regression suites:

```bash
node --test \
  backend/test/anti3Wave5FourLayerPipeline.test.mjs \
  backend/test/anti3Wave5CrossSchoolVerification.test.mjs \
  backend/test/anti3Wave5FdP328Pilot.test.mjs \
  backend/test/anti3Wave5TemporalPilot.test.mjs \
  backend/test/anti3Wave5M6EvidenceBridge.test.mjs \
  backend/test/anti3Wave5HandoffsAndIntegration.test.mjs
```

---

## 6. Wave 6 Advanced Interpretation Integration Update (`PRs #802–#808`)

In **Wave 6**, Anti 3 strengthened and integrated the private four-layer interpretation architecture across all 12 workstreams (`WS-01`..`WS-12`), synchronized with Anti 1's Wave 6 merges (`#797`, `#798`, `#800`) and Anti 2's 14 Wave 5 batches (`105` cohorts across `100` distinct cells) + 16 Wave 6 supporting deliverables (`#783`–`#796`, `#799`, `#801`):

| Wave 6 PR | Workstreams | Primary Modules & New Verifiers | Key Wave 6 Verification Invariants |
| :---: | :---: | --- | --- |
| **`#802`** (`bb3b5f5e`) | `WS-01` | [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js), [`index.js`](../../../backend/private/integrationHub/index.js): `verifyWholeChartPipelineCompleteness()`, `AUTHORITY_CONTEXT.inactiveSupportingContracts`, `SUPPORTING_REACHABLE_DECISION_KEYS` | Verifies all 12 functional palaces, Mệnh–Thân–Cục, 93-star positions, formation candidates, 4-layer execution, and 9 supporting decision keys in `createInertSimulationToken`. |
| **`#803`** (`922dbf65`) | `WS-02`, `WS-03` | [`starSystemsGeometry.js`](../../../backend/private/trungChau60/starSystemsGeometry.js), [`evaluateExt.js`](../../../backend/private/formationsV3Ext/evaluateExt.js): `verifyAll60StarSystemsCatalogAndOrbits()`, `evaluateFormationThanhPhaBienV3Ext()`, `evaluateCatalogThanhPhaBienV3Ext()` | Exhaustively verifies all 60 Trung Châu star systems (`SYS-01`..`SYS-60`) across all 144 `(tuViBranch, targetBranch)` states (`120` populated + `24` VCD) and 5 distinct non-netted *Thành–Phá–Biến* states (`applicability`, `breakingConditions`, `rescueConditions`, `variation`, `unresolvedEvidence`). |
| **`#804`** (`e95e9a8a`) | `WS-04` | [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js): `verifyFdP328PublicPrivateParity()`, `verifyFdP328PilotReadiness()` | Cross-evaluates all 10 `FD-P3-28 / P3C-28-02` (*Phiếm Thủy Đào Hoa*) witnesses (`4` Anti 1 `PILOT_WITNESS_SPECS` + `6` Anti 3 `FD_P3_28_PILOT_WITNESSES`) across public and private verifiers with 100% digest and outcome parity. |
| **`#805`** (`d63b2dd9`) | `WS-05`, `WS-08` | [`cyclesAndRelations.js`](../../../backend/private/phiTinh/cyclesAndRelations.js), [`temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js): `verifyTuHoaPhiTinhCrossSchoolMatrix()`, `verifyM7TemporalAuthorityAndConventions()` | Audits all 10 Heavenly Stems × 4 schools (`5` consensus + `5` disputed stems `Mậu`, `Canh`, `Tân`, `Nhâm`, `Quý` with `winner: null`), *Tự Hóa* (`Ly Tâm`/`Hướng Tâm`), *Kỵ Chuyển Kỵ* (`MAX_CHAIN_DEPTH = 12`), and M7 5-layer temporal boundaries (`TU_HOA_DECADAL_OUT_OF_SCOPE`, `datedEvents: "FORBIDDEN"`). |
| **`#806`** (`c95f8b33`) | `WS-06` | [`supportingStructuralWitnesses.js`](../../../backend/private/integrationHub/supportingStructuralWitnesses.js): `verifySupportingStructuralWitnessCatalog()`, `verifySupportingWave5BatchesStructuralParity()` | Verifies 6 supporting interaction families (`Lục Cát + Lộc Mã`, `Lục Sát + Tứ Sát`, `Cát–Sát–Giải`, co-host vs `0/10` `Kình–Đà` & `Khôi–Việt`, `supBr.js` + `FORBIDDEN_BRIGHTNESS_5`, and `supSet` self-exclusion + `supctx_xiangsheng`) plus all 14 Wave 5 batches (`105` cohorts / `100` cells / `379` `ENGINE_CAST` controls). |
| **`#807`** (`f8742703`) | `WS-07`, `WS-09` | [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js), [`goldenChartCorpus.js`](../../../backend/private/integrationHub/goldenChartCorpus.js): `verifyM6BridgeLiveReleaseParity()`, `buildFourLayerEvidenceEnvelope()`, `106`-entry Golden Corpus | Verifies M6 live release parity against `204/215` `RELEASED` V3 units (`141/168` Chính Tinh + `14/948` Phụ Tinh = `155` cells) with `experimentalInjectionCount === 0` and expands the Golden Corpus from `98` to `106` entries across all 10 dimensions. |
| **`#808`** | `WS-10`, `WS-11`, `WS-12` | [`anti3Wave6IndependentMathOracle.test.mjs`](../../../backend/test/anti3Wave6IndependentMathOracle.test.mjs), [`anti3Wave5SecurityAdversarialQa.test.mjs`](../../../backend/test/anti3Wave5SecurityAdversarialQa.test.mjs), [`anti3Wave5HandoffsAndIntegration.test.mjs`](../../../backend/test/anti3Wave5HandoffsAndIntegration.test.mjs) | Independent closed-form mathematical oracle across all 144 M×H / 144 TV×branch / 10-stem rings, adversarial security/authority isolation across all Wave 6 verifiers, and updated cross-Anti Wave 6 handoffs. |

