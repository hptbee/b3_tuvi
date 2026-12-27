# Wave 11 Independent Primary Analysis (`AUTHORITY_V2.scope-007.json`: `OD-BR-MV-DECODE-01` & `OD-S6-DINGGUI08-01`)

- **Document Class:** `NOT_A_DECISION_RECORD` (`PRIMARY_ANALYSIS` evidence attachment for `AI_DELEGATED_DOMAIN_DECISION`, schema `b3.ai-delegated-domain-decision/1`)
- **Role & Attribution Note:** `role: "PRIMARY_ANALYSIS"`, `authorType: "AI_PRIMARY_ANALYSIS"`, `model: "gemini-4-carbon-high"`, `provider: "google"`, `ownerDecisionRecorded: false`. Fresh independent read-only evaluation of proposed `AUTHORITY_V2.scope-007.json` atop `scope-006` against exact `origin/main` commit `5678e7e866f1ee66812329009307216cabdc2bd1` (verified byte-identical in `D:/Project/b3_tuvi/.worktrees/anti1-w11-p6e-t007`) under the Owner's written delegations (`2026-12-26`, `2026-12-27`: `"dùng Carbon high để quyết định thay owner nha"` and `"Khi nào cần owner quyết định thì dùng Carbon High để thay thế Owner và thực thi nha"`). Paired `INDEPENDENT_ADVERSARIAL_REVIEW` must be conducted by a separate, disjoint agent session.
- **Target Pin Path:** `docs/planning/adoption/records-2026-12-27/WAVE11-SCOPE007-BRMV-DG08.primary-analysis.md`
- **Primary Verdict:** **`ADOPT_WITH_CONSTRAINTS`** (both substantive domain rulings `OD-BR-MV-DECODE-01` and `OD-S6-DINGGUI08-01` Option A are doctrinally and safety-approved; **Constraint C1 is mandatory** because `authorityV2.js:112` hard-rejects re-declaring `MDC-SCOPE006-FORM/2` in `scope-007`, requiring `#S6-DINGGUI08-CW62` to be registered under a fresh additive contract ID such as `MDC-SCOPE006-FORM/3` or `MDC-S6-DINGGUI08/1`).
- **Hard Governance Locks:**
  - `status: "INERT"`
  - `publication: "WITHHELD"`
  - `editorialRelease: "WITHHELD"`
  - `sourceAuthentication: "UNRESOLVED"`
  - `rights: "UNRESOLVED"`
  - `expertVerified: false`
  - `claimedReleasedDelta: 0`
  - `scoring: "NONE"`, `netting: false`, `winner: null`
- **Verified `origin/main` (`5678e7e866f1ee66812329009307216cabdc2bd1`) Baseline Pins (LF SHA-256):**
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `53879db4082ff49a0860aa35b3f38ff3624d7b61` (`backend/src/knowledge/v3Release/v3Runtime.js:69`).
  - `docs/planning/adoption/v2/AUTHORITY_V2.genesis.json`: `a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e`.
  - `docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json`: `a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9`.
  - `docs/planning/adoption/v2/SCOPE006-FORM.ai-delegated.v2.json`: `4552d72db51dcda5fc1918c888d23ed453250f047cede013f3630c5caae7e16c`.
  - `docs/planning/adoption/contracts-2026-12-16/scope006-formation-decisions.v2.json`: `cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba`.
  - `docs/planning/adoption/contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md`: `18746265917af831da157b3ed1dbb6795b3b0787b46b5bc113844100d9c86d77`.
  - `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json`: `69cf4fe9280b3487b1e5633cc8cdb975030672ef96c3ec501d3b606718d73596` (`29` pinned V2 records).
  - `backend/src/knowledge/v3Release/v3-release.v1.json`: `f646d394ad4aa3d3141d6a6788addb310904718b422390829e68ab0d2c416e2b` (`1,255` total: `1,243` `released`, `12` `withheld`).
  - `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json`: `09adda6bcf98fb6c81aa9527f25550ede65d4887c9cb790c45e9a7461ba278f8`.
  - `docs/planning/adoption/pending/Q-BR-01A/mdc-br-complete-1-simulation.v1.json`: `8ec26fd52cca22c00abe573d4c7b38dc2e077bee843c0d5aea7114447c793eaf`.
  - Zero SHA-256 digests, Owner signatures, human reviewer names, or provider `req_*` API request IDs are fabricated.

