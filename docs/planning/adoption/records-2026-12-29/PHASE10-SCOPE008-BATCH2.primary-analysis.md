# AUTHORITY_V2 Scope-008 — Independent `PRIMARY_ANALYSIS` (Batch 2 of 2: `CO-1`, `Q-BR-01a`, `DN_BOUNDARY_OPEN`, `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`)

- **Role:** `PRIMARY_ANALYSIS` (Independent Classical Domain & Runtime Verification Analyst)
- **Reviewer Identity:** `gemini-4-carbon-high` (provider `google`, Antigravity native sub-agent)
- **Delegation Authority:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`)
- **Evaluated Snapshot (Read-Only):** `D:\Project\b3_tuvi\.worktrees\anti1-p10a-diag-holdout-tet2027` at committed `HEAD` **`ef5ae03dcaab2f4c09ede787b9bb7c60cae13896`** (`ef5ae03d`, PR `#1181` merge)
- **Canonical Primary Text Pins Verified:**
  - `J2` (`docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`): LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`
  - `W2` (`backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json`): `contentSha256` `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`
  - Live V3 Release Artifact (`backend/src/knowledge/v3Release/v3-release.v1.json`): LF SHA-256 `0c9b423a8675b55a6cb036bd247577f4d7b27926f695776b671f396fb5705594` (`1,362` `REGISTERED` = `1,354` `RELEASED` + `8` `WITHHELD`)
- **Active Authority Baseline Verified (`v3Runtime.js:24-28`):**
  - `V3_DOMAIN_AUTHORITY_BASE`: `57eee2073cd44fc8c19cfb8aad15f92f2804af3f` (`2` V1 keys: `MDC-D8/1#D8-REG`, `MDC-D8A/1#D8A-SOLO`)
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `cef7ab004cc4688c225f8e1d76e8c8da6d89ff17` (`69` V2 keys across `AUTHORITY_V2.genesis.json` and `AUTHORITY_V2.scope-001..007.json`; **`71` total active keys**)
- **Hard `AUTHORITY_V2` Validator Invariants Enforced Across All Recommendations (`authorityV2.js`, `contracts.js`, `delegatedDecision.js`):**
  1. **Add-Only Contract Exclusivity (`authorityV2.js:107`):** `parseV2ScopeExtension` rejects any `contractId` already declared in `genesis` or `scope-001..007` (`prior.has(s.contractId)`). Existing contract versions (including `MDC-CT13/1`, `MDC-P2BR/1`, `MDC-D1-D6/1`, `MDC-SUPBR-EXT/1`) **cannot** be re-declared or mutated.
  2. **Unique `adoptionName` & `#decisionId` (`authorityV2.js:33`, `contracts.js:637`):** `v2DelegatedPathFor` maps `${adoptionName}.ai-delegated.v2.json` 1:1 by `adoptionName`, and `contracts.js:637` enforces global uniqueness of every `<decisionId>` across all `CONTRACTS` (`DECISION_ID_NOT_UNIQUE`).
  3. **Two-PR Activation & Zero Auto-Release (`authorityV2.js:90`, `delegatedDecision.js:31-56`, `b3-release-policy/3`):** `OWNER-DELEGATION-2026-12-29` must be registered verbatim in `DELEGATION_INSTRUCTIONS`; `AUTHORITY_V2.scope-008.json` requires a reviewable Owner GitHub comment/review permalink (`OWNER_INSTRUCTION_URL`) in Adoption PR A followed by post-merge Base-Move PR B; every domain contract authorizes **`0` automatic V3 releases** and **`0` human-review/plate/authentication/rights claims**.

---

## Executive Decision Matrix (Batch 2 of 2)

| # | Scope-008 Decision Group | Primary Verdict | Proposed Scope-008 Contract / Decision Key | Direct Auto-Releases | Summary Rationale |
| :-: | :--- | :---: | :--- | :-: | :--- |
| **4** | **`CO-1`** — Co-host non-netting & opposing interpretations beyond `P2:liem_trinh:quan_loc:1` | **`NARROW`** | **`MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`** (`adoptionName: "CO1-NONNET"`, spec `CO1-NONNET-DFR/1`, `S1`) | **`0`** | Rejects blanket in-place `CO-1` exclusion removal across `162` frozen single-star cards (which would hide opposing co-present adverse clauses on `(starId, palaceId)` queries, violating `OD-INTERP-01/02`, `OD-UX-01`, and `b3-release-policy/3` digests). Authorizes an additive 11-palace non-netting successor channel generalizing `P2:liem_trinh:quan_loc:1` r2 (`netting: false`, `scoring: "NONE"`, `winner: null`, order-invariant, solo/co-host/opposite strictly separated, fresh `b3-release-policy/3` review required). |
| **5** | **`Q-BR-01a`** — `閑` (Nhàn) brightness interpretation & classification | **`DEFER`** *(Uphold Fail-Closed)* | **None** *(retain `OD-D1D6-P2-01` `Q1b` + `OD-D1D6-P2-01a` + `OD-QBR01A-01`)* | **`0`** | Neither `閑 -> 陷` (falsified by `KC-01..08`: `貪狼/七殺 辰 入廟`, `紫微 亥 旺地`, `無陷` statements, `落陷入閑宮` at `J2:229, 552`), nor ignoring `閑` (falsified by `J2:56–60`, `J2:156, 342`, `w1_shisi_A.txt:110`, and directly barred by explicit Owner decision `OD-D1D6-P2-01a`) is source-valid; human plate gate `HWF-05` (`GATE-PLATE-NAJ-03`) is non-delegable. |
| **6** | **`DN_BOUNDARY_OPEN`** — Thái Dương day/night rules for the 10 intermediate hours outside `子` & `午` | **`DEFER`** *(Uphold `DN-AGREE/1`; Owner-optional `NARROW` `MDC-DN-CORE/1` documented)* | **None under AI delegation alone** *(Owner-optional `MDC-DN-CORE/1#DN-AGREE-CORE5` specified if Owner elects to supersede `OD-D1D6-P2-01` `Q3`)* | **`0`** | `J2` (`J2:164, 604, 818`), `W1`, `WQC`, `WS3` state **zero** hour-branch boundary; `chartInput.js` collects no birthplace (`DN-E` constraint, `M3_DECISION_CONTRACT_D1_D6.md:43`); Owner decision `OD-D1D6-P2-01` `Q3` explicitly forbade interpolating new day/night boundaries across the 10 hours; and **7 of 10** intermediate hours (`寅,卯,辰,未,申,酉,戌`) actively split across `DN-A..DN-E` and ascending-Yang (`Dần–Tỵ`/`Thìn–Tỵ`+`Ngọ`) definitions. Maximum non-contradictory temperate subset (`{巳,午}` DAY / `{亥,子,丑}` NIGHT) is specified solely as an Owner-optional override. |
| **7** | **`MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`** — Supporting-star brightness (`van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`) | **`DEFER`** *(Uphold `scope-004` Option A; Reject `/2`)* | **None** *(uphold `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` `S1` from `AUTHORITY_V2.scope-004.json`)* | **`0`** | `MDC-SUPBR-EXT/1` is already locked in `scope-004` (Option A fail-closed). Primary-source verification of all 4 stars refutes `MDC-SUPBR-EXT/2`: `van_xuong` (`J2:389–392` has `0` `陷`/`旺` seats and inverts `寅午戌=得地` vs `WQC`/`W1` `落陷/陷`), `hoa_tinh` (`J2:480` grades birth-year triads not palace seats; `W1V`/`WS3` incomplete; cross-edition `C-STRICT` violation), `linh_tinh` (`J2` has `0` table; Ming `W1V` vs Qing `WQC`/`WS3` invert polarity on 5 branches `丑,辰,申,酉,亥`), `huu_bat` (`0` 12-branch tables exist anywhere in the corpus). |

---

## Decision Group 4: `CO-1` — Co-Host Non-Netting & Opposing Interpretations Beyond `P2:liem_trinh:quan_loc:1`

### 4.1 Exact Code & Authority Footprint on `ef5ae03d`

1. **Domain Contracts & Single-Unit Exception Gates:**
   - `backend/src/knowledge/semantics/domainContracts/contracts.js`:
     - Line `26` (`D8_ROUTED`): routes `'CO-1': 'D-8a'`, which `d8aScope.js:18-45` (`MDC-D8A/1#D8A-SOLO`) **refuses** to waive (`D8A-SOLO` waives only `SCOPE-1` on Mệnh wave units).
     - Lines `434, 545, 610-611`: defines `MDC-CT13/1#CO1-REPORT-BOTH` (`DK.CO1_REPORT_BOTH`, statement `S4` of `CT13.ai-delegated.v2.json` in `AUTHORITY_V2.scope-005.json`) and exports `QUAN_LOC_R2_REACHABLE_DECISION_KEYS = Object.freeze([...P2_REACHABLE_DECISION_KEYS, DK.CO1_REPORT_BOTH].sort())`.
   - **Four Hardcoded Single-Unit / Single-Palace Locks:**
     1. `backend/src/knowledge/semantics/interpretationV3/p2Encoding.js:367-368`:
        `const allow = raw?.unitId === 'P2:liem_trinh:quan_loc:1' ? QUAN_LOC_R2_REACHABLE_DECISION_KEYS : P2_REACHABLE_DECISION_KEYS;` — rejects `DK.CO1_REPORT_BOTH` on every other unit ID at compile time.
     2. `backend/src/knowledge/semantics/interpretationV3/quanLocSuccessors.js:34`:
        restricts `quan-loc-*-r2` successor packets to `palace === 'quan_loc'` and `QUAN_LOC_R2_REACHABLE_DECISION_KEYS`.
     3. `backend/src/knowledge/v3Release/v3Inputs.js:169, 171, 2493`:
        `const allowKeys = candidate?.unitId === 'P2:liem_trinh:quan_loc:1' ? QUAN_LOC_R2_REACHABLE_DECISION_KEYS : P2_REACHABLE_DECISION_KEYS;` — blocks release validation for any other unit declaring `CO1-REPORT-BOTH`.
     4. `backend/src/knowledge/v3Release/v3Execution.js:39-40, 320` & `v3Content.js:62, 89-99`:
        locks `QUAN_LOC_DECISION_UNIT_IDS` to 4 Quan Lộc units and `QUAN_LOC_REQUIRED_RELATION_PAIRS` to `[['P2:liem_trinh:quan_loc:2', 'P2:that_sat:quan_loc:2']]` (`SHOWN_TOGETHER`).
   - **Separate Narrow Reciprocal Precedent:** `MDC-P2SETS/1#P2-RECIPROCAL` (`RC-B`, `P2_DECISION_CONTRACT_SETS.md`, active since `genesis`) covers only 5 named same-chapter reciprocal conflicts (`J2:562 vs 572`, `J2:659 vs 672`, `J2:719 vs 722`, `J2:744 vs 747`, `J2:771 vs 779`), currently declared on `P2:vu_khuc:no_boc:3` (which still retains `CO-1` supporting-star arms).
2. **Runtime Blocking Mechanism (`applicability.js` & `v3Runtime.js`):**
   - In `backend/src/knowledge/semantics/interpretationV3/applicability.js:51-71, 610-618`, a `CO-1`-tagged unit encodes opposing co-host or chapter-bottom supporting-star clauses as `exclusion` arms (`EX-4`) paired with an `alternatives` entry `{ convention: 'CO-1', alternative: 'REPORT_BOTH', rewrite: 'EXCLUSION_FRAGMENT_REMOVE' }`.
   - When no `CO-1` exclusion arm matches the chart, both primary (`EXCL_FIRST`) and alternative (`REPORT_BOTH`) evaluate to `APPLIES` (or `DOES_NOT_APPLY`), so `'CO-1'` is **not** decisive (`actual.conventions` excludes `'CO-1'`).
   - **Whenever any `CO-1` exclusion arm matches the chart**, primary evaluates to `EXCLUDED` while the `CO-1 / REPORT_BOTH` alternative evaluates to `APPLIES`. Because the two variants diverge (`actualResult !== v.result`), `'CO-1'` is recorded in `actual.conventions` as decisive (`APPLIES_UNDER_CONVENTION` / convention-dependent `EXCLUDED`).
   - In `backend/src/knowledge/v3Release/v3Runtime.js:242, 383, 433`, `conventionFree` requires `!actual.conventions.length`: any non-empty `conventions` array refuses both positive serving and settled negative classification, emitting `not_evaluable` (`applicability_not_evaluable`) or `hasUnresolvedPeers: true` (`peers.js:5` via Rule E).
