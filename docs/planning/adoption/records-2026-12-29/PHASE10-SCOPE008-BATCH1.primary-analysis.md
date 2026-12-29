# AUTHORITY_V2 Scope-008 (Batch 1 of 2) — Independent Primary Domain Analysis (`SCOPE-1`, `EX-1`, `B3-ADJ-v1-016`)

- **Role:** `PRIMARY_ANALYSIS` (`Gemini Carbon High` / `gemini-4-carbon-high`, provider `google`)
- **Delegation Authority:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`)
- **Inspected Snapshot (Read-Only):** `D:\Project\b3_tuvi\.worktrees\anti1-p10a-diag-holdout-tet2027` @ `HEAD` `ef5ae03d` (post Phase 9H `816d4a5a` / Phase 10 plan `91f8d102`)
- **Live V3 Baseline Verified:** `1,362` registered V3 candidates (`1,354` `released`, `8` `withheld`); `71` active authority decision keys (`2` `AUTHORITY_V1` + `69` `AUTHORITY_V2` across `genesis` + `scope-001..007`).
- **Governance & External Holds Preserved Untouched:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `P3:formation:tai_loc_giap_ma:1` (`WITHHELD`), `M0`/`M1` `DEFERRED`, `Docker` `DEFERRED`.

---

## 0. Executive Summary of Recommendations & Architectural Guardrails

| Decision Group | Registered Units (`Released` / `Withheld`) | Historical Phase 9A `not_evaluable` (`10k` dev) | Live Phase 9H (`ef5ae03d`) `10k` Footprint | Primary Recommendation | Proposed `AUTHORITY_V2` Contract & Decision Key | Prose Revision Needed on Released Units? |
| --- | --- | --- | --- | --- | --- | --- |
| **`SCOPE-1`** (Non-Mệnh solo-host conventions) | **`91`** (`91` released / `0` withheld: `14` M3 `Mệnh` + `77` non-Mệnh P2) | `20,773` (`CONVENTION:SCOPE-1`) + `2,469` (`CONVENTION_OPEN:SCOPE-1`) | **`19,266`** `not_evaluable` + **`1,342`** `undet_peer` (`CONVENTION:SCOPE-1`); `1,673` `not_evaluable` + `1,259` `undet_peer` (`CONVENTION_OPEN:SCOPE-1`) | **`NARROW` (Option B):** Authorize convention-free **`DOES_NOT_APPLY`** settlement on non-Mệnh `J2:553–847` solo-host units **only when** a co-host `X` is present whose pair reading is explicitly listed in the host's own J2 entry (or the clause is branch-restricted to solo seats). Keep unlisted co-hosts (`35` `NM-S1-B` units) and `Mệnh` (`MDC-D8A/1#D8A-SOLO`) **`UNRESOLVED`**. | `MDC-P2-SCOPE1/1` → `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` | **No (`0 / 77` units):** `100%` of released non-Mệnh `SCOPE-1` units already state `chính tinh duy nhất`, listed-pair non-applicability, and unlisted-cohost `UNRESOLVED` in `conditionVi`. |
| **`EX-1`** (Exclusion-tail attachment scope) | **`135`** (`134` released / `1` withheld `P2:cu_mon:tu_tuc:1`: `1` M3 `Mệnh` + `134` non-Mệnh P2) | `8,886` (`CONVENTION:EX-1`) + `149` (`CO-1+EX-1`) | **`8,886`** `not_evaluable` (`CONVENTION:EX-1`) + `149` (`CO-1+EX-1`), `21` (`DSP-12+EX-1`), `28` (`CONVENTION_OPEN:EX-1`), `35` `undet_peer` (`DSP-64+EX-1`) | **`NARROW` (Option B):** Authorize conservative **`ENTRY_LEVEL`** exclusion settlement strictly for **`intrinsicResult === 'EXCLUDED'`** on non-Mệnh `J2:553–847` contrary adverse malefic tails (`PAIR_LEVEL` / `NO_TAIL` alternatives). Zero new `APPLIES` readings manufactured; `MDC-LEVELC/2` fallback stays blocked on `EXCLUDED`; unknown operands and `P2:cu_mon:tu_tuc:2` (`ENTRY_LEVEL` competing benefic count) remain **`UNRESOLVED`**. | `MDC-P2-EX1/1` → `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` | **No (`0 / 116` eligible units):** All eligible released units already state host-palace exclusion and disclose the classical tail-attachment ambiguity in `exclusionVi`. |
| **`B3-ADJ-v1-016`** (Bare `加/見` opposite-palace locus) | **`141`** (`140` released / `1` withheld `P2:cu_mon:tu_tuc:1`; `0` `Mệnh` in V3 release) | `2,983` (`CONVENTION:B3-ADJ-v1-016`) (`4,788` touching `B3-ADJ-v1-016`) | **`2,983`** `not_evaluable` (`CONVENTION:B3-ADJ-v1-016`, Regime A) + **`1,805`** `not_evaluable` (`UNRESOLVED` Regime B touching `B3-ADJ-v1-016` = `4,788` total) | **`REJECT` (Option A — Keep Fail-Closed / Hold):** Do **not** adopt `HOST_ONLY` opposite-palace promotion in `AUTHORITY_V2`. `B3-ADJ-v1-016` is decisive **exclusively** when an adverse malefic sits in `對宮` (`xung chiếu`); adopting `HOST_ONLY` manufactures positive `APPLIES` readings against `J2:601` (`次看對宮有沖刑否`), contradicts active `AUTHORITY_V2` rulings `MDC-P2SETS/1#P2-KIAN`, `MDC-P2SETS/1#P2-SISHA`, and `MDC-SUPCTX/1#SUP-ZONE`, splits Regime A (`66`) vs Regime B (`67`) inside the same palaces/units, contradicts `P2:thai_duong:quan_loc:1`'s pinned `exclusionVi`, and violates `v3Runtime.js` `servedUnder` positive-lift gateway invariants. | **None (`REJECT` — omit from `AUTHORITY_V2.scope-008.json`)** *(Conditional reference ID documented in §3.5 only to prove why narrowing still fails)* | N/A under **`REJECT`** (if ever overridden, `P2:thai_duong:quan_loc:1` + `65` Regime A `servedUnder` digests would require re-authoring & re-review). |

### Cross-Cutting Runtime & Authority Invariants Discovered During Code Audit
1. **Hard V1/V2 Contract Isolation (`V2_AMBIGUOUS_WITH_V1` / `COMBINED_AMBIGUOUS`):**
   - `MDC-D8/1` (`D8-REG`, `D8-L-AGREE/2`) and `MDC-D8A/1` (`D8A-SOLO`) are active in **`AUTHORITY_V1`** (`docs/planning/adoption/M3-D8.adoption.json`, `M3-D8A.adoption.json`).
   - `backend/src/knowledge/semantics/domainContracts/authorityV2.js:112, 230` (`parseV2ScopeExtension`, `loadV2Authority`) and `authority.js:281` (`inspectCombined`) **fatally close/degrade combined authority** if any contract ID active in `V1` (or prior `genesis`/`scope-001..007`) is declared in `AUTHORITY_V2.scope-008.json`. Furthermore, `contracts.js:608` (`DECISION_ID_NOT_UNIQUE`) requires every `#<decisionId>` suffix to be globally unique across `CONTRACTS`.
2. **Why Determinate Negative/Exclusion Outcomes Currently Become `not_evaluable` (`undetermined`):**
   - `backend/src/knowledge/semantics/interpretationV3/applicability.js:463-526` (`evaluateApplicability`) runs `data.plan` (`p2AlternativePlan` in `p2ExecutionPlan.js:54-106`). Whenever an `ADMISSIBLE` `PROJECT_CONVENTION` alternative produces an outcome different from `current.result`, `decisive.add(id)` populates `base.conventions = [...decisive].sort()` — **even when `current.result` is `'DOES_NOT_APPLY'` or `'EXCLUDED'` or `'UNRESOLVED'`**.
   - `domainContractBatch.js:184-352, 790-900, 945-949`: `m3Intrinsic` only covers the `313` M3 `Mệnh` units (`loadM3Units()`), `d8aScope.js:54` hardcodes `solo.target === 'menh'`, `p2PendingOutcome` lifts `P2_DECISION_PENDING` without touching `base.conventions`, and `READY` non-M3 units hit `if (!view) return evaluateV3Applicability(handle, chartHandle)` (`line 948`).
   - `v3Execution.js:691-698` only passes `{ capability }` when `underDecision === true` (`released.servedUnder != null`) AND `unitId` is in `WAVE_UNIT_SET`, `PALACE_FAMILY_UNIT_SET`, `SUP_CTX_DECISION_SET`, or `QUAN_LOC_DECISION_UNIT_SET` — leaving `REF001_EXECUTED_SET`, `TAI_BACH_UNIT_IDS`, undeclared `QUAN_LOC` batch-1 units, and all `servedUnder: null` `PALACE_FAMILY` units without capability evaluation.
   - `v3Runtime.js:211, 290, 327` (`servedUnderDecision`, `isConventionFreeNeg`, `evalStandardRecord`) requires `!actual.conventions.length`. Any remaining convention in `actual.conventions` sets `undetermined = true` → `not_evaluable` (or `released_with_undetermined_peers`) and blocks `MDC-LEVELC/2` `derived_fallback` (`line 350`).