---

## 1. Evaluation of `MDC-BR-COMPLETE/1#BR-MV-PAIR` (`OD-BR-MV-DECODE-01`)

### 1.1 Code & Source-Fidelity Analysis
- **Current Encoding Gap:**
  - `backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js:291-304` (`decodeWave1Letters`) currently accepts only length-`1` arrays in `WAVE1_LETTER_WORDS` (`{ M: '廟', V: '旺', Đ: '得地', B: '平和', H: '陷' }`, line `22`) or length-`4` `['V', 'Đ', 'B', 'H']` (`not 廟`), returning `{ ok: false, reason: 'UNSUPPORTED_LEAF_ENCODING' }` for `['M', 'V']`.
  - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:166` invokes `letterSet(node.grades)` (`lines 98-103`) **only** when `p2 && node.star === 'thai_duong' && dnActive` (`MDC-P2BR/1#P2-BR-DN` / `MDC-CT13/1#OD-CT13-01`); every M3 `Mệnh` leaf (`p2 === false`) calls bare `decodeWave1Letters(node.grades)` at line `166` and passes `{ form: 'WAVE1_LETTERS', letters: [...node.grades] }` into `evaluateSourceBoundCondition` at line `196` (which calls `decodeWave1Letters` again at `sourceBrightness.js:359`).
- **Classical Source Fidelity:**
  - In the bound J2 source (`derived-juan2.txt`, profile `w2-iztro-juan2` v1, SHA-256 `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`), the compound token `廟旺` in `J2:164` (`廟旺終身富貴`), `J2:282` (`四墓貪狼廟旺宮`), and `J2:349` (`廟旺有謀略，遇紫微掌生殺之權`) denotes the two-word positive grade disjunction `{ '廟', '旺' }` (not a T1 *Tân Biên* crosswalk; `INF-W2-FOLD-01` already folds `入廟 -> 廟` and `旺地 -> 旺` inside `w2-iztro-juan2`).
  - Under `sourceBrightness.js:390-439`, evaluating `{ form: 'WORDS', words: ['廟', '旺'], negated: false }` preserves 3-valued Kleene semantics per word (`R12` `閑` candidate set `[g, '陷', '閑']`, `R13` own-table seat referent check `WORD_HAS_NO_SEAT_IN_OWN_TABLE`, `R14` `PENDING_LABEL_GROUPS = [['利', '利益']]`, and `INF-W2-FOLD-01` coverage check).
  - Full-repo AST scan confirms that restricting decoding strictly to the exact 2-letter set `['M', 'V']` (`letters.length === 2`, distinct `'M'` and `'V'`) leaves non-`['M','V']` multi-letter leaves such as `['B', 'H']` on `M3:menh:thien_luong:13` (`wave2a-units.json`) fail-closed as `UNSUPPORTED_LEAF_ENCODING`.
