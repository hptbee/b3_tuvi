# Phase 5B Formation Engine Correctness & Remediation Packet

- **Schema:** `b3.phase5b-formation-remediation/1`
- **Package JSON:** [`phase5b-formation-remediation.v1.json`](./phase5b-formation-remediation.v1.json)
- **Verifier:** [`verify.mjs`](./verify.mjs) (`node docs/engineering/release-preparation/phase5b-formation-remediation/verify.mjs --check`)
- **Governance Posture:** `INERT_WITHHELD_PENDING_OWNER_AND_EDITORIAL_GATES` (`ownerAuthorized: false`, `releaseAuthorized: false`, `runtimeActivated: false`, `claimedReleasedDelta: 0`)

## Scope Summary

1. **D-3 & Leaf Bypass Closure (`leaves.js`, `scope006FormationReadiness.js`, `catalogW1Ext.js`):**
   - `stars_in_zone`, `flank_split`, `flank_any`, `cluster`, and `star_on_branch` reject all `tu_hoa` star IDs (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) with `BLOCKED_OPERAND:tu_hoa` unless evaluated through the 5-profile unanimous `D3_PROFILE_ORDER` gate.
   - Removed the single-table `DEFAULT_ENGINE_HUA_CARRIERS` fallback from `scope006FormationReadiness.js`.
2. **Contract & Authority Hardening (`contracts.js`, `d2FormationAuthority.js`):**
   - Registered INERT `MDC-SCOPE006-FORM/2` (`#S6-D2P3-EXT`, `#S6-D2P5-HOIHOP`, `#S6-D2P7-PREFACE`, `#S6-D2P8-OPS`, `#S6-D1-MENH`, `#S6-D3-NATAL`, `#S6-SP01-KONG`, `#S6-EXT07-OFFSET`) without modifying `adoptionPins.v2.json` or historical `contracts-2026-12-13/*`.
   - Enforced exact Category-B (`15` delegated) vs Category-C (`14` Owner-gated) `(definitionId, definitionDigestV1)` allowlists and hard holds for `CONV-CHIEU-ZONE`, `CONV-HOP-CHIEU-ZONE`, breaking/benefic `undefined_set`, `BR-CONTEST`, non-Mệnh brightness, `markersKnown === false`, and `D5 tu_tuc`.
3. **Audited Extension Schema & Readiness Parity (`definitions.js`, `catalogW1Ext.js`, `scope006FormationReadiness.js`):**
   - Audited `EXT-01` (`than` gated closed on `S6-D2P8-OPS`), `EXT-04` (`birth_stem`), `EXT-07` (`relative_offset_branch` rejecting `offset: 0`/out-of-range), and `EXT-08` (`tu_hoa_on_star` 5-profile unanimous); unlisted extension ops/keys fail closed `BLOCKED_OPERAND`.
   - Validated `def.condition`, `def.schoolProfiles`, `def.qualifiers`, `evidenceHolds`, `conflictHold`, `d2p3AllowedReadings`, `d2p5ConventionAssignment`, and `ext07Direction` consistently.
4. **Peer Formation Chart Readings (`v3ChartReadings.js`, `v3Runtime.js`, `frontend/src/tuvi/chartReadings.js`):**
   - Added `authorizedFormationSelections()` projection so legitimately released & runtime-authorized `phu_tinh`/`tu_hoa`-hosted peer formations are included alongside `chinh_tinh` readings while keeping `formations: withheld()`, `synthesis: withheld()`, 256 KiB cap, and zero unauthorized exposure.
5. **Candidate & Handoff Remediations:**
   - Remediated `combo_15`, `dinggui-01`, `dinggui-08`, `dinggui-25`, `combo_44`, `combo_45`, `dingfu-02`, added `source_bound` Ming W1 `W3-W1-COMBO_57` / `W3-W1-COMBO_58` (preserving `FD-P57`/`FD-P58`), and documented `dingfu-03` v2 placeholder-free readiness (`SCOPE-006#BARE-LOC-LOC-TON` removed).
