# Master Five-Point Release Handoff: `Anti 3 -> Anti 1` (Phase 2 PRs `#1057`–`#1060` + PR 5)

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
>
> **Isolation Guarantee:** Across all five Phase 2 PRs (`#1057`, `#1058`, `#1060`, `#1059`, and PR 5), **zero** files were modified in `backend/src/**`, `frontend/src/**`, `backend/test/**` (exact `696` test files preserved), `backend/scripts/**`, `docs/knowledge/releases/**`, `docs/planning/adoption/v2/**`, `docs/planning/CURRENT_STATUS.md`, `docs/planning/MASTER_ROADMAP.md`, `docs/engineering/TEST_FIXTURES.md`, `backend/private/unifiedEvidenceV2/**`, `deploy/**`, or `.dockerignore`.

---

## Point 1 — Consolidated Phase 2 Delivery Manifest (PRs `#1057`–`#1060` + PR 5)

### 1.1 Merged Commits & Active PRs on `main`

| Phase 2 PR | Branch / Scope | Merge Commit SHA (`main`) | Sub-Handoff / Artifact |
| :--- | :--- | :--- | :--- |
| **PR 1 (`#1057`)** | Phases A + C: Trung Châu 60 Tinh Hệ Semantic Engine, Palace Applicability & VCD / `MDC-D5/1` Package | `6f222987fa8dd7e341932756c204b47c3ede9edd` | [`trung-chau-60-and-vcd-d5/README.md`](../trung-chau-60-and-vcd-d5/README.md) · [`CARBON_HIGH_D5_DECISION_PACKAGE.md`](../trung-chau-60-and-vcd-d5/CARBON_HIGH_D5_DECISION_PACKAGE.md) |
| **PR 2 (`#1060`)** | Phase B: 63-Entry Formation Lifecycle Matrix, Unified Thành–Phá–Biến Engine, `FD-P3-28` P0 & Tier-1/2 Cohorts | `42a2f6bfed86458fb1c47aed24169a0af05e5615` | [`formation-lifecycle-and-pilots/README.md`](../formation-lifecycle-and-pilots/README.md) · [`FD_P3_28_ANTI1_HANDOFF.md`](../formation-lifecycle-and-pilots/FD_P3_28_ANTI1_HANDOFF.md) · [`NEXT_COHORTS_ANTI1_HANDOFF.md`](../formation-lifecycle-and-pilots/NEXT_COHORTS_ANTI1_HANDOFF.md) |
| **PR 3 (`#1058`)** | Phases D + E: Tứ Hóa Cross-School 400-Cell / 18-Carrier Catalog, Visualizable Phi Tinh Patterns & 3-School Lai Nhân Engine | `67016ab9823be01067a50b6bebeb0f36cc43fd2d` | [`tuhoa-phitinh-lainhan/README.md`](../tuhoa-phitinh-lainhan/README.md) |
| **PR 4 (`#1059`)** | Phase F: 4-Layer Temporal Overlay, Formation Dynamics, Uncertainty Degradation & Bounded `MDC-D7/1` Package | `e4a1056c33ca6723cd6e5c8415737ee5e619d879` | [`temporal-multiplate-engine/README.md`](../temporal-multiplate-engine/README.md) · [`CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md`](../temporal-multiplate-engine/CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md) |
| **PR 5 (this PR)** | Phases G + H + I: 10-Level Controlled Synthesis, Six Paired Axes & D4-R3 Narrowing, Phase 2 Golden Suite, Opt-In Hub Wiring & Master Handoffs | `anti3/p2-controlled-synthesis-golden-and-handoffs` (base `e4a1056c...`) | [`controlled-synthesis-and-handoffs/README.md`](./README.md) · [`CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md`](./CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md) |

### 1.2 Exact Source Module & Artifact SHA-256 Digest Table (`LF`-Normalized)