- **Preservation of Open Brightness Boundaries (`MDC_BR_COMPLETE_1_RESEARCH_AND_SIMULATION.md` & `mdc-br-complete-1-simulation.v1.json`):**
  - **`BR-CONTEST` (`8` cells, `contracts.js:62-66`, `d1Brightness.js:201-210`):** Preserved untouched (`thien_luong@9`, `thai_am@10..12`, `tham_lang@2,5,8,11`). On `tham_lang@2,8,11`, candidate grades `['入廟', '廟', '旺']` normalize to `['廟', '旺']` and unanimously evaluate `MATCH` under `{'廟', '旺'}` (`0` false contests, agreement-only rule intact).
  - **`OVERLAY_PENDING_QBR01A` (`15` `閑` seats: `12` `DOCUMENTED` + `3` `UNRESOLVED`):** Preserved fail-closed `UNRESOLVED`. Specifically, `that_sat@Thìn(5)` (`入廟 + 閑`), `that_sat@Hợi(12)` (`和平 + 閑`), `tham_lang@Dần(3)` (`和平 + 閑`), and `tham_lang@Thìn(5)` (`入廟 + 閑`) evaluate `[g, '陷', '閑'] -> [true, false, false]` and return `UNRESOLVED` (`OVERLAY_PENDING_QBR01A`) at `sourceBrightness.js:437` and `d1Brightness.js:208`.
  - **Open Q3 Day/Night Hours (`10/12` hours, `d1Brightness.js:123-127`):** `dnAgree` stays restricted to `Tý (1) -> NIGHT` and `Ngọ (7) -> DAY`; the `10` remaining hours (`Sửu..Tỵ`, `Mùi..Hợi`) return `UNRESOLVED` (`DN_BOUNDARY_OPEN`).
  - **`LI_LIYI` (`13` `利`/`利益` cells, `sourceBrightness.js:20,418`):** `PENDING_LABEL_GROUPS` stays untouched (`UNRESOLVED` whenever `利` vs `利益` equivalence is queried; at `tham_lang@Mão(4)/Dậu(10)` `利益`, `{'廟','旺'}` has own-table seats and evaluates determinately to `NO_MATCH` without touching `利`/`利益` equivalence).
  - **Simulation Matrix (`48` star×branch cells / `2,160` `ENGINE_CAST` charts):** Lifts `48/48` `UNSUPPORTED_LEAF_ENCODING` to `MATCH=23`, `NO_MATCH=21`, `OVERLAY_PENDING_QBR01A=4`, `CONTESTED=0`, `UNKNOWN=0`.

### 1.2 Exact Unit-by-Unit Impact Verification (Truthful Intrinsic vs Post-Rule-E Scope)
1. **`M3:menh:thai_duong:06a` (`wave2c-units.json`, `J2:164` `"廟旺終身富貴"`, `READY_PENDING_DECISION`, blockers `['D-1 (SCH.BRIGHTNESS)', 'D-8a (SCOPE-1)']`):**
   - **Fully unblocked at both intrinsic and batch levels.** Under `DN-AGREE/1 + COMBINED` (`d1Brightness.js:116-121, 171-194`), on `Ngọ` hour (`DAY`, `B = ['廟', '旺']`) at solo `Thái Dương` `Mệnh` seats `Thìn (5, 旺)`, `Tỵ (6, 旺)`, and `Ngọ (7, 旺)`, both `seatGrade` and all members of `B` agree `MATCH` -> **`APPLIES_UNDER_CONVENTION`** (its peer `M3:menh:thai_duong:12` is `SHOWN_TOGETHER`). On `Tý` hour (`NIGHT`, `B = ['陷']`) at solo `Tý (1, 陷)`, `Tuất (11, 陷)`, `Hợi (12, 陷)`, all agree `NO_MATCH` -> **`DOES_NOT_APPLY`**. All `10/12` open hours stay `DN_BOUNDARY_OPEN` (`UNRESOLVED`); cross-polarity day/night seats stay `DN_GRADE_DISAGREE` (`UNRESOLVED`).
2. **`M3:menh:that_sat:03a` (`wave2b-units.json`, `J2:349` `"廟旺有謀略"`, `READY_PENDING_DECISION`, blockers `['D-1 (SCH.BRIGHTNESS)', 'D-8a (SCOPE-1)']`) and `M3:menh:that_sat:02` (`RELEASED` in `v3Inputs.js:55`, blockers `['D-8a (SCOPE-1)']`):**
   - **Intrinsic unblocking (`that_sat:03a`):** On `5/6` solo `Thất Sát` `Mệnh` branches (`Tý=1 旺, Dần=3 廟, Ngọ=7 旺, Thân=9 廟, Tuất=11 廟`), `that_sat:03a`'s `intrinsicResult` lifts from `UNRESOLVED (UNSUPPORTED_LEAF_ENCODING)` to **`APPLIES_UNDER_CONVENTION`**; `Thìn (5)` holds `UNRESOLVED (OVERLAY_PENDING_QBR01A)`; co-hosted `Tỵ (6, 平和)` resolves determinately to **`DOES_NOT_APPLY`**.
   - **Mandatory Rule-E Caveat (`that_sat:02 ↔ that_sat:03a`):** In `wave2b-units.json`, `that_sat:02` and `that_sat:03a` carry `{ "with": "M3:menh:that_sat:03a", "peerEffect": "LIVE_PEER", "relationStatus": "UNRESOLVED" }` (with `0` entries in `wave2-relation-successors.v1.json`). Under `resolveRuleE` (`backend/src/knowledge/semantics/interpretationV3/peers.js:5-7`), `live = {'APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'}` — so on all `6` solo `Thất Sát` `Mệnh` branches (`5` `APPLIES_UNDER_CONVENTION` + `1` `UNRESOLVED` at `Thìn`), **post-Rule-E batch `result` for both `that_sat:02` and `that_sat:03a` remains `CONTESTED`** until a separate relation adjudication (`SHOWN_TOGETHER` successor, isolated from `that_sat:02` digest drift per `OD-THAT-SAT-19-ISOLATED-01` or via cohort revision) is adopted. Do **not** claim `that_sat:02` becomes publicly served on solo charts from `BR-MV-PAIR` alone.
