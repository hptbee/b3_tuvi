# WAVE11 — Proposed `AUTHORITY_V2.scope-007.json` (`MDC-BR-COMPLETE/1#BR-MV-PAIR` & `OD-S6-DINGGUI08-01`) Independent Adversarial Review

- **Record Type:** `NOT_A_DECISION_RECORD`
- **Reviewer Role:** `authorType: "INDEPENDENT_ADVERSARIAL_REVIEW"`
- **Model / Provider:** `model: "gemini-4-carbon-high"`, `provider: "google"`
- **AGENT_ID:** `ac9f0508cb00716e8` (deterministic `'a' + sha256('21b273e5-b8d5-40ee-860f-43926c01bd24').slice(0, 16)`)
- **Baseline Inspected:** `origin/main` `5678e7e866f1ee66812329009307216cabdc2bd1`
  - `backend/src/knowledge/v3Release/v3-release.v1.json` LF SHA-256: `f646d394ad4aa3d3141d6a6788addb310904718b422390829e68ab0d2c416e2b`
  - `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` LF SHA-256: `09adda6bcf98fb6c81aa9527f25550ede65d4887c9cb790c45e9a7461ba278f8`
  - `docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json` LF SHA-256: `a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9`
  - `docs/planning/adoption/v2/SCOPE006-FORM.ai-delegated.v2.json` LF SHA-256: `4552d72db51dcda5fc1918c888d23ed453250f047cede013f3630c5caae7e16c`
  - `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` LF SHA-256: `69cf4fe9280b3487b1e5633cc8cdb975030672ef96c3ec501d3b606718d73596` (`29` pins)
- **Verdict:** **`FINDINGS_MUST_FIX`** (`2` `BLOCKING`, `4` `HIGH`, `3` `MEDIUM`, `2` `LOW`)
- **Governance Locks:** `ownerDecisionRecorded: false`, `claimedReleasedDelta: 0`, `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `tanBienPolicy: "OD-SRC-TB-01_ZERO_NEW_TAN_BIEN_TEXT"`.

---

## Executive Verdict Summary

1. **Key 1 (`MDC-BR-COMPLETE/1#BR-MV-PAIR` / `OD-BR-MV-DECODE-01`)** is **semantically sound** with respect to `BR-CONTEST`, `OVERLAY_PENDING_QBR01A`, `DN-AGREE/1`, and Q3 palace day/night scoping, **provided** it is strictly capability-gated (`F-04`) and does not pollute `meta.decisions` or strip `D1_CONTRACT` attribution on live released units (`F-05`). **However, the assumption that `DEAD_MAJOR_UNIT_ALLOWLIST` shrinks `2 -> 1` is FALSE (`F-03`, `HIGH`):** across all `144` `(menhBranch, tuviBranch)` layouts, `M3:menh:that_sat:02` remains `CONTESTED` at all `6` solo Mệnh branches under `resolveRuleE` (`peers.js:4-7`) and `UNRESOLVED` at all `6` co-hosted branches (`0` `APPLIES` hits), while `M3:menh:thai_duong:02a` uses single-letter `["M"]` and stays `UNRESOLVED` (`0` `APPLIES` hits). Shrinking `DEAD_MAJOR_UNIT_ALLOWLIST` to `1` will break `check-v3-reachability.mjs`.
2. **Key 2 (`MDC-SCOPE006-FORM/2#S6-DINGGUI08-CW62` / `OD-S6-DINGGUI08-01`)** is **semantically sound** as an additive `W3-DISP-22-DINGGUI_08_V2` definition (`[thien_ma, thien_tuong]@menh AND loc_ton@(menh+1)`, `hoa_loc` removed, zero D-3 bypass), **but its proposed contract ID `MDC-SCOPE006-FORM/2#S6-DINGGUI08-CW62` is HARD-BLOCKED (`F-01`, `BLOCKING`)** by four independent fail-closed checks in `authorityV2.js`, `authority-v2-adapter.mjs`, and `v3Inputs.js` — and even `MDC-SCOPE006-FORM/3` triggers `SCOPE006_CROSS_VERSION_MIXING` (`d2FormationAuthority.js:324`) and violates `phase5bFormationEngineCorrectness.test.mjs:506`. It **must** be registered under a separate contract prefix and `adoptionName` (e.g. `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`, `adoptionName: "SCOPE007-FORM"`).
3. **`AUTHORITY_V2.scope-007.json` Mechanism & Git Topology (`F-02`, `BLOCKING`):** `authorityV2.js:80` (`V2_SCOPE_EXTENSION_PATH_RE`) permits `scope-007`, **but `trustedBaseProblems` (`authority.js:69-76`) reads `contract.docPath` and `specOf(contract).path` at `record.reviewedCommit`**. Because neither new contract's `.md`/`.json` spec exists at `5678e7e866f1ee66812329009307216cabdc2bd1`, setting `reviewedCommit` to `5678e7e8...` (or squash-merging a 2-commit PR A) causes `REVIEWED_CONTENT_CHANGED` / `REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE` and permanently poisons the immutable `v2/*.ai-delegated.v2.json` paths once merged to `main`.

Once `F-01`..`F-06` are satisfied per the Mandatory Implementation Guardrails below, the extension is eligible for **`APPROVE_WITH_GUARDRAILS`**.

---

## Adversarial Findings (`BLOCKING` / `HIGH` / `MEDIUM` / `LOW`)

