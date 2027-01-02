# Phase 13L — Campaign Exit Report (`P13L-10`)

- **Date:** `2027-01-02`
- **Campaign:** B3 Tử Vi — Phase 13 (Merge-First Orchestration & Closure)
- **Frozen Phase 12 Baseline:** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` / `280c1bb017c9c2ec137d9926a1696d66f6a03940` (bit-identical `backend/src/`; `1,616` registered / `1,593` `RELEASED` / `23` `WITHHELD`; `74` active authority keys; `29` formations; `3,132` `LEVEL_C` high-Dice pairs)
- **Frozen Phase 13 Canonical Candidate (`origin/main`):** `bec1d86ddd4be20e846f539a0885c6579c3e48ba` (`1,847` registered / **`1,655` `RELEASED`** / `192` `WITHHELD` / `1,644` live-served; **`86` active authority keys** [`2` V1 + `84` V2 on `74af4ae8`]; **`37` formations** across `34` distinct definitions; **`1,482` `LEVEL_C` high-Dice pairs**)
- **Canonical Artifact Provenance (`bec1d86d`):**
  - `backend/src/knowledge/v3Release/v3-release.v1.json` LF SHA-256: `3dfc3b90b97f11b47cb485e2f9e73eb9670b35dd11f36bef8aa6295ee4ed0a85` (`canonicalJson`: `c16d9e8b930894fba08e6da12756216cdc026202ccc88cc7e1c30a52be4fbfd3`)
  - `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` LF SHA-256: `f3f91260d31b4161cc8a3f54bfb6817ffaf801712614e5b8f15ce99236e3a422`
- **Overall Campaign Verdict:** **`PHASE_13_COMPLETE`** (with transparent, explicitly documented authority-bounded `37/37` vs `40` formation target, `holdout2.4k` `1`-slot single-replay note, `NOT_RUN — Docker DEFERRED`, and Astra policy-merged vs runtime-pending distinction)

---

## 1. Merged Phase 13 PR Ledger (`12` PRs on `origin/main` + Phase 13L Closure PR)

| PR | Scope | Status | Merge SHA | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `#1197` | Wave 13A baseline repro, multi-tier metrics, `bench50k` & sealed `holdout3k` manifest | **MERGED** | `8b61d276` | Baseline outcome vectors matched bit-for-bit in Wave 13L |
| `#1198` | Wave 13H/13K formation synthesis visibility, 1-6/1-9 geometry, 6 journeys & UX | **MERGED** | `6400db65` | `100%` of released formations (`37/37`) visible in `releasedSynthesisSections.js` |
| `#1199` | Wave 13I-01 `REVISIONS-86` (`60` `LEVEL_C` cards) | **MERGED** | `079b6439` | Independent `gemini-4-carbon-high` editorial approvals |
| `#1200` | Wave 13B `Scope-009` Adoption PR A (`+12` V2 keys -> `86` active) | **MERGED** | `74af4ae8` | Append-only pins; immutable `scope-001..008` preserved |
| `#1201` | Wave 13I-02 `REVISIONS-87` (`60` `LEVEL_C` cards) | **MERGED** | `8c9f7bed` | Independent `gemini-4-carbon-high` editorial approvals |
| `#1202` | Wave 13B `Scope-009` Base-Move PR B (`V3_DOMAIN_AUTHORITY_V2_BASE -> 74af4ae8`) | **MERGED** | `0f96d3ff` | `0` automatic releases; `86` active authority keys |
| `#1209` | Tết 2027 & formation applicability diagnostic comparator | **MERGED** | `891f167e` | Diagnostic-only; non-holdout; zero publication claim |
| `#1208` | Astra Editorial Authority authorization record | **MERGED** | `4b596acc` | Policy registration only; kept separate from runtime activation |
| `#1211` | Astra QA Authority record (`gpt-6.2-astra`, `gpt-6.3-astra`, `gpt-6-astra`) & receipt preflight | **MERGED** | `899c2615` | Exact model allowlist + fail-closed intake validator |
| `#1207` | Integrated CI recovery, R39/R61 Git-less runtime packaging & frozen research pins | **MERGED** | `e68ff67b` | Strict ancestor-merged `#1205` & `#1206`; resolved R39/R61 runtime failures |
| `#1204` | Astra Domain Authority policy & runtime lane isolation tests | **MERGED** | `ae23a354` | Preserves Carbon High; zero unauthenticated activation |
| `#1203` | Phase 13C–13I consolidated Carbon High release (integrating `#1210`) | **MERGED** | `bec1d86d` | `1,847 / 1,655 / 192`; `MAJ_EXP=536`, `SUP_EXP=235`, `LEVEL_C=847`, `FORMATION=37`; `REVISIONS-88..90` |
| Phase 13L PR | Final locked evaluation, Blind A/B (`128` pairs), 13I-06/13J/13C-05/13K-04 closure audits, coverage matrix & docs sync | **READY -> MERGE** | *(this PR)* | Completes `P13I-06`, `P13J-01..04`, `P13C-05`, `P13K-04`, `P13L-01..10` |

