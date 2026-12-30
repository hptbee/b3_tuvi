# Phase 13 — Evaluation Protocol, Quality Benchmarks & Exit Criteria

- **Campaign Baseline (`origin/main`):** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (`1,616` registered / `1,593` `RELEASED` / `23` `WITHHELD` / `1,587` `SERVED`; `74` active `AUTHORITY_V2` keys; `0` prose-hygiene offenders; `3,132` `LEVEL_C` high-Dice pairs)
- **Companion Docs:** [Master Plan (72 tasks)](PHASE_13_MASTER_IMPLEMENTATION_PLAN.md) · [Domain Gap Audit](PHASE_13_DOMAIN_GAP_AUDIT.md) · [Chart Coverage Matrix](PHASE_13_CHART_COVERAGE_MATRIX.md) · [Tết 2027 Priority Cohort](PHASE_13_TET_2027_PRIORITY_COHORT.md) · [Research & Decision Backlog](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md)

---

## 1. Multi-Cohort Evaluation Architecture (Frozen Before Any Wave 13B–13K Edits)

Every quantitative Phase 13 claim MUST be backed by deterministic, reproducible scripts executing across **six distinct evaluation corpora**, with strict separation between development/monitoring suites and sealed holdouts:

| # | Cohort | Volume | When Executed | Primary Purpose |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Phase 10 Fixed Dev Corpus (`dev10k`)** | `10,000` charts (`140,000` major slots) | Wave 13A baseline, post-wave checkpoints (13C/13E/13G), Wave 13L final | Comparable longitudinal progression (`Phase 8 -> 9 -> 10 -> 12 -> 13`) & iterative marginal-coverage recomputation |
| **2** | **Tết Đinh Mùi 2027 P0 Cohort (`tet624` + `96` controls)** | `624` inputs (`338` distinct natal groups) + `96` adjacent controls | Wave 13A baseline, Wave 13D checkpoint, Wave 13L final | Dedicated P0 reader cohort (per-date, per-hour, male vs female, 7 key palaces, Giao Thừa & `E-4b` boundaries) |
| **3** | **Tết 2027 Legacy Window (`tet168`)** | `168` `COMPUTED` inputs (`2,352` slots) | Wave 13A baseline, Wave 13L final | Direct Phase 11 (`449`) -> Phase 12 (`461`) -> Phase 13 continuity |
| **4** | **Pinned `1,728`-Chart Grid (`grid1728`)** | `1,728` charts (`24,192` slots) | Wave 13A drift closure (`1,683 -> 1,681`), every release wave, Wave 13L final | Fast zero-regression sentinel & payload-size sweep (`<= 256 KiB` cap) |
| **5** | **Phase 13 Sharded Benchmark (`bench50k`)** | **`50,000` charts** (`700,000` major slots; **stretch `100,000`**) | Wave 13A baseline & Wave 13L final | High-precision multi-tier (`TIER_1A/1B/1C/2/3/4` + `thanHostPalace`) & rare-formation power benchmark |
| **6** | **Sealed Holdouts (`holdout2.4k` + fresh `holdout3k`)** | `2,400` (Phase 10) + **`3,000` fresh Phase 13** (`42,000` major slots, strict **5-way zero overlap**) | **SINGLE FINAL REPLAY IN WAVE 13L ONLY** (`SEALED_FOR_PHASE_13L_ONLY`) | Unbiased primary statistical exit gate (`95%` confidence intervals clustered by normalized natal group) |

### Anti-Contamination Rules for Sealed Holdouts
- `holdout3k` (`3,000` charts) is generated and hash-committed in Wave 13A (`P13A-05`) with verified **5-way zero normalized-natal-group overlap** against: (1) Phase 8 `10k` corpus, (2) Phase 9 `2.4k` holdout, (3) Phase 10 `2.4k` holdout, (4) Tết 2027 `624+96` cohort & curated witnesses, and (5) Phase 13 `50k`/`100k` benchmark.
- Neither `holdout2.4k` nor `holdout3k` may be read, tuned against, or inspected during Waves 13B–13K. Any accidental contamination invalidates the manifest and forces a fresh uninspected regeneration before Wave 13L.

---

## 2. Comparable Phase 10 -> 11 -> 12 -> 13 Tracking Matrix

