# Phase 13 — Research, Scope-009 Decision & Disposition Backlog

- **Active Authority Baseline (`origin/main` `78bac5be`):** `74` active keys (`2` V1 on `57eee207` + `72` V2 on `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`, [`AUTHORITY_V2.scope-008.json`](adoption/v2/AUTHORITY_V2.scope-008.json))
- **Active Delegation Governance:** Native Antigravity orchestration (`THREE_ANTI_KNOWLEDGE_ACTIVATION.md`), paired independent `gemini-4-carbon-high` `PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW` under Two-PR `AUTHORITY_V2` sequence (`Adoption PR A` -> `Base-Move PR B`)
- **Companion Docs:** [Master Plan (72 tasks)](PHASE_13_MASTER_IMPLEMENTATION_PLAN.md) · [Domain Gap Audit](PHASE_13_DOMAIN_GAP_AUDIT.md) · [Chart Coverage Matrix](PHASE_13_CHART_COVERAGE_MATRIX.md) · [Tết 2027 Priority Cohort](PHASE_13_TET_2027_PRIORITY_COHORT.md) · [Evaluation & Exit Criteria](PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md)

---

## 1. Owner Delegation Registration (`OD-DEL-CARBON-PHASE13-01` — `P13B-01`)

Before any Scope-009 contract enters `AUTHORITY_V2`, Wave 13B (`P13B-01`) must:
1. Record a real written Owner delegation comment on GitHub Issue [`#1149`](https://github.com/hptbee/b3_tuvi/issues/1149) establishing `OD-DEL-CARBON-PHASE13-01` (`OWNER-DELEGATION-2026-12-30`), explicitly scoped to the `5` narrow Scope-009 domain contracts below and **explicitly excluding** all non-delegable external holds in Section 3.
2. Register `OWNER-DELEGATION-2026-12-30` verbatim in [`backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`](../../backend/src/knowledge/semantics/domainContracts/delegatedDecision.js) and [`docs/planning/adoption/OD-DEL-CARBON-PHASE13-01.decision.md`](adoption/OD-DEL-CARBON-PHASE10-01.decision.md) *(new file to be created in `P13B-01`, mirroring `OD-DEL-CARBON-PHASE10-01.decision.md`)*.
3. Enforce strict Two-PR separation:
   - **Scope-009 Adoption PR A (`P13B-07`):** Adds `AUTHORITY_V2.scope-009.json`, `*.ai-delegated.v2.json`, decision contracts, specs, paired distinct-`AGENT_ID` `PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW` records, and append-only `adoptionPins.v2.json` — **leaving `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged** (`0` runtime activation, `0` automatic releases).
   - **Scope-009 Base-Move PR B (`P13B-08`):** After Adoption PR A merges to `main`, advances `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../backend/src/knowledge/v3Release/v3Runtime.js) to the Adoption PR A merge commit, verifies exact allowed/denied keys before and after, and keeps `claimedReleasedDelta: 0` (editorial releases happen only in subsequent governed Waves 13C–13G with fresh `b3-release-policy/3` reviews).

---

## 2. Five Narrow Scope-009 Candidate Contracts (`P13B-02`..`P13B-06`)

Every contract below must undergo independent `PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW` by two distinct `gemini-4-carbon-high` sessions (`AGENT_ID` regex `/^a[0-9a-f]{16}$/`) and may be **ADOPTED (narrow)**, **NARROWED**, **DEFERRED**, or **REJECTED** honestly based on primary-source evidence:

| # | Contract ID | Scope & Unblocked Assets | Mandatory Fail-Closed Boundaries & Counterexamples | Dependent Phase 13 Waves |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **`MDC-SCOPE009-FORM/1`** | Bounded Category-C Scope-006 formation rulings (`OD-S6-HOIHOP-01`, `OD-S6-PREFACE-BREAKERS-01`, `OD-S6-BARE-LOC-01`, `OD-S6-MULTI-SCHOOL-CONTESTED-01`, `OD-S6-COMBO19-ANCHOR-01`) covering up to `13` formations (`tai_loc_giap_ma:1`, `combo_01`, `combo_03`, `combo_19`, `combo_27`, `combo_05`, `combo_11`, `combo_15`, `combo_38`, `combo_25`, `dinggui-01`, `dinggui-25`, `dingfu-02`) paired with `NEON-P5C-01..05` | `CONV-CHIEU-ZONE` & `CONV-HOP-CHIEU-ZONE` stay `UNAPPROVED`; breaking `undefined_set` clauses (`combo_01`, `combo_27`, `dinggui-01`) stay fail-closed (forbidding fabricated 7-star sets); `winner: null`, `netting: false`, `scoring: 'NONE'` on contested multi-school peers; `D-5` borrowing stays `BLOCKED`; historical `FD-P57`/`FD-P58`/`FREL-01` byte-identical | **13G, 13H, 13J** |
| **2** | **`MDC-LEVELC-MAJOR/2`** | Extends `MDC-LEVELC-MAJOR/1` (mirroring proven `MDC-LEVELC/2` for supporting stars) to allow `derived_fallback` on the `8` derived major cells strictly when `explicitResults.length > 0 && explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')` | **Never** emits `derived_fallback` on `EXCLUDED`, `undetermined`, or `not_evaluable`; keeps `formation_peer` non-suppressing; requires concise clean-room complement revision on any `:1` derived major card sharing a cell with explicit co-host clauses; unlocks already-approved `P2:thien_phu:phu_the:2` cleanly | **13E, 13J** |
| **3** | **`MDC-MENH-RULE-E-NONNET/1`** | Bounded non-netted side-by-side serving channel for Mệnh Rule-E `CONTESTED` clauses (`P2M3:pha_quan:menh:25..28` & `M3:menh:that_sat:02`; `1,295` dev-10k Mệnh placements), aligning with `MDC-CO1-NONNET/1` without mutating Mệnh `D8A-SOLO` isolation | Strictly `scoring: 'NONE'`, `netting: false`, `winner: null`; both competing classical polarities/clauses remain disclosed side-by-side; Mệnh `D8A-SOLO` & `OD-PP-1` rejected units (`pha_quan:menh:{04a,05,07,12,14}`) stay untouched & fail-closed | **13C, 13J** |
| **4** | **`MDC-P2BR-DN-EXT/1`** | Narrow day/night anchor clarifications strictly for unambiguous `Tý (1)` / `Ngọ (7)` `DN-AGREE/1` cases and explicit `Tý`/`Ngọ` branch clauses in `Tài Bạch` / `Quan Lộc` / `Phu Thê` | **Strictly preserves `DN_BOUNDARY_OPEN` fail-closed across ALL `10` intermediate hours (`2, 3, 4, 5, 6, 8, 9, 10, 11, 12`)** and preserves `DN_GRADE_DISAGREE` fail-closed; zero relaxation of `DN-AGREE/1` intermediate-hour uncertainty | **13E** |
| **5** | **`MDC-CT13-06-J1/1`** | Authorizes bounded P2 encoding strictly from **locally captured, SHA-256-pinned `J1` `iztro` excerpts** ([`qa-assistants-excerpt.txt`](../knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt) & [`juan1-fawei-excerpt.txt`](../knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt), `~10–18` supporting/contextual units) | **Explicitly keeps locally absent `J1 問天梁` (`that_sat:dien_trach`, `tham_lang:tat_ach`, `thien_luong:tat_ach`) BLOCKED** (`J1_THIEN_LUONG_QA_MISSING_LOCALLY`); `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `0` *Tân Biên* text | **13F** |

---

## 3. Non-Delegable External Holds Explicitly Preserved (`P13B-06` & All Waves)

The following **9 external holds** + **4 governance/deferred boundaries** are **OUT OF SCOPE for AI delegation** and MUST remain strictly fail-closed across all `72` tasks of Phase 13:

| Hold ID | Class | Locked Boundary |
| :--- | :--- | :--- |
| **`Q-BR-01a`** | Classical brightness dispute (`閑`) | `OVERLAY_PENDING_QBR01A` / `OVERLAY_ONLY` seats stay fail-closed |
| **`DN_BOUNDARY_OPEN` (`10` hours)** | Classical Thái Dương day/night boundary | All `10` intermediate birth hours (`Sửu..Tỵ`, `Mùi..Hợi`) stay `UNRESOLVED` |
| **`OD-SUPBR-EXT-01`** | Supporting brightness table | `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` brightness stays `BRIGHTNESS_UNAPPROVED` |
| **`OD-SUP-KV-01`** | Supporting co-host impossibility | `thien_khoi` + `thien_viet` stay barred in `SUPGRP_NEVER_COHOST_PAIRS` |
| **`OD-SUP-QUANTITY-01`** | Classical quantity threshold | Unbounded `諸吉星` / `吉星多` / `更多` clauses stay fail-closed |
| **`B3-ADJ-v1-016`** | Rejected opposite-palace rule | Remains `REJECT` / fail-closed (no unsupported school substitution) |
| **`GATE-PLATE-NAJ-03`** | Paleographic woodblock verification | `27` Ming `W1` supporting NAJ restorations stay blocked (`expertVerified: false`) |
| **`OD-RIGHTS-WIKISOURCE-02`** | Publication rights clearance | `23` Qing Wikisource `WS1`/`WS2` `RIGHTS_GATED` supporting cells stay `WITHHELD` |
| **`OD-SRC-TB-01`** | *Tân Biên* copyright / clean-room rule | Zero new *Tân Biên* prose committed since `2026-11-14`; `LEVEL_C` remains 100% clean-room |
| **`GATE-HIST-AUTH-04` / `sourceAuthentication` / `rights` / `expertVerified`** | Historical provenance & expert sign-off | Always reported honestly as `UNRESOLVED` / `false`; never fabricated |
| **Local `J1 問天梁` & Print Casebooks** | Missing local primary text | `3` J1-Thiên-Lương major cells & human casebook sign-off stay honestly pending |
| **`Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005`** | Owner-deferred infrastructure | Remain `DEFERRED`; packaging tests reported `NOT_RUN — Docker DEFERRED` |

---

## 4. Authorized Multi-Source Research Queue (`P13F-04` & `P13G-06`)

1. **Local `J1` Excerpts (`P13F-01..02`):** Audit every candidate clause in `docs/knowledge/research/knowledge-first-batch-9/qa-assistants-excerpt.txt` and `juan1-fawei-excerpt.txt` (`~10–18` units), recording exact line span, LF SHA-256, school, polarity, negative controls, and `ENGINE_CAST` reachability.
2. **Conservative `van_khuc:tai_bach:5..6` Assessment (`P13F-03`):** Re-examine `J2:654` excluding the `VH-B2-04` `家忌` scribal-corrupt phrase (which caused honest rejection of `:3..:4` in Phase 12C); author `:5..:6` ONLY if clean non-`家忌` limbs are independently source-grounded and reachable, otherwise record honest `NO_CLEAN_SUCCESSOR_WITHOUT_SCRIBAL_RULING`.
3. **Stretch Classical Formation Research (`42 -> 50`, `P13G-06`):** Audit locally pinned `catalogV1.js` / `catalogW1Ext.js` / Ming `W1` transcriptions for up to `8` additional pure-source classical formations that require zero unapproved conventions beyond Scope-009.
4. **Honest Source-Gap Acquisition Backlog (`P13F-04`):** Document exact missing editions (`J1 問天梁`, *Trung Châu* print, *Khâm Thiên* manuals, *Tử Vi Nghiệm Lý*, Ming `J6` casebooks) ranked by distinct empty-chart impact for future Owner acquisition without fabricating local text.

---

## 5. Complete Disposition Inventory: `23` `WITHHELD` + `6` Released-But-Unservable Units (Wave 13J)

### 5.1 All `23` `WITHHELD` V3 Units on `78bac5be` (`0` `publicContent`)

| Category | Count | Exact `unitId`s | Phase 13 Planned Disposition | Owning Task |
| :--- | ---: | :--- | :--- | :--- |
| **Permanently superseded / rejected (`OD-PP-1` & pre-P10)** | `7` | `P2M3:pha_quan:menh:{04a,05,07,12,14}`, `P2:cu_mon:tu_tuc:1`, `P2:loc_ton:dien_trach:1` | **PERMANENT_WITHHELD_PRESERVED** (immutable ledger history) | `P13J-03` |
| **Already superseded by clean P11B/P12B/P12C successors** | `8` | `P2:cu_mon:tat_ach:2` (`:3`), `P2:cu_mon:quan_loc:5`, `P2:thien_phu:phuc_duc:3`, `P2:thai_duong:phuc_duc:6`, `P2:cu_mon:phuc_duc:4`, `P2:thien_co:phuc_duc:4`, `P2:loc_ton:tu_tuc:2` (`:3`), `P2:linh_tinh:phuc_duc:3` (`:4`) | **PERMANENT_WITHHELD_SUPERSEDED** (verify 1-to-1 successor traceability) | `P13J-03` |
| **Already approved, held by `MDC-LEVELC-MAJOR/1` F1 guard** | `1` | `P2:thien_phu:phu_the:2` | **UNLOCK_POST_SCOPE009** via `MDC-LEVELC-MAJOR/2` (`derived_fallback`) | `P13E-01`, `P13J-01` |
| **Category-C Scope-006 formation (`dingfu-03`)** | `1` | `P3:formation:tai_loc_giap_ma:1` | **UNLOCK_POST_SCOPE009** via `MDC-SCOPE009-FORM/1` (`OD-S6-BARE-LOC-01` + `NEON-P5C-05`) | `P13G-02`, `P13J-01` |
| **Phase 11B major rejections without successors yet** | `4` | `P2:liem_trinh:tai_bach:4`, `P2:liem_trinh:tai_bach:6`, `P2:thien_co:quan_loc:5`, `P2:thai_duong:phu_the:3` | **RE-AUDIT & CLEAN SUCCESSOR OR HONEST HOLD** (fresh `b3-release-policy/3` if re-authored) | `P13J-02` |
| **Phase 12C supporting rejections (`家忌` scribal hold)** | `2` | `P2:van_khuc:tai_bach:3`, `P2:van_khuc:tai_bach:4` | **CONSERVATIVE FAIL-CLOSED ASSESSMENT** (`:5..:6` only if clean non-`家忌` limbs exist) | `P13F-03`, `P13J-02` |
| **Total `WITHHELD`** | **`23`** | `100%` accounted (`0` untracked) | Immutable historical records never deleted or overwritten | `P13J-04` |

### 5.2 All `6` `RELEASED`-But-Unservable Units on `78bac5be` (`1,593 - 1,587 = 6`)

| `unitId` | Current Live Blocker | Phase 13 Disposition | Owning Task |
| :--- | :--- | :--- | :--- |
| `P2M3:pha_quan:menh:25` | Mệnh Rule-E `CONTESTED` | **UNLOCK_POST_SCOPE009** (`MDC-MENH-RULE-E-NONNET/1`) | `P13C-04`, `P13J-01` |
| `P2M3:pha_quan:menh:26` | Mệnh Rule-E `CONTESTED` | **UNLOCK_POST_SCOPE009** (`MDC-MENH-RULE-E-NONNET/1`) | `P13C-04`, `P13J-01` |
| `P2M3:pha_quan:menh:27` | Mệnh Rule-E `CONTESTED` | **UNLOCK_POST_SCOPE009** (`MDC-MENH-RULE-E-NONNET/1`) | `P13C-04`, `P13J-01` |
| `P2M3:pha_quan:menh:28` | Mệnh Rule-E `CONTESTED` | **UNLOCK_POST_SCOPE009** (`MDC-MENH-RULE-E-NONNET/1`) | `P13C-04`, `P13J-01` |
| `M3:menh:that_sat:02` | Mệnh Rule-E `CONTESTED` (dragged by `that_sat:03a` `d1Brightness.js:166`) | **UNLOCK_POST_SCOPE009** (`MDC-MENH-RULE-E-NONNET/1`) | `P13C-04`, `P13J-01` |
| `M3:menh:thai_duong:02a` | Allowlisted dead (`DN_BOUNDARY_OPEN` / `Q-BR-01a` seat overlap) | **AUDIT & HONESTLY PRESERVE ALLOWLISTED DEAD** unless `Tý`/`Ngọ` anchor witness proves lawful reachability | `P13J-01` |
