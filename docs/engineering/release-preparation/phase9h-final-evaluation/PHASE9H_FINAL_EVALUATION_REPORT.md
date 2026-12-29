# Phase 9H — Final Independent Evaluation & Campaign Closure Report

**Campaign:** Phase 9 — Knowledge Expansion & Interpretation Depth (`36/36` canonical tasks executed)  
**Starting Baseline:** `6d97e1de82ee8153b22155b7504a73564cd927e2` (Phase 8E / PR `#1173` MERGED)  
**Evaluated Integrated Candidate:** `5bd095fcef47434a92a97feb5930614b75d990a8` (PRs `#1174`–`#1179` MERGED)  
**Date:** `2026-12-28`  
**Owner / Orchestrator:** `[Anti1]` (native Antigravity orchestration; independent `gemini-4-carbon-high` editorial & blind A/B reviewers; `0` new authority keys; `Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005` `DEFERRED`)

---

## 1. Executive Verdicts (Strict Separation of Gates vs Stretch Goals)

| Gate / Criterion | Verdict | Verified Evidence |
| --- | --- | --- |
| **Phase 9 Coverage Gate (`P9H-02`)** | **`PASS` (`coverageGainClaimAllowed: true`)** | Fresh sealed 2,400-chart holdout (`33,600` placements): Overall Explicit Clean **`+1.256 pp`** (95% CI `[+1.134, +1.377] pp`, lower bound `> 0`), Priority-4 Clean **`+1.897 pp`** (95% CI `[+1.621, +2.173] pp`, lower bound `> 0`), **`0` losses across all 12 palaces**, **`0` errors**. |
| **Phase 9 Depth Gate (`P9H-01`)** | **`PASS` (`depthGainClaimAllowed: true`)** | `128`-pair blind A/B across 4 independent `gemini-4-carbon-high` sessions (`>= 10` pairs/palace): **`0` critical defects**; Comparable changed pairs **`27–0–0`** for Candidate; `chart_specificity` **`24` wins vs `0` losses** (`1.397 -> 1.879`); `explanation_of_modifiers` **`9` wins vs `1` loss** (`1.603 -> 1.741`); `source_fidelity` **`15` wins vs `0` losses** (`1.741 -> 2.000`); `uncertainty` **`0` losses** (`1.948 -> 1.948`). |
| **Dual-Major Symmetry Stretch Goal** | **`MET` (`24/24`)** | `check-v3-reachability --strict`: `24/24` pairs (`symmetric=24, asymmetric=0, unreleased=0`), closing the final two Phase 8 dispositions (`thai_duong+thien_luong` at `phu_mau` in `#1177` and `P2:tu_vi:tai_bach:3` [`tu_vi+that_sat`] at `tai_bach` in `#1178`). |
| **Numerical Coverage Stretch Targets (`>=25%`, `>=15%`, `>=30%`, `<=25%`, `>=95%`)** | **`NOT MET` (Honest Source/Authority Bound)** | Dev 10k: Overall Clean `15.82%` (Holdout `16.10%`), Explicit Clean `9.96%` (Holdout `9.97%`), Priority-4 `19.73%` (Holdout `20.42%`), Not Evaluable `41.92%` (Holdout `41.51%`), Charts `>= 1` hit `91.44%` (Holdout `92.04%`). Remaining gap is strictly bounded by source/authority boundaries (`CO-1`, disputed `Hóa Kỵ`, `FORBIDDEN_BRIGHTNESS_5`, unverified external editions) — **zero** conditions, authority gates, or unknown classifications were weakened. |

---

## 2. Canonical Artifact & Inventory Provenance (`5bd095fc`)

- `backend/src/knowledge/v3Release/v3-release.v1.json` — LF SHA-256: `0c9b423a8675b55a6cb036bd247577f4d7b27926f695776b671f396fb5705594`
- `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` — LF SHA-256: `88c58ce4c443bac33e6f127f31476f4f775bd6eb1becdf7ce2535efd2397ea01`
- [`phase9h-holdout-and-dev-eval.v1.json`](phase9h-holdout-and-dev-eval.v1.json) — LF SHA-256: `06569a98db517f8e77874ff9012e65968d0a2c4de6e508468de38895faa3bc4d` (`deterministicDigest`: `ba222afc7a72a45b2d7f56118814d25a778fe7964fa1ee45271a98357748d083`)
- [`phase9h-blind-ab-review.v1.json`](phase9h-blind-ab-review.v1.json) — LF SHA-256: `6f6501c0282c9ba45de852e09ce0f5c027e2f41a564a6b430b326a97f73690c9` (`deterministicDigest`: `1745e2d267f0085f4f80f107f294aeadff94a730e0afc5bcf2b777410b46943b`)
- Frozen Phase 9A Holdout Immutability Verified:
  - `phase9a-holdout-manifest.v1.json` `manifestSha256`: `bdabce4dad4a88f28c74b014bdd8ae25227533b0bde3e01fe4dde8cb64ccf751` (`holdoutRowsDigest`: `8863be36ca9b9d254e432ae4203d2ebb4cc42aba060e0c39c90a573e7f2c7420`, `0` overlap with all `10,000` Phase 8 charts and `0` overlap with all `195` current curated witnesses).
  - `phase9a-holdout-baseline.v1.json` LF SHA-256: `85c9d5091e6a6402b28a4ac650fa8d0438a50942fe206030df21b691cd8b1806`.