3. **`M3:menh:that_sat:03b` (`wave2b-units.json`, `J2:349` `"遇紫微掌生殺之權，武職最利"`, `READY_PENDING_DECISION`, blockers `['D-1 (SCH.BRIGHTNESS)', 'D-8 (M3W2B-ATT-CONT)', 'DSP-11', 'DSP-64']`):**
   - **Brightness leaf unblocked (`UNSUPPORTED_LEAF_ENCODING` removed).** Produces clean `DOES_NOT_APPLY` where `tu_vi` is outside `tam_phuong_tu_chinh` (e.g., `Sửu=2`, `Mùi=8`). At `Tử Sát` co-resident `Tỵ (6, 平和)` and `Hợi (12, 平和 + 閑)`, the unit rightly stays `UNRESOLVED` under `D8-L-AGREE/2` (`CONVENTION_ALTERNATIVES_DISAGREE` between `M3W2B-ATT-CONT` inheriting `廟旺 -> NO_MATCH` vs `INDEPENDENT -> POSITIVE`, plus `OVERLAY_PENDING_QBR01A` at `Hợi`); where `tu_vi` is in `tam_hop`, `{ op: 'unresolved', operand: 'formation' }` on `DSP-11`/`DSP-64` keeps it `UNRESOLVED`.
4. **`M3:menh:tham_lang:15a` & `M3:menh:tham_lang:15b` (`wave2c-units.json`, `J2:282`, `ENCODABLE_PENDING_RESEARCH`):**
   - **Brightness leaf unblocked (`UNSUPPORTED_LEAF_ENCODING` removed)** (`MATCH` on `Sửu=2, Mùi=8, Tuất=11, Tý=1, Ngọ=7`; `OVERLAY_PENDING_QBR01A` on `Thìn=5`; `NO_MATCH` on `Mão=4, Tỵ=6, Thân=9, Dậu=10, Hợi=12`). **Whole units remain `UNRESOLVED` / `DOES_NOT_APPLY`** because both carry `{ op: 'unresolved', operand: 'formation' }` for `RU.READING_OPEN (四墓)` and `M3W1B-EX-DOMAIN/LITERAL_EX4` (plus `RU.UNDEFINED_SET` on `15a` exclusion and `MARKER_IN_HOST` `TU_HOA_LEXICAL_HUA_X_OPEN` on `15b`).
5. **`M3:menh:thien_dong:13b` (`wave2e-units.json`, `J2:209`):** Research-only packet outside `M3_PACKETS` (`m3Units.js:11-18`) and carrying `RU.READING_OPEN (福人)` -> unaffected in live runtime.

---

## 2. Evaluation of `OD-S6-DINGGUI08-01` (`W3-DISP-22-DINGGUI_08_V2` / `#S6-DINGGUI08-CW62`)

### 2.1 Doctrinal, Classical & Witness Verification
- **Classical Passage (`w1_dingju_C.txt:38`, LF SHA-256 `f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20`):**
  - `"祿馬佩印〔馬前有祿印星同宮是也〕"` (*Lộc Mã Bội Ấn*: before Thiên Mã there is Lộc, and the Seal star [Thiên Tướng] is co-resident).
