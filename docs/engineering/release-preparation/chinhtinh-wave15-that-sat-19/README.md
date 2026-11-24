# Wave 15 Remediation: `M3:menh:that_sat:19` `PATH_A` Successor Package & Final-13 Major-Star QA

- **Base commit (`origin/main`):** `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`
- **Status:** `PROVEN_WAVE2_MUTATION_PROHIBITED_DELIVERED_NON_MUTATING_PATH_A_PACKAGE`
- **Activation authorized:** `false` (`M3:menh:that_sat:19` remains `WITHHELD`; `0/237` committed released digest drift; `REVISIONS-32.json` kept unstaged until runtime AST + `LIVE_PEER` lands cleanly)

## 1. Why Direct `wave2-*` Mutation Is Prohibited

Direct edits to `wave2-relation-successors.v1.json`, `wave2-unit-successors.v1.json`, `wave2-registry-pins.v1.json`, or `wave2b-units.json` violate the `0/237` released-unit invariance rule and existing Wave 2 guards:

1. **Breaks already-released `M3:menh:liem_trinh:09` (`1/237` released drift):** [v3Inputs.js](../../../../backend/src/knowledge/v3Release/v3Inputs.js) (`successorLineage`) embeds `relationSuccessorsFileSha256` into `definition.lineage` for every unit appearing in [wave2-relation-successors.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json). Appending `W2B-TS19-TS09A` changes that SHA-256 (`c9a4583c61740cfd0da6d0485cbbcc9510d44353345a68176c9d258fe9b99332` → `943412a832de2357c117c2bc4e552ecb924702a1d44ba7bde542c46a77c775ba`), breaking the pinned `V3_DEFINITION_SHA256` in [v3Policy.js](../../../../backend/src/knowledge/v3Release/v3Policy.js) and marking `v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5` (`baseContentDigest` `18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`) and `v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ` (`baseContentDigest` `cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e`) as `RECORD_MALFORMED`.
2. **Hardcoded unit-successor & registry guards:** [wave2Sources.js](../../../../backend/src/knowledge/semantics/interpretationV3/wave2Sources.js) (`applyWave2UnitSuccessors`) hardcodes `M3:menh:thien_dong:04a` and `units.length === 1`; [remainingMenhGuards.test.mjs](../../../../backend/test/remainingMenhGuards.test.mjs) and [interpretationV3Wave2.test.mjs](../../../../backend/test/interpretationV3Wave2.test.mjs) freeze `wave2b-units.json`, [wave2-remaining-menh-relations.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json) (`e005d8e52e03d4441c4b73c9c64d4b59e4ca856c0f68a3324bb10e1563916a53`), and Wave 2 registration pins.
3. **Runtime AST separation:** [m3Units.js](../../../../backend/src/knowledge/semantics/domainContracts/m3Units.js) reads frozen `wave2b-units.json` directly inside `domainContractBatch.js` rather than reading `wave2-unit-successors.v1.json`.

Accordingly, `wave2-*`, `REVISIONS-32.json`, `v3-release.v1.json`, `ai-reviews/`, and `ai-release-ledger.json` remain **100% untouched**, and this directory delivers the complete, machine-verified `PATH_A` successor package and isolated `ENGINE_CAST` simulation proof.

## 2. Delivered Package Artifacts