| Metric | Phase 8E (`6d97e1de`) | Phase 9 Integrated (`5bd095fc`) | Delta |
| --- | ---: | ---: | ---: |
| Registered V3 Units | `1,288` | **`1,362`** | **`+74`** |
| `RELEASED` & `RUNTIME_AUTHORIZED` | `1,280` | **`1,354`** | **`+74`** |
| `WITHHELD` (`0` `publicContent`) | `8` | **`8`** | `0` (preserved) |
| Live-Servable (`SERVED`) | `1,274` | **`1,348`** | **`+74`** |
| Major Explicit (`MAJ_EXP`) | `240` | **`307`** | **`+67`** (`#1177` `+21`, `#1178` `+46`) |
| Supporting Explicit (`SUP_EXP`) | `172` | **`174`** | **`+2`** (`#1179`) |
| Level-C Derived Cards (`LEVEL_C`) | `847` | **`847`** | `28` upgraded via `REVISIONS-81` (`Dice >= 0.8`: `4,538 -> 4,076`) |
| Released `P3:formation:*` | `21` | **`26`** | **`+5`** (`#1179`; `tai_loc_giap_ma:1` preserved `WITHHELD`) |
| Active `AUTHORITY_V2` Keys | `71` | **`71`** | `0` (`V3_DOMAIN_AUTHORITY_V2_BASE = cef7ab00...`) |
| Dual-Major Symmetry Pairs | `22 / 24` | **`24 / 24`** | **`+2`** (`symmetric=24, asymmetric=0, unreleased=0`) |

---

## 3. `P9H-02` — Fresh Sealed Holdout (`2,400` Charts) & Fixed Dev Corpus (`10,000` Charts)

### 3.1 Fresh Sealed Holdout (`2,400` unseen charts, `33,600` placements, cluster-robust 95% CIs across `2,396` natal groups)

| Scope | Base Clean (`6d97e1de`) | Cand Clean (`5bd095fc`) | Gains | Losses | Net Delta (pp) | Cluster 95% CI (pp) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **Overall Clean (`33,600`)** | `4,964` (`14.77%`) | **`5,408` (`16.10%`)** | **`+444`** | **`0`** | **`+1.321`** | **`[+1.197, +1.446]`** |
| **Overall Explicit Clean (`33,600`)** | `2,929` (`8.72%`) | **`3,351` (`9.97%`)** | **`+422`** | **`0`** | **`+1.256`** | **`[+1.134, +1.377]`** |
| **Priority-4 Combined (`11,227`)** | `2,080` (`18.53%`) | **`2,293` (`20.42%`)** | **`+213`** | **`0`** | **`+1.897`** | **`[+1.621, +2.173]`** |
| **Priority-4 Explicit (`11,227`)** | `1,213` (`10.80%`) | **`1,404` (`12.51%`)** | **`+191`** | **`0`** | **`+1.701`** | **`[+1.441, +1.962]`** |
| **Charts with `>= 1` Clean Hit (`2,400`)** | `2,153` (`89.71%`) | **`2,209` (`92.04%`)** | **`+56`** | **`0`** | **`+2.33`** | — |

#### Per-Palace Holdout Transitions (`0` Losses Across All 12 Palaces)

