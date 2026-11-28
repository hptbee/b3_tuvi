# Wave 25 — D-3 Gates, Security Hardening & Formation Parity (`b3.research-wave25.d3-gates-and-formation-parity/1`)

- **Scope:** `[Anti3][Cohort1]` Wave 25 Workstreams A (`A01–A08`) and B (`B01–B14`)
- **Governance Locks:** `INERT` / `WITHHELD` / `interpretationAllowed: false` / `publicExposure: false` / `d2Adopted: false` / `d3Adopted: false` / `d4Adopted: false` / `d5Adopted: false` / `d7Adopted: false` / `scoring: "NONE"` / `netting: false` / `winnerProfileId: null` / `decisionOutcome: "AI_NO_DECISION"`
- **Deterministic Builder & Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Canonical Machine Artifact:** [`wave25-d3-gates-formation-audit.v1.json`](./wave25-d3-gates-formation-audit.v1.json)
- **Test Suite:** [`anti3Wave25D3GatesAndFormationParity.test.mjs`](../../../../backend/test/anti3Wave25D3GatesAndFormationParity.test.mjs)

---

## 1. Workstream A (`A01–A08`): D-3 Gate Consistency & Security Hardening

### A01–A05: `#1001` `combo_22` D-3 Bypass Reproduction & Authoritative Fix
- **Root Cause:** `evalStarsQuantifiedInBranches` in [`operatorsBasicExt.js`](../../../../backend/private/formationsV3Ext/operatorsBasicExt.js) read `chart.byStarId[starId]` directly without checking `TU_HOA_SLOTS` (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) or `d3TuHoaActive`. Both `relative_offset_branch` (`EXT-07`, used in `combo_22` `1975-03-14 h=22`) and `co_host_any_palace` (`EXT-03`) routed through it. Additionally, [`evaluateExt.js`](../../../../backend/private/formationsV3Ext/evaluateExt.js) dropped `leafGates` when calling `evaluateBasicExtLeaf`, [`operatorsGatedExt.js`](../../../../backend/private/formationsV3Ext/operatorsGatedExt.js) called an unguarded `evalStarsQuantifiedInBranches` inside `evaluateTemporalLimitLeaf` (`EXT-10` when `d7TemporalAdopted: true, d3TuHoaActive: false`), and `evaluateWm22Combo22ThienTuongFlankCanonical` in [`wave24FormationsReconciliation.js`](../../../../backend/private/trungChau60/wave24FormationsReconciliation.js) collapsed `UNRESOLVED` on `ext07TaiAmGiapAn` / `ext07HinhKyGiapAn` when `stemName !== 'Canh'`.
- **Minimal Authoritative Fix:**
  1. `evalStarsQuantifiedInBranches` (`operatorsBasicExt.js`) now requires `resolveExtGates(gates).d3TuHoaActive === true` whenever `starId` is in `TU_HOA_SLOTS`, failing closed to `UNRESOLVED` (`BLOCKED_OPERAND:tu_hoa`) otherwise, and resolving carriers via `tuHoaProfileId` (verified probe) or strict 5-profile `D3_PROFILE_ORDER` unanimity (`TU_HOA_PROFILE_DEPENDENT` on disputed stem cells).
  2. `evaluateCoHostAnyPalaceLeaf`, `evaluateRelativeOffsetBranchLeaf`, and `evaluateBasicExtLeaf` forward optional `gates` and preserve Kleene 3-valued `any`/`all` semantics across mixed ordinary + Tứ Hóa `starIds` while leaving ordinary star geometry unaffected.
  3. `evaluateSingleLeafNode` (`evaluateExt.js`) forwards `leafGates` to `evaluateBasicExtLeaf`; `evaluateTemporalLimitLeaf` (`operatorsGatedExt.js`) blocks `TU_HOA_SLOTS` when `d3TuHoaActive !== true` and delegates to `evaluateSingleHuaSlotD3` when active; `evaluateWm22Combo22ThienTuongFlankCanonical` (`wave24FormationsReconciliation.js`) propagates Kleene `kleeneOr` `UNRESOLVED` statuses (`state: 'UNRESOLVED'`, `ext07TaiAmGiapAn: 'UNRESOLVED'`) when D-3 is inactive.
  4. **V1 Boundary Preserved:** `evaluateV1LeafInExtContext` keeps exact bit-for-bit V1 inactive parity (`backend/src/knowledge/semantics/formationsV3/leaves.js`).