Wave 13L (`P13L-05`) produces the complete side-by-side table across all four phases on identical denominators:

| Metric | Phase 10H (`0b0e8a86`) | Phase 11 (`402c9274`) | Phase 12 (`78bac5be`) | Phase 13 Target (Hard Gate vs Stretch) |
| :--- | ---: | ---: | ---: | :--- |
| **Registered / `RELEASED` / `WITHHELD`** | `1,474 / 1,464 / 10` | `1,560 / 1,539 / 21` | `1,616 / 1,593 / 23` | Hard: `0` unauthorized releases, `0` `WITHHELD` `publicContent` leaks |
| **`SERVED` / Unservable Deficit** | `1,458` (`6` deficit) | `1,533` (`6` deficit) | `1,587` (`6` deficit) | Hard: `<= 2` deficit (`5` unlocked post-Rule-E; `thai_duong:02a` documented) |
| **Active `AUTHORITY_V2` Keys** | `74` (`a4d1dd91`) | `74` (`a4d1dd91`) | `74` (`a4d1dd91`) | Bounded Scope-009 subset only (`Adoption PR A -> Base-Move PR B`) |
| **Released `P3:formation:*` Units** | `28` | `28` | `29` (`10` bound in synthesis!) | Hard: **`>= 40` (target `42` Cat-C closure)** & **`100%` bound in synthesis**; Stretch: **`50`** |
| **`LEVEL_C` High-Dice Pairs (`>= 0.80`)** | `~3,792` | `3,462` | `3,132` | Hard: **`<= 1,500`** (`REVISIONS-86..90` -> **`1,482`**); Stretch: **`<= 1,200`** (`REVISIONS-91` -> `1,152`) |
| **Prose Hygiene (`--strict`)** | `0` offenders | `0` offenders | `0` offenders | Hard: **`0` offenders**, `0` raw Hán, `0` internal codes, `0` Rule G |
| **Dual-Major Symmetry (`24` pairs)** | `24 / 24` | `24 / 24` | `24 / 24` | Hard: **`24 / 24`** (`0` asymmetric, `0` unreleased) |
| **Dev-10k Clean / Explicit / `not_evaluable`** | `26,566 / 18,098 / 39,037` | *(measured in 13A)* | *(frozen in 13A)* | Hard: strictly positive explicit & `TIER_1` gains, `0` clean losses, net `not_evaluable` reduction |
| **Sealed Holdout (`holdout3k`) Joint Gate** | `PASS` (`holdout2.4k`) | — | — | Hard: **`jointImprovementClaimAllowed: true`** (lower 95% CI `> 0` on `TIER_1A` explicit & Priority-4, upper 95% CI `< 0` or zero-regression on `not_evaluable`, `0` losses across all `12` palaces + `thanHostPalace`, `0` errors) |
| **Tết 2027 (`624` inputs / `338` groups)** | `1,664` clean (`15` empty groups) | *(168-grid: `449`)* | *(168-grid: `461`)* | Hard: `0` losses across `8,736` slots, `>= 50%` remaining empty groups unlocked, female/7-palace gains verified, `E-4b` intact |

---

## 3. Hard Exit Gates vs Stretch Targets (`P13L-01`..`P13L-10`)

### 3.1 Mandatory Hard Exit Gates (ALL Must Pass for Phase 13 Campaign Closure)
1. **Zero-Regression Structural & Release Integrity:**
   - `node backend/scripts/buildV3Release.mjs --check` **PASS**
   - `node scripts/release/check-star-ledger.mjs` **PASS** (`0` `req_*` fabrications)
   - `node scripts/release/check-v3-prose-hygiene.mjs --strict` **PASS** (`offenders = 0`, `0` `WITHHELD` `publicContent`)
   - `node scripts/release/check-v3-reachability.mjs --strict` **PASS** (`24/24` dual-major symmetry, `0` non-allowlisted dead, `0` shadowed `LEVEL_C`)
   - `verify:authority-contract` **PASS** (`AUTHORITY_V2` append-only pins, immutable history, `0` weakened non-delegable external holds)
