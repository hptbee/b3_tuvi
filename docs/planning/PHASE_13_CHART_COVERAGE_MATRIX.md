# Phase 13 — Chart Coverage Matrix & Multi-Tier Measurement Standard

- **Canonical Baseline (`origin/main`):** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (`1,616` registered / `1,593` `RELEASED` / `23` `WITHHELD` / `1,587` `SERVED`; `74` active `AUTHORITY_V2` keys)
- **Companion Docs:** [Master Plan (72 tasks)](PHASE_13_MASTER_IMPLEMENTATION_PLAN.md) · [Domain Gap Audit](PHASE_13_DOMAIN_GAP_AUDIT.md) · [Tết 2027 Priority Cohort](PHASE_13_TET_2027_PRIORITY_COHORT.md) · [Research & Decision Backlog](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md) · [Evaluation & Exit Criteria](PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md)

---

## 1. Non-Gamed Meaningful Palace Coverage Taxonomy (`P13A-03`)

To prevent coverage inflation (for example, counting a generic `LEVEL_C` supporting card as equivalent to a classical explicit major-star reading), Phase 13 defines **four strictly separated, non-overlapping coverage tiers** plus a **dedicated `thanHostPalace` (`Cung Thân`) axis**:

| Tier Code | Definition | Source & Governance Basis | Allowed in Headline "Meaningful Explicit Coverage"? | Anti-Gaming Guard |
| :--- | :--- | :--- | :--- | :--- |
| **`TIER_1A`** | **Explicit Major-Star Palace Reading (`MAJ_EXP`)** | Classical `J2` / `M3` / `P2` explicit unit (`regime === 'explicit_rule'`, `undetermined === false`) | **YES** (primary headline denominator: `14` major placements/chart) | Never diluted by `undetermined: true` peers or `LEVEL_C` fallback |
| **`TIER_1B`** | **Explicit Supporting-Star Palace Reading (`SUP_EXP`)** | Classical `J2` / bounded `J1` explicit supporting unit (`regime === 'explicit_rule'`, `undetermined === false`) | **YES — reported separately from `TIER_1A`** (never blended into major-star %) | Must preserve `0` overlap with `TIER_3` derived fallback |
| **`TIER_1C`** | **Released Classical Formation (`P3:formation:*`)** | Governed `formation_peer` attached to exact anchor palace (`undetermined === false`) | **YES — reported separately** (formation-only palace hits tracked distinctly from `TIER_1A`) | Never double-counted across multiple stars inside the same anchor palace |
| **`TIER_1`** | **Union of `TIER_1A ∪ TIER_1B ∪ TIER_1C` per Palace** | Palace has `>= 1` clean explicit major, explicit supporting, or released formation reading | **YES — always accompanied by its exact `1A / 1B / 1C` decomposition** | Never reported as an opaque single scalar without `1A/1B/1C` components |
| **`TIER_2`** | **Controlled Derived Major Reading (`MDC-LEVELC-MAJOR/1..2`)** | `8` derived major cells (`regime === 'derived_rule'` or post-Scope-009 `derived_fallback`) | **NO** — tracked in its own tier (`Overall Clean = TIER_1A + TIER_1C_major + TIER_2`) | Explicit vs derived delta always separated (`explicit` vs `derived`) |
| **`TIER_3`** | **Controlled Derived Supporting Card (`LEVEL_C` / `MDC-LEVELC/2`)** | `847` clean-room supporting cards (`derived_rule` / `derived_fallback`, `<= 599w`) | **NO** — tracked purely for supporting completeness & Dice-repetition quality | Never counted as "chart unlocked" or "empty chart resolved" |
| **`TIER_4`** | **Structural Synthesis & Cross-Palace Geometry (`D4`/`D5`/`D7`)** | `NHAT_LUC_1_6`, `KHI_SO_VI_1_9`, VCD `D5` geometry, 6 cross-palace journeys | **NO** — tracked as synthesis/journey completeness, never as P2 prose coverage | `D5-S2` borrowing stays `BLOCKED`; `scoring: 'NONE'`, `netting: false`, `winner: null` |
| **`thanHostPalace`** | **Dedicated `Cung Thân` Host-Palace Coverage Metric** | Tracks `TIER_1A / 1B / 1C / 2 / 4` specifically on whichever of the `6` `Thân cư` host palaces (`menh`, `phuc_duc`, `quan_loc`, `thien_di`, `tai_bach`, `phu_the`) holds `Thân` on each chart | **Tracked as an independent first-class axis** across all 5 evaluation corpora | Never conflates `Thân` geometry with unsourced `AM-BODY` prose |