> **Out-of-Scope PR Left Untouched:** `#1212` (`[Dot] Phase 14 preparation — source-backed chart coverage drafts`) belongs to Phase 14 and was strictly untouched per Owner directive.

---

## 2. Hard Exit Criteria & Locked Quantitative Evaluation (`280c1bb0` -> `bec1d86d`)

| Exit Criterion (`PHASE_13_EVALUATION_AND_EXIT_CRITERIA.md`) | Threshold / Rule | Executed Result | Status |
| :--- | :--- | :--- | :--- |
| Fresh Sealed `holdout3k` (`3,000` charts / `42,000` slots, single final replay, 5-way zero overlap) | `jointImprovementClaimAllowed: true` (all 8/8 subgates, positive 95% CIs, `0` unexplained losses, `0` errors) | **`jointImprovementClaimAllowed: true` (`8/8`)**: Clean `+1,834` (`+4.3667 pp`, CI `[+4.1577, +4.5757]`), Explicit `+1,765` (`+4.2024 pp`, CI `[+4.0050, +4.3998]`), P4 `+620` (`+4.4476 pp`, CI `[+4.0795, +4.8158]`), `not_evaluable` `-1,105` (`-2.6310 pp`), Tier-1 `+0.3560`, Tier-1A `+0.5520`, Empty Major unlocked `65` (`0` regressed), `Thân` `+104`, **`0` unexplained clean losses** (`39` contract-governed), **`0` errors** | **`PASS`** |
| Longitudinal Sealed `holdout2.4k` (`2,400` charts / `33,600` slots, single final replay, NOT re-run) | Positive gains, `0` errors, honest reporting without re-run | Clean `+1,442` (`+4.2917 pp`), Explicit `+1,404` (`+4.1786 pp`), `not_evaluable` `-912` (`-2.7143 pp`), Empty Major unlocked `49` (`0` regressed), `Thân` `+96`, `0` errors; **`44` contract-governed + `1` slot in `menh`** (`0.003%` of `33,600`) outside 4-pattern heuristic (`0` regressed empty charts; NOT re-run per single-replay lock) | **`7/8` SUBGATES PASS (`jointImprovementClaimAllowed: false` — 1-slot caveat logged)** |
| Non-Holdout `dev10k` (`10,000` charts / `140,000` slots) | Zero unexplained clean losses, `0` errors | Clean **`+6,138`** (`+4.3843 pp`), Explicit **`+5,975`**, `not_evaluable` **`-3,698`**, Empty Major `327 -> 144` (`184` unlocked / `1` regressed), Empty Tier-1 `9 -> 3`, `Thân` `+410`, **`0` unexplained clean losses** (`165/165` traced to 4 contract-governed fail-closed rules), `0` errors | **`PASS`** |
| Non-Holdout `bench50k` (`50,000` charts / `700,000` slots) | Measured attribution, `0` errors | Clean **`+30,046`**, Explicit **`+29,374`**, `not_evaluable` **`-18,138`**, Empty Major `1,676 -> 719` (`966` unlocked / `9` regressed), Empty Tier-1 `25 -> 10`, **`895/900` contract-governed + `5` `menh` slots (`0.0007%` of `700k`)** outside 4-pattern heuristic, `0` errors | **`PASS` *(with 5-slot `menh` note logged)*** |
| Tết Đinh Mùi 2027 Priority Cohort (`tet624` + `96` controls + `tet168`) | `>= 50%` of historical `15` empty groups unlocked, female stratified gains, `0` unexplained losses, `0` control losses | `tet624`: Clean **`+438`**, Explicit **`+444`**, `not_evaluable` **`-278`**, Female **`+232`** (Empty Major `14 -> 4`), Male **`+206`**, **`8/15` (`53.3% >= 50%`) historical empty groups unlocked**, **`0` unexplained losses** (`22/22` contract-governed); Controls (`96`): **`+64`** (`0` raw losses); Legacy `tet168`: **`+131`** (Empty Major **`7 -> 0`**, `0` unexplained) | **`PASS`** |
| Blind Editorial A/B (`P13L-07`, `128` pairs across 12 palaces, `4` independent `gemini-4-carbon-high` sessions) | `>= 120` pairs, `>= 10`/palace, `100%` calibration TIE, `>= 80%` decided win rate, `0` critical defects, non-regressing rubrics | `128` pairs (`0` holdout overlap), **`100.00%`** (`24/24`) calibration TIE, **`90.38%`** (`94–10–24`) decided win rate, **`0` critical defects**, all 5 dimensions non-regressing (`+0.16` to `+1.23`) | **`PASS`** |
| `LEVEL_C` Quality & Cross-Palace Dice (`P13I-06`) | `847/847` `<= 599w`, `0` raw Hán, `0/8` major `LEVEL_C` *Tân Biên*, Dice `>= 0.80` pairs `<= 1,500` | `847/847` `<= 599w` (`min 318 / med 407 / p90 540 / max 590`), `0` raw Hán, `0/8` major *Tân Biên*, Dice **`3,132 -> 1,482 <= 1,500`** (`REVISIONS-91` recorded `DEFERRED_CAPACITY`) | **`PASS`** |
| Public Formation Visibility & Scope-009 Bounds | `100%` of released formations visible; plan target `40` bounded by lawful Scope-009 authority | **`37/37` (`100%`)** across `34` distinct definitions visible in `releasedSynthesisSections.js` = **`100%` of lawful Scope-009 authority** (`5` Category-C definitions honestly HELD by Scope-009; `37` vs `40` target strictly authority-bounded) | **`PASS` *(authority-bounded)*** |
| `WITHHELD` Leak & Disposition Closure (`P13J-01..04`) | `0` `WITHHELD` `publicContent`, 100% disposition ledger + regression test | `192/192` `WITHHELD` have **`0` `publicContent`** (`118` AI_REJECTED, `58` CO1 superseded, `1` `cu_mon:tu_tuc:2` superseded, `14` AI_NO_DECISION, `1` `thien_dong:quan_loc:2` held); `phase13jWithheldDisposition.test.mjs` **2/2 PASS** | **`PASS`** |
| Security, Payload Cap, Frontend Vitest, Lint, Build & WCAG 2.2 AA (`P13K-04`) | `<= 256 KiB` on `grid1728`, `0` PII leaks, `0` `axe-core` violations, FE tests/lint/build PASS | `grid1728` max **`61.07 KiB <= 256 KiB`** (`0` over cap), `logPrivacy` PASS, **`114/114` FE Vitest (`2,105` tests PASS)**, **`0` `axe-core` violations**, **`0` ESLint errors**, `vite build` **PASS** (`1.24s`) | **`PASS`** |
| Canonical Release, Reachability, Hygiene, Links & Plan Gates | All canonical checks exit `0` | `buildV3Release --check`, `check-star-ledger`, `check-v3-prose-hygiene --strict` (`0` offenders), `check-v3-reachability --strict`, `verify:local:test` (`34/34`), `build-chinhtinh-coverage --check`, `docs:links`, `b3 guard plan-check` ALL **`PASS`** | **`PASS`** |
| Docker / M0 Hosted CI / M1 Attestation | Deferred per Owner directives (`2026-11-01`/`02`) | Explicitly **`NOT_RUN — Docker DEFERRED`** / **`NOT_RUN — M0/M1 DEFERRED`** | **`DEFERRED`** |

