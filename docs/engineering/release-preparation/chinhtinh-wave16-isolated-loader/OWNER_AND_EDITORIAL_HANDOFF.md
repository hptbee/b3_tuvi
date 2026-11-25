# Owner Decision & Round-2 Editorial Handoff Package: `M3:menh:that_sat:19` Isolated Channel

- **Target Unit:** `M3:menh:that_sat:19` (`v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ`, currently `WITHHELD` on `3455a367`)
- **Isolated Channel Module:** [wave2ThatSat19IsolatedSuccessor.js](../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js) (`b3.wave2-that-sat-19-isolated-successor/1`)
- **Activation Authorized Here:** `false` (zero public-route imports, zero frozen Wave 2 mutation, `0/237` released V3 digest drift)
- **Pre-Requisite Evidence Consumed:** PR `#931` ([chinhtinh-wave15-that-sat-19/README.md](../chinhtinh-wave15-that-sat-19/README.md))

---

## 1. Why the Isolated-Channel Loader Preserves `0/237` Released V3 Digests

As proven empirically in PR `#931` ([that-sat-19-09a-relation.v1.json](../chinhtinh-wave15-that-sat-19/that-sat-19-09a-relation.v1.json)), mutating [wave2-relation-successors.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json) (`c9a4583c61740cfd0da6d0485cbbcc9510d44353345a68176c9d258fe9b99332`) directly breaks already-released `M3:menh:liem_trinh:09` (`v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5`, `contentDigest`: `18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`), because `successorLineage` in [v3Inputs.js](../../../../backend/src/knowledge/v3Release/v3Inputs.js) embeds `relationSuccessorsFileSha256` into every unit touched by that file.

[wave2ThatSat19IsolatedSuccessor.js](../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js) eliminates that coupling completely:

1. **Strict Hash Pinning (Fail-Closed):** Pins all 4 PR `#931` JSON artifacts AND all 6 frozen Wave 2/V3 predecessor files by exact LF SHA-256 (`ISOLATED_SUCCESSOR_DIGEST_MISMATCH` on any tampering or missing file).
2. **Zero Mutation of Frozen Predecessors:** [wave2b-units.json](../../../../docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json), [wave2-relation-successors.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json), [wave2-unit-successors.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json), [wave2-remaining-menh-relations.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json), [wave2-registry-pins.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json), and [v3-release.v1.json](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) remain byte-identical.
3. **In-Memory Pure Substitution & 5-Profile `L-10` + Rule E Evaluation:**
   - Applies `CONJUNCTIVE_ZONE` (`hoa_quyen ∧ (hoa_loc ∨ loc_ton)` across `menh`, `thien_di`, `tai_bach`, `quan_loc`, open `unresolved('formation')`, `0` new conventions) on `M3:menh:that_sat:09a`.
   - Applies `W2B-TS19-TS09A` (`type: "qualifies"`, `relationStatus: "UNRESOLVED"`, `peerEffect: "LIVE_PEER"`) purely in-memory.
   - Verified across all `12/12` `ENGINE_CAST` charts: `6/6` Case (a)/(b) Tam Phương Tứ Chính counterexamples evaluate `CONTESTED` (`0/6` `APPLIES` leaks), while clean `入廟` (`Thìn/Mậu`, `Tuất/Bính`) and non-`入廟` (`Tí/Quý`, `Ngọ/Giáp`) remain `APPLIES_UNDER_CONVENTION`.

---

## 2. Exact Scoped Activation Wiring Blueprint (Future Governed PR Only)

No production loader or public route imports [wave2ThatSat19IsolatedSuccessor.js](../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js) today. When authorized to activate `M3:menh:that_sat:19` without disturbing `0/236` other released V3 units (specifically preserving `M3:menh:liem_trinh:09`):