3. **Critical `servedUnder` Digest Compatibility Constraint (`v3Runtime.js:211`):**
   - `58 / 91` `SCOPE-1` units and `72 / 134` released `EX-1` units already carry digest-pinned `servedUnder` declarations (`P2-BR`, `P2-SETS`, `L-10`), while `33 / 91` `SCOPE-1` and `62 / 134` released `EX-1` units carry `servedUnder: null`.
   - `servedUnderDecision` (`v3Runtime.js:211`) enforces `sortedEqual(meta.decisions, declared.decisions)` on positive `APPLIES_UNDER_CONVENTION` outputs. Therefore, runtime wiring for `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` (`DOES_NOT_APPLY` only) and `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` (`EXCLUDED` only) MUST:
     1. Apply capability-gated convention clearance across all non-Mệnh P2 families (`REF001`, `TAI_BACH`, `QUAN_LOC`, `PALACE_FAMILY`) **only on matching negative/exclusion outcomes** (`DOES_NOT_APPLY` for `SCOPE-1`; `EXCLUDED` for eligible `EX-1`), removing the settled convention ID from `actual.conventions` so `isConventionFreeNeg` (`v3Runtime.js:289-294`) evaluates `true`; and
     2. **Never mutate `meta.decisions` on `APPLIES` / `APPLIES_UNDER_CONVENTION` evaluations**, preserving `sortedEqual(meta.decisions, declared.decisions)` on every existing `servedUnder` record with zero clean-serving regressions and zero re-digesting of released candidates.

---

## 1. Group 1: `SCOPE-1` — Solo-Host Interpretation Conventions Outside `Mệnh`

### 1.1 Exact Code & Authority Footprint
- **Files & Evaluators Emitting / Blocking `SCOPE-1`:**
  - **Convention Registry:** `docs/knowledge/research/v3-domain-rulings-p1/conventions.json` (`id: "SCOPE-1"`, `status: "PROPOSED"`, `admissibleAlternatives: ["REPLACE", "DIRECTIONAL", "ADD"]`, `chosen: "DIRECTIONAL"` in P1 M3; `REPLACE` in P2 palace rulings `docs/knowledge/research/v3-domain-rulings-p1/P2_RULINGS.md` / `p2-conventions.json`).
  - **Plan Compilation:** `backend/src/knowledge/semantics/interpretationV3/p2ExecutionPlan.js:54-106` (`p2AlternativePlan`) compiles unit `alternatives[]` where `conventionId === 'SCOPE-1'` (all `68` executable non-Mệnh solo-gate units carry `alternativeId: "ADD"` / `SOLO_GATE_REMOVE` at `condition` path `$`).
  - **Intrinsic Evaluation:** `backend/src/knowledge/semantics/interpretationV3/applicability.js:463-526` (`evaluateApplicability`): when a chart has a listed co-host `X` in `palace`, `unit.condition` (`host_stars{target: palace, stars:[host], mode:'exact'}`) evaluates to **`DOES_NOT_APPLY`**, while the `ADD (SOLO_GATE_REMOVE)` alternative strips the `exact` solo gate and evaluates to `APPLIES` / `EXCLUDED` / `UNRESOLVED` (`!== 'DOES_NOT_APPLY'`), adding `'SCOPE-1'` to `base.conventions`.
  - **M3 `Mệnh` Scope Evaluator (V1-only, hardcoded to `'menh'`):** `backend/src/knowledge/semantics/domainContracts/d8aScope.js:51-82` (`evaluateScope1`), wired via `domainContractBatch.js:244-273` (`m3Intrinsic`), checks `solo.target === 'menh'` (`line 54`) under `DK.D8A_SOLO` (`MDC-D8A/1#D8A-SOLO`). Non-Mệnh P2 units never enter `evaluateScope1`.
  - **Public Gateway Rejection:** `backend/src/knowledge/v3Release/v3Runtime.js:289-294, 325-334` (`isConventionFreeNeg`, `evalStandardRecord`) sees `actual.result === 'DOES_NOT_APPLY'` with `actual.conventions === ['SCOPE-1']` (non-empty) and rejects it as `undetermined = true`.
  - **Contrast with `MAJOR_CT13_EXPLICIT` (`24` newer Phase B1/W12/W13/8B/9C solo units):** Compiled via `p2MajorCompletion.js` under `MDC-CT13/1#CT13-SOLO` (`AUTHORITY_V2.scope-005.json`), those `24` units encode `host_stars(..., mode:'exact')` with **no** `ADD` alternative, already returning convention-free `DOES_NOT_APPLY` on co-hosted seats.
- **Exact Registered Unit Counts (`91` Total = `91` `released`, `0` `withheld`; `58` with `servedUnder`, `33` `servedUnder: null`):**
  - **M3 `Mệnh` (`14` released units — already governed by `MDC-D8A/1#D8A-SOLO` in `AUTHORITY_V1`, OUT OF SCOPE for V2):**
    - `WAVE1_M3_MENH` (`6`): `P2M3:pha_quan:menh:02`, `P2M3:pha_quan:menh:03`, `P2M3:pha_quan:menh:24a`, `P2M3:vu_khuc:menh:02`, `M3:menh:cu_mon:08d`, `M3:menh:thien_tuong:02`.
    - `WAVE2_M3_MENH` (`8`): `M3:menh:tham_lang:05a`, `M3:menh:thien_luong:02`, `M3:menh:thien_luong:07a`, `M3:menh:that_sat:02`, `M3:menh:that_sat:19`, `M3:menh:thai_am:02`, `M3:menh:thai_duong:02a`, `M3:menh:thai_duong:06a` *(plus `P3:formation:phiem_thuy_dao_hoa:1` citing `MDC-D8A/1#D8A-SOLO`)*.
    - AST shape (`14/14`): `or(host_stars{target:'menh', stars:[host], mode:'exact'}, unresolved{operand:'formation'})` at `$.items[1]` (`9`) or `$.items[2]` (`5`), with both `REPLACE` and `ADD` alternatives.
  - **Non-Mệnh P2 (`77` released units, `0` withheld — `1` `QUAN_LOC`, `13` `TAI_BACH`, `63` `PALACE_FAMILY` across all 11 non-Mệnh palaces: `tai_bach: 12, tat_ach: 10, thien_di: 8, huynh_de: 8, quan_loc: 7, dien_trach: 7, no_boc: 6, tu_tuc: 6, phu_the: 5, phu_mau: 5, phuc_duc: 3`):**
    1. **Sub-class `NM-S1-A` (`33` released units — Exhaustive Own-Entry Pair Listing or Solo-Only Branch Seat):**
       - Every astronomically possible 2-main-star co-host of `host` is explicitly named in a dedicated `X同…` sub-clause of `host`'s own J2 palace entry (e.g., `P2:thien_co:phu_mau:1` at `J2:820–821` lists `太陰同`, `天梁同`, `巨門` covering all 3 possible co-hosts of `Thiên Cơ`), OR the clause is branch-gated to solo-only seats (`P2:pha_quan:dien_trach:1` at `J2:779` `在子午宮`). Verified: **`0 / 68`** solo-gate units omit an unlisted co-host without an `unresolved` arm.
       - Predicate AST:
         ```json
         {"op":"host_stars","target":"<PALACE>","stars":["<HOST>"],"mode":"exact"}
         ```
         (at `$`, or wrapped in `and(host_stars(..., exact), brightness(...))`), plus `alternatives: [{ conventionId: "SCOPE-1", alternativeId: "ADD (SOLO_GATE_REMOVE)", path: "$" }]`.
    2. **Sub-class `NM-S1-B` (`35` released units — Partial Own-Entry Pair Listing + Explicit Unlisted-Cohost `UNRESOLVED` Guard Arms):**
       - `host`'s own J2 palace entry lists *some* `X同…` co-hosts, while omitting $\ge 1$ astronomically possible co-host `Y`.
       - Predicate AST:
         ```json
         {
           "op": "or",
           "items": [
             {"op":"host_stars","target":"<PALACE>","stars":["<HOST>"],"mode":"exact"},
             {"op":"and","items":[
               {"op":"same_palace","target":"<PALACE>","starIds":["<HOST>","<UNLISTED_COHOST_Y>"]},
               {"op":"unresolved","operand":"formation","reasonCode":"CONVENTION_OPEN"}
             ]}
           ]
         }
         ```
         (or grade-gated per arm), plus `ADD (SOLO_GATE_REMOVE)` in `alternatives[]`.
       - Concrete examples: `P2:tu_vi:tai_bach:2` (`J2:634` lists `破軍同, 天相同, 天府同, 七殺同`; omits `貪狼同` → `tham_lang` arm evaluates `UNRESOLVED`); `P2:tu_vi:phu_the:1` (`J2:577` lists `天府同, 天相同, 貪狼同, 破軍同`; omits `七殺同` → `that_sat` arm evaluates `UNRESOLVED`).
    3. **Sub-class `NM-S1-C` (`9` released units — Non-Decisive / Disclosure-Only `SCOPE-1`):**
       - `8` pair units (`P2:tu_vi:quan_loc:1`, `P2:thien_luong:quan_loc:1`, `P2:thien_luong:quan_loc:2`, `P2:thien_phu:quan_loc:1`, `P2:tu_vi:tu_tuc:1`, `P2:thai_am:phu_mau:6`, `P2:thien_co:tu_tuc:7`, `P2:thien_dong:tat_ach:1`) carry `SCOPE-1` only in `notComputable[]` with `0` `SCOPE-1` nodes/alternatives; `1` solo-branch unit (`P2:that_sat:huynh_de:1`, `J2:566` `在子午寅申宮`) restricts to branches where `Thất Sát` is astronomically always solo, so `ADD` never diverges.
- **10,000-Chart Corpus Footprint (Phase 9A vs Live Phase 9H `ef5ae03d`):**
  - On **solo-host charts**, `unit.condition` (`exact`) and `ADD` (`SOLO_GATE_REMOVE`) **already agree** (`SCOPE-1` is non-decisive on `100%` of solo-host placements).
  - The **`19,266` `not_evaluable` + `1,342` `released_with_undetermined_peers` = `20,608` `CONVENTION:SCOPE-1`** placements on live `HEAD` (historically `20,773` `not_evaluable` in Phase 9A before Phase 9C/9G added released pair peers) occur **100% exclusively on co-hosted non-Mệnh placements where the present co-host `X` IS explicitly listed as an `X同…` clause in the host's own J2 entry**, so `intrinsicResult === 'DOES_NOT_APPLY'` and `conventions === ['SCOPE-1']`.
  - Meanwhile, **`CONVENTION_OPEN:SCOPE-1`** (`1,673` `not_evaluable` + `1,259` `undet_peer` on `HEAD`) represents `intrinsicResult === 'UNRESOLVED'` from M3 `Mệnh` co-hosted charts (`MDC-D8A/1#D8A-SOLO`) plus non-Mệnh `NM-S1-B` unlisted co-hosts.