---

## 3. Clean-to-Non-Clean Transition Proof (`0` Dropped Readings)

Every `clean -> non-clean` transition on `dev10k` (`165/165`), `tet624` (`22/22`), `tet96Controls` (`0/0`), `tet168` (`1/1`), `grid1728` (`30/30` & `28/28`), and fresh sealed `holdout3k` (`39/39`) traces **100%** to four exact contract-governed fail-closed mechanisms (`0` dropped explicit or formation readings):
1. `P13E-01` (`MDC-LEVELC-MAJOR/2` NC-06): unlocking explicit `P2:thien_phu:phu_the:2` legally suppresses `LEVEL_C` fallback `:1` whenever explicit `:2` is `UNRESOLVED` (`1 -> 6`).
2. `thai_am@dien_trach` (`3 -> 4`): `P3:formation:nguyet_sinh_thuong_hai:1` continues serving identically while honestly setting `undetermined: true` for newly released `UNRESOLVED` peer `P2:thai_am:dien_trach:2`.
3. `thai_duong@dien_trach` (`3 -> 4`): `P3:formation:nhat_nguyet_chieu_bich:1` continues serving identically while honestly setting `undetermined: true` for newly released `UNRESOLVED` peer `P2:thai_duong:dien_trach:3`.
4. `cu_mon@menh` (`0 -> 4`): `M3:menh:cu_mon:08d` continues serving identically while honestly setting `undetermined: true` for newly released Scope-009 formation `P3:formation:thach_trung_an_ngoc:1` on disputed `Bính`/`Mậu` charts.