1. **Opt-in Wave 2 Runtime Loader ([wave2Sources.js](../../../../backend/src/knowledge/semantics/interpretationV3/wave2Sources.js)):**
   - Add an explicit opt-in option `{ isolatedThatSat19 = false }` (or a dedicated isolated loader wrapper) that loads the bundle via `loadThatSat19IsolatedSuccessor(root)`, calls `applyThatSat19IsolatedUnitSuccessor(wave2bPacket, bundle)`, and calls `applyThatSat19IsolatedRelationSuccessor(relations, unitIds, bundle)` ONLY for the isolated channel.
   - Keep `wave2-relation-successors.v1.json`, `wave2-unit-successors.v1.json`, and `wave2-registry-pins.v1.json` 100% untouched.
2. **Opt-in Domain-Contract M3 View ([m3Units.js](../../../../backend/src/knowledge/semantics/domainContracts/m3Units.js)):**
   - Expose an opt-in seam (read by `domainContractBatch.js` or `v3Execution.js` ONLY for `M3:menh:that_sat:09a` when evaluating `M3:menh:that_sat:19`'s peer closure) that overlays `unit09aSuccessor.mergedUnitPreview`'s `condition`, `alternatives`, `nodes`, and `conventions` in-memory without altering `M3_UNIT_COUNT` (`313`) or frozen `wave2b-units.json`.
   - Note: `wave2ThatSat19IsolatedSuccessor.js` stays free of `domainContracts/*` imports so `trust-roots.test.mjs` stays clean; `m3Units.js` (already inside `domainContracts/`) imports the pure data/helper from `wave2ThatSat19IsolatedSuccessor.js`.
3. **Isolated V3 Publication Lineage ([v3Inputs.js](../../../../backend/src/knowledge/v3Release/v3Inputs.js) & [v3Policy.js](../../../../backend/src/knowledge/v3Release/v3Policy.js)):**
   - In `v3Inputs.js`, attach `W2B-TS19-TS09A` (from `that-sat-19-09a-relation.v1.json`) ONLY to `M3:menh:that_sat:19`'s `definition.lineage.relations` (via a dedicated isolated-relation pin, NEVER appending to `wave2-relation-successors.v1.json`).
   - Update ONLY `M3:menh:that_sat:19`'s `DEFINITIONS` entry in `v3Policy.js` to its new `sourceRevision`; `M3:menh:liem_trinh:09` keeps its exact `sourceRevision` (`49555b1ba6e7...`) and `contentDigest` (`18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`).
4. **Stage `REVISIONS-32` & Run Round-2 `gemini-4-carbon-high` Editorial Review:**
   - Materialize `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json` using the approved candidate prose in [that-sat-19-revisions-32-candidate.v1.json](../chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json) (`editorialVersion`: `e4553217d4b540908d23514945c5bca47ad489c63a50883b469cb8831ac9923f`), bound to `M3:menh:that_sat:19`'s updated `baseDigest` (after step 3's isolated `W2B-TS19-TS09A` lineage addition).
   - Run fresh independent Round-2 `gemini-4-carbon-high` editorial review against the new `contentDigest`, record the report under `docs/knowledge/releases/v3-interpretation-units/ai-reviews/`, sync `ai-release-ledger.json`, and run `node backend/scripts/buildV3Release.mjs --write` (`--check`).

---

## 3. Final-13 Major-Star Blockers Maintenance (`3455a367`)

Re-verified live on `3455a367`:
- Released Major-Star cells: `155/168`.
- Unreleased Major-Star cells: `13/168`.
- Active published authority decisions: `20` (`D3-HUA-AGREE` remains `false`; `P2BR_DN_PALACES = ["no_boc", "tai_bach"]`; `P2-XIANGSHENG-ZHI = YIN_ONLY`; `HQ-01`, `W1-J4-THIENDI-HUYNHDE`, and `W1-R09_R10_VS_B3` remain unverified by a human expert).
- **Actionable now without Owner rulings or human domain-expert verification:** **`0/13`**.
