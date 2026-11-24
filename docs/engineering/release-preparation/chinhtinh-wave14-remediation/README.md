# Wave 14 Chinh Tinh Remediation & Audit (`M3:menh:that_sat:19` & Final 13 Blocked Cells)

- **Baseline `origin/main` SHA:** `289fc22daa91216d1d4fe85d7d51682536742451`
- **Status:** `CASE_2_PROVEN_FROZEN_09A_AST_GAP_AND_FINAL_13_VERIFIED_BLOCKED`
- **Decision Fork (`M3:menh:that_sat:19`):** `CASE_2_FROZEN_AST_09A_GAP_PROVEN`
- **V3 Release Counts on `289fc22d`:** `237` released / `248` registered (`11` withheld; `155/168` Major-Star cells released, `13` missing). `releasedCountDelta = 0`, `activationAuthorized = false`.
- **Source & Rights Posture:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. No Owner decision or human verification is fabricated or bypassed.

## Artifacts

- [build-and-verify.mjs](build-and-verify.mjs) — deterministic audit script (`--write` / `--check`) performing mathematical + real `ENGINE_CAST` empirical verification of `M3:menh:that_sat:19` and live-head audit of the 13 missing Major-Star cells.
- [wave14-chinhtinh-disposition.v1.json](wave14-chinhtinh-disposition.v1.json) — generated JSON disposition package.
- [chinhTinhWave14Remediation.test.mjs](../../../../backend/test/chinhTinhWave14Remediation.test.mjs) — Node test suite enforcing `--check`, LF-only hygiene, immutable pin preservation, Case 2 counterexamples, and `0/13` actionable invariants.

## Priority 1 — `M3:menh:that_sat:19` Mathematical & Empirical Audit (`Case 2`)

Wave 12 Round-1 `gemini-4-carbon-high` editorial review (`that-sat-19-review-report.json`, LF SHA-256 `ac494d32d3c35e01ff4e628daeaa212caac7011bf759c51c4807c9de4a3bb3fc`, reviewed digest `768ed7dfca1549eafc7af3335622dc5f247bde11d2a723d819a4ffa6cac0b529`) passed `6/7` rubric dimensions and rejected `REVISIONS-32.json` solely on `conditional_applicability`: a text-only revision leaves `definition.exclusion = null` and omits any `LIVE_PEER` guard with `M3:menh:that_sat:09a` (`J2:349`: `女人入廟加權祿，旺夫益子`), causing `that_sat:19` (`J2:361`) to evaluate `APPLIES` on female solo `Dần/Thân/Thìn/Tuất` Miếu charts where `J2:349` applies or is unresolved.

### Mathematical Proof of the Frozen `09a` AST Gap (`CASE_2_FROZEN_AST_09A_GAP_PROVEN`)