### `F-01` (`BLOCKING`) — `MDC-SCOPE006-FORM/2#S6-DINGGUI08-CW62` Violates Four Hard Authority V2 Locks (and `MDC-SCOPE006-FORM/3` Triggers `SCOPE006_CROSS_VERSION_MIXING`)
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/authorityV2.js:31-33,107-112,135,216,227`
  - `backend/src/knowledge/v3Release/v3Inputs.js:2365,2387-2392`
  - `scripts/trust/authority-v2-adapter.mjs:69-81,92-113,126`
  - `backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js:98-115,318-326`
  - `backend/test/domainAuthorityV2ScopeExtension.test.mjs:180`
  - `backend/test/phase5bFormationEngineCorrectness.test.mjs:482-508`
- **Failure Proof:**
  1. **Add-Only Contract Scope Lock:** `docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json:30-41` already declares `"contractId": "MDC-SCOPE006-FORM/2"`. When `effectiveV2Scope` (`authorityV2.js:135`) evaluates `scope-007`, `priorContractIds` contains `'MDC-SCOPE006-FORM/2'`. `parseV2ScopeExtension` (`authorityV2.js:109`) executes `if (!c || prior.has(s.contractId) || ...) return null;`, failing closed with `V2_SCOPE_EXTENSION_INVALID` and **deactivating the entire `scope-007` file** (including `MDC-BR-COMPLETE/1`). `v3Inputs.js:2390` (`out.some(s => s.contractId === c.contractId)`) enforces the same lock at build time.
  2. **Immutable Record & Append-Only Pin Lock:** `docs/planning/adoption/v2/SCOPE006-FORM.ai-delegated.v2.json` (`4552d72d...`) is already committed on `origin/main` and pinned in `adoptionPins.v2.json:27`. Editing it in place triggers `RECORD_HISTORY_CHANGED` → `ADOPTION_HISTORY_INVALID` (`authority-v2-adapter.mjs:75,126`; `authority.js:77`); removing its pin triggers `PIN_HISTORY_REWRITTEN` (`authority-v2-adapter.mjs:109`); adding an Owner `.adoption.v2.json` beside it triggers `V2_CONFLICTING_RECORDS` (`authorityV2.js:216`).
  3. **Pinned Contract/Spec Digest Lock:** `MDC-SCOPE006-FORM/2` pins `DECISION_CONTRACT_SCOPE006_FORM_V2.md` (`187462659...`) and `scope006-formation-decisions.v2.json` (`cce01a6fd...`) in `contracts.js:273-278,437`. Editing either file invalidates all `8` active `MDC-SCOPE006-FORM/2` keys (`CONTRACT_TEXT_CHANGED` / `DECISION_SPEC_CHANGED`).
  4. **Why `MDC-SCOPE006-FORM/3` Also Fails:**
     - `v2DelegatedPathFor` (`authorityV2.js:32`) keys record filenames by `contract.adoptionName`, **not** `version`; reusing `adoptionName: 'SCOPE006-FORM'` collides with `SCOPE006-FORM.ai-delegated.v2.json`.
     - `phase5bFormationEngineCorrectness.test.mjs:506` explicitly asserts `parseScope006DecisionKey('MDC-SCOPE006-FORM/3#S6-D2P3-EXT') === null`.
     - If `SCOPE006_SUPPORTED_CONTRACT_VERSIONS` (`d2FormationAuthority.js:98`) were widened to `[1, 2, 3]`, any capability with both `MDC-SCOPE006-FORM/2#*` and `MDC-SCOPE006-FORM/3#*` active yields `activeScope006Versions.size === 2 > 1` (`d2FormationAuthority.js:318-325`) → **`SCOPE006_CROSS_VERSION_MIXING`**, shutting down all `29` Scope-006 formations.
- **Mandatory Fix:** Register a **separate new contract ID and `adoptionName`** that does **not** use the `'MDC-SCOPE006-FORM/'` prefix (recommended: `contract('MDC-SCOPE007-FORM', 1, 'SCOPE007-FORM-DFR/1', 'SCOPE007-FORM', ...)` with globally unique decision ID `S7-DINGGUI08-CW62` → key `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`), leaving `MDC-SCOPE006-FORM/2` and its spec/record bytes untouched.

---

