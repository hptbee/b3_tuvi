# Classical Formation Predicates, Impossibility Proofs & Live B3 Witnesses (`v2`, `fe40f2c8`)

> **Epistemic & Governance Locks:** `sourceAuthentication: UNRESOLVED` | `rights: UNRESOLVED` | `editorialRelease: WITHHELD` | `promotedToCatalog: false` | `expertVerified: false` | `sourceFidelity: NOT_REVIEWED` | `traditionalValidation: NONE`

**RESEARCH PREDICATES & WITNESSES ONLY.** This research package synthesizes exhaustive classical formation predicate specifications, Thành cách / Phá cách / Biến cách rulings, `formationsV3` AST operator gap analysis, `10` mathematical impossibility proofs (`0 / 518,400` Sexagenary states), `161` SHA-256 verified committed local source spans across `11` files, `84` unique real B3 chart witnesses (`105` swept predicates; `91` positive and `104` negative bindings), and `30` live `formationsV3` AST evaluation fixtures anchored at baseline commit `fe40f2c88249b44b081346d83e4ba6065dc4ed43`.

It adopts no domain contract, promotes no definition into live `formationsV3` catalogs, authenticates no edition, clears no rights, registers no editorial review, and authorizes no public interpretation text. All artifacts live outside `docs/knowledge/research/` (`frozen-research-manifest.json`).

---

## Package Contents

| File | Purpose |
|---|---|
| [formation-predicate-specs.json](./formation-predicate-specs.json) | Complete predicate specs for `26` unencoded B3 formations (`15` missing Wave-3 specs + `11` with Wave-3 `PS-A-*` specs), `29` `W1`-attested missing classical formations (`21` natal + `8` `定雜局` temporal), `91`-rule external pattern crosswalk (`42+27+6+8+8`), `9` `catalogV2.js` `CONFLICT` adjudications, `10` required `formationsV3` AST/schema extensions, Layer 1 `supSet.js`/`#719` boundary guardrails, and `161` SHA-256 verified local source spans (`11` committed files). |
| [formation-chart-witnesses.json](./formation-chart-witnesses.json) | `10` exhaustive mathematical impossibility proofs (`PROOF-01..10`), `84` canonical real B3 chart witnesses cast via `convertB3` + `calculateTuVi` + `normalizeChart`, `105` swept predicate positive/negative witness bindings (`91` pos / `104` neg), and `30` synthetic `formationsV3` AST evaluation fixtures (`APPLIES` / `DOES_NOT_APPLY` / `EXCLUDED` / `UNRESOLVED`). |
| [validate-formation-predicates-v2.mjs](../../../../scripts/research/validate-formation-predicates-v2.mjs) | Offline deterministic validator recomputing all `161/161` `fileLfSha256` & `spanLfSha256` digests, enforcing epistemic locks, zero ID collisions with `formationsV3`, zero forbidden evaluative numeric keys, zero quarantined strings, live re-casting of all `84` real charts + `30` `formationsV3` AST evaluations, independent combinatorial execution of all `10` impossibility proofs, and `README.md` LF/whitespace/relative-link hygiene. |
| [validate-formation-predicates-v2.test.mjs](../../../../scripts/research/validate-formation-predicates-v2.test.mjs) | Automated `node --test` suite covering clean checkout validation, Windows CRLF-tolerance for witness files, and negative rejection tests (promoted governance, tampered `spanLfSha256`, swapped/tampered chart witnesses, broken impossibility claims, colliding `formationsV3` IDs, forbidden numeric keys, CRLF/trailing-whitespace/broken README links). |

---

## Key Analytical Findings

### 1. `26` Unencoded B3 Formations & `29` `W1`-Attested Missing Formations
- **`26` Unencoded B3 Formations (`15` missing Wave-3 specs + `11` with Wave-3 `PS-A-*` specs):**
  - Dispositions: `3` `SAFE_GATED_ON_EXISTING_CONTRACT` (`combo_15`, `combo_44`, `combo_45`), `19` `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE`, and `4` `UNSUPPORTED_OR_DEPRECATE` (`combo_31` corrupted title vs `半天折翅`, `combo_42` unattested same-palace `Vũ+Tướng` vs impossible `W1` flanks, `combo_51` modern-only, `combo_52` corrupted `兩重天祿天馬`).