3. **Exact Unit & Corpus Counts on `ef5ae03d`:**
   - Across all `272` effective non-Mệnh Major P2 units loaded by `p2TaiBach` (`24`), `p2Palaces` with successors (`140`), `p2QuanLoc` (`7`), and `p2MajorCompletion` (`101`) (`270` `RELEASED` + `1` `WITHHELD` `P2:cu_mon:tu_tuc:1` + `1` unregistered `P2:thai_duong:phuc_duc:2`):
     - **`165` effective units (`163` `RELEASED` + `2` non-released: `P2:cu_mon:tu_tuc:1`, `P2:thai_duong:phuc_duc:2`)** carry `CO-1` (`175` raw source definitions prior to `10` same-ID successor replacements).
     - Distribution of the **`163` `RELEASED` `CO-1` units across all 11 non-Mệnh palaces**:
       - `phuc_duc`: `21`, `phu_mau`: `19`, `thien_di`: `18`, `tat_ach`: `18`, `phu_the`: `15`, `dien_trach`: `15`, `tai_bach`: `13`, `no_boc`: `13`, `tu_tuc`: `12`, `huynh_de`: `11`, `quan_loc`: `8` (including `P2:liem_trinh:quan_loc:1` r2 under `CO1-REPORT-BOTH`).
     - Structural breakdown of the `163` released `CO-1` units:
       - **`1` unit** (`P2:liem_trinh:quan_loc:1` r2) already migrated to `MDC-CT13/1#CO1-REPORT-BOTH` (`exclusion: null`, `exclusionSourceLines: [744, 747]`, reviewed prose disclosing both `J2:744` and `J2:747`).
       - **`1` unit** (`P2:that_sat:quan_loc:1` r2) carries `CO-1` over co-host Vũ Khúc's own-entry adverse clause (`J2:742` `武曲破軍七殺會，常有欽賜杖責、枷鎖虛驚`) **plus** chapter-bottom supporting-star `CO-1` arms (`J2:756–763`).
       - **`8` units** (`P2:tu_vi:phu_the:2`, `P2:pha_quan:phu_the:4`, `P2:vu_khuc:no_boc:3`, `P2:liem_trinh:dien_trach:2`, `P2:tham_lang:phuc_duc:4`, `P2:liem_trinh:phuc_duc:3`, `P2:tu_vi:phu_mau:2`, `P2:pha_quan:phu_mau:4`) carry `CO-1` over a major co-host's end-of-entry or mid-entry adverse tail (`EX-1` + `CO-1`) **plus** supporting-star `CO-1` arms.
       - **`153` units** carry `CO-1` over chapter-bottom supporting-star adverse placement clauses (`文昌/文曲/左輔/右弼/天魁/天鉞/祿存/擎羊/陀羅/火星/鈴星/天空/地劫` entries at the end of each `J2` palace chapter).
     - `0` of the `8` released Ref001 units carry `CO-1`; `6` unreleased `MIGRATION_PENDING` M3 Mệnh wave units carry `D-8 (which entry governs the pair)` (`EX-4 / WHICH_ENTRY_TU_VI`).
   - **Empirical Corpus Footprint:** Phase 9A recorded **`6,466` placements** (`6,449` `not_evaluable` [`11.72%`, #3 overall] + `17` unresolved peers) blocked primarily by `CO-1` across all 11 non-Mệnh palaces (`thien_di: 951`, `phu_the: 817`, `tat_ach: 808`, `phuc_duc: 653`, `dien_trach: 575`, `phu_mau: 547`, `tai_bach: 486`, `no_boc: 485`, `huynh_de: 438`, `tu_tuc: 382`, `quan_loc: 307`). *(Note: per `P10A-05`, overlap with `SCOPE-1` / `EX-1` / `SUPBR-EXT` must be deduplicated on Phase 9H rather than summed linearly.)*

### 4.2 Primary Classical Source Evidence (`J2` Toàn Thư)

Direct verification of `derived-juan2.txt` (`b824c61e...`) across all 11 non-Mệnh palace chapters establishes two distinct textual facts:

1. **Major Co-Host Opposing Clauses (`兩星同宮，各載吉凶`):**
   - `J2` is organized Star-by-Star within each Palace chapter (`兄弟` lines `553–578`, `夫妻` `579–602`, `子女` `603–627`, `財帛` `628–657`, `疾厄` `658–685`, `遷移` `686–716`, `奴僕` `717–739`, `官祿` `740–766`, `田宅` `767–796`, `福德` `797–823`, `父母` `824–845`).
   - When two major stars share a palace (`同度`/`同宮`), `J2` frequently prints a favourable or mixed verdict under Star A's entry and an unfavourable or qualifying verdict under Star B's entry in the very same chapter — **without stating any suppression, cancellation, or numerical netting rule**:
     - `官祿`: `J2:744` (`廉貞` entry: `武曲同有威權`) vs `J2:747` (`貪狼` entry: `與廉貞同並惡無吉`) vs `J2:742` (`武曲` entry: `武曲破軍七殺會，常有欽賜杖責、枷鎖虛驚`) vs `J2:750` (`七殺` entry: `武曲同宮權貴`).
     - `夫妻`: `J2:580` (`紫微` entry: `破軍同，亦因妻得財` / mixed) vs `J2:591` (`破軍` entry: `紫微同，主刑剋，宜年長剛強之妻...`).
     - `奴僕`: `J2:719` (`武曲` entry: `破軍同欠力`) vs `J2:722` (`天相` entry: `與武曲同度... 必有能幹僕使`) and `J2:562` vs `J2:572` (`兄弟`: `太陽太陰同度，主弟兄五人` vs `太陰入廟兄弟五人...`).
     - `疾厄`: `J2:659` (`紫微` entry: `貪狼同，淫慾之疾`) vs `J2:672` (`天府`/`廉貞`/`貪狼` pairings).
     - `田宅`: `J2:771` (`廉貞` entry: `貪狼同有祖業不耐久`) vs `J2:775/779`.
     - `福德`: `J2:798/804` (`廉貞` vs `貪狼` co-presence) & `父母`: `J2:825` (`紫微` entry) vs `J2:836` (`破軍` entry).
2. **Chapter-Bottom Supporting-Star Adverse Entries (`輔佐煞曜同宮條`):**
   - At the end of every palace chapter (e.g., `官祿` `J2:753–765`: `文昌入廟與太陽同文貴，陷地加殺平常`, `擎羊入廟同吉有權貴，陷地虛名虛譽`, `火星入廟早年不得志... 陷地成敗不一`, `天空地劫一生落薄...`), `J2` states the palace-specific verdict of each supporting/malefic star.
   - Classical *Toàn Thư* hermeneutics treats co-present star entries in the same palace as **co-existing testimonies (`並見同參`)**: neither does a favourable major-star clause erase a co-present malefic/co-host hazard (`OD-INTERP-01/02`), nor does a co-present adverse clause erase the major star's classical gift unless the major star's own text explicitly writes an exclusion (`獨守`, `無煞`, `不見羊陀火鈴`, `加殺不吉`).
3. **Why `CO-1` Exists as an Encoding Artifact:**
   - The P2 palace compiler attached co-host and chapter-bottom supporting-star adverse entries as `EX-4` (`CO-1`) exclusion arms on every favourable major-star unit so that single-star cards would not emit unqualified praise in isolation, while recording `REPORT_BOTH` (`EXCLUSION_FRAGMENT_REMOVE`) as the `CO-1` alternative.

### 4.3 Competing Options & Semantics

| Option | Exact Mechanism | Fidelity (`OD-INTERP-01/02`, `OD-UX-01`) | Order-Invariance & Non-Netting | Assessment |
| :--- | :--- | :--- | :--- | :---: |
| **`APPROVE` (Blanket In-Place `CO-1` Waiver)** | Globally authorize `CO-1 -> REPORT_BOTH` (`EXCLUSION_FRAGMENT_REMOVE`) in runtime over all `162` existing released `CO-1` units without re-authoring prose. | **FAILS.** `POST /api/v3/interpret` (`v3Runtime.js:368`) filters output strictly to the clicked `(starId, palaceId)`. Clicking Major Star A when Malefic/Co-Host B is co-present would serve Star A's unqualified favourable card while **hiding** Star B's opposing hazard unless the user separately clicks Star B (and even then Star B's own card may be Level-C or absent). Mutating prose in place violates `b3-release-policy/3` digests. | Vacuously drops exclusion, creating **effective positive-winner suppression** on single-star click! | **REJECT** |
| **`REJECT` (`EXCL_FIRST` Global Suppression)** | Globally authorize `CO-1 -> EXCL_FIRST`, turning every co-present adverse arm into a hard silent `EXCLUDED` (`no_applicable_reading`) for the favourable major star. | **FAILS.** Silently erases the major star's source-stated classical reading (`J2` positive/mixed testimony) whenever any adverse co-star/co-host matches, producing **effective negative-winner netting**. | Order-invariant, but **violates non-netting** (`winner = negative arm`). | **REJECT** |
| **`NARROW` (Recommended — `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`)** | Keep all `162` frozen single-star units fail-closed as-is (`0` in-place mutation). Generalize the `P2:liem_trinh:quan_loc:1` r2 additive successor channel across all **11 non-Mệnh palaces** via `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`: an audited successor/new unit removes `CO-1` exclusion fragments **if and only if** (1) all opposing `J2` locators are SHA-256-pinned in `exclusionSourceLines`, (2) reviewed Vietnamese `publicContent` explicitly discloses **both** opposing clauses side-by-side (or binds a symmetric `SHOWN_TOGETHER` atomic major-pair relation), with `netting: false`, `scoring: "NONE"`, `winner: null`, and (3) fresh `b3-release-policy/3` editorial review passes. | **PASSES 100%.** Clicking the star in that palace immediately shows both classical polarities side-by-side with explicit `J2` attribution; zero hidden hazard; zero silent suppression; zero digest drift on frozen packets. | **PASSES 100%.** Pure set-membership AST evaluation (`same_palace`, `star_present`) + canonical `a.idx - b.idx` sorting (`applicability.js:762`); `netting: false`, `winner: null`, `scoring: "NONE"`. | **RECOMMENDED (`NARROW`)** |
| **`DEFER` (Keep Single-Unit `quan_loc` Lock)** | Keep `CO-1` unlocked only for `P2:liem_trinh:quan_loc:1` and leave all other `164` effective units across 11 palaces permanently blocked whenever co-hosts/malefics co-occur. | Safe, but leaves an artificial single-unit hardcoded exception (`p2Encoding.js:367`, `v3Inputs.js:2493`) blocking legitimate audited r2 successors across all 11 palaces (starting with `P2:that_sat:quan_loc:1` at `J2:750 vs 742` and the 8 co-host pair units). | N/A | Suboptimal vs bounded `NARROW` |

### 4.4 Required Counterexamples (`CO-1`)

1. **Counterexample CE-CO1-01 — Reversed Input Order (Strict Permutation Invariance):**
   - **Chart Setup:** Dual-host `Quan Lộc` at `Mùi` (`branch=8`) or `Sửu` (`branch=2`) holding `Vũ Khúc` + `Tham Lang` (or `Quan Lộc` at `Mão`/`Dậu` holding `Liêm Trinh` + `Tham Lang`, e.g., real engine cast `1990-05-15`, hour `7:Ngọ`, `gender: 1` vs `chart_perm` with `palace.stars` reversed `[tham_lang, liem_trinh]` -> `[liem_trinh, tham_lang]` and AST `same_palace.starIds` reversed `['tham_lang', 'liem_trinh']` -> `['liem_trinh', 'tham_lang']`).
   - **Required Behavior:** `prepareV3Chart` indexes palace star membership as an unordered `Set`, `evaluateV3Batch` sorts `ruleOutcomes` deterministically by registration index `a.idx - b.idx` (`applicability.js:762`), and `SHOWN_TOGETHER` relation lookup (`v3Content.js:98`) is symmetric (`(a, b) ≡ (b, a)`). Reversing `palace.stars` or operand star arrays produces **byte-identical** `status`, `readings`, `publicContent`, and `contentDigest`. Any implementation whose output order or winner depends on input star array order **fails** contract validation.
2. **Counterexample CE-CO1-02 — Conflicting Polarity With No Winner & No Numerical Score:**
   - **Chart Setup:** `Liêm Trinh` + `Tham Lang` co-hosted in `Quan Lộc` (`J2:744` `廉貞: 與貪狼同司空門之職` / `武曲同有威權` vs `J2:747` `貪狼: 與廉貞同並惡無吉`), or `Thất Sát` + `Vũ Khúc` co-hosted in `Quan Lộc` at `Mão`/`Dậu` (`J2:750` `七殺: 武曲同宮權貴` [`FAVOURABLE`] vs `J2:742` `武曲: 武曲破軍七殺會，常有欽賜杖責、枷鎖虛驚` [`UNFAVOURABLE`]).
   - **Required Behavior:** Under `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`, **neither** `FAVOURABLE` (`權貴`) **nor** `UNFAVOURABLE` (`杖責、枷鎖虛驚` / `並惡無吉`) wins, cancels, or averages to `"MIXED / trung bình / 0 điểm"`. Both statements are surfaced side-by-side with explicit `J2` line attribution, `netting: false`, `scoring: "NONE"`, `winner: null`. A candidate unit whose prose omits the adverse co-host clause or nets the two into a softened euphemism is **rejected** at `p2Encoding` (`exclusionSourceLines` check) and `b3-release-policy/3` editorial review (`OD-INTERP-01/02`).
3. **Counterexample CE-CO1-03 — Strict Co-Host vs Solo & Opposite-Palace (`Xung Chiếu`) Separation:**
   - **Chart Setup A (Solo + Opposite Palace, NOT Co-Host):** `Liêm Trinh` **solo** in `Quan Lộc` at `Dần` (`branch=3`) or `Thân` (`branch=9`), with `Tham Lang` solo in the **opposite palace** (`Phu Thê` at `Thân`/`Dần`).
     - `same_palace('quan_loc', ['liem_trinh', 'tham_lang'])` evaluates to **`NO_MATCH`** (`DOES_NOT_APPLY`), while solo `Liêm Trinh` clause (`host_stars('quan_loc', ['liem_trinh'], mode='exact')`) evaluates independently. Co-host opposing unit for `Liêm–Tham đồng độ` (`J2:747`) **must NOT fire** on `xung chiếu`!
   - **Chart Setup B (Co-Host Present on Solo Clause):** `Thất Sát` + `Vũ Khúc` **co-hosted** in `Quan Lộc` at `Mão` (`branch=4`).
     - Any solo-gated `Thất Sát` clause (`獨守`/`單居`, `host_stars(['that_sat'], mode='exact')`) evaluates to **`DOES_NOT_APPLY`** (`settled negative`), whereas the co-host unit (`same_palace(['that_sat', 'vu_khuc'])`) evaluates to **`APPLIES`**. Solo and co-host scopes never bleed into one another.

### 4.5 Exact Recommendation & Contract Spec (`CO-1`)

- **Verdict:** **`NARROW`**
- **New Versioned Contract & Adoption Artifacts (Zero Collision with `genesis` / `scope-001..007`):**
  - **Contract ID:** `MDC-CO1-NONNET/1`
  - **Adoption Name:** `CO1-NONNET` -> `docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json`
  - **Reviewed Contract Path:** `docs/planning/adoption/contracts-2026-12-29/DECISION_CONTRACT_CO1_NONNET.md`
  - **Decision Spec Path & ID:** `docs/planning/adoption/contracts-2026-12-29/co1-nonnet-decisions.v1.json` (`id: "CO1-NONNET-DFR/1"`, `schema: "b3.co1-nonnet-domain-decisions/1"`)
  - **Decision Key:** `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET` (`DK.CO1_OPPOSING_NONNET`)
  - **Selected Statement:** `["S1"]`
- **Permitted Scope & Invariants (`S1`):**
  - **Edition / School:** `J2` (*Tử Vi Đẩu Số Toàn Thư* Quyển 2, pinned LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`).
  - **Stars:** All `14` major stars (`tu_vi`, `thien_co`, `thai_duong`, `vu_khuc`, `thien_dong`, `liem_trinh`, `thien_phu`, `thai_am`, `tham_lang`, `cu_mon`, `thien_tuong`, `thien_luong`, `that_sat`, `pha_quan`) as host stars, with co-present major co-hosts and/or `J2` chapter-bottom supporting stars (`same_palace` in `target` only).
  - **Palaces:** All **11 non-Mệnh function palaces** (`huynh_de`, `phu_the`, `tu_tuc`, `tai_bach`, `tat_ach`, `thien_di`, `no_boc`, `quan_loc`, `dien_trach`, `phuc_duc`, `phu_mau`). `menh` is excluded (`0` Mệnh drift).
  - **Code Wiring Gates:** Export additive `P2_CO1_NONNET_REACHABLE_DECISION_KEYS = Object.freeze([...QUAN_LOC_R2_REACHABLE_DECISION_KEYS, DK.CO1_OPPOSING_NONNET].sort())` in `contracts.js`, accepted in `p2Encoding.js`, `v3Inputs.js`, and palace r2 successor loaders **only** when the candidate unit (a) declares `MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`, (b) populates non-empty SHA-256-verified `exclusionSourceLines` covering every removed `CO-1` opposing clause from the frozen base definition, (c) carries non-netting metadata `{ netting: false, scoring: 'NONE', winner: null }` and explicit dual-polarity Vietnamese disclosure (plus symmetric `SHOWN_TOGETHER` relation pair where two released major co-host units reciprocally oppose), and (d) passes fresh `b3-release-policy/3` `gemini-4-carbon-high` editorial review.
- **`leftUnresolved` List:**
  - In-place runtime waiver of `CO-1` on the `162` existing frozen single-star released units without re-authored side-by-side disclosure and fresh `b3-release-policy/3` review;
  - Mệnh cross-entry pair governance (`D-8: which entry governs the pair` on the 6 `MIGRATION_PENDING` M3 wave units);
  - Opposite-palace (`xung chiếu`) or `tam phương tứ chính` synthesis across multiple palaces (reserved for M6 synthesis under `INTERPRETATION_DOMAIN_CONTRACT.md`);
  - Numerical polarity scoring, weighting, or winner selection (`permanently forbidden`).

---

## Decision Group 5: `Q-BR-01a` — `閑` (Nhàn) Brightness Interpretation & Classification

### 5.1 Exact Code & Authority Footprint on `ef5ae03d`

1. **Profile Data (`backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json`, `f5bfb1c5...`):**
   - Contains **`15` `閑` (`閑宮`) overlay cells across `8` major stars** (lines `62–440`):
     - **`12` `DOCUMENTED` cells carrying both a printed base grade AND `overlay: ["閑"]`:**
       1. `tu_vi` at `5:辰` (`得地` -> folded `得`) & `12:亥` (`旺地` -> `旺`) [seatless for `陷` in `W2`!]
       2. `thien_co` at `6:巳` (`和平` -> `平`)
       3. `vu_khuc` at `9:申` (`得地` -> `得`) [seatless for `陷` in `W2`!]
       4. `tham_lang` at `3:寅` (`和平` -> `平`) & `5:辰` (`入廟` -> `廟`)
       5. `thien_tuong` at `5:辰` (`得地` -> `得`) & `11:戌` (`得地` -> `得`)
       6. `thien_luong` at `10:酉` (`得地` -> `得`)
       7. `that_sat` at `5:辰` (`入廟` -> `廟`) & `12:亥` (`和平` -> `平`) [seatless for `陷` in `W2`!]
       8. `pha_quan` at `9:申` (`得地` -> `得`)
     - **`3` `UNRESOLVED` cells carrying `overlay: ["閑"]` without a documented base grade:**
       13. `tu_vi` at `1:子` (`status: "UNRESOLVED", reason: "UNMARKED_IN_SOURCE"`) -> returns `UNKNOWN_CELL` before overlay check (`sourceBrightness.js:390`).
       14. `thien_luong` at `6:巳` (`status: "UNRESOLVED", reason: "OVERLAY_ONLY"`) -> returns `OVERLAY_ONLY` (`sourceBrightness.js:390`; `33` Phase 9A placements).
       15. `pha_quan` at `6:巳` (`status: "UNRESOLVED", reason: "UNMARKED_IN_SOURCE"`) -> returns `UNKNOWN_CELL`.
2. **Evaluator & Masking Functions:**
   - **Mệnh R12 Set Rule (`backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js:187-189, 414-442`):**
     - If leaf queries `'閑'` directly (`line 369`): returns `UNRESOLVED` (`WORD_PENDING_QBR01A`).
     - If star has **no `陷` seat** in its `W2` row (`tu_vi`, `vu_khuc`, `that_sat`) and carries any `閑` overlay (`line 420`): querying `'陷'` at *any* branch returns `UNRESOLVED` (`OVERLAY_PENDING_QBR01A`) rather than `NO_REFERENT`, because if `閑` meant `陷`, that overlay seat would supply the referent.
     - At a `DOCUMENTED` `閑`-overlay cell on Mệnh (`lines 414, 439`): evaluates candidate set `candidates = [g, '陷', '閑']`; returns determinate `MATCH`/`NO_MATCH` only if all three candidates agree (e.g., querying `['廟']` on `thien_co` at `巳` [`g=平`] gives `[false, false, false] -> NO_MATCH`, whereas querying `['平']` or `['陷']` gives mixed booleans -> `UNRESOLVED: OVERLAY_PENDING_QBR01A`).
   - **P2 Palace Strict Rule (`backend/src/knowledge/semantics/domainContracts/d1Brightness.js:211-235` — Owner Clarification `OD-D1D6-P2-01a`):**
     - `isDocumentedXianOverlayCell(profile, star, branch)` (`lines 213-220`) + `line 230`: **at every `DOCUMENTED` `閑`-overlay cell in any non-Mệnh P2 palace, EVERY brightness leaf unconditionally returns `{ status: 'UNRESOLVED', reason: 'OVERLAY_PENDING_QBR01A' }`**, never consulting the printed base grade `g`!
   - **Falsified-Conjunction Exclusion Mask (`backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:103-112` — `OD-QBR01A-01`):**
     - `p2PendingLeafReasons` suppresses `OVERLAY_PENDING_QBR01A` from `pendingReasons` **only** when an exclusion `and(...)` sibling is already determinately `NO_MATCH` (Kleene `FALSE ∧ UNKNOWN = FALSE`), preventing non-decisive `閑` leaves on absent/non-matching exclusion arms from blocking clean evaluations.
3. **Existing Authority Lock:**
   - **Direct Owner Decisions:** `docs/planning/adoption/OD-D1D6-P2-01.decision.md` (`Q1b`: *"Các vị trí mang nhãn 閑 giữ UNRESOLVED, không tự quy đổi thành Miếu, Vượng, Đắc hay Hãm"*, SHA-256 `0e989d98...`) and `docs/planning/adoption/OD-D1D6-P2-01a.clarification.md` (*"Mọi điều kiện = UNRESOLVED (Recommended)"*, SHA-256 `46df46ec...`), pinned in Owner adoption `docs/planning/adoption/v2/P2-BR.adoption.v2.json` (`AUTHORITY_V2.scope-001.json`, PR `#606` Owner comment `issuecomment-6893396379`).
   - **Engineering Clarification Record:** `docs/planning/adoption/OD-QBR01A-01.decision.md` (already active in `domainContractBatch.js:103-112`).
4. **Exact Affected Units & Leaves on `ef5ae03d`:**
   - **Live `RELEASED` Major P2 units with brightness leaves on the 8 `閑`-overlay stars:** **`24` units (`32` brightness leaves: `10` condition leaves + `22` exclusion leaves)**:
     - `tu_vi` (`2` units, `2` leaves): `P2:tu_vi:quan_loc:1(1)`, `P2:tu_vi:phu_mau:2(1)`
     - `thien_co` (`4` units, `4` leaves): `P2:thien_co:huynh_de:1(1)`, `P2:thien_co:no_boc:1(1)`, `P2:thien_co:quan_loc:1(1)`, `P2:thien_co:phu_mau:1(1)`
     - `vu_khuc` (`1` unit, `1` seatless-`陷` leaf): `P2:vu_khuc:tat_ach:1(1)`
     - `tham_lang` (`5` units, `6` leaves): `P2:tham_lang:phu_the:1(1)`, `P2:tham_lang:phu_the:2(2)`, `P2:tham_lang:no_boc:1(1)`, `P2:tham_lang:quan_loc:1(1)`, `P2:tham_lang:dien_trach:1(1)`
     - `thien_tuong` (`2` units, `2` leaves): `P2:thien_tuong:tai_bach:1(1)`, `P2:thien_tuong:phu_mau:2(1)`
     - `thien_luong` (`3` units, `4` leaves): `P2:thien_luong:tai_bach:1(2)`, `P2:thien_luong:tat_ach:1(1)`, `P2:thien_luong:dien_trach:1(1)`
     - `that_sat` (`2` units, `3` leaves — `phuc_duc:1` has seatless-`陷` leaf): `P2:that_sat:dien_trach:1(1)`, `P2:that_sat:phuc_duc:1(2)`
     - `pha_quan` (`5` units, `10` leaves): `P2:pha_quan:huynh_de:1(2)`, `P2:pha_quan:tu_tuc:1(1)`, `P2:pha_quan:no_boc:1(3)`, `P2:pha_quan:quan_loc:1(2)`, `P2:pha_quan:dien_trach:1(2)`
   - **Live `RELEASED` Mệnh & P3 units:** `0` released M3 Mệnh units carry host brightness leaves on the 8 `閑` stars (staged in `34` unreleased M3 wave units + `14` `IDLE-DEF`/`Q-BR-01` M3 units); **`1` released P3 formation** (`P3:formation:nhat_sinh_co_ban:1`, querying `pha_quan` `["H"]` at Mệnh, reaching R12 when `pha_quan` sits at `9:申`).
   - **Supporting-star `落閑宮`:** `1` clause (`kinh_duong:menh` at `J2:459` `擎羊對守在酉宮... 落閑宮`; kept fail-closed while `P2:kinh_duong:menh:1` serves sibling clauses).
   - **Empirical Corpus Footprint:** Phase 9A recorded **`357` `OVERLAY_PENDING_QBR01A` placements (`0.65%` of `not_evaluable`)** + `33` `OVERLAY_ONLY` (`thien_luong` at `巳`).

### 5.2 Primary Classical Source Evidence (`J2`, `WQC`, `W1C`, `W1V`, `WS3`)

1. **Opening `諸星閑宮` Summary vs Individual Star Tables (`J2:56–60` vs `J2:125–382`):**
   - `J2:56–60` prints the dedicated `閑宮` summary block:
     - `J2:56`: `紫微在子辰亥為閑宮` (`tu_vi`: `子, 辰, 亥`), `貪狼在寅辰為閑宮` (`tham_lang`: `寅, 辰`)
     - `J2:57`: `天機在巳為閑宮` (`thien_co`: `巳`), `天梁在巳酉為閑宮` (`thien_luong`: `巳, 酉`)
     - `J2:58`: `破軍在巳申為閑宮` (`pha_quan`: `巳, 申`), `七殺在辰亥為閑宮` (`that_sat`: `辰, 亥`)
     - `J2:59`: `天相在辰戌為閑宮` (`thien_tuong`: `辰, 戌`)
     - `J2:60`: `武曲在申為閑宮` (`vu_khuc`: `申`)
   - Ming `W1` (`w1_juan3_K.txt:103–105`) prints the exact same 8-star / 15-branch `諸星閑宮` block verbatim.
   - **Crucially, neither Qing `WQC` (`ws2-1963110.txt:112`, vocabulary `庙/旺/得地/利益/不得地/落陷`) nor Ming `W1C` (`w1_juan3_K.txt:187–202`, vocabulary `廟/旺/得地/利益/平和/不得地/陷`) has a `閑` row or column in its 12-branch brightness matrix!** In `J2`'s own star chapters (`J2:125–382`), 12 of those 15 seats are simultaneously printed with standard grades ranging up to **`入廟`** and **`旺地`**!
2. **Eight Direct Textual Refutations (`KC-01..KC-08`) Falsifying `閑 -> 陷` (`A3`) and Base-Grade Override:**
   - **Refutation of `閑 == 陷` (`A3`):**
     1. `貪狼` at `5:辰`: `J2:56` calls `辰` `閑宮`, while `J2:273` (`辰戌宮入廟`) and `WQC`/`W1C`/`T1` all grade `辰` **`入廟` (`M`)**! Equating `閑` with `陷` flips a unanimous `入廟` temple seat into `陷`!
     2. `七殺` at `5:辰`: `J2:58` calls `辰` `閑宮`, while `J2:352` (`辰宮入廟`) grades `辰` **`入廟` (`M`)**, and `WS3` (`derived-juan3.txt:442`) explicitly states **`七殺無陷`** ("Thất Sát has no `陷` seat")!
     3. `紫微` at `12:亥`: `J2:56` calls `亥` `閑宮`, while `J2:133` (`亥宮旺地`) grades `亥` **`旺地` (`V`)**, and `W1V` explicitly states **`紫微無陷`**!
     4. Co-occurrence in the same clause (`J2:229`, `J2:552`): `J2:229` writes `廉貞落陷入閑宮` and `J2:552` writes `忌星落陷在閑宮`. If `閑宮` already meant `落陷`, writing `落陷入閑宮` would be tautological; moreover neither `廉貞` nor `忌星` appears in the 8-star `J2:56–60` `閑宮` table!
     5. Six additional stars (`天同, 廉貞, 擎羊, 火星, 鈴星, 忌星`) are described in `J2` prose/verses as `入閑宮`/`落閑宮` (`J2:229, 459, 552`) despite having **zero** entries in `J2:56–60`, proving `閑宮` in verse/prose also carries a positional/functional sense ("idle/non-key palace" vs `強宮`/`命身財官`) distinct from the 15-cell opening list.
     6. Cross-layer conflict on `武曲`: `J2:60` lists `武曲在申為閑宮` (`9:申`), whereas Ming *Cốt Tủy Phú* commentary (`w1_gusui_G.txt:103–104`) writes `武曲閑宮多手藝（巳亥宮是也）` (`6:巳, 12:亥`)!
   - **Refutation of Ignoring `閑` (Treating Printed Base Grade Alone as Decisive):**
     1. `J2:156` (`天機`: `巳宮和平` vs prose qualifying `閑宮`), `J2:342` (`天梁` at `6:巳`: `OVERLAY_ONLY` — no base grade printed at all!), and Ming *Thập Tứ Tinh* (`w1_shisi_A.txt:110`: contrasting `入廟` against `閑宮` weakened force) prove `閑宮` modifies or qualifies the star's strength at those 15 seats rather than being decorative noise.
     2. The Owner **explicitly rejected** using the printed base grade on P2 units in **`OD-D1D6-P2-01a.clarification.md`** (`"Mọi điều kiện = UNRESOLVED (Recommended)"`, overriding Mệnh's R12 base-agreement shortcut for P2).
3. **Human Paleographic Prerequisite (`HWF-05` / `GATE-PLATE-NAJ-03`):**
   - `BRIGHTNESS_DECISION.md` (`Q-BR-01a`) records that distinguishing `閑` (`閑宮`, idle/neutralized seat) from woodblock graphic confusion (`閒`/`陷`) and reconciling `J2:56–60` against Ming/Qing woodblock plates requires **`HWF-05` (`GATE-PLATE-NAJ-03`)**, which AI agents are strictly forbidden from fabricating.

### 5.3 Competing Options & Semantics

| Option | Exact Semantics | Classical & Governance Assessment | Verdict |
| :--- | :--- | :--- | :---: |
| **`APPROVE` (Map `閑` to `平`/`Đ`, or Map `閑` to `陷`, or Ignore `閑` Base-Grade-Wins)** | Force the 15 `閑` cells to evaluate determinately as `B`/`Đ`, as `H`, or by their printed `W2` base grade `g`. | **FAILS.** `閑 -> H` reverses `入廟`/`旺地` polarity on `貪狼 辰`, `七殺 辰`, `紫微 亥` and contradicts `無陷`; `閑 -> B/Đ` overrides `入廟` (`辰`) and invents a crosswalk absent from `J2`; ignoring `閑` violates `J2:56–60` and directly overturns Owner ruling **`OD-D1D6-P2-01a`**. | **REJECT** |
| **`NARROW` (Apply Mệnh R12 `[g, '陷', '閑']` Agreement to P2, or Introduce 6th Grade `'N'`)** | Relax P2 from `OD-D1D6-P2-01a` back to Mệnh R12 (so `['M','V']` on `thien_co` at `巳` [`g=平`] returns `NO_MATCH`), or add grade `'N'`. | **FAILS GOVERNANCE.** Adding `'N'` resolves 0 P2 leaves (no P2 clause queries `'N'`, and `N ≠ M/V/Đ/B/H` would turn `入廟` `貪狼 辰` into `NO_MATCH`!). Relaxing P2 to Mệnh R12 was the **exact Option 1 (`Mệnh R12`) that the Owner explicitly rejected** when selecting Option 2 (`Mọi điều kiện = UNRESOLVED`) in `OD-D1D6-P2-01a.clarification.md`! AI delegation must never overturn an explicit Owner chat ruling. | **REJECT** |
| **`DEFER` (Recommended — Uphold `OD-D1D6-P2-01` `Q1b` + `OD-D1D6-P2-01a` + `OD-QBR01A-01` Fail-Closed)** | Keep Mệnh R12 (`sourceBrightness.js:414-442`), P2 strict `OVERLAY_PENDING_QBR01A` (`d1Brightness.js:230`), seatless-`陷` guard (`sourceBrightness.js:420`), and falsified-conjunction exclusion masking (`OD-QBR01A-01`, `domainContractBatch.js:103-112`) unchanged until `HWF-05` human plate verification or a direct Owner revision. | **PASSES 100%.** Zero polarity corruption, 100% obedience to `OD-D1D6-P2-01a` and `GATE-PLATE-NAJ-03`, and bounded residual cost (`357` placements = `0.65%` of unknowns). | **RECOMMENDED (`DEFER`)** |

### 5.4 Required Counterexamples (`Q-BR-01a`)

1. **Counterexample CE-QBR-01 — Adjacent Non-`閑` Seat With Standard Grade (`M`/`V`/`Đ`/`B`/`H`) vs `閑`-Overlay Seat on the Same Star:**
   - **Unit:** `P2:tham_lang:dien_trach:1` (`J2:775` `廟旺有祖業...`, condition `brightness('tham_lang', ['M','V'])`).
   - **Adjacent Non-`閑` Temple Seat (`11:戌`, `W2` = `入廟`, `overlay: none`):** Evaluates determinately to **`MATCH` (`APPLIES`)** (and at `7:午` `旺地` -> **`MATCH`**, or at `6:巳` `陷地` -> **`NO_MATCH` `DOES_NOT_APPLY`**).
   - **`閑`-Overlay Temple Seat (`5:辰`, `W2` = `入廟`, `overlay: ["閑"]` per `J2:56` `貪狼在寅辰為閑宮`):** Evaluates to **`UNRESOLVED` (`OVERLAY_PENDING_QBR01A`)** (`d1Brightness.js:230`). Neither collapses `5:辰` to `MATCH` (which would silently erase `J2:56` `閑宮` and violate `OD-D1D6-P2-01a`) nor flips `5:辰` to `NO_MATCH` / `陷` (which would contradict `J2:273` `辰戌宮入廟`).
2. **Counterexample CE-QBR-02 — Unsupported `OVERLAY_ONLY` / `UNMARKED_IN_SOURCE` Seat Stays Distinct From Both Standard Grades and `DOCUMENTED` `閑` Seats:**
   - **Unit:** `P2:thien_luong:dien_trach:1` or `P2:thien_luong:tat_ach:1` (`brightness('thien_luong', ['M','V'])`).
   - **At `10:酉` (`W2` = `DOCUMENTED` `得地` + `overlay: ["閑"]`, `J2:57, 335`):** Returns `UNRESOLVED` with reason **`OVERLAY_PENDING_QBR01A`**.
   - **At `6:巳` (`W2` = `UNRESOLVED`, `reason: "OVERLAY_ONLY"`, `J2:57` `天梁在巳酉為閑宮` with no base grade in `J2:334–342`):** Returns `UNRESOLVED` with distinct reason **`OVERLAY_ONLY`** (`sourceBrightness.js:390`).
   - **At `12:亥` (`W2` = `UNRESOLVED`, `reason: "NOT_LISTED"`):** Returns `UNRESOLVED` with distinct reason **`UNKNOWN_CELL`**.
   - **At `1:子` (`W2` = `DOCUMENTED` `入廟`, `overlay: none`):** Returns determinate **`MATCH`**.
   - Every unsupported/unmarked seat remains strictly distinct and fail-closed.
3. **Counterexample CE-QBR-03 — Seatless-`陷` Star With `閑` Overlay (`vu_khuc` / `that_sat`) Preserves `OD-QBR01A-01` Masking Only When Exclusion Conjunction Fails:**
   - **Unit:** `P2:that_sat:dien_trach:1` (`J2:783`, positive `入廟旺有祖業`, exclusion arm `and(same_palace([...]), brightness('that_sat', ['H']))`) vs `P2:that_sat:phuc_duc:1` (standalone `brightness('that_sat', ['H'])`).
   - When the co-star in `and(...)` is **absent** (`NO_MATCH`), `OD-QBR01A-01` (`domainContractBatch.js:103-112`) masks `OVERLAY_PENDING_QBR01A` so `P2:that_sat:dien_trach:1` serves cleanly at `1:子` (`旺地`). When `that_sat` `'H'` is evaluated directly without a falsified `and(...)` sibling (`P2:that_sat:phuc_duc:1`), it stays fail-closed **`UNRESOLVED` (`OVERLAY_PENDING_QBR01A`)**, never borrowing `Tân Biên`'s `陷` seats!

### 5.5 Exact Recommendation & Contract Spec (`Q-BR-01a`)

- **Verdict:** **`DEFER` (Explicitly Uphold `OD-D1D6-P2-01` `Q1b` + `OD-D1D6-P2-01a` + `OD-QBR01A-01` Fail-Closed)**
- **New Contract in `AUTHORITY_V2.scope-008.json`:** **None (`0` new contract / `0` decision key added)**.
- **Retained Active Rules:**
  - `MDC-D1-D6/1#D1` (`R12` candidate-set agreement `[g, '陷', '閑']` on Mệnh only, `sourceBrightness.js:414-442`);
  - `MDC-P2BR/1#P2-BR` (`OD-D1D6-P2-01a` strict P2 `OVERLAY_PENDING_QBR01A` on all 12 `DOCUMENTED` `閑` seats + `OVERLAY_ONLY` / `UNKNOWN_CELL` on the 3 `UNRESOLVED` `閑` seats, `d1Brightness.js:213-235`);
  - `OD-QBR01A-01` (non-decisive Kleene `FALSE ∧ UNKNOWN = FALSE` exclusion-arm masking, `domainContractBatch.js:103-112`).
- **`leftUnresolved` List (Explicitly Preserved):**
  - All `15` `閑` overlay cells across `tu_vi (子,辰,亥)`, `thien_co (巳)`, `vu_khuc (申)`, `tham_lang (寅,辰)`, `thien_tuong (辰,戌)`, `thien_luong (巳,酉)`, `that_sat (辰,亥)`, `pha_quan (巳,申)`;
  - Seatless-`陷` referent status for `tu_vi`, `vu_khuc`, `that_sat`;
  - Supporting-star `落閑宮` (`kinh_duong:menh` `J2:459`);
  - Human woodblock/plate inspection `HWF-05` (`GATE-PLATE-NAJ-03`).

---

## Decision Group 6: `DN_BOUNDARY_OPEN` — Thái Dương Day/Night Boundary Conventions for the 10 Intermediate Hours

### 6.1 Exact Code & Authority Footprint on `ef5ae03d`

1. **Runtime Evaluator & Hour Mapping:**
   - `backend/src/engine/hourBranch.js:1-9`: `hourBranchIndex(hour)` maps integer civil clock `hour ∈ [0..23]` (`chartInput.js:48, 61`, **no birthplace `lat`/`lon` or timezone field collected**) to 1-based shichen `1..12`:
     `23,0 -> 1:子`, `1,2 -> 2:丑`, `3,4 -> 3:寅`, `5,6 -> 4:卯`, `7,8 -> 5:辰`, `9,10 -> 6:巳`, `11,12 -> 7:午`, `13,14 -> 8:未`, `15,16 -> 9:申`, `17,18 -> 10:酉`, `19,20 -> 11:戌`, `21,22 -> 12:亥`.
   - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js`:
     - Lines `21-22`: `REASON_DN_BOUNDARY = 'DN_BOUNDARY_OPEN'`, `REASON_DN_NIGHT_J2_604 = 'DN_NIGHT_J2_604_GUARD'`.
     - Lines `110-124` (`dnAgree({ hourBranch, inputMissing })`):
       - Missing / invalid `hourBranch` -> `{ phase: null, reason: 'HOUR_UNKNOWN' }`
       - `hourBranch === 7` (`午`) -> `{ phase: 'DAY', reason: null }`
       - `hourBranch === 1` (`子`) -> `{ phase: 'NIGHT', reason: null }`
       - **All 10 intermediate branches `{2:丑, 3:寅, 4:卯, 5:辰, 6:巳, 8:未, 9:申, 10:酉, 11:戌, 12:亥}`** -> `{ phase: null, reason: 'DN_BOUNDARY_OPEN' }`.
     - Lines `180-205` (`combinedThaiDuongLeaf`):
       - Combines `J2:165–170` seat grade `g(s)` (`Dần/Thìn/Tỵ/Ngọ = 旺`, `Mão = 廟`, `Mùi/Thân = 得`, `Dậu = 平`, `Tý/Sửu/Tuất/Hợi = 陷`) with `J2:164` birth-time grade set `B` (`DAY -> ['廟','旺']`, `NIGHT -> ['陷']`).
       - Line `194-200` (`OD-CT13-01` `tu_tuc` guard): if `target === 'tu_tuc' && dn.phase === 'NIGHT' && side === 'exclusion'`, returns `UNRESOLVED` (`DN_NIGHT_J2_604_GUARD`) to protect `J2:604` (`夜生男為破耗女吉`, sex-dependent night split).
       - Otherwise requires `B.includes(g(s))` AND identical leaf truth value across `[g(s), ...B]`; else returns `UNRESOLVED` (`DN_GRADE_DISAGREE`).
2. **Active Authority Chain Governing Thái Dương `DN-COMBINED`:**
   - `MDC-D1-D6/1#DN-COMBINED` (`M3-D1-D6.ai-delegated.v2.json` in `AUTHORITY_V2.genesis.json`): activates `DN-AGREE/1 + COMBINED` on **`menh`** (plus Mệnh-anchored `S6-D1-MENH` P3 formations in `v3Execution.js:461`).
   - `MDC-P2BR/1#P2-BR-DN` (`P2-BR.adoption.v2.json` in `AUTHORITY_V2.scope-001.json`, direct Owner decision `OD-D1D6-P2-01` `Q3`): extends `DN-COMBINED` to **`no_boc`** and **`tai_bach`** strictly at **`子` and `午` hours only**.
   - `MDC-CT13/1#OD-CT13-01` (`CT13.ai-delegated.v2.json` in `AUTHORITY_V2.scope-005.json`): extends `DN-COMBINED` to **`huynh_de`**, **`tu_tuc`** (with `DN_NIGHT_J2_604_GUARD`), and **`tat_ach`**, explicitly preserving `DN-AGREE/1` (`子`/`午` only).
   - *(Remaining 6 non-Mệnh palaces `phu_the`, `thien_di`, `quan_loc`, `dien_trach`, `phuc_duc`, `phu_mau` have `0` released `thai_duong` brightness leaves today; `P2:thai_duong:phuc_duc:2` is unregistered).*
3. **Exact Affected Units & Leaves on `ef5ae03d`:**
   - **Live `RELEASED` units invoking `dnAgree` (`9` total released units):**
     - **`2` M3 Mệnh units (`2` condition leaves):**
       - `M3:menh:thai_duong:02a` (`J2:164` `太陽入廟形貌堂堂`, `grades: ["M"]` — dead-allowlisted under `DN-COMBINED` because `B = ['廟','旺']` disagrees on `['M']` even at `DAY`);
       - `M3:menh:thai_duong:06a` (`J2:164` `日生廟旺...`, `grades: ["M","V"]` — live at `Dần–Ngọ` seats when `phase === 'DAY'`).
     - **`6` Major P2 palace units (`9` brightness leaves: `5` condition + `4` exclusion):**
       - `P2:thai_duong:no_boc:1` (`2` leaves: condition `['M','V']`, exclusion `['H']`), `P2:thai_duong:no_boc:2` (`2` leaves: condition `['H']`, exclusion `['M','V']`);
       - `P2:thai_duong:tai_bach:1` (`2` leaves: condition `['M','V']`, exclusion `['H']` — note raw `'M'` positive leaf stays `DN_GRADE_DISAGREE`);
       - `P2:thai_duong:huynh_de:1` (`1` condition leaf `['M','V']`);
       - `P2:thai_duong:tu_tuc:1` (`1` exclusion leaf `['H']`, guarded by `DN_NIGHT_J2_604_GUARD` on `NIGHT`);
       - `P2:thai_duong:tat_ach:2` (`1` exclusion leaf `['H']`).
     - **`1` P3 Formation unit (`tu_hoa_on_star` brightness check via `evalS6D1Node`, `v3Execution.js:449`):**
       - `P3:formation:quyen_loc_sinh_phung:1` (reaches `thai_duong` `['M','V']` at `menh` on `Canh` birth stem where `thai_duong` carries `hoa_loc`).
   - **Staged / Unreleased M3 Wave 2c Units:** `23` `thai_duong` D-1 Mệnh units + `5` explicit `day_night_birth` (`_dn`) units (`thai_duong:02b, 02c, 02d, 04c, 04d` in `wave2c-units.json`).
   - **Empirical Corpus Footprint:** Phase 9A recorded **`1,963` placements** (`1,761` `not_evaluable` [`3.20%`, #7 overall] + `202` unresolved peers [`6.72%`, #4 overall, all on Mệnh when `M3:menh:thai_duong:06a` sits alongside settled Mệnh peers at non-`子/午` hours]).

### 6.2 Primary Classical Source Evidence & Per-Hour Analysis Across All 10 Intermediate Hours

1. **What Primary Texts Actually State (`J2`, `W1`, `WQC`, `WS3`):**
   - `J2:164` (`太陽` Mệnh): `夜生陷，日生廟旺` ("Night-born is fallen; day-born is temple/prosperous").
   - `J2:604` (`子女`): `太陽... 夜生男為破耗女吉`.
   - `J2:818` (`福德` / general): clarifies `日生`/`夜生` means **`人之本生時` (the native's actual birth hour)**, refuting the "palace-seat half" misreading (`SEAT_HALF`).
   - **Unanimous Textual Absence:** Neither `J2`, `J1`, `J3`/`WS3`, `WQC`, nor Ming `W1` prints **any hour-branch boundary table** defining which of the 12 `時辰` count as `日生` vs `夜生`.
2. **Individual Verification of All 12 Hours (2 Anchors + 10 Intermediate Hours) Across All 6 Competing Classical/Astronomical Conventions:**
   - **The 6 Competing Conventions (`units.src.mjs:264-270` + Classical Commentary Schools):**
     - **`DN-A` (`卯–申` Diurnal 6-Shichen):** `DAY = {4:卯, 5:辰, 6:巳, 7:午, 8:未, 9:申}` (`05–17h`), `NIGHT = {10:酉, 11:戌, 12:亥, 1:子, 2:丑, 3:寅}` (`17–05h`).
     - **`DN-B` (`寅–未` Six-Yang `六陽時`):** `DAY = {3:寅, 4:卯, 5:辰, 6:巳, 7:午, 8:未}` (`03–15h`), `NIGHT = {9:申, 10:酉, 11:戌, 12:亥, 1:子, 2:丑}` (`15–03h`).
     - **`DN-C` (`辰–酉` Shifted Diurnal):** `DAY = {5:辰, 6:巳, 7:午, 8:未, 9:申, 10:酉}` (`07–19h`), `NIGHT = {11:戌, 12:亥, 1:子, 2:丑, 3:寅, 4:卯}` (`19–07h`).
     - **`DN-D` (`[06:00, 18:00)` Civil Clock on `hourBranch` `1..12`):** Because `dnAgree` receives `hourBranch` (`1..12`), `4:卯` (`05h` NIGHT vs `06h` DAY) and `10:酉` (`17h` DAY vs `18h` NIGHT) **split internally** (`SPLIT`); `{5..9}` = `DAY`; `{11,12,1,2,3}` = `NIGHT`.
     - **`DN-S` (Ascending/Peak-Yang Commentary Schools — `Dần–Tỵ`+`Ngọ` `寅–午` vs `Thìn–Tỵ`+`Ngọ` `辰–午`):** Restricts Thái Dương's `日生廟旺` (`J2:164`) to ascending-through-zenith Yang hours matching Thái Dương's `旺/廟` arc (`{3..7}` or `{5..7}`), treating post-zenith `8:未` (`過午一陰生` / `日昃`, where `J2:168` drops Thái Dương to `得地`) and `9:申` as declining afternoon sun (`NOT_DAY_PEAK`).
     - **`DN-E` (Astronomical Sunrise–Sunset):**
       - Within the Sino-Vietnamese / classical *Toàn Thư* solar domain (`8°N–45°N`, e.g., Hanoi/Saigon `10°N–21°N` and Luoyang/Beijing `35°N–40°N`): Summer Solstice sunset at `35°N–40°N` reaches **`19:15–19:35` (inside `11:戌` `19:00–20:59`!)**, and Winter Solstice sunrise at `45°N` / western timezone longitudes exceeds **`07:00` (inside `5:辰` `07:00–08:59`!)** (`SOURCE_EVIDENCE.md:83`), while `{6:巳, 7:午, 8:未}` are above horizon and `{12:亥, 1:子, 2:丑}` are below horizon all year.
       - Globally without birthplace (`chartInput.js` takes no `lat`/`lon`, `M3_DECISION_CONTRACT_D1_D6.md:43`): subpolar latitudes (`>58°N`) and far-west timezone civil clocks (e.g. Urumqi on UTC+8 civil clock where winter sunrise is `10:02` inside `6:巳`) are not analytically fixed without a geographic-domain declaration.

| `hourBranch` | Clock (`hourBranch.js`) | `DN-A` (`卯–申`) | `DN-B` (`寅–未`) | `DN-C` (`辰–酉`) | `DN-D` (`[06,18)`) | `DN-S` (`Dần–Tỵ/Thìn–Tỵ`+`Ngọ`) | `DN-E` (`8°–45°N` Solar / Global No-Birthplace) | Individual Hour Classification |
| :-: | :---: | :-: | :-: | :-: | :-: | :-: | :---: | :--- |
| **`1:子`** *(Anchor)* | `23, 0` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` *(Anchor)* | **ANCHOR `NIGHT` (`DN-AGREE/1`)** |
| **`2:丑`** | `1, 2` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` (`8°–55°N`) / *unproven global* | **Temperate Core-Night Consensus** *(blocked only by `OD-D1D6-P2-01` `Q3` & no-birthplace `DN-E`)* |
| **`3:寅`** | `3, 4` | `NIGHT` | **`DAY`** | `NIGHT` | `NIGHT` | **`DAY` (`Dần–Tỵ`) / `NIGHT` (`Thìn–Tỵ`)** | `NIGHT` / Dawn | **DISPUTED DAWN BOUNDARY -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`4:卯`** | `5, 6` | **`DAY`** | **`DAY`** | `NIGHT` | **`SPLIT` (`5` N / `6` D)** | **`DAY` (`Dần–Tỵ`) / `NIGHT` (`Thìn–Tỵ`)** | **Sunrise Crossing** | **DISPUTED DAWN & INTRA-BRANCH SPLIT -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`5:辰`** | `7, 8` | `DAY` | `DAY` | `DAY` | `DAY` | `DAY` | **`>45°N` / West-TZ Sunrise Boundary** (`SOURCE_EVIDENCE.md:83`) | **BOUNDARY-SENSITIVE (`DN-E`) -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`6:巳`** | `9, 10` | `DAY` | `DAY` | `DAY` | `DAY` | `DAY` | `DAY` (`8°–55°N`) / *unproven global* | **Temperate Core-Day Consensus** *(blocked only by `OD-D1D6-P2-01` `Q3` & no-birthplace `DN-E`)* |
| **`7:午`** *(Anchor)* | `11, 12` | `DAY` | `DAY` | `DAY` | `DAY` | `DAY` | `DAY` *(Anchor)* | **ANCHOR `DAY` (`DN-AGREE/1`)** |
| **`8:未`** | `13, 14` | `DAY` | `DAY` | `DAY` | `DAY` | **`DISPUTED` (Post-Noon `過午`/`日昃` vs Diurnal)** | `DAY` (`8°–55°N`) | **SCHOOL-CONTESTED (`Mão–Thân` vs `Dần–Tỵ/Thìn–Tỵ`+`Ngọ`) -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`9:申`** | `15, 16` | **`DAY`** | `NIGHT` | **`DAY`** | **`DAY`** | `NIGHT` / Declining | `DAY` / Late Afternoon | **DISPUTED AFTERNOON/YIN BOUNDARY -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`10:酉`** | `17, 18` | `NIGHT` | `NIGHT` | **`DAY`** | **`SPLIT` (`17` D / `18` N)** | `NIGHT` | **Sunset Crossing** | **DISPUTED DUSK & INTRA-BRANCH SPLIT -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`11:戌`** | `19, 20` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | **`35°–40°N` Summer Sunset (`19:15–19:35`) Inside `戌`!** | **ASTRONOMICAL DUSK BOUNDARY -> FAIL-CLOSED (`DN_BOUNDARY_OPEN`)** |
| **`12:亥`** | `21, 22` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` | `NIGHT` (`8°–55°N`) / *unproven global* | **Temperate Core-Night Consensus** *(blocked only by `OD-D1D6-P2-01` `Q3` & no-birthplace `DN-E`)* |

3. **Explicit Prior Owner Prohibition (`OD-D1D6-P2-01.decision.md` `Q3`, 2026-11-15, SHA-256 `0e989d98...`):**
   - Verbatim Owner ruling pinned in `P2-BR.adoption.v2.json` (`AUTHORITY_V2.scope-001.json`):
     > *"Q3 — Chấp thuận có giới hạn. Mở rộng `DN-COMBINED` sang các câu P2 Thái Dương tại Nô Bộc và Tài Bạch, nhưng chỉ quyết định ở những giờ sinh Tý hoặc Ngọ theo điều kiện hiện có. **Mười giờ chi còn lại giữ `DN_BOUNDARY_OPEN` / `UNRESOLVED`. Không nội suy hay tự đặt ranh giới ngày đêm mới.**"*

### 6.3 Competing Options & Semantics

| Option | Day / Night Allowlists | Classical, Astronomical & Governance Assessment | Verdict |
| :--- | :--- | :--- | :---: |
| **`APPROVE` (Full 12-Hour Convention, e.g., `DN-A` `卯–申` DAY / `酉–寅` NIGHT)** | `DAY = {4..9}`, `NIGHT = {10,11,12,1,2,3}`; `0` open hours. | **FAILS.** Arbitrarily picks one unstated school convention (`DN-A`) over `DN-B` (`寅,申`), `DN-C` (`卯,酉`), `DN-D` (`卯,酉` intra-branch split), `DN-S` (`寅,卯,未,申`), and `DN-E` (`辰,戌` solstice boundaries), and violates `OD-D1D6-P2-01` `Q3`. | **REJECT** |
| **`NARROW-6` (Diurnal Core-6 `{巳,午,未}` DAY / `{亥,子,丑}` NIGHT)** | `DAY = {6,7,8}`, `NIGHT = {12,1,2}`; `{3,4,5,9,10,11}` stay `DN_BOUNDARY_OPEN`. | **CONTESTED AT `8:未` + REQUIRES OWNER OVERRIDE OF `Q3`.** While `DN-A..DN-E` (`8°–55°N`) agree on `{巳,午,未}`, `8:未` (`13:00–14:59`) fails strict non-contradiction against ascending-Yang `Dần–Tỵ`/`Thìn–Tỵ`+`Ngọ` readings (`過午一陰生`), and still overrides `OD-D1D6-P2-01` `Q3`. | **REJECT** *(in favor of `DEFER` or stricter `Core-5`)* |
| **`DEFER` (Primary Recommendation under AI Delegation — Preserve `DN-AGREE/1` `{午}` DAY / `{子}` NIGHT)** | `DAY = {7:午}`, `NIGHT = {1:子}`; all 10 intermediate hours `{2,3,4,5,6,8,9,10,11,12}` stay `DN_BOUNDARY_OPEN`. | **PASSES 100% UNDER `C-STRICT` & `OD-D1D6-P2-01` `Q3`.** Respects the Owner's explicit direct prohibition *"Không nội suy hay tự đặt ranh giới ngày đêm mới"*, requires zero unstated birthplace/latitude assumption (`M3_DECISION_CONTRACT_D1_D6.md:43`), and fabricates zero `J2` boundary. | **PRIMARY RECOMMENDATION (`DEFER`)** |
| **`NARROW-5` (Owner-Optional Maximum Non-Contradictory Temperate Subset — `MDC-DN-CORE/1#DN-AGREE-CORE5`)** | `DAY = {6:巳, 7:午}`, `NIGHT = {12:亥, 1:子, 2:丑}`; **7 disputed hours `{3:寅, 4:卯, 5:辰, 8:未, 9:申, 10:酉, 11:戌}` stay `DN_BOUNDARY_OPEN`**; preserves `DN_NIGHT_J2_604_GUARD` at `tu_tuc`. | **VALID ONLY IF EXPLICITLY CHOSEN BY OWNER IN SCOPE-008 PR A.** `{6:巳}` (`DAY`) and `{12:亥, 2:丑}` (`NIGHT`) are 100% unanimous across `DN-A`, `DN-B`, `DN-C`, `DN-D`, `DN-S` (`Dần–Tỵ`/`Thìn–Tỵ`+`Ngọ` AND `Mão–Thân`), and `DN-E` across the `b3-vietnamese-utc7/v1` temperate domain (`8°–55°N`). Cannot be self-activated by AI delegation without explicit Owner statement superseding `OD-D1D6-P2-01` `Q3`. | **DOCUMENTED OWNER-OPTIONAL `NARROW` SPEC** |

### 6.4 Required Counterexamples (`DN_BOUNDARY_OPEN`)

1. **Counterexample CE-DN-01 — Anchor Preservation (`1:子` = `NIGHT`, `7:午` = `DAY`):**
   - **Chart A (`7:午` `12:00` Anchor, `Thái Dương` at `5:辰` `旺地` in `Huynh Đệ`, `P2:thai_duong:huynh_de:1` `['M','V']`):** `dnAgree({ hourBranch: 7 })` -> `DAY`, `B = ['廟','旺']`, `g(辰) = '旺' ∈ B` -> **`MATCH` (`APPLIES`)**.
   - **Chart B (`1:子` `00:00` Anchor, `Thái Dương` at `1:子` `陷地` in `Nô Bộc`, `P2:thai_duong:no_boc:2` `['H']`):** `dnAgree({ hourBranch: 1 })` -> `NIGHT`, `B = ['陷']`, `g(子) = '陷' ∈ B` -> **`MATCH` (`APPLIES`)**; and at `tu_tuc` (`P2:thai_duong:tu_tuc:1` exclusion `['H']`), `1:子` triggers **`UNRESOLVED` (`DN_NIGHT_J2_604_GUARD`)** (`d1Brightness.js:194-200`), preserving `J2:604`'s sex-dependent night clause.
2. **Counterexample CE-DN-02 — Dawn & Dusk Disputed Boundary Hours (`3:寅`, `4:卯`, `5:辰`, `9:申`, `10:酉`, `11:戌`) Must Stay Fail-Closed `DN_BOUNDARY_OPEN`:**
   - **`4:卯` (`hour = 5` vs `hour = 6`):** Both `05:15` (pre-sunrise under `DN-D`/`DN-C`) and `06:45` (post-sunrise under `DN-A`/`DN-B`/`DN-D`) map to `hourBranch = 4` (`卯`). Even with `Thái Dương` at `4:Mão` (`入廟`) or `7:Ngọ` (`旺地`), `dnAgree({ hourBranch: 4 })` **must** return `{ phase: null, reason: 'DN_BOUNDARY_OPEN' }` -> **`UNRESOLVED`**.
   - **`10:酉` (`hour = 17` vs `hour = 18`) & `11:戌` (`hour = 19`, `19:20` North China summer solstice daylight vs `DN-A..D` night):** Both `hourBranch = 10` and `hourBranch = 11` **must** return `{ phase: null, reason: 'DN_BOUNDARY_OPEN' }` -> **`UNRESOLVED`**.
   - **`3:寅` (`03–05h`, `DN-B` Yang-day vs `DN-A/C/D/E` night) & `9:申` (`15–17h`, `DN-A/C/D` day vs `DN-B` Yin-night):** Both `hourBranch = 3` and `hourBranch = 9` **must** return **`DN_BOUNDARY_OPEN` (`UNRESOLVED`)**.
3. **Counterexample CE-DN-03 — Afternoon `8:未` (`13:00–14:59`) Contested Between `Mão–Thân` Diurnal and `Dần–Tỵ`/`Thìn–Tỵ`+`Ngọ` Ascending-Yang Definitions:**
   - At `hour = 14` (`hourBranch = 8:未`), `DN-A` (`卯–申`) classifies `未` as `DAY`, whereas an ascending-through-zenith Thái Dương rule (`寅–午` / `辰–午`, where `過午` `未` is declining sun) excludes `未` from `日生廟旺`. Under both `DEFER` and `NARROW-5` (`MDC-DN-CORE/1`), `hourBranch = 8` stays fail-closed **`DN_BOUNDARY_OPEN` (`UNRESOLVED`)**.
4. **Counterexample CE-DN-04 — Cross-Polarity Seat × Hour Disagreement (`DN_GRADE_DISAGREE`) Even at Core Hours:**
   - Even if `6:巳` (`DAY`) or `12:亥` (`NIGHT`) were enabled under Owner-optional `MDC-DN-CORE/1`: a `6:巳` (`DAY`, `B = ['廟','旺']`) birth where `Thái Dương` occupies `1:子` (`陷地` ∉ `B`) or `8:未` (`得地` ∉ `B`) **still evaluates to `UNRESOLVED` (`DN_GRADE_DISAGREE`)** (`d1Brightness.js:201`), never forcing day-birth `廟旺` onto a `陷`/`得`/`平` seat!

### 6.5 Exact Recommendation & Contract Spec (`DN_BOUNDARY_OPEN`)

- **Primary Verdict (Under AI Delegation `OD-DEL-CARBON-PHASE10-01`):** **`DEFER` (Uphold `DN-AGREE/1` `{1:子}`=`NIGHT`, `{7:午}`=`DAY` and Owner Ruling `OD-D1D6-P2-01` `Q3`; `0` new contract self-adopted by AI)**.
  - *Rationale:* Respects explicit direct Owner prohibition `OD-D1D6-P2-01` `Q3` (*"Mười giờ chi còn lại giữ DN_BOUNDARY_OPEN / UNRESOLVED. Không nội suy hay tự đặt ranh giới ngày đêm mới"*), `J2`'s complete absence of a printed hour-branch cutoff, and `M3_DECISION_CONTRACT_D1_D6.md:43` (`DN-E` birthplace invariance).
- **Owner-Optional Bounded `NARROW` Spec (Prepared ONLY if the Owner Explicitly Chooses in Scope-008 PR A to Supersede `OD-D1D6-P2-01` `Q3` for the 3 Unanimous Temperate Core Hours `{2:丑, 6:巳, 12:亥}`):**
  - **Contract ID:** `MDC-DN-CORE/1`
  - **Adoption Name:** `DN-CORE` -> `docs/planning/adoption/v2/DN-CORE.adoption.v2.json` *(requires explicit `b3.owner-adoption/1` or explicit Owner Scope-008 instruction naming `{丑,巳,亥}` override of `OD-D1D6-P2-01` `Q3`)*
  - **Decision Spec ID:** `DN-CORE-DFR/1` (`docs/planning/adoption/contracts-2026-12-29/dn-core-decisions.v1.json`)
  - **Decision Key:** `MDC-DN-CORE/1#DN-AGREE-CORE5` (`DK.DN_AGREE_CORE5`)
  - **Statement `S1`:** Under `b3-vietnamese-utc7/v1` temperate Sino-Vietnamese calendar convention (disclosed as `PROJECT_CONVENTION`, never `SOURCE_FACT`), `dnAgree` classifies `DAY = {6:巳, 7:午}` and `NIGHT = {12:亥, 1:子, 2:丑}` across the already-authorized `DN-COMBINED` palaces (`menh`, `no_boc`, `tai_bach`, `huynh_de`, `tu_tuc` [preserving `DN_NIGHT_J2_604_GUARD` for `{12,1,2}`], `tat_ach`); **`leftUnresolved`:** `{3:寅, 4:卯, 5:辰, 8:未, 9:申, 10:酉, 11:戌}` (`DN_BOUNDARY_OPEN`), `HOUR_UNKNOWN`, `DN_GRADE_DISAGREE` (`M3:menh:thai_duong:02a` `['M']`), `DN_NIGHT_J2_604_GUARD`, and non-authorized palaces (`phu_the`, `thien_di`, `quan_loc`, `dien_trach`, `phuc_duc`, `phu_mau`).

---

## Decision Group 7: `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` — Supporting-Star Brightness Extension (`van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`)

### 7.1 Exact Code & Authority Footprint on `ef5ae03d`

1. **Existing `scope-004` Lock (`AUTHORITY_V2` Add-Only Invariant):**
   - `docs/planning/adoption/v2/SUPBR-EXT.ai-delegated.v2.json` (`reviewedCommit: e131df59...`, `OWNER-DELEGATION-2026-12-06`) **already adopted** `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` (`statementsSelected: ["S1"]` — **Option A: Strict Source-Bound Fail-Closed `UNRESOLVED`**) in `docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json` (`sha256: ab644e26c7cc14c93d1bd43f48bb4fd33cd55f2ef78e06c8e74f9739c2b8aa75`), registered at `contracts.js:343-351, 535`.
   - Under `authorityV2.js:107` (`prior.has(s.contractId)`), `AUTHORITY_V2.scope-008.json` **cannot re-declare `MDC-SUPBR-EXT/1`**. A change would require a brand-new contract version (`MDC-SUPBR-EXT/2` with a distinct `adoptionName` and a distinct `#decisionId`), which is permissible **if and only if** verified, non-contradictory primary-source tables exist.
2. **Runtime Hook & Disjoint Star Routing:**
   - `backend/src/knowledge/semantics/domainContracts/supBr.js:15, 79-135`: `SUPBR_CONTRACT_STARS = Object.freeze(['van_khuc', 'kinh_duong', 'da_la'])` — the **only 3 supporting stars** whose complete 12-branch tables are explicitly printed in `J2` (`J2:400–403` `文曲`, `J2:453–455` `擎羊`, `J2:465` `陀羅`) and contain `陷` referents matching `J2` clauses (`MDC-SUPBR/1#SUP-BR` in `scope-002`).
   - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:354-360` (`createDisjointBrightnessHook`):
     - Routes `14` major stars -> `d1Hook`;
     - Routes `SUPBR_CONTRACT_STARS` (`van_khuc`, `kinh_duong`, `da_la`) -> `supBrHook`;
     - Routes **every other star** (including `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`, `ta_phu`, `loc_ton`) -> `undefined`, causing `applicability.js:235` to return `UNRESOLVED` with reason **`BRIGHTNESS_UNAPPROVED`**.
3. **Exact Dual-Population Unit & Leaf Counts on `ef5ae03d`:**
   - **Population A — Live `RELEASED` Major-Star P2 Units Carrying Non-`SUPBR` Supporting-Star Exclusion Brightness Leaves:**
     - Across all `272` effective Major P2 units, `49` (`48` `RELEASED` + `1` unregistered `P2:thai_duong:phuc_duc:2`) contain supporting-star brightness leaves in `CO-1` exclusion arms (`14` use *only* `van_khuc`/`kinh_duong`/`da_la`).
     - Exactly **`35` effective Major P2 units (`34` `RELEASED` + `1` unregistered `P2:thai_duong:phuc_duc:2`)** carry `55` star×unit `grades: ["H"]` exclusion leaves on the **4 non-`SUPBR` stars** (`0` other non-`SUPBR` stars appear in any Major P2 brightness leaf!):
       1. **`van_xuong` (`30` effective / `29` `RELEASED` units, all `grades: ["H"]`):** `P2:thai_duong:quan_loc:1`, `P2:tu_vi:tai_bach:2`, `P2:thien_co:tai_bach:1`, `P2:thien_dong:tai_bach:1`, `P2:cu_mon:tai_bach:1`, `P2:thien_co:tai_bach:2`, `P2:cu_mon:tai_bach:2`, `P2:thien_dong:tai_bach:2`, `P2:cu_mon:tai_bach:3`, `P2:thien_phu:tai_bach:2`, `P2:tu_vi:no_boc:1`, `P2:thien_phu:no_boc:1`, `P2:thien_phu:no_boc:2`, `P2:thien_tuong:no_boc:1`, `P2:thien_co:phuc_duc:1`, `P2:thien_dong:phuc_duc:1`, `P2:thien_dong:phuc_duc:2`, `P2:thai_am:phuc_duc:1`, `P2:tu_vi:phuc_duc:1`, `P2:cu_mon:phuc_duc:1`, `P2:thien_tuong:phuc_duc:1`, `P2:pha_quan:phuc_duc:1`, `P2:vu_khuc:no_boc:3`, `P2:tham_lang:phuc_duc:4`, `P2:liem_trinh:phuc_duc:3`, `P2:thai_duong:tai_bach:1`, `P2:thai_duong:no_boc:1`, `P2:thai_duong:no_boc:2`, `P2:thien_luong:tai_bach:1` *(+ unregistered `P2:thai_duong:phuc_duc:2`)*.
       2. **`linh_tinh` (`12` `RELEASED` units, all `grades: ["H"]`):** `P2:tu_vi:thien_di:1`, `P2:tu_vi:thien_di:2`, `P2:thai_duong:thien_di:1`, `P2:thien_dong:thien_di:1`, `P2:liem_trinh:dien_trach:1`, `P2:liem_trinh:dien_trach:2`, `P2:thien_tuong:dien_trach:1`, `P2:thien_co:thien_di:1`, `P2:cu_mon:thien_di:1`, `P2:thien_tuong:thien_di:1`, `P2:thien_luong:dien_trach:1`, `P2:that_sat:dien_trach:1`.
       3. **`hoa_tinh` (`8` `RELEASED` units, all `grades: ["H"]`):** `P2:tu_vi:quan_loc:1`, `P2:that_sat:quan_loc:1`, `P2:thai_am:quan_loc:1`, `P2:liem_trinh:dien_trach:1`, `P2:liem_trinh:dien_trach:2`, `P2:thien_tuong:dien_trach:1`, `P2:thien_luong:dien_trach:1`, `P2:that_sat:dien_trach:1`.
       4. **`huu_bat` (`5` `RELEASED` units, all `grades: ["H"]`):** `P2:vu_khuc:tu_tuc:1`, `P2:liem_trinh:tu_tuc:1`, `P2:thien_phu:tu_tuc:1`, `P2:cu_mon:tu_tuc:2`, `P2:thien_luong:tu_tuc:1`.
     - *(Note: Because all 55 leaves sit inside `and(star_present/same_palace, brightness(star, ['H']))` exclusion arms, when the supporting star is **absent** from that palace [11/12 of charts], Kleene `FALSE ∧ UNKNOWN = FALSE` already short-circuits cleanly; `BRIGHTNESS_UNAPPROVED` fires only on the ~1/12 of charts where that supporting star actually co-occupies the palace, accounting for **`656` `not_evaluable` placements [`1.19%`]** in Phase 9A!)*
   - **Population B — Supporting-Star Own Contextual Cells (`docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json`):**
     - `26` cells (`van_xuong: 7`, `ta_phu: 3`, `huu_bat: 2`, `hoa_tinh: 6`, `linh_tinh: 7`, `loc_ton: 1`, plus `kinh_duong:menh` `閑宮`). On `ef5ae03d`, **all `26/26` cells are already `RELEASED` and live-served** via brightness-free sibling clauses (`EXP23`/`EXP4`) or governed `MDC-LEVELC/1`–`/2` derived units while keeping brightness clauses fail-closed.

### 7.2 Primary Classical Source Verification — Individual Star-by-Star Audit (`J2`, `WQC`, `W1C`, `W1V`, `WS3`, `T1`)

Direct line-by-line inspection of `derived-juan2.txt` (`J2`), `ws2-1963110.txt` (`WQC`), `w1_juan3_K.txt` (`W1C`), `w1_tongyuan_D/E.txt` (`W1V`), and `derived-juan3.txt` (`WS3`) proves that **not one of the 4 stars possesses a valid, non-contradictory primary brightness table bindable to `J2` clauses**:

1. **`van_xuong` (`文昌`, `J2:387–398`):**
   - **`J2` Own Printed 12-Branch Table (`J2:389–392`):**
     - `J2:389`: `寅午戌宮得地...` (`3:寅, 7:午, 11:戌 = 得地`)
     - `J2:390`: `申子辰宮得地...` (`9:申, 1:子, 5:辰 = 得地`)
     - `J2:391`: `巳酉丑宮入廟...` (`6:巳, 10:酉, 2:丑 = 入廟`)
     - `J2:392`: `亥卯未宮利益...` (`12:亥, 4:卯, 8:未 = 利益`)
   - **Fatal Internal & Cross-Witness Defects:**
     1. **`NO_REFERENT` for `陷` and `旺` in `J2`:** `J2:389–392` covers all 12 branches with **`0` `陷` (`陷地`) seats and `0` `旺` (`旺宮`) seats**! Yet `J2` prose repeatedly tests `文昌陷` / `陷地` (`J2:388, 398, 592, 653, 732, 753, 806`) and `旺宮` (`J2:394`), and **all `30` Major P2 exclusion leaves** test `grades: ["H"]` (`陷地`)! Binding `J2`'s own table evaluates `["H"]` to **`UNRESOLVED` (`NO_REFERENT`)** under R13 (`BR-BIND/1`) across all 12 branches!
     2. **Hard Polarity Inversion at `寅午戌` (`3, 7, 11`):** External tables `WQC` (`ws2-1963110.txt:117-129`), `W1C` (`w1_juan3_K.txt:199`), `W1V` (`w1_tongyuan_D.txt:150`: `廟巳酉丑 得地申子辰 利益亥卯未 失陷寅午戌`), and `WS3` (`derived-juan3.txt:463`: `陷寅午戌`) ALL grade **`寅午戌` as `落陷`/`失陷`/`陷` (adverse `-`)**, directly contradicting `J2:389` **`寅午戌宮得地` (favourable `+`)**! Meanwhile `W1C` grades `4:卯` as `旺` against `J2`/`WQC`/`W1V` `利益`, and `Tân Biên` (`T1`/`starStatus.json`) flips **`6` branches (`2:丑, 3:寅, 6:巳, 7:午, 8:未, 11:戌`)** (`丑,巳 = H` vs `J2` `入廟`; `午,戌 = Đ` vs `WQC` `落陷`)!
     3. Without human plate inspection (`GATE-PLATE-NAJ-03`) of `J2:389`, overriding `J2:389` `得地` with `WQC`/`W1` `落陷` violates `BR-BIND/1` (`C-STRICT`).
2. **`hoa_tinh` (`火星`, `J2:479–483`):**
   - **`J2` Text (`J2:479–480`):** Prints **zero 12-branch palace seat table**! `J2:480` writes `寅午戌人宜，申子辰人陷，巳酉丑人得地，亥卯未人利益` — explicitly grading **birth-year triads (`…人`)**, **NOT palace branches (`…宮`)**!
   - **Cross-Witness Fragmentation & `C-STRICT` Block:**
     - Qing `WQC` (`ws2-1963110.txt:117-129`) prints a 12-branch seat row (`寅午戌=庙, 丑巳酉=得地, 卯未亥=利益, 子辰申=落陷`);
     - Ming `W1V` (`w1_tongyuan_E.txt:146`) & `WS3` (`derived-juan3.txt:518`) print **only 9 branches** (`廟寅午戌 地巳酉丑 陷申子辰`), **omitting `卯, 未, 亥` completely**;
     - Ming `W1C` (`w1_juan3_K.txt:197`) prints **only 3 branches** (`寅午戌=廟`), omitting the other 9 branches!
     - Binding external `WQC` (`落陷` vocabulary) onto `J2` palace clauses (`陷地` / `入廟`, e.g., `J2:762, 792`) crosses editions and grade scales (`落陷` ≠ `陷` under `M3_DECISION_CONTRACT_D1_D6.md` §4) and conflates `J2:480`'s `人` (birth-year) formula with `宮` (palace-seat) brightness.
3. **`linh_tinh` (`鈴星`, `J2:484–490`):**
   - **`J2` Text (`J2:484–490`):** Prints **zero 12-branch palace seat table** (`J2:485` `宜寅午戌人權貴` is birth-year only).
   - **Severe Ming vs Qing 6-Branch Clash & 5-Branch Polarity Inversion:**
     - **Ming `W1V` (`w1_tongyuan_E.txt:155`)** prints: `廟寅卯午戌` (`3,4,7,11 = 廟`), `地辰巳未申` (`5,6,8,9 = 得地`), `陷子丑酉亥` (`1,2,10,12 = 陷`) (corroborated at `4:卯 = 廟` by Ming `W1C` `w1_juan3_K.txt:198`).
     - **Qing `WQC` (`ws2-1963110.txt:117-129`) & `WS3` (`derived-juan3.txt:519`)** print: `廟寅午戌` (`3,7,11`), `得地丑巳酉` (`2,6,10`), `利益卯未亥` (`4,8,12`), `落陷子辰申` (`1,5,9`) (mirrored in `T1` as `Đ` vs `H`).
     - **Result:** Ming and Qing primary tables **contradict each other on 6 of 12 branches (`2:丑, 4:卯, 5:辰, 9:申, 10:酉, 12:亥`), including 5 hard favourable-vs-`陷` polarity reversals**:
       - `2:丑` & `10:酉`: Ming `W1V` = **`陷` (`-`)** vs Qing `WQC`/`WS3` = **`得地` (`+`)**!
       - `5:辰` & `9:申`: Ming `W1V` = **`得地` (`+`)** vs Qing `WQC`/`WS3` = **`落陷`/`陷` (`-`)**!
       - `12:亥`: Ming `W1V` = **`陷` (`-`)** vs Qing `WQC`/`WS3` = **`利益` (`+`)**!
     - Choosing either table silently flips `APPLIES` <-> `EXCLUDED` on 12 released Major P2 units across 5 branches!
4. **`huu_bat` (`右弼`, `J2:428–437`):**
   - **Total Absence of Any 12-Branch Table Across All Witnesses:**
     - `J2:428–437`: **zero** branch brightness table (yet `J2:618` `子女` writes `右弼單居二姓延生，加吉星同來扶持，陷地加殺則刑尅`, which is the source of all `5` `tu_tuc` Major P2 `huu_bat` `["H"]` exclusion leaves!).
     - `WQC` (`ws2-1963110.txt`), `W1C` (`w1_juan3_K.txt:202`), `W1V` (`w1_tongyuan_E.txt:164–180`), `WS3` (`derived-juan3.txt:497–506`), and `T1` (`starStatus.json`): **zero** 12-branch table for `右弼` anywhere in the repository!
     - **Refutation of the `卯酉` Misreading (`W1V f60R c1` / `WS3:506`):** `w1_tongyuan_E.txt:178` / `derived-juan3.txt:506` reads `右弼天相福來臨... 若居卯酉二陷宮，奸詐虛花無實跡`. That verse describes the **`右弼 + 天相` co-star pair**, and `卯, 酉` are **`天相` (Thiên Tướng)'s** documented `陷` seats (`J2:320` `卯酉宮陷地`, `WQC`/`W1C` `天相 卯酉=落陷/陷`), **NOT** a standalone `右弼` brightness table!

### 7.3 Competing Options & Semantics

| Option | Exact Mechanism | Classical & Governance Assessment | Verdict |
| :--- | :--- | :--- | :---: |
| **`APPROVE` (`MDC-SUPBR-EXT/2` Adopting `WQC` or `T1` or `W1V` Tables for All 4 Stars)** | Mint `MDC-SUPBR-EXT/2` binding `WQC`/`T1`/`W1V` onto `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`. | **FAILS CATASTROPHICALLY.** Would require **fabricating** a table out of thin air for `huu_bat` (0 witnesses), arbitrarily picking a winner across 5 polarity-inverted branches (`丑,辰,申,酉,亥`) between Ming `W1V` and Qing `WQC` on `linh_tinh`, overriding `J2:389` `寅午戌宮得地` on `van_xuong`, and violating `BR-BIND/1` (`C-STRICT`) cross-edition binding on `hoa_tinh`. | **REJECT** |
| **`NARROW` (Partial `MDC-SUPBR-EXT/2` — e.g., `van_xuong` `J2:389–392` Only, or Ming∩Qing Intersection on `hoa_tinh`/`linh_tinh`)** | Bind `J2:389–392` for `van_xuong` (`0` `陷` seats), or bind only consensus branches `{寅,午,戌}=廟`, `{巳}=得地`, `{子}=陷` for `hoa_tinh`/`linh_tinh`. | **FAILS.** (1) Binding `J2:389–392` for `van_xuong` resolves **`0`** of the `30` Major P2 leaves (every single leaf queries `["H"]`, returning `NO_REFERENT` -> `UNRESOLVED`, while affirmatively trusting `J2:389` `寅午戌=得地` against unanimous external `落陷` without `GATE-PLATE-NAJ-03`!). (2) Partial cross-edition `WQC ∩ W1V` consensus still violates `C-STRICT` (`OD-D1D6-P2-01` `Q1`/`Q2`: *"Không mượn bảng Tân Biên, WQC hoặc bản Minh để tự động thay thế"*), conflates `J2:480`'s `人` (birth-year) rule with `宮` (palace), and leaves 6–9 branches `UNRESOLVED`. | **REJECT** |
| **`DEFER` / Uphold `scope-004` Option A (Recommended — Retain `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` `S1` Fail-Closed)** | Propose **`0`** `MDC-SUPBR-EXT/2` contract; uphold `SUPBR-EXT.ai-delegated.v2.json` (`S1`) in `AUTHORITY_V2.scope-004.json`; keep `createDisjointBrightnessHook` fail-closed (`BRIGHTNESS_UNAPPROVED`) for all non-`SUPBR_CONTRACT_STARS`. | **PASSES 100%.** Preserves `AUTHORITY_V2` add-only integrity, `BR-BIND/1` (`C-STRICT`), `OD-D1D6-P2-01` `Q1/Q2`, and `26/26` already-served supporting cells, while preventing fabricated or polarity-inverted exclusions on `34` released Major P2 units (`1.19%` unknown volume). | **RECOMMENDED (`DEFER` / UPHOLD OPTION A)** |

### 7.4 Required Counterexamples (`OD-SUPBR-EXT-01`)

1. **Counterexample CE-SUP-01 — Unsupported Supporting Star (`huu_bat`) Cannot Inherit Host Major Star's or Co-Star's Brightness Table:**
   - **Unit & Chart:** `P2:thien_phu:tu_tuc:1` (`J2:610`, `Thiên Phủ` in `Tử Tức` at `4:Mão` or `10:Dậu`, co-occupied by `Hữu Bật`, hitting `CO-1` exclusion arm `and(same_palace('tu_tuc', ['thien_phu', 'huu_bat']), brightness('huu_bat', ['H']))` from `J2:618`).
   - **Required Behavior:** Even though host `Thiên Phủ` has a documented `W2` grade at `10:Dậu` (`旺地`) and `Thiên Tướng` is `陷` at `Mão`/`Dậu` (`WS3:506`), `createDisjointBrightnessHook` (`domainContractBatch.js:354-360`) routes by **`node.star` (`'huu_bat'`)**, **never** by the unit's host major star (`'thien_phu'`) or verse co-star (`'thien_tuong'`), returning `undefined` -> **`UNRESOLVED` (`BRIGHTNESS_UNAPPROVED`)**. When `Hữu Bật` is **absent** from `Tử Tức`, `same_palace` returns `NO_MATCH`, short-circuiting the `and(...)` exclusion arm to `NO_MATCH` so `P2:thien_phu:tu_tuc:1` evaluates cleanly without needing any `huu_bat` table.
2. **Counterexample CE-SUP-02 — `van_xuong` Polarity Inversion at `寅/午/戌` & Missing `陷` Referent (`J2:389` vs `WQC`/`W1`):**
   - **Unit & Chart:** `P2:tu_vi:tai_bach:2` (`Tử Vi` in `Tài Bạch` at `7:Ngọ`, co-occupied by `Văn Xương` at `7:Ngọ`, hitting exclusion arm `and(star_present('van_xuong'), brightness('van_xuong', ['H']))` from `J2:653`).
   - **Required Behavior:** `J2:389` grades `Văn Xương` at `7:Ngọ` as **`得地` (`+`)** (and has `0` `陷` seats anywhere in `J2:389–392`), whereas `WQC`/`W1C`/`W1V`/`WS3` grade `7:Ngọ` as **`落陷`/`陷` (`-`)** and `T1` grades `7:Ngọ` as **`Đ` (`+`)**. Importing `WQC`/`W1` would mark `Văn Xương` `陷` (`EXCLUDED`) in direct contradiction to `J2:389` `得地`; importing `T1` at `6:Tỵ` (`T1 = H`) would mark `Văn Xương` `陷` in direct contradiction to `J2:391`/`WQC`/`W1` **`入廟`**! Keeping `van_xuong` `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED`) prevents silent cross-school polarity corruption.
3. **Counterexample CE-SUP-03 — `linh_tinh` Ming (`W1V`) vs Qing (`WQC`/`WS3`) 5-Branch Polarity Inversion (`丑, 辰, 申, 酉, 亥`):**
   - **Unit & Chart:** `P2:tu_vi:thien_di:1` or `P2:that_sat:dien_trach:1` with `Linh Tinh` co-present at `5:辰` or `10:酉` (`brightness('linh_tinh', ['H'])`).
   - **Required Behavior:** At `5:辰`, Qing `WQC`/`WS3` evaluates `linh_tinh` as `落陷` (`MATCH` -> excludes major reading) while Ming `W1V` evaluates `5:辰` as `得地` (`NO_MATCH` -> major reading applies); at `10:酉`, the two traditions **invert in the opposite direction** (`W1V = 陷` vs `WQC = 得地`)! Because `J2:484–490` prints no branch table to adjudicate between Ming and Qing, `linh_tinh` **must** remain fail-closed `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED`).
4. **Counterexample CE-SUP-04 — `hoa_tinh` Birth-Year Triad (`寅午戌人`) vs Palace Seat (`寅午戌宮`) Non-Conflation:**
   - **Chart Setup:** Native born in a `申` year (`申子辰人`, for whom `J2:480` writes `申子辰人陷`) whose `Quan Lộc` at `3:寅` holds `Tử Vi` + `Hỏa Tinh` (`P2:tu_vi:quan_loc:1`, exclusion arm `brightness('hoa_tinh', ['H'])` from `J2:762` `火星... 陷地成敗不一`).
   - **Required Behavior:** `J2:480` (`申子辰人陷`) is a **birth-year (`人`)** statement, whereas `WQC` grades **palace branch `3:寅`** as `廟`. Neither `J2:480` nor `WQC` may be silently substituted for a missing `J2` palace-branch table; `brightness('hoa_tinh', ['H'])` stays fail-closed `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED`).

### 7.5 Exact Recommendation & Contract Spec (`OD-SUPBR-EXT-01`)

- **Verdict:** **`DEFER` / Explicitly UPHOLD `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` (`S1`, Option A Fail-Closed) from `AUTHORITY_V2.scope-004.json`; REJECT `MDC-SUPBR-EXT/2`**.
- **New Contract in `AUTHORITY_V2.scope-008.json`:** **None (`0` new contract / `0` re-declaration of `MDC-SUPBR-EXT/1`)**.
- **Retained Active Authority & Disjoint Set:**
  - `MDC-SUPBR/1#SUP-BR` (`scope-002`): permits brightness evaluation **exclusively** for `SUPBR_CONTRACT_STARS = ['van_khuc', 'kinh_duong', 'da_la']` (`supBr.js:15`);
  - `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` (`scope-004`, `SUPBR-EXT.ai-delegated.v2.json` `S1`): keeps `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`, `ta_phu`, `loc_ton`, and all other non-`J2`-table supporting stars fail-closed `UNRESOLVED` (`BRIGHTNESS_UNAPPROVED`).
- **`leftUnresolved` List (Explicitly Preserved):**
  - `van_xuong` `J2:389` `寅午戌宮得地` vs `WQC`/`W1C`/`W1V`/`WS3` `落陷/失陷/陷` polarity conflict and missing `陷`/`旺` seats in `J2:389–392` (gated on `GATE-PLATE-NAJ-03` woodblock inspection + explicit Owner cross-edition ruling);
  - `hoa_tinh` missing `J2` palace-branch table (`J2:480` `人` vs `宮`) and cross-edition `WQC` registration (`Q-BR-03` / `INF-WQC-01`);
  - `linh_tinh` missing `J2` palace-branch table and Ming `W1V` vs Qing `WQC`/`WS3` 6-branch / 5-polarity-reversal split (`丑,卯,辰,申,酉,亥`);
  - `huu_bat` complete absence of any 12-branch brightness table across all primary and secondary witnesses.

---

## Consolidated Scope-008 Batch-2 Contract Proposal Summary (`P10B-03` -> `P10B-04`)

1. **Include in `AUTHORITY_V2.scope-008.json` (Batch 2 portion):**
   - **ONLY Group 4 (`CO-1` -> `NARROW`):**
     - `contractId`: `"MDC-CO1-NONNET/1"`
     - `adoptionName`: `"CO1-NONNET"` (`docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json`)
     - `decisionRef.decisionId`: `"CO1-NONNET-DFR/1"` (`docs/planning/adoption/contracts-2026-12-29/co1-nonnet-decisions.v1.json`)
     - `decisionKeys`: `["MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET"]`
     - `statementsSelected`: `["S1"]`
     - `delegation.instructionId`: `"OWNER-DELEGATION-2026-12-29"` (`OD-DEL-CARBON-PHASE10-01`)
2. **Exclude / Defer from `AUTHORITY_V2.scope-008.json` (Keep Fail-Closed):**
   - **Group 5 (`Q-BR-01a`):** **`DEFER`** — uphold `OD-D1D6-P2-01` `Q1b` + `OD-D1D6-P2-01a` + `OD-QBR01A-01`; `HWF-05` human plate gate remains open.
   - **Group 6 (`DN_BOUNDARY_OPEN`):** **`DEFER`** under AI delegation — uphold `DN-AGREE/1` (`子` NIGHT / `午` DAY) and Owner decision `OD-D1D6-P2-01` `Q3` (Owner-optional `MDC-DN-CORE/1#DN-AGREE-CORE5` `{巳,午}` DAY / `{亥,子,丑}` NIGHT documented above **only** if the Owner explicitly elects to supersede `OD-D1D6-P2-01` `Q3` in Scope-008 PR A).
   - **Group 7 (`MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`):** **`DEFER` / Uphold `scope-004` Option A** — do not re-declare `MDC-SUPBR-EXT/1` and reject `MDC-SUPBR-EXT/2`.
3. **Note on `CO-1` × `SUPBR-EXT` Structural Interaction (Important for Phase 10C/10E):**
   - Because all `34` released Major P2 units affected by `SUPBR-EXT` (`van_xuong`, `linh_tinh`, `hoa_tinh`, `huu_bat` `["H"]`) carry those leaves **strictly inside `CO-1` supporting-star exclusion arms**, audited r2 successors authored under **`MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`** that disclose the co-present supporting-star `J2` qualification side-by-side (stating truthfully in prose that `J2` distinguishes temple vs fallen `文昌/火/鈴/右弼` without asserting an unverified branch grade) can legitimately resolve co-presence unknowns on a unit-by-unit `b3-release-policy/3`-reviewed basis **without ever fabricating a supporting-star brightness table**!
