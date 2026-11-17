# Supporting Wave 3 — Prepared `MDC-SUPSET/1` Downstream Cohorts

- **Status:** `NOT_REGISTERED` / `PENDING_SUPSET_ADOPTION`
- **Schema:** `b3.supporting-supset-prepared-cohorts/1` (`supset-prepared-cohorts.json`)
- **Total Units:** **17** (**10** `SUPSET_CLEAN`, **1** `SUPSET_J3_PENDING_LOCATOR`, **6** `SUPSET_EXTRA_UNRESOLVED` fail-closed units)
- **Contract Dependencies:** `MDC-SUPSET/1` (`SUP-JI`, `SUP-SISHA`, `SUP-SHA`) and `MDC-SUPCTX/1` (`SUP-ZONE`, `SUP-EX1`, `SUP-SOLO`) — both `DRAFT_PENDING_LEAD_SELECTION` / `INERT` on `AUTHORITY_V2`.
- **Frozen Research & Release Integrity:** Zero edits to `v3-release.v1.json`, `ai-release-ledger.json`, `frozen-research-manifest.json`, or `docs/engineering/supporting-campaign/contextual-wave-3/freeze.json`.

## 1. `loc_ton:dien_trach` Lineage (`J2:783`)

- `P2:loc_ton:dien_trach:1` remains `HOLD_DO_NOT_SUBMIT` (omitted adverse limb).
- `P2:loc_ton:dien_trach:2` (favourable base `祿存田園多旺自置`) and `P2:loc_ton:dien_trach:3` (adverse tail `加羊陀火鈴空劫田宅少`) stay in [supctx-prepared-cohorts.json](../supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json) without duplication.
- This packet adds **`P2:loc_ton:dien_trach:4`** (`supersedes: "P2:loc_ton:dien_trach:1"`, `FAVOURABLE`), encoding the middle limb `會吉星承祖業榮昌` via `supset_ji` (`verb: "hoi"`, `mode: "condition"`) together with `supctx_zone_tail` (`verb: "gia"`) for the contrary malefic exclusion.

## 2. Classification of the 17 Units

### A. Cleanly Evaluatable Under `MDC-SUPSET/1` + `MDC-SUPCTX/1` (`10` `SUPSET_CLEAN` units)
| Unit ID | Line | Type | Predicate Leaves | Notes |
| --- | --- | --- | --- | --- |
| `P2:loc_ton:dien_trach:4` | `J2:783` | `FAVOURABLE` | `star_present`, `supset_ji` (`hoi`), `supctx_zone_tail` (`gia`) | Companion to `:2` and `:3` |
| `P2:kinh_duong:tat_ach:1` | `J2:684` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`) | Softening tail (`災少`); `SUP-EX1` vs split review note |
| `P2:da_la:dien_trach:1` | `J2:785` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`) | Aggravating `加空劫全無` `VARIANT` disclosed |
| `P2:linh_tinh:phuc_duc:1` | `J2:814` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`) | `獨守辛勤` `VARIANT` disclosed |
| `P2:loc_ton:quan_loc:1` | `J2:759` | `FAVOURABLE` | `star_present`, `supset_ji` (`hoi`, `condition`) | Includes clean `conditionAbsent` control (no `JI-B'` or wider arm in trine) |
| `P2:loc_ton:tu_tuc:1` | `J2:627` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`) | Prepends `J2:601` + `J2:604` notices; `諸殺` variant stays `UNRESOLVED` |
| `P2:hoa_tinh:phu_mau:1` | `J2:843` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`), `supctx_solo` | Prepends `J2:818` `phu_mau` notice |
| `P2:hoa_tinh:dien_trach:1` | `J2:786` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`hoi`, `exclusion`), `supctx_solo` | Aggravating `加空劫全無` `VARIANT` disclosed |
| `P2:hoa_tinh:thien_di:1` | `J2:709` | `UNFAVOURABLE` | `star_present`, `supset_ji` (`gia`, `exclusion`), `supctx_solo` | Aggravating `加羊陀空劫` `VARIANT` disclosed |
| `P2:van_xuong:dien_trach:1` | `J2:780` | `MIXED` | `star_present`, `supset_ji` (`hoi`, `condition`), `supctx_zone_tail` | Self-excludes host `van_xuong`; real `selfExclusion` control returns `NO_MATCH` |

