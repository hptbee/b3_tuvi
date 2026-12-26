# Anti 3 Phase 2 PR 5 (Wave 26 Phases G + H + I) — 10-Level Multi-Level Controlled Synthesis, Six Paired Axes & D4-R3 Narrowing, Phase 2 Golden-Chart Corpus & Master Anti 1 / Anti 2 Handoffs

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `universalPrecedence: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `biographicalPredictionClaimsUsed: false` | `expertVerified: false` | `datedEventPredictionsAllowed: false`.
>
> **Isolation Guarantee:** Zero edits to `backend/src/**`, `frontend/src/**`, `backend/test/**` (exact `696` files preserved), `backend/scripts/**`, `docs/knowledge/releases/**`, `docs/planning/adoption/v2/**`, `docs/planning/CURRENT_STATUS.md`, `docs/planning/MASTER_ROADMAP.md`, `docs/engineering/TEST_FIXTURES.md`, `backend/private/unifiedEvidenceV2/**`, `deploy/**`, `.dockerignore`, or existing Wave 12/24/25 JSON artifacts.

- **Canonical Verification Artifact:** [`wave26-controlled-synthesis-and-golden.v1.json`](./wave26-controlled-synthesis-and-golden.v1.json)
- **Pinned `artifactSha256`:** `35315c071ef852b6f2c1b2212ff6c2d9043f091207fa8f4e33bc6e854c497365`
- **Deterministic Builder & Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Carbon High `D4-ENTAILMENT/v1` Proposal:** [`CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md`](./CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md)
- **Master `Anti 3 -> Anti 1` Handoff (PRs `#1057`–`#1060` + PR 5):** [`ANTI1_PHASE2_MASTER_HANDOFF.md`](./ANTI1_PHASE2_MASTER_HANDOFF.md)
- **Master `Anti 3 -> Anti 2` Supporting Requests:** [`ANTI2_PHASE2_SUPPORTING_REQUESTS.md`](./ANTI2_PHASE2_SUPPORTING_REQUESTS.md)

---

## 1. Deliverables & Architecture Summary

| Deliverable | Scope | Path |
| :--- | :--- | :--- |
| **Phase G Module** | 10-Level Multi-Level Controlled Synthesis (`L1_INDIVIDUAL_STAR`..`L10_WHOLE_CHART_SYNTHESIS`), Six Paired-Palace Axes + Axis 7 (`5` implemented, `8` upgraded `PARTIAL` `d4Synthesis.js`-compatible claims with 6-field `ATTRIBUTION_FIELDS` & `#1001` resolutions, `5` `BLOCKED_BY_GATE` abstentions), and deterministic D4-R3 missing-premise narrowing (`propagateSynthesisConflictsAndAbstentions`) | [`multiLevelSynthesisV26.js`](../../../../backend/private/integrationHub/multiLevelSynthesisV26.js) |
| **Phase H Module** | Phase 2 Golden-Chart & Adversarial Verification Suite (`11` dimensions `H01..H11`, extending untouched `106`-entry `goldenChartCorpus.js` on real `ENGINE_CAST` charts, `biographicalPredictionClaimsUsed: false`, `expertVerified: false`) | [`goldenChartCorpusPhase2.js`](../../../../backend/private/integrationHub/goldenChartCorpusPhase2.js) |
| **Opt-In Hub Barrel** | Phase 2 PRs 1–5 barrel & default-off opt-in wrappers (`evaluateWholeChartPipelineWithPhase2`, `buildM6EvidenceBridgeWithPhase2`, `includePhase2Synthesis: false`, `verifyM6EnvelopeIsolation().isolated === true`), consolidated into [`index.js`](../../../../backend/private/integrationHub/index.js) with [`phase2Index.js`](../../../../backend/private/integrationHub/phase2Index.js) retained as a backwards-compatible re-export shim | [`index.js`](../../../../backend/private/integrationHub/index.js) · [`phase2Index.js`](../../../../backend/private/integrationHub/phase2Index.js) |
| **Phase I Packages** | Narrow `D4-ENTAILMENT/v1` proposal + Master 5-Point `Anti 3 -> Anti 1` & `Anti 3 -> Anti 2` Handoffs consolidating PRs `#1057`–`#1060` + PR 5 | [`CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md`](./CARBON_HIGH_D4_ENTAILMENT_PROPOSAL.md) · [`ANTI1_PHASE2_MASTER_HANDOFF.md`](./ANTI1_PHASE2_MASTER_HANDOFF.md) · [`ANTI2_PHASE2_SUPPORTING_REQUESTS.md`](./ANTI2_PHASE2_SUPPORTING_REQUESTS.md) |

---

## 2. Verified Key Metrics

- **10-Level Controlled Synthesis (`evaluateTenLevelControlledSynthesis`):** Integrates all `10` merged Phase 2 engines alongside live `defaultV3Release` (`1,151` released units / `1,081` cells, `0/11` withheld leaks), `defaultStarRelease` (`14/14` major general), `defaultSupportingStarRelease` (`79/79` supporting general), `d4Synthesis.js` (read-only), and `releasedSynthesis.js` (read-only), tagging `classical_rule` vs `explicit_rule` vs `derived_rule`.
- **Six Paired-Palace Axes + Axis 7 (`evaluateSixPairedAxesV26`):** `6` paired axes (`menh_than`, `tai_quan`, `phuc_dien`, `phu_tu`, `di_no`, `phu_huynh`) + `tat_ach` Axis 7 with BOTH palaces preserved separately, `5` `IMPLEMENTED` invariant claims, `8` `PARTIAL` rules upgraded to digest-bound `d4Synthesis.js` `makeClaim()` references (`6/6` `ATTRIBUTION_FIELDS` verified), `5` `BLOCKED_BY_GATE` rules honestly abstaining, and all `5` `#1001` discrepancy notes resolved explicitly.
- **Deterministic Conflict & D4-R3 Narrowing (`propagateSynthesisConflictsAndAbstentions`):** Deterministically narrows `PEER_UNKNOWN`, `PEER_MISSING`, `UNRESOLVED_D5`, `CALENDAR_BOUNDARY_UNCERTAIN`, `HOUR_UNKNOWN`, and `MISSING_CLAUSE` to `state: "UNKNOWN"` / `INSUFFICIENT_EVIDENCE` while keeping cross-school disagreements (`winnerProfileId: null`) and countervailing evidence (`netting: false`) intact.
- **Phase 2 Golden-Chart & Adversarial Suite (`evaluatePhase2GoldenCorpus`):** `11/11` dimensions PASS (`H01..H11`), `106`-entry base corpus preserved untouched, `60/60` Tinh Hệ + `12/12` VCD axes (`144` cells), `18/18` formation positive/negative pairs + Phase B3 invariants, `16/16` D-5 bijection & negative controls, `10/10` stems (`cuc.number === 2` verified) + `381/400` Tứ Hóa matrix, `120/120` Lai Nhân + `12`-node/`48`-edge visual Phi Tinh, temporal & calendar/hour uncertainty degradation, Scope-004 (`41` active keys) live vs default/simulated/forged parity, `0` proxy/getter trap hits, `0` forbidden evaluative keys, `0` dated-event problems, and `0/11` V3 withheld leaks.

---

## 3. Reproducible Verification Command

```powershell
node --v8-pool-size=1 docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs --check
```