- **Resolution of the Three `CW-62` Axes (`catalogW1Ext.js:3508-3695`, `scope006-formation-decisions.v2.json:123-129, 188, 768-785`):**
  1. **Directional Axis (`馬前` = clockwise `+1`, rejecting `-1` `馬後一宮`):** Verified engine-cast witness `CW-62` (`1960-01-04 h=16, gender=1`: `Mệnh=Tị [thien_ma, thien_tuong]`, `+1 Phụ Mẫu=Ngọ [loc_ton]`) and `518,400`-chart reachability (`+1`: `1,512` charts) refute the upstream modern claim that `+1` is astronomically impossible. The `-1` substitution (`馬後一宮`) stays quarantined in `MODERN_HEURISTIC_DO_NOT_ADOPT` and removed from the activation AST.
  2. **Syntactic Seating Axis (Parse S1 vs Parse S2):** Option A selects Parse S1 (`[thien_ma, thien_tuong]@menh` — Mã "wearing" Ấn at Mệnh — with `loc_ton` at `menh + 1`) as the sole runtime activation predicate, while disclosing Parse S2 (`thien_ma@menh` + `[loc_ton, thien_tuong]@(menh + 1)`) in prose.
  3. **Bare `祿` vs `Hóa Lộc` Axis:** Under `W1` *Định Quý Cục* lexical discipline, bare `祿` without `化` binds strictly to `loc_ton`; `hoa_loc` is removed from the activation AST and disclosed in prose alongside `-1` and Parse S2.
- **Executed Witness Verification on Proposed `W3-DISP-22-DINGGUI_08_V2` AST (`stars_in_zone(menh, [thien_ma, thien_tuong], target, all)` AND `relative_offset_branch(menh, [loc_ton], offset: +1, all)`):**
  - `CW-62` (`1960-01-04 h=16, gender=1`, `Mệnh=Tị:thien_tuong+thien_ma`, `+1=Ngọ:loc_ton`) -> **`MATCH` (`APPLIES`)**.
  - `DINGGUI_08-CCW-MINUS1` (`1961-11-04 h=22, gender=1`, `Mệnh=Hợi:thien_tuong+thien_ma`, `-1=Tuất:hoa_loc`) -> **`NO_MATCH` (`DOES_NOT_APPLY`)**.
  - `Parse-S2 POS-1` (`1973-08-12 h=18, gender=1`, `Mệnh=Hợi:thien_ma`, `+1=Tí:thien_tuong+loc_ton`) -> **`NO_MATCH` (`DOES_NOT_APPLY`)**.
- **Immutability & Candidate Prose Alignment:**
  - Historical `W3-DISP-22-DINGGUI_08` (`catalogW1Ext.js:3508-3695`, `canonicalDefDigest: e3d9e112bff03d3f5ae3c3d999b38ed2d650c4a113b8e81ba996d6cd4c3466fd`) MUST stay byte-identical inside `FORMATION_DEFINITIONS_W1_EXT_33` (and `d2FormationAuthority.js:169` `allowlisted: false`).
  - `W3-DISP-22-DINGGUI_08_V2` MUST be added in an additive export array (following `FORMATION_DEFINITIONS_PHASE5B_MING_W1` at `catalogW1Ext.js:4308-4315`, indexed in `DEF_BY_KEY` by `definitionId` `'W3-DISP-22-DINGGUI_08_V2'` without overwriting `DEF_BY_KEY.get('dinggui-08')` or altering `FORMATION_DEFINITIONS_W1_EXT_33.length === 33`).
  - Note: `docs/engineering/release-preparation/formation-completion-2026-12/candidates/loc-ma-boi-an/candidate.authored.json` (`lines 15, 70, 77-83, 102`) currently binds `W3-DISP-22-DINGGUI_08` (`e3d9e112...`) and its `paragraphs[0]` still describes Parse S2 (`cung liền trước có Lộc Tồn cùng Thiên Tướng đồng cung`). Before any `b3-release-policy/3` editorial review, `candidate.authored.json` and `witnesses.engine-cast.json` must be re-authored to `W3-DISP-22-DINGGUI_08_V2` (Parse S1 `[Mã, Tướng]@Mệnh + Lộc Tồn@(Mệnh+1)` in `paragraphs`/`conditionVi`, `CW-62` positive witness, and Parse S2 / `Hóa Lộc` / `-1` `Mã hậu` as non-activating disclosures in `detailVi`).

---

## 3. Structural Verification of `AUTHORITY_V2.scope-007.json` & Hard-Lock Discovery

