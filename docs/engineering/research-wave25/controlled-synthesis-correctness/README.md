# Wave 25 Cohort 3 (`[Anti3][Synthesis]`) — Workstream E (`E01–E10`) Controlled Synthesis Correctness (`b3.research-wave25.controlled-synthesis-correctness/1`)

> **Governance & Epistemic Locks (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `httpRoutes: false` | `promotedToCatalog: false` | `runtimeActivated: false` | `scoring: "NONE"` | `netting: false` | `winner: null` | `winnerProfileId: null` | `universalPrecedence: false` | `definitePersonalPredictionsAllowed: false` | `definiteFutureEventPredictionsAllowed: false`.
> Domain contracts `D-2`, `D-3`, `D-4`, `D-5`, `D-7`, and `SP-01` remain strictly unactivated (`false`); zero edits to `backend/src/**`, `docs/planning/**`, `backend/private/integrationHub/{index,m6EvidenceBridge,wholeChartPipeline}.js`, or `frontend/**`.

---

## 1. Deliverables & Pinned Baselines

| Artifact / Module | Scope | Digest / Verification |
|---|---|---|
| [controlledSynthesisDiagnostic.js](../../../../backend/private/integrationHub/controlledSynthesisDiagnostic.js) | Hardened canonical synthesis module (`evaluateControlledSynthesisRule` options validated before spread; `guardBirthInputOrChart` using `snapshotData` & deep `detectSpoofedFlags` array/depth fixes; preserves 100% Wave 24 default-off digest parity) | `4241` lines (`< 4500L`) |
| [controlledSynthesisWave25.js](../../../../backend/private/integrationHub/controlledSynthesisWave25.js) | Wave 25 Workstream E correctness helper: `evaluateWave25ControlledSynthesisCorrectness`, `evaluateWave25PartialRuleStructuralPortion` (8 `PARTIAL` rules), `runWave25AdversarialClaimDedupChecks`, `auditWave25ControlledSynthesisCorrectness` | `746` lines (`< 4500L`) |
| [wave25-controlled-synthesis-correctness.v1.json](wave25-controlled-synthesis-correctness.v1.json) | Deterministic Wave 25 verification report (`E01–E10`, `18/18` `#1001` witnesses, 5 semantic discrepancies flagged, Wave 24 security P2 probes) | `artifactSha256 = ecde4b67b913fc661d5155df6c6c825a55208cede87f02062cc3a827888a6abc` |
| [build-and-verify.mjs](build-and-verify.mjs) | Deterministic builder & `--check` verifier (`0` forbidden keys, `0` `datedEventProblems`, LF-only, `< 4500L`, doc links) | `node docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs --check` |
| [anti3Wave25ControlledSynthesisCorrectness.test.mjs](../../../../backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs) | `node --test` suite covering `E01–E10`, Wave 24 security P2 regression probes, and `#1001` witness parity | `node --test` PASS |
| Consumed Baselines | `#989` [wave23-advanced-anti3-handoffs.v1.json](../../release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json), `#1000` [Wave 24 Controlled Synthesis](../../research-wave24/controlled-synthesis-axes/README.md), `#1001` [wave24-advanced-evidence-and-witnesses.v1.json](../../release-preparation/advanced-wave24-evidence-and-witnesses/wave24-advanced-evidence-and-witnesses.v1.json) | `#989`: `4da592ca...`, `#1001`: `d00c9191...` |

---

## 2. Workstream E (`E01–E10`) & Security Hardening Summary

1. **`E01` & `E06` (Per-Rule Dispositions & Strict Eligibility Exclusion):**
   - Exact rule partition across all `7` axes / `18` rules remains **`5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE`** (`claimedActivatedCount: 0`).
   - `eligibleSynthesisConclusions` admits **ONLY** the `5` `IMPLEMENTED` structural-only rules (`R-AX01-03`, `R-AX02-03`, `R-AX04-02`, `R-AX05-01`, `R-AX06-02`) on `COMPUTED` + `NATAL` charts; `PARTIAL` (`8`) and `BLOCKED_BY_GATE` (`5`) rules **never** appear in `eligibleSynthesisConclusions` (`partialOrBlockedInEligibleCount === 0`).
2. **`E02–E05` (Axis Scoping & Prediction Bans):**
   - Preserves `Mệnh–Thân` & `Mệnh–Tài–Quan–Di` anchors without TPTC co-location collapse or VCD borrowing; enforces zero transitive meaning transfer across `Phúc–Điền` / `Phu–Tử` / `Di–Nô` / `Phụ–Huynh`; quarantines `1607 十二相貌宮`; bans medical, mortality, and fertility predictions on `Tật Ách` (`R-AX07-*`) and `Phu–Tử` / `Phụ–Huynh`.
3. **`E07–E08` (Adversarial 6-Tuple Claim Dedup & Non-Netting):**
   - Validates `(source, star, condition, anchor, profile, period)` across permutation invariance, NFC/NFD display variants, duplicate source refs, different source revisions, zero TPTC-to-co-location collapse, competing school stances, multi-period separation, and `scoring: "NONE"` / `netting: false`.
4. **Wave 24 Security P2 Fixes:**
   - `evaluateControlledSynthesisRule`: validates `options` via `validateSynthesisOptions` **before** spreading `{ ...optCheck.value, ruleFilter }`, failing closed on `null`, primitives, Proxies, getters, nested array-element getters, and non-enumerable spoof flags with `0` trap/getter invocations.
   - `birthInputOrChart`: guards inputs with `detectSpoofedFlags` + `snapshotData` before `isNormalizedChart` / `castLocalChart`, rejecting nested getters/Proxies in `palaces`, `stars`, `lunar`, and `input`.
   - `detectSpoofedFlags`: traverses arrays via `Object.getOwnPropertyNames` + `Object.getOwnPropertyDescriptor` (no `v[i]` access, sparse-array safe, cycle-guarded `WeakSet`, depth `<= 24`).
5. **`E09` (8 Partial Rules & 5 Blocked Rules):**
   - Computes source-supported structural additions for all `8` `PARTIAL` rules (Lộc/Mã/Không Vong/Tuần/Triệt/flank pairs, Trung Châu/Bắc Phái structural positions, VCD TPTC non-borrowing inventories, Nhị Hợp/Khí Số Vị/inert Phi Hóa counts, Phúc–Tài TPTC exclusion of Điền Trạch, `quả tú`/void coexistence, Nô Bộc Tứ Hóa/Thiên Thương, Tật Ách `thien_su`/malefics) while recording exact remaining gates (`D-1..D-5`, `SP-01`, `GATE-EDITION-VARIANT-04`, `AM-BODY`, `OQ-5`, `OD-INTERP-01`) and keeping all `5` `BLOCKED_BY_GATE` rules strictly blocked.
6. **`E10` (`#1001` Discriminating Witnesses & Discrepancies):**
   - Verifies `18/18` `#1001` witnesses (`W24-R-AX01-01..W24-R-AX07-03`) against `castLocalChart` and synthesis evaluation, flagging `5` semantic/notation discrepancies (`R-AX03-02` and `R-AX06-01` contract vs blocked runtime category, `R-AX07-02` `Ti` ASCII ambiguity -> `Tị(6)`, `R-AX01-02` markdown dual-witness vs JSON single-witness, `R-AX02-02` CW `+4` vs CCW `9th`) without fabrication.

---

## 3. Verification Commands

```bash
node docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs --check
node docs/engineering/research-wave24/controlled-synthesis-axes/build-and-verify.mjs --check
node --test backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs backend/test/anti3Wave24ControlledSynthesis.test.mjs backend/test/controlledSynthesisDiagnostic.test.mjs
npm run docs:links
```