| Palace | Attempted | Base Clean | Cand Clean | Gains | Losses | Delta (pp) | 95% CI (pp) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `menh` | `2,804` | `750` | **`772`** | `+22` | `0` | `+0.785` | `[+0.431, +1.138]` |
| `phu_mau` | `2,811` | `181` | **`202`** | `+21` | `0` | `+0.747` | `[+0.386, +1.108]` |
| `phuc_duc` | `2,766` | `435` | **`507`** | `+72` | `0` | `+2.603` | `[+2.005, +3.201]` |
| `dien_trach` | `2,835` | `516` | **`534`** | `+18` | `0` | `+0.635` | `[+0.344, +0.926]` |
| `quan_loc` | `2,813` | `498` | **`599`** | `+101` | `0` | `+3.590` | `[+2.865, +4.316]` |
| `no_boc` | `2,869` | `198` | **`243`** | `+45` | `0` | `+1.568` | `[+1.102, +2.035]` |
| `thien_di` | `2,789` | `528` | **`551`** | `+23` | `0` | `+0.825` | `[+0.489, +1.160]` |
| `tat_ach` | `2,765` | `741` | **`741`** | `0` | `0` | `0.000` | `[0.000, 0.000]` |
| `tai_bach` | `2,813` | `373` | **`381`** | `+8` | `0` | `+0.284` | `[+0.088, +0.481]` |
| `tu_tuc` | `2,782` | `134` | **`171`** | `+37` | `0` | `+1.330` | `[+0.905, +1.755]` |
| `phu_the` | `2,797` | `459` | **`541`** | `+82` | `0` | `+2.932` | `[+2.306, +3.557]` |
| `huynh_de` | `2,756` | `151` | **`166`** | `+15` | `0` | `+0.544` | `[+0.271, +0.818]` |

### 3.2 Fixed 10,000-Chart Development Corpus (`140,000` Placements) & Stretch-Goal Assessment

| Metric | Phase 8E Ref | Stretch Target | Dev 10k Actual | Holdout 2.4k Actual | Stretch Met? |
| --- | ---: | ---: | ---: | ---: | --- |
| Clean placements (overall) | `14.61%` (`20,457`) | `>= 25.00%` | **`15.82%`** (`22,141`, `+1,684`) | **`16.10%`** (`5,408`, `+444`) | `NO` (source/authority bounded) |
| Explicit clean placements | `8.82%` (`12,342`) | `>= 15.00%` | **`9.96%`** (`13,937`, `+1,595`) | **`9.97%`** (`3,351`, `+422`) | `NO` (source/authority bounded) |
| Priority-4 clean rate | `18.22%` (`8,475`) | `>= 30.00%` | **`19.73%`** (`9,182`, `+707`) | **`20.42%`** (`2,293`, `+213`) | `NO` (source/authority bounded) |
| Not evaluable rate | `39.31%` (`55,033`) | `<= 25.00%` | **`41.92%`** (`58,682`, `+3,649`) | **`41.51%`** (`13,946`, `+827`) | `NO` (honest fail-closed on new conditional units) |
| Charts with `>= 1` clean hit | `89.24%` (`8,924`) | `>= 95.00%` | **`91.44%`** (`9,144`, `+220`) | **`92.04%`** (`2,209`, `+56`) | `NO` (gap `-3.56 pp` dev / `-2.96 pp` holdout) |
| Reciprocal dual-major pairs | `22 / 24` | `24 / 24` | **`24 / 24`** (`0` asym / `0` unrel) | **`24 / 24`** | **`YES`** |

**Why `not_evaluable` rose honestly (`39.31% -> 41.92%` dev; `39.04% -> 41.51%` holdout):** Adding `67` new source-grounded pure-`J2` major contextual readings converted `6,259` previously `no_applicable` placements (`61,505 -> 55,246` on 10k dev) into: `+1,595` `clean_explicit`, `+89` `clean_formation_only`, `+926` `released_with_undetermined_peers`, and `+3,649` honest `not_evaluable` where the classical text's auxiliary/malefic/Tứ Hóa/brightness condition cannot be proven absent on that chart. Zero unknown classifications were flattened to false negatives.

### 3.3 Separation of Effects

- **Content Additions:** `+67` pure-`J2` major explicit units (`#1177` `+21`, `#1178` `+46`), `+2` pure-`J2` supporting explicit units (`#1179`), `+5` Scope-006/007 P3 formations (`#1179`), and `28` `REVISIONS-81` Level-C upgrades (`#1179`).
- **Logic & Engine Hardening:** `P9B-01..04` & `P9E-01..03` (`#1175`) disjoint `P2-BR + SUP-BR` co-dispatch and dynamic lifecycle invariants; `LUMINARY_KHONG_MENH` strict `menh.isTuan/isTriet` fix (`#1179`); `P2:loc_ton:tai_bach:2` `mode: "adverse_only"` exact 3-valued complement (`#1179`).
- **Fallback Layer:** Zero relaxation of `MDC-LEVELC/2` (`39` overlapping supporting fallback cells unchanged at `2,819 / 7,837 = 35.97%` fallback clean on holdout).
- **Presentation & Synthesis:** `P9F-01..04` & `P9G-01..04` (`#1176`) 7-theme unique-vs-shared evidence traceability, Mệnh–Tài–Quan & Phu Thê–Mệnh–Phúc Đức–Tử Tức journeys, temporal `changedVsInvariant` & view-only hold isolation.