### A06–A07: Gate Isolation & Wave 24 P2 Security Fixes
- **`SEC-01` (Inert Probe Token / `U` Swallowing):** Replaced raw `isInertSpecProbeToken(token)` booleans in [`wave24FormationsReconciliation.js`](../../../../backend/private/trungChau60/wave24FormationsReconciliation.js) with `resolveProbeGateFlags` backed by `resolveV3ExtAuthorityGates`, ensuring a token with `d3TuHoaActive: false` / `d1BrightnessActive: false` / `sp01MarkerActive: false` never unlocks gated paths, and `c41bBrk.status === U` in `combo_41b` is never swallowed into `THANH_CACH` or `PHA_CACH_CONDITIONAL`.
- **`SEC-02` (Malformed `p.stars`):** Added `Array.isArray(p.stars)` guards in `sanitizeChartAndOptions` (`wave24FormationsReconciliation.js`) and `getStarIds` / `getTptcStarIds` / `evaluateWave16Formation` ([`wave16FormationsExt.js`](../../../../backend/private/trungChau60/wave16FormationsExt.js)), failing closed with `INVALID_CHART` / `UNRESOLVED` without throwing `TypeError`.
- **`SEC-03` (Prototype Getters in `evaluateExt.js`):** Hardened `hasHostileOwnProps` to inspect the prototype chain (with bounded `Map` allowlist for `sources`) and replaced all direct `options?.prop` / `rawOpts.prop` reads across `evaluateExt.js` with `safeProp(...)`. Also gated `tuHoaProfileId` forwarding in `buildLeafGatesFromResolvedAuthority` strictly on `isInertSpecProbe === true`.

### A08: Disposition & Anti 1 / Anti 2 Handoffs
- **D-3 Disposition:** Fixed closed-default across all `formationsV3Ext` leaf/tree/probe/batch paths and Wave 24 canonical wrappers. D-3 remains `WITHHELD` (`d3Adopted: false`).
- **Anti 1 Handoff:** `combo_22` evaluates `UNRESOLVED` (`BLOCKED_OPERAND:tu_hoa`) until D-3 adoption; `combo_01` breaker under Wave 25 (`evaluateWave25Combo01TuPhu`) enforces 6 sát stars including `hoa_tinh` and `linh_tinh`.
- **Anti 2 Handoff:** Under the `#1001` 6-sát Wave 25 breaker AST, `1977-06-23 h=8` (`linh_tinh` in `Mệnh Dần`) is verified `PHA_CACH_BROKEN`; Wave 24's legacy `b01Est` witness `1970-01-05 h=8` carries `linh_tinh` in `Thiên Di Dần` (so it stays `THANH_CACH` on legacy Wave 23 4-sát `evaluateWm22Combo01TuPhu` while evaluating `PHA_CACH_BROKEN` on `evaluateWave25Combo01TuPhu`), and `1974-06-25 h=8` is clean `THANH_CACH` under both.

---

## 2. Workstream B (`B01–B14`): Formation Execution Parity

- **B04 (`combo_01` `hoa_tinh` / `linh_tinh` Breaker):** Exported `WAVE25_COMBO01_BREAKER_AST` and `evaluateWave25Combo01TuPhu` in `wave24FormationsReconciliation.js` adding `hoa_tinh` and `linh_tinh` alongside `kinh_duong`, `da_la`, `dia_khong`, `dia_kiep`. Verified `PHA_CACH_BROKEN` (`matchedBreakerStars: ['linh_tinh']`) on `1977-06-23 h=8` and `THANH_CACH` on `1974-06-25 h=8`.
- **B02–B03 (`combo_46` & AST Boundary Fuzzing):** Verified 49-AST-node `combo_46` parity between `evaluateTreeV3Ext` (`maxNodes: 2048, maxDepth: 24`) and procedural `WF16-07` (`evaluateWave16Formation`) across all 5 geometry classes, while `validateTreeV3Ext` enforces `{ maxNodes: 64, maxDepth: 8 }` and adversarial fuzzing (getters, Proxies, cycles, prototype pollution, sparse arrays, oversized trees, unknown ops) fails closed without throws.
- **B01, B05–B14 (24-Gap Matrix & Differential Parity):** Reconciled all 24 `WAVE24_GAP_RECONCILIATION_MATRIX_24` entries into explicit execution tiers in [`wave25-d3-gates-formation-audit.v1.json`](./wave25-d3-gates-formation-audit.v1.json), re-verified `combo_10` `#1001` `NIGHT` witness `1975-03-25 h=0` (`BRK_NIGHT_BIRTH_AT_MAO`) and all 14 `#989` specs + `combo_21`, and recorded a deterministic differential AST/procedural golden-chart report across profiles.
