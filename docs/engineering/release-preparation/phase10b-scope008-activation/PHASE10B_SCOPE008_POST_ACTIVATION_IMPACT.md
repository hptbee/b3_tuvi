# Phase 10B (`P10B-05`) — `AUTHORITY_V2` Scope-008 Post-Activation Live Impact Report

**Activated Authority Base:** `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e` (PR `#1184` `AUTHORITY_V2.scope-008.json` merge; `PUBLISHED_DOMAIN_AUTHORITY_V2_BASE` synchronized to the same SHA)  
**Pre-Activation Baseline:** `cef7ab004cc4688c225f8e1d76e8c8da6d89ff17` (PR `#1157` Scope-007; frozen Phase 10A artifacts in [`phase10a-baseline-and-tet2027/`](../phase10a-baseline-and-tet2027/PHASE10A_DIAGNOSIS_AND_TET2027_REPORT.md) left **100% unmodified**)  
**Live Runtime State:** `74` active authority keys (`2` `AUTHORITY_V1` + `72` `AUTHORITY_V2`; `+3` Scope-008 keys: `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG`, `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL`, `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`), `1,354` `RELEASED` / `8` `WITHHELD` (`1,362` registered — **`0` automatic V3 releases**)  
**Evaluation Boundary:** Read-only in-memory execution of [`diagnosePhase10A.mjs`](../../../../scripts/evaluation/diagnosePhase10A.mjs) (`runPhase10ADiagnosis({ workers: 2 })`) on the 10,000-chart fixed development corpus and [`phase10Tet2027Cohort.mjs`](../../../../scripts/evaluation/phase10Tet2027Cohort.mjs) (`evaluateTet2027Cohort()`) on the Tết Đinh Mùi 2027 cohort. **The sealed 2,400-chart Phase 10 holdout (`SEALED_FOR_PHASE_10H_ONLY`) was NOT touched.**

---

## 1. Executive Summary & Joint-Gate Invariants

Activating `AUTHORITY_V2.scope-008.json` (`P10B-05`) settles non-Mệnh `J2:553–847` listed-pair `DOES_NOT_APPLY` (`SCOPE-1`) and `PAIR_LEVEL`/`NO_TAIL` `EXCLUDED` (`EX-1`) conventions without altering any Mệnh unit, without lifting any `APPLIES` or `READY_PENDING_DECISION` unit, and without touching any of the 4 deferred/rejected groups (`B3-ADJ-v1-016`, `Q-BR-01a`, `DN_BOUNDARY_OPEN`, `SUPBR-EXT`).

| Metric | Phase 10A Frozen Baseline (`cef7ab00`) | Live Post-Scope-008 (`a4d1dd91`) | Paired Delta |
|---|---:|---:|---:|
| **Active authority keys** | `71` (`2` V1 + `69` V2) | **`74`** (`2` V1 + `72` V2) | `+3` V2 |
| **Released V3 units** | `1,354` (`8` withheld) | **`1,354`** (`8` withheld) | `0` |
| **Dev 10k `not_evaluable`** (`140,000` slots) | `58,682` (`41.92%`) | **`33,184`** (`23.70%`) | **`-25,498`** (`-18.21 pp`, `-43.45%` rel.) |
| **Dev 10k `no_applicable`** | `55,246` (`39.46%`) | **`80,744`** (`57.67%`) | **`+25,498`** (`+18.21 pp`) |
| **Dev 10k `released_with_undetermined_peers`** | `3,931` (`2.81%`) | **`2,674`** (`1.91%`) | **`-1,257`** (`-0.90 pp`, `-31.98%` rel.) |
| **Dev 10k `clean_released`** | `22,141` (`15.82%`) | **`23,398`** (`16.71%`) | **`+1,257`** (`+0.90 pp`: `+1,081` explicit, `+176` formation-only) |
| **Dev 10k Priority-4 `clean_released`** (`46,527` slots) | `9,182` (`19.73%`) | **`10,011`** (`21.52%`) | **`+829`** (`+1.78 pp`; all `+829` explicit) |
| **Dev 10k Priority-4 `not_evaluable`** | `18,590` (`39.96%`) | **`12,909`** (`27.75%`) | **`-5,681`** (`-12.21 pp`) |
| **Dev 10k empty charts** (`0` clean palaces) | `856` (`9,144` non-empty) | **`787`** (`9,213` non-empty) | **`-69`** empty charts eliminated |
| **Tết 2027 `not_evaluable`** (`624` inputs / `8,736` slots) | `3,782` (`43.29%`) | **`2,262`** (`25.89%`) | **`-1,520`** (`-17.40 pp`, `-40.19%` rel.) |
| **Tết 2027 `clean_released`** | `1,324` (`15.16%`) | **`1,400`** (`16.03%`) | **`+76`** (`+0.87 pp`: `+68` explicit, `+8` formation-only) |
| **Tết 2027 `unresolvedPeers`** | `234` (`2.68%`) | **`158`** (`1.81%`) | **`-76`** |
| **Tết 2027 distinct natal groups improved** (`338` groups) | — | **`323 / 338`** (`95.56%`) | `323` lower unknown, `36` higher clean, **`0` losses** |
| **Empirical 144-layout matrix `notEvaluable`** (`2,016` slots) | `867` (`43.0%`) | **`477`** (`23.7%`) | **`-390`** (`-19.3 pp`, `-45.0%` rel.) |

