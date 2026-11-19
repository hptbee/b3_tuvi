# Actionable Wave 5 Integration Handoff: Anti 3 `<->` Anti 1 (`HANDOFF_ANTI_1_WAVE5`)

> **Status: `PRIVATE_WAVE5_INTEGRATION_READY_INERT` — Prepared 2026-11-18 against `main` (`12172812`).**
> **Required Governance & Publication Locks:** `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`.
> **State Boundary:** `RESEARCHED != AUTHORED != REGISTERED != REVIEWED != RELEASED != RUNTIME_AUTHORIZED != SERVED != DEPLOYED`. Nothing in this document or in [`backend/private/integrationHub/`](../../../backend/private/integrationHub/) adopts a domain contract, registers a V3 candidate in [`v3-release.v1.json`](../../../backend/src/knowledge/v3Release/v3-release.v1.json), approves an editorial review, or alters [`backend/src/**`](../../../backend/src/). **Anti 1** remains the sole designated integration writer for `backend/src/knowledge/v3Release/**`, `backend/src/knowledge/semantics/**`, `backend/src/interpretation/**`, `docs/knowledge/releases/**`, `adoptionPins.json`, `adoptionPins.v2.json`, and `AUTHORITY_V2` scope extensions (`KA-01`, `KA-05`, `KA-07`, `KA-08`).

---

## 1. Executive Summary & Anti 3 `<->` Anti 1 Contract Matrix

This handoff specifies the exact technical interfaces, cryptographic digest bindings, witness vectors, and post-adoption operational sequences between **Anti 3** (Private Four-Layer Integration Hub & Comparative Verifiers: `#760`, `#761`, `#764`, `#765`, `#767`) and **Anti 1** (Domain Authority, First P3 Formation Pilot Readiness `#773`, M6 Released Synthesis `#768`, Owner Wave 5 Decision Package `#762`, and Chính Tinh Withheld Remediation / `Q-BR-01A` `#774`).

