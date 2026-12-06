# Shared Natal Predicates Helper & Remaining 11 WITHHELD Wiring Readiness

> **Posture:** Read-only semantic helper and audit package (`0` edits to `backend/src/knowledge/semantics/domainContracts/`, `scripts/trust/trust-roots.json`, `v3-release.v1.json`, or `backend/test/`).

## 1. Shared Natal Predicates Helper (`natalFactsCondition.js`)

[`natalFactsCondition.js`](../../../../backend/src/knowledge/semantics/natalFactsCondition.js) (`natal-facts-condition/v1`) provides bounded, descriptor-safe (`snapshotData`), opaque-token-guarded (`WeakSet`), calendar-certainty-gated (`CALENDAR_UNCERTAIN` / `CALENDAR_MISMATCH`), fail-closed three-valued (`MATCH` / `TRUE`, `NO_MATCH` / `FALSE`, `UNRESOLVED`) evaluation for natal chart facts, delegates boolean Kleene tree evaluation to [`condition.js`](../../../../backend/src/knowledge/semantics/condition.js) (`evaluateSemanticCondition`), and exports `makeNatalResolvers(chart)` without mutating frozen contracts.

### Exact Chart Field Mapping (`normalizeChart` / `castLocalChart` / `normalizedChartCastOf`)

| Predicate Operator | Leaf Grammar | Canonical Chart Field Mapping | Fail-Closed `UNRESOLVED` Conditions |
| :--- | :--- | :--- | :--- |
| `natal_year_can` | `{ op: 'natal_year_can', stems: THIEN_CAN[] }` | `chart.lunar.canIndex` (`0..9` -> `THIEN_CAN[canIndex]`), cross-checked with `chart.lunar.canName` | Calendar uncertainty (`CALENDAR_UNCERTAIN`), missing/out-of-range `canIndex` (`NATAL_YEAR_CAN_MISSING`), or `canName` mismatch (`NATAL_YEAR_CAN_INCONSISTENT`) |
| `natal_year_chi` | `{ op: 'natal_year_chi', branchIds \| branches }` (strings follow `claimConditionAdapter.js`: exact `DIA_CHI` or `Tý`/`Tỵ`; no ints, `'Ty'`, or canonical duplicates) | `chart.lunar.chiIndex` (`1..12` -> `DIA_CHI[chiIndex]`), cross-checked with `normalizeChi(chart.lunar.chiName)` | Calendar uncertainty, missing/out-of-range `chiIndex` (`NATAL_YEAR_CHI_MISSING`), or `chiName` mismatch (`NATAL_YEAR_CHI_INCONSISTENT`) |
| `natal_month` | `{ op: 'natal_month', months: (1..12)[], source?: 'lunar' \| 'an_sao' }` | Default `'lunar'` reads `chart.lunar.lunarMonth` (`1..12`); `'an_sao'` reads `chart.anSaoMonth` cross-checked against `resolveAnSaoMonth(lunarMonth, lunarDay, isLeapMonth)` | Calendar uncertainty, missing month (`NATAL_MONTH_MISSING`), or `anSaoMonth` vs `resolveAnSaoMonth` mismatch (`NATAL_MONTH_INCONSISTENT`) |
| `natal_hour_chi` | `{ op: 'natal_hour_chi', branchIds \| branches }` (same `claimConditionAdapter.js` string alignment) | `hourBranchIndex(chart.input.hour)` (`0..23` -> `1..12`), cross-checked with `chart.hourBranch` if present | Calendar uncertainty, missing/invalid `input.hour` (`NATAL_HOUR_CHI_MISSING`), or `hourBranch` mismatch (`NATAL_HOUR_CHI_INCONSISTENT`) |
| `natal_gender` | `{ op: 'natal_gender', gender: 'male' \| 'female' }` | Requires `chart.input.gender` (`1` -> `'male'`, `-1` -> `'female'`); if `chart.amDuong` is present, verifies both gender and `lunar.canIndex` Yin/Yang stem parity | Calendar uncertainty, missing/invalid `input.gender` (`NATAL_GENDER_MISSING`), or `amDuong` gender/stem mismatch (`NATAL_GENDER_INCONSISTENT`) |
| `cuc_element` | `{ op: 'cuc_element', elements: ('WATER'\|'WOOD'\|'METAL'\|'EARTH'\|'FIRE')[] }` | Requires `chart.cuc.number` (`2->WATER`, `3->WOOD`, `4->METAL`, `5->EARTH`, `6->FIRE`), cross-checked with `chart.cuc.name` (`CUC_SO_MAP`) and `tuviRules` `canIndex` + Mệnh `branchId` | Calendar uncertainty, missing `cuc.number` (`CUC_ELEMENT_MISSING`), or `cuc.name` / `canIndex`+Mệnh mismatch (`CUC_ELEMENT_INCONSISTENT`) |
| `than_cu_palace` | `{ op: 'than_cu_palace', palaces: functionPalaceId[] }` | Validates uniqueness across all 12 `chart.palaces` (`branchId` & `functionId`), finds unique `isThan === true`, cross-checked strictly against `chart.thanPalaceId` and `hit.id` | Calendar uncertainty, missing `isThan` / `thanPalaceId` (`THAN_CU_PALACE_MISSING`), or duplicate palaces / `thanPalaceId` / `hit.id` mismatch (`THAN_CU_PALACE_INCONSISTENT`) |