- [build-and-verify.mjs](./build-and-verify.mjs) — deterministic `--write` / `--check` generator & verifier.
- [that-sat-09a-successor.v1.json](./that-sat-09a-successor.v1.json) — additive, zero-new-convention `CONJUNCTIVE_ZONE` (`hoa_quyen` ∧ (`hoa_loc` ∨ `loc_ton`) across `menh`, `thien_di`, `tai_bach`, `quan_loc` with open `unresolved("formation")` arm at `$.items[3].items[2]` and synced `SEAT_LABEL_SOURCE_BOUND` alternative + `nodes[]`/`conventions[]`) on `M3:menh:that_sat:09a`.
- [that-sat-19-09a-relation.v1.json](./that-sat-19-09a-relation.v1.json) — `W2B-TS19-TS09A` (`type: "qualifies"`, `relationStatus: "UNRESOLVED"`, `peerEffect: "LIVE_PEER"`) + empirical digest-drift proof and recommended isolated-loader landing architecture.
- [that-sat-19-revisions-32-candidate.v1.json](./that-sat-19-revisions-32-candidate.v1.json) — ready-to-stage `REVISIONS-32` editorial candidate incorporating all 5 minor `LOW` wording polishes from the Wave 12 `gemini-4-carbon-high` review (`editorialVersion`: `e4553217d4b540908d23514945c5bca47ad489c63a50883b469cb8831ac9923f`, `contentDigest`: `2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616`, verified with `validPublicEditorial`, `validPublicContent`, zero rights wording, zero private tokens, and `readV3Inputs({ revisions, reports })`), explicitly marked inert until the runtime `09a` AST + `W2B-TS19-TS09A` `LIVE_PEER` changes land.
- [wave15-that-sat-19-disposition.v1.json](./wave15-that-sat-19-disposition.v1.json) — full 12-case `ENGINE_CAST` matrix (`liveBaseline` vs isolated temp-root `CONJUNCTIVE_ZONE` vs `DISJUNCTIVE_ZONE`), `0/237` invariance proof, and Final-13 Major-Star QA (`0/13` actionable).
- [chinhTinhWave15ThatSat19Successor.test.mjs](../../../../backend/test/chinhTinhWave15ThatSat19Successor.test.mjs) — automated Node verification test suite.

## 3. Summary of Verified Outcomes (`CONJUNCTIVE_ZONE` `PATH_A` Simulation vs Live Baseline)

- **Case (a) (`Dần/Giáp`, `Thân/Canh`, `Lộc Tồn` in `Mệnh`):** live `APPLIES_UNDER_CONVENTION` → simulated **`CONTESTED`** (`that_sat:09a = UNRESOLVED`), `0` false positives.
- **Case (b) (`Dần/Kỷ`, `Thân/Giáp`, `Thìn/Giáp`, `Tuất/Giáp`, `Quyền` + `Lộc` in `tam phương tứ chính`):** live `APPLIES_UNDER_CONVENTION` → simulated **`CONTESTED`** (`that_sat:09a = UNRESOLVED`) on all 4 charts, `0` false positives.
- **Clean `入廟` seats (`clean_mieu_thin_mau_witness_positive`, `clean_mieu_tuat_binh_no_quyen_loc`):** **`APPLIES_UNDER_CONVENTION`** (`that_sat:09a = DOES_NOT_APPLY`), noting why `CONJUNCTIVE_ZONE` is strictly preferable to `DISJUNCTIVE_ZONE` (which would turn `clean_mieu_thin_mau_witness_positive` `CONTESTED` due to `hoa_loc@tai_bach` without `hoa_quyen`).
- **Non-`入廟` seats (`non_mieu_ti_quy_locton_in_menh`, `non_mieu_ngo_giap_hoichieu_quyen_loc`):** **`APPLIES_UNDER_CONVENTION`** (`that_sat:09a = DOES_NOT_APPLY`).
- **Negative controls (`control_male_solo_thin`, `control_female_cohost_mao_scope1`):** `DOES_NOT_APPLY` and `UNRESOLVED`, respectively.
- **Final-13 Major-Star QA:** Verified `0/13` remaining unreleased Major-Star cells in [wave14-chinhtinh-disposition.v1.json](../chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json) are actionable without Owner rulings or human domain-expert gates; [Wave 12 prep](../chinhtinh-wave12-remediation/that-sat-19-revision-prep.v1.json) remains superseded by the Wave 15 candidate above once runtime prerequisites land.