| Module / Artifact Path | Lines | Verified `LF` SHA-256 / Pinned `artifactSha256` |
| :--- | ---: | :--- |
| [`backend/private/trungChau60/sixtySystemsSemanticsEngine.js`](../../../../backend/private/trungChau60/sixtySystemsSemanticsEngine.js) | `1,339` | `2ad0dc01b1131339b31ef500ed0520c9158bc141a848a0150d914dbdb61e9a05` |
| [`backend/private/trungChau60/palaceApplicability60.js`](../../../../backend/private/trungChau60/palaceApplicability60.js) | `439` | `c95021342ee69f6bc705b79912874230f3dc4c32c37f742ad50b4145d64bba44` |
| [`backend/private/trungChau60/d5SharedPredicateSpec.js`](../../../../backend/private/trungChau60/d5SharedPredicateSpec.js) | `870` | `4def6ee0193e255fa3dcc91a1211b87929bf4039e6a60015d7efd9c5754bf38d` |
| [`backend/private/formationsV3Ext/canonicalLifecycleEngine.js`](../../../../backend/private/formationsV3Ext/canonicalLifecycleEngine.js) | `1,372` | `54cc45da09ad1de3e01e012cad3f524d37ea7e224914405094f7ad31f3ca7453` |
| [`backend/private/formationsV3Ext/declarativePhaseCatalog.js`](../../../../backend/private/formationsV3Ext/declarativePhaseCatalog.js) | `1,439` | `49e100badadcf97dd3c6fcbe291fe2ad1fa97f16dedfc639b6c9bd6557989288` |
| [`backend/private/phiTinh/tuHoaSemanticCatalog.js`](../../../../backend/private/phiTinh/tuHoaSemanticCatalog.js) | `2,419` | `edb3b7f6512bd7882800cf238b217d47b58f8b6b25bff2ff9761c1d159d76205` |
| [`backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js`](../../../../backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js) | `1,441` | `00d4c7038e6fb68ea519d7251524335014559566a3d49dac7fe32dd03c2ed20c` |
| [`backend/private/phiTinh/laiNhanThreeSchoolComparator.js`](../../../../backend/private/phiTinh/laiNhanThreeSchoolComparator.js) | `779` | `2bde8ced547b9b1eb10bb59e2bef4203f5f8f0a0218a4127c9d6ce37293e1e3b` |
| [`backend/private/phiTinh/temporalMultiPlateOverlay.js`](../../../../backend/private/phiTinh/temporalMultiPlateOverlay.js) | `1,690` | `b8fc3c3dd707607df1207ef80c4525b59170175e70178ec9e6278f6bd4d6bf6d` |
| [`backend/private/trungChau60/temporalFormationDynamics.js`](../../../../backend/private/trungChau60/temporalFormationDynamics.js) | `1,040` | `475ca5d929bbcdd8e417c30390d62cc52512cec6aaabca2beaedf3c80ffc55d7` |
| [`backend/private/integrationHub/multiLevelSynthesisV26.js`](../../../../backend/private/integrationHub/multiLevelSynthesisV26.js) | `2,291` | `eba6738ed675c590435a26b8e65f1844c3220b6ee161c7e1298896b99aa365b6` |
| [`backend/private/integrationHub/goldenChartCorpusPhase2.js`](../../../../backend/private/integrationHub/goldenChartCorpusPhase2.js) | `982` | `591bb06417801977308e63fcf73dac12a421ebc0d52e51caad5a018401fb5c09` |
| [`backend/private/integrationHub/phase2Index.js`](../../../../backend/private/integrationHub/phase2Index.js) | shim | Consolidated into [`backend/private/integrationHub/index.js`](../../../../backend/private/integrationHub/index.js); retained as backwards-compatible re-export shim |
| [`wave26-trung-chau-60-and-vcd-d5.v1.json`](../trung-chau-60-and-vcd-d5/wave26-trung-chau-60-and-vcd-d5.v1.json) | — | `artifactSha256: 2b3d32fcc52a6522050afe190208e614c1415b8c53516096f9251c10d7c59cf0` |
| [`wave26-formation-lifecycle-and-pilots.v1.json`](../formation-lifecycle-and-pilots/wave26-formation-lifecycle-and-pilots.v1.json) | — | `artifactSha256: d47eb72d6758c5620758ffdacaef1d380109d9f8eadf0d0a90aa87fce46d6dee` |
| [`fd-p3-28-release-ready-handoff.v1.json`](../formation-lifecycle-and-pilots/fd-p3-28-release-ready-handoff.v1.json) | — | `artifactSha256: a82651e49a82285b0aeebb48f5cb2b637bb3fd53b769ae6b0666c6e9a67369ae` |
| [`tier1-d2p3-and-tier2-w1-cohorts.v1.json`](../formation-lifecycle-and-pilots/tier1-d2p3-and-tier2-w1-cohorts.v1.json) | — | `artifactSha256: 84434cedd4dbeb9e51d6070f1156d154ef49791aafac56120b07424c2826825a` |
| [`wave26-tuhoa-phitinh-lainhan.v1.json`](../tuhoa-phitinh-lainhan/wave26-tuhoa-phitinh-lainhan.v1.json) | — | `artifactSha256: c61959fd28951cfa4846e2de98ead315f6c0f0fa6dc259357babf8b99d587472` |
| [`lai-nhan-120-reference-corpus.v1.json`](../tuhoa-phitinh-lainhan/lai-nhan-120-reference-corpus.v1.json) | — | `corpusSha256: f7437176be598ab4b3bf21f3b8ccb5e390926bd1e17686c32f3d340df44e09fd` |
| [`wave26-temporal-multiplate-engine.v1.json`](../temporal-multiplate-engine/wave26-temporal-multiplate-engine.v1.json) | — | `lfSha256: a61ea72a57cd3ef9d5e20a9854fd99e7ff40b2a866c9687942802618f7a97c86` |
| [`wave26-controlled-synthesis-and-golden.v1.json`](./wave26-controlled-synthesis-and-golden.v1.json) | — | `artifactSha256: 315f0235d90cb583b0abf0162897cdfedbba5777b7f041c670bf173f9d76b1fd` |