### Strict Safety & Paired Transition Invariants (10,000-Chart Dev Corpus)

Every single one of the `140,000` paired slots transitions strictly along authorized Scope-008 negative-settlement edges:

| Paired Transition (`Phase 10A` -> `Post-Scope-008`) | Slot Count | Verdict |
|---|---:|---|
| `not_evaluable -> no_applicable` | `25,498` | Authorized `SCOPE-1`/`EX-1` negative settlement |
| `released_with_undetermined_peers -> clean_explicit` | `1,081` | Authorized negative peer settlement unveiling clean explicit reading |
| `released_with_undetermined_peers -> clean_formation_only` | `176` | Authorized negative peer settlement unveiling clean formation reading |
| Unchanged (`not_evaluable`, `no_applicable`, `clean_*`, `undet_peer`) | `113,245` | Exact preservation |
| **Clean losses (`clean_* -> non-clean`)** | **`0`** | **PASS** |
| **Unknown-to-undetermined-peer shifts (`not_evaluable -> undet_peer`)** | **`0`** | **PASS** |
| **Unknown-to-clean silent lifts (`not_evaluable -> clean_*`)** | **`0`** | **PASS** |
| **`no_applicable -> not_evaluable` regressions** | **`0`** | **PASS** |
| **Runtime errors** | **`0`** | **PASS** |

Live dev outcome vector SHA-256: `7aeda808737ec2dee038c1b33493c42f77d548470a05edb04bae6d623c456fc7` (vs frozen Phase 10A baseline `5279ac6078b75486e8c952203d4142dd895c9f265227e96594ae00c7367a5dd4`).

---

## 2. Unknown Cause Attribution & Fail-Closed Preservation (10,000-Chart Dev Corpus)

| `not_evaluable` Cause | Before (`cef7ab00`) | After (`a4d1dd91`) | Delta | Notes |
|---|---:|---:|---:|---|
| `UNLIFTED_CONVENTION` | `33,975` | **`8,477`** | **`-25,498`** (`-75.05%`) | `75.05%` of all unlifted-convention unknowns eliminated |
| `LEFT_UNRESOLVED_OPERAND` | `23,097` | **`23,097`** | `0` | Zero unapproved operand/source drift |
| `DISPUTED_RULE` | `1,610` | **`1,610`** | `0` | Zero school-dispute override |
| **Total `not_evaluable`** | **`58,682`** | **`33,184`** | **`-25,498`** | `0` unexplained |

### Deferred / Rejected Group Fail-Closed Verification

| Group / Convention Volume (`scope008Volumes`) | Before (`cef7ab00`) | After (`a4d1dd91`) | Delta | Status |
|---|---:|---:|---:|---|
| `SCOPE-1` (`not_evaluable`) | `24,652` | `4,912` | `-19,740` | Remaining = unlisted co-host (`NM-S1-B`) + Mệnh (`D8A-SOLO`) holds |
| `SCOPE-1` (`undet_peer`) | `2,835` | `1,578` | `-1,257` | Remaining = Mệnh + unlisted co-host peers |
| `EX-1` (`not_evaluable`) | `9,705` | `2,002` | `-7,703` | Remaining = `ENTRY_LEVEL` (`P2:cu_mon:tu_tuc:2`) + Mệnh + unapproved-operand tails |
| `EX-1` (`undet_peer`) | `90` | `90` | `0` | Preserved |
| `CO-1` (`not_evaluable` / `undet_peer`) | `6,449` / `17` | **`6,449` / `17`** | **`0` / `0`** | Additive channel active; `0` automatic unit rewrites (`P10C` ready) |
| `B3-ADJ-v1-016` (`not_evaluable`) | `4,788` | **`4,788`** | **`0`** | **REJECT — fail-closed preserved** |
| `Q-BR-01a` (`not_evaluable`) | `501` | **`501`** | **`0`** | **DEFERRED — fail-closed preserved** |
| `DN_BOUNDARY_OPEN` (`not_evaluable`) | `1,670` | **`1,670`** | **`0`** | **DEFERRED — fail-closed preserved** |
| `SUPBR-EXT` (`not_evaluable`) | `656` | **`656`** | **`0`** | **DEFERRED — fail-closed preserved** |

