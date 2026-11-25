# Wave 16 Workstream B — Highest-Value Supporting-Star Blockers & Anti 1 Handoff

> **Governance Lock (`INERT` / `WITHHELD` — `3455a3672e571b9e18ffac226bb292e1a1b15724`):**
> - Machine-verified backing artifact: [`supporting-priority-blockers-handoff.v1.json`](supporting-priority-blockers-handoff.v1.json) (`packageSha256 = fd59075b90587b8faf28fff989542e3eac81f92b0fe364b020e1a700ce9a291c`).
> - Live `v3-release.v1.json` (`ffb83a08...`) unchanged: `33` released supporting cells (`34` released units), `208` unreleased cells, **`241 / 948`** total pipeline cells, `claimedReleasedDelta: 0`.

---

## 1. PR `#928` Closure Audit & Wave 15 → Wave 16 Blocker Reduction

- **Verified Closed on `main` via PR `#928` (`fa540f9b`):**
  - All `4` pure-J2 pre-editorial defects from PR `#917`/`#929` are genuinely remediated in [`tier1-pure-j2-editorial-remediated.v2.json`](../supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json) (`17d279b9...`), including `P2:loc_ton:tat_ach:1` `conditionsAndExceptions.exceptions[1].disclosureVi` updated from `"mân"` to `"mai"` (`0` residual `"mân"`, `0` `"lục ngôn"`, `24/24` `validPublicEditorial`).
  - All **`33` atomic pure-J2 candidates** (`20` single-regime + `13` split-regime across `24` cells) in [`tier1-split-regime-candidates.v1.json`](../supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json) (`c1320406...`) pass `0` orphaned `requiredDecisions` (`5` eliminated), `2` `EXCLUDED` dark holes closed, and `85/85` simulated `scope-003` & Kleene parity.
  - **Exact candidates with reduced blockers (`Wave 15 → Wave 16`):** **`6` distinct pure-J2 cells** closed defects/splits on `main` (`2` prose-only: `da_la:menh`, `loc_ton:tat_ach`; `2` prose+split: `da_la:tai_bach`, `van_khuc:no_boc`; `2` split-only: `da_la:phuc_duc`, `kinh_duong:thien_di`), advancing evidence-readiness **`S0 53/241 → S1 57/241`** (`+4` net evidence-ready cells; `0` released).
- **2 Concrete Coordination Caveats Surfaced for Anti 1:**
  1. **`W16-GAP-01` (`#927` vs `#928` digests):** PR `#927` (`6eef58cf`) predates PR `#928` (`fa540f9b`); post-`OD-SUP-TIER1-01` registration MUST submit PR `#928`'s `33` atomic digests (`17d279b9...` / `c1320406...`), not Wave 12/14 bundled digests.
  2. **`W16-GAP-02` (`P2:thien_hu:phu_mau:1` staged wording):** Still unpatched in Wave 12 (`43791028...`); PR `#928` stages `"dễ phá tán bán điền trang."` (`aa62d35d...`) while PR `#929` stages `"dễ hao tán hoặc phải bán điền trang."` (`bcd2391c...`) — pick ONE canonical wording before hashing.
- **Zero-Owner-Action Prep Bindings Verified Ready Now (`22` distinct units):** `1` Batch K1 `"bán"` patch + `10` Batch Q1 units (`5` palaces: `tat_ach`, `thien_di`, `no_boc`, `quan_loc`, `dien_trach` with verified empirical `entryHeadMajorStarId` witnesses; `Q1a` = `tat_ach`/`no_boc`/`quan_loc`, `Q1b` = `huynh_de`/`thien_di`/`dien_trach`) + `11` unapplied `CAT3C`/`CAT3D` Wave 12 overlays (`66/66` pass precheck once applied).

---

## 2. Five Priority Cohorts — Single Next Unmet Gate & Zero-Overlap Accounting (`241` Cells)

| Priority Cohort | Cells (Units) | Transition / ROI | Single Next Unmet Gate | Exact Anti 1 Action |
| :--- | ---: | :--- | :--- | :--- |
| **P1: Corrected Pure-J2 Tier-1** | `24` (`33` atomic) | `33 -> 57` (ROI `24.0`) | **`OD-SUP-TIER1-01`** Owner GitHub comment (`scope-003`, 6-key canonical) | 2-PR adoption + base-move → wire `V3_DECISION_FOR_BLOCKER` → register `33` PR `#928` atomic units `WITHHELD` → `gemini-4-carbon-high` review |
| **P2: Wikisource Batch K1** | `4` (`4`) | `57 -> 61` (ROI `2.67`, `+26` WS) | **`GATE-RIGHTS-WIKISOURCE-02`** (post-`OD-SUP-TIER1-01`; `namedStars()` done in `#920`) | Add `J1`/`WS-CONTRIB` cohort verifier in `v3Inputs.js` + apply single canonical `"bán"` wording (`W16-GAP-02`) on `P2:thien_hu:phu_mau:1` |
| **P3: NAJ Plate-Gated** | `37` (`38`): `2` HW-02/06 (`3u`) + `35` P4 W1 | `61 -> 63` (+`35` W1) | **`GATE-PLATE-NAJ-03`** human paleographer inspection (`22` unique loci, `0/22` `expertVerified`) + non-J2/W1 brightness scope | Hold all `37` cells until signed paleographer receipt (`naj-paleographer-signoff-receipt.v1`) + Owner addendum for `source-identity.json:30` |
| **P4: `Batch Q1` (`12`) + `CAT3C/3D` (`64`/`66u`)** | `76` (`78`) | `63 -> 139` (ROI `13.2` / `8.0` / `6.5`) | **`OD-SUP-VERB-HAO-01 + OD-SUPBR-EXT-01`** (`+33`), **`OD-Q1-COSTAR-01`** (`+12`), **`OD-P3-COSTARS`** (`+13`), **`MDC-SUPCTX-S4/1`** (`4`) | Apply `11` overlays + `10` Q1 witness refreshes NOW (`0` Owner action); exclude impossible `Q1-C2-ALL-6` (`dist(kinh,da)=2`), propose `Q1-C2-SPLIT-Q1A` or disjunctive `Q1-C2-KONGJIE-PLUS-ANY-SISHA` |
| **P5: Hao (`20`+`1`), La Võng (`2`), Ed-Var (`10`)** | `33` (`33`) | P4 classical (ROI `5.5` Hao) | **`GATE-P2-HAO-IDENTITY-05`** (`9` clean Bác Sĩ vs `11` impossible clauses + `thien_su:tat_ach`), **`GATE-BRANCH-LOCUS-LAVONG-06`** (`2` R2A), **`GATE-EDITION-VARIANT-04`** (`6` R1C reversals + `4` noted) | Stage Owner memos reusing `W14-WSC-FIND-01` & `W14-WSC-FIND-02`, preserving dual-school disagreement on R1C and applying `POLISH-GEOM-01`/`POLISH-PROV-02` |

- **Zero-Overlap Proof (`33 + 165 + 43 = 241`):** Raw sum `P1..P5` = `174`; exact single pairwise overlap `P3 ∩ P5 = 9` cells (`5` Hao + `1` `thien_su:tat_ach` + `2` La Võng + `1` `thien_hy:phu_the`); distinct union = `165`; disjoint residual unreleased = `43` (`11` `P5` Đẩu Quân + `32` remaining `P4`); `33 + 165 + 43 = 241 / 948` (`0` duplicates).