### B. `SUPSET_J3_PENDING_LOCATOR` (`1` unit)
- **`P2:thien_ma:phu_the:1`** (`J3:518` + `J2:516`, `MIXED`): predicate cleanly encodes `加殺不美` via `supset_sha` (`verb: "gia"`, `mode: "exclusion"`) and verifies `KONG_JIE_IN_SISHA` (`dia_kiep` in host evaluates `MATCH`) and `OPPOSITE_ONLY` (`da_la` in opposite evaluates `UNRESOLVED`). Canonical registration remains gated on `J3_LOCATOR_SUPPORT` and `J2:516`/`J3` zone reach; `VARIANT` limbs (`截路空亡`, `權祿`) remain disclosed and unencoded.

### C. Fail-Closed Extra Unresolved Operands (`6` `SUPSET_EXTRA_UNRESOLVED` units)
These units explicitly preserve `{ op: "unresolved", operand }` leaves in `p2Unit.predicate` so they still evaluate `UNRESOLVED` on host matches even when `MDC-SUPSET/1` and `MDC-SUPCTX/1` are active:
1. **`P2:kinh_duong:phu_mau:1`** (`J2:841`): `QUANTITY_THRESHOLD` (`眾` in `加吉星眾免刑`), plus `J2:818` `phu_mau` notice.
2. **`P2:linh_tinh:thien_di:1`** (`J2:710`): `TAIL_VERB_HUU_DONG` (`有吉星同` uses verbs `有`/`同`, outside `SUP-ZONE`); `supctx_zone_tail` self-excludes `linh_tinh`.
3. **`P2:loc_ton:huynh_de:1`** (`J2:571`): `XIANG_SHENG_OPERAND` (`相生` on Earth `loc_ton`), while `見殺克害招怨` maps to `supset_sha` (`verb: "kien"`, `mode: "exclusion"`).
4. **`P2:van_khuc:phu_the:1`** (`J2:593`): `XIANG_SHENG_OPERAND`, `COSTAR_RELATION_SCOPE` (`會太陰`), and `HAO_KY_IDENTITY` (`忌星`); `supset_ji` enforces `van_khuc` host self-exclusion (`selfExclusionHostControl` verified).
5. **`P2:dia_kiep:menh:1`** (`J2:499` + `J2:502`): `ESSAY_BEFORE_J2_553_SCOPE` and `TAIL_VERB_HUU` (`有吉禍輕`).
6. **`P2:dia_khong:menh:1`** (`J2:506` + `J2:509`): `ESSAY_BEFORE_J2_553_SCOPE`, `TAIL_VERB_HUU` (`有吉`), `QUANTITY_THRESHOLD` (`少`/`多`), and `THAN_SCOPE_MENH_COMMA_THAN` (`身命`), keeping `supset_sisha` behind those unresolved guards so the `J2:506` gradation is never collapsed.

## 3. `AUDIT_2026-11-16.md` Editorial & Section-Notice Fixes

- Removed uncited Quyển 3 verse reference from `relationNoticeVi` of `P2:van_khuc:phu_the:1` (`j3RelationNoticeCleaned: true`).
- Removed uncited `J2:503-504` reference from `relationNoticeVi` of `P2:dia_kiep:menh:1` (`j2_503UncitedRemoved: true`) and fixed single-polarity `UNFAVOURABLE` `sourceDisclosureVi`.
- Tailored single-polarity and multi-limb `sourceDisclosureVi` accurately across all 17 units.
- Prepended `SECTION_SCOPE_NOTICES.phu_mau` (`J2:818`) on `phu_mau` units and `SECTION_SCOPE_NOTICES.tu_tuc` (`J2:601`) + `J2_604_NOTICE` (`J2:604`) on `P2:loc_ton:tu_tuc:1`.
- Verified zero Han characters (`[\u4e00-\u9fff]`) and zero internal code strings across all 8 public editorial fields.

## 4. Verification Summary

- Verified via `normalizedChartCastOf` (`backend/src/routes/contextualRoutes.js`):
  - Every unit fails closed as `UNRESOLVED` under live `AUTHORITY_V2` (`evaluateSupportingPendingUnit`).
  - Under simulated `MDC-SUPSET/1` + `MDC-SUPCTX/1` active keys, all 10 `SUPSET_CLEAN` units and `P2:thien_ma:phu_the:1` match their expected `MATCH` / `NO_MATCH` / `EXCLUDED` / `UNRESOLVED` outcomes across positive, negative, exclusion, self-exclusion, and out-of-host controls, and all 6 `SUPSET_EXTRA_UNRESOLVED` units fail closed (`UNRESOLVED`) on host matches (`NO_MATCH` on host absence; `EXCLUDED` where a resolved exclusion tail applies first).
  - Exact `J2`/`J3` SHA-256 line digests and `sentenceMap` clauses verified against `derived-juan2.txt` and `derived-juan3.txt`.