---

## 3. Per-Palace Breakdown — 10,000-Chart Development Corpus

`menh` has **exact `0` drift** across every bucket. Seven of the eleven non-Mệnh palaces drop to **`0` `released_with_undetermined_peers`** (`phu_mau`, `phuc_duc`, `quan_loc`, `thien_di`, `tu_tuc`, `phu_the`, `huynh_de`), and `tai_bach` drops from `527` to `17` (`-510`) while cutting `not_evaluable` by `-3,520`.

| Palace | Clean (Before -> After, Delta) | Explicit (Before -> After, Delta) | Undet Peer (Before -> After, Delta) | No Applicable (Before -> After, Delta) | Not Evaluable (Before -> After, Delta) |
|---|---:|---:|---:|---:|---:|
| `menh` | `3,236 -> 3,236` (`0`) | `2,211 -> 2,211` (`0`) | `2,386 -> 2,386` (`0`) | `3,116 -> 3,116` (`0`) | `2,868 -> 2,868` (`0`) |
| `phu_mau` | `846 -> 884` (`+38`) | `846 -> 884` (`+38`) | `38 -> 0` (`-38`) | `6,595 -> 8,841` (`+2,246`) | `4,194 -> 1,948` (`-2,246`) |
| `phuc_duc` | `2,121 -> 2,136` (`+15`) | `1,301 -> 1,316` (`+15`) | `15 -> 0` (`-15`) | `6,038 -> 7,708` (`+1,670`) | `3,549 -> 1,879` (`-1,670`) |
| `dien_trach` | `2,157 -> 2,253` (`+96`) | `1,007 -> 1,031` (`+24`) | `113 -> 17` (`-96`) | `4,492 -> 6,903` (`+2,411`) | `4,822 -> 2,411` (`-2,411`) |
| `quan_loc` | `2,351 -> 2,435` (`+84`) | `1,507 -> 1,591` (`+84`) | `84 -> 0` (`-84`) | `6,240 -> 6,531` (`+291`) | `2,901 -> 2,610` (`-291`) |
| `no_boc` | `990 -> 1,034` (`+44`) | `990 -> 1,034` (`+44`) | `95 -> 51` (`-44`) | `5,045 -> 7,491` (`+2,446`) | `5,514 -> 3,068` (`-2,446`) |
| `thien_di` | `2,494 -> 2,524` (`+30`) | `1,669 -> 1,699` (`+30`) | `30 -> 0` (`-30`) | `3,966 -> 6,839` (`+2,873`) | `5,230 -> 2,357` (`-2,873`) |
| `tat_ach` | `2,940 -> 3,083` (`+143`) | `1,033 -> 1,072` (`+39`) | `346 -> 203` (`-143`) | `2,093 -> 5,296` (`+3,203`) | `6,277 -> 3,074` (`-3,203`) |
| `tai_bach` | `1,571 -> 2,081` (`+510`) | `775 -> 1,285` (`+510`) | `527 -> 17` (`-510`) | `1,858 -> 5,378` (`+3,520`) | `7,646 -> 4,126` (`-3,520`) |
| `tu_tuc` | `735 -> 742` (`+7`) | `735 -> 742` (`+7`) | `7 -> 0` (`-7`) | `6,754 -> 8,481` (`+1,727`) | `4,275 -> 2,548` (`-1,727`) |
| `phu_the` | `2,024 -> 2,259` (`+235`) | `1,187 -> 1,422` (`+235`) | `235 -> 0` (`-235`) | `4,309 -> 6,179` (`+1,870`) | `5,175 -> 3,305` (`-1,870`) |
| `huynh_de` | `676 -> 731` (`+55`) | `676 -> 731` (`+55`) | `55 -> 0` (`-55`) | `4,740 -> 7,981` (`+3,241`) | `6,231 -> 2,990` (`-3,241`) |
| **Total** | **`22,141 -> 23,398` (`+1,257`)** | **`13,937 -> 15,018` (`+1,081`)** | **`3,931 -> 2,674` (`-1,257`)** | **`55,246 -> 80,744` (`+25,498`)** | **`58,682 -> 33,184` (`-25,498`)** |