### 1.2 Primary Classical Source Evidence (`J2` *Tử Vi Đẩu Số Toàn Thư* Quyển 2)
Inspection of `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (`J2:553–847`, LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`) establishes a clear distinction between genuine classical text structure and project encoding conventions:
1. **Classical Chapter Grammar (`J2:553–847` vs `Mệnh` `J2:130–392`):**
   - Unlike the `Mệnh` chapters (which mix 12-branch poems, general attributes, and scattered aphorisms), all 11 non-Mệnh palace chapters are organized as 14-star dictionary catalogs where each star entry begins with a bare or brightness-keyed opening (`入廟/旺/陷`) and immediately dispatches into explicit co-host sub-clauses (`<Cohost>同…`):
     - `J2:577` (`Phu Thê`, `Tử Vi`): `紫微晚聘諧老性剛，天府同諧老，天相同小配吉，貪狼同因色見荒，破軍同刑克，加羊陀火鈴亦刑。`
     - `J2:605` (`Tử Tức`, `Tử Vi`): `紫微男三女二，加左右昌曲有五人… 天府同主有五人，天相同三四人，破軍同三人… 貪狼同二人。`
     - `J2:609` (`Tử Tức`, `Vũ Khúc`): `武曲主一子… 破軍同主刑，止有一人… 貪狼晚招二子，天相同先招祀子，七殺同主孤。`
     - `J2:665` (`Tật Ách`, `Tử Vi`): `紫微災少，天府同亦少，天相同皮胎勞… 貪狼同荒淫之疾。`
     - `J2:590` (`Phu Thê`, `Thất Sát`): `七殺早克，武曲同亦克… 廉貞同克重生離。`
2. **Why Own-Entry Listed Pairs Classically Supersede the Bare Opening (While Unlisted Pairs Remain Genuinely Open):**
   - **Explicit `亦` ("also") restatements (`J2:665 天府同亦少`, `J2:590 武曲同亦克`, `J2:721 廉貞同亦少`):** If the opening `紫微災少` or `七殺早克` automatically applied (`ADD`) to co-hosted seats, writing `天府同亦少` ("with Thiên Phủ co-hosted, *also* few disasters") would be redundant. The author repeats the verdict with `亦` precisely because each listed `X同` branch replaces the bare opening for pair `X`.
   - **Incompatible sibling/child counts and opposite polarities (`J2:605 男三女二` vs `破軍同三人` / `貪狼同二人`; `J2:577 諧老` vs `破軍同刑克`):** Applying both the solo opening and the listed `X同` pair clause (`ADD`) produces contradictory child/sibling counts and self-contradictory marriage verdicts on the same pair seat.
   - **Contrast with Explicit `獨守` / `單居` (`J2:678 巨門單居`, `J2:696 天機獨守`, `J2:797 廉貞獨守`, `J2:825 天同獨守`) and Omitted Co-Hosts:** Only ~4 lines write `獨守/單居` literally; elsewhere solo scope is inferred from the entry's `<opening> + <X同 dispatch>` contrast (a project structural convention). Crucially, when an entry **omits** a possible co-host `Y` (e.g., `J2:577` `Tử Vi` at `Phu Thê` omitting `七殺同`, while `J2:590` `Thất Sát` at `Phu Thê` also omits `紫微同`; or `J2:634` `Tử Vi` at `Tài Bạch` omitting `貪狼同` while `J2:641` `Tham Lang` lists `紫微同豐足`), the text contains **no own-entry `Y同` clause to supersede the opening**. Whether the opening (`ADD`), the co-host's entry (`DIRECTIONAL`), or silence (`REPLACE`) governs `Y` is a genuine classical textual gap.

### 1.3 Competing Options & Exact Semantics

| Chart Condition (for Non-Mệnh `SCOPE-1` Unit of Host $H$ at Palace $P$) | **Option A: Keep Fail-Closed** (Current Baseline) | **Option B (`NARROW` — Recommended): Listed-Pair Supersession Negative Settlement** | **Option C (`BROAD`): Universal `REPLACE` Across All Co-Hosts (incl. Unlisted &/or `Mệnh`)** |
| --- | --- | --- | --- |
| 1. $H$ is **solo** main star at $P$ (`host_stars exact [H]` matches), condition & exclusions pass | `APPLIES` / `APPLIES_UNDER_CONVENTION` (served; `SCOPE-1` non-decisive) | **Unchanged:** `APPLIES` / `APPLIES_UNDER_CONVENTION` (served) | **Unchanged:** `APPLIES` / `APPLIES_UNDER_CONVENTION` (served) |
| 2. $H$ is **solo** at $P$, host-palace exclusion matches | `EXCLUDED` (`SCOPE-1` non-decisive) | **Unchanged:** `EXCLUDED` | **Unchanged:** `EXCLUDED` |
| 3. $H$ is co-hosted at $P$ with **`X` explicitly listed** in $H$'s own J2 entry (`NM-S1-A` & listed pairs of `NM-S1-B`) | `DOES_NOT_APPLY` + `conventions:['SCOPE-1']` → **`not_evaluable` / `undet_peer`** | **Convention-free `DOES_NOT_APPLY`** (`'SCOPE-1'` cleared; dedicated `X同` pair unit or `MDC-LEVELC/2` governs cleanly) | Convention-free `DOES_NOT_APPLY` |
| 4. $H$ is co-hosted at $P$ with **`Y` omitted** from $H$'s own J2 entry (`35` `NM-S1-B` units) | `UNRESOLVED` (`CONVENTION_OPEN:SCOPE-1`) | **Unchanged: `UNRESOLVED`** (`and(same_palace([H,Y]), unresolved)` preserved; blocks `MDC-LEVELC/2` fallback!) | Rewrites AST to `DOES_NOT_APPLY` (**Unsafe:** erases classical textual silence & contradicts `35` pinned `conditionVi` texts!) |
| 5. `mainStarInventory` missing/incomplete at $P$ | `UNRESOLVED` (`HOST_STARS_INVENTORY_INCOMPLETE`) | **Unchanged: `UNRESOLVED`** (`MISSING_FACT`) | `UNRESOLVED` |
| 6. `Mệnh` (`14` M3 units + `P3:formation:phiem_thuy_dao_hoa:1`) | Solo → served under `MDC-D8A/1#D8A-SOLO`; Co-hosted → `UNRESOLVED` (`CONVENTION_OPEN:SCOPE-1`) | **Unchanged:** `MDC-D8A/1#D8A-SOLO` (`AUTHORITY_V1`) untouched | Collides with `AUTHORITY_V1` (`V2_AMBIGUOUS_WITH_V1`) or overrides `D8A-SOLO` `leftUnresolved` |

- **Interaction with `EX-1` & `CO-1`:** Because `evaluateApplicability` (`applicability.js:491-505`) only runs `exclusion` when `condition` does not evaluate to `NO_MATCH`, on a listed co-host chart `unit.condition` returns `DOES_NOT_APPLY` immediately; `EX-1` and `CO-1` on `unit.exclusion` are **not decisive** on `unit.condition === NO_MATCH` once `'SCOPE-1'` (`ADD`) is settled! That is why all `20,608` (`19,266` `not_evaluable` + `1,342` `undet_peer`) placements carry `CONVENTION:SCOPE-1` as their sole convention blocker even on units that also carry `EX-1`/`CO-1` on `exclusion`.

### 1.4 Required Counterexamples & Edge Cases (`SCOPE-1`)
1. **Listed Co-Host Present (`Tử Vi + Thiên Phủ` at `Phu Thê`, `P2:tu_vi:phu_the:1`, `J2:577`):**
   - `J2:577` explicitly lists `天府同諧老` (encoded as dedicated pair reading). Under **Option B**, `P2:tu_vi:phu_the:1` (`紫微晚聘諧老性剛`) evaluates to convention-free `DOES_NOT_APPLY` instead of poisoning the `(tu_vi, phu_the)` cell as `released_with_undetermined_peers` (`undet_peer`) alongside the released `Tử Vi–Thiên Phủ` pair reading.
2. **Unlisted Co-Host Present (`Tử Vi + Thất Sát` at `Phu Thê`, `P2:tu_vi:phu_the:1`, `J2:577` & `J2:590`):**
   - Neither `J2:577` (`Tử Vi`) nor `J2:590` (`Thất Sát`) has a `七殺同`/`紫微同` sub-clause in `Phu Thê`. `P2:tu_vi:phu_the:1` contains `and(same_palace('phu_the',['tu_vi','that_sat']), unresolved)`. Under **Option B**, `intrinsicResult` is `UNRESOLVED` (not `DOES_NOT_APPLY`), so the placement **remains `UNRESOLVED` (`not_evaluable`)** and does **not** falsely trigger `MDC-LEVELC/2` supporting-star fallback.
3. **Missing Host Facts (`chart.palaces[p]` with incomplete `mainStarInventory`):**
   - `applicability.js` emits `UNRESOLVED` with reason `HOST_STARS_INVENTORY_INCOMPLETE`. Because `intrinsicResult !== 'DOES_NOT_APPLY'` and error/unresolved reasons exist, **Option B** refuses to lift and preserves `UNRESOLVED` (`MISSING_FACT`).