### 3.1 CRITICAL HARD LOCK (`Constraint C1`): `MDC-SCOPE006-FORM/2` Cannot Appear in `scope-007`
Inspection of `authorityV2.js`, `AUTHORITY_V2.scope-006.json`, `authority-v2-adapter.mjs`, and `v3Inputs.js` reveals a **fatal fail-closed rejection** if `AUTHORITY_V2.scope-007.json` names `"contractId": "MDC-SCOPE006-FORM/2"`:
1. **Add-Only Contract-ID Lock (`backend/src/knowledge/semantics/domainContracts/authorityV2.js:78-80, 109-115` & `backend/src/knowledge/v3Release/v3Inputs.js:2391`):**
   - `AUTHORITY_V2.scope-006.json` (`lines 20-31`) **already declares `"contractId": "MDC-SCOPE006-FORM/2"`** on `origin/main`.
   - `parseV2ScopeExtension(text, expectedSha256, priorContractIds)` (`authorityV2.js:112`) enforces:
     ```js
     if (!c || prior.has(s.contractId) || ...) return null;
     ```
   - `backend/test/domainAuthorityV2ScopeExtension.test.mjs:153` explicitly pins: `'a contract already in scope is never re-declared or widened'`.
   - If `scope-007` lists `MDC-SCOPE006-FORM/2`, `parseV2ScopeExtension` returns `null` (`V2_SCOPE_EXTENSION_INVALID`), `effectiveV2Scope` (`authorityV2.js:139, 146`) marks `scope-007` `active: false`, and **every contract in `scope-007` (including `MDC-BR-COMPLETE/1`) fails closed**.
2. **Single-Introduction Immutable V2 Record & Spec Lock (`scripts/trust/authority-v2-adapter.mjs:78-89, 121-138`):**
   - `MDC-SCOPE006-FORM/2` uses `adoptionName: "SCOPE006-FORM"`, whose record `docs/planning/adoption/v2/SCOPE006-FORM.ai-delegated.v2.json` (`4552d72d...`), spec `scope006-formation-decisions.v2.json` (`cce01a6f...`), and doc `DECISION_CONTRACT_SCOPE006_FORM_V2.md` (`18746265...`) are already committed on `origin/main` and pinned in `adoptionPins.v2.json`. Editing any of those three files triggers `RECORD_HISTORY_CHANGED`, `DECISION_SPEC_CHANGED`, or `CONTRACT_TEXT_CHANGED`.
3. **Clean Additive Resolution (Precedents `MDC-SUPCTX-S4/1` at `contracts.js:503` & `MDC-LEVELC/2` at `contracts.js:542`):**
   - Register `#S6-DINGGUI08-CW62` under a **new append-only contract** in `contracts.js` — e.g. **`MDC-SCOPE006-FORM/3`** (`decisionId: "SCOPE006-FORM-DFR/3"`, `adoptionName: "SCOPE006-FORM-V3"`, key `MDC-SCOPE006-FORM/3#S6-DINGGUI08-CW62`) or **`MDC-S6-DINGGUI08/1`** (`decisionId: "S6-DINGGUI08-DFR/1"`, `adoptionName: "S6-DINGGUI08"`, key `MDC-S6-DINGGUI08/1#S6-DINGGUI08-CW62`) — with its own new spec JSON, new contract MD, and new single-introduction `docs/planning/adoption/v2/<adoptionName>.ai-delegated.v2.json`.
   -Note: If `MDC-SCOPE006-FORM/3` is chosen, `d2FormationAuthority.js:97, 322` (`SCOPE006_SUPPORTED_CONTRACT_VERSIONS` and `SCOPE006_CROSS_VERSION_MIXING` check, which rejects mixing version `1` and `2` keys simultaneously!) must either treat version `3` as an additive `OD-S6-*` substantive-owner-decision key rather than conflicting with active `MDC-SCOPE006-FORM/2` keys, **or** (even cleaner and zero cross-version conflict!) name the additive contract **`MDC-S6-DINGGUI08/1#S6-DINGGUI08-CW62`** (`adoptionName: "S6-DINGGUI08"`), which does not match `SCOPE006_CONTRACT_PREFIX = 'MDC-SCOPE006-FORM/'` (`d2FormationAuthority.js:99`) and passes cleanly into `activeSubstantiveOwnerDecisions` alongside active `MDC-SCOPE006-FORM/2#*` keys!