---

## 4. Tết Đinh Mùi 2027 Priority Cohort Impact (`624` Inputs / `338` Distinct Groups)

Window: `23/12 Bính Ngọ` -> `06/01 Đinh Mùi` (`2027-01-30`..`2027-02-11` UTC+7, `624` inputs = `8,736` major-star placements, `338` distinct natal groups) plus `96` adjacent control inputs (`2027-01-29` & `2027-02-12`).

- **624 Priority Inputs:**
  - `notEvaluable`: `3,782` (`43.29%`) -> **`2,262`** (`25.89%`, **`-1,520`**, `-17.40 pp`)
  - `noApplicable`: `3,396` -> **`4,916`** (**`+1,520`**)
  - `clean`: `1,324` (`15.16%`) -> **`1,400`** (`16.03%`, **`+76`**: `cleanExplicit` `766 -> 834` [`+68`], `cleanDerived` `452 -> 452` [`0`], `cleanFormationOnly` `106 -> 114` [`+8`])
  - `priority4Clean`: `544` -> **`592`** (**`+48`**)
  - `unresolvedPeers`: `234` -> **`158`** (**`-76`**)
  - `emptyInputs`: `50` -> **`46`** (`nonEmptyInputs`: `574 -> 578`; `lateTyNotEvaluableInputs`: `4 -> 4` preserved)
  - `errors`: **`0`**
- **338 Distinct Natal Groups (Paired Before vs After):**
  - `emptyDistinctGroups`: `29` -> **`27`** (`nonEmptyDistinctGroups`: `309 -> 311`)
  - Groups with reduced `notEvaluable`: **`323 / 338`** (`95.56%`)
  - Groups with increased `clean`: **`36 / 338`** (`10.65%`)
  - Groups with any clean loss or worsened `notEvaluable`: **`0` / `0`**
- **96 Adjacent Controls (`2027-01-29`, `2027-02-12`):**
  - `clean`: `204` -> **`210`** (`+6`)
  - `notEvaluable`: `544` -> **`308`** (`-236`)
  - `errors`: **`0`**

| Palace (`624` Tết Inputs) | Clean (Before -> After, Delta) | Undet Peer (Before -> After, Delta) | No Applicable (Before -> After, Delta) | Not Evaluable (Before -> After, Delta) |
|---|---:|---:|---:|---:|
| `menh` | `224 -> 224` (`0`) | `120 -> 120` (`0`) | `194 -> 194` (`0`) | `142 -> 142` (`0`) |
| `phu_mau` | `44 -> 48` (`+4`) | `4 -> 0` (`-4`) | `412 -> 514` (`+102`) | `240 -> 138` (`-102`) |
| `phuc_duc` | `120 -> 120` (`0`) | `0 -> 0` (`0`) | `404 -> 500` (`+96`) | `192 -> 96` (`-96`) |
| `dien_trach` | `154 -> 162` (`+8`) | `8 -> 0` (`-8`) | `252 -> 400` (`+148`) | `310 -> 162` (`-148`) |
| `quan_loc` | `164 -> 174` (`+10`) | `10 -> 0` (`-10`) | `372 -> 388` (`+16`) | `178 -> 162` (`-16`) |
| `no_boc` | `98 -> 104` (`+6`) | `28 -> 22` (`-6`) | `302 -> 402` (`+100`) | `320 -> 220` (`-100`) |
| `thien_di` | `138 -> 138` (`0`) | `0 -> 0` (`0`) | `228 -> 416` (`+188`) | `406 -> 218` (`-188`) |
| `tat_ach` | `184 -> 192` (`+8`) | `24 -> 16` (`-8`) | `108 -> 320` (`+212`) | `448 -> 236` (`-212`) |
| `tai_bach` | `64 -> 94` (`+30`) | `30 -> 0` (`-30`) | `102 -> 366` (`+264`) | `552 -> 288` (`-264`) |
| `tu_tuc` | `8 -> 8` (`0`) | `0 -> 0` (`0`) | `408 -> 524` (`+116`) | `320 -> 204` (`-116`) |
| `phu_the` | `92 -> 100` (`+8`) | `8 -> 0` (`-8`) | `328 -> 448` (`+120`) | `300 -> 180` (`-120`) |
| `huynh_de` | `34 -> 36` (`+2`) | `2 -> 0` (`-2`) | `286 -> 444` (`+158`) | `374 -> 216` (`-158`) |
| **Total** | **`1,324 -> 1,400` (`+76`)** | **`234 -> 158` (`-76`)** | **`3,396 -> 4,916` (`+1,520`)** | **`3,782 -> 2,262` (`-1,520`)** |

