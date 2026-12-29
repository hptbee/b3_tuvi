# Phase 10H — Final Independent Evaluation & Campaign Closure Report

**Campaign:** Phase 10 — Scope-008, Fewer Unknowns & Deeper Readings (`36/36` canonical tasks executed; [plan](../../../planning/PHASE_10_SCOPE008_AND_CHART_COVERAGE.md))  
**Starting Baseline:** `ef5ae03dcaab2f4c09ede787b9bb7c60cae13896` (Phase 9H / PR `#1180` MERGED)  
**Evaluated Integrated Candidate:** `0b0e8a86a974f40cabe05469b048d86a70b0bc03` (PRs `#1182`–`#1188` MERGED; Phase 10H closeout PR `#1189`)  
**Date:** `2026-12-29`  
**Owner / Orchestrator:** `[Anti1]` (native Antigravity orchestration; bounded Scope-008 delegation [`OD-DEL-CARBON-PHASE10-01`](../../../planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md) / `OWNER-DELEGATION-2026-12-29` / Issue [`#1149#issuecomment-8172912304`](https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8172912304); independent `gemini-4-carbon-high` editorial & blind A/B reviewers + advisory `gemini-4-hydrogen-high` cross-model review; `Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005` `DEFERRED`)

---

## 1. Executive Verdicts (Strict Separation of Gates vs Stretch Targets)

| Gate / Criterion | Verdict | Verified Evidence |
| --- | --- | --- |
| **Phase 10 Joint-Improvement Gate (`P10H-03` Sealed Holdout)** | **`PASS` (`jointImprovementClaimAllowed: true`, `6/6` sub-gates)** | Single final replay on `2,400` unseen independent charts (`33,600` placements, strict 4-way zero overlap): Overall Explicit Clean **`+3.015 pp`** (95% CI `[+2.809, +3.221] pp`, lower `> 0`), Priority-4 Clean **`+3.743 pp`** (95% CI `[+3.341, +4.145] pp`, lower `> 0`), `not_evaluable` Unknown Rate **`-13.476 pp`** (95% CI `[-13.940, -13.012] pp`, upper `< 0`), Unresolved Peers **`-284`** (`<= 0`), **`0` losses across all `12` palaces**, **`0` errors**. |
| **Blind A/B Interpretation Review (`P10H-01`)** | **`PASS` (`74` Phase 10 wins / `11` Baseline / `42` Ties; `87.06%` of decided)** | `127` pairs (`>= 10`/palace across all `12` palaces, `0` holdout overlap, `4` independent `gemini-4-carbon-high` sessions): **`25/25` TIE (`100%`)** on `unchanged` calibration; **`39/39` (`100%`)** Phase 10 wins on `changed`; **`34/34`** wins on prose-producing `newly_available` pairs (all `9` Baseline wins had identical prose differing only in pre-Scope-008 `undetermined: true` vs resolved `false`); all `5` rubric dimensions improved (`+0.41` to `+1.69`). |
| **Cross-Model Advisory Review (`P10H-02`)** | **`PASS` (`advisoryOnly: true`; `23–1–12`, `95.83%` of decided)** | `36` stratified pairs (`3`/palace × `12` palaces) via `1` independent `gemini-4-hydrogen-high` session (`1e47d4cc-a3fb-40c1-9958-e8a9c13f7b28`), strictly separate from formal `b3-release-policy/3` editorial approval: **`31/36` (`86.11%`)** exact agreement with Carbon High, `1` strict opposite solely on `P10H-AB-010` `undetermined` flag (identical prose), **`23/23` (`100%`)** agreement on all substantive prose/coverage pairs. |
| **Dev 10k Core Chart Milestones** | **`MET / EXCEEDED`** | Distinct charts gaining `>= 1` clean w/ `0` losses: **`3,223 / 10,000` (`32.23%`)** (met `>= 3,000` 30% target); Empty charts unlocked: **`449 / 856` (`52.45%`)** (**exceeded `>= 428` 50% stretch!**); Charts w/ `>= 1` clean hit: **`9,144 -> 9,593` (`95.93%`)** (**exceeded `>= 9,500`!**); `not_evaluable`: **`58,682 -> 39,037` (`-33.48%` rel.)** (**met 30% reduction `<= 41,077`!**). |
| **Tết Đinh Mùi 2027 P0 Priority Cohort** | **`MET` (`0` clean losses across all `8,736` placements)** | `624` inputs / `338` distinct natal groups (`2027-01-30`..`2027-02-11` UTC+7): **`133 / 338` (`39.35%`)** distinct groups gaining clean readings with `0` losses (**met `>= 102` 30% target**); **`14 / 29` (`48.28%`)** empty groups unlocked (**met `>= 9` 30% target**); `not_evaluable` `3,782 -> 2,626` (`-1,156`, `-30.57%` rel.); `0` errors; `E-4b` & Giao Thừa boundaries preserved. |
| **Upper Stretch Targets (`<=35k` unk, `>=35k` clean, `>=21k` exp, `>=13,959` P4, `>=5k` charts)** | **`NOT MET` (Honest Authority/Source Bound)** | Dev 10k actuals: `not_evaluable 39,037` (`27.88%`), Clean `26,566` (`18.98%`), Explicit `18,098` (`12.93%`), Priority-4 `10,978` (`23.59%`), Charts gaining `3,223`. Remaining gap is explicitly bounded by the `4` honestly deferred/rejected Scope-008 groups, absent `J1 問天梁`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, and Mệnh `D8A-SOLO` / `Rule-E CONTESTED` — **zero** rules, authority gates, or fallback guards were weakened. |