1. **Host-only AST (`wave2b-units.json`):** In [wave2b-units.json](../../../knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json), both `M3:menh:that_sat:09a.condition` and its `DSP-65` alternative target `["menh"]` only (`unit09aHasTamPhuongAlternative: false`).
2. **All 5 Tứ Hóa Profiles × 10 Stems (`0/50` hits):** `that_sat` is never a carrier of `hoa_quyen` (`0`) or `hoa_loc` (`0`) under any registered Tứ Hóa profile. Therefore `hoa_quyen` can never co-occupy `menh` on any solo Thất Sát chart.
3. **`Lộc Tồn` Orbit (`0/4` tomb hits):** `loc_ton` never lands in the Four Tombs (`Sửu, Thìn, Mùi, Tuất`). Across the 6 solo Thất Sát seats (`Tí, Dần, Thìn, Ngọ, Thân, Tuất`), `loc_ton` enters `menh` only at `Dần` (`Giáp`), `Thân` (`Canh`), `Ngọ` (`Đinh`/`Kỷ`), and `Tí` (`Quý`); in `w2-iztro-juan2.v1.json`, `Tí` and `Ngọ` are `旺地` (non-`入廟`), so `M3:menh:that_sat:09a` requires `入廟` + `loc_ton` / `hoa_quyen` in `menh`.
4. **Why adding `LIVE_PEER` in `wave2-remaining-menh-relations.v1.json` alone is insufficient (and unsafe):**
   - **Case (a) (`Dần/Giáp`, `Thân/Canh`, `Lộc Tồn` in `menh`):** Real `ENGINE_CAST` evaluation under active `289fc22d` authority gives `09a = UNRESOLVED` and `19 = APPLIES_UNDER_CONVENTION`. A `LIVE_PEER` edge catches Case (a) (`CONTESTED`).
   - **Case (b) (`Dần/Kỷ`, `Thân/Giáp`, `Thìn/Giáp`, `Tuất/Giáp`, `Hóa Quyền` + `Hóa Lộc`/`Lộc Tồn` in `tam phương tứ chính` only):** Real `ENGINE_CAST` evaluation gives `09a = DOES_NOT_APPLY` and `19 = APPLIES_UNDER_CONVENTION`. Because `09a` evaluates `DOES_NOT_APPLY`, `peer.live` is `false` and `resolveRuleE` still leaks `19 = APPLIES_UNDER_CONVENTION`.
   - Furthermore, `v3Inputs.js` populates `definition.lineage.relations` from [wave2-relation-successors.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json) rather than [wave2-remaining-menh-relations.v1.json](../../../../backend/src/knowledge/semantics/interpretationV3/wave2-remaining-menh-relations.v1.json), and `scripts/verification/unified-census.mjs` hard-pins the SHA-256 of `wave2-remaining-menh-relations.v1.json` (`e005d8e52e03d4441c4b73c9c64d4b59e4ca856c0f68a3324bb10e1563916a53`).
5. **Conclusion:** `REVISIONS-32.json` is **not** staged for Round-2 review and `wave2-remaining-menh-relations.v1.json` is left untouched (`v3-release.v1.json` stays `237/248`). Unblocking `M3:menh:that_sat:19` requires one of the two reviewed structural successor paths recorded in [wave14-chinhtinh-disposition.v1.json](wave14-chinhtinh-disposition.v1.json) (`PATH_A_RECOMMENDED`: `09a` open `ZONE_TAM_PHUONG_TU_CHINH` successor + `wave2-relation-successors.v1.json` `LIVE_PEER` + `REVISIONS-32.json` with the 4 LOW wording polishes, or `PATH_B_ALTERNATIVE`: same-ID `that_sat:19` `definition.exclusion` successor + relation successor).

## Priority 2 — Final 13 Blocked Major-Star Cells (`0/13` Actionable on `289fc22d`)

Re-auditing [final-13-technical-remediation.v1.json](../chinhtinh-wave12-remediation/final-13-technical-remediation.v1.json) and [chinh-tinh-final-13-evidence.v1.json](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json) against `289fc22d` confirms `0/13` actionable cells without bypassing Owner rulings or human-verification gates:

- **8 `NON_ABSENT_J2_WITHHELD_SUCCESSOR` cells (`OD-CT13-01..05`):** Zero authority delta since PR `#906` (`P2BR_DN_PALACES = ["no_boc","tai_bach"]`, `D3-HUA-AGREE` inactive, `P2-XIANGSHENG-ZHI` `寅`-only, and `expertVerified: false` on `quan_loc:thien_dong` and `thien_di:thien_phu` in [naj-w1-classical-corrections-registry.json](../../../planning/adoption/pending/W1-J4-CORRECTIONS/naj-w1-classical-corrections-registry.json)).
- **5 `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` cells (`OD-CT13-06`):** `tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, and `tat_ach:thien_luong` remain absent in both Juan 2 (`J2`) and `W1-J4`; under `OD-UX-01`, the UI stays neutral unavailable unless/until the Owner selects an option under `OD-CT13-06`.

## Verification

Run from repo root (`d:\Project\b3_tuvi\.worktrees\w14-c`):

```bash
node docs/engineering/release-preparation/chinhtinh-wave14-remediation/build-and-verify.mjs --check
node --test backend/test/chinhTinhWave14Remediation.test.mjs
node backend/scripts/buildV3Release.mjs --check
node scripts/check-doc-links.mjs
```

Docker/container builds and deployment checks are `NOT_RUN — Docker DEFERRED` per Owner directive.