- **`29` `W1`-Attested Missing Formations (`21` natal + `8` `定雜局` temporal):**
  - Dispositions: `7` `SAFE_PURE_GEOMETRY_NOW` (`patterns-19`, `patterns-20`, `dinggui-04`, `dinggui-05`, `dinggui-18`, `dingfu-03`, `dingfu-05`, pure AST verified; `dingfu-03` unordered equals directed because `prevBranch(Thiên Mã)` is always Tứ Mộ where `locMap` never lands); `6` `SAFE_GATED_ON_EXISTING_CONTRACT`; `5` `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE`; `3` `ASTRONOMICALLY_UNREACHABLE` (`dinggui-27` `0/518,400`, `dingfu-04` `0/518,400`, `dingpin-07` literal 4-Sát `0/518,400`); `8` `TEMPORAL_GATED_ON_D7` (`dingza-01..08`).
  - Note on `dinggui-08` (`Lộc Mã Bội Ấn`): [leaves.js](../../../../backend/src/knowledge/semantics/formationsV3/leaves.js) `ZONES` omits `'adjacent'`, so expressing directional `±1` flanking requires the `relative_offset_branch` extension.

### 2. `10` Required `formationsV3` AST / Schema Extensions
Audited against [leaves.js](../../../../backend/src/knowledge/semantics/formationsV3/leaves.js), [definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js), [catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js), [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js), and [evaluate.js](../../../../backend/src/knowledge/semantics/formationsV3/evaluate.js):
1. `than_anchor` (`definitions.js:12` `FUNCTION_IDS` omits `"than"` even though `chartQuery.js:17` resolves `getPalaceByFunction(chart, "than")`)
2. `sole_major` (`majorCount === 1`)
3. `co_host_any_palace` (palace-agnostic co-residence without inflating `TREE_LIMITS.nodes=64`)
4. `birth_stem` (Heavenly Stem gating/grading)
5. `birth_time` (Day/Night & hour branch gating)
6. `gender` (male/female scope)
7. `relative_offset_branch` (signed directed `±1` offset)
8. `tu_hoa_on_star` (binds `star.association.sourceStarId` rather than palace co-presence alone)
9. `palace_co_residence` (equates Thân overlay with a function palace)
10. `temporal_limit` (gated on `D-7` Đại Hạn / Lưu Niên)

### 3. `9` `catalogV2.js` `CONFLICT` Adjudications (`V05, V07, V11, V12, V26, V34, V38, V48, V55`)
- **`combo_05` (`FD-V05A/B` Nhật Nguyệt Tịnh Minh):** The `Sửu + Sun Tý + Moon Hợi` disjunct is `0 / 518,400` mathematically impossible (`Sun=Tý` forces `Moon=Dần`, never `Hợi`); `W1` `PS-A-03` (`Sửu + Tỵ + Dậu`) yields `3,168 / 518,400`.
- **`combo_38` (`FD-V38A/B` Nhật Nguyệt Đồng Lâm):** `FD-V38A`'s identical `Sửu + Sun Tý + Moon Hợi` disjunct is `0 / 518,400` impossible; `FD-V38B` (`PS-A-29`) cleanly models opposite-palace illumination (`14,976 / 518,400`).
- **`combo_48` (`FD-V48A/B` Hình Tù Giáp Ấn):** Literal flanking around `Ấn` is `0 / 518,400` impossible under BOTH `Thiên Tướng` (`thien_tuong - liem_trinh = 18 - 2*tuVi` is always even) AND `Quốc Ấn` (`kinh_duong - quoc_an = +5` always); `W1` `PS-A-35` (`Thiên Hình + Liêm Trinh` in Mệnh/Thân) is `7,200 / 518,400`.
- **`combo_55` (`FD-V55A/B` Nhật Lệ Trung Thiên):** In `starStatus.json`, `starStatus['Thái Dương']['7'] === 'M'` is fixed regardless of chart, so `FD-V55B`'s brightness gate adds zero geometric selectivity beyond `FD-V55A` while triggering `BLOCKED_OPERAND:brightness`.
- **`combo_12` (`FD-V12A/B` Tham Vũ Đồng Hành):** `FD-V12B` contains an accidental conjunctive `branch_suu` bug beside `branch_suu_mui` restricting it to `Sửu`-only (`4,320 / 518,400` vs `7,200 / 518,400`).
- **`combo_07` (`V07`), `combo_11` (`V11`), `combo_26` (`V26`), `combo_34` (`V34`):** Genuine source/contract splits preserved for `D-2` / `SP-01` owner adjudication.