---

## 2. Remaining `11` WITHHELD V3 Candidates Audit (`73987577`)

Computed deterministically by [`evaluate-withheld-11-readiness.mjs`](./evaluate-withheld-11-readiness.mjs) against [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`270/281` `RELEASED`, `11` `WITHHELD`):

- **`5` `P2M3:pha_quan:menh:*` (`04a`, `05`, `07`, `12`, `14`) — `AI_REJECTED` (`OD-PP-1`):**
  - Primary blocker: `editorial` / `authoring` (post-publication rejections `-pp1.json` citing omitted `J2:367` Văn Khúc, `J2:378`/`J2:382` male/female disclosures, and `J2:379` `身宮`).
  - `04a`, `05`, `07` also depend on **`natal_fact_contract`** (`than_cu_palace` for `J2:379` / `P2M3:pha_quan:menh:22`), which `natalFactsCondition.js` now supplies for future private/semantic authoring.
- **`1` `M3:menh:that_sat:19` — `AI_REJECTED` (`OD-PP-1`):**
  - Primary blocker: `editorial` + `domain_key` (`MDC-D8A/1#D8A-SOLO`). Has staged PR `#931` successor (`that-sat-19-revisions-32-candidate.v1.json`) and isolated loader [`wave2ThatSat19IsolatedSuccessor.js`](../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js) awaiting Owner promotion + Round-2 `gemini-4-carbon-high` editorial review.
- **`4` `quan_loc` Batch-1 (`P2:that_sat:quan_loc:1`, `P2:liem_trinh:quan_loc:1`, `P2:thai_am:quan_loc:1`, `P2:tu_vi:quan_loc:1`) — `AI_NO_DECISION`:**
  - Primary blocker: `domain_key` (`MDC-D1-D6/1#D1` & `MDC-P2BR/1#P2-BR` are already active; remaining open blockers are `D3-HUA-AGREE` alongside active `L-10` on `that_sat:1`, reciprocal pair relation ruling on `liem_trinh:1`, `OD-P2-HAO-01` `耗` on `tu_vi:1`, attached `disputed_qa` `CSI-D-052` on `thai_am:1` and `CSI-D-053` on `tu_vi:1`, plus `CO-1`/`EX-1`), alongside `r2` same-ID successor `authoring` and fresh `editorial` review (all 4 cells already served via sibling `:2` units).
- **`1` `P2:loc_ton:dien_trach:1` — `AI_NO_DECISION` (`HOLD_DO_NOT_SUBMIT`):**
  - Primary blocker: `authoring` / `disputed_qa` (omitted adverse `J2:783` tail under `exclusion: null`; superseded by released `P2:loc_ton:dien_trach:2`).
- **`W25-D-01..04` Status:** `W25-D-01` (`P2:loc_ton:thien_di:1`) and `W25-D-02` (`P2:da_la:quan_loc:1`) are **remediated & released** (`V3-QA-102` / `V3-QA-103` in `REVISIONS-34.json`); `W25-D-03` (`P2:tham_lang:phuc_duc:2`) and `W25-D-04` (`P2:thien_luong:no_boc:2`) are **remediated & released** (`V3-QA-179` / `V3-QA-180` in `REVISIONS-42.json`).

---

## 3. Verification Commands

```bash
node docs/engineering/release-preparation/natal-predicates-and-owner-package/verify-natal-predicates.mjs
node docs/engineering/release-preparation/natal-predicates-and-owner-package/evaluate-withheld-11-readiness.mjs
node --test docs/engineering/release-preparation/natal-predicates-and-owner-package/verify-natal-predicates.test.mjs
```
