# Phase 13 — Tết Đinh Mùi 2027 P0 Priority Cohort Plan

- **Cohort Window (Vietnam UTC+7 Birth Dates):** `2027-01-30` through `2027-02-11` inclusive (`13` days = `23–29 tháng Chạp Bính Ngọ` + `1–6 tháng Giêng Đinh Mùi`)
- **Adjacent Boundary Controls (Kept Separate):** `2027-01-29` (`22/12 Bính Ngọ`) & `2027-02-12` (`7/1 Đinh Mùi`) — `2` days × `24` hours × `2` genders = `96` inputs
- **Legacy Sub-Window Continuity Check:** `2027-02-06`..`2027-02-12` (`168` `COMPUTED` inputs, `2,352` major placements — exact continuity with Phase 11 & Phase 12 reports)
- **Companion Docs:** [Master Plan (72 tasks)](PHASE_13_MASTER_IMPLEMENTATION_PLAN.md) · [Domain Gap Audit](PHASE_13_DOMAIN_GAP_AUDIT.md) · [Chart Coverage Matrix](PHASE_13_CHART_COVERAGE_MATRIX.md) · [Research & Decision Backlog](PHASE_13_RESEARCH_AND_DECISION_BACKLOG.md) · [Evaluation & Exit Criteria](PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md)

---

## 1. Frozen Cohort Structure & Calendar Integrity

All dates are treated strictly as **Vietnam (UTC+7) birth dates** evaluated under `b3-vietnamese-utc7/v1` with viewing time held fixed when comparing natal readings. **Zero Tết-only rules, date-range special cases, or relaxed predicates are permitted** — every improvement must arise from general, source-grounded V3 rules that apply identically to any birth date.

| Segment | Lunar Dates Inclusive | Gregorian Dates Inclusive | Days | Total Inputs (`24h × 2 genders`) | Distinct Normalized Natal Groups | Calendar / Boundary Focus |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| **Pre-Tết (`Bính Ngọ`)** | `23–29 tháng Chạp, Bính Ngọ` | `2027-01-30` .. `2027-02-05` | `7` | `336` | `182` (`26`/day) | Lập Xuân `2027-02-04 08:43 UTC+7` (`E-4b` window `2027-02-03..05`), Giao Thừa `2027-02-05 22:00..23:00` |
| **Post-Tết (`Đinh Mùi`)** | `1–6 tháng Giêng, Đinh Mùi` | `2027-02-06` .. `2027-02-11` | `6` | `288` | `156` (`26`/day) | Mùng 1 Tết (`2027-02-06 00:00..01:00`), `Đinh` year-stem Tứ Hóa (`Âm–Đồng–Cơ–Cự`) |
| **Priority Cohort Total** | `23/12 Bính Ngọ` – `6/1 Đinh Mùi` | `2027-01-30` .. `2027-02-11` | **`13`** | **`624`** (`8,736` major slots) | **`338`** | **Strict exclusion from Phase 10 & Phase 13 sealed holdouts** |
| **Adjacent Controls** | `22/12 Bính Ngọ` & `7/1 Đinh Mùi` | `2027-01-29` & `2027-02-12` | `2` | `96` (`1,344` major slots) | `52` | Near-miss boundary parity checks (never merged into priority totals) |

---

## 2. Verified Starting Baseline (Phase 10H + Post-Phase-12 Continuity)

1. **Phase 10H Frozen 624-Input / 338-Group Baseline ([`phase10h-tet2027-before-after.v1.json`](../engineering/release-preparation/phase10h-final-evaluation/phase10h-tet2027-before-after.v1.json)):**
   - Clean major selections: **`1,664 / 8,736` (`19.05%`)** (`1,090` explicit + `452` derived + `122` formation-only); Priority-4: **`614`**.
   - `not_evaluable`: **`2,626 / 8,736` (`30.06%`)**; Unresolved peers: **`174`**; `no_applicable`: **`4,272`**.
   - Remaining empty inputs: **`26 / 624`** (**`15 / 338` distinct natal groups** still empty: `4` on Feb 2, `4` on Feb 3, `4` on Feb 4, `4` on Feb 6, `4` on Feb 7, `2` on Feb 8, `2` on Feb 9, `2` on Feb 10 — `0` on Jan 30, Jan 31, Feb 1, Feb 5, Feb 11).
   - Adjacent controls (`96` inputs): `228` clean, `362` `not_evaluable`, `0` errors.
