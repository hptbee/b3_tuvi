# Phase 4 WS-D — Deep Star × Palace Interactions & Derived-Cell Reassessment

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `claimedReleasedDelta: 0` | `scoring: "NONE"` | `netting: false` | `winner: null` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`.

- **Schema:** `b3.phase4-derived-cell-reassessment/1`
- **Canonical `packageSha256`:** `e2fb1c6893bd6d7371808f9d8b7c86e8297077816f9b226f6d4ba60fa8013730`
- **Artifact:** [`phase4-derived-cell-reassessment.v1.json`](./phase4-derived-cell-reassessment.v1.json)
- **Deterministic Verifier:** [`verify.mjs`](./verify.mjs) (`--check` / `--write`)
- **Pure Layer-3 Engine Module:** [`deepStarPalaceInteractions.js`](../../../../backend/src/interpretation/deepStarPalaceInteractions.js) (`b3.interpretation.deep-star-palace-interactions/1`)
- **Executable Regression Suite:** [`phase4DeepStarPalaceInteractions.test.mjs`](../../../../backend/test/phase4DeepStarPalaceInteractions.test.mjs)

---

## 1. Live Baseline & Exact Disjoint Partition

Verified directly against [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`1,247` total candidates = `1,236` `released` + `11` `withheld`):

- **Major Stars (`168` canonical cells = `160` explicit + `8` derived `MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01`):**
  - `160` explicit cells (`210` units released)
  - `8` derived Major cells (`8` units released; classified strictly as `derived_rule` in [`derivedMajorBasis.js`](../../../../backend/src/interpretation/derivedMajorBasis.js))
- **Supporting Stars (`948` canonical cells = `124` explicit + `802` active derived + `22` mathematically unreachable):**
  - `124` explicit cells (`169` explicit units released across `33` baseline + `24` Tier-1 W26 + `30` Scope-004 + `5` EXP-1 + `32` EXP-2/3; `37` overlapping Level-C `:1` units remain in `v3-release.v1.json` and are strictly suppressed at runtime by `explicit_rule > derived_rule` precedence)
  - `802` active derived cells (`MDC-LEVELC/1#OD-SUP-DERIVED-01`)
  - `22` mathematically unreachable fixed-seat cells (`11` `thien_thuong` + `11` `thien_su`, per [`supporting-948-reachability-verification`](../supporting-948-reachability-verification/README.md))
- **P3 Formations:** `10` released `P3:formation:*` units (`218 + 1,008 + 10 = 1,236` total released units).

---

## 2. Derived-Cell Reassessment Summary (`8` Major + `802` Supporting = `810` Cells)

Every derived cell is partitioned cleanly into exactly one disposition (`0` overlaps, `0` omissions, `OD-SRC-TB-01` strictly enforced with **zero** new *Tân Biên* text, and **zero** automatic releases):

| Cohort | `(a)` `PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE` | `(b)` `RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE` | `(c)` `ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION` | Total |
| :--- | ---: | ---: | ---: | ---: |
| **Major Derived (`MDC-LEVELC-MAJOR/1`)** | `0` | `5` | `3` | **`8`** |
| **Supporting Active Derived (`MDC-LEVELC/1`)** | `2` | `684` | `116` | **`802`** |
| **Combined Total** | **`2`** | **`689`** | **`119`** | **`810`** |

### 2.1 Major Derived Cells (`8` Cells)

- **`(a)` `PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE` (`0` cells):** None.
- **`(b)` `RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE` (`5` `OD-CT13-06` cells):**
  - `that_sat:tai_bach`, `thien_luong:phuc_duc`, `that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`.
  - All 5 lack standalone own-entries in `derived-juan2.txt` and `NAJ W1` plates per [`chinh-tinh-final-13-evidence.v1.json`](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json); existing reciprocal co-host lines remain on their respective host stars (`OD-UX-01`: `governs` ≠ `occupies`, reciprocal ≠ own-entry).
- **`(c)` `ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION` (`3` `OD-CT13-03/05` cells):**
  - `thien_dong:quan_loc` (`J2:743` / `v2_f0019.jpg`, held on non-delegable `GATE-PLATE-NAJ-03` `HQ-01` + `CSI-D-055`),
  - `thien_phu:thien_di` (`J2:694` / `v2_f0015.jpg`, held on `GATE-PLATE-NAJ-03` + `OD-TEXT-J2-694-FUCHI`),
  - `thien_phu:phu_the` (`J2:584` / `W1-R09..R10`, held on `GATE-PLATE-NAJ-03` + `OPEN:XIANGSHENG-LEFT`).
  - All 3 retain `derived_rule` classification (`explicitRulePresent: false`) while receiving refined palace-specific structural linkage and unverified-witness qualifiers.

