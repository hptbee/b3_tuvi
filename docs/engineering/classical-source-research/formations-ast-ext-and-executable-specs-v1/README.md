# Inert Formation AST v3-ext Prototype, 55-Candidate Executable Specs & Negative Witnesses

> **Research & Governance Lock (`WITHHELD` / `UNRESOLVED` / `INERT`):**
> `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `editorialRelease: "WITHHELD"` | `promotedToCatalog: false` | `expertVerified: false` | `sourceFidelity: "NOT_REVIEWED"` | `traditionalValidation: "NONE"` | `temporalActivation: "INERT_RESEARCH_SPEC_ONLY"` | `schoolProfileIsolation: "ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI"` | `interpretationAllowed: false`.
>
> This packet extends [classical-formations-predicates-v2 README](../classical-formations-predicates-v2/README.md) with an inert `b3.formations-ast/3-ext` reference specification, complete `55`-candidate (`26` P1A + `29` P1B) executable probes, `9` clean `catalogV2.js` conflict replacements (`18` definitions), `8` fail-closed temporal ASTs, `44` minimal-perturbation `(posChart, negChart)` real-chart witness pairs, `14` boundary negative fixtures, and `85` Sexagenary `518,400`-state histograms. All quarantined commentary trees, commercial web transcriptions, modern hybrid facsimiles, and pre-generated chart archives are excluded. No `backend/**` runtime code or `catalogV1.js`/`catalogV2.js` registration is modified.

## Packet Files

| Artifact | Purpose | Link |
| --- | --- | --- |
| Executable Specifications | Schema `b3.formations-ast/3-ext` (`EXT-01..10`), `55`-candidate accounting, `7` pure geometry, `9` safe-gated, `7` extension exercises, `24` dual-profile disputed specs, `9` conflict replacements, `8` fail-closed temporal specs, `7` deprecations/impossibilities | [ast-v3-ext-executable-specs.json](ast-v3-ext-executable-specs.json) |
| Witnesses & Histograms | `86` chart witnesses (`CW-01..CW-86`, including `Mậu 1988` `Hữu Bật = Hóa Khoa` witnesses `CW-85`/`CW-86`), `14` negative boundary fixtures (`EXT-01..10` + `#728` gap), `44` minimal-perturbation `(posChart, negChart)` pairs + `28` synthetic definitions, `85` exact `calculateTuVi`-verified Sexagenary `518,400`-state histograms | [boundary-negative-witnesses-and-histograms.json](boundary-negative-witnesses-and-histograms.json) |
| Reference Evaluator & Validator | Exports inert `b3.formations-ast/3-ext` evaluator + offline live validation against committed engine, `formationsV3`, and `#728` linkage | [validate-formations-ast-ext-specs.mjs](../../../../scripts/research/validate-formations-ast-ext-specs.mjs) |
| Test Suite | Positive clean-checkout verification + negative regression tests covering governance locks, D-7 fail-closed gates, witness tampering, ID collisions, `24` evaluative tokens, `11` quarantine patterns, and link/LF hygiene | [validate-formations-ast-ext-specs.test.mjs](../../../../scripts/research/validate-formations-ast-ext-specs.test.mjs) |

## Inert AST `b3.formations-ast/3-ext` Extensions (`EXT-01..10`)

| Extension | Operator / Domain Change | Committed Runtime Status (`base-main`) | Fail-Closed Guard |
| --- | --- | --- | --- |
| `EXT-01` | `than_anchor` (`'than'` in `TARGET_IDS_EXT`) | [chartQuery.js](../../../../backend/src/engine/chartQuery.js) resolves `'than'`, while [definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js) line 12 `FUNCTION_IDS` omits `'than'` | Unmodified `formationsV3` rejects with `DEFINITION_INVALID`; requires unique `isThan === true` |
| `EXT-02` | `sole_major` | Missing (`formationsV3` only expresses `no_major`) | Returns `UNRESOLVED` (`MAIN_STAR_INVENTORY_INCOMPLETE`) unless all 14 main stars are `known` |
| `EXT-03` | `co_host_any_palace` | Missing (12-palace OR risks inflating `TREE_LIMITS.nodes=64`) | Kleene `or` across candidate palaces; returns `UNRESOLVED` if placement unknown |
| `EXT-04` | `birth_stem` | Missing in `LEAF_OPS` | Returns `UNRESOLVED` (`BIRTH_STEM_MISSING` / `LUNAR_YEAR_BOUNDARY_UNCERTAIN` / `BIRTH_STEM_FACT_CONFLICT`) |
| `EXT-05` | `birth_time` | Missing in `LEAF_OPS` | Returns `UNRESOLVED` (`HOUR_UNKNOWN`); `DN_AGREE_STRICT` leaves twilight hours `UNRESOLVED` (`DN_BOUNDARY_OPEN`) |
| `EXT-06` | `gender` | Missing in `LEAF_OPS` | Returns `UNRESOLVED` (`GENDER_INPUT_MISSING`) unless `gender` is `1` or `-1` |
| `EXT-07` | `relative_offset_branch` | Missing (`flank_split` is unordered; `ZONES` lacks directed `adjacent`) | Directed `wrapIndex(palace.branchId + offset)` (`-11..11`) |
| `EXT-08` | `tu_hoa_on_star` | Missing (`tu_hoa` ignores carrier star identity) | Strictly gated on `d3TuHoaActive === true` + unanimous agreement across all 5 D-3 profiles + optional `d1BrightnessActive` |
| `EXT-09` | `palace_co_residence` | Missing (cannot compare `'than'` against function palace branch) | Requires both `palaceA` and `palaceB` resolved uniquely |
| `EXT-10` | `temporal_limit` | Blocked/deferred on `D-7` | Strictly fails closed `UNRESOLVED` (`BLOCKED_OPERAND:temporal_limit`) unless boolean `d7TemporalAdopted === true` and matching `temporalContext` exist |

### PR `#728` Integration Gap (`anchors: ['than']`)

- In [definitions.js](../../../../backend/src/knowledge/semantics/formationsV3/definitions.js), line 12 `FUNCTION_IDS` contains only the 12 `FUNCTION_ID_BY_CHART_LABEL` values and excludes `'than'`.
- In [releasedSynthesisSections.js](../../../../backend/src/interpretation/releasedSynthesisSections.js), `buildFormationLinkage` iterates `chart.palaces` keyed by `p.functionId` (`palaceLinks`) and filters `f.anchors.includes(p.functionId)`. Any formation anchored strictly to `['than']` emits `0` `palaceLinks` entries unless `'than'` resolves to the palace carrying `isThan === true`. Default runtime evaluation remains `REGISTERED_V1_DEFINITIONS_NATAL` with `proseEligibility: "WITHHELD"` and `interpretationAllowed: false`.

## Complete 55-Candidate Accounting (`26` P1A + `29` P1B)

| Disposition Bucket | Total | P1A | P1B | Executable Coverage in This Packet |
| --- | --- | --- | --- | --- |
| `SAFE_PURE_GEOMETRY_NOW` | 7 | 0 | 7 | Validated and evaluated on both unmodified [formationsV3/evaluate.js](../../../../backend/src/knowledge/semantics/formationsV3/evaluate.js) and inert `v3-ext` |
| `SAFE_GATED_ON_EXISTING_CONTRACT` | 9 | 3 | 6 | Verified across inactive/forged default gates (`UNRESOLVED`), active test-flag gates (`APPLIES`/`DOES_NOT_APPLY`), and Kleene short-circuits |
| `DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE` | 24 | 19 | 5 | Dual-profile ASTs (`W1_QUANSHU`, `T1_TAN_BIEN`, `TRUNG_CHAU`, `MODERN_HEURISTIC_DO_NOT_ADOPT`) + live V3 probes |
| `TEMPORAL_GATED_ON_D7` | 8 | 0 | 8 | Fail-closed `temporal_limit` verification (`dingza-01..08`); rejected by V1 and `UNRESOLVED` under default/forged flags |
| `UNSUPPORTED_OR_DEPRECATE` | 4 | 4 | 0 | Documented deprecation proofs (`combo_31`, `combo_42`, `combo_51`, `combo_52`) |
| `ASTRONOMICALLY_UNREACHABLE` | 3 | 0 | 3 | Sexagenary `0 / 518,400` proofs (`dinggui-27`, `dingfu-04`, `dingpin-07`) |
| **Total** | **55** | **26** | **29** | `55/55` parity vs [formation-predicate-specs.json](../classical-formations-predicates-v2/formation-predicate-specs.json) and zero ID collisions against [catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js) and [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) |

## Conflict Replacements, Minimal Perturbations & Histograms

- **`catalogV2.js` Conflict Replacements (`9` groups / `18` clean definitions):** `combo_05`, `combo_07`, `combo_11`, `combo_12`, `combo_26`, `combo_34`, `combo_38`, `combo_48`, and `combo_55` all validate cleanly under [formationsV3/catalogV1.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js) `TRUSTED_FORMATION_CONVENTIONS`, preserving `conflictHold.decided: false` and `UNRESOLVED` status.
- **Minimal-Perturbation Negative Witnesses (`44` pairs):** `28` `CONDITION_REMOVAL_DNA` + `16` `PHA_CACH_BREAKER_EXCL` real solar-input pairs across `28` `SYNTH-*` definitions; every pair is re-cast live through `b3Calendar.js` + `tuviRules.mjs` + `normalizeChart.js` (checking `canYear`, `chiYear`, `menhBranch`, `thanBranch`, and `cucInfo`) and transitions strictly from `APPLIES` (complete source) to `DOES_NOT_APPLY` or `EXCLUDED`.
- **Sexagenary Histograms (`85` entries):** Recomputed exhaustively against live `tuviRules.mjs` (`calculateTuVi`) across all `518,400` states (`60` year stems/branches x `12` lunar months x `30` lunar days x `12` hour branches x `2` genders), verifying `matchCount`, all `12` Mệnh branches, and all `5` Cục counts (`C16_ws3_loc_ton_sub = 35,232` and `C37_ws3_with_khoa_tptc = 51,816` including `Mậu = Hữu Bật` and `Nhâm = Tả Phù` `Hóa Khoa` placements, verified with live `Mậu 1988` witnesses `CW-85` and `CW-86`).

## Verification Commands

```bash
node scripts/research/validate-formations-ast-ext-specs.mjs
node --test scripts/research/validate-formations-ast-ext-specs.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
node scripts/check-doc-links.mjs
```