---

## Point 2 — Authority Dependency Map & Prioritized Anti 1 Execution Sequence

| Priority | Domain Contract / Gate | Current State on `main` (`Scope-004`, `41` active keys) | Exact Anti 1 Action Required |
| :--- | :--- | :--- | :--- |
| **P0 (Ready Now)** | **`MDC-D2/1`** (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`) | **ACTIVE (`3/3`)** on `main` (`e66d483b`) | Patch stale `BLOCKED_PENDING_ADOPTION` at `p3FormationPilotReadiness.js:695`, narrow `sentenceMap` citations in `candidate.authored.json` (`T1-PHU-GIAI-84` only, keep `J1:145`/`J2:278` comparative), regenerate digests, dispatch to `carbon-high-editorial` Q1–Q8, and upon `APPROVE` register `P3:formation:phiem_thuy_dao_hoa:1` with `D2-R6/R7` peer display. |
| **P1 (Ready Now)** | **`MDC-D7/1#D7-LN1`** (`LUU_THAI_TUE` pointer only) | **ACTIVE (`1/1`)** on `main` (`e66d483b`) | Pass `loadPublishedDomainAuthority()` into `preview/temporalEvaluation.js` so `TEMPORAL_LAYERS` `RESOLVED` moves `0/4 -> 1/4` (`LUU_THAI_TUE` calculation pointer ONLY). Keep `DAI_VAN`, `TIEU_VAN`, `LUU_NIEN`, `DAU_QUAN`, `NGUYET_HAN`, non-natal `D-3`, and `P7-T01..05` prose strictly `WITHHELD`. Adopt `DV-5_PARALLEL_NAMED_CANDIDATES` display contract. |
| **P2 (Decision Needed)** | **`D2P-3` Tier-1 Tie-Break** (`FD-V07A`, `FD-V12A`, `FD-V55A`) | `CONFLICT` (`0` blocked operands) | Convene bounded Carbon High `AI_DELEGATED_DOMAIN_DECISION` narrow tie-break solely for `combo_07`/`combo_12`/`combo_55`; keep `combo_05/38/48` (`0/518,400`) and `combo_11/26/34` blocked. Follow with Tier-2 `pureGeometrySpecs7` (`7` W1 specs) after Anti 2 dual-blind verification. |
| **P3 (Decision Needed)** | **`MDC-D5/1` (`D5-VCD-BORROWING/v1`)** | **`D5_NOT_ADOPTED`** (`0/518,400` `R_LITERAL` bijection proved) | Route [`CARBON_HIGH_D5_DECISION_PACKAGE.md`](../trung-chau-60-and-vcd-d5/CARBON_HIGH_D5_DECISION_PACKAGE.md) for Option `D5-1A` (`R_SECTION` narrow `D5-S1` `tu_tuc` evidence only after Anti 2 `REQUIRED_EVIDENCE` items 1 & 3 close); keep `D5-S1b`, `D5-S2`, `D5-S3` `WITHHELD` and `borrowedStarsMutateOccupancy: false`. |
| **P4 (Decision Needed)** | **`D4-ENTAILMENT/v1` Successor** | `MDC-D4/1#D4-A` **ACTIVE** (`method: NONE`) | Route [`CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md`](./CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md) to wire live `MDC-D4/1#D4-A` capability + bounded structural/six-axis claim entailment + read-only `v3-release.v1.json` identity bridge into `unifiedEvidenceV2` while keeping `scoring: "NONE"`, `netting: false`, `eligibleForText: false`, `publication: "WITHHELD"`. |
| **P5 (Held)** | **`D-3` Non-Natal / Disputed Stems & `SP-01`** | `MDC-D3/1#L-10` **NATAL ONLY** (`Canh`/`Tân`/`Nhâm` + `Mậu`/`Quý` disputed) | Keep non-natal Tứ Hóa (`DAI_VAN`/`LUU_NIEN`/Phi Hóa) blocked (`NON_NATAL_LAYER_BLOCKED_D3`), `winnerProfileId: null`, and visualizable Phi Tinh graph strictly `TOPOLOGY_ONLY_NO_SEMANTIC_RULE` until Owner `D3-B`/`D3-C`/`SP-01` rulings land. |

---

## Point 3 — Visualizable Phi Tinh API Interface Contract & Controlled Synthesis Integration Blueprint

### 3.1 Visualizable Phi Tinh Graph DTO Contract (`buildVisualizablePhiTinhGraph`)
- **Producer:** [`phiTinhVisualGraphAndPatterns.js`](../../../../backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js) (re-exported via [`integrationHub/phase2Index.js`](../../../../backend/private/integrationHub/phase2Index.js)).
- **Frozen Schema (`b3.private.phi-tinh.visual-graph-and-patterns/1`):**
  - `graph.nodes[12]`: `{ branchId, functionPalaceId, palaceStem, isLaiNhan, starAnchors[], incomingEdgeIds[], outgoingEdgeIds[], selfLoopEdgeIds[], oppositeChordEdgeIds[], inDegree, outDegree }`.
  - `graph.edges[48]`: `{ edgeId, claimId, sourcePalace, targetPalace, hoaType, carrierStarId, epistemicClass, schoolAttribution, d3CrossProfileDeterminate, semanticRuleBinding: "TOPOLOGY_ONLY_NO_SEMANTIC_RULE", witnessLocators[], sourceAuthentication: "UNRESOLVED", rights: "UNRESOLVED" }`.
- **Frontend / Public Route Gate:** MUST NOT be wired to any Express route or React component until Owner approves `D3` Phi Tinh exposure and Anti 2 supplies authenticated semantic bindings; initial UI preview (if ever approved) MUST render pure topology arrows only with explicit non-interpretive disclaimer and zero numeric weight badges.

### 3.2 Controlled Synthesis Integration Patch Blueprint (`multiLevelSynthesisV26.js` & `phase2Index.js`)
- **Consolidated Hub Barrel (Phase J2):** All Phase 2 PRs 1–5 exports and strictly opt-in default-off wrappers are consolidated directly into [`integrationHub/index.js`](../../../../backend/private/integrationHub/index.js), while [`phase2Index.js`](../../../../backend/private/integrationHub/phase2Index.js) is retained as a thin backwards-compatible re-export shim (brittle exact line-count pins in Wave 25/26 verifiers migrated to behavioral/export-surface and `<4500L` hygiene checks).
- **Opt-In Private Entry Points (Strictly Default-Off via `phase2Index.js`):**
  - `phase2Hub.evaluateTenLevelControlledSynthesis(chartOrBirth, { viewDate, authority, v3Runtime })`
  - `phase2Hub.evaluateSixPairedAxesV26(chartOrBirth, { authority, v3Runtime })`
  - `phase2Hub.propagateSynthesisConflictsAndAbstentions(claims, context)`
  - `phase2Hub.evaluateWholeChartPipelineWithPhase2(input, { includePhase2Synthesis: true })` (default `false`, bit-identical to `evaluateWholeChartPipeline`)
  - `phase2Hub.buildM6EvidenceBridgeWithPhase2(input, { includePhase2Synthesis: true })` (default `false`, bit-identical to `buildM6EvidenceBridgeSync`, isolated strictly inside `experimentalStructuralEnvelope`, `verifyM6EnvelopeIsolation().isolated === true`)
- **Future Anti 1 Runtime Wiring Rules:**
  - Never copy any `L4`–`L10` experimental claim into `releasedEditorialEnvelope` or public `/api/interpret` payloads.
  - Keep `v3-release.v1.json` (`1,151` released / `1,081` cells / `11` withheld) strictly server-filtered via `defaultV3Release.interpretIdentified`; never expose any of the `11` withheld candidate IDs.

---

## Point 4 — `ANTI1_TEST_REGISTRATION_HANDOFF` Notes

Per Three-Anti single-writer rules, Anti 3 kept `backend/test/` at **exact `696` files**, `backend/scripts/runTests.mjs` untouched, and `docs/engineering/TEST_FIXTURES.md` untouched. In Anti 1's next single-writer integration pass, Anti 1 may optionally register thin Node test wrappers in `backend/test/` + `backend/scripts/runTests.mjs` invoking the five deterministic Wave 26 `--check` runners:

1. `docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs --check`
2. `docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs --check`
3. `docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs --check`
4. `docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs --check`
5. `docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs --check`

---

## Point 5 — Reproducible Master Verification Commands

```powershell
node --v8-pool-size=1 docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs --check
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave4BaselineAndPublicIsolation.test.mjs backend/test/backendHardening.test.mjs backend/test/wave25TestCompleteness.test.mjs backend/test/anti3Wave24IntegrationAndQa.test.mjs backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs backend/test/m6m7LiveSuccessor.test.mjs
node scripts/check-doc-links.mjs
```

- **Explicit Unrun Checks:** Docker packaging (`NOT_RUN — Docker DEFERRED` per Owner directive 2026-11-02), hosted CI (`NOT_RUN — M0/M1 DEFERRED`), primary edition authentication (`sourceAuthentication: "UNRESOLVED"`), rights clearance (`rights: "UNRESOLVED"`), and human expert sign-off (`expertVerified: false`).
