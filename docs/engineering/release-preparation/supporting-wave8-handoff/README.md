# Anti 2 → Anti 1 Wave 8 Supporting-Star Release-Readiness Handoff (`INERT`)

> **Governance Posture:** Strictly **`INERT`** (`publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`).
> **Separation of Duties:** Anti 2 authored and verified this digest-bound handoff package ([anti1-wave8-supporting-handoff.v1.json](./anti1-wave8-supporting-handoff.v1.json)) via [build-handoff.mjs](./build-handoff.mjs). Anti 2 performed **zero** registration, **zero** editorial approval, and **zero** changes to Anti 1-owned canonical files (`v3-release.v1.json`, `v3Content.js`, `v3Inputs.js`, `v3Runtime.js`, `adoptionPins*.json`, `ai-release-ledger.json`, `wave7-release-queue*`).

---

## 1. Deduplicated Prepared Pool (`130` Units / `125` Distinct Cells / `461` Witnesses)

| Layer | Batches / Source Package | Units | Distinct Cells | Witness Controls | Overlap / Duplicate Status |
| --- | --- | ---: | ---: | ---: | --- |
| **Wave 5 Prepared Cohorts** | Batches `A–N` (`14` manifests) | `105` | `100` | `389` | `0` overlaps with Batch O Q1b or Batches P1–P4; `4` internal Wave 5 conflict cells documented below |
| **Batch O Q1b Specs** | [batch-o-remaining-12-source-ready.v1.json](../supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json) (`thien_hinh:menh`, `thien_dieu:menh`) | `2` | `2` | `6` | `0` conflicts, `0` `v3-release` token collisions |
| **Wave 8 30-Star Batches** | [supporting-thirty-campaign](../supporting-thirty-campaign/README.md) (`P1` `6` + `P2` `2` + `P3` `4` + `P4` `11`) | `23` | `23` | `66` | `0` errors, `0` conflicts (`preflightValid: true`), `0` `v3-release` collisions |
| **Quarantined Retracted** | `co_than:{dien_trach,phu_mau,phu_the,tu_tuc}`, `hong_loan:no_boc` | `0` | `5` (excluded) | — | **`0`** overlap across all `130` units (`disjointPartitionOk: true`) |
| **Total Prepared Handoff** | **`18` Batch Manifests + Batch O Q1b** | **`130`** | **`125`** | **`461`** | **`duplicateUnitIds: 0`**, **`v3TokenCollisions: 0`** |

---

## 2. Dependency Tiers & Conflict-Free Post-Adoption Subsets

- **Tier 1 — Clean Post-Adoption (`49` units across `46` conflict-free cells + `3` mutually-exclusive `loc_ton:dien_trach` successors):**
  - Combined live preflight over the **`46` conflict-free clean J2/J1 units** passes with `preflightValid: true`, `validationErrorCount: 0`, `conflictCount: 0`, and `promotionAuthorized: false`.
  - Adding `1` explicitly selected unit from `LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES` (`P2:loc_ton:dien_trach:2`, `:3`, or `:4`) alongside superseding `v3` HELD `P2:loc_ton:dien_trach:1` yields `+1` additional net-new cell (`47` clean cells).
- **Tier 1 Locator / Primary-Plate Gated (`3` units across `2` cells):** `P2:thien_ma:phu_the:1` (`J3`), `P2:thien_ma:phu_the:2` (`NAJ_W1`), `P2:van_khuc:phuc_duc:1` (`NAJ_W1`). Combined Tier 1 conflict-free preflight (`46 + 3 = 49` units across `48` cells) passes with `preflightValid: true`, `conflictCount: 0`, `promotionAuthorized: false`.
- **Tier 2 — Extended-Blocker-Gated (`67` units):** Wave 5 Batches `F–J`, `L`, `M` (`P2:dia_kiep:menh:1`), `N`, Batch O Q1b (`2` units), plus Wave 8 Batches `P1–P3` (`12` units). Grouped by exact transitive contract + extended-blocker signature (`OD-SUP-QUANTITY-01`, `OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUPBR-EXT-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `OD-SUP-THAN-01#Q1b`). See [WAVE8-SUPPORTING-BLOCKERS](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md).
- **Tier 3 — Layer-3 `MDC-D7/1` Temporal Boundary-Gated (`11` units):** Wave 8 Batch P4 (`dau_quan` across all `11` non-`menh` palaces, `J2:575..846`), uniformly gated by `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL` (never lifted by `D7-LN1` alone).

### Known Wave 5 Conflict Resolution Notes (Pre-Existing `4` Cells)

1. `loc_ton:dien_trach`: Choose at most one of `P2:loc_ton:dien_trach:2`, `:3`, or `:4` and explicitly supersede HELD `P2:loc_ton:dien_trach:1`.
2. `ta_phu:tai_bach` (`:1` vs `:2`) and `huu_bat:tai_bach` (`:1` vs `:2`): Remain Tier 2 extended-blocker gated and share `J2:655` (`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`).
3. `dia_kiep:menh` (`P2:dia_kiep:menh:1`): Overlaps already-`RELEASED` `P2:dia_kiep:menh:2` (`+0` net-new cell).

---

## 3. Reproducible Source & Rights Posture (`b3-release-policy/3`)

- Linked `SA-13` ledger: [source-rights-decision-queue.v1.json](../supporting-wave6-expansion/sa13-source-rights-audit/source-rights-decision-queue.v1.json).
- Zero Tân Biên (`OD-SRC-TB-01`) or `Class D` modern copyrighted sources appear in any of the `130` prepared units (`derived-juan2.txt`: `117`, `derived-juan3.txt`: `5`, `qing-ku-xu.txt`: `4`, `w1_juan4_restorations_wave13.txt`: `2`, `qing-hinh.txt`: `1`, `qing-dieu.txt`: `1`).
- Every unit preserves `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"` until cleared by editorial/legal governance; AI release review uses Anti 1's pipeline ([wave7-release-queue](../supporting-wave7-release-queue/README.md), [preflight-supporting-batches.mjs](../../../../scripts/release/preflight-supporting-batches.mjs), [plan-wave7-supporting-activation.mjs](../../../../scripts/release/plan-wave7-supporting-activation.mjs)).

---

## 4. Verification Commands

```bash
node docs/engineering/release-preparation/supporting-wave8-handoff/build-handoff.mjs --check
node --test backend/test/supportingWave8Handoff.test.mjs
```

- Builder & Verifier: [build-handoff.mjs](./build-handoff.mjs)
- Test Suite: [supportingWave8Handoff.test.mjs](../../../../backend/test/supportingWave8Handoff.test.mjs)