4. **Unchanged `Mệnh` Behavior (`P2M3:pha_quan:menh:02` when `Phá Quân + Tử Vi` co-host `Mệnh`):**
   - Governed strictly by `MDC-D8A/1#D8A-SOLO` in `AUTHORITY_V1` (`d8aScope.js:54` `target === 'menh'`). **Option B** explicitly restricts `target` to the 11 non-Mệnh palaces (`target !== 'menh'`), so co-hosted `Mệnh` solo-opening units remain `UNRESOLVED` (`CONVENTION_OPEN:SCOPE-1`).
5. **Solo vs Co-Host Chapter Structure Across Non-Mệnh Palaces (`P2:pha_quan:dien_trach:1` `J2:779` & `P2:that_sat:huynh_de:1` `J2:566`):**
   - At `Tý/Ngọ`, `Phá Quân` and `Thất Sát` are astronomically always solo; at other branches (`Thìn/Tuất`, `Dần/Thân`, `Sửu/Mùi`, `Tỵ/Hợi`), `J2:779` (`紫微同… 廉貞同…`) dispatches co-host pairs explicitly. **Option B** settles co-hosted non-`Tý/Ngọ` seats cleanly to `DOES_NOT_APPLY` without altering solo `Tý/Ngọ` evaluation.

### 1.5 Exact Recommendation (`SCOPE-1`): **`NARROW` (Option B)**
- **Recommended Action:** **`NARROW`** — Adopt non-Mệnh listed-pair supersession negative settlement in `AUTHORITY_V2.scope-008.json`.
- **New Versioned Contract ID:** `MDC-P2-SCOPE1/1` *(verified non-colliding with `AUTHORITY_V1` `MDC-D8A/1` and `AUTHORITY_V2` `genesis` + `scope-001..007`)*.
- **Decision Key ID:** `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` *(suffix `P2-SCOPE1-LISTED-PAIR-NEG` verified globally unique across `CONTRACTS`)*.
- **Exact Contract Statements:**
  - **`S1` (`LISTED_PAIR_NEGATIVE_SETTLEMENT`):** For non-Mệnh `toan_thu` (`J2:553–847`) P2 solo-host units (`target ∈ {huynh_de, phu_the, tu_tuc, tai_bach, tat_ach, thien_di, no_boc, quan_loc, dien_trach, phuc_duc, phu_mau}`, all 14 major stars), when `mainStarInventory` at `target` is complete and a co-host main star `X` occupies `target` such that the unit's compiled predicate evaluates deterministically to `DOES_NOT_APPLY` (because `X` is governed by an explicit `X同` clause in the host's own J2 palace entry or the clause is branch-restricted to solo seats, and no unlisted-cohost `unresolved` arm matches), the `SCOPE-1` `ADD (SOLO_GATE_REMOVE)` alternative does not block negative determination: `'SCOPE-1'` is cleared from `conventions` and the unit settles to convention-free `DOES_NOT_APPLY`.
  - **`S2` (`UNLISTED_COHOST_PRESERVED_UNRESOLVED`):** Whenever a co-host main star `Y` occupies `target` that is omitted from the host star's own J2 palace entry (`35` `NM-S1-B` units carrying explicit `and(same_palace(target,[host,Y]), unresolved)` arms), the unit MUST continue to evaluate as `UNRESOLVED` (never converted to `DOES_NOT_APPLY` or `APPLIES`, and never permitting `MDC-LEVELC/2` `derived_fallback`).
  - **`S3` (`MENH_AND_GATEWAY_ISOLATION`):** `Mệnh` (`target === 'menh'`, governed by `MDC-D8A/1#D8A-SOLO` in `AUTHORITY_V1`), incomplete `mainStarInventory` (`HOST_STARS_INVENTORY_INCOMPLETE`), non-`toan_thu` schools, and positive `APPLIES_UNDER_CONVENTION` `servedUnder` decision lists (`meta.decisions`) remain completely untouched.
- **Mandatory Prose / Disclosure Audit:** Verified across all `77` released non-Mệnh `SCOPE-1` units: **`0` units require prose revision** (`77 / 77` already state in `conditionVi` that the reading applies only when the host is the sole main star `chính tinh duy nhất`, that listed co-hosts do not apply, and—on all `35` `NM-S1-B` units—that unlisted co-hosts remain `UNRESOLVED`).
- **Explicit `leftUnresolved`:**
  1. Unlisted co-host seats where the host's J2 palace entry omits `Y同` (`REPLACE` vs `DIRECTIONAL` vs `ADD` on `NM-S1-B` unlisted pairs).
  2. Co-hosted `Mệnh` placements on M3 solo-opening units (`MDC-D8A/1#D8A-SOLO` `leftUnresolved`).
  3. Non-`toan_thu` schools and incomplete main-star inventories.

---

## 2. Group 2: `EX-1` — Exclusion-Tail Convention Generalization

### 2.1 Exact Code & Authority Footprint
- **Files & Evaluators Emitting / Blocking `EX-1`:**
  - **Convention Registry:** `docs/knowledge/research/v3-domain-rulings-p1/conventions.json` (`id: "EX-1"`, `status: "PROPOSED"`, `admissibleAlternatives: ["ENTRY_LEVEL", "PAIR_LEVEL", "NO_TAIL"]`, `chosen: "ENTRY_LEVEL"` under P1/P2 conservative anti-selectivity rulings `B3-ADJ-v1-002`, `B3-ADJ-v1-004..006`).
  - **Plan Compilation & Evaluation:** `p2ExecutionPlan.js:54-106` (`p2AlternativePlan`) and `applicability.js:463-526` (`evaluateApplicability`). When a listed adverse tail star (`Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp`, or `Hao`/`Kỵ` where encoded) is present in the **host palace**, `unit.exclusion` matches and `current.result` is **`EXCLUDED`**, while the `PAIR_LEVEL` (or `NO_TAIL`) alternative detaches the end-of-entry / mid-entry tail and evaluates to `APPLIES` (or `UNRESOLVED`), adding `'EX-1'` to `base.conventions`.
  - **M3 `Mệnh` Handler (V1-only):** `d8Conventions.js:272-321` (`exclusionConventionPolicy` under `MDC-D8/1#D8-REG` in `AUTHORITY_V1`) covers only the `1` M3 `Mệnh` `EX-1` unit (`P2M3:vu_khuc:menh:04a`).
  - **Public Gateway Rejection:** `v3Runtime.js:289-294` (`isConventionFreeNeg`) rejects `actual.result === 'EXCLUDED'` whenever `actual.conventions` contains `'EX-1'`, marking the placement `undetermined = true` (`not_evaluable`).
- **Exact Registered Unit Counts (`135` Total = `134` `released`, `1` `withheld` [`P2:cu_mon:tu_tuc:1`]; `72` released with `servedUnder`, `62` released `servedUnder: null`):**
  - **M3 `Mệnh` (`1` released unit — governed by `MDC-D8/1#D8-REG` in `AUTHORITY_V1`, OUT OF SCOPE for V2):** `P2M3:vu_khuc:menh:04a` (`WAVE1_M3_MENH`).
  - **Non-Mệnh P2 (`133` released + `1` withheld `P2:cu_mon:tu_tuc:1` = `134` units across all 11 non-Mệnh palaces — `1` `REF001` [`P2:that_sat:thien_di:5`], `1` `QUAN_LOC` [`P2:tu_vi:quan_loc:1`], `18` `TAI_BACH`, `113` released + `1` withheld `PALACE_FAMILY`; by palace released: `no_boc: 20, tai_bach: 16, tu_tuc: 14 [+1W], huynh_de: 14, dien_trach: 13, phuc_duc: 12, quan_loc: 11, phu_the: 10, phu_mau: 10, thien_di: 8, tat_ach: 5`):**
    1. **Sub-class `NM-EX1-PAIR` (`114` released + `1` withheld `P2:cu_mon:tu_tuc:1` = `115` units, `119` alternative rows):**
       - Main `exclusion` AST encodes **`ENTRY_LEVEL`** own-entry adverse malefic tail exclusion (e.g., at `$.items[0]`, `$.items[1]`, `$.items[2]`, `$.items[3]`, or `$`):
         ```json
         {"op":"or","items":[
           {"op":"star_present","target":"<PALACE>","starId":"kinh_duong"},
           {"op":"star_present","target":"<PALACE>","starId":"da_la"},
           {"op":"star_present","target":"<PALACE>","starId":"hoa_tinh"},
           {"op":"star_present","target":"<PALACE>","starId":"linh_tinh"},
           {"op":"star_present","target":"<PALACE>","starId":"dia_khong"},
           {"op":"star_present","target":"<PALACE>","starId":"dia_kiep"}
         ]}
         ```
       - `alternatives[]` encodes `alternativeId: "PAIR_LEVEL"` (`ATTACH_PAIR_LEVEL`), removing that own-entry tail arm when the tail syntactically follows a later/earlier sub-clause in the entry. *(Note: `1` unit in `tai_bach`, `P2:thien_luong:tai_bach:1`, also has a 2nd `PAIR_LEVEL` row at `$.items[4]` on its `and(star_present(tai_bach, thien_khong), unresolved)` `D-04` arm — when `Thiên Không` is present without the 6 malefics, `intrinsicResult` is `UNRESOLVED`, NOT `EXCLUDED`!)*
    2. **Sub-class `NM-EX1-NOTAIL` (`2` released units: `P2:that_sat:thien_di:5` `REF001` `J2:700` & `P2:thien_dong:phu_the:1` `PALACE_FAMILY` `J2:582`):**
       - Main `exclusion` AST encodes the entry's adverse malefic tail (`加羊陀火鈴空劫…` at `J2:700`; `加四殺欠和生離` directly following `天同必須遲娶方偕老` at `J2:582`); `alternatives[]` encodes `NO_TAIL` (`NEUTRALIZE`).
    3. **Sub-class `NM-EX1-COMPETING-COUNT` (`1` released unit: `P2:cu_mon:tu_tuc:2` `J2:617`):**
       - **Reverse polarity/direction!** At `J2:617` (`巨門損後得一，天機同一人，有吉星同二人…`), `P2:cu_mon:tu_tuc:2` encodes `天機同一人` with **`PAIR_LEVEL` chosen in the main AST** (`有吉星同二人` attaches to `天機同一人`, so presence of a `P2-JI` benefic in `tu_tuc` evaluates to `EXCLUDED`), while `alternatives[]` carries **`alternativeId: "ENTRY_LEVEL"`** (reading `有吉星同二人` as an entry-wide competing favourable child count `UNRESOLVED` instead of `EXCLUDED`).
    4. **Sub-class `NM-EX1-NOTEONLY` (`16` released units with `0` `EX-1` alternatives in `alternatives[]`, `notComputable[]` disclosure only):** `EX-1` is never decisive on these 16 units.