---

## 4. `P9H-01` — Canonical Blind A/B Interpretation Review (`128` Pairs)

**Design:** `128` genuine paired chart readings (`6d97e1de` vs `5bd095fc`), randomized A/B order (`seed: "p9h-blind-ab-v1"`), `>= 10` pairs per palace across all `12` palaces (`menh:15, tai_bach:12, thien_di:11`, remaining `9` palaces `10` each), evaluated by **4 fresh independent `gemini-4-carbon-high` sessions** (`32` pairs each; session IDs & transcript LF SHA-256s pinned in [`phase9h-blind-ab-review.v1.json`](phase9h-blind-ab-review.v1.json)):
- Batch 1: `7f3595fa-a4c4-419b-99a0-0d21a16eea10` (`32/32`, `0` critical defects)
- Batch 2: `1db8252d-ee3a-4b61-9378-c385ad8d21aa` (`32/32`, `0` critical defects)
- Batch 3: `a364c1ac-2cbe-4bd0-ab23-3f8e17346f8e` (`32/32`, `0` critical defects)
- Batch 4: `6b7f9f3f-eccc-4d73-9a58-bb0f6ad89b28` (`32/32`, `0` critical defects)

### 4.1 Stratum Outcomes (`0` Critical Defects Across All `128` Pairs)

| Stratum | Pairs | Candidate Wins | Baseline Wins | Ties | Critical Defects | Summary |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `comparable_changed` | `27` | **`27`** | `0` | `0` | `0` | Unanimous preference for Phase 9 (`REVISIONS-81` Level-C upgrades + P3 formation additions) |
| `comparable_identical` | `31` | `0` | `0` | `31` | `0` | Unchanged released baselines confirmed intact |
| **`Comparable Nonempty Combined`** | **`58`** | **`27`** | **`0`** | **`31`** | **`0`** | **`depthGainClaimAllowed: true`** |
| `newly_available` | `38` | **`38`** | `0` | `0` | `0` | Standalone rubric means: `source_fidelity=2.000`, `chart_specificity=2.000`, `uncertainty=2.000`, `explanation_of_modifiers=1.974`, `clarity_vi=1.974` |
| `held_abstention` | `24` | **`1`** | `0` | `23` | `0` | `0` leaks; `P9H-AB-066` improved fail-closed classification (`no_applicable -> not_evaluable`) |
| `near_miss_or_abstention_control` | `8` | `0` | `0` | `8` | `0` | `8/8` compliant (`0` false triggers; `tai_loc_giap_ma:1` remains strictly `WITHHELD`) |

### 4.2 Per-Dimension Scores on Comparable Nonempty Pairs (`N = 58`)

| Dimension | Baseline Mean | Candidate Mean | Mean Delta | Candidate Wins | Baseline Wins | Ties |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `source_fidelity` | `1.741` | **`2.000`** | **`+0.259`** | `15` | `0` | `43` |
| `chart_specificity` | `1.397` | **`1.879`** | **`+0.483`** | `24` | `0` | `34` |
| `explanation_of_modifiers` | `1.603` | **`1.741`** | **`+0.138`** | `9` | `1` (`P9H-AB-105`*) | `48` |
| `uncertainty` | `1.948` | **`1.948`** | `0.000` | `0` | `0` | `58` |
| `clarity_vi` | `1.828` | **`1.931`** | **`+0.103`** | `6` | `0` | `52` |

*\*Honest single-dimension note preserved:* On `P9H-AB-105` (`linh_tinh` at `phu_the`), Candidate was preferred overall (`source_fidelity` `1 -> 2`, `chart_specificity` `0 -> 2`), while the reviewer noted `explanation_of_modifiers` moved `2 -> 1`. On `P9H-AB-081` (`newly_available`, `tu_vi` at `tai_bach`), the reviewer noted `conditionVi`/`exclusionVi` readability (`1/2`) with `source_fidelity=2, chart_specificity=2, uncertainty=2`. Batch 2 (`1db8252d`) also assigned numeric `2` instead of `null` on empty abstention fields (`P9H-AB-018, 046, 074, 098, 122`), which are excluded from `comparableNonemptyAll` and reported separately under `heldAbstentions` / `nearMissControls`. None is a critical defect; all are preserved transparently.