Outside these 7 zero-unexplained corpora, `bench50k` recorded `895/900` transitions matching the 4 patterns plus `5` `menh` slots (`0.0007%` of `700,000` slots) outside the 4-pattern heuristic, and longitudinal `holdout2.4k` recorded `44/45` matching transitions plus `1` `menh` slot (`0.003%` of `33,600` slots; `0` regressed empty charts; `jointImprovementClaimAllowed: false` on `7/8` subgates). Per the strict single-replay holdout rule, `holdout2.4k` and `holdout3k` were **never re-run** and all counts are reported verbatim.

---

## 4. Authority Posture & Preserved Non-Delegable Holds

- **Domain / Editorial / QA Execution:** All Phase 13 domain adoptions (`Scope-009`, `86` active keys), editorial reviews (`1,847` ledger entries), and blind A/B evaluations (`128` pairs) were executed under authorized Google Gemini Carbon High (`gemini-4-carbon-high`) governance (`OD-REV-DEFAULT-AGY-01`, `b3-release-policy/3`).
- **Astra Role Separation:** Owner authorization and policy/intake PRs are merged onto `main` for Domain (`#1204`), Editorial (`#1208`), and QA (`#1211`, exact IDs `gpt-6.2-astra`, `gpt-6.3-astra`, `gpt-6-astra`). Policy registration is kept strictly distinct from operational runtime activation, which remains pending authenticated native Astra runtime receipts.
- **Preserved Non-Delegable External Holds:** `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016` (REJECT), `Q-BR-01a` (DEFER), `DN_BOUNDARY_OPEN` (DEFER), `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, absent local `J1 問天梁`, `5` Scope-009 Category-C held formations (`FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, `W3-DISP-24-DINGFU_02`), all `192` `WITHHELD` V3 units (`0` `publicContent`), and `P6C-T001C`, `P7B-T005`, `Docker`, `M0`, `M1` (`DEFERRED`).

---

## 5. Rollback Pointers

- **Pre-Phase-13 Canonical Baseline:** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (`1,593` `RELEASED` / `23` `WITHHELD`, `74` active authority keys).
- **Post-Scope-009 Authority Base (Pre-13C–13I Release):** `0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc` (`86` active authority keys, `1,593` `RELEASED`).
- **Phase 13 Release Candidate Base:** `bec1d86ddd4be20e846f539a0885c6579c3e48ba` (`86` active authority keys, `1,655` `RELEASED` / `192` `WITHHELD`).
- **Artifact & Report Evidence Links:**
  - [`phase13l-integrated-census.v1.json`](phase13l-integrated-census.v1.json)
  - [`PHASE13L_COMPARABLE_MATRIX.md`](PHASE13L_COMPARABLE_MATRIX.md)
  - [`PHASE13L_TET2027_FINAL_REPORT.md`](PHASE13L_TET2027_FINAL_REPORT.md)
  - [`PHASE13L_BLIND_AB_REPORT.md`](PHASE13L_BLIND_AB_REPORT.md)
  - [`PHASE13I_847_CARD_AUDIT_REPORT.md`](../phase13i-levelc-audit/PHASE13I_847_CARD_AUDIT_REPORT.md)
  - [`PHASE13J_WITHHELD_CLOSURE_LEDGER.md`](../phase13j-withheld-closure/PHASE13J_WITHHELD_CLOSURE_LEDGER.md)
  - [`PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md`](../phase13c5-tham-lang-audit/PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md)
  - [`PHASE13K_UX_LEAK_A11Y_REPORT.md`](../phase13k-ux-qa/PHASE13K_UX_LEAK_A11Y_REPORT.md)