### 4. `91`-Rule External Crosswalk & `10` Combinatorial Impossibility Proofs
- **External `91` Rules:** `lib/ziwei/patterns.ts` (`42`), `patterns-dinggui.ts` (`27`), `patterns-dingfu.ts` (`6`), `patterns-dingpin.ts` (`8`), `patterns-dingza.ts` (`8`); upstream audit categories (`36` `PREDICATE_DISCREPANCY` + `28` `MISSING_FROM_B3_CLASSICAL` + `19` `MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL` + `4` `CLASSICAL_ALIGNED_CORE` + `4` `UNATTESTED_OR_BUGGY_CLASSICAL_CLAIM`) mapped to B3 dispositions (`41` disputed + `20` unsupported/deprecate + `7` gated + `10` pure geometry + `5` unreachable + `8` temporal).
- **`10` Exhaustive Proofs (`0 / 518,400` Sexagenary):** `PROOF-01-dinggui-27`, `PROOF-02-dingfu-04`, `PROOF-03-dingpin-07-literal` (Sexagenary parity proof: `0 / 518,400`, vs `900` pre-Hãm / `498` with benefic Hãm in unconstrained non-Sexagenary tuples), `PROOF-04-combo-42-w1-flanks`, `PROOF-05-combo-30-default`, `PROOF-06-combo-56-same`, `PROOF-07-combo-04-miao`, `PROOF-08-dingfu-03-rev`, `PROOF-09-V05-V38A-Suu`, `PROOF-10-V48-all-an`.

### 5. Layer 1 (`supSet.js` / `#719`) Compatibility & Quarantine Boundaries
- Preserves strict separation between Layer 1 single-supporting-star placement units ([supSet.js](../../../../backend/src/knowledge/semantics/domainContracts/supSet.js), [supportingPendingEval.js](../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js), PR `#719` Wave-12 census) and Layer 2 multi-star chart formations (`formationsV3`). Zero ID overlap with the `47` Wave-3 prepared supporting units or `46` Wave-12 cells, and zero mixing of `supBr.js` `star` vs `formationsV3` `starId` brightness keys.
- Zero quarantined external prose, derivative CC BY-NC-SA 4.0 datasets, unverified classics tables, or compressed annual chart dumps are imported, quoted, or referenced.

---

## Related Policy & Companion Research Packages

- **Policy & Governance:** [INTERPRETATION_EDITORIAL_POLICY.md](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md), [INTERPRETATION_DOMAIN_CONTRACT.md](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [RELEASE_GOVERNANCE_V2.md](../../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md).
- **Companion Anti-3 Research Packages (`v1`–`v2`):** [historical-editions-witness-v1](../historical-editions-witness-v1/README.md), [cross-school-comparative-v1](../cross-school-comparative-v1/README.md), [external-ziwei-deep-comparison-v2](../external-ziwei-deep-comparison-v2/README.md), [evidence-candidates-and-handoffs-v1](../evidence-candidates-and-handoffs-v1/README.md).

---

## Verification Commands

Run from repository root:

```sh
node scripts/research/validate-formation-predicates-v2.mjs
node --test scripts/research/validate-formation-predicates-v2.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
```