| Handoff ID | Workstream | Anti 3 Private Module (`backend/private/integrationHub/`) | Anti 1 Public / Staged Module or Artifact | Governing Domain Contracts & Decision Keys | Current Live Status on `main` (`12172812`) |
| :---: | --- | --- | --- | --- | --- |
| **H1-A** (`KA-05`) | **First P3 Formation Pilot (`FD-P3-28`, *Phiếm Thủy Đào Hoa*, `P3C-28-02`)** | [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js) (`#764`): `inspectFdP328PilotArtifacts()`, `evaluateFdP328OnChart()`, `runFdP328PilotDemonstration()`, `FD_P3_28_PILOT_WITNESSES` | [`p3FormationPilotReadiness.js`](../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) (`#773`), [`d2FormationAuthority.js`](../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js), [`FD-P3-28.interpretation-candidate.withheld.json`](../../planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json), [`candidate.authored.json`](../release-preparation/p3-pilot-fd-p3-28/candidate.authored.json) | `MDC-D2/1` (`MDC-D2/1#D2-STRUCT` `S1`, `MDC-D2/1#D2-DIGEST` `S2`, `MDC-D2/1#D2-UNIT` `S3`) + `MDC-D8A/1#D8A-SOLO` (already active) | `INERT` (`d2UnitEligibility` returns `D2_UNIT_NOT_ADOPTED`; candidate `P3C-28-02` is `WITHHELD` and not registered in `v3-release.v1.json`). |
| **H1-B** (`KA-07`) | **M6 Four-Layer Dual-Envelope Synthesis Bridge** | [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) (`#767`) & [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) (`#760`): `buildM6EvidenceBridge()`, `buildM6EvidenceBridgeSync()`, `verifyM6EnvelopeIsolation()`, `propagateUnknowns()`, `REQUIRED_LINKAGE_DIMENSIONS` | [`releasedSynthesis.js`](../../../backend/src/interpretation/releasedSynthesis.js) (`#768`), [`releasedSynthesisSections.js`](../../../backend/src/interpretation/releasedSynthesisSections.js) (`#768`), [`m6Evidence/index.js`](../../../backend/src/knowledge/semantics/m6Evidence/index.js) | `MDC-D4/1` (`MDC-D4/1#D4-A` `S1`) + `MDC-D2/1` (`#D2-STRUCT`, `#D2-DIGEST`, `#D2-UNIT`) | `INERT` (`D4_NOT_ADOPTED`; `buildReleasedSynthesis` emits `publication: "WITHHELD"` and cites only the `199` released V3 units; `verifyM6EnvelopeIsolation` enforces `0` experimental key leakage). |
| **H1-C** (`KA-08`) | **M7 Five-Stage Temporal Pilot & Primary Woodblock Queue** | [`temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js) (`#765`): `evaluateTemporalPilotOnChart()`, `runTemporalPilotVectorVerification()`, `TEMPORAL_PILOT_GOVERNANCE_LOCKS` | [`temporalEvaluation.js`](../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js), [`d7Temporal.js`](../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js), [`d3TuHoa.js`](../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js), [`OWNER_WAVE5_DECISION_PACKAGE.md`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md) (`#762`) | `MDC-D7/1` (`MDC-D7/1#D7-LN1` `S1`) & `MDC-D3/1` (`MDC-D3/1#L-10` natal-only lock) | `INERT` (`2/20` temporal conventions adopted; `D7-LN1` advances to `3/20` upon Owner adoption; non-natal `D-3` refused with `TU_HOA_DECADAL_OUT_OF_SCOPE`; `HW-*` woodblock plates unverified). |
| **H1-D** (`KA-06` / `KA-02`) | **Cross-School Discrepancy Verifier, 9 `catalogV2.js` Conflicts & `Q-BR-01A`** | [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`), [`conflictGroupVerifier.js`](../../../backend/private/formationParity/conflictGroupVerifier.js), [`witnessPerturbationAndHistograms.js`](../../../backend/private/formationParity/witnessPerturbationAndHistograms.js) | [`catalogV2.js`](../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js), [`D2/DECISION_MEMO.md`](../../planning/adoption/pending/D2/DECISION_MEMO.md), [`chinhtinh-withheld-remediation-wave5/README.md`](../release-preparation/chinhtinh-withheld-remediation-wave5/README.md) (`#774`), [`Q-BR-01A/DECISION_MEMO.md`](../../planning/adoption/pending/Q-BR-01A/DECISION_MEMO.md) (`#774`) | Post-`MDC-D2/1` follow-up (`D2P-3`, `D2P-5`, `D2P-6`, `D2P-7`, `D2P-8`, `D2P-11`) & `Q-BR-01A` (`OVERLAY_PENDING_QBR01A`) | `9/9` conflict groups classified (`3` `TRUE_CONTRADICTION`, `4` `VARIANT_COMPLEMENT`, `2` `ORTHOGONAL_AMBIGUITY`); `10` unreachable predicates mathematically proven across `518,400` states. |

---

## 2. Workstream H1-A (`KA-05`): First P3 Formation Pilot (`FD-P3-28` / `P3C-28-02` — *Phiếm Thủy Đào Hoa*)

### 2.1 Dual-Verifier Parity Between Anti 3 (`fdP328Pilot.js` `#764`) and Anti 1 (`p3FormationPilotReadiness.js` `#773`)

Both Anti 3's private structural verifier ([`backend/private/integrationHub/fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js) `#764`) and Anti 1's public readiness & review-bundle module ([`backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js`](../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) `#773`) lock the exact same cryptographic digests and governance boundaries for **`FD-P3-28`** (*Phiếm Thủy Đào Hoa*, `combo_28`, source locator `phu-giai/84`):

| Parameter / Artifact | Canonical Constant / Value | Anti 3 Export (`fdP328Pilot.js`) | Anti 1 Export (`p3FormationPilotReadiness.js`) |
| --- | --- | --- | --- |
| Formation Definition ID | `FD-P3-28` (`formationId: "combo_28"`) | `FD_P3_28_DEFINITION_ID` / `FD_P3_28_FORMATION_ID` | `PILOT_DEFINITION_ID` / `PILOT_FORMATION_ID` |
| Active Candidate / Unit ID | `P3C-28-02` (`P3:formation:phiem_thuy_dao_hoa:1`, superseding `P3C-28-01`) | `FD_P3_28_CANDIDATE_ID` (`FD_P3_28_SUPERSEDED_CANDIDATE_ID = 'P3C-28-01'`) | `PILOT_CANDIDATE_ID` / `PILOT_UNIT_ID` |
| Frozen `catalogV1.js` `definitionDigestV1` | `3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd` | `FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1` | `EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1` |
| Trimmed `phu-giai/84` `passageDigest` ([`span.txt`](../../knowledge/passages/phiem-thuy-dao-hoa/span.txt)) | `82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d` | `FD_P3_28_EXPECTED_PASSAGE_DIGEST` | `EXPECTED_PHIEM_THUY_PASSAGE_DIGEST` |
| Comparative *Toàn Thư* Witness Digests (`J1:145` / `J2:278`) | `J1:145`: `0f03f83c2a270c04ba9411204ab7aee540145a3db4327fdde3fe46b77fdcc77a`<br>`J2:278`: `b6d230e17c6adf95244ea5388b1ab963f41da69ca3f3edd8a1423ee3fff2e4cd` | Verified inside `inspectFdP328PilotArtifacts()` | `EXPECTED_J1_145_SHA256` / `EXPECTED_J2_278_SHA256` |
| Decision JSON Digest ([`phiem-thuy-dao-hoa.json`](../../knowledge/decisions/phiem-thuy-dao-hoa.json)) | `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458` | `FD_P3_28_EXPECTED_DECISION_SHA256` | Verified in `verifyP3PilotCandidatePackage()` |
| Reviewed D-2 Decision Record Digest ([`D2.decision-record.md`](../../planning/adoption/pending/D2/D2.decision-record.md)) | `f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97` | Verified via `MDC-D2/1` contract pin | `EXPECTED_D2_RECORD_SHA256` |
| Required Canonical D-2 Runtime Decision Keys | `["MDC-D2/1#D2-DIGEST", "MDC-D2/1#D2-STRUCT", "MDC-D2/1#D2-UNIT"]` | Checked in `evaluateFdP328OnChart()` & `d2UnitEligibility()` | `REQUIRED_CANONICAL_D2_KEYS` |
| Required Candidate `servedUnder` Keys | `["MDC-D2/1#D2-CAT", "MDC-D2/1#D2-ELIG", "MDC-D8A/1#D8A-SOLO"]` | Verified in `inspectFdP328PilotArtifacts()` | `REQUIRED_PILOT_SERVED_UNDER_KEYS` |
| Mandatory `OD-INTERP-02` Adverse Limbs (`ADVERSE` polarity) | `["mờ ám", "xấu xa", "chơi bời", "hoang đàng", "nay đây mai đó"]` | Verified in `inspectFdP328PilotArtifacts()` | `REQUIRED_ADVERSE_LIMBS` |
| Authored Release-Preparation Package ([`candidate.authored.json`](../release-preparation/p3-pilot-fd-p3-28/candidate.authored.json)) | File LF SHA-256: `cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`<br>`contentDigest`: `bb44c3ba7ba924ad7b91915a1239ff97942c91bb2ef4bd0ec0d8f8d7af950814`<br>`bundleDigest`: `30ed703f51746cd98884ebc3849c7b1e5d855bd3bb7354d6e7f0ae0e1448ee12` | Cross-verified with [`FD-P3-28.interpretation-candidate.withheld.json`](../../planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json) (`bba03960df28ab34428463e1a46259195ebbbf79fd179716be0a946b2b1bc766`) | `verifyP3PilotCandidatePackage()` & `buildP3PilotReviewBundle()` |

### 2.2 Witness Alignment (`FD_P3_28_PILOT_WITNESSES` vs `PILOT_WITNESS_SPECS`)

Both verifiers prove both reachable classical arms of `FD-P3-28` (Arm 1: Mệnh at `Tý` `branchId: 1` with solo `tham_lang` + `kinh_duong` on Nhâm years; Arm 2: Mệnh at `Hợi` `branchId: 12` with co-hosted `liem_trinh` + `tham_lang` + `da_la` on Quý years) and verify that `kinh_duong` and `da_la` never co-occupy the same palace (`Lộc Tồn ± 1`). Cross-running all 10 witness vectors (`4` Anti 1 `PILOT_WITNESS_SPECS` + `6` Anti 3 `FD_P3_28_PILOT_WITNESSES`) through both `evaluateFdP328OnChart()` and `simulateP3PilotReleaseEligibility()` produces 100% identical `APPLIES` / `DOES_NOT_APPLY` outcomes:

1. **Positive Arm 1 (`Tý` solo `tham_lang` + `kinh_duong`):**
   - Anti 1 `POS-1-TY-SOLO-THAM-KINH`: `{ day: 15, month: 9, year: 1962, hour: 18, gender: 1 }` (`Mệnh` at `Tí` `branchId: 1`, `tham_lang` solo + `kinh_duong` -> `conditionStatus: "MATCH"`, `formationStatus: "APPLIES"`, inert D-2 status: `"UNRESOLVED"`).
   - Anti 3 `P1_TY_THAM_KINH` (`FD_P3_28_PILOT_WITNESSES.positive[0]`): `{ year: 1962, month: 2, day: 11, hour: 4, gender: 1 }` (`Mệnh` at `Tí` `branchId: 1`, `tham_lang` solo + `kinh_duong` -> `structuralStatus: "APPLIES"`, inert D-2 status: `"UNRESOLVED"`, simulated `S1+S2+S3` status: `"APPLIES"`, `eligibleForUnit: true`).
2. **Positive Arm 2 (`Hợi` co-hosted `liem_trinh` + `tham_lang` + `da_la`):**
   - Anti 1 `POS-2-HOI-LIEM-THAM-DA`: `{ day: 15, month: 2, year: 1973, hour: 6, gender: 1 }` (`Mệnh` at `Hợi` `branchId: 12`, `liem_trinh` + `tham_lang` + `da_la` -> `conditionStatus: "MATCH"`, `formationStatus: "APPLIES"`).
   - Anti 3 `P2_HOI_THAM_DA` (`FD_P3_28_PILOT_WITNESSES.positive[1]`): `{ year: 1973, month: 4, day: 15, hour: 9, gender: 1 }` (`Mệnh` at `Hợi` `branchId: 12`, `liem_trinh` + `tham_lang` + `da_la` -> `structuralStatus: "APPLIES"`, simulated `S1+S2+S3` status: `"APPLIES"`, `eligibleForUnit: true`).
3. **Negative Controls & `FX-02` Mutual Exclusion (`FD-P3-27` vs `FD-P3-28`):**
   - Anti 1 `NEG-1-HOI-LIEM-THAM-NO-DA-KINH` (`{ day: 15, month: 3, year: 1960, hour: 8, gender: 1 }`, `Mệnh` at `Hợi` with `liem_trinh` + `tham_lang` without `da_la`/`kinh_duong`) & Anti 3 `N1_TY_THAM_NO_KINH_DA` (`{ year: 1974, month: 1, day: 15, hour: 1, gender: 1 }`, `Mệnh` at `Tí` with `tham_lang` without `kinh_duong`/`da_la`): `FD-P3-28` evaluates `DOES_NOT_APPLY` (`NO_MATCH`).
   - Anti 1 `NEG-2-TY-WRONG-PALACE-OR-COHOST` (`{ day: 15, month: 2, year: 1962, hour: 14, gender: 1 }`, `tham_lang` + `kinh_duong` at `Tí` `Nô Bộc` while `Mệnh` is at `Mùi`) & Anti 3 `N2_OUTSIDE_HOI_TY_THAM_KINH` (`{ year: 1963, month: 7, day: 15, hour: 9, gender: 1 }`, `Mệnh` at `Sửu` with `vu_khuc` + `tham_lang` + `da_la`), `N3_TY_KINH_NO_THAM` (`{ year: 1963, month: 1, day: 15, hour: 1, gender: 1 }`, `Mệnh` at `Tí` without `tham_lang` or `kinh_duong`/`da_la`), and `N4_FX02_CU_HOA_KINH_DUONG_EXCLUSION` (`{ year: 1966, month: 2, day: 25, hour: 6, gender: 1 }`, `Mệnh` at `Tí` with `cu_mon` + `kinh_duong` + `hoa_tinh` where `FD-P3-27` *Cự Hỏa Kình Dương* applies and `FD-P3-28` evaluates `DOES_NOT_APPLY`, verifying `FORMATION_EXCLUSIONS_V1` rule `FX-02` `state: "CONSISTENT"`).

### 2.3 Actionable Post-Adoption Execution Sequence for Anti 1 (Once Owner Posts `OD-D2-MIN-01` or `OD-WAVE5-ALL-01`)

When the Owner posts the `MDC-D2/1` adoption comment from [`OWNER_WAVE5_DECISION_PACKAGE.md §6.4`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md):

1. **Step 1 — Materialize `MDC-D2/1` (`S1..S3`) under `AUTHORITY_V2` (`KA-01`):**
   - Promote [`docs/planning/adoption/pending/D2/D2.adoption.v2.staged.json`](../../planning/adoption/pending/D2/D2.adoption.v2.staged.json) (and the `AUTHORITY_V2.scope-003.json` or combined scope extension) into `docs/planning/adoption/v2/`, update `adoptionPins.v2.json`, and advance `V3_DOMAIN_AUTHORITY_V2_BASE`.
   - Verify that `activeDecisions()` includes `MDC-D2/1#D2-STRUCT`, `MDC-D2/1#D2-DIGEST`, and `MDC-D2/1#D2-UNIT` (`3 / 46` catalog definitions evaluate `APPLIES`: `FD-02`, `FD-06`, `FD-P3-28`; `46 / 46` emit canonical `definitionDigestV1`; and `d2UnitEligibility` unlocks **exclusively `1 / 46`**: `FD-P3-28`).
2. **Step 2 — Run Both Anti 1 and Anti 3 Pre-Review Gate Checks:**
   - Run Anti 1's `evaluateP3PilotRuntimeGate()` and `verifyP3PilotCandidatePackage()` from [`p3FormationPilotReadiness.js`](../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) (`#773`), confirming `status: "ELIGIBLE_FOR_EDITORIAL_REVIEW"`.
   - Run Anti 3's `runFdP328PilotDemonstration()` from [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js) (`#764`) with real authority capability (`inspectAuthority()`), confirming `eligibleCount === 1`, `eligibleDefinitionIds: ["FD-P3-28"]`, and `P1`/`P2`/`N1..N4` witness parity.
3. **Step 3 — Dispatch Independent `b3-release-policy/3` AI Editorial Reviews:**
   - Build the deterministic review bundle via `buildP3PilotReviewBundle()` ([`p3FormationPilotReadiness.js`](../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js)) covering `RUBRIC_CHECKLIST_Q1_Q8`.
   - Commission two independent `default`-tier registered Gemini editorial reviews (`gemini-4-carbon-high` and `gemini-4-hydrogen-high` under [`OD-REV-DEFAULT-AGY-01`](../../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) bound to candidate digest `P3C-28-02`.
4. **Step 4 — Canonical Registration & M6 Peer Synthesis Wiring:**
   - Only after both editorial reviews pass (`APPROVE`), register `P3:formation:phiem_thuy_dao_hoa:1` (`P3C-28-02`) in `v3-release.v1.json` and `ai-release-ledger.json` with `servedUnder: ["MDC-D2/1#D2-CAT", "MDC-D2/1#D2-ELIG", "MDC-D8A/1#D8A-SOLO"]`.
   - Verify peer-unit non-netting (`D2-R6`, `D2-R7`): on a matching chart, `FD-P3-28` attaches to `Mệnh` (`attachFormationToPalace`) and stands **beside** single-star `Mệnh` readings (`tham_lang` / `liem_trinh`) in `buildReleasedSynthesis` without numeric scoring or polarity cancellation.

---

## 3. Workstream H1-B (`KA-07`): Dual-Envelope M6 Synthesis Bridge & `MDC-D4/1` Boundary

### 3.1 Exact Interface Between Anti 1's `releasedSynthesis.js` (`#768`) and Anti 3's `m6EvidenceBridge.js` (`#767`)

In `#768`, Anti 1 upgraded [`backend/src/interpretation/releasedSynthesis.js`](../../../backend/src/interpretation/releasedSynthesis.js) and [`backend/src/interpretation/releasedSynthesisSections.js`](../../../backend/src/interpretation/releasedSynthesisSections.js) to expose `buildControlledM6SynthesisReadiness`, `buildWave5ControlledSynthesis`, `buildD4ContractBoundary`, `buildControlledFormationLinkage`, `buildTemporalReadiness`, and `buildFourLayerLimitations` under `D4_GOVERNANCE_GUARD`.

In `#767`, Anti 3 delivered [`backend/private/integrationHub/m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js), which consumes `buildReleasedSynthesis(input, options)` and [`projectM6Evidence`](../../../backend/src/knowledge/semantics/m6Evidence/index.js) **read-only** and pairs them with Anti 3's Wave 4/5 structural evaluations inside a strict **Dual-Envelope Contract**:

```mermaid
flowchart LR
    subgraph Env1["Envelope 1: releasedEditorialEnvelope (RELEASED_EDITORIAL_ENVELOPE)"]
        RS["buildReleasedSynthesis (#768)<br/>v3Runtime.interpretIdentified"]
        M6E["projectM6Evidence<br/>(approvedClaims / withheldClaims)"]
        D4G["D4_GOVERNANCE_GUARD<br/>(MDC-D4/1#D4-A)"]
    end

    subgraph Env2["Envelope 2: experimentalStructuralEnvelope (EXPERIMENTAL_STRUCTURAL_ENVELOPE)"]
        WCP["runFourLayerChartPipeline (#760)"]
        TC["trungChau60 (60 systems / VCD virtual)"]
        PT["phiTinh (Ngũ Hổ Độn / Lai Nhân / Phi Hóa)"]
        FEXT["formationsV3Ext & formationParity"]
    end

    Env1 -->|"Read-only snapshot<br/>experimentalInjectionCount: 0"| BRIDGE["buildM6EvidenceBridge / buildM6EvidenceBridgeSync (#767)<br/>9 REQUIRED_LINKAGE_DIMENSIONS"]
    Env2 -->|"Private structural evidence<br/>publication: WITHHELD"| BRIDGE
    BRIDGE --> ISO["verifyM6EnvelopeIsolation(bridgeReport)<br/>ok: true, violationCount: 0"]
```

### 3.2 Nine Required Linkage Dimensions (`REQUIRED_LINKAGE_DIMENSIONS`)

Both `buildM6EvidenceBridge(birthInput, options)` (async, running full `buildReleasedSynthesis`) and `buildM6EvidenceBridgeSync(birthInput, options)` (synchronous deterministic path) populate and verify all **9 required linkage dimensions** (`REQUIRED_LINKAGE_DIMENSIONS` in [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js)):

1. **`menhThanCucLinkage`:** Links `buildMenhThanCuc` (`Mệnh` branch, `Thân` residence palace, `Cục` element/number, `Âm Dương Thuận/Nghịch Lý`, and `Mệnh` host vs `Cục` five-element relation) with Layer-2 Trung Châu orbit (`identifyChartOrbit`) and Layer-3 *Lai Nhân Cung* (`identifyLaiNhanCung`).
2. **`phucTaiQuanLinkage`:** Links `buildPhucTaiQuanLinkage` (`Mệnh`–`Phúc Đức`–`Tài Bạch`–`Quan Lộc` 4-palace pivot) with released unit citations per palace and experimental structural signals, keeping `missingRequiredPalaces` explicit whenever any of the 4 palaces lacks a released reading.
3. **`tamPhuongTuChinhLinkage`:** Links `buildTamPhuongTuChinhLinkage` (`Mệnh` + `Tài Bạch` + `Quan Lộc` *Tam Hợp* + `Thiên Di` *Xung Chiếu* + *Giáp Cung*) with Layer-1 `branchIndexRelations` and Layer-2 VCD virtual borrowing inspection (`borrowedStarsMutateOccupancy: false`).
4. **`formationLinkage`:** Pairs `buildFormationLinkage` / `buildControlledFormationLinkage` (canonical V1 formations gated on `MDC-D2/1`) with `evaluateFormationBatchV3Ext` and Trung Châu 6-state formation evaluation (`evaluateTrungChauFormationState`).
5. **`tuHoaPhiTinhLinkage`:** Pairs natal `MDC-D3/1#L-10` Tứ Hóa carriers (`d3TuHoa.js`) with Layer-3 Ngũ Hổ Độn palace stems (`resolvePalaceStems`), directed *Phi Hóa* edges (`buildPhiHoaGraph`), *Tự Hóa*, *Lộc Tùy Kỵ Tẩu*, and *Kỵ Chuyển Kỵ* structural indicators.
6. **`countervailingPolarityRetention`:** Enforces `OD-INTERP-01`, `OD-INTERP-02`, `D4-R5`, and `D4-R6`: retains favourable (`FAVOURABLE`), adverse (`ADVERSE` / `UNFAVOURABLE`), and `MIXED` citations side-by-side (`buildSectionCountervailingPairs`, `countervailingGroup`) with `numericScoring: "FORBIDDEN"` and `polarityNetting: "FORBIDDEN"`.
7. **`unknownAndUnresolvedPropagation`:** Implemented by `propagateUnknowns(bridgeReport)`: collects every `UNRESOLVED` contract gate (`D4_NOT_ADOPTED`, `D2_NOT_ADOPTED`, `D5_VCD_BORROWING_NOT_ADOPTED`, `D7_TEMPORAL_NOT_ADOPTED`, `OVERLAY_PENDING_QBR01A`), withheld unit, and school dispute into an explicit, non-recoverable unknown ledger (`silentDropCount: 0`).
8. **`provenanceAndSourceSeparation`:** Keeps released editorial provenance (`derived-juan2.txt` line digests, `reviewDigests`, `servedUnder`, `PROVENANCE_NOTE_VI`) completely disjoint from private Wave 4/5 structural specifications (`crossSourceClaimMerge: "FORBIDDEN"`).
9. **`schoolProfileTagging`:** Explicitly tags every structural finding with its normalized school profile ID (`vn-tam-hop-default`, `trung-chau-luc-ban-trieu`, `trung-chau-vuong-dinh-chi`, or `bac-phai-phi-tinh`) with `doctrinalSelection: "NONE"`.

### 3.3 `MDC-D4/1` (`MDC-D4/1#D4-A`) Adoption Impact & Non-Negotiable Synthesis Boundary

When the Owner adopts **`MDC-D4/1`** (`statementsAdopted: ["S1"]` -> `MDC-D4/1#D4-A` via `OD-D4-MIN-01` or `OD-WAVE5-ALL-01` in [`OWNER_WAVE5_DECISION_PACKAGE.md §7`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md)):

- **What Flips at Runtime:**
  - `wholeChart.domain.d4.status` in `projectM6Evidence` flips from `UNRESOLVED` (`D4_NOT_ADOPTED`) to `ACTIVE`.
  - Lifts `D4_NOT_ADOPTED` on the **12 palace dossiers** and **5 whole-chart blocks**, and activates the **2 source-grounded `presentationOrder` rules** (`J2:664` *Tật Ách* and `J2:601–603` *Tử Tức*).
  - In `releasedSynthesisSections.js` (`#768`), `buildD4ContractBoundary(active)` reports `d4Adopted: true` and transitions `buildWave5ControlledSynthesis` from `INERT_PRE_ADOPTION` to `CONTROLLED_EVIDENCE_ATTRIBUTED_ACTIVE`.
- **What Remains Strictly Locked (`D4_GOVERNANCE_GUARD` & `verifyM6EnvelopeIsolation`):**
  - `MDC-D4/1#D4-A` authorizes **only bounded, evidence-attributed synthesis structure (`method: "NONE"`) over canonically `RELEASED` units**.
  - It **never** authorizes free-form/unrestricted synthesis prose (`0` new public prose strings), **never** computes a net palace or chart score, **never** borrows opposite-palace major stars for VCD (`D-5` remains `UNRESOLVED`), and **never** injects `experimentalStructuralEnvelope` findings into `releasedEditorialEnvelope`.

---

## 4. Workstream H1-C (`KA-08`): M7 Five-Stage Temporal Pilot (`MDC-D7/1` vs `MDC-D3/1`) & `HW-*` Woodblock Queue

### 4.1 Five-Stage Temporal Pipeline (`temporalPilot.js` `#765` <-> `temporalEvaluation.js` & `d7Temporal.js`)

Anti 3's [`backend/private/integrationHub/temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js) (`#765`) wraps Anti 1's [`temporalEvaluation.js`](../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js), [`d7Temporal.js`](../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js), and [`d3TuHoa.js`](../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js) in a 5-stage deterministic structural pipeline (`evaluateTemporalPilotOnChart(birthInput, queryContext, options)`):

1. **Stage 1 — `natalAnchor` (Natal-First Mandatory Anchor):**
   - Casts the natal chart via `castLocalChart(birthInput)` and computes `prepareTemporalEvaluationNatal`.
   - Enforces `TEMPORAL_ORDERING_RULE = "NATAL_FIRST"`: any temporal call without a valid natal chart or with a bare civil year (`queryContext: 2026` or `{ year: 2026 }` lacking `day` and `month`) is immediately refused (`BARE_CIVIL_YEAR_FORBIDDEN`).
   - Evaluates calendar boundary sensitivity (`classifyViewDate`, `convertB3`, `isB3LunarYearUncertain`) across Tết (`E-4b` pre-Tết vs post-Tết lunar year transition), `leapDay15` (leap-month split rule), and `1984 UTC+7 vs UTC+8` timezone transitions.
2. **Stage 2 — `daiVanPointer` (Major-Period / *Đại Vận* Structural Pointer):**
   - Computes both [`classicalMajorPeriod`](../../../backend/src/time/classicalMajor.js) and [`modernMajorPeriod`](../../../backend/src/time/modernMajor.js) side-by-side (`computeStartAgeDivergenceMatrix`), exposing `DV-2` start-age indexing differences (`tuổi mụ` / `Cục` start age) and `DV-5_PARALLEL_NAMED_CANDIDATES` without picking a winner.
   - Keeps `DAI_VAN` interpretation status `UNRESOLVED` (`D7_WAVE2_BOUNDARY_LOCKS`).
3. **Stage 3 — `luuNienPointer` (Annual / *Lưu Niên* Structural Pointer & `MDC-D7/1#D7-LN1`):**
   - Under default live authority (`MDC-D7/1` unadopted), `2 / 20` temporal conventions are active and `LUU_THAI_TUE` remains `UNRESOLVED`.
   - When **`MDC-D7/1#D7-LN1`** (`S1` in [`OWNER_WAVE5_DECISION_PACKAGE.md §8`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md)) is active (via real capability post-adoption or `createInertSimulationToken({ decisions: ['MDC-D7/1#D7-LN1'] })`), resolves **`1 / 4`** temporal structural layers (`LUU_THAI_TUE` pointer at the lunar query year branch under `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`, `J1:231`, `J3:216`) and advances adopted temporal conventions from `2 / 20` to **`3 / 20`**.
   - Even with `MDC-D7/1#D7-LN1` adopted, `LUU_NIEN` palace policy (`LN-1` *Tiểu Hạn* vs *Lưu Niên* vs *Lưu Thái Tuế* precedence), `DAI_VAN`, `TIEU_VAN`, and all period prose remain `UNRESOLVED` / `WITHHELD`.
4. **Stage 4 — `profileTransformations` (Strict Non-Natal `MDC-D3/1` Refusal):**
   - While natal Tứ Hóa (`MDC-D3/1#L-10`) is active on the natal chart, **all 4 non-natal Tứ Hóa layers** (`NON_NATAL_D3_REFUSED_LAYERS = ['DAI_VAN_TU_HOA', 'TIEU_VAN_TU_HOA', 'LUU_NIEN_TU_HOA', 'LAI_NHAN_DECADE_OVERLAY']`) are unconditionally refused with `reasonCode: "TU_HOA_DECADAL_OUT_OF_SCOPE"` and `nonNatalTuHoaActivation: "BLOCKED_D3_NON_NATAL_NOT_ADOPTED"`.
   - Trung Châu Three-Plate (` Thiên Bàn` / `Địa Bàn` / `Nhân Bàn`) structural overlays (`evaluateTrungChauThreePlateOverlay`) are isolated to `TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE` with `interpretationAllowed: false`.
5. **Stage 5 — `unresolvedBoundaries` & Golden Vector Suite (`runTemporalPilotVectorVerification`):**
   - Verifies all committed Part A (calendar boundary vectors), Part B (Three-Plate & decadal/annual pointer vectors), and Part C (fail-closed refusal vectors) in [`three-plate-and-temporal-vectors.json`](../classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json) (`schema: "b3.layer3-three-plate-and-temporal-vectors/2"`), asserting `claimKind: "PERIOD_POSITION_NOT_EVENT"` and `datedEvents: "FORBIDDEN"`.

### 4.2 Primary Woodblock Plate Queue (`HW-*`) Status & Blockers

Per [`D7/DECISION_MEMO.md`](../../planning/adoption/pending/D7/DECISION_MEMO.md) and [`three-plate-and-temporal-vectors.json`](../classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json), all primary woodblock/facsimile human-verification items (`HW-*`) remain **unverified (`originalEditionAuthenticated: false`)** and block any primary-edition authentication claim or `D-7` Wave-2 expansion:

- **`HW-J1-231` / `HW-J3-216` (*Đẩu Số Toàn Thư* Quyển 1 & Quyển 3 *Lưu Thái Tuế* / *Tiểu Hạn* plates):** Grounded only in secondary digital transcription (`derived-juan1.txt` / `derived-juan3.txt`); `MDC-D7/1#D7-LN1` explicitly records `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`.
- **`HW-W1-J4` (*Nam Anh Tập* / `NAJ_W1` woodblock restoration plates, e.g. `W1_V2_F0025`):** Queued for human facsimile inspection; never treated as authenticated primary plates at runtime.

---

## 5. Workstream H1-D (`KA-06` / `KA-02`): 9 `catalogV2.js` Conflict Groups, 10 Unreachable Predicates & `Q-BR-01A`

### 5.1 Nine `catalogV2.js` Conflict Groups (`auditCrossSchoolCatalogDisputes()` in `crossSchoolVerifier.js` `#761`)

Anti 3's [`auditCrossSchoolCatalogDisputes()`](../../../backend/private/integrationHub/crossSchoolVerifier.js) (`#761`, backed by [`conflictGroupVerifier.js`](../../../backend/private/formationParity/conflictGroupVerifier.js)) provides deterministic real-chart witness verification for all **9 `catalogV2.js` conflict groups** (`EXPECTED_NINE_CONFLICT_GROUPS`) deferred from `MDC-D2/1` (`D2P-3`, `D2P-5`, `D2P-6`, `D2P-7`, `D2P-8`, `D2P-11`):

| Conflict Group ID | Candidate Definitions (`catalogV2.js`) | Classical Formation Name | Anti 3 Deterministic Classification (`CONFLICT_CLASSIFICATIONS`) | D-2 Follow-Up Memo Item & Structural Resolution |
| :---: | --- | --- | :---: | --- |
| **`CG-01`** | `FD-C202-01` vs `FD-C202-02` | *Cự Cơ Đồng Lâm* (`Mão` vs `Mão/Dậu`) | `VARIANT_COMPLEMENT` | **`D2P-6`:** `FD-C202-01` (`Mão` only) is a strict subset of `FD-C202-02` (`Mão/Dậu`); requires source-edition scope ruling before promotion. |
| **`CG-02`** | `FD-C205-01` vs `FD-C205-02` | *Nhật Nguyệt Tịnh Minh* | `TRUE_CONTRADICTION` | **`D2P-3`:** Incompatible branch seats (`Thìn/Tuất` vs `Sửu/Mùi` / `Dần/Thân`); mutually exclusive definitions. |
| **`CG-03`** | `FD-C208-01` vs `FD-C208-02` | *Nhật Chiếu Lôi Môn* (`Mão` time vs natal branch) | `VARIANT_COMPLEMENT` | **`D2P-5`:** Base seat (`Thái Dương` at `Mão`) vs enhanced hour/stem qualification. |
| **`CG-04`** | `FD-C212-01` vs `FD-C212-02` | *Nguyệt Lãng Thiên Môn* (`Hợi` night-birth filter) | `VARIANT_COMPLEMENT` | **`D2P-5`:** Base seat (`Thái Âm` at `Hợi`) vs night-birth (`birth_hour_branch`) qualification. |
| **`CG-05`** | `FD-C213-01` vs `FD-C213-02` | *Nguyệt Sinh Thương Hải* (`Tý` vs `Điền Trạch`) | `ORTHOGONAL_AMBIGUITY` | **`D2P-7`:** Orthogonal target palace (`Mệnh` at `Tý` vs `Thái Âm` in `Điền Trạch`). |
| **`CG-06`** | `FD-C218-01` vs `FD-C218-02` | *Thất Sát Triều Đẩu* (`Dần/Thân/Tý/Ngọ`) | `VARIANT_COMPLEMENT` | **`D2P-6`:** 4-branch vs 2-branch (`Dần/Thân`) scope variant. |
| **`CG-07`** | `FD-C223-01` vs `FD-C223-02` | *Lộc Mã Giao Trì* (`co_present` vs `tam_phuong_tu_chinh`) | `ORTHOGONAL_AMBIGUITY` | **`D2P-8`:** Same-palace co-occupancy vs *Tam Phương Tứ Chính* convergence. |
| **`CG-08`** | `FD-C225-01` vs `FD-C225-02` | *Tam Kỳ Gia Hội* (ordering & malefic exclusion) | `TRUE_CONTRADICTION` | **`D2P-11`:** Contradictory structural exclusions on `Hóa Lộc` + `Hóa Quyền` + `Hóa Khoa`. |
| **`CG-09`** | `FD-C231-01` vs `FD-C231-02` | *Tài Ấm Giáp Ấn* (`Thiên Tướng` flanked by `Vũ Khúc`/`Lộc` + `Thiên Lương`) | `TRUE_CONTRADICTION` | **`D2P-11`:** Incompatible flanking operand definitions (`Vũ Khúc` vs `Hóa Lộc` / `Lộc Tồn`). |

### 5.2 Ten Mathematically Unreachable Formation Predicates (`detectUnreachableFormationPredicates`)

Anti 3's exhaustive 518,400-state Sexagenary sweep ([`witnessPerturbationAndHistograms.js`](../../../backend/private/formationParity/witnessPerturbationAndHistograms.js) & `detectUnreachableFormationPredicates()` in [`crossSchoolVerifier.js`](../../../backend/private/integrationHub/crossSchoolVerifier.js)) proves that **10 formation definitions/arms** have `0 / 518,400` matching B3 charts due to invariant ring geometry (`tuviRing.json`, `phuRing.json`, `Lộc Tồn ± 1`, or Tứ Hóa carrier table constraints). Anti 1 must keep these 10 predicates barred from unit eligibility unless a domain contract explicitly re-encodes their classical shorthand (e.g., interpreting `Kình Đà` as disjunction `or(kinh_duong, da_la)` rather than same-palace conjunction `and(kinh_duong, da_la)`).

### 5.3 Coordination with Anti 1's Chính Tinh Withheld Remediation & `Q-BR-01A` (`#774`)

In `#774` ([`docs/engineering/release-preparation/chinhtinh-withheld-remediation-wave5/README.md`](../release-preparation/chinhtinh-withheld-remediation-wave5/README.md) and [`docs/planning/adoption/pending/Q-BR-01A/DECISION_MEMO.md`](../../planning/adoption/pending/Q-BR-01A/DECISION_MEMO.md)):

- **14 Withheld V3 Records Audited (`199 RELEASED / 14 WITHHELD` out of `213`):**
  - `6` `OD-PP-1` Mệnh `AI_REJECTED` records (`P2M3:pha_quan:menh:04a`, `:05`, `:07`, `:12`, `:14`, `M3:menh:that_sat:19`) require condition/relation/exclusion successor units (cannot be fixed via text-only `REVISIONS-29`).
  - `4` Quan Lộc Batch-1 blocked units (`P2:that_sat:quan_loc:1`, `P2:liem_trinh:quan_loc:1`, `P2:thai_am:quan_loc:1`, `P2:tu_vi:quan_loc:1`) stay permanently blocked (their 4 cells are already `RELEASED` via `:2` successors), while `P2:thai_duong:quan_loc:1` awaits `CSI-D-056` / `OPEN:TD-DN-GRADE-P2`.
  - `2` `nod-wave-r2` successors (`P2:liem_trinh:no_boc:1`, `P2:thien_luong:tai_bach:1`) await editorial review / `OD-P2-03`, and `1` supporting record (`P2:loc_ton:dien_trach:1`) stays `HOLD_DO_NOT_SUBMIT` (superseded by `:2..4` in Anti 2 Batch M).
- **`Q-BR-01A` (`OVERLAY_PENDING_QBR01A` on Released `P2:vu_khuc:tat_ach:1`):**
  - Anti 3's `propagateUnknowns(bridgeReport)` in [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js) and `runFourLayerChartPipeline` in [`wholeChartPipeline.js`](../../../backend/private/integrationHub/wholeChartPipeline.js) preserve `OVERLAY_PENDING_QBR01A` whenever `v3Runtime.interpretIdentified` withholds `P2:vu_khuc:tat_ach:1` at runtime on solo Thìn (`5`) / Tuất (`11`) charts.
  - Once the Owner adopts an option in [`Q-BR-01A/DECISION_MEMO.md`](../../planning/adoption/pending/Q-BR-01A/DECISION_MEMO.md) ([`Q-BR-01A.spec.json`](../../planning/adoption/pending/Q-BR-01A/Q-BR-01A.spec.json)) and Anti 1 updates [`sourceBrightness.js`](../../../backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js), Anti 3's `buildM6EvidenceBridge` will automatically reflect `P2:vu_khuc:tat_ach:1` in `releasedEditorialEnvelope` on matching Thìn/Tuất charts without any change to `backend/private/integrationHub/`.

---

## 6. Verification Commands for Anti 1 `<->` Anti 3 Integration

```bash
node --test \
  backend/test/p3FormationPilotFdP328.test.mjs \
  backend/test/releasedSynthesisWave5.test.mjs \
  backend/test/wave6ProductIntegration.test.mjs \
  backend/test/anti3Wave5FourLayerPipeline.test.mjs \
  backend/test/anti3Wave5FdP328Pilot.test.mjs \
  backend/test/anti3Wave5M6EvidenceBridge.test.mjs \
  backend/test/anti3Wave5TemporalPilot.test.mjs \
  backend/test/anti3Wave5CrossSchoolVerification.test.mjs \
  backend/test/anti3Wave5HandoffsAndIntegration.test.mjs \
  && node scripts/check-doc-links.mjs
```

---

## 7. Wave 6 Integration & Live Parity Update (`PRs #782, #797, #798, #800, #802–#808`)

1. **Wave 5 Downstream Actions Resolved by Anti 1 (`#782`, `#797`, `#798`, `#800`):**
   - **Canonical V3 Release Baseline (`#782`):** Expanded from `199/213` to **`204/215` `RELEASED` (`11` `WITHHELD`)** across **`155` distinct cells** (`141/168` Chính Tinh + `14/948` Phụ Tinh) after releasing the 5 Wave 5 Batch-1 Chính Tinh units (`P2:thien_co:quan_loc:1`, `P2:thai_duong:quan_loc:1`, `P2:liem_trinh:no_boc:1`, `P2:thien_luong:tai_bach:1`, `P2:pha_quan:menh:12_2`).
   - **Trust Boundary & Doc Link Fixes (`#797`):** Registered `p3FormationPilotReadiness.js` in `backend/test/domainContractsTrust.test.mjs` (`EXPECTED_AUTHORITY_IMPORTERS`) and fixed the relative Markdown links in [`Q-BR-01A/DECISION_MEMO.md`](../../planning/adoption/pending/Q-BR-01A/DECISION_MEMO.md).
   - **Product-Side Four-Layer Isolation & Diagnostics (`#798`):** Added `buildFourLayerIsolationSummary`, `buildTemporalBoundaryDisclosure`, and `attachVerifiedStructuralDiagnostics` in [`releasedSynthesis.js`](../../../backend/src/interpretation/releasedSynthesis.js) / [`releasedSynthesisSections.js`](../../../backend/src/interpretation/releasedSynthesisSections.js) paired with `buildFourLayerEvidenceEnvelope` in [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js).
   - **Decision Package & Cross-Anti Parity (`#800`):** Reconciled [`OWNER_WAVE5_DECISION_PACKAGE.md`](../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md) for the 14-batch (`105` cohorts / `100` cells) queue and added `FD-P3-28` cross-verifier witness tests to `anti3Wave5HandoffsAndIntegration.test.mjs`.
2. **Anti 3 Wave 6 Verifiers for Anti 1 (`#802`–`#808`):**
   - **`verifyFdP328PublicPrivateParity()` (`#804`, [`fdP328Pilot.js`](../../../backend/private/integrationHub/fdP328Pilot.js)):** Programmatically verifies 100% parity between Anti 1's [`p3FormationPilotReadiness.js`](../../../backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js) and Anti 3's `fdP328Pilot.js` across 7 parity dimensions and all 10 cross-evaluated witness runs (`4` public × `6` private).
   - **`verifyM6BridgeLiveReleaseParity()` (`#807`, [`m6EvidenceBridge.js`](../../../backend/private/integrationHub/m6EvidenceBridge.js)):** Verifies live `v3-release.v1.json` counts (`215` registered, `204` released, `11` withheld, `155` distinct cells), `experimentalInjectionCount === 0`, `silentlyDroppedCount === 0`, and SHA-256 `contentDigest` integrity across a 3-chart real-cast cohort (`parityDigest: 421cc5ff533a8307ab7e147fc6cec82243f7da4cc1d8046c57ba2eee2703649e`).
   - **`verifyM7TemporalAuthorityAndConventions()` (`#805`, [`temporalPilot.js`](../../../backend/private/integrationHub/temporalPilot.js)):** Verifies `2/20` live vs `3/20` simulated (`MDC-D7/1#D7-LN1`) temporal convention counts, `DV-5` parallel candidates, and unconditional `TU_HOA_DECADAL_OUT_OF_SCOPE` refusal across all 4 non-natal D-3 layers.