- **10,000-Chart Corpus Footprint:**
  - Because `ENTRY_LEVEL` is strictly wider than `PAIR_LEVEL` / `NO_TAIL`, on `NM-EX1-PAIR` and `NM-EX1-NOTAIL` **`EX-1` is NEVER decisive on `APPLIES` (`0` placements)**. When no tail star is in the host palace, both `ENTRY_LEVEL` and `PAIR_LEVEL`/`NO_TAIL` evaluate the tail arm to `NO_MATCH`.
  - All **`8,886` `CONVENTION:EX-1` `not_evaluable`** placements (identical in Phase 9A and live Phase 9H `ef5ae03d`, plus `149` `CONVENTION:CO-1+EX-1` and `21` `CONVENTION:DSP-12+EX-1`) have **`intrinsicResult === 'EXCLUDED'`**, occurring when a listed adverse tail star IS co-located in the host palace.
  - The **`28` `CONVENTION_OPEN:EX-1`** placements are **`intrinsicResult === 'UNRESOLVED'`** (e.g., `P2:thien_luong:tai_bach:1` `Thiên Không` `D-04` arm or `P2:cu_mon:tu_tuc:2` / open attachment arms).

### 2.2 Primary Classical Source Evidence (`J2` *Toàn Thư* Quyển 2)
In unpunctuated woodblock editions of `J2:553–847`, adverse malefic riders (`加羊陀火鈴空劫…`) appear in three recurring textual positions:
1. **End-of-Entry Summary Spoiler Following Multiple Sub-Clauses (Majority Pattern):**
   - `J2:636` (`Tài Bạch`, `Thiên Cơ`): `天機勞心費力，財多成敗，太陰同自創業，巨門同鬧中求，費心力多進退，天梁同機關巧計中求財，加羊陀火鈴空劫一生有成有敗。`
   - `J2:577` (`Phu Thê`, `Tử Vi`): `紫微晚聘諧老性剛，天府同諧老，天相同小配吉，貪狼同因色見荒，破軍同刑克，加羊陀火鈴亦刑。`
   - `J2:751` (`Quan Lộc`, `Thiên Tướng`): `天相廟旺權貴，陷地成敗，武曲同守邊庭，廉貞同亦權貴，加羊陀火鈴空劫有貶謫。`
   - `J2:700` (`Thiên Di`, `Thất Sát`): `七殺在外忙忙… 紫微同有威權，武曲同動中吉，廉貞同在外衣祿，加羊陀火鈴空劫日夜奔波憂慮不寧。`
   - Classical *Đẩu Số* commentary reads an end-of-entry `加羊陀火鈴空劫…` spoiler as qualifying the entry's favourable/neutral placements—for instance, at `J2:577` `加羊陀火鈴亦刑` ("adding Dương/Đà/Hỏa/Linh *also* brings marital harm") immediately follows `破軍同刑克` ("with Phá Quân, marital harm"); `亦刑` ("*also* marital harm") makes no linguistic sense if attached *only* to `破軍同刑克` (which is already `刑克`), proving it reaches back across the earlier harmonious clauses (`諧老`, `小配吉`)!
2. **Mid-Entry Adverse Rider Following the Opening Clause:**
   - `J2:738` (`Quan Lộc`, `Tử Vi`): `紫微廟旺遇左右昌曲魁鉞，軒勝位至封候伯，加羊陀火鈴平常，天府同衣祿稱意，無殺大貴，七殺同有威權…`
   - `J2:582` (`Phu Thê`, `Thiên Đồng`): `天同必須遲娶方偕老，加四殺欠和生離，太陰同入廟美容…`
   - Here classical punctuation is genuinely ambiguous as to whether `加羊陀火鈴平常` (`J2:738`) binds only the `Tử Vi` opening or also later pair limbs (`天府同`, `七殺同`, `天相同`).