### 3.2 `AUTHORITY_V2.scope-007.json` Structural Checklist
With Constraint C1 applied (`contracts: [{ contractId: "MDC-BR-COMPLETE/1", decisions: ["BR-MV-PAIR"] }, { contractId: "MDC-S6-DINGGUI08/1", decisions: ["S6-DINGGUI08-CW62"] }]` — or `MDC-SCOPE006-FORM/3` with `d2FormationAuthority.js:322` updated), `AUTHORITY_V2.scope-007.json` is **100% structurally permitted** atop `scope-006`:
- **Path & Schema (`authorityV2.js:80-116`):** `docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json` matches `V2_SCOPE_EXTENSION_PATH_RE`, `schema: "b3.domain-authority-v2-scope-extension/1"`, `lane: "AUTHORITY_V2"`, `extendsGenesisSha256: "a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e"`, and `ownerInstruction.url` matching `OWNER_INSTRUCTION_URL` (`#issuecomment-` or `#pullrequestreview-` permalink on `hptbee/b3_tuvi`, no `<` or `>` characters).
- **Unique Decision IDs (`contracts.js:608`):** Both `BR-MV-PAIR` and `S6-DINGGUI08-CW62` are globally unique across `ALL_DECISION_KEYS`.
- **Delegation & Analyses (`delegatedDecision.js:49-55, 117-155`):** Reuses registered `OWNER-DELEGATION-2026-12-27` (`DELEGATION_INSTRUCTIONS[3]`, keeping `domainContractsDelegated.test.mjs:115` `length === 4` intact), `profileApproval: null` (neither new key is `DK.D1`), `signature: null`, and distinct `^a[0-9a-f]{16}$` `agentId`s + distinct `docs/.../*.md` paths for `PRIMARY_ANALYSIS` and `INDEPENDENT_ADVERSARIAL_REVIEW`.
- **Append-Only Pins & Synchronized Scope Lists:**
  - `adoptionPins.v2.json`: append the `2` new `.ai-delegated.v2.json` LF SHA-256 digests (`29 -> 31` entries; existing `29` digests untouched in order, satisfying `authority-v2-adapter.mjs:98-119`).
  - Mirror `AUTHORITY_V2.scope-007.json` `{ path, sha256 }` identically in `V2_SCOPE_EXTENSIONS` (`authorityV2.js:82-89`) and `V3_V2_SCOPE_EXTENSIONS` (`v3Inputs.js:2374-2381`), and update exact-list assertions in `backend/test/domainAuthorityV2ScopeExtension.test.mjs:38-45`, `backend/test/d2d4d7AdoptionReadiness.test.mjs:78-85`, and `backend/test/ownerWave5DecisionPackage.test.mjs:305-321`.
- **Two-PR Authority Boundary (`v3Runtime.js:69`, `authority-v2-adapter.mjs:140-149`):** Adoption PR A commits `AUTHORITY_V2.scope-007.json`, contracts, V2 delegated records, analysis markdowns, and pins while keeping `V3_DOMAIN_AUTHORITY_V2_BASE` at `53879db4082ff49a0860aa35b3f38ff3624d7b61`; runtime activation occurs only in post-merge Base-Move PR B advancing `V3_DOMAIN_AUTHORITY_V2_BASE` to PR A's `origin/main` merge SHA.

---

## 4. Non-Delegable Exclusions & Security / Doctrine Checks

