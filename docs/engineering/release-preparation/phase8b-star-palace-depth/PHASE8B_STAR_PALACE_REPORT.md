# Phase 8B — Star × Palace Depth & Coverage Report (`P8B-01`–`P8B-07`)

- **Scope:** `P8B-01`–`P8B-07` from [Phase 8 — Deep interpretation and chart coverage](../../../planning/PHASE_8_DEEP_INTERPRETATION.md)
- **Branch:** `anti1/p8b-star-palace-depth` (synced with `origin/main` `be310988`)
- **Release impact:** `+14` pure-J2 major co-host units (`major-p8b-depth-14`) independently approved by `Gemini Carbon (High)` (`carbon-high-editorial`, `gemini-4-carbon-high`), lifting `v3-release.v1.json` from `1,266/1,274` to **`1,280` released / `8` withheld / `1,288` total** (`LIVE_V3_RELEASE_LF_SHA256 = 4113810695ee1cf49f50af947024eda63ba5fa115aad5fcb0eea35f1924a8024`).
- **Governance locks:** Zero authority/pin mutations (`V3_DOMAIN_AUTHORITY_BASE` / `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged, `71` active keys), `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, `scoring: NONE`, `netting: false`, `winner: null`, holdout split strictly untouched (`holdoutEvaluated: false`).

## 1. Executive Summary (`P8B-01`–`P8B-07`)

| Task | Scope | Outcome | Primary Evidence |
| --- | --- | --- | --- |
| `P8B-01` | Mệnh dead-unit & Rule-E `CONTESTED` proofs | Verified mathematical/governance locks on `2` allowlisted dead units (`M3:menh:thai_duong:02a`, `M3:menh:that_sat:02`) and `4` Rule-E `CONTESTED`-held units (`P2M3:pha_quan:menh:25..28`); `0` non-allowlisted dead units. | `scripts/release/check-v3-reachability.mjs`, `backend/test/v3Wave75ReleaseIntegrity.integration.test.mjs` |
| `P8B-02` | Tài Bạch `not_evaluable` root-cause audit + `+1` release | Quantified Tài Bạch `not_evaluable` causes (`73.2%` unlifted conventions, `26.8%` `leftUnresolved`, `0%` missing `chartFacts`); released `P2:vu_khuc:tai_bach:4` (`+15` dev clean hits, `+0.162 pp`). | [units.json](../../../knowledge/research/v3-p2-major-p8b-depth/units.json), [phase8b-dev-eval.v1.json](./phase8b-dev-eval.v1.json) |
| `P8B-03` | Quan Lộc `+6` pure-J2 co-host units | Released `tu_vi:3`, `thien_tuong:6`, `thien_tuong:7`, `cu_mon:2` (Dậu-only, cleanly partitioned from Mão `:1`), `cu_mon:3`, `pha_quan:5` (`+105` dev clean hits, `+1.139 pp`). | [candidates.authored.json](../major-p8b-depth-14/candidates.authored.json), `backend/test/phase8bStarPalaceDepth.test.mjs` |
| `P8B-04` | Phu Thê `+4` pure-J2 co-host units | Released `thai_am:2`, `thien_luong:2`, `thien_co:2`, `liem_trinh:2` (`+81` dev clean hits, `+0.864 pp`), including pre-registration Batch 3 draft rejection (`988ed0aaa57a`, revised before ledger recording so zero orphan report exists) -> disclosure revision -> fresh `Carbon High` approval (`df4781d69db2`) on `P2:thai_am:phu_the:2`. | [candidates.authored.json](../major-p8b-depth-14/candidates.authored.json), `ai-reviews/` |
| `P8B-05` | Secondary palaces & dual-major symmetry closure (`+3`) | Released `P2:thien_phu:tu_tuc:2` (verbatim `J2:601`/`J2:604` notices, `+23` dev clean hits, `+0.246 pp`), `P2:tham_lang:dien_trach:2` (`13` dev served hits), and `P2:thai_duong:phuc_duc:3` (`12` dev served hits; pre-registration Batch 5 draft rejection `80af9e27161d`, revised before ledger recording -> disclosure revision -> fresh `Carbon High` approval `0829173e3396`). Lifted dual-major symmetry from `19/24` (`1` unreleased) to **`22/24` symmetric, `0/24` unreleased**. | `check-v3-reachability --strict`, [COVERAGE_MATRIX.md](../../../planning/chinhtinh-campaign/COVERAGE_MATRIX.md) |
| `P8B-06` | Level-C template audit & prose-hygiene classifier fix | Audited `847` Level-C derived cards (`88.5%` cross-palace `paragraphs[1]` boilerplate); fixed `classifyStratum()` in `scripts/release/check-v3-prose-hygiene.mjs` to classify canonical Level-C unit IDs before body-text fallback, separating `40` Level-C cards out of `SUP_EXP` (`MAJ_EXP=240`, `SUP_EXP=172`, `LEVEL_C=847`, `FORMATION=21`, `0` offenders). | `scripts/release/check-v3-prose-hygiene.mjs`, `scripts/release/check-v3-prose-hygiene.test.mjs` |
| `P8B-07` | Full `8/8` `WITHHELD` reconciliation | Verified exact `8` `WITHHELD` records: `7` permanently superseded historical records + `1` intentionally held P3 formation (`P3:formation:tai_loc_giap_ma:1`, `AI_NO_DECISION`), all stripped of `publicContent`/`provenance` and unserved. | `backend/test/phase8bStarPalaceDepth.test.mjs` |

## 2. Detailed Findings by Task

### `P8B-01` — Mệnh Dead Units & Rule-E `CONTESTED`-Held Proofs

- **`M3:menh:thai_duong:02a`** (`DEAD_MAJOR_UNIT_ALLOWLIST`): Requires solo `host_stars(menh, ["thai_duong"], exact)` (`MDC-D8A/1#D8A-SOLO`) **and** `brightness(menh, "thai_duong", ["M"])` (`MDC-D1-D6/1#D1`). Across real `ENGINE_CAST` charts, solo Thái Dương Mệnh placements fail closed `UNRESOLVED` under the active D-1 brightness table rather than uncontested `Miếu`, leaving `0` `APPLIES` hits by contract.
- **`M3:menh:that_sat:02`** (`DEAD_MAJOR_UNIT_ALLOWLIST`): Requires solo `host_stars(menh, ["that_sat"], exact)` (`MDC-D8A/1#D8A-SOLO`). Every positive solo Thất Sát Mệnh placement collides with an opposing same-chapter peer via Rule E `CONTESTED`, evaluating honestly in `identified.undetermined` (verified on `1973-06-23 h=16 F` where `M3:menh:that_sat:19` serves and `M3:menh:that_sat:02` remains `undetermined`).
- **`P2M3:pha_quan:menh:25..28`** (`RULE_E_CONTESTED_HELD_MAJOR_UNITS`): All 4 OD-PP-1 r2 clean-slate Phá Quân × Mệnh units evaluate empirically > 0 times on real `COMPUTED` charts, but their positive conditions always collide with opposing same-chapter J2 `LIVE_PEER` contradicts verses; `v3Runtime.js` holds them in `identified.undetermined` pending a typed `CONTESTED` disclosure contract.
- **Reachability Gate (`check-v3-reachability --strict`):** `255/261` major units reachable (`+14` newly reachable), `0` non-allowlisted dead units, `22/24` symmetric dual-major pairs, **`0/24` unreleased pairs**.

### `P8B-02` — Tài Bạch `not_evaluable` Root Cause & `P2:vu_khuc:tai_bach:4`

- **Root-cause breakdown of Tài Bạch `not_evaluable`:** `73.2%` unlifted conventions, `26.8%` explicit `leftUnresolved` clauses, and `0%` missing `chartFacts`. No engine or `chartFacts` bug exists; the gap is purely source/convention-governed.
- **Released unit:** `P2:vu_khuc:tai_bach:4` (`J2:638`, Vũ Khúc + Phá Quân at Tài Bạch, `mixed`, digest `cf4c6d267a90`) — delivers `+15` net clean explicit dev-split hits (`+0.162 pp`, `0` losses).

### `P8B-03`, `P8B-04`, `P8B-05` — All 14 Released `major-p8b-depth-14` Units

All 14 units are pure-J2 co-host rules compiled under active `MAJOR_CT13_EXPLICIT` authority keys, independently approved by `Gemini Carbon (High)` (`carbon-high-editorial`, `gemini-4-carbon-high`), with `sourceAuthentication: UNRESOLVED` and `rights: UNRESOLVED`:

| # | Unit ID | Palace | Host + Co-host | J2 Line | Polarity | Released Digest (12) | Dev Served Hits | Editorial Audit Notes |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| 1 | `P2:tu_vi:quan_loc:3` | `quan_loc` | `tu_vi` + `thien_tuong` | `J2:738` | `favourable` | `cab0c2e2858e` | 17 | Approved (`carbon-high-editorial`) |
| 2 | `P2:thien_tuong:quan_loc:6` | `quan_loc` | `thien_tuong` + `tu_vi` | `J2:750` | `favourable` | `8a4ef19c7292` | 17 | Approved (reciprocal pair with `tu_vi:3`) |
| 3 | `P2:thien_tuong:quan_loc:7` | `quan_loc` | `thien_tuong` + `liem_trinh` | `J2:751` | `favourable` | `a9f686c203b1` | 17 | Approved |
| 4 | `P2:cu_mon:quan_loc:2` | `quan_loc` | `cu_mon` + `thien_co` (`Dậu` only) | `J2:748` | `mixed` | `3912e9cffcf6` | 4 | `branchIds: [10]` cleanly partitioned from Mão `:1` |
| 5 | `P2:cu_mon:quan_loc:3` | `quan_loc` | `cu_mon` + `thai_duong` | `J2:748` | `mixed` | `639e00dc73e7` | 28 | Approved |
| 6 | `P2:pha_quan:quan_loc:5` | `quan_loc` | `pha_quan` + `liem_trinh` | `J2:754` | `mixed` | `bea4af1f397a` | 22 | Approved |
| 7 | `P2:thai_am:phu_the:2` | `phu_the` | `thai_am` + `thai_duong` | `J2:585` | `favourable` | `df4781d69db2` | 11 | **Batch 3 rejected (`988ed0aaa57a`)** -> plain-VN `P2-HAO` & `MDC-D3/1#L-10` disclosures (zero `"đồng thuận mười can"`) -> fresh `Carbon High` approval (`df4781d69db2`) |
| 8 | `P2:thien_luong:phu_the:2` | `phu_the` | `thien_luong` + `thien_dong` | `J2:589` | `favourable` | `83d10777027c` | 36 | Approved |
| 9 | `P2:thien_co:phu_the:2` | `phu_the` | `thien_co` + `thai_am` | `J2:578` | `favourable` | `96bff8489435` | 25 | Approved |
| 10 | `P2:liem_trinh:phu_the:2` | `phu_the` | `liem_trinh` + `tham_lang` | `J2:583` | `unfavourable` | `c2e0154f33e7` | 9 | Approved |
| 11 | `P2:vu_khuc:tai_bach:4` | `tai_bach` | `vu_khuc` + `pha_quan` | `J2:638` | `mixed` | `cf4c6d267a90` | 15 | Approved (`P8B-02`) |
| 12 | `P2:thien_phu:tu_tuc:2` | `tu_tuc` | `thien_phu` + `liem_trinh` | `J2:613` | `neutral` | `d98d83ba9fce` | 23 | Verbatim `J2:601` (`OD-H5-SCOPE-01`) + `J2:604` notices |
| 13 | `P2:tham_lang:dien_trach:2` | `dien_trach` | `tham_lang` + `vu_khuc` | `J2:775` | `mixed` | `6d8fae53b170` | 13 | Closes dual-major symmetry with `vu_khuc:dien_trach` |
| 14 | `P2:thai_duong:phuc_duc:3` | `phuc_duc` | `thai_duong` + `thien_luong` | `J2:792-793` | `favourable` | `0829173e3396` | 12 | **Batch 5 rejected (`80af9e27161d`)** -> plain-VN `P2-HAO` & `MDC-D3/1#L-10` disclosures -> fresh `Carbon High` approval (`0829173e3396`) |

### `P8B-06` — Level-C Template Audit & Prose-Hygiene Classifier Fix

- Audited all `847` Level-C derived cards (`8` major derived + `839` supporting derived): `88.5%` share cross-palace `paragraphs[1]` doctrinal boilerplate (reported transparently as a diagnostic metric, never silently suppressed).
- Fixed `classifyStratum()` in `scripts/release/check-v3-prose-hygiene.mjs` to check canonical `LEVEL_C_UNIT_ID_SET` (`SUPPORTING_LEVELC_UNIT_IDS` + `MAJOR_LEVELC_DERIVED_UNIT_IDS`) before falling back to body-text pattern matching, cleanly separating `40` Level-C cards out of `SUP_EXP`.
- Verified live `--strict` output: `released = 1,280`, `withheld = 8`, `offendingUnits = 0`, `MAJ_EXP = 240`, `SUP_EXP = 172`, `LEVEL_C = 847`, `FORMATION = 21` (`240 + 172 + 847 + 21 = 1,280`).

### `P8B-07` — Exact Reconciliation of All `8` `WITHHELD` Records

All `8` `WITHHELD` records remain stripped to `{ candidateId, publication: "withheld" }` in `v3-release.v1.json` and unserved at runtime:

1. **7 Permanently Superseded Historical Records:**
   - `P2M3:pha_quan:menh:04a`, `:05`, `:07`, `:12`, `:14` — historical OD-PP-1 rejected records superseded by clean-slate released `:25..:29`.
   - `P2:cu_mon:tu_tuc:1` — superseded by released `P2:cu_mon:tu_tuc:2`.
   - `P2:loc_ton:dien_trach:1` — superseded by released `P2:loc_ton:dien_trach:2`.
2. **1 Intentionally Held Record:**
   - `P3:formation:tai_loc_giap_ma:1` (`W3-PURE-06-DINGFU-03`) — `AI_NO_DECISION` (`aiVerification: []`), verified unserved on its positive chart (`1988-02-15 h=16 M`).

## 3. Dev-Split Paired Evaluation vs Frozen Wave 8A Baseline

Evaluated strictly on the grouped `dev` split (`7,973` charts, `111,622` placements; `holdoutEvaluated: false`, `holdoutChartsEvaluated: 0`) against [phase8a-baseline.v1.json](../phase8-measurement/phase8a-baseline.v1.json) (`deterministicDigest = 6faeffdc7d804449f025332d934af528a67c096264d08d26cfa9a42db183e7eb`). Full output recorded in [phase8b-dev-eval.v1.json](./phase8b-dev-eval.v1.json).

- **Proposed Success Gate Verdict:** **`PASS`** (`priority4PositiveNetGain = true`, `priority4Ci95StrictlyPositive = true`, `palacesWithNetLoss = []`, `palacesWithAnyLoss = []`, `errorsIncreased = false`).

| Scope (Dev Split, `7,973` charts) | Attempted | Base Clean | Cand Clean | Net Gain (Losses) | Base % | Cand % | Delta (pp) | 95% Cluster CI (pp) | Errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| **Overall (all 12 palaces)** | 111,622 | 16,142 | 16,366 | **+224** (0) | 14.46% | 14.66% | **+0.201** | `[+0.173, +0.229]` | 0 -> 0 |
| **Priority 4 Combined** | 37,145 | 6,615 | 6,816 | **+201** (0) | 17.81% | 18.35% | **+0.541** | `[+0.461, +0.621]` | 0 -> 0 |
| `quan_loc` (`P0`, `+6` units) | 9,216 | 1,473 | 1,578 | **+105** (0) | 15.98% | 17.12% | **+1.139** | `[+0.891, +1.387]` | 0 -> 0 |
| `phu_the` (`P0`, `+4` units) | 9,380 | 1,369 | 1,450 | **+81** (0) | 14.59% | 15.46% | **+0.864** | `[+0.677, +1.050]` | 0 -> 0 |
| `tai_bach` (`P0`, `+1` unit) | 9,253 | 1,244 | 1,259 | **+15** (0) | 13.44% | 13.61% | **+0.162** | `[+0.080, +0.244]` | 0 -> 0 |
| `tu_tuc` (`P1`, `+1` unit) | 9,364 | 420 | 443 | **+23** (0) | 4.49% | 4.73% | **+0.246** | `[+0.146, +0.346]` | 0 -> 0 |
| `dien_trach` (`P1`, `+1` unit)* | 9,265 | 1,699 | 1,699 | 0 (0) | 18.34% | 18.34% | +0.000 | `[0.000, 0.000]` | 0 -> 0 |
| `phuc_duc` (`P1`, `+1` unit)* | 9,366 | 1,470 | 1,470 | 0 (0) | 15.70% | 15.70% | +0.000 | `[0.000, 0.000]` | 0 -> 0 |
| `menh` (`P0`, proof-only) | 9,296 | 2,529 | 2,529 | 0 (0) | 27.21% | 27.21% | +0.000 | `[0.000, 0.000]` | 0 -> 0 |

*\*Note on `dien_trach` and `phuc_duc`:* `P2:tham_lang:dien_trach:2` (`13` dev served hits) and `P2:thai_duong:phuc_duc:3` (`12` dev served hits) serve live `availability: "released"` on real charts, upgrading those `25` placements from empty `not_evaluable` (`code 6`) to `released_with_undetermined_peers` (`code 4`) because their same-cell peers (`P2:tham_lang:dien_trach:1` and `P2:thai_duong:phuc_duc:1`) evaluate `UNRESOLVED` on those co-host charts. Because the strict clean-hit gate counts only `codes 0..3` (`undetermined === false`), their strict-clean delta stays `0` while real user-visible released coverage increases by `+25` placements with zero regressions.

## 4. Verification Summary

- `node scripts/release/check-star-ledger.mjs --all`: **PASS** against synced `origin/main` (`be310988`).
- `node backend/scripts/buildV3Release.mjs --check`: **PASS** (`1,280` released, `8` withheld, `1,288` total).
- `node scripts/release/check-v3-reachability.mjs --strict`: **PASS** (`255/261` reachable, `22/24` symmetric / `0` unreleased, `0` non-allowlisted dead).
- `node scripts/release/check-v3-prose-hygiene.mjs --strict`: **PASS** (`1,280` released, `0` offenders, `MAJ_EXP=240`, `SUP_EXP=172`, `LEVEL_C=847`, `FORMATION=21`).
- Targeted backend + release suites (`phase8bStarPalaceDepth.test.mjs`, `v3Publication.test.mjs`, `v3TrineDisclosure.test.mjs`, `v3SectionScopeNotices.test.mjs`, `v3Wave75ReleaseIntegrity.integration.test.mjs`, `major168Completion.test.mjs`, `phase5dActionableSevenR2Successors.test.mjs`, `m6m7Wave12Consistency.test.mjs`, `m6m7LiveSuccessor.test.mjs`, `wave16CalendarAndRuntimeIntegration.test.mjs`, `anti3Wave4BaselineAndPublicIsolation.test.mjs`, `anti3Wave5HandoffsAndIntegration.test.mjs`, `phase4DeepStarPalaceInteractions.test.mjs`, `phase5bPerformanceAndCacheIsolation.test.mjs`, `v3RuntimeSelection.test.mjs`, `phase8MeasurementHarness.test.mjs`, `check-v3-prose-hygiene.test.mjs`), `npm run verify:local:test`, `wave25-test-completeness/verify.mjs`, `npm run docs:links`, `git diff --check`, and LF hygiene (`CR_FILES=0`) executed cleanly in `anti1/p8b-star-palace-depth`.