### 2.2 Active Derived Supporting Cells (`802` Cells)

- **`(a)` `PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE` (`2` cells):**
  - `huu_bat:menh` ([`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) `J2:430-431`, `MDC-SUPCTX-S4/1#PRE553-MENH`, `OD-COSTAR-PAIRING-01`, `OD-SUP-VERB-HAO-01`, and `MDC-D3/1#L-10` active),
  - `ta_phu:no_boc` ([`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) `J2:729` second malefic limb, `OD-COSTAR-PAIRING-01`, `OD-SUP-VERB-HAO-01`, `MDC-P2-HAO/1`, and `MDC-D3/1#L-10` active).
  - As documented in [`supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md`](../supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md), both cells were omitted from Wave EXP-2/3 registration solely due to remediable Pass-1 AST encoding defects (`star_present` host-only vs `會` / `SUP-ZONE`). Both remain `WITHHELD` / `derived_rule` (`claimedReleasedDelta: 0`) until cleanly re-authored and independently approved under `b3-release-policy/3` (`gemini-4-carbon-high`).
- **`(b)` `RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE` (`684` cells):**
  - `400` `NO_SOURCE` (exhausted across checked Ming/Qing corpora),
  - `171` `BARRED_TAN_BIEN_OD_SRC_TB_01` (excluded under `OD-SRC-TB-01`),
  - `34` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` (heading-only locators with no captured body text),
  - `6` Wave 18 `SOURCE_READY_CANDIDATE` (`T1_WORKING_TRANSCRIPTION`, barred under `OD-SRC-TB-01`),
  - `13` `BARRED_KV` (`12` `BARRED_KV_POINT2_OD_SUP_KV_01` + `1` `BARRED_KV_POINT4_OD_SUP_KV_01`),
  - `8` `QUARANTINED` (`4` wrong-star + `4` Xiaoer),
  - `43` `WANLI_1607_RESEARCH_ONLY_ISOLATED` (`25` Wave 20 + `18` Wave 21 `EXT_WANLI_XU_DAOZANG_ZWDSS_1607`, strictly isolated under `OD-WANLI-1607-SCHOOL-PROFILE` due to incompatible `6-M-H` / `chiYear+2` casting),
  - `9` `HAO_IMPOSSIBLE_CLAUSE_LOCKED_ZERO` (`dai_hao:{no_boc,phu_mau,quan_loc,tat_ach,tu_tuc}` + `tieu_hao:{no_boc,phu_mau,tat_ach,tu_tuc}`, `MATHEMATICALLY_UNREACHABLE_CLAUSE` `0 / 518,400`).
- **`(c)` `ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION` (`116` cells):**
  - `106` non-*Tân Biên* classical gated cells from [`od-dom-clusters-94-and-gated-184.v1.json`](../../../planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json) (`28` `TEMPORAL_D7_GATED` + `23` `RIGHTS_GATED` + `27` `HUMAN_PLATE_VERIFICATION_GATED` + `7` `CLUSTER_EXTENDED_BRIGHTNESS` + `2` `CLUSTER_HAO_INTERPRETATION` + `10` `CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS` + `9` `CLUSTER_COSTAR_PAIRING`),
  - `10` Wave 20/21 `EXT_ZWDSS_QUANSHU` cells (`1` general 12-gods `benh_phu:tat_ach` requiring palace-specificity ruling + `9` temporal/limit passages gated under `MDC-D7/1`).

---

## 3. Nine-Dimension Deep Interaction Engine (`deepStarPalaceInteractions.js`)

[`deepStarPalaceInteractions.js`](../../../../backend/src/interpretation/deepStarPalaceInteractions.js) models all 9 structural depth dimensions across both [`PRIORITIZED_PALACES`](../../../../backend/src/interpretation/deepStarPalaceInteractions.js) (`menh`, `quan_loc`, `tai_bach`, `phuc_duc`, `phu_the`, `thien_di`) and [`SECONDARY_PALACES`](../../../../backend/src/interpretation/deepStarPalaceInteractions.js) (`huynh_de`, `tu_tuc`, `tat_ach`, `no_boc`, `dien_trach`, `phu_mau`) without `node:fs`, `backend/private/**`, `semantics/**`, `domainContracts/**`, or `knowledge/tuHoa/**` imports:

1. Co-located star interplay (major-major, major-supporting, supporting-supporting pairs + impossible co-host invariant verification).
2. Opposite-palace tension & VCD structural mirror (`borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`).
3. Tam Phương Tứ Chính (`tam_hop` + `xung_chieu` + `host`) zone-scoped interplay and triad archetypes.
4. Flanking (`giáp`) patterns, `nhị hợp` partner linkage, and `6+1` canonical axis participation.
5. 4-zone catalysts vs breakers coexistence (`netting: false`, `scoring: 'NONE'`, `winner: null`, `bothSidesPreserved: true`).
6. Brightness grades and `Tuần`/`Triệt` marker interactions (`FORBIDDEN_BRIGHTNESS_5` non-J2 unresolved boundary & `menh` P2-BR exclusion).
7. Natal `L-10` Tứ Hóa intersections (preserving the 6 disputed stem slots `UNRESOLVED_DISPUTED_STEM`), natal static `Song Lộc`, and `phụ tinh` modifiers.
8. Epistemic rule-basis classification (`derived_rule` vs `explicit_rule` / `classical_rule` / `structural_only`) aligned with [`derivedMajorBasis.js`](../../../../backend/src/interpretation/derivedMajorBasis.js) and [`supportingLevelCCohorts.js`](../../../../backend/src/knowledge/v3Release/supportingLevelCCohorts.js).
9. Links between canonical 60 Tinh Hệ star-system geometry (`0/60` unvarianted lock on `phu_mau`/`no_boc`/`huynh_de`) and evaluated formations (`evaluateNormalizedFormulas` + optional external lifecycles, `prose: null`, `publication: 'WITHHELD'`).

---

## 4. Anti 1 Handoff (5-Point Contract)

1. **Source & Target:** Phase 4 WS-D (`Deep Star × Palace Interactions & Derived-Cell Reassessment`) → Anti 1 (`Release Commander`), worktree `p4-ws-d`.
2. **Scope & Stage:** Pure Layer-3 engine [`deepStarPalaceInteractions.js`](../../../../backend/src/interpretation/deepStarPalaceInteractions.js), reassessment package `docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/`, and unit/invariant test suite [`phase4DeepStarPalaceInteractions.test.mjs`](../../../../backend/test/phase4DeepStarPalaceInteractions.test.mjs) (plus minimal registration in `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md` required by `wave25TestCompleteness.test.mjs` / `fixtureClasses.test.mjs`). `claimedReleasedDelta: 0`, zero changes to `v3-release.v1.json`, `server.js`, `app.js`, `deploy/*`, `.dockerignore`, or `.github/*`.
3. **Evidence & Verification:** `node docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/verify.mjs --check`, `node --test backend/test/phase4DeepStarPalaceInteractions.test.mjs`, static isolation tests (`backendHardening`, `domainContractsTrust`, `domainContractsD245`, `tuHoaProfile`, `trust-roots`, `contextualResolver`, `starReleaseRuntime`), `wave25TestCompleteness`, `fixtureClasses`, and `npm run docs:links`. Unrun external checks: independent `b3-release-policy/3` `gemini-4-carbon-high` editorial review for `huu_bat:menh` / `ta_phu:no_boc` re-authoring, human woodblock verification (`GATE-PLATE-NAJ-03`), copyright clearance (`GATE-RIGHTS-WIKISOURCE-02`), and deferred Docker/M0/M1 suites.
4. **Remaining Blockers:** Non-delegable `GATE-PLATE-NAJ-03`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-HIST-AUTH-04`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `MDC-D7/1`, and `OD-WANLI-1607-SCHOOL-PROFILE`.
5. **Next Implementation Task:** If desired in a follow-up authoring batch, cleanly author `huu_bat:menh:2,3` (`J2:430-431`) and `ta_phu:no_boc:2` (`J2:729`) starting at `:2` with fixed zone/Hội ASTs and submit them to `gemini-4-carbon-high` editorial review (`b3-release-policy/3`).

## Verification

```bash
node docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/verify.mjs --check
node --test backend/test/phase4DeepStarPalaceInteractions.test.mjs
```