1. **`GATE-PLATE-NAJ-03`:** Non-delegable; `expertVerified` remains `false` across all profiles, formations, and witnesses (`0` expert-verified woodblock/plate collations claimed).
2. **`GATE-HIST-AUTH-04`:** Non-delegable; `sourceAuthentication` remains `"UNRESOLVED"` across `w2-iztro-juan2`, `derived-juan2.txt`, and `w1_dingju_C.txt`.
3. **`OD-RIGHTS-WIKISOURCE-02`:** Non-delegable; `rights` remains `"UNRESOLVED"` across all cited corpora.
4. **`OD-SRC-TB-01`:** Strictly enforced (`0` new *Tân Biên* prose or grade crosswalks; chart display labels `"theo Tân Biên"` stay display-only attribution and never feed J2 evaluation).
5. **Policy & Security Invariants (`OD-INTERP-01/02`, `OD-UX-01`, `b3-release-policy/3`):** Classical polarity and topics preserved without euphemism or medical/mortality/fertility certainty; `governs !== occupies`; `Mệnh !== Thân`; `scoring: "NONE"`, `netting: false`, `winner: null`; `M0/M1 DEFERRED` and `Docker DEFERRED` respected; `0` automatic V3 editorial releases (`claimedReleasedDelta: 0` until independent digest-bound `b3-release-policy/3` review).

---

## 5. Verdict & Mandatory Implementation Constraints

**Verdict:** **`ADOPT_WITH_CONSTRAINTS`**

1. **Constraint C1 (Mandatory Contract ID Re-Homing — Blocks Fatal `V2_SCOPE_EXTENSION_INVALID`):** Do **not** declare `MDC-SCOPE006-FORM/2` in `AUTHORITY_V2.scope-007.json` or edit `SCOPE006-FORM.ai-delegated.v2.json` / `scope006-formation-decisions.v2.json` / `DECISION_CONTRACT_SCOPE006_FORM_V2.md`. Register `#S6-DINGGUI08-CW62` under a new additive contract **`MDC-S6-DINGGUI08/1#S6-DINGGUI08-CW62`** (`adoptionName: "S6-DINGGUI08"`, recommended to avoid `d2FormationAuthority.js:322` `SCOPE006_CROSS_VERSION_MIXING` against active `MDC-SCOPE006-FORM/2#*` keys) alongside **`MDC-BR-COMPLETE/1#BR-MV-PAIR`** (`adoptionName: "BR-COMPLETE"`).
2. **Constraint C2 (`MDC-BR-COMPLETE/1#BR-MV-PAIR` Guarded Decoding & `meta.decisions` Provenance):** Keep bare `decodeWave1Letters(['M','V'])` returning `UNSUPPORTED_LEAF_ENCODING`; decode exact 2-letter `['M','V']` -> `{ form: 'WORDS', words: ['廟', '旺'], negated: false }` only when `MDC-BR-COMPLETE/1#BR-MV-PAIR` (`requires: ['D1']`) is active in `AUTHORITY_V2`; record `MDC-BR-COMPLETE/1#BR-MV-PAIR` in `domainContractBatch.js` `meta.decisions` when used; keep `BR-CONTEST`, `15` `閑` `OVERLAY_PENDING_QBR01A` seats, `10/12` Q3 hours, `13` `LI_LIYI` seats, and the `that_sat:02 ↔ that_sat:03a` `LIVE_PEER` Rule-E contest fail-closed.
3. **Constraint C3 (`W3-DISP-22-DINGGUI_08_V2` Additive Registration & Candidate Realignment):** Preserve `W3-DISP-22-DINGGUI_08` (`e3d9e112...`) and `FORMATION_DEFINITIONS_W1_EXT_33` byte-identical; add `W3-DISP-22-DINGGUI_08_V2` (`[thien_ma, thien_tuong]@menh AND loc_ton@(menh+1)`, `exclusion: null`) in an additive catalog export gated on `MDC-S6-DINGGUI08/1#S6-DINGGUI08-CW62` + `MDC-SCOPE006-FORM/2#{S6-D2P3-EXT,S6-D2P8-OPS,S6-EXT07-OFFSET}`; realign `candidates/loc-ma-boi-an` prose/witnesses (`CW-62` positive; Parse S2 / `Hóa Lộc` / `-1` disclosed in prose) before `b3-release-policy/3` editorial review.
4. **Constraint C4 (Two-PR & Pin Sync):** Synchronize `V2_SCOPE_EXTENSIONS` and `V3_V2_SCOPE_EXTENSIONS`, append-only `adoptionPins.v2.json`, real GitHub `#issuecomment-` relay permalink (`AGENTS.md` authorship disclosure), paired independent `INDEPENDENT_ADVERSARIAL_REVIEW`, and strict PR A (records/pins) -> PR B (`V3_DOMAIN_AUTHORITY_V2_BASE` advance) separation.
