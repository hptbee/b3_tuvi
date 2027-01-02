# Wave 24 Workstream G (`G01–G11`) — Controlled Synthesis 7 Axes & 18 Rules (`b3.research-wave24.controlled-synthesis-axes/1`)

> **Governance & Epistemic Locks (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `scoring: "NONE"` | `netting: false` | `winnerProfileId: null` | `universalPrecedence: false` | `definitePersonalPredictionsAllowed: false` | `definiteFutureEventPredictionsAllowed: false`.
> `D-2`, `D-4`, `D-5`, and `D-7` remain strictly unactivated (`false`); zero edits to `backend/src/**`, `backend/private/integrationHub/index.js`, `wholeChartPipeline.js`, `m6EvidenceBridge.js`, `temporalPilot.js`, or `docs/planning/**`.

---

## 1. Deliverables & Pinned Handoff Provenance

| Artifact / Module | Scope | Digest / Verification |
|---|---|---|
| [controlledSynthesisDiagnostic.js](../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js) | Single canonical private Controlled Synthesis module consuming Wave 23 PR `#989` `D03` (`SYNTH-AX-01..07`, `18` `R-AX-*` rules, `7` conclusion categories, `6`-tuple canonical claim deduplication) while preserving `100%` backward compatibility with legacy `pairedAxes` (`6` keys) | `auditControlledSynthesisDiagnostic` PASS |
| [wave24-controlled-synthesis-audit.v1.json](wave24-controlled-synthesis-audit.v1.json) | Deterministic Wave 24 audit report (`G01`–`G11`, `15/15` live `ENGINE_CAST` witnesses, `18`-rule honest status ledger, boundary/conflict/deduplication proofs) | `artifactSha256 = e46f0f392a48597a8c3ee9f355456aa1698a0fa01a05b081bed000946ae44d56` |
| [build-and-verify.mjs](build-and-verify.mjs) | Deterministic builder and `--check` verifier (`0` forbidden evaluative keys, `0` `datedEventProblems`, LF-only, `0` local path leaks, markdown link check) | `node docs/engineering/research-wave24/controlled-synthesis-axes/build-and-verify.mjs --check` |
| [anti3Wave24ControlledSynthesis.test.mjs](../../../../backend/test/anti3Wave24ControlledSynthesis.test.mjs) & [controlledSynthesisDiagnostic.test.mjs](../../../../backend/test/controlledSynthesisDiagnostic.test.mjs) | Dedicated `node --test` suites verifying `D03` contract parity, all `15` live witnesses, positive/negative/boundary/unresolved cases, claim deduplication, and backward compatibility | `node --test` PASS |
| Consumed Baseline: [wave23-advanced-anti3-handoffs.v1.json](../../release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json) & [wave22-ct13-synthesis-contradictions-handoffs.v1.json](../../release-preparation/synthesis-wave22-ct13-contradictions-handoffs/wave22-ct13-synthesis-contradictions-handoffs.v1.json) | Wave 23 PR `#989` `workstreamD03_controlledSynthesisContracts` (`d03ProofReceiptSha256 = 189d324b79a1a9c7f3b56776b621fd85d5ff8cd8835b3ae2848dd595e2a72bb2`) atop Wave 22 PR `#981` | `packageSha256 = 4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545` |

Current Phase 13 draft engineering snapshot: the prior #1207 current-generation pin was `2d748a447b11a24cbd2e8af045405c9bab57c0e2a591b6941c5bd8164721b7fc`. The refreshed diagnostic incorporates the existing REV88 WIP ledger-bound attribution profiles, not new publication or reviewer authority. All witness/axis/rule status and governance checks stay unchanged; this rolling live diagnostic does not replace the historical Cohort 3 integration handoff.

---

## 2. All 7 Axes & 18 Rules — Honest Implementation Status Ledger (`G01–G09`, `G11`)

Summary across the `18` `D03` rules: **`5 IMPLEMENTED`**, **`8 PARTIAL`**, **`5 BLOCKED_BY_GATE`** (`0` rules falsely claimed as fully implemented while gated on unadopted domain contracts).

| Task | Axis ID | Axis Scope | Rule ID | Provenance Tier | Contract Conclusion Category | Default Computed Category | Honest Status | Required / Blocking Gates |
|---|---|---|---|---|---|---|---|---|
| `G02` | `SYNTH-AX-01` | `Mệnh–Thân` | `R-AX01-01` | `DIRECTLY_SOURCE_ATTESTED` | `COMPATIBLE` | `COMPATIBLE` | `PARTIAL` | `D-2`, `AM-BODY`, `OQ-5` |
| `G02` | `SYNTH-AX-01` | `Mệnh–Thân` | `R-AX01-02` | `SCHOOL_SPECIFIC_INTERPRETATION` | `CONFLICTING_SCHOOL` | `CONFLICTING_SCHOOL` | `PARTIAL` | `D-2`, `D-4` |
| `G02` | `SYNTH-AX-01` | `Mệnh–Thân` | `R-AX01-03` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INDEPENDENTLY_SUPPORTED` | `INDEPENDENTLY_SUPPORTED` | `IMPLEMENTED` | *(none)* |
| `G03` | `SYNTH-AX-02` | `Mệnh–Tài–Quan–Di` | `R-AX02-01` | `DIRECTLY_SOURCE_ATTESTED` | `COMPATIBLE` | `COMPATIBLE` | `PARTIAL` | `D-5` |
| `G03` | `SYNTH-AX-02` | `Mệnh–Tài–Quan–Di` | `R-AX02-02` | `SCHOOL_SPECIFIC_INTERPRETATION` | `CONFLICTING_SCHOOL` | `CONFLICTING_SCHOOL` | `PARTIAL` | `D-3`, `D-4` |
| `G03` | `SYNTH-AX-02` | `Mệnh–Tài–Quan–Di` | `R-AX02-03` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INDEPENDENTLY_SUPPORTED` | `INDEPENDENTLY_SUPPORTED` | `IMPLEMENTED` | *(none)* |
| `G04` | `SYNTH-AX-03` | `Phúc Đức–Điền Trạch` | `R-AX03-01` | `DIRECTLY_SOURCE_ATTESTED` | `CONTEXT_DEPENDENT_PRECEDENCE` | `CONTEXT_DEPENDENT_PRECEDENCE` | `PARTIAL` | `D-2`, `GATE-EDITION-VARIANT-04` |
| `G04` | `SYNTH-AX-03` | `Phúc Đức–Điền Trạch` | `R-AX03-02` | `RESEARCH_SUPPORTED_COMBINATION` | `CONDITIONAL_INTERACTION` | `INSUFFICIENT_EVIDENCE` | `BLOCKED_BY_GATE` | `D-2`, `D-4`, `OD-SUP-J3-COMPOUND-PALACE-01` |
| `G04` | `SYNTH-AX-03` | `Phúc Đức–Điền Trạch` | `R-AX03-03` | `UNRESOLVED_INFERENCE` | `UNRESOLVED_PRECEDENCE` | `UNRESOLVED_PRECEDENCE` | `BLOCKED_BY_GATE` | `D-4` |
| `G05` | `SYNTH-AX-04` | `Phu Thê–Tử Tức` | `R-AX04-01` | `DIRECTLY_SOURCE_ATTESTED` | `CONDITIONAL_INTERACTION` | `CONDITIONAL_INTERACTION` | `PARTIAL` | `D-5`, `GATE-EDITION-VARIANT-04`, `OD-INTERP-01` |
| `G05` | `SYNTH-AX-04` | `Phu Thê–Tử Tức` | `R-AX04-02` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INDEPENDENTLY_SUPPORTED` | `INDEPENDENTLY_SUPPORTED` | `IMPLEMENTED` | *(none)* |
| `G06` | `SYNTH-AX-05` | `Thiên Di–Nô Bộc` | `R-AX05-01` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INDEPENDENTLY_SUPPORTED` | `INDEPENDENTLY_SUPPORTED` | `IMPLEMENTED` | *(none)* |
| `G06` | `SYNTH-AX-05` | `Thiên Di–Nô Bộc` | `R-AX05-02` | `DIRECTLY_SOURCE_ATTESTED` | `CONDITIONAL_INTERACTION` | `CONDITIONAL_INTERACTION` | `PARTIAL` | `D-2` |
| `G07` | `SYNTH-AX-06` | `Phụ Mẫu–Huynh Đệ` | `R-AX06-01` | `DIRECTLY_SOURCE_ATTESTED` | `CONDITIONAL_INTERACTION` | `INSUFFICIENT_EVIDENCE` | `BLOCKED_BY_GATE` | `D-1`, `DN_BOUNDARY_OPEN`, `OD-INTERP-01`, `QUARANTINE_1607_SHIBA_FEIXING_XIANGMAO` |
| `G07` | `SYNTH-AX-06` | `Phụ Mẫu–Huynh Đệ` | `R-AX06-02` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INDEPENDENTLY_SUPPORTED` | `INDEPENDENTLY_SUPPORTED` | `IMPLEMENTED` | *(none)* |
| `G08` | `SYNTH-AX-07` | `Tật Ách` (`Mệnh/Thân/Phúc` & `Nhất Lục`) | `R-AX07-01` | `DIRECTLY_SOURCE_ATTESTED` | `CONTEXT_DEPENDENT_PRECEDENCE` | `CONTEXT_DEPENDENT_PRECEDENCE` | `PARTIAL` | `D-4`, `OD-INTERP-01` |
| `G08` | `SYNTH-AX-07` | `Tật Ách` (`Mệnh/Thân/Phúc` & `Nhất Lục`) | `R-AX07-02` | `ENGINEERING_DERIVED_STRUCTURAL_RELATION` | `INSUFFICIENT_EVIDENCE` | `INSUFFICIENT_EVIDENCE` | `BLOCKED_BY_GATE` | `D-1`, `D-5`, `SP-01` |
| `G08` | `SYNTH-AX-07` | `Tật Ách` (`Mệnh/Thân/Phúc` & `Nhất Lục`) | `R-AX07-03` | `SCHOOL_SPECIFIC_INTERPRETATION` | `CONFLICTING_SCHOOL` | `CONFLICTING_SCHOOL` | `BLOCKED_BY_GATE` | `D-3`, `D-4`, `BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED` |

---

## 3. Canonical Claim Identity, Epistemic States & Cohort 4 Wiring Handoff (`G08–G10`)

1. **Canonical 6-Tuple Claim Identity (`G10`):**
   `buildCanonicalSynthesisClaimIdentity` normalizes `(source, star, condition, anchor, profile, period)` into a deterministic SHA-256 identity (`CLAIM:<24-hex>`). `deduplicateSynthesisClaims` collapses repeated references across overlapping axes (`SYNTH-AX-01`, `SYNTH-AX-02`, `SYNTH-AX-05`, `SYNTH-AX-06`, `SYNTH-AX-07`) while never collapsing distinct sources, stars, conditions, anchors, profiles, or periods.
2. **`EVALUATED` vs `UNKNOWN` vs `NOT_EVALUATED` (`G08`):**
   - `EVALUATED`: Determinate structural facts evaluated on a `COMPUTED` natal chart.
   - `UNKNOWN`: Inspected operand whose truth value is epistemically unresolved (e.g., `LUNAR_YEAR_BOUNDARY_UNCERTAIN` / `CALENDAR_CERTAINTY_NOT_COMPUTED`, `D-1`/`D-5`/`SP-01` gated operands on `R-AX07-02`, `DN_BOUNDARY_OPEN` on `R-AX06-01`, `OD-SUP-J3-COMPOUND-PALACE-01` on `R-AX03-02`, or `R-AX03-03` unverified adjacency inference).
   - `NOT_EVALUATED`: Rule or corpus intentionally not executed (e.g., `R-AX07-03` un-ingested Bắc Phái corpus, `1607 十二相貌宮` quarantined historical physiognomy clauses on `R-AX06-01`, non-natal `periodScope` under `D-7`, or `axisFilter` / `ruleFilter` scope exclusions).
3. **Cohort 4 Integration Handoff (`integrationHub/index.js`):**
   Cohort 4 may re-export `CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA`, `WAVE23_D03_HANDOFF_PIN`, `CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES`, `CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS`, `CONTROLLED_SYNTHESIS_PROVENANCE_TIERS`, `CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES`, `CONTROLLED_SYNTHESIS_EPISTEMIC_STATES`, `CONTROLLED_SYNTHESIS_AXIS_CONTRACTS`, `CONTROLLED_SYNTHESIS_RULE_CONTRACTS`, `buildCanonicalSynthesisClaimIdentity`, `deduplicateSynthesisClaims`, `evaluateControlledSynthesisAxes`, and `evaluateControlledSynthesisRule` from [controlledSynthesisDiagnostic.js](../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js).

---

## 4. Verification Commands

```bash
node --test backend/test/anti3Wave24ControlledSynthesis.test.mjs backend/test/controlledSynthesisDiagnostic.test.mjs
node docs/engineering/research-wave24/controlled-synthesis-axes/build-and-verify.mjs --check
npm run docs:links
```