3. **Why Conservative `ENTRY_LEVEL` Exclusion (`EXCLUDED`) Is Doctrinally Sound While `PAIR_LEVEL` Promotion Violates `OD-INTERP-01/02`:**
   - Detached `PAIR_LEVEL` (`Option C`) would publicly serve high-auspiciousness readings (`封候伯`, `衣祿稱意`, `有威權`, `諧老`) **when `Kình Dương / Đà La / Hỏa Tinh / Linh Tinh / Địa Không / Địa Kiếp` are sitting directly inside that palace**, hiding the entry's explicit adverse malefic warning (`OD-INTERP-02` violation).
   - Conversely, `ENTRY_LEVEL` exclusion (`Option B`) **never asserts an unsupported positive reading**: it strictly withholds/excludes the positive base unit (`EXCLUDED` → `no_applicable`, with the unit's `exclusionVi` transparently explaining the tail convention when inspected, and allowing any dedicated adverse supporting-star reading at that palace to speak without false positive contradiction).

### 2.3 Competing Options & Exact Semantics

| Chart Condition (for Non-Mệnh `EX-1` Unit at Palace $P$) | **Option A: Keep Fail-Closed** (Current Baseline) | **Option B (`NARROW` — Recommended): Conservative `ENTRY_LEVEL` Adverse-Tail `EXCLUDED` Settlement** | **Option C (`BROAD`): Adopt `PAIR_LEVEL` Detachment (or Clear All `EX-1` Regardless of Direction/Result)** |
| --- | --- | --- | --- |
| 1. Condition = `NO_MATCH` | `DOES_NOT_APPLY` (`EX-1` non-decisive unless `SCOPE-1` fires) | **Unchanged:** `DOES_NOT_APPLY` | `DOES_NOT_APPLY` |
| 2. Condition = `MATCH`, listed adverse tail malefic **absent** in host palace $P$ (and no `UNRESOLVED` arm fires) | `APPLIES` / `APPLIES_UNDER_CONVENTION` (already served; `EX-1` non-decisive) | **Unchanged:** `APPLIES` / `APPLIES_UNDER_CONVENTION` (`0` new positive readings manufactured) | `APPLIES` |
| 3. Condition = `MATCH`, listed own-entry adverse tail malefic **present in host palace $P$** (`NM-EX1-PAIR` / `NM-EX1-NOTAIL`) | `EXCLUDED` + `conventions:['EX-1']` → **`not_evaluable`** (`8,886` single-blocker placements) | **Convention-free `EXCLUDED`** (`'EX-1'` cleared → determinate `no_applicable` unless a clean peer applies; **`MDC-LEVELC/2` `derived_fallback` stays BLOCKED** because `result === 'EXCLUDED' !== 'DOES_NOT_APPLY'`) | Under `PAIR_LEVEL`: flips to **`APPLIES`** (**Unsafe:** serves auspicious reading in direct presence of host-palace malefic!) |
| 4. Exclusion tail has **unknown / undetermined operand** (`Thiên Không` `D-04` arm on `P2:thien_luong:tai_bach:1`, `RU.UNDEFINED_SET`, `BRIGHTNESS_UNAPPROVED`, disputed `Hóa Kỵ`) | `UNRESOLVED` (`28` `CONVENTION_OPEN:EX-1` + `LEFT_UNRESOLVED_OPERAND`) | **Unchanged: `UNRESOLVED`** (`intrinsicResult !== 'EXCLUDED'`, never cleared!) | Under `PAIR_LEVEL` / broad clearance: erases `D-04` `Thiên Không` hold to `APPLIES` (**Unsafe!**) |
| 5. Listed malefic absent in host $P$, **present in opposite palace `對宮`** | Regime B: `UNRESOLVED`; Regime A: `APPLIES_UNDER_CONVENTION` (`B3-ADJ-v1-016`) | **Unchanged:** stays governed by `B3-ADJ-v1-016` / `P2-KIAN` (`UNRESOLVED` / held; `EX-1` clearance applies ONLY to `intrinsicResult === 'EXCLUDED'`) | Flips detached clauses to `APPLIES` |
| 6. Listed malefic **only in `tam hợp` trine palaces** (absent in host & opposite) | `APPLIES` (disclosed in `exclusionVi`; neither `EX-1` nor `B3-ADJ-v1-016` fires) | **Unchanged:** `APPLIES` with existing `tam phương tứ chính` prose disclosure | `APPLIES` |
| 7. Competing favourable benefic count (`P2:cu_mon:tu_tuc:2`, `J2:617 有吉星同二人`, `ENTRY_LEVEL` alternative) | `EXCLUDED` + `conventions:['EX-1']` → **`not_evaluable`** | **Unchanged: Held (`not_evaluable` / `leftUnresolved`)** — excluded from Option B because main AST chose `PAIR_LEVEL` on a favourable benefic count rather than `ENTRY_LEVEL` on a contrary adverse tail | Settles `EXCLUDED` without adjudicating competing 1-child vs 2-children count |

### 2.4 Required Counterexamples & Edge Cases (`EX-1`)
1. **Exclusion Tail Syntactically Following Another Sub-Clause (`P2:thien_co:tai_bach:1`, `J2:636`):**
   - `J2:636` ends with `加羊陀火鈴空劫一生有成有敗` after `天梁同機關巧計中求財`. When `Thiên Cơ` is solo at `Tài Bạch` with `Kình Dương` in `Tài Bạch`, `P2:thien_co:tai_bach:1` evaluates `EXCLUDED` with `conventions:['EX-1']` (because `PAIR_LEVEL` detaches the end tail). Under **Option B**, `'EX-1'` clears and the unit settles to determinate `EXCLUDED` (`no_applicable`).
2. **Exclusion Tail Directly Following the Same Clause (`P2:thien_dong:phu_the:1`, `J2:582` & `P2:thien_dong:phu_mau:2`, `J2:825`):**
   - At `J2:582` (`天同必須遲娶方偕老，加四殺欠和生離`), `加四殺` immediately follows the opening (`NO_TAIL` alternative). At `J2:825` (`天梁同無刑或退祖業，加羊陀火鈴空劫父母不全`), the tail directly follows `天梁同` (`PAIR_LEVEL` and `ENTRY_LEVEL` agree, so `EX-1` is already non-decisive). Under **Option B**, both settle deterministically to `EXCLUDED` when a listed malefic is in the host palace.
3. **Exclusion Operand Unknown / Undetermined (`P2:thien_luong:tai_bach:1` with `Thiên Không` in `Tài Bạch` and 0 of the 6 malefics):**
   - `P2:thien_luong:tai_bach:1` encodes `and(star_present('tai_bach','thien_khong'), unresolved)` at `exclusion.$.items[4]` (`D-04` bare `空` ambiguity) with a `PAIR_LEVEL` alternative removing `$.items[4]`. When `Thiên Không` is at `Tài Bạch`, `current.result` is **`UNRESOLVED`** (`conventions:['EX-1']`). Because **Option B** requires `intrinsicResult === 'EXCLUDED'` (and zero `unresolved` triggers), `P2:thien_luong:tai_bach:1` **remains `UNRESOLVED`**.
4. **Exclusion Malefic Present in Host Palace vs Opposite Palace vs Trine Palace (`P2:tu_vi:quan_loc:1`, `J2:738` / `J2:745`):**
   - *Host palace (`Quan Lộc` has `Hỏa Tinh`):* `current.result === 'EXCLUDED'` → **Option B** clears `'EX-1'` → determinate `EXCLUDED` (provided `CO-1` also agrees or is non-decisive; if `Địa Không` is at `Quan Lộc` where `Tử Vi`'s own tail only lists 4 malefics `羊陀火鈴` while co-host `Thiên Phủ` `J2:745` lists `見空劫平常`, `conventions` is `['CO-1', 'EX-1']`, which remains held until `CO-1` is also authorized in Batch 2!).
   - *Opposite palace (`Phu Thê` has `Hỏa Tinh`, `Quan Lộc` has 0 malefics):* `P2:tu_vi:quan_loc:1` (Regime B) evaluates `current.result === 'UNRESOLVED'` → **Option B does NOT fire**; placement stays `UNRESOLVED`.
   - *Trine palace (`Tài Bạch` has `Hỏa Tinh`, `Quan Lộc` & `Phu Thê` have 0 malefics):* `current.result === 'APPLIES_UNDER_CONVENTION'` (`conventions: []`, `EX-1` non-decisive) → already served cleanly with `tam phương tứ chính` prose disclosure.

### 2.5 Exact Recommendation (`EX-1`): **`NARROW` (Option B)**
- **Recommended Action:** **`NARROW`** — Adopt conservative own-entry adverse-tail `EXCLUDED` settlement in `AUTHORITY_V2.scope-008.json`.
- **New Versioned Contract ID:** `MDC-P2-EX1/1` *(verified non-colliding with `AUTHORITY_V1` `MDC-D8/1` and `AUTHORITY_V2` `genesis` + `scope-001..007`)*.
- **Decision Key ID:** `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` *(suffix `P2-EX1-ENTRY-TAIL-EXCL` verified globally unique across `CONTRACTS`)*.
- **Exact Contract Statements:**
  - **`S1` (`ENTRY_LEVEL_CONTRARY_TAIL_EXCLUDED_SETTLEMENT`):** For non-Mệnh `toan_thu` (`J2:553–847`) P2 units (`target ≠ 'menh'`, all 14 major stars across the 11 non-Mệnh palaces) whose main `exclusion` AST encodes `ENTRY_LEVEL` attachment of an own-entry contrary adverse tail (with `EX-1` alternatives `PAIR_LEVEL` or `NO_TAIL`, explicitly excluding `ENTRY_LEVEL`-alternative competing-count units such as `P2:cu_mon:tu_tuc:2`), when host-palace facts settle `intrinsicResult === 'EXCLUDED'` without unresolved operands or errors, `'EX-1'` is cleared from `conventions` so the own-entry adverse tail settles deterministically as `EXCLUDED`.
  - **`S2` (`UNKNOWN_AND_OPPOSITE_OPERANDS_STAY_UNRESOLVED`):** No `UNRESOLVED` evaluation (including `D-04` `Thiên Không` arms such as `P2:thien_luong:tai_bach:1`, `RU.UNDEFINED_SET`, `BRIGHTNESS_UNAPPROVED`, profile-dependent `Tứ Hóa`, open grade-attachment riders, or opposite-palace `UNRESOLVED` arms) and no `APPLIES` / `APPLIES_UNDER_CONVENTION` evaluation is lifted or altered by `MDC-P2-EX1/1`. Co-occurring unlifted conventions (e.g., `CO-1`, `DSP-12`, `DSP-64` when decisive on the same placement) remain in `conventions` unless independently authorized by their own active contract.
  - **`S3` (`NEGCTRL_FALLBACK_AND_MENH_ISOLATION`):** Settled `EXCLUDED` results retain `result === 'EXCLUDED'` (`!== 'DOES_NOT_APPLY'`), preserving the `MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01` negative-control block (`derived_fallback` MUST NOT fire on `EXCLUDED` placements). `Mệnh` (`P2M3:vu_khuc:menh:04a`, governed by `MDC-D8/1#D8-REG` in `AUTHORITY_V1`) and positive `servedUnder` `meta.decisions` arrays remain untouched.
- **Mandatory Prose / Disclosure Audit:** Verified across all `116` eligible released non-Mệnh `EX-1` (`PAIR_LEVEL` / `NO_TAIL`) units (`114` `PAIR_LEVEL` + `2` `NO_TAIL`): **`0` units require prose revision** (`100%` already state host-palace exclusion and disclose the entry-level vs pair-level classical attachment ambiguity in `exclusionVi`). Withheld `P2:cu_mon:tu_tuc:1` remains `WITHHELD` (`RU.UNDEFINED_SET`).
- **Explicit `leftUnresolved`:**
  1. Whether detached end-of-entry adverse tails in `J2:553–847` can ever be promoted to separate standalone adverse readings on pair seats or omitted via `PAIR_LEVEL` to permit positive readings.
  2. Competing favourable modifier/count attachment (`P2:cu_mon:tu_tuc:2` `J2:617 有吉星同二人`, `EX-1` `ENTRY_LEVEL` alternative).
  3. Unknown/unapproved tail operands (`D-04` `Thiên Không`, `RU.UNDEFINED_SET`, unapproved brightness, disputed `Tứ Hóa`) and same-direction adverse gradation counts (`J2:506`).

---

## 3. Group 3: `B3-ADJ-v1-016` — Unadopted Project Domain Convention (Bare `加/見` Opposite-Palace Spatial Locus)

### 3.1 Exact Code & Authority Footprint
- **Exact Meaning of `B3-ADJ-v1-016`:**
  - Defined in `docs/engineering/quality/adjudication-board/DECISIONS.json` (`#B3-ADJ-v1-016`, `2026-10-08`) and `docs/knowledge/research/v3-domain-rulings-p1/conventions.json` (`id: "B3-ADJ-v1-016"`, `status: "PROPOSED"`, `admissibleAlternatives: ["HOST_ONLY", "HOST_PLUS_OPPOSITE", "TAM_PHUONG_TU_CHINH"]`, `notComputable: ["TAM_PHUONG_TU_CHINH"]`).
  - Governs the spatial locus of bare co-occurrence verbs (`加`, `見`, `逢`, `遇`, `同`) in adverse `exclusion` clauses when the classical text names no directional locus (`會`, `照`, `沖`, `對宮`, `三方`): specifically, whether an adverse star present **only in the opposite palace (`對宮` `xung chiếu`, absent in the host palace)** leaves the reading `APPLIES` (`HOST_ONLY`) or holds the unit **`UNRESOLVED`** (`HOST_PLUS_OPPOSITE`).
- **Files & Evaluators Emitting / Blocking `B3-ADJ-v1-016`:**
  - `p2ExecutionPlan.js:54-106` (`p2AlternativePlan`) & `applicability.js:463-526` (`evaluateApplicability`).
  - `d8Conventions.js:158-341` (`MDC-D8/1#D8-REG` in `AUTHORITY_V1`) covers M3 `Mệnh` units only (`0` `Mệnh` units carry `B3-ADJ-v1-016` in the V3 release packet outside M3 `D8-REG`).
  - `v3Runtime.js:204-212, 325-334` (`servedUnderDecision`, `evalStandardRecord`) blocks `APPLIES_UNDER_CONVENTION` / `UNRESOLVED` with `conventions: ['B3-ADJ-v1-016']` as `undetermined = true`.
- **Exact Registered Unit Counts (`141` Total = `140` `released`, `1` `withheld` [`P2:cu_mon:tu_tuc:1`]; `0` `Mệnh` units; `74` released with `servedUnder`, `66` released `servedUnder: null`):**
  - Families (`140` released + `1` withheld): `1` `REF001` (`P2:that_sat:thien_di:5`), `5` `QUAN_LOC`, `20` `TAI_BACH`, `114` released + `1` withheld `PALACE_FAMILY`.
  - Palaces (`140` released): `no_boc: 21, tai_bach: 18, quan_loc: 15, dien_trach: 15, huynh_de: 14, tu_tuc: 13 [+1W], phuc_duc: 13, phu_mau: 12, thien_di: 8, phu_the: 8, tat_ach: 3`.
  - **CRITICAL CODE DISCOVERY — Three Mutually Divergent AST & Prose Regimes Inside the `141` Units:**
    1. **Regime A (`66` units = `65` released + `1` withheld `P2:cu_mon:tu_tuc:1`; `26` released with `servedUnder`, `39` released `servedUnder: null`; by palace released: `tai_bach: 11, phuc_duc: 10, dien_trach: 9, thien_di: 7, phu_mau: 6, no_boc: 5, quan_loc: 4, phu_the: 4, tu_tuc: 4 [+1W], huynh_de: 3, tat_ach: 2`):**
       - **Main `exclusion` AST (`HOST_ONLY`):** `or(star_present(palace, malefic_1), ...)` (checks host palace ONLY).
       - **`alternatives[]` (`HOST_PLUS_OPPOSITE`):** Replaces/augments that arm with `or(host_arm, and(or(opposite(palace, [malefic_1]), ...), unresolved))`.
       - **Runtime Evaluation:** Decisive **ONLY** when `condition === MATCH`, `host_malefic === absent`, and `opposite_malefic === present` → emits `result: 'APPLIES_UNDER_CONVENTION'`, `conventions: ['B3-ADJ-v1-016']` → **`2,983` `CONVENTION:B3-ADJ-v1-016` `not_evaluable` placements** (identical in Phase 9A and live Phase 9H `ef5ae03d`).
    2. **Regime B (`67` released units, `0` withheld; `42` with `servedUnder`, `25` `servedUnder: null`; by palace: `no_boc: 15, huynh_de: 11, tu_tuc: 9, quan_loc: 7, dien_trach: 6, tai_bach: 6, phu_mau: 4, phu_the: 4, phuc_duc: 3, thien_di: 1, tat_ach: 1`):**
       - **Main `exclusion` AST (`HOST_PLUS_OPPOSITE_UNRESOLVED`):** **Already encodes** `and(or(opposite(palace, [malefic_1]), ...), unresolved)` directly inside `unit.exclusion`!
       - **`alternatives[]` (`HOST_ONLY`):** Removes the `opposite(..., unresolved)` arm.
       - **Runtime Evaluation:** Decisive **ONLY** when `condition === MATCH`, `host_malefic === absent`, and `opposite_malefic === present` → emits `result: 'UNRESOLVED'`, `conventions: ['B3-ADJ-v1-016']` (`~1,805` `not_evaluable` placements inside the `4,788` total `not_evaluable|B3-ADJ-v1-016`).
       - **Prose Lock:** `67 / 67` Regime B units state in digest-pinned `exclusionVi` that when a listed malefic sits in `對宮`, the reading **is NOT shown / stays `UNRESOLVED`** (*"lời luận không được đưa ra / giữ trạng thái chưa phân giải"*).
    3. **Regime C (`8` released units: `P2:that_sat:quan_loc:1`, `P2:thai_am:quan_loc:1`, `P2:tham_lang:phu_mau:1`, `P2:cu_mon:phu_mau:1`, `P2:tham_lang:quan_loc:1`, `P2:cu_mon:quan_loc:1`, `P2:liem_trinh:tai_bach:1`, `P2:thai_am:no_boc:1`):**
       - Tag `B3-ADJ-v1-016` on `nodes[].conventions` only with `0` `B3-ADJ-v1-016` entries in `alternatives[]` (never decisive).
- **Mathematical Proof of Decisiveness Scope:**
  - Across **all `141` units**, `B3-ADJ-v1-016` is **NEVER decisive** on `DOES_NOT_APPLY` (`0` placements), **NEVER decisive** on `EXCLUDED` (`0` placements — when a malefic is in the host palace, both `HOST_ONLY` and `HOST_PLUS_OPPOSITE` return `EXCLUDED`), and **NEVER decisive** when malefics are absent from both host and opposite palaces (including `tam hợp` trine-only malefics — **already served as `APPLIES` today!**).
  - `B3-ADJ-v1-016` is decisive **100% exclusively** when a listed adverse malefic (`羊陀火鈴空劫`, `Hao`, `Kỵ`) sits in the **opposite palace (`對宮` `xung chiếu`)** while the host palace is clear!

### 3.2 Primary Classical Source Evidence (`J2` *Toàn Thư* Quyển 2) & Active `AUTHORITY_V2` Precedent
1. **Explicit Classical Opposite-Palace Command at `Tử Tức` (`J2:601`):**
   - `J2:601` (`Tử Tức` chapter preamble, `derived-juan2.txt:601`):
     > `若加羊陀火玲空劫殺忌主生子女有刑克，次看對宮有沖刑否。`
     > *("If adding Dương, Đà, Hỏa, Linh, Không, Kiếp, Sát, Kỵ, it governs harm/loss to children; next, inspect whether the opposite palace [`對宮`] has clashing/punishing stars [`沖刑`].")*
   - Four released Regime A units (`P2:vu_khuc:tu_tuc:1`, `P2:liem_trinh:tu_tuc:1`, `P2:thien_phu:tu_tuc:1`, `P2:thien_luong:tu_tuc:1`) plus withheld `P2:cu_mon:tu_tuc:1` sit in `Tử Tức`! Adopting `HOST_ONLY` on Regime A would serve positive multi-child readings (`五人`, `三人`, etc.) when `羊陀火鈴空劫` clash directly from `Điền Trạch` (`對宮`), violating `J2:601`.
2. **Classical `對宮沖照` Vector Across All 11 Non-Mệnh Palaces & Existing `AUTHORITY_V2` Rulings:**
   - Even in the other 10 palace preambles (`J2:553, 576, 633, 664, 690, 710, 737, 766, 794, 818`) that do not repeat `次看對宮`, *Toàn Thư* foundational method (`J2` general principles: `本宮` + `對宮沖照` + `三合拱照`) treats `對宮` (`xung chiếu`) as the direct 180° opposition axis. Because bare `加/見` in palace entries does not state whether `對宮沖照` triggers the adverse spoiler, **`AUTHORITY_V2` has ALREADY adjudicated this exact classical question three times — and ruled `OPPOSITE_PALACE = UNRESOLVED` every single time:**
     - **`MDC-P2SETS/1#P2-KIAN`** (`AUTHORITY_V2.genesis.json`, `contracts.js:110`, `P2-SETS.ai-delegated.v2.json`): *"Bare `加` / `見` spatial scope: host-palace presence excludes; `tam hợp` trine-only presence does not exclude (disclosed); **opposite-palace presence is `UNRESOLVED`**."*
     - **`MDC-P2SETS/1#P2-SISHA`** (`AUTHORITY_V2.genesis.json`, `contracts.js:90`): *"`四殺` = `{Kình Dương, Đà La, Hỏa Tinh, Linh Tinh}`; host-palace presence excludes, **opposite-palace presence is `UNRESOLVED`**, trine-only presence is not evaluated and disclosed."*
     - **`MDC-SUPCTX/1#SUP-ZONE`** (`AUTHORITY_V2.scope-002.json`, `contracts.js:167`): *"host-palace co-presence evaluates deterministically; **opposite-palace-only presence of an adverse modifier evaluates `UNRESOLVED`**."*

### 3.3 Competing Options & Exact Semantics

| Chart Condition (for Non-Mệnh `B3-ADJ-v1-016` Unit at Palace $P$) | **Option A (`REJECT` — Recommended): Keep Fail-Closed / Affirm `P2-KIAN` Opposite-Palace `UNRESOLVED` Hold** | **Option B (`NARROW`): Adopt `HOST_ONLY` Strictly on Non-`tu_tuc` Regime A Units w/ Compatible Prose (`57` units)** | **Option C (`BROAD`): Adopt `HOST_ONLY` Across All `141` Units (Regime A + Regime B + `tu_tuc`)** |
| --- | --- | --- | --- |
| 1. Condition = `NO_MATCH` | `DOES_NOT_APPLY` (`B3-ADJ-v1-016` non-decisive) | `DOES_NOT_APPLY` | `DOES_NOT_APPLY` |
| 2. Listed malefic **present in host palace $P$** | `EXCLUDED` (`B3-ADJ-v1-016` non-decisive; settles once `EX-1`/`CO-1` clear) | `EXCLUDED` | `EXCLUDED` |
| 3. Listed malefic **absent in host $P$ AND absent in opposite `對宮`** (incl. `tam hợp` trine-only) | **`APPLIES` / `APPLIES_UNDER_CONVENTION` (ALREADY SERVED TODAY!)** | Unchanged (already served) | Unchanged (already served) |
| 4. Listed malefic **absent in host $P$, PRESENT in opposite `對宮`** (`tu_tuc` `J2:601` units) | **Withheld / `UNRESOLVED`** (respects `J2:601` `次看對宮有沖刑否`) | **Withheld / `UNRESOLVED`** (`tu_tuc` excluded) | Serves `APPLIES` (**Violates `J2:601`!**) |
| 5. Listed malefic **absent in host $P$, PRESENT in opposite `對宮`** (non-`tu_tuc` Regime A vs Regime B) | **Both Regime A (`2,983`) and Regime B (`1,805`) stay unserved (`not_evaluable`)** — 100% consistent with `P2-KIAN`, `P2-SISHA`, `SUP-ZONE` | **Split-brain contradiction:** Regime A serves `APPLIES`, while Regime B (`67` units in the same palaces) stays `UNRESOLVED`; also breaks `v3Runtime.js:211` `servedUnder` invariant on `39` `servedUnder: null` + `26` frozen-`servedUnder` units! | Impossible without AST & prose re-authoring of all `67` Regime B units + `P2:thai_duong:quan_loc:1` |

### 3.4 Required Counterexamples & Edge Cases (`B3-ADJ-v1-016`)
1. **Intra-Unit Split-Brain Counterexample (`P2:thien_tuong:huynh_de:1`, `J2:564`):**
   - Verified in live AST (`huynh-de-units-d2.json`): `P2:thien_tuong:huynh_de:1` encodes `見殺全無` (`P2-SISHA`: `Kình/Đà/Hỏa/Linh` in `對宮` → **`UNRESOLVED`**) alongside end-tail `見羊陀火鈴空劫孤單` (`B3-ADJ-v1-016` Regime A: `Địa Không/Địa Kiếp` in `對宮` → `APPLIES_UNDER_CONVENTION`). Adopting `HOST_ONLY` for `B3-ADJ-v1-016` makes `Địa Không` in `對宮` return `APPLIES` ("hai ba người") while `Kình Dương` in `對宮` returns `UNRESOLVED` on the exact same verb `見` in the exact same unit!
2. **Same-Palace Regime A vs Regime B Split-Brain (`P2:tu_vi:huynh_de:1` Regime A vs `P2:cu_mon:huynh_de:1` / `P2:vu_khuc:huynh_de:1` Regime B):**
   - All three translate `加/見羊陀火鈴空劫…` in `Huynh Đệ` (`J2:554, 557, 561`). Adopting `HOST_ONLY` on Regime A serves `Tử Vi` at `Huynh Đệ` when `Kình Dương` sits in `Nô Bộc` (`對宮`), while holding `Vũ Khúc` and `Cự Môn` at `Huynh Đệ` `UNRESOLVED` under the identical `Kình Dương` in `Nô Bộc`, and holding every `P2-KIAN` / `SUP-ZONE` unit `UNRESOLVED`.
3. **Digest-Pinned Prose Self-Contradiction (`P2:thai_duong:quan_loc:1`, Regime A):**
   - `P2:thai_duong:quan_loc:1` (`quan-loc-thai-duong-units-r2.json`) is a Regime A unit whose digest-pinned `exclusionVi` explicitly states: *"Nếu Văn Khúc, Tả Phù hoặc Hữu Bật ở Quan Lộc mà sát tinh đi kèm chỉ nằm ở cung đối diện (Phu Thê), việc có loại trừ hay không phụ thuộc quy ước mở rộng cung đối diện của dự án **nên bản đọc giữ trạng thái chưa hiển thị công khai khi quy ước chưa có hiệu lực**."* Lifting `B3-ADJ-v1-016` at runtime without re-authoring and re-reviewing its prose would publicly display a reading whose own text says it is currently hidden!
4. **Public Gateway `servedUnder` Violation (`v3Runtime.js:204-212, 327-333`):**
   - Positive convention-dependent readings (`APPLIES_UNDER_CONVENTION`) may only be served when `released.servedUnder` declares the exact active decision keys (`sortedEqual(meta.decisions, declared.decisions)`). `39 / 65` released Regime A units have `servedUnder: null` and `26 / 65` have frozen `servedUnder` digests without any `B3-ADJ-v1-016` key. Silently rewriting `APPLIES_UNDER_CONVENTION` to convention-free `APPLIES` to bypass `servedUnder` is forbidden by `INTERPRETATION_F_PUBLIC_GATEWAY.md`.
5. **Unsupported School & Absent Adoption Remain Held:**
   - Non-`toan_thu` schools and unadopted `B3-ADJ-v1-016` placements evaluate closed (`not_evaluable`). Withheld `P2:cu_mon:tu_tuc:1` remains `WITHHELD`.

### 3.5 Exact Recommendation (`B3-ADJ-v1-016`): **`REJECT` (Keep Fail-Closed / Hold Opposite-Palace Malefic Presence)**
- **Recommended Action:** **`REJECT`** adopting `B3-ADJ-v1-016` (`HOST_ONLY` opposite-palace promotion) in `AUTHORITY_V2.scope-008.json`.
  - **Doctrinal Rationale (`OD-INTERP-01/02` — never select an option for benchmark coverage):** The `2,983` `CONVENTION:B3-ADJ-v1-016` placements are **100% charts where an adverse malefic sits in `對宮` (`xung chiếu`)**. Rejecting `HOST_ONLY` keeps non-Mệnh P2 100% consistent with active `AUTHORITY_V2` rulings `MDC-P2SETS/1#P2-KIAN`, `MDC-P2SETS/1#P2-SISHA`, and `MDC-SUPCTX/1#SUP-ZONE`, honors `J2:601` (`次看對宮有沖刑否`), avoids Regime A vs Regime B split-brain behavior, preserves `P2:thai_duong:quan_loc:1` prose truthfulness, and respects `v3Runtime.js` `servedUnder` positive-lift gateway invariants.
- **Contract / Decision Key in `AUTHORITY_V2.scope-008.json`:** **None** (`0` `B3-ADJ-v1-016` contracts added; `B3-ADJ-v1-016` stays unadopted/fail-closed).
  - *(Reference-only non-colliding IDs in case an adversarial review tests a hypothetical narrow override — **NOT RECOMMENDED**): `MDC-P2-ADJ016/1` / `MDC-P2-ADJ016/1#P2-ADJ016-HOST-NON-TUTUC` would at minimum have to exclude `tu_tuc` (`5` units, `J2:601`), exclude `P2:thai_duong:quan_loc:1` and `P2:thien_tuong:huynh_de:1`, exclude all `67` Regime B units, and require re-authoring + `b3-release-policy/3` editorial re-review of `servedUnder` across remaining Regime A records—confirming why **`REJECT`** is both doctrinally and architecturally superior.*
- **Explicit `leftUnresolved`:**
  1. Opposite-palace (`對宮` `xung chiếu`) and `tam phương tứ chính` (`三合`) adverse scope of bare `加 / 見 / 逢 / 遇` in `J2:553–847` (`B3-ADJ-v1-016` remains open/unadopted outside M3 `Mệnh` `MDC-D8/1#D8-REG`).
  2. Future clean-slate editorial alignment (outside Scope-008 authority adoption) if the `65` legacy Regime A units are ever re-authored to Regime B (`HOST_PLUS_OPPOSITE_UNRESOLVED`) so their ASTs and prose match `MDC-P2SETS/1#P2-KIAN`.

---

## 4. Consolidated Scope-008 Batch 1 Contract Collision & Safety Verification Checklist

1. **Zero Contract ID Collisions Verified:**
   - Existing `AUTHORITY_V1`: `MDC-D8/1`, `MDC-D8A/1` (untouched; **not** referenced in `AUTHORITY_V2.scope-008.json`).
   - Existing `AUTHORITY_V2` (`genesis` + `scope-001..007`): `MDC-D1-D6/1`, `MDC-D3/1`, `MDC-P2SETS/1`, `MDC-P2BR/1`, `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`, `MDC-P2-HAO/1`, `MDC-COSTAR/1`, `MDC-SUPBR-EXT/1`, `MDC-SPEC-AUX-VAR/1`, `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, `MDC-LEVELC/1`, `MDC-D2P3/1`, `MDC-D5/1`, `MDC-SUPCTX-S4/1`, `MDC-CT13/1`, `MDC-LEVELC-MAJOR/1`, `MDC-D4-ENTAIL/1`, `MDC-D3-TUHOA/1`, `MDC-TINHHE-DERIVED/1`, `MDC-LEVELC/2`, `MDC-SCOPE006-FORM/2`, `MDC-D4-SUMMARY/1`, `MDC-D5-MENH-STRUCT/1`, `MDC-D7-ASSESS/1`, `MDC-BR-COMPLETE/1`, `MDC-SCOPE007-FORM/1`.
   - Proposed Batch 1 `AUTHORITY_V2.scope-008.json` additions: **`MDC-P2-SCOPE1/1`** (`#P2-SCOPE1-LISTED-PAIR-NEG`) and **`MDC-P2-EX1/1`** (`#P2-EX1-ENTRY-TAIL-EXCL`) — `0` contract ID collisions, `0` `#decisionId` suffix collisions (`contracts.js:608`).
2. **Expected Honest Empirical Impact (Non-Inflated, Accounting for Co-Occurring `CO-1`):**
   - **`MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG`:** Directly settles **`19,266`** `not_evaluable` placements (to determinate `no_applicable` or `MDC-LEVELC/2` fallback where eligible) + clears undetermined-peer taint on **`1,342`** `released_with_undetermined_peers` placements (**promote directly to clean `released_*`!**) = **`20,608`** placements on the 10k Phase 9H dev corpus, with **`0`** false positive readings manufactured and **`2,932`** (`1,673` `not_evaluable` + `1,259` `undet_peer`) genuine `CONVENTION_OPEN:SCOPE-1` holds (`Mệnh` + unlisted co-hosts) faithfully preserved.
   - **`MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL`:** Directly settles **`8,886`** single-blocker `CONVENTION:EX-1` `not_evaluable` placements to determinate `EXCLUDED` (`no_applicable`) immediately (minus the handful of `P2:cu_mon:tu_tuc:2` placements deliberately held `leftUnresolved`), plus unlocks an additional **`149`** `CONVENTION:CO-1+EX-1` placements if and when Batch 2 authorizes the corresponding `CO-1` exclusion cases, with **`0`** false positive readings manufactured and `MDC-LEVELC/2` `derived_fallback` strictly blocked on all `EXCLUDED` placements.
   - **`B3-ADJ-v1-016` (`REJECT`):** Preserves all **`2,983`** Regime A and **`1,805`** Regime B opposite-palace-malefic placements fail-closed, preventing ~3,000 doctrinally unsafe positive readings under `對宮` malefic clash.