2. **Post-Phase-12 Legacy 168-Input Continuity (`2027-02-06`..`2027-02-12` @ `78bac5be`):**
   - `released`: **`461 / 2,352` (`19.60%`)** (`343` explicit + `118` derived; strictly `undetermined=false`: `415 / 2,352` = `17.64%`).
   - Charts with `>= 1` hit: **`162 / 168` (`96.43%`)**; `56` formation hits across `46 / 168` charts (`2` `combo_58`); `14` `supporting-p12c-j2-tail` hits across `14 / 168` charts.
3. **Wave 13A (`P13A-01` & `P13A-06`) Action:** Replay the full `624`-input (`338`-group) + `96`-control cohort on live `78bac5be` to freeze the exact post-Phase-12 Phase 13A starting baseline across all `TIER_1A/1B/1C/2/3/4` tiers, `thanHostPalace`, gender (`male` vs `female`), and all `13` dates × `12` hour branches (retaining both `00:00` and `23:00` Tý clock hours).

---

## 3. Wave 13D Priority Unlocking Matrix (`P13D-01`..`P13D-05`)

| Priority Focus | Specific Phase 13 Target | Governance & Quality Guardrails |
| :--- | :--- | :--- |
| **1. Remaining `15` Empty Natal Groups (`26` inputs)** | Diagnose every remaining zero-hit natal group on `78bac5be` and prioritize source-grounded `CO1-NONNET`, pure-`J2`, `MDC-LEVELC-MAJOR/2`, and Cat-C formation unlocks that lift empty groups cleanly | Target `>= 50%` of remaining Phase-13A empty groups unlocked with **`0` clean losses**; never relax predicates |
| **2. Female Natal Depth (`gender = -1`, `312` inputs / `169` groups)** | Explicitly stratify all metrics by `gender = +1` (Nam) vs `gender = -1` (Nữ), closing classical female-chart gaps across `Mệnh`, `Phu Thê`, `Phúc Đức`, `Tử Tức` where `J2` contains explicit `女命` or gender-neutral clauses | Strict `OD-INTERP-01/02` fidelity: preserve favourable & unfavourable classical clauses without euphemising; **zero certain fertility, mortality, or medical predictions** (`datedEventProblems() === 0`, `RULE_G_CERTAINTY = 0`) |
| **3. 7-Palace Coverage Matrix (`Mệnh / Thân / Tài / Quan / Phu Thê / Phúc Đức / Tử Tức`)** | Track `TIER_1A`, `TIER_1B`, `TIER_1C`, `TIER_2`, `TIER_4`, and `thanHostPalace` across all `7` key palaces per date, hour branch, and gender | Report explicit (`1A`/`1B`), formation (`1C`), derived (`2`), and synthesis (`4`) separately |
| **4. Giao Thừa & Lập Xuân `E-4b` Parity** | Verify every boundary hour (`22:00`, `23:00`, `00:00`, `01:00`) on `2027-02-05..06` and all `E-4b` inputs on `2027-02-03..05` end-to-end through engine -> `/api/released-interpretations/v3/chart` -> `/api/v3/structural-synthesis` -> UI | Calendar V4 `dateMatrix` stays byte-identical; `E-4b` `APPROXIMATE_SOLAR_TERM_WINDOW` preserved on `Feb 3..5`; `0` runtime errors |
| **5. End-to-End Traceability & Reader Examples** | Publish before/after Vietnamese reading walkthroughs on both sides of Tết (`Bính Ngọ` pre-Tết & `Đinh Mùi` post-Tết, male + female, plus near-miss control from `Jan 29`/`Feb 12`) | Every example traced through server cast, `contentDigest`, `b3-release-policy/3` ledger entry, and rendered UI with uncollapsed `OD-UX-01` disclosures |

---

## 4. Non-Negotiable Tết 2027 Invariants

1. **Zero Hardcoded Date Rules:** No condition, fallback, or prose selector may branch on `year === 2027` or the Tết 2027 date window.
2. **Holdout Quarantine:** All `624` priority inputs + `96` adjacent controls (`720` inputs total) are **strictly excluded** from the fresh sealed Phase 13 `3,000`-chart holdout (`overlapWithTet2027Cohort === 0`).
3. **Medical / Fertility / Mortality Non-Prediction:** Especially critical for `Tử Tức`, `Tật Ách`, `Phúc Đức`, and `Nữ mệnh` clauses — every authored and revised card must pass `check-v3-prose-hygiene.mjs --strict` (`RULE_G_CERTAINTY = 0`) and `datedEventProblems() === 0`.
4. **Zero Clean Losses:** Every Wave 13C–13K PR that touches V3 units or evaluators must verify `0` clean placement losses across all `8,736` priority placements and `1,344` control placements before merge.