---

## 5. Post-Scope-008 Residual Unknown Ranking (Baseline for `P10C-01..05`)

Top remaining unknown cells on the 10,000-chart dev corpus after Scope-008 activation:

1. `thai_duong|tai_bach`: `777` `not_evaluable` (`3` clean, `34` no-app, `2` undet-peer)
2. `thai_duong|no_boc`: `736` `not_evaluable` (`25` clean, `9` no-app, `51` undet-peer)
3. `cu_mon|thien_di`: `620` `not_evaluable` (`229` clean)
4. `tham_lang|phu_the`: `548` `not_evaluable` (`105` clean, `217` no-app)
5. `thien_luong|tai_bach`: `532` `not_evaluable` (`90` clean, `212` no-app, `15` undet-peer)
6. `that_sat|menh`: `516` `not_evaluable` (`309` undet-peer)
7. `that_sat|tu_tuc`: `509` `not_evaluable` (`86` clean, `254` no-app)
8. `tham_lang|dien_trach`: `480` `not_evaluable` (`79` clean, `239` no-app, `17` undet-peer)
9. `tham_lang|tai_bach`: `454` `not_evaluable` (`52` clean, `319` no-app)
10. `thien_luong|huynh_de`: `448` `not_evaluable` (`47` clean, `330` no-app)

These residuals (`33,184` dev / `2,262` Tết `not_evaluable`, including `6,449` `CO-1` non-netting placements now unlocked for clean `P10C` authoring under `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`) form the clean, verified baseline for `P10C-01..05`.

---

## 6. Rollback Procedure (`P10B-05`)

Because `AUTHORITY_V2` preserves immutable append-only history on PR A (`a4d1dd919f99771bd0484d9f01517e79edc9de9e`, `AUTHORITY_V2.scope-008.json`, the 3 `AI_DELEGATED_DOMAIN_DECISION` records, and `adoptionPins.v2.json`), reverting Scope-008 runtime activation is a clean single-PR rollback of Base-Move PR B **without rewriting Git history or editing/removing immutable PR A files**:

1. **Revert the two authority V2 base pins back to Scope-007 (`cef7ab004cc4688c225f8e1d76e8c8da6d89ff17`):**
   - `backend/src/knowledge/v3Release/v3Runtime.js` (`V3_DOMAIN_AUTHORITY_V2_BASE = 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17'`)
   - `backend/src/knowledge/semantics/domainContracts/publishedAuthority.js` (`PUBLISHED_DOMAIN_AUTHORITY_V2_BASE = 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17'`)
2. **Restore coupled base-pin assertions and regenerated docs:**
   - Revert PR B's base-pin edits in the 17 test files and `scripts/research/validate-cross-school-disputes.mjs` via `git revert <PR-B-merge-sha> -m 1` (preserving PR A `a4d1dd91` intact on `main`).
   - Re-verify regenerated specs and coverage matrix (`build-chinhtinh-coverage.mjs --check`, `MDC-SUPCTX-S4/build-and-verify.mjs --check`, `Q1-COSTAR-MAJOR-TAIL/build-and-verify.mjs --check`).
3. **Post-rollback verification:**
   - Confirm live `defaultV3Release` resolves exactly `71` active keys (`69` V2 + `2` V1), `1,354` released / `8` withheld (`0` release drift), and `diagnosePhase10A.mjs --check` reproduces exact Phase 10A baseline parity (`58,682` `not_evaluable`, `22,141` clean, `3,931` unresolved peers).
   - Re-run `domainContractsTrust.test.mjs`, `domainAuthorityV2*.test.mjs`, `scope008Scope1Ex1Co1.test.mjs`, `v3DomainServed.integration.test.mjs`, and `phase10aBaselineAndTet2027.test.mjs`.