---

## 5. Complete 36-Task Disposition & Merged PR Ledger

| Wave | Tasks | PR & Merge SHA | Status | Key Delivered Outcome |
| --- | --- | --- | --- | --- |
| **9A** | `P9A-01`–`P9A-04` | [`#1174`](https://github.com/hptbee/b3_tuvi/pull/1174) (`2d9f4205`) | **DONE** | Zero-drift Phase 8E repro (`140,000` slots), `116,538` primary-cause attribution (`0` unexplained), frozen 2,400-chart Phase 9 holdout (`0` overlap). |
| **9B** | `P9B-01`–`P9B-04` | [`#1175`](https://github.com/hptbee/b3_tuvi/pull/1175) (`0b8c5441`) | **DONE** | Disjoint `P2-BR + SUP-BR` co-dispatch, reciprocal/zone & Tứ Hóa/Tuần-Triệt operand guards, `3,005` unresolved-peer audit. |
| **9C** | `P9C-01`–`P9C-08` | [`#1177`](https://github.com/hptbee/b3_tuvi/pull/1177) (`98187572`), [`#1178`](https://github.com/hptbee/b3_tuvi/pull/1178) (`a47548ea`) | **DONE** | `+67` pure-`J2` major contextual readings (`+21` Priority-4 + `+46` Phu Thê & Secondary-8) across all `12` palaces; `24/24` dual-major symmetry closed. |
| **9D** | `P9D-01`–`P9D-05` | [`#1179`](https://github.com/hptbee/b3_tuvi/pull/1179) (`5bd095fc`) | **DONE** | `+2` contract-clean pure-`J2` supporting explicit units (`dia_kiep:menh:3`, `loc_ton:tai_bach:2`), `8` contract-held candidates honestly isolated, `28` `REVISIONS-81` Level-C upgrades (`4,538 -> 4,076` Dice `>=0.8` pairs). |
| **9E** | `P9E-01`–`P9E-04` | [`#1175`](https://github.com/hptbee/b3_tuvi/pull/1175) (`0b8c5441`), [`#1179`](https://github.com/hptbee/b3_tuvi/pull/1179) (`5bd095fc`) | **DONE** | Formation lifecycle invariants & `Q-19.5` hardening (`#1175`); `+5` Scope-006/007 P3 formations (`21 -> 26`) + `LUMINARY_KHONG_MENH` Tuần/Triệt fix (`#1179`); `tai_loc_giap_ma:1` preserved `WITHHELD`. |
| **9F** | `P9F-01`–`P9F-04` | [`#1176`](https://github.com/hptbee/b3_tuvi/pull/1176) (`3d54bae0`) | **DONE** | Seven-theme unique-vs-shared evidence maps, Mệnh–Tài–Quan & Phu Thê–Mệnh–Phúc Đức–Tử Tức journeys, 11-layer UI hardening. |
| **9G** | `P9G-01`–`P9G-04` | [`#1176`](https://github.com/hptbee/b3_tuvi/pull/1176) (`3d54bae0`) | **DONE** | Temporal `DV-1`/`DV-4` `changedVsInvariant` structural metadata, `decadeStem: null`, strict `holdScope: 'VIEW_ONLY'` natal preservation. |
| **9H** | `P9H-01`–`P9H-03` | Current Phase 9H PR (`#1180`) | **DONE** | `128`-pair blind A/B (`PASS`), fresh sealed 2,400 holdout + 10k dev replay (`PASS`), full integrated verification & status/roadmap closure. |

---

## 6. Preserved External Holds, Deferred Work & Rollback References

- **Preserved Non-Delegable Holds:** `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, local `J1` `問天梁` capture, human expert casebook sign-off, and all `8` `WITHHELD` V3 units (including `P3:formation:tai_loc_giap_ma:1`).
- **Deferred Scope (Unchanged):** `Docker`, deployment packaging (`starRuntimePackaging.test.mjs`, `v3PublicGateway.test.mjs` — `NOT_RUN — Docker DEFERRED`), `M0`, `M1`, `P6C-T001C`, `P7B-T005`.
- **Clean Rollback Points:** Each wave landed as an independent merge commit on `main` (`#1174` `2d9f4205`, `#1175` `0b8c5441`, `#1176` `3d54bae0`, `#1177` `98187572`, `#1178` `a47548ea`, `#1179` `5bd095fc`, `#1180`) and can be reverted cleanly with `git revert -m 1 <merge-sha>` without touching frozen historical artifacts.