---

## 2. Canonical Artifact & Inventory Provenance (`0b0e8a86`)

- `backend/src/knowledge/v3Release/v3-release.v1.json` — LF SHA-256: `ff2668a11f437e114625549c6a9bbaab25912aa3520479fa7d62c9cf03764748`
- `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` — LF SHA-256: `f22af5376b163aabd93a4b148cb23a8eb6599a473a4aa44f3bba9999bb6ecced`
- [`AUTHORITY_V2.scope-008.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-008.json) — LF SHA-256: `192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021` (`V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`, `74` active keys = `2` V1 + `72` V2)
- [`evaluatePhase10H.mjs`](../../../../scripts/evaluation/evaluatePhase10H.mjs) — LF SHA-256: `328162275d842eb95ab6786e6c40cf65ffb25386c38366952cb36076db3636d8`
- [`phase10h-holdout-and-dev-eval.v1.json`](phase10h-holdout-and-dev-eval.v1.json) — LF SHA-256: `8ac8da5b06b3821e568e8b4a3df6fbb222e598b317ef2d5dcf4c474a05d5a9e5` (`deterministicDigest`: `a22a978320551433428cb24477f346d52ad7b612608e5654ba2e3217aeadb24f`)
- [`phase10h-tet2027-before-after.v1.json`](phase10h-tet2027-before-after.v1.json) — LF SHA-256: `7105bef5f839f66d7e007fb03b2d82bb41a0ce23b53cd01581e6837e0d95dc6f` (`deterministicDigest`: `446a1650dc5b37eea34f382c67e566fdf85f04f8c077a103e7c8c23effe2f7fc`)
- [`phase10h-blind-ab-and-cross-model.v1.json`](phase10h-blind-ab-and-cross-model.v1.json) — LF SHA-256: `665c513d1212c8afe0377a26f6eac9cb2d3e2e54384a399f983f00beac3f1103` (`deterministicDigest`: `c3478b6cbabc8484d03bcc8ccd17d322c916742dfea86cceefc31c61933fe98f`, `manifestSha256`: `67d1b71661fc1520094ff8523cc2d9e37cbdd85ae2896a70a70350a0c1cbe879`)
- Frozen Phase 10A Artifacts Verified 100% Immutable:
  - `phase10a-holdout-manifest.v1.json` `manifestSha256`: `bf150406a7e69facc3b67b4b65c3a5618838fb280838899fee183ad36a67885e` (`holdoutRowsDigest`: `66df9b91606cbcb955ec8245928c7c40c26efddca81b988d8eb55347ce71ccfe`, `controlsDigest`: `fedf18534c961e7555a90db4dde56f4dc6d624786e30d28da13205589045abb2`, strict 4-way zero overlap = `true`, `0` individual holdout inputs exposed).
  - `phase10a-diagnosis.v1.json` 10k baseline vector SHA-256: `5279ac6078b75486e8c952203d4142dd895c9f265227e96594ae00c7367a5dd4`.
  - `phase10a-tet2027-baseline.v1.json` `deterministicDigest`: `aad706d6601a4508ac9ddd0981b41a875c8cec91e3ed43abd3fd8f389ba9a0d8`.

| Metric | Phase 9H (`ef5ae03d`) | Phase 10 Integrated (`0b0e8a86`) | Delta |
| --- | ---: | ---: | ---: |
| Registered V3 Units | `1,362` | **`1,474`** | **`+112`** |
| `RELEASED` & `RUNTIME_AUTHORIZED` | `1,354` | **`1,464`** | **`+110`** (`+99` major explicit, `+9` supporting explicit, `+2` P3 formations) |
| `WITHHELD` (`0` `publicContent`) | `8` | **`10`** | **`+2`** (`P2:thien_phu:phu_the:2` subtractively held + `P2:cu_mon:tat_ach:2` rejected) |
| Live-Servable (`SERVED`) | `1,348` | **`1,458`** | **`+110`** (`2` allowlisted dead + `4` Rule-E `CONTESTED` held) |
| Released `P3:formation:*` | `26` | **`28`** | **`+2`** (`quan_loc` anchors in `#1187`; `tai_loc_giap_ma:1` preserved `WITHHELD`) |
| Level-C / QA Revised Units | `847` (`28` rev) | **`847` (`+75` rev)** | `40` `REVISIONS-82` (`#1187`) + `35` `REVISIONS-83` (`#1188`) |
| Active `AUTHORITY_V2` Keys | `71` (`cef7ab00`) | **`74` (`a4d1dd91`)** | **`+3`** (`SCOPE-1`, `EX-1`, `CO1-NONNET`) |
| Dual-Major Symmetry Pairs | `24 / 24` | **`24 / 24`** | `0` regressions (`symmetric=24, asymmetric=0, unreleased=0`) |

---

## 3. Scope-008 Governance & Exact Decision Disposition (`P10B-01`–`P10B-05`)

Under explicit Owner delegation [`OD-DEL-CARBON-PHASE10-01`](../../../planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md) (`OWNER-DELEGATION-2026-12-29`, Issue [`#1149#issuecomment-8172912304`](https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8172912304)), Scope-008 landed via the strict two-PR sequence (**Adoption PR A [`#1184`](https://github.com/hptbee/b3_tuvi/pull/1184) `a4d1dd91` -> Base-Move PR B [`#1185`](https://github.com/hptbee/b3_tuvi/pull/1185) `2ee91631`**) adopting only the `3` narrow verified rules and honestly declining/deferring the remaining `4`:

| Scope-008 Row | Disposition | Adopted Key / Boundary | Fail-Closed Guard Preserved |
| --- | --- | --- | --- |
| `SCOPE-1` | **ADOPT (Narrow)** | `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` | Non-Mệnh `J2:553–847` listed-pair `DOES_NOT_APPLY` only; Mệnh `D8A-SOLO` & unlisted co-hosts (`NM-S1-B`) untouched. |
| `EX-1` | **ADOPT (Narrow)** | `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` | `PAIR_LEVEL`/`NO_TAIL` `EXCLUDED` only; `ENTRY_LEVEL` (`P2:cu_mon:tu_tuc:2`) & unknown exclusion operands remain held. |
| `CO-1` | **ADOPT (Narrow)** | `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` | Additive non-netting channel (`scoring: NONE`, `netting: false`, `winner: null`); `0` automatic unit rewrites. |
| `B3-ADJ-v1-016` | **REJECT** | None | Unsupported school / opposite-palace adjustment remains strictly fail-closed. |
| `Q-BR-01a` | **DEFER** | None | Idle brightness grade (`閑`) stays `OVERLAY_ONLY` / fail-closed. |
| `DN_BOUNDARY_OPEN` | **DEFER** | None | `10` intermediate Thái Dương birth hours stay `UNRESOLVED` (`Tý`/`Ngọ` anchors preserved). |
| `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` | **DEFER** | None | `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat` brightness stays `BRIGHTNESS_UNAPPROVED`. |

---

## 4. `P10H-03` — Sealed Independent Holdout (`2,400` Charts) & Fixed Dev Corpus (`10,000` Charts)

### 4.1 Single Final Sealed Phase 10 Holdout (`2,400` New Charts, `33,600` Placements, `2,396` Natal Groups)

- **4-Way Zero Overlap Verified:** `overlapWithPhase8 = 0`, `overlapWithPhase9Holdout = 0`, `overlapWithCuratedWitnesses = 0`, `overlapWithTet2027Cohort = 0` (`144/144` layouts, `288/288` layout×gender).
- **Official `phase10JointGate` (`comparePhase10HoldoutRuns`):** `jointImprovementClaimAllowed = true` (`overallExplicitCi95StrictlyPositive = true`, `priority4CleanCi95StrictlyPositive = true`, `unknownRateCi95StrictlyNegative = true`, `unknownsNotShiftedToUnresolvedPeers = true`, `palacesWithAnyLoss = []`, `errorsIncreased = false`).

| Holdout Scope (`33,600` slots) | Base (`ef5ae03d`) | Cand (`0b0e8a86`) | Net Delta | Delta (pp) | Cluster 95% CI (pp) |
| --- | ---: | ---: | ---: | ---: | --- |
| **Overall Clean** | `5,411` (`16.10%`) | **`6,484` (`19.30%`)** | **`+1,073`** (`0` losses) | **`+3.193`** | **`[+2.983, +3.404]`** |
| **Overall Explicit Clean** | `3,368` (`10.02%`) | **`4,381` (`13.04%`)** | **`+1,013`** (`0` losses) | **`+3.015`** | **`[+2.809, +3.221]`** |
| **Priority-4 Clean (`11,247`)** | `2,263` (`20.12%`) | **`2,684` (`23.86%`)** | **`+421`** (`0` losses) | **`+3.743`** | **`[+3.341, +4.145]`** |
| **Priority-4 Explicit (`11,247`)** | `1,367` (`12.15%`) | **`1,773` (`15.76%`)** | **`+406`** (`0` losses) | **`+3.610`** | **`[+3.213, +4.007]`** |
| **`not_evaluable` Unknown** | `13,965` (`41.56%`) | **`9,437` (`28.09%`)** | **`-4,528`** (`-32.42%` rel.) | **`-13.476`** | **`[-13.940, -13.012]`** |
| **`released_with_undetermined_peers`** | `985` (`2.93%`) | **`701` (`2.09%`)** | **`-284`** | **`-0.845`** | **`[-0.965, -0.726]`** |
| **Charts Gaining Clean (`0` losses)** | — | **`782 / 2,400` (`32.58%`)** | `103 / 204` (`50.49%`) empty unlocked | — | `2,196 -> 2,299` (`95.79%`) w/ `>= 1` hit |

- **Per-Palace Holdout Clean Deltas (`0` losses across all 12 palaces):** `menh` `794->794` (`0.000 pp`), `phu_mau` `207->234` (`+0.956 pp`), `phuc_duc` `523->608` (`+3.022 pp`), `dien_trach` `576->669` (`+3.303 pp`), `quan_loc` `577->654` (`+2.688 pp`), `no_boc` `215->297` (`+2.912 pp`), `thien_di` `585->659` (`+2.679 pp`), `tat_ach` `691->811` (`+4.320 pp`), `tai_bach` `376->593` (`+7.714 pp`), `tu_tuc` `162->220` (`+2.094 pp`), `phu_the` `516->643` (`+4.622 pp`), `huynh_de` `189->302` (`+4.075 pp`).

### 4.2 Fixed `10,000`-Chart Development Corpus Paired Before (`ef5ae03d`) vs After (`0b0e8a86`)

- **Chart-Level Partition (`10,000` charts, `9,934` natal groups):** `3,223` gained `>= 1` clean w/ `0` losses (`32.23%`), including `449 / 856` (`52.45%`) previously empty charts unlocked (subset; never added to `3,223`); `0` mixed gains+losses; `0` losses-only; `6,777` unchanged (`6,370` non-empty + `407` still empty). Charts with `>= 1` clean hit: **`9,144 -> 9,593` (`95.93%`)**. Clean palaces per chart (`0..8`, `9..12 = 0`): Before `{0:856, 1:2417, 2:3302, 3:2292, 4:824, 5:254, 6:50, 7:4, 8:1}` -> After `{0:407, 1:1937, 2:3189, 3:2610, 4:1362, 5:432, 6:57, 7:5, 8:1}`.
- **Separate Gain Regimes (`140,000` placements):** `+4,425` total clean gains (`0` clean losses): **`+4,161`** explicit (`13,937 -> 18,098`), **`0`** derived (`6,577 -> 6,577`), **`+264`** formation-only (`1,627 -> 1,891`). Exact transition highlights: `not_evaluable->no_applicable: 21,035`, `not_evaluable->clean_explicit: 1,671`, `no_applicable->clean_explicit: 1,409`, `undet_peer->clean_explicit: 1,081`, `undet_peer->clean_formation_only: 176`, `no_applicable->clean_formation_only: 88`, `no_applicable->not_evaluable: 3,195` (honest fail-closed guards on newly added P10E clauses), `not_evaluable->undet_peer: 134`, `no_applicable->undet_peer: 14`, `clean->other: 0`.

#### Per-Palace Before/After Table (`140,000` Dev Slots, `0` Clean Losses Across All 12 Palaces)

| Palace | Attempted | Clean (`Before -> After`, Delta) | Explicit (`Before -> After`) | Undet Peer (`Before -> After`) | `no_applicable` (`Before -> After`) | `not_evaluable` (`Before -> After`, Delta) | Losses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `menh` | `11,606` | `3,236 -> 3,236` (`0`) | `2,211 -> 2,211` | `2,386 -> 2,386` | `3,116 -> 3,116` | `2,868 -> 2,868` (`0`) | `0` |
| `phu_mau` | `11,673` | `846 -> 963` (`+117`) | `846 -> 963` | `38 -> 0` | `6,595 -> 8,597` | `4,194 -> 2,113` (`-2,081`) | `0` |
| `phuc_duc` | `11,723` | `2,121 -> 2,423` (`+302`) | `1,301 -> 1,603` | `15 -> 0` | `6,038 -> 6,881` | `3,549 -> 2,419` (`-1,130`) | `0` |
| `dien_trach` | `11,584` | `2,157 -> 2,544` (`+387`) | `1,007 -> 1,322` | `113 -> 17` | `4,492 -> 6,054` | `4,822 -> 2,969` (`-1,853`) | `0` |
| `quan_loc` | `11,576` | `2,351 -> 2,655` (`+304`) | `1,507 -> 1,723` | `84 -> 29` | `6,240 -> 6,025` | `2,901 -> 2,867` (`-34`) | `0` |
| `no_boc` | `11,644` | `990 -> 1,326` (`+336`) | `990 -> 1,326` | `95 -> 51` | `5,045 -> 6,695` | `5,514 -> 3,572` (`-1,942`) | `0` |
| `thien_di` | `11,720` | `2,494 -> 2,866` (`+372`) | `1,669 -> 2,041` | `30 -> 0` | `3,966 -> 5,987` | `5,230 -> 2,867` (`-2,363`) | `0` |
| `tat_ach` | `11,656` | `2,940 -> 3,381` (`+441`) | `1,033 -> 1,370` | `346 -> 215` | `2,093 -> 4,513` | `6,277 -> 3,547` (`-2,730`) | `0` |
| `tai_bach` | `11,602` | `1,571 -> 2,503` (`+932`) | `775 -> 1,707` | `527 -> 71` | `1,858 -> 4,142` | `7,646 -> 4,886` (`-2,760`) | `0` |
| `tu_tuc` | `11,771` | `735 -> 995` (`+260`) | `735 -> 995` | `7 -> 39` | `6,754 -> 7,532` | `4,275 -> 3,205` (`-1,070`) | `0` |
| `phu_the` | `11,743` | `2,024 -> 2,584` (`+560`) | `1,187 -> 1,747` | `235 -> 14` | `4,309 -> 5,182` | `5,175 -> 3,963` (`-1,212`) | `0` |
| `huynh_de` | `11,702` | `676 -> 1,090` (`+414`) | `676 -> 1,090` | `55 -> 0` | `4,740 -> 6,851` | `6,231 -> 3,761` (`-2,470`) | `0` |
| **Total** | **`140,000`** | **`22,141 -> 26,566` (`+4,425`)** | **`13,937 -> 18,098`** | **`3,931 -> 2,822`** | **`55,246 -> 71,575`** | **`58,682 -> 39,037` (`-19,645`)** | **`0`** |

#### Honest Target-vs-Actual Table (`PHASE_10_SCOPE008_AND_CHART_COVERAGE.md`)

| Metric | Phase 9H Base | Phase 10 Target / Stretch | Dev 10k Actual | Holdout 2.4k Actual | Status |
| --- | ---: | --- | --- | --- | --- |
| Distinct charts gaining clean (`0` losses) | Paired | `>= 3,000` (30%), stretch `>= 5,000` | **`3,223` (`32.23%`)** | **`782` (`32.58%`)** | **30% MET** / 50% stretch not met |
| Empty charts gaining first clean hit (subset) | `856` empty | `>= 257` (30%), stretch `>= 428` (50%) | **`449 / 856` (`52.45%`)** | **`103 / 204` (`50.49%`)** | **50% STRETCH EXCEEDED** |
| Charts with `>= 1` clean reading | `9,144` (`91.44%`) | `>= 9,500` (`95.00%`, `+356`) | **`9,593` (`95.93%`, `+449`)** | **`2,299` (`95.79%`, `+103`)** | **TARGET EXCEEDED** |
| `not_evaluable` — 30% reduction | `58,682` (`41.92%`) | `<= 41,077` (`-30%`) | **`39,037` (`27.88%`, `-33.48%` rel.)** | **`9,437` (`28.09%`, `-32.42%` rel.)** | **30% MILESTONE MET** |
| `not_evaluable` — 25% prev / 50% red | `58,682` (`41.92%`) | `<= 35,000` (25%) / `<= 29,341` (50%) | `39,037` (`27.88%`) | `9,437` (`28.09%`) | **NOT MET** (authority-bounded) |
| Clean selections (overall) | `22,141` (`15.82%`) | `>= 35,000` (`25.00%`) | `26,566` (`18.98%`, `+4,425`) | `6,484` (`19.30%`, `+1,073`) | **NOT MET** (authority/source-bounded) |
| Explicit clean selections | `13,937` (`9.96%`) | `>= 21,000` (`15.00%`) | `18,098` (`12.93%`, `+4,161`) | `4,381` (`13.04%`, `+1,013`) | **NOT MET** (authority/source-bounded) |
| Priority-4 palaces combined | `9,182 / 46,527` (`19.73%`) | `>= 13,959` (`30.00%`) | `10,978` (`23.59%`, `+1,796`) | `2,684` (`23.86%`, `+421`) | **NOT MET** (authority/source-bounded) |
| Unresolved peers (no shift from unknown) | `3,931` (`2.81%`) | Net delta `<= 0` | **`2,822` (`-1,109`)** | **`701` (`-284`)** | **MET** |
| Clean losses & runtime errors | `0` errors | `0` losses, `0` errors | **`0` losses, `0` errors** | **`0` losses, `0` errors** | **MET** |

---

## 5. Dedicated 13-Day Tết Đinh Mùi 2027 Priority Cohort Before/After Report

Full machine-readable data lives in [`phase10h-tet2027-before-after.v1.json`](phase10h-tet2027-before-after.v1.json). Window: `23/12 Bính Ngọ` -> `06/01 Đinh Mùi` (`2027-01-30`..`2027-02-11` UTC+7, `624` inputs = `8,736` major-star placements, `338` distinct natal groups) plus `96` adjacent controls (`2027-01-29` & `2027-02-12`: clean `204 -> 228` [`+24`], `not_evaluable` `544 -> 362` [`-182`], `0` errors).

- **624 Priority Inputs:** Clean `1,324` (`15.16%`) -> **`1,664`** (`19.05%`, **`+340`**: `+324` explicit [`766->1,090`], `0` derived [`452->452`], `+16` formation-only [`106->122`]); Priority-4 `544 -> 614` (`+70`); Unresolved peers `234 -> 174` (`-60`); `no_applicable` `3,396 -> 4,272` (`+876`); `not_evaluable` `3,782` (`43.29%`) -> **`2,626`** (`30.06%`, **`-1,156`**, `-30.57%` rel.); `emptyInputs` `50 -> 26` (`-24`); `errors = 0`. Note on granularity: committed [`phase10h-tet2027-before-after.v1.json`](phase10h-tet2027-before-after.v1.json) compares against frozen [`phase10a-tet2027-baseline.v1.json`](../phase10a-baseline-and-tet2027/phase10a-tet2027-baseline.v1.json) at the per-group net level (`133/338` groups with net gain `> 0`, `0/338` groups with net loss `< 0`, `205/338` unchanged; the frozen Phase 10A Tết baseline does not serialize an 8,736-slot byte vector). Separately, a one-off session diagnostic against detached `ef5ae03d` observed `340` placement-level clean gains and `0` placement-level clean losses across all `8,736` placements (not re-executed by `--check`).
- **338 Distinct Natal Groups:** **`133 / 338` (`39.35%`)** gained clean readings with `0` losses (**met `>= 102` 30% target**; stretch `169`); **`14 / 29` (`48.28%`)** empty groups unlocked (`29 -> 15`, **met `>= 9` 30% target**); **`286 / 338` (`84.62%`)** reduced `not_evaluable`; **`0`** groups lost any clean reading.
- **Giao Thừa (`2027-02-05 22:00..2027-02-06 01:00`) & Lập Xuân (`2027-02-04 08:43 UTC+7`) Boundary Audit:** Calendar V4 `dateMatrix` byte-identical across all `15` dates; `E-4b` `APPROXIMATE_SOLAR_TERM_WINDOW` preserved on `2027-02-03..05` and `NO_TET_LAP_XUAN_DIVERGENCE` on `2027-02-06`; all `8` Giao Thừa boundary inputs improved or held steady (`0` regressions).

| Date (UTC+7) | Lunar & Can Chi | `E-4b` Status | Groups | Clean (`Before -> After`, Delta) | Explicit (`Before -> After`) | `not_evaluable` (`Before -> After`, Delta) | Empty Inputs |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| `2027-01-30` | `23/12/2026 Bính Ngọ` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `90 -> 134` (`+44`) | `60 -> 100` | `262 -> 190` (`-72`) | `0 -> 0` |
| `2027-01-31` | `24/12/2026 Bính Ngọ` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `146 -> 174` (`+28`) | `84 -> 108` | `274 -> 184` (`-90`) | `4 -> 0` |
| `2027-02-01` | `25/12/2026 Bính Ngọ` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `124 -> 142` (`+18`) | `62 -> 80` | `270 -> 186` (`-84`) | `0 -> 0` |
| `2027-02-02` | `26/12/2026 Bính Ngọ` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `102 -> 130` (`+28`) | `56 -> 84` | `284 -> 196` (`-88`) | `8 -> 4` |
| `2027-02-03` | `27/12/2026 Bính Ngọ` | `APPROXIMATE_SOLAR_TERM_WINDOW` | `26` | `104 -> 140` (`+36`) | `64 -> 100` | `266 -> 194` (`-72`) | `8 -> 4` |
| `2027-02-04` | `28/12/2026 Bính Ngọ` | `APPROXIMATE_SOLAR_TERM_WINDOW` | `26` | `104 -> 140` (`+36`) | `76 -> 112` | `290 -> 188` (`-102`) | `4 -> 4` |
| `2027-02-05` | `29/12/2026 Bính Ngọ` | `APPROXIMATE_SOLAR_TERM_WINDOW` | `26` | `112 -> 156` (`+44`) | `68 -> 104` | `302 -> 204` (`-98`) | `0 -> 0` |
| `2027-02-06` | `1/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `100 -> 114` (`+14`) | `48 -> 62` | `310 -> 204` (`-106`) | `6 -> 4` |
| `2027-02-07` | `2/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `88 -> 104` (`+16`) | `30 -> 46` | `310 -> 222` (`-88`) | `4 -> 4` |
| `2027-02-08` | `3/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `72 -> 100` (`+28`) | `56 -> 84` | `334 -> 252` (`-82`) | `6 -> 2` |
| `2027-02-09` | `4/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `84 -> 108` (`+24`) | `58 -> 82` | `324 -> 250` (`-74`) | `4 -> 2` |
| `2027-02-10` | `5/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `112 -> 124` (`+12`) | `56 -> 68` | `282 -> 174` (`-108`) | `2 -> 2` |
| `2027-02-11` | `6/1/2027 Đinh Mùi` | `NO_TET_LAP_XUAN_DIVERGENCE` | `26` | `86 -> 98` (`+12`) | `48 -> 60` | `274 -> 182` (`-92`) | `4 -> 0` |

- **What Readers Newly Learn on Both Sides of Tết:**
  - **Pre-Tết (`Bính Ngọ`, Empty->First-Hit):** `2027-02-02 13:00` female (`26/12/2026`, `0 -> 3` clean explicit across `3` palaces): newly unlocks `P2:thien_co:dien_trach:3` (Thiên Cơ đồng cung Cự Môn tại Dậu), `P2:thai_am:phu_mau:7` (Thái Âm–Thái Dương không gặp Tứ Sát chủ cha mẹ song toàn), and `P2:tham_lang:phuc_duc:4` (Tham Lang đơn thủ Phúc Đức).
  - **Pre-Tết (`Bính Ngọ`, Lập Xuân day):** `2027-02-04 21:00` male (`28/12/2026`, `1 -> 6` clean explicit, `not_evaluable 8 -> 2`, `1 -> 4` clean palaces): adds `P2:tu_vi:huynh_de:4`, `P2:vu_khuc:tat_ach:3`, `P2:thien_dong:thien_di:4`, `P2:thien_tuong:no_boc:2`, and `P2:thien_luong:thien_di:2`.
  - **Post-Tết (`Đinh Mùi`, Empty->First-Hit):** `2027-02-08 00:00` male (`3/1/2027`, `0 -> 2` clean explicit, `not_evaluable 9 -> 4`): newly unlocks `P2:thien_dong:thien_di:4` and `P2:thien_luong:thien_di:2` (Thiên Đồng–Thiên Lương đồng cung Thiên Di gặp quý nhân, phúc phần dày dặn).
  - **Post-Tết (`Đinh Mùi`, Multi-Palace Gain):** `2027-02-07 15:00` male (`2/1/2027`, `2 -> 5` clean [`1 -> 4` explicit], `unresolvedPeers 3 -> 1`, `2 -> 4` clean palaces): resolves Scope-008 Tài Bạch peers (`P2:tu_vi:tai_bach:1`, `P2:thien_phu:tai_bach:1`) and adds `P2:cu_mon:huynh_de:3`.

---

## 6. `P10H-01` Blind A/B (`127` Pairs) & `P10H-02` Cross-Model Advisory (`36` Pairs)

Full scored dataset lives in [`phase10h-blind-ab-and-cross-model.v1.json`](phase10h-blind-ab-and-cross-model.v1.json) (`manifestSha256`: `67d1b71661fc1520094ff8523cc2d9e37cbdd85ae2896a70a70350a0c1cbe879`, `holdoutOverlapCount = 0`).

### 6.1 `P10H-01` Blind A/B (`4` Independent `gemini-4-carbon-high` Sessions: `ed9d02e3`, `93190e21`, `1afb2c2f`, `acaf394f`)

| Stratum | Pairs | Phase 10 Wins | Baseline Wins | Ties | Decided Win % | Adjudication Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `changed` | `39` | **`39`** | `0` | `0` | **`100.00%`** | Unanimous preference for Phase 10 (`REVISIONS-82/83` + P10E/P10F additions) |
| `newly_available` | `44` | **`34`** | `9` | `1` | **`79.07%`** | **`34/34` (`100%`)** on all prose-producing pairs; all `9` Baseline wins had identical prose differing solely in `undetermined: true` (pre-Scope-008) vs `false` (after Scope-008 resolved sibling) |
| `unchanged` (calibration) | `25` | `0` | `0` | **`25`** | — | **`25/25` TIE (`100%`)** exact calibration |
| `held_or_nearmiss` | `19` | `1` | `2` | `16` | `33.33%` | Both Baseline wins (`P10H-AB-122`, `P10H-AB-126`) were Scope-008 EX-1 `not_evaluable -> no_applicable` empty-prose transitions |
| **Overall (`>= 10`/palace, all 12 palaces)** | **`127`** | **`74`** | **`11`** | **`42`** | **`87.06%`** | All 5 rubric dimensions improved: `sourceFidelity 4.24->4.76 (+0.52)`, `specificity 2.69->4.38 (+1.69)`, `modifierExplanation 3.13->4.42 (+1.29)`, `uncertaintyHonesty 4.47->4.88 (+0.41)`, `vietnameseClarity 3.55->4.57 (+1.02)` |

- **Honest Phase 11 Polish Queue (`3` minor non-blocking notes on winning Phase 10 cards):**
  1. `P10H-AB-115` (`P2:thien_ma:huynh_de:1`): Phase 10 won by grounding Thiên Mã in Huynh Đệ, while flagging minor parenthetical wording `"(công khai rõ...)"`.
  2. `P10H-AB-025` (`P2:huu_bat:phuc_duc:1/:2`): Phase 10 correctly opened the auspicious-star clause via Thiên Việt, while base `cautionVi` retains legacy unresolved wording.
  3. `P10H-AB-085` (`P2:dia_vong:tai_bach:1`): Phase 10 improved Tài Bạch specificity (`2 -> 4`), while condensing two Tân Biên imagery terms (`"hiểm ác"`, `"bắt bớ, giam cầm"`).

### 6.2 `P10H-02` Cross-Model Advisory (`36` Pairs, `3`/Palace × `12` Palaces, `gemini-4-hydrogen-high`)

- **Governance Boundary:** Strictly `advisoryOnly: true` and `separateFromFormalEditorialPolicy: true` (session `1e47d4cc-a3fb-40c1-9958-e8a9c13f7b28`; grants zero `b3-release-policy/3` editorial approvals).
- **Result:** **`23` Phase 10 wins / `1` Baseline win / `12` Ties (`95.83%` of decided)**; all 5 dimensions improved (`sourceFidelity 3.97->4.61`, `specificity 2.69->4.25`, `modifierExplanation 2.92->4.17`, `uncertaintyHonesty 3.97->4.61`, `vietnameseClarity 3.86->4.69`).
- **Inter-Model Agreement with Carbon High:** **`31/36` (`86.11%`)** exact agreement; `1` strict directional opposite solely on `P10H-AB-010` (`vu_khuc` at `phu_mau`, identical prose differing only in `undetermined` flag); **`23/23` (`100%`)** directional agreement on all substantive prose/coverage pairs.

---

## 7. Complete `36/36` Task Disposition & Merged PR Ledger (`8` PRs)

| Wave | Tasks | PR & Merge SHA | Status | Key Delivered Outcome |
| --- | --- | --- | --- | --- |
| **10A** | `P10A-01`–`P10A-05` | [`#1182`](https://github.com/hptbee/b3_tuvi/pull/1182) (`74783365`) | **DONE (`5/5`)** | Zero-drift Phase 9H repro (`140k` slots), `58,682` unknown / `856` empty-chart diagnosis, frozen 4-way zero-overlap 2,400-chart Phase 10 holdout, frozen 13-day Tết Đinh Mùi 2027 baseline ([report](../phase10a-baseline-and-tet2027/PHASE10A_DIAGNOSIS_AND_TET2027_REPORT.md)). |
| **10B** | `P10B-01`–`P10B-05` | [`#1184`](https://github.com/hptbee/b3_tuvi/pull/1184) (`a4d1dd91`), [`#1185`](https://github.com/hptbee/b3_tuvi/pull/1185) (`2ee91631`) | **DONE (`5/5`)** | Scope-008 decision register & adversarial packets, Adoption PR A (`AUTHORITY_V2.scope-008.json`, `+3` keys, `4` honestly deferred/rejected), separate Base-Move PR B (`71 -> 74` active keys, `-25,498` dev unknowns, `0` clean losses; [report](../phase10b-scope008-activation/PHASE10B_SCOPE008_POST_ACTIVATION_IMPACT.md)). |
| **10C** | `P10C-01`–`P10C-05` | [`#1186`](https://github.com/hptbee/b3_tuvi/pull/1186) (`a3d4d4a0`) | **DONE (`5/5`)** | Post-Scope-008 `168`-cell residual diagnosis (`0` evaluator defects, `0` unexplained), `tai_bach` / `quan_loc` / `phuc_duc` / `phu_the` 3-way replay, brightness/hour/L-10/school boundaries, `2,674` unresolved peers & `24/24` symmetry ([report](../phase10c-predicate-operand-hardening/PHASE10C_PREDICATE_OPERAND_HARDENING_REPORT.md)). |
| **10D** | `P10D-01`–`P10D-04` | [`#1187`](https://github.com/hptbee/b3_tuvi/pull/1187) (`f9bf2132`), [`#1188`](https://github.com/hptbee/b3_tuvi/pull/1188) (`0b0e8a86`) | **DONE (`4/4`)** | 4-class multi-source inventory beyond `J2`, verified `J1 問天梁` local absence, Trung Châu/Khâm Thiên school boundaries, first verified source-backed clauses unlocking empty & shallow charts ([audit](../phase10d-multisource-and-supporting/PHASE10D_MULTISOURCE_AND_SUPPORTING_AUDIT.md)). |
| **10E** | `P10E-01`–`P10E-05` | [`#1187`](https://github.com/hptbee/b3_tuvi/pull/1187) (`f9bf2132`), [`#1188`](https://github.com/hptbee/b3_tuvi/pull/1188) (`0b0e8a86`) | **DONE (`5/5`)** | `+99` pure-`J2` major explicit units (`#1187` `+46` M1, `#1188` `+53` M2 w/ `2` honestly withheld), `+9` Lục Cát supporting explicit (`#1188`), `75` QA/Tier-B Level-C revisions (`40` `REVISIONS-82` + `35` `REVISIONS-83`), F1 `MDC-LEVELC-MAJOR` fallback guard, `tai_loc_giap_ma:1` preserved `WITHHELD`. |
| **10F** | `P10F-01`–`P10F-04` | [`#1187`](https://github.com/hptbee/b3_tuvi/pull/1187) (`f9bf2132`) | **DONE (`4/4`)** | `29`-formation reconciliation, `LUMINARY_KHONG_TAT_ACH` direct-executor fix, Thành/Phá/Biến/Cứu Giải witness triples & order invariance, `+2` Priority-4 `quan_loc` P3 formations (`26 -> 28` released). |
| **10G** | `P10G-01`–`P10G-04` | [`#1183`](https://github.com/hptbee/b3_tuvi/pull/1183) (`44a80288`) | **DONE (`4/4`)** | Single-modifier Mệnh–Tài–Quan & Phu Thê–Mệnh–Phúc Đức journeys, single `tu_tuc` retention, 7-theme/11-layer UX polish, explicit Đại hạn/Tiểu hạn/Lưu niên profiles, view-only hold isolation & public boundary tests ([report](../phase10g-integrated-synthesis-temporal-ux/PHASE10G_INTEGRATED_SYNTHESIS_TEMPORAL_UX_REPORT.md)). |
| **10H** | `P10H-01`–`P10H-04` | Current Phase 10H PR (`#1189`) | **DONE (`4/4`)** | `127`-pair blind A/B (`PASS`), `36`-pair advisory cross-model (`PASS`), sealed 2,400 holdout (`jointImprovementClaimAllowed=true`), 10k dev & 13-day Tết 2027 paired replays, stale frontend fixture sync, integrated gates & docs closure. |

---

## 8. Preserved Non-Delegable Holds, Deferred Scope & Rollback Guidance

- **Preserved Non-Delegable External Holds:** `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, absent local `J1 問天梁`, human expert casebook verification, and all `10` `WITHHELD` V3 units (`P2M3:pha_quan:menh:{04a,05,07,12,14}`, `P2:cu_mon:tu_tuc:1`, `P2:loc_ton:dien_trach:1`, `P3:formation:tai_loc_giap_ma:1`, `P2:thien_phu:phu_the:2` pending base limb or `MDC-LEVELC-MAJOR/2`, `P2:cu_mon:tat_ach:2`).
- **Deferred Scope (Unchanged):** `Docker`, container packaging/deployment (`starRuntimePackaging.test.mjs`, `v3PublicGateway.test.mjs` — `NOT_RUN — Docker DEFERRED`), `M0`, `M1`, `P6C-T001C`, `P7B-T005`.
- **Clean Rollback Points:** Every wave landed as an independent merge commit on `main` (`#1182` `74783365`, `#1183` `44a80288`, `#1184` `a4d1dd91` [immutable append-only Scope-008 records], `#1185` `2ee91631` [single-PR Base-Move rollback to `cef7ab00` without mutating `#1184`], `#1186` `a3d4d4a0`, `#1187` `f9bf2132`, `#1188` `0b0e8a86`, `#1189`). Re-verify with `node scripts/evaluation/evaluatePhase10H.mjs --check --workers 2`, `node backend/scripts/buildV3Release.mjs --check`, and `node scripts/release/check-v3-prose-hygiene.mjs --strict`.