---

## 2. Investigation & Closure of `1,683 -> 1,681` Measurement Drift (`P13A-02`)

Between Phase 11 (`CURRENT_STATUS.md` `402c9274`) and Phase 12 (`78bac5be`), two different ad-hoc snapshots of the `1,728`-chart grid (`1984..1995` × `12` months × `day=15` × `12` hours) reported:
- **Phase 11 (`11B`):** `1,683 / 1,728` (`97.40%`) charts with `>= 1` clean hit (`5,302 / 24,192` = `21.92%`).
- **Phase 12 (`12B`/`12C`):** `1,681 / 1,728` (`97.28%`) charts with `>= 1` hit (`5,381 / 24,192` = `22.24%` on alternating-gender grid; `5,368 / 24,192` = `22.19%` on `gender=1`; strictly `undetermined=false`: `4,889 / 24,192` = `20.21%`).

**Wave 13A (`P13A-02`) Mandatory Proof:**
1. Replay exact Phase 11 (`402c9274`) vs Phase 12 (`78bac5be`) on **identical pinned gender/hour/calendar parameters** (`gender=1`, `gender=-1`, and `alternating`) using ONE canonical deterministic script.
2. Prove whether the `2`-chart delta (`1,683 -> 1,681`) is 100% caused by (a) grid parameterization mismatch (gender alternation vs fixed `gender=1`, or `undetermined=false` vs `availability==='released'`), OR (b) an honest newly-added Phase 12B unit introducing a `not_evaluable` sibling peer (`clean -> undetermined_peer`) on 2 charts, OR (c) any real regression.
3. Freeze the exact `1,728`-chart grid manifest and SHA-256 vector so zero ad-hoc parameterization drift can ever recur.

---

## 3. Baseline Multi-Corpus Inventory & Phase 13 Scaling Architecture

| Corpus / Benchmark | Size | Distinct Groups / Strata | Purpose in Phase 13 | Overlap Policy |
| :--- | ---: | :--- | :--- | :--- |
| **Phase 10 Fixed Dev Corpus (`dev10k`)** | `10,000` charts (`140,000` major slots) | `9,934` natal groups, `144/144` layouts | Primary paired longitudinal baseline (`Phase 8 -> 9 -> 10 -> 12 -> 13`) | Development / diagnostic corpus |
| **Phase 10 Sealed Holdout (`holdout2.4k`)** | `2,400` charts (`33,600` major slots) | `2,396` natal groups, `288/288` layout×gender | Historical longitudinal comparison (**single final replay in Wave 13L only**) | 4-way zero overlap (`Phase 8`, `Phase 9`, witnesses, Tết) |
| **Tết Đinh Mùi 2027 P0 Cohort (`tet624`)** | `624` inputs + `96` controls (`8,736` major slots) | `338` distinct natal groups (`2027-01-30..02-11` UTC+7) | Priority user-facing cohort (Wave 13D + Wave 13L) | Excluded from all holdouts |
| **Tết 2027 Legacy Window (`tet168`)** | `168` `COMPUTED` inputs (`2,352` major slots) | `2027-02-06..2027-02-12` (exact Phase 11/12 match) | Continuity check against Phase 11 (`449`) & Phase 12 (`461`) | Subset of Tết + 1 control day |
| **Pinned `1,728`-Chart Grid (`grid1728`)** | `1,728` charts (`24,192` major slots) | `1984..1995` × `12` months × `day=15` × `12` hours | Fast per-wave regression sentinel & `1,683 -> 1,681` drift closure | Development sentinel |
| **Phase 13 Large-Scale Benchmark (`bench50k`)** | **`50,000` charts** (`700,000` major slots; **stretch `100,000`**) | Stratified across years `1900..2199`, all `12` hours, `2` genders, leap/Tết/Lập Xuân, `144/144` layouts | Sharded, resumable high-power measurement (`P13A-04` -> `P13L-01`) with checkpoint digests & worker pool | Zero overlap with Phase 10 & Phase 13 sealed holdouts |
| **Fresh Sealed Phase 13 Holdout (`holdout3k`)** | **`3,000` unseen charts** (`42,000` major slots) | Stratified by gender, era, hour, stem, branch, Cục, `144/144` layouts | **Primary Phase 13 statistical exit gate (single final replay in Wave 13L ONLY!)** | **Strict 5-way zero normalized-group overlap** (`Phase 8`, `Phase 9`, `Phase 10 holdout`, `tet624+controls`, `bench50k` & curated witnesses) |