2. **Zero-Regression Paired Evaluation & Statistical Significance (`P13L-01`..`P13L-06`):**
   - **`0` unexplained clean placement losses** across all `12` palaces and `thanHostPalace` on `dev10k`, `tet624`, `tet168`, `grid1728`, `bench50k`, `holdout2.4k`, and `holdout3k`.
   - **`0` runtime errors** and **`0` unknown-to-peer gaming shifts** (unknowns resolved only via verified source clauses or authorized Scope-009 rules, never by suppressing conflicting peers).
   - **Fresh `3,000`-chart sealed holdout (`holdout3k`)** achieves strictly positive lower 95% cluster-CI (`> 0`) on `TIER_1A` explicit coverage and `TIER_1` meaningful palace coverage across all `12` palaces + `thanHostPalace`.
3. **Formation & Cross-Palace Synthesis Visibility (`13G` & `13H`):**
   - **`100%`** of released `P3:formation:*` units (`29 -> 42` target) are bound and discoverable via `releasedSynthesisSections.js` & `/api/v3/structural-synthesis` (closing the `19`-invisible-formation defect permanently).
   - `NHAT_LUC_1_6`, `KHI_SO_VI_1_9`, and all `6` cross-palace journeys pass backend/frontend parity tests with `scoring: 'NONE'`, `netting: false`, `winner: null`, and `datedEventProblems() === 0`.
4. **Personalization & Blind Editorial Quality Gate (`P13I` & `P13L-07`):**
   - `LEVEL_C` high-Dice pairs reduced from `3,132` to **`<= 1,500`** (`REVISIONS-86..90` = `1,482`), `847/847` cards `<= 599` served words, `0` *Tân Biên* violations.
   - **Blind editorial quality spot-check (`P13L-07`):** Independent `gemini-4-carbon-high` blind review on `>= 120` stratified pairs (`>= 10`/palace across all `12` palaces, `0` holdout overlap, including unchanged calibration controls, `CO1-NONNET` unlocks, Cat-C formations, `REVISIONS-86..90` `LEVEL_C`, and cross-palace journeys) achieves **`100%` unchanged-control calibration TIE**, **`>= 80%` decided win rate** on changed/newly-available prose, and **`0` critical policy/doctrinal defects**.
5. **Public UX, Security, Payload & Accessibility Gate (`P13K` & `P13L-08`):**
   - `/api/released-interpretations/v3/chart` remains **`<= 256 KiB`** fail-closed (`v3ChartReadings.js:131`) across `100%` of `grid1728` charts with `0` whole-card truncation and `0` PII in logs/caches.
   - Full non-deferred backend suite (`0` non-deferred failures; packaging-only tests honestly reported `NOT_RUN — Docker DEFERRED`), full frontend Vitest suite + `eslint .` (`0` errors) + `vite build` + `axe-core` (`0` violations) + `npm run docs:links` (`0` broken links) + `b3 guard plan-check` (`exit 0`).

### 3.2 Stretch Targets (Explicitly Separated — Never Gamed, Never Gate-Blocking)
- **`bench100k`:** Extending `bench50k` sharded benchmark to `100,000` charts (`1,400,000` major slots).
- **Formations `42 -> 50`:** Up to `8` additional pure-source classical formations beyond the `13` Category-C Scope-006 formations (`P13G-06`).
- **`LEVEL_C` Batch 6 (`REVISIONS-91`):** Additional `60` cards across the next `5` `66`-pair families, pushing high-Dice pairs from `1,482 -> 1,152`.

---

## 4. Rollback & Recovery Protocol

- Every wave (`13A`–`13L`) merges as an independent, self-contained PR (or ordered batch PR) on `origin/main` with single-writer serialization on shared release/authority files (`v3-release.v1.json`, `ai-release-ledger.json`, `adoptionPins.v2.json`, `v3Runtime.js`).
- Scope-009 follows strict Two-PR separation: `Adoption PR A` commits append-only immutable records (`0` live effect); `Base-Move PR B` flips `V3_DOMAIN_AUTHORITY_V2_BASE` in a single atomic commit that can be reverted cleanly to `a4d1dd91` without mutating historical records.
- Any wave introducing an unexplained clean placement loss, authority digest mismatch, `WITHHELD` leak, or prose-hygiene failure is halted immediately and remediated or reverted via reviewed append-only successor before any downstream wave merges.