### `F-02` (`BLOCKING`) — `trustedBaseProblems` `reviewedCommit` Ancestry Content Check & Squash-Merge Lane-Poisoning Trap
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/authority.js:62-76`
  - `backend/src/knowledge/semantics/domainContracts/authorityV2.js:226`
  - `scripts/trust/authority-v2-adapter.mjs:69-81,122-137`
- **Failure Proof:**
  - For every v2 record (including `AI_DELEGATED_DOMAIN_DECISION`, via `authorityV2.js:226`), `trustedBaseProblems` (`authority.js:69-75`) executes:
    `reviewedDoc = trustedBase.readTextAt(reviewedCommit, contract.docPath)` and `reviewedSpec = trustedBase.readTextAt(reviewedCommit, SPEC.path)` and requires both to match `contract.docSha256` and `SPEC.sha256` (`REVIEWED_CONTENT_CHANGED`).
  - Neither `MDC-BR-COMPLETE/1` nor `MDC-SCOPE007-FORM/1` has its `docPath` or `spec.path` committed at `origin/main` `5678e7e866f1ee66812329009307216cabdc2bd1`.
  - If Adoption PR A sets `"reviewedCommit": "5678e7e866f1ee66812329009307216cabdc2bd1"`, `readTextAt` returns `null` → **`REVIEWED_CONTENT_CHANGED`**. Worse, if PR A uses 2 commits (`Commit 1`: contracts/specs/analyses; `Commit 2`: v2 records citing `Commit 1`) and is **squash-merged** into `main`, `Commit 1` is no longer an ancestor of `origin/main` (`isAncestor === false` → **`REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE`** at `authority.js:66`), and the committed `docs/planning/adoption/v2/*.ai-delegated.v2.json` paths can never be edited without triggering `RECORD_HISTORY_CHANGED` (`authority-v2-adapter.mjs:75`).
- **Mandatory Fix:** Follow the `#1066` (`fd6c5e1a`) precedent strictly:
  - **Option 1 (Safest — 3-PR or Pre-Spec Merge):** Merge PR A0 containing the frozen `docPath` + `spec.path` + paired analysis markdowns to `origin/main` first; then author PR A1 (`AUTHORITY_V2.scope-007.json` + v2 delegated records with `reviewedCommit = <PR A0 origin/main SHA>` + `adoptionPins.v2.json`); then merge Base-Move PR B updating `V3_DOMAIN_AUTHORITY_V2_BASE`.
  - **Option 2 (2-Commit PR A with Mandatory `--no-ff` Merge Commit):** Commit `docPath` + `spec.path` + paired analyses in Commit 1 of PR A; commit `scope-007` + v2 records (`reviewedCommit = <Commit 1 SHA>`) + pins in Commit 2; verify locally with `makeTrustedBaseV2` in a temp clone before push; and merge PR A **exclusively via `--no-ff` merge commit (`Create a merge commit`), NEVER squash or rebase**.

---

### `F-03` (`HIGH`) — `DEAD_MAJOR_UNIT_ALLOWLIST` Does NOT Shrink (`2 -> 2`, Zero Change); Lowering `2 -> 1` Breaks `check-v3-reachability.mjs`
- **Citations:**
  - `scripts/release/check-v3-reachability.mjs:38-46,241-297`
  - `scripts/release/check-v3-reachability.test.mjs:59-83,198`
  - `backend/src/knowledge/semantics/interpretationV3/peers.js:4-7`
  - `docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json` (`M3:menh:that_sat:02`, `M3:menh:that_sat:03a`, relation `that_sat:03a | that_sat:02`)
  - `docs/knowledge/research/v3-m3-menh-wave2c-units/wave2c-units.json` (`M3:menh:thai_duong:02a`)
  - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:114-120`
- **Empirical & Algebraic Proof (Executed Across All `144` `(menhBranch, tuviBranch)` Layouts at `5678e7e8`):**
  1. **`M3:menh:that_sat:02`** (`servedUnder: ["MDC-D8A/1#D8A-SOLO"]`, no brightness leaf):
     - Across all `144` Tử Vi layouts, `that_sat` is solo (`host_stars` exact `['that_sat']`) at Mệnh **only** at the `6` odd branches `{1 (Tý), 3 (Dần), 5 (Thìn), 7 (Ngọ), 9 (Thân), 11 (Tuất)}`. At the `6` even branches `{2 (Sửu: Liêm+Sát), 4 (Mão: Vũ+Sát), 6 (Tỵ: Tử+Sát), 8 (Mùi: Liêm+Sát), 10 (Dậu: Vũ+Sát), 12 (Hợi: Tử+Sát)}`, `that_sat` is always co-hosted, so `that_sat:02` is intrinsically `UNRESOLVED` under `D-8a`.
     - Its `LIVE_PEER` `M3:menh:that_sat:03a` (`star_present(that_sat, menh) AND SCOPE-1 AND brightness(that_sat, menh, ["M","V"])`) evaluates on those `6` solo branches in `w2-iztro-juan2.v1.json` as:
       - Branches `{1 (旺), 3 (廟), 7 (旺), 9 (廟), 11 (廟)}`: flips from `UNRESOLVED` to **`APPLIES_UNDER_CONVENTION`**.
       - Branch `{5 (Thìn: 入廟 + overlay ["閑"])}`: stays **`UNRESOLVED`** (`OVERLAY_PENDING_QBR01A`).
       - *(The only two `和平` / `NO_MATCH` seats for `that_sat` are `6 (Tỵ)` and `12 (Hợi)`, where `that_sat` is co-hosted with `tu_vi` and never solo.)*
     - In `peers.js:4-7`, `live = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'])`. Because **both** `'UNRESOLVED'` and `'APPLIES_UNDER_CONVENTION'` belong to `live`, `resolveRuleE` for `M3:menh:that_sat:02` evaluates to **`'CONTESTED'`** across **all `6/6` solo branches** both before and after `["M","V"]` activation (`0` `APPLIES` hits across all `518,400` charts; held in `undetermined` by `v3Runtime.js:151-165,330`).
  2. **`M3:menh:thai_duong:02a`** (`grades: ["M"]`, single letter):
     - Does not use `["M","V"]`. Moreover, `thai_duong`'s sole `廟` cell in `w2-iztro-juan2.v1.json` is Branch `4` (Mão), where `thai_duong` is always co-hosted with `thien_luong` (never solo under `SCOPE-1`), and `combinedThaiDuongLeaf` (`d1Brightness.js:114-120`) always returns `DN_GRADE_DISAGREE` for single-grade `["M"]` against `DAY` `B = ['廟','旺']` (`0` `APPLIES` hits).
- **Mandatory Guardrail:** Keep `DEAD_MAJOR_UNIT_ALLOWLIST` at `['M3:menh:thai_duong:02a', 'M3:menh:that_sat:02']` and `MAX_DEAD_MAJOR_ALLOWLIST = 2` in `scripts/release/check-v3-reachability.mjs:38,43-46`. Do **not** claim `2 -> 1` allowlist shrinkage in `scope-007` adoption records.

---

### `F-04` (`HIGH`) — Split-Brain Decoding Between `d1Brightness.js:166` and `d1Brightness.js:201` (`sourceBrightness.js:292,358`) & `letterSet` Over-Broadness Trap
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:98-103,138,166-170,201-216`
  - `backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js:292-304,358-362`
  - `backend/test/brightnessSourceProfile.test.mjs:228-236`
  - `backend/test/p2PalaceBrightness.test.mjs:214`
- **Attack Vectors Verified:**
  1. **Ungated `decodeWave1Letters` Mutation Forbidden:** `brightnessSourceProfile.test.mjs:232-236` (`T08`) and `p2PalaceBrightness.test.mjs:214` explicitly assert that default `decodeWave1Letters(['M','V'])` and `createD1Hook({ profiles: APPROVED, palace: { dn: false } })` (without `BR-MV-PAIR` active) return `UNSUPPORTED_LEAF_ENCODING`. Unconditional decoding would also activate `["M","V"]` before Base-Move PR B.
  2. **Dual-Call Split-Brain Trap (`L166` vs `L201`):** `d1Brightness.js:166` decodes `node.grades` into `words`/`negated` (used by `thai_duong` at `L191`, `BR-CONTEST` at `L211`, and `foldDependency` at `L224`), **but `d1Brightness.js:201` separately calls `evaluateSourceBoundCondition(..., condition: { form: 'WAVE1_LETTERS', letters: [...node.grades] })`**, which calls `decodeWave1Letters(q.condition.letters)` at `sourceBrightness.js:359`! If `L201` is not updated alongside `L166` (e.g., passing `{ allowMvPair: true }` or `{ form: 'WORDS', words: ['廟', '旺'], negated: false }` when `mvPairActive` decoded `['M','V']`), every non-`thai_duong` star (`that_sat`, `tham_lang`, `thien_dong`) will still fail with `UNSUPPORTED_LEAF_ENCODING` and skip `BR-CONTEST` at `L209` (`answer.reasons.every(r => r === 'OVERLAY_PENDING_QBR01A')` is `false` when `answer.reasons` is `['UNSUPPORTED_LEAF_ENCODING']`).
  3. **`letterSet` Over-Broadness Trap:** Repository-wide scan of all JSON packets found `M3:menh:thien_luong:13` (`wave2a-units.json`, `MIGRATION_PENDING`) carrying `grades: ["B","H"]` and `node-origins.json` carrying `["B","H"]` and `["M","H"]`. Reusing `letterSet(node.grades)` (`d1Brightness.js:98`) would silently decode **all** 2- and 3-letter combinations (`["B","H"]`, `["M","H"]`, etc.) beyond `OD-BR-MV-DECODE-01`.
- **Mandatory Guardrail:** Add an explicit boolean option `{ allowMvPair = false }` to `decodeWave1Letters(letters, { allowMvPair = false } = {})` (or a dedicated `decodeMvPair` helper in `sourceBrightness.js` / `d1Brightness.js`) wired to **both** `d1Brightness.js:166` and `d1Brightness.js:201`, gated strictly on `active.has(DK.BR_MV_PAIR) && (p2 ? active.has(DK.P2_BR) : active.has(DK.D1))`. Declare `requires: ['D1']` on `BR-MV-PAIR` in `contracts.js` (if Mệnh-scoped; or empty `requires: []` with explicit `DK.D1` / `DK.P2_BR` conjunction in `domainContractBatch.js` if shared across Mệnh and future P2 units).

---

### `F-05` (`HIGH`) — `servedUnderDecision` (`v3Runtime.js:157`) & `BR-ATTRIBUTION/1` (`domainContractBatch.js:323,851`) Compatibility With Live Released Units
- **Citations:**
  - `backend/src/knowledge/v3Release/v3Runtime.js:151-158`
  - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:208-210,323-325,775-855,894`
  - `backend/src/knowledge/v3Release/v3Inputs.js:164-183`
- **Failure Proof:**
  1. **`sortedEqual(meta.decisions, declared.decisions)` (`v3Runtime.js:157`):**
     - Two **already-released** P2 `thai_duong` units in `v3-release.v1.json` carry `grades: ["M","V"]` today:
       - `P2:thai_duong:no_boc:1` (`blockers: ["MDC-P2BR/1#P2-BR", "MDC-P2BR/1#P2-BR-DN"]`)
       - `P2:thai_duong:huynh_de:1` (`blockers: ["MDC-CT13/1#OD-CT13-01", "MDC-P2BR/1#P2-BR", "MDC-P2SETS/1#P2-KONG", "MDC-P2SETS/1#P2-SISHA"]`)
       *(Note: `P2:thien_luong:tai_bach:1` had `["M","V"]` in base `tai-bach-units-nod.json` but its live r2 successor `tai-bach-units-nod-r2.json:68-77` uses `["V","Đ","B","H"]`.)*
     - Both `thai_duong` P2 units already decode `["M","V"]` via `letterSet` under `p2 && node.star === 'thai_duong' && dnActive` (`d1Brightness.js:166`) **without** listing `MDC-BR-COMPLETE/1#BR-MV-PAIR`. If `p2PendingOutcome` (`domainContractBatch.js:775+`) required `DK.BR_MV_PAIR` on P2 `thai_duong` `dnActive` leaves—or if `m3Intrinsic` (`domainContractBatch.js:208`) added `DK.BR_MV_PAIR` to `used` on single-letter D-1 units—`sortedEqual(meta.decisions, declared.decisions)` would return `false` and **break live released units into `not_evaluable` (`undetermined`)**.
  2. **`BR-ATTRIBUTION/1` Filter (`domainContractBatch.js:323`):**
     - `m3Intrinsic` line `323` filters attribution rows strictly with `r.contract.contract === D1_CONTRACT`. If `detailBase.contract` in `d1Brightness.js:152-153` were changed from `D1_CONTRACT` (`'MDC-D1-D6/1'`) to `'MDC-BR-COMPLETE/1'`, `meta.attribution.leaves` would silently vanish on lifted M3 `["M","V"]` units.
  3. **Future Cohort `servedUnderOf` Alignment (`v3Inputs.js:164-183`):**
     - Frozen `wave2b-units.json` / `wave2c-units.json` list `u.blockers = ["D-1 (SCH.BRIGHTNESS)", "D-8a (SCOPE-1)"]` on `M3:menh:that_sat:03a` and `M3:menh:thai_duong:06a` (neither currently in `v3-release.v1.json`). `m3Intrinsic` must add `DK.BR_MV_PAIR` to `used` **only** when a non-P2-DN `["M","V"]` brightness leaf is present on the unit, and any future editorial cohort promoting `that_sat:03a` or `thai_duong:06a` must bind a successor unit (or blocker mapping in `V3_DECISION_FOR_BLOCKER`) so `declared.decisions` equals `meta.decisions`.

---

### `F-06` (`HIGH`) — Formation Evaluator Split (`leaves.js:198` vs `catalogW1Ext.js:5113`), `STAGED_KEYS` Filtering (`d245Contracts.js:60`), and Pinned Test/Candidate Collisions for `W3-DISP-22-DINGGUI_08_V2`
- **Citations:**
  - `backend/src/engine/starNames.js:17-21` (`wrapIndex`)
  - `backend/src/knowledge/semantics/formationsV3/leaves.js:14-20,198`
  - `backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js:3508-3695,4314-4321,4590-4645,4683-4696,5113-5123,5409,5468-5500`
  - `backend/src/knowledge/semantics/domainContracts/d245Contracts.js:60-95`
  - `backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js:169,354-365,399-403,444`
  - `docs/engineering/release-preparation/formation-completion-2026-12/candidates/loc-ma-boi-an/candidate.authored.json:68-115`
  - `docs/engineering/release-preparation/formation-completion-2026-12/candidates/loc-ma-boi-an/witnesses.engine-cast.json:15-35`
  - `backend/test/phase4FormationReleasePipeline.test.mjs:357-361,390-398,622-635`
  - `backend/test/phase5bFormationEngineCorrectness.test.mjs:441-454,534-564,634-647`
- **Attack Vectors Verified:**
  1. **`relative_offset_branch` Clockwise `+1` Reliability:**
     - In `catalogW1Ext.js:5113-5123`, `relative_offset_branch` computes `targetBranch = wrapIndex(Number(p.branchId) + node.offset)` (`starNames.js:17-21`, 1-based `1=Tý .. 12=Hợi`, wrapping `12 + 1 -> 1` and `1 - 1 -> 12`). Because B3 `branchId` `1..12` follows the clockwise Earthly Branch ring (`Tý -> Sửu -> ... -> Hợi -> Tý`), `offset: 1` reliably enforces `+1` clockwise (`Mã tiền`), rejects `offset === 0` or `|offset| > 11` (`INVALID_OFFSET`), checks `ctx.known('loc_ton')` (`STAR_PLACEMENT_MISSING`), and enforces `checkCalendarCertainty` at root (`catalogW1Ext.js:4692`, blocking lunar-year boundary uncertainty before `loc_ton` is trusted).
     - **Split-Evaluator Trap:** V1 `leaves.js:198` (`evaluateFormationTree` / `evaluateFormation`) **still hard-blocks `relative_offset_branch`** (`BLOCKED_OPERAND:relative_offset_branch`), and `v3Execution.js:244-315` currently only wires `TRUSTED_FORMATION_DEFINITIONS` (`catalogV1`) and `FORMATION_DEFINITIONS_W1_PURE_7` (`catalogW1`), not `catalogW1Ext`. Any evaluator or future `v3Execution.js` tier executing `W3-DISP-22-DINGGUI_08_V2` must dispatch through `evaluateW1ExtFormation` / `evaluateExtAstTree` (`catalogW1Ext.js`), **never** V1 `evaluateFormation` (`leaves.js`).
  2. **Zero D-3 Bypass or False Positive From Removing `hoa_loc`:**
     - Removing `'hoa_loc'` from `starIds` (leaving `starIds: ['loc_ton']`, `quantifier: 'all'`) strictly **narrows** the matching set (`loc_ton` ⊂ `loc_ton ∨ hoa_loc`), eliminates all `S6-D3-NATAL` / `TU_HOA_SLOT_SET` dependency (`catalogW1Ext.js:4592`), and turns `-1` `Hóa Lộc` charts (`CW-64`) and `+1` `Hóa Lộc`-without-`Lộc Tồn` charts into deterministic `DOES_NOT_APPLY` (zero D-3 bypass, zero `loc_ton` false positive).
  3. **Four Mandatory Structural Guards on `W3-DISP-22-DINGGUI_08_V2`:**
     - **Cohort & `DEF_BY_KEY` Isolation (`catalogW1Ext.js:4314-4321,5409,5478`):** `W3-DISP-22-DINGGUI_08_V2` must use a single-AST cohort handled at `L5409` (`cohort: 'PHASE5B_MING_W1'` or `'SCOPE007_MING_W1'`, top-level `condition`, `exclusion: null`, `requiredNewExtensions: ['EXT-07-relative_offset_branch']`) — **never** `DISPUTED_DUAL_PROFILE_24` (which forces `UNRESOLVED` / `CONFLICT_HOLD_UNDECIDED` at `L5478`). Register it in `DEF_BY_KEY` by **`def.definitionId` ONLY** (`L4319-4321`) so `DEF_BY_KEY.get('dinggui-08')` continues returning historical `W3-DISP-22-DINGGUI_08` (preserving `phase4FormationReleasePipeline.test.mjs:393`, `phase5bFormationEngineCorrectness.test.mjs:445`, and `phase5dFormationAndLifecycle.test.mjs:131`).
     - **`STAGED_KEYS` Registration (`d245Contracts.js:60-78`):** `v2ActiveStagedKeys(capability)` silently drops any `AUTHORITY_V2` key not listed in `STAGED_KEYS`! The new `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62` key **must** be appended to `STAGED_KEYS`.
     - **Preserve `29`-Profile `SCOPE006_DEFINITION_PROFILES` Invariant (`d2FormationAuthority.js:143-177`):** `phase5bFormationEngineCorrectness.test.mjs:535-543,635-647` asserts `Object.values(SCOPE006_DEFINITION_PROFILES).length === 29` (`15` Cat-B + `14` Cat-C) and `allowlisted === false` equals `['W3-DISP-22-DINGGUI_08']`. Furthermore, `isScope006CapabilityAuthorized` (`L404`) and `evaluateScope006AuthorityGates` (`L463`) hard-reject all `SCOPE006_CATEGORY_C` rows. Register `W3-DISP-22-DINGGUI_08_V2` in a separate `SCOPE007_DEFINITION_PROFILES` / `isScope007FormationAuthorized` helper requiring `MDC-D2/1` (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`) + `MDC-SCOPE006-FORM/2` (`S6-D2P3-EXT`, `S6-D2P8-OPS`, `S6-EXT07-OFFSET`) + `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62`.
     - **Do NOT Edit `formation-completion-2026-12/candidates/loc-ma-boi-an/*`:** `phase4FormationReleasePipeline.test.mjs:622-635` pins the exact SHA-256 of `candidates/loc-ma-boi-an/candidate.authored.json` and `witnesses.engine-cast.json` against `scope-006-proposal.v1.json`. Moreover, that historical candidate's `editorial.paragraphs[0]` and `DINGGUI-08-POS-1` (`1973-08-12 18h male`: `thien_ma@Hợi`, `loc_ton + thien_tuong@Tý`) encode **Parse S2**, which evaluates to **`DOES_NOT_APPLY`** under `W3-DISP-22-DINGGUI_08_V2`! Author any future V2 candidate at a new additive path with `CW-62` (`1960-01-04 16h male`) as `POSITIVE` and Parse S2 (`1973-08-12 18h`) + `-1` CCW (`1961-11-04 22h`) as `DOES_NOT_APPLY` negative controls.

---

### `F-07` (`MEDIUM`) — Hardcoded Repository Locks Requiring Atomic Updates With `AUTHORITY_V2.scope-007.json`
- **Citations:**
  1. `backend/src/knowledge/v3Release/v3Inputs.js:2374-2380` (`V3_V2_SCOPE_EXTENSIONS` must mirror `authorityV2.js:82-89` `V2_SCOPE_EXTENSIONS` byte-for-byte).
  2. `backend/test/ownerWave5DecisionPackage.test.mjs:305-323` (`L305-315` hardcodes `scope-001..006`, and **`L319-323` explicitly asserts `existsSync('docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json') === false`** — must advance sentinel to `AUTHORITY_V2.scope-008.json`).
  3. `backend/test/domainAuthorityV2ScopeExtension.test.mjs:43-51,133-147` (hardcodes 6-element `V2_SCOPE_EXTENSIONS` `deepEqual`).
  4. `backend/test/d2d4d7AdoptionReadiness.test.mjs:78-85` (hardcodes 6-element `V2_SCOPE_EXTENSIONS` path list).
  5. `backend/test/domainAuthorityV2Records.test.mjs:70,115,147` & `backend/test/domainAuthorityV2Wiring.test.mjs:65,111` (candidate-base tests clone `HEAD` as `origin/main` and assert exact `activeDecisionsV2`; must add `carriesSCOPE007` / `WITH_SCOPE007`).
  6. `scripts/planning/build-chinhtinh-coverage.mjs:491-504` (`LEFT_UNMAPPED` fails if any `leftUnresolved` string in an active `docs/planning/adoption/v2/*.json` record is absent from `LEFT_RULES`).

---

### `F-08` (`MEDIUM`) — Delegation Instruction Registration Boundary (`2026-12-27` Registered vs `2026-12-26` Unregistered in `delegatedDecision.js`)
- **Citations:** `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js:31-56,119-125`
- **Detail:** `DELEGATION_INSTRUCTIONS` registers `'OWNER-DELEGATION-2026-12-27'` (`date: '2026-12-27'`, `channel: 'chat with Antigravity session'`, `verbatim: 'dùng Carbon high để quyết định thay owner nha'`), whereas the `2026-12-26` delegation string is **not** in `DELEGATION_INSTRUCTIONS`. New `v2/*.ai-delegated.v2.json` records must bind `instructionId: 'OWNER-DELEGATION-2026-12-27'` (with exact verbatim/channel/date match and `signature: null`), while `AUTHORITY_V2.scope-007.json` `ownerInstruction` must cite a real GitHub `#issuecomment-<id>` or `#pullrequestreview-<id>` permalink matching `OWNER_INSTRUCTION_URL` (`authorityV2.js:91`) with zero `<` or `>` characters (`authorityV2.js:93`).

---

### `F-09` (`MEDIUM`) — `BR-CONTEST`, `OVERLAY_PENDING_QBR01A`, and `DN-AGREE`/Q3 Verification + Wave-9 Simulation Precision Discrepancy (`that_sat@12`, `tham_lang@3`)
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/contracts.js:62-66,117`
  - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:157-158,172-226`
  - `backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js:24,399-439`
  - `docs/planning/adoption/pending/Q-BR-01A/mdc-br-complete-1-simulation.v1.json:539-551,720-733`
- **Verification Results:**
  - **`thien_luong@9` (`BR-CONTEST` `['陷','廟']`):** `leafUnder` yields `['NO_MATCH','MATCH']` → disagrees → `UNRESOLVED` (`state: 'CONTESTED'`, `CROSS_LINE_GRADE_CONTEST`). Safe.
  - **`thai_am@10,11,12` (`BR-CONTEST` `['廟','得地']`):** `leafUnder` yields `['MATCH','NO_MATCH']` → disagrees → `UNRESOLVED` (`state: 'CONTESTED'`, `CROSS_LINE_GRADE_CONTEST`). Safe.
  - **`tham_lang@2,8,11` (`BR-CONTEST` `['入廟','廟','旺']` → `['廟','旺']`, no `閑`):** Both candidate grades lie in `{'廟','旺'}` → `['MATCH','MATCH']` → legitimately `'MATCH'` (`contest.agreed: true`) under `BR-CONTEST/1` agreement rule.
  - **`that_sat@5` & `tham_lang@5` (`入廟` + `overlay: ['閑']`):** `candidates = ['廟','陷','閑']` yields `[true, false, false]` in `sourceBrightness.js:430`, and `d1Brightness.js:214` (`if (cell?.overlay?.length || answer.result === 'UNRESOLVED')`) forces `UNRESOLVED` (`OVERLAY_PENDING_QBR01A`) even when `tham_lang@5` `BR-CONTEST` candidates agree. Safe.
  - **`thai_duong` `DN-AGREE/1` & Q3 Hour/Palace Rules:** `d1Brightness.js:173` checks `if (!dnActive)` **before** `decoded.ok` (`L175`) and `dnAgree` (`L176`), keeping non-DN palaces (`DN_GRADE_OPEN`) and the `10` non-`Tý`/`Ngọ` hours (`DN_BOUNDARY_OPEN`) fail-closed. Safe.
  - **Precision Guardrail for Unit Tests (`that_sat@12`, `tham_lang@3`):** At `that_sat@12` and `tham_lang@3` (printed `和平` → `foldedGrade: '平和'`, `overlay: ['閑']`), Mệnh R12 (`sourceBrightness.js:24,427-438`) evaluates `candidates = ['平和','陷','閑']` to `[false, false, false]` → **`NO_MATCH`** (preserving exact Kleene equivalence `WORDS ['廟','旺'] ≡ WORDS ['廟'] ∨ WORDS ['旺']`), whereas P2 palace scope (`d1Brightness.js:222`, `OD-D1D6-P2-01a`) returns `OVERLAY_PENDING_QBR01A`. Do not copy the `mdc-br-complete-1-simulation.v1.json:549,730` over-approximation (`OVERLAY_PENDING_QBR01A` on Mệnh at `that_sat@12`/`tham_lang@3`) into Mệnh R12 unit tests.

---

### `F-10` (`LOW`) — `grades` Length, Order (`["M","V"]` vs `["V","M"]`), and Duplicate Discipline
- **Citations:** `backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js:292-304,338`
- **Detail:** `100%` of repository `廟旺` leaves (`that_sat:03a`, `that_sat:03b`, `thai_duong:06a`, `tham_lang:15a`, `tham_lang:15b`, `thien_dong:13b`, plus Ref001 `cu_mon:dien_trach:1`, `thien_co:tu_tuc:1`, `CSI-v1-thien_phu-menh-14`) encode exact ordered `["M","V"]`. Enforce `Array.isArray(letters) && letters.length === 2 && letters[0] === 'M' && letters[1] === 'V'` when `allowMvPair === true`, returning `{ ok: true, condition: { form: 'WORDS', words: ['廟', '旺'], negated: false } }`, and explicitly test that `["V","M"]`, `["M","M"]`, `["B","H"]`, `["M","V","Đ"]`, and `[]` still fail closed as `UNSUPPORTED_LEAF_ENCODING`.

---

### `F-11` (`LOW`) — `lifecycleEngine.js` Dynamic Lifecycle Registration for `W3-DISP-22-DINGGUI_08_V2`
- **Citations:** `backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js:822,2505-2530`
- **Detail:** `lifecycleEngine.js:2506,2520-2523` binds `dinggui-08` (`W3-DISP-22-DINGGUI_08`) to `or(Object.values(W1_EXT_BY_ID.get('dinggui-08').schoolProfiles))` with `blockingContracts: ['MDC-D3/1#FORMATIONS']`. When adding `W3-DISP-22-DINGGUI_08_V2`, keep the historical `W3-DISP-22-DINGGUI_08` lifecycle entry untouched and register an additive `W3-DISP-22-DINGGUI_08_V2` lifecycle entry keyed by `definitionId` whose `establishment` phase uses `W3-DISP-22-DINGGUI_08_V2.condition` with zero `MDC-D3` block.

---

## Mandatory Implementation Guardrails Checklist (Pre-Merge Gates)

1. **Two Distinct New Contracts in `AUTHORITY_V2.scope-007.json`:**
   - `MDC-BR-COMPLETE/1` (`adoptionName: 'BR-COMPLETE'`, decision `BR-MV-PAIR`)
   - `MDC-SCOPE007-FORM/1` (`adoptionName: 'SCOPE007-FORM'`, decision `S7-DINGGUI08-CW62`, or `MDC-DINGGUI08-CW62/1` with `adoptionName: 'DINGGUI08-CW62'`)
   - **Never** re-declare `MDC-SCOPE006-FORM/2`, **never** use prefix `MDC-SCOPE006-FORM/`, and **never** edit `SCOPE006-FORM.ai-delegated.v2.json`, `DECISION_CONTRACT_SCOPE006_FORM_V2.md`, or `scope006-formation-decisions.v2.json`.
2. **`reviewedCommit` & `--no-ff` Git Ancestry Proof:**
   - Commit new `docPath` + `spec.path` + paired primary/adversarial `.md` files in an ancestor commit **before** the commit recorded in `reviewedCommit`, verify with `makeTrustedBaseV2` in a temp clone (`0` problems), merge PR A strictly with `--no-ff` (never squash), and keep `V3_DOMAIN_AUTHORITY_V2_BASE = '53879db4082ff49a0860aa35b3f38ff3624d7b61'` in PR A until post-merge Base-Move PR B.
3. **Capability-Gated `["M","V"]` Decoding Across Both `d1Brightness.js` Call Sites:**
   - Default `decodeWave1Letters(['M','V'])` (without `{ allowMvPair: true }`) stays `UNSUPPORTED_LEAF_ENCODING`.
   - When `active.has(DK.BR_MV_PAIR)` and `DK.D1` (Mệnh) / `DK.P2_BR` (P2) are active, wire `{ allowMvPair: true }` to **both** `d1Brightness.js:166` and `d1Brightness.js:201` (`evaluateSourceBoundCondition`), accepting only ordered `['M','V']` (rejecting `['V','M']`, `['B','H']`, `['M','M']`).
   - Keep `detailBase.contract` as `D1_CONTRACT` / `P2BR_CONTRACT` so `domainContractBatch.js:323,851` preserves `BR-ATTRIBUTION/1`; add `DK.BR_MV_PAIR` to `used` (`meta.decisions`) **only** on units that actually evaluate a non-P2-DN `['M','V']` leaf (`0` diff across all `1,243` currently released units, including `P2:thai_duong:no_boc:1` and `P2:thai_duong:huynh_de:1`).
4. **Preserve `DEAD_MAJOR_UNIT_ALLOWLIST` at Size `2`:**
   - Leave `DEAD_MAJOR_UNIT_ALLOWLIST = ['M3:menh:thai_duong:02a', 'M3:menh:that_sat:02']` untouched in `scripts/release/check-v3-reachability.mjs:43-46`.
5. **Additive `W3-DISP-22-DINGGUI_08_V2` Isolation:**
   - Single-condition cohort (`PHASE5B_MING_W1` / `SCOPE007_MING_W1`) in `catalogW1Ext.js` (`quantifier: 'all'` on both leaves, `offset: 1`, `starIds: ['loc_ton']` only), indexed in `DEF_BY_KEY` by `definitionId` only (`DEF_BY_KEY.get('dinggui-08')` stays `W3-DISP-22-DINGGUI_08`).
   - Add `MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62` to `STAGED_KEYS` (`d245Contracts.js:60`); keep `SCOPE006_DEFINITION_PROFILES` at `29` entries (`W3-DISP-22-DINGGUI_08` `allowlisted: false`); leave `formation-completion-2026-12/candidates/loc-ma-boi-an/*` byte-identical.
6. **Synchronize All 6 Pin/Test/Coverage Consumers:**
   - Update `V2_SCOPE_EXTENSIONS` (`authorityV2.js:82`), `V3_V2_SCOPE_EXTENSIONS` (`v3Inputs.js:2374`), `adoptionPins.v2.json` (append-only `29 -> 31`), `domainAuthorityV2ScopeExtension.test.mjs`, `d2d4d7AdoptionReadiness.test.mjs`, `ownerWave5DecisionPackage.test.mjs` (`L320` sentinel `scope-007 -> scope-008`), `domainAuthorityV2Records.test.mjs`, `domainAuthorityV2Wiring.test.mjs`, and `scripts/planning/build-chinhtinh-coverage.mjs` (`LEFT_RULES`).

*This review records zero Owner decisions, zero approvals, zero human reviews, zero ledger updates, and zero released deltas (`claimedReleasedDelta: 0`).*