---

## 4. Per-Palace Baseline Matrix (Phase 10H Dev-10k Reference -> Phase 13A Live Refresh)

Phase 10H (`0b0e8a86`) verified the exact 12-palace distribution on `dev10k` (`140,000` major slots). Wave 13A (`P13A-01` & `P13A-06`) will freeze the exact post-Phase-12 (`78bac5be`, `+54` released units since Phase 11 / `+129` since Phase 10H) starting numbers alongside `TIER_1A/1B/1C/2/3/4` and `thanHostPalace`.

| Palace | Dev-10k Attempted | Phase 10H Clean (`Explicit`) | Phase 10H `not_evaluable` | Phase 10H Undet Peers | Derived Major Cells (`8` total) | Phase 13 Primary Unlocking Waves |
| :--- | ---: | ---: | ---: | ---: | :--- | :--- |
| **`menh`** | `11,606` | `3,236` (`2,211`) | `2,868` | `2,386` | `0` | **13B/13C** (Rule-E non-net `1,295`), **13E** (branch+stem pure-`J2`), **13G** (Cat-C formations) |
| **`tai_bach`** | `11,602` | `2,503` (`1,707`) | `4,886` | `71` | `1` (`that_sat:tai_bach:1`) | **13C** (`CO1-NONNET` + `tham_lang` `BR-MV`), **13E** (`LEVELC-MAJOR/2` + `J2`), **13F** (`van_khuc` `:5..:6`), **13G** (`tai_loc_giap_ma:1`, `dingfu-02`) |
| **`quan_loc`** | `11,576` | `2,655` (`1,723`) | `2,867` | `29` | `1` (`thien_dong:quan_loc:1`) | **13C** (`CO1-NONNET`), **13E** (`LEVELC-MAJOR/2` + `J2`), **13G** (Cat-C formations), **13J** (`thien_co:quan_loc:5`) |
| **`phu_the`** | `11,743` | `2,584` (`1,747`) | `3,963` | `14` | `1` (`thien_phu:phu_the:1`) | **13E** (unlock already-approved `thien_phu:phu_the:2` + `J2`), **13C** (`CO1-NONNET`), **13J** (`thai_duong:phu_the:3`) |
| **`phuc_duc`** | `11,723` | `2,423` (`1,603`) | `2,419` | `0` | `1` (`thien_luong:phuc_duc:1`) | **13E** (`LEVELC-MAJOR/2` + pure-`J2`), **13D** (Tết 2027), **13H** (`Phu Thê–Phúc Đức`, `Tử Tức–Phúc Đức`) |
| **`tu_tuc`** | `11,771` | `995` (`995`) | `3,205` | `39` | `0` | **13C** (`CO1-NONNET`), **13D** (Tết 2027), **13E** (`Tử Tức` pure-`J2` wave), **13F** (`J1` Q&A) |
| **`dien_trach`** | `11,584` | `2,544` (`1,322`) | `2,969` | `17` | `1` (`that_sat:dien_trach:1`) | **13C** (`CO1-NONNET` + `tham_lang`), **13E** (`LEVELC-MAJOR/2` + pure-`J2`), **13H** (`Tài Bạch–Điền Trạch`) |
| **`thien_di`** | `11,720` | `2,866` (`2,041`) | `2,867` | `0` | `1` (`thien_phu:thien_di:1`) | **13E** (`LEVELC-MAJOR/2` + pure-`J2`), **13H** (`Quan Lộc–Thiên Di`, `Mệnh–Tài–Quan–Di`) |
| **`tat_ach`** | `11,656` | `3,381` (`1,370`) | `3,547` | `215` | `2` (`tham_lang:tat_ach:1`, `thien_luong:tat_ach:1`) | **13C** (`CO1-NONNET`), **13E** (`LEVELC-MAJOR/2` + pure-`J2`, strict `OD-INTERP-01/02` non-certainty) |
| **`phu_mau`** | `11,673` | `963` (`963`) | `2,113` | `0` | `0` | **13C** (`CO1-NONNET`), **13E** (pure-`J2` remaining-6 wave) |
| **`huynh_de`** | `11,702` | `1,090` (`1,090`) | `3,761` | `0` | `0` | **13C** (`CO1-NONNET` + `tham_lang` `BR-MV`), **13E** (pure-`J2` remaining-6 wave) |
| **`no_boc`** | `11,644` | `1,326` (`1,326`) | `3,572` | `51` | `0` | **13C** (`CO1-NONNET`), **13E** (pure-`J2` remaining-6 wave) |
| **Total (`12` palaces)** | **`140,000`** | **`26,566` (`18,098`)** | **`39,037`** | **`2,822`** | **`8` derived major cells** | **All `12` palaces + `thanHostPalace` tracked per wave** |

---

## 5. Inventory Growth Targets Across Strata (Honest Authority-Bounded Accounting)

| Stratum | Phase 12 Live (`78bac5be`) | Phase 13 Planned Range | Authority / Editorial Requirement |
| :--- | ---: | :--- | :--- |
| **`MAJ_EXP`** | `487` | `+60` to `+120` net released (clean-slate `:N` `CO1-NONNET`, Mệnh branch+stem, `8` derived co-hosts, remaining pure-`J2`, `4` Phase 11B successors) | `CO1-NONNET` (`0` new keys) + Scope-009 (`MDC-LEVELC-MAJOR/2`, `MDC-MENH-RULE-E-NONNET/1`, `MDC-P2BR-DN-EXT/1`) + `b3-release-policy/3` |
| **`SUP_EXP`** | `230` | `+10` to `+20` net released (`J1` `qa-assistants` + *Phát Vi Luận* + conservative `van_khuc:tai_bach:5..6` assessment) | `MDC-CT13-06-J1/1` (Scope-009) + `b3-release-policy/3`; preserves all non-delegable holds |
| **`FORMATION`** | `29` (`10` visible in synthesis!) | **`42`** (all `13` Cat-C Scope-006 released; **stretch `50`** via classical formation research) & **`100%` (`42/42`) bound in `releasedSynthesisSections.js`** | `MDC-SCOPE009-FORM/1` + `NEON-P5C-01..05` + `b3-release-policy/3` |
| **`LEVEL_C` High-Dice Pairs (`Dice >= 0.80`)** | `3,132` (`847` cards) | **`<= 1,482`** (`-1,650` via `REVISIONS-86..90`, `300` cards across `25` `66`-pair families; **optional Batch 6 `REVISIONS-91` -> `<= 1,152`**) | `0` new authority keys; `100%` independent `gemini-4-carbon-high` editorial review |
| **`SERVED` / `RELEASED` Deficit** | `6` (`1,593 - 1,587`) | `<= 1` (`4` `pha_quan:menh:25..28` + `1` `that_sat:02` unlocked post-Rule-E; `thai_duong:02a` honestly documented if `DN_BOUNDARY_OPEN` remains closed) | `MDC-MENH-RULE-E-NONNET/1` (Scope-009) |
