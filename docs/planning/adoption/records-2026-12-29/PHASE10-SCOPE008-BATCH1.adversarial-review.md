# AUTHORITY_V2 Scope-008 (Batch 1 of 2) — Independent Adversarial Domain & Runtime Review (`SCOPE-1`, `EX-1`, `B3-ADJ-v1-016`)

- **Record Type:** `NOT_A_DECISION_RECORD`
- **Reviewer Role:** `INDEPENDENT_ADVERSARIAL_REVIEW`
- **Model / Provider:** `gemini-4-carbon-high` (`provider: "google"`)
- **Adversarial `agentId`:** `a6facc98296324262` (`'a' + sha256('5895e310-63b2-4b18-afbe-2333380768a8').slice(0, 16)`)
- **Reviewed Primary Analysis:** `C:\Users\NCPC\.gemini\antigravity\brain\19215a48-c883-40e9-a3a5-76b4fc56037c\scratch\scope008-batch1-primary.md`
  - **Primary Conversation / `agentId`:** `082a48dd-78c8-4e6a-a233-b3dc4f95773b` → `a08c8096374f153ff` (verified distinct from `a6facc98296324262`)
  - **Primary LF SHA-256 Inspected:** `08a7c3666391d81ca2536309c45d30ffb866dfb741897b2467f6dceaa6b48dbd`
- **Delegation Reference:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`)
- **Inspected Read-Only Snapshot:** `D:\Project\b3_tuvi\.worktrees\anti1-p10a-diag-holdout-tet2027` (`origin/main` baseline `ef5ae03dcaab2f4c09ede787b9bb7c60cae13896` + pure diagnostic commit `9c2b2b48` with `0` runtime/authority/release diffs vs `ef5ae03d`)
  - `backend/src/knowledge/v3Release/v3-release.v1.json` LF SHA-256: `0c9b423a8675b55a6cb036bd247577f4d7b27926f695776b671f396fb5705594` (`1,362` registered: `1,354` `released`, `8` `withheld`)
  - `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` LF SHA-256: `7cc516cc95376911f39925b6595b80017263df18be585912b66adba27cfdd248` (`31` pins; `71` active keys = `2` `AUTHORITY_V1` + `69` `AUTHORITY_V2`)
  - `docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json` LF SHA-256: `453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d`
  - `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` LF SHA-256: `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`
- **Governance & External Holds Verified Untouched:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`, `OD-SRC-TB-01`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `P3:formation:tai_loc_giap_ma:1` (`WITHHELD`), `M0`/`M1` `DEFERRED`, `Docker` `DEFERRED`.

---

## 0. Executive Disposition Summary

| Group | Primary Recommendation | Adversarial Disposition | Proposed Contract & Decision Key | Collision Check (`V1` + `V2` `genesis..007`) | Summary of Adversarial Challenge |
| --- | --- | --- | --- | --- | --- |
| **`SCOPE-1`** | `NARROW` (Option B) | **`CONCUR_NARROW`** *(with runtime & count guardrails `F-B1-04`, `F-B1-06`, `F-B1-07`, `F-B1-08`)* | `MDC-P2-SCOPE1/1` → `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` (`adoptionName: "P2-SCOPE1"`) | **PASS (`0` collisions)** | Exhaustively verified across all `12` astronomical Tử Vi placement boards (`168` `star × branch` seats) and `J2:553–847`: **`0 / 68`** executable non-Mệnh solo-gate units leak an unlisted co-host into `DOES_NOT_APPLY`; all `35` `NM-S1-B` unlisted co-host arms stay `UNRESOLVED`; `Mệnh` (`MDC-D8A/1#D8A-SOLO`) untouched; `0` prose revisions needed; **`0` `MDC-LEVELC/2` fallback firings** (`F-B1-08`). |
| **`EX-1`** | `NARROW` (Option B) | **`TIGHTEN`** *(concur on Option B doctrinal scope, **tighten mandatory runtime predicate** for `F-B1-03`, `F-B1-05`, `F-B1-07`)* | `MDC-P2-EX1/1` → `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` (`adoptionName: "P2-EX1"`) | **PASS (`0` collisions)** | Doctrinal `ENTRY_LEVEL` `EXCLUDED` settlement is sound (`0` positive readings manufactured, `MDC-LEVELC/2` blocked on `EXCLUDED`, all `12` `UNRESOLVED`-leaf `EX-1` units stay `UNRESOLVED`). **However, `P2:cu_mon:tu_tuc:2` carries BOTH `PAIR_LEVEL` (`$.items[0]`) AND `ENTRY_LEVEL` (`$.items[2]`) `EX-1` alternatives (`F-B1-03`, `HIGH`):** a naive `some(PAIR_LEVEL)` check leaks `P2:cu_mon:tu_tuc:2`'s benefic-count `EXCLUDED` arm! Also requires `L-10` multi-profile convention union (`F-B1-05`, `HIGH`). |
| **`B3-ADJ-v1-016`** | `REJECT` (Option A — Keep Fail-Closed) | **`CONCUR_REJECT`** | **None** *(omit from `AUTHORITY_V2.scope-008.json`)* | N/A (`0` contracts added) | Challenged from **both** sides: (1) a negative/exclusion-only narrow settlement is mathematically vacuous (`0 / 140,000` placements); (2) even a maximally narrowed non-`tu_tuc` Regime A subset (`59` units) violates `v3Runtime.js:211` `servedUnderDecision` on **`65 / 65` released Regime A units** (`58` `servedUnder: null` + `7` frozen `servedUnder`, `F-B1-07`), contradicts active `MDC-P2SETS/1#P2-KIAN`, `#P2-SISHA`, and `MDC-SUPCTX/1#SUP-ZONE`, splits against `67 / 67` prose-locked Regime B units, and violates `OD-INTERP-01/02` under direct `對宮` malefic clash. |

**Overall Gate Verdict:** **`APPROVE_BATCH1_WITH_MANDATORY_GUARDRAILS`** (`2` `BLOCKING` PR-A/B architecture locks `F-B1-01`, `F-B1-02`; `4` `HIGH` runtime predicate locks `F-B1-03`..`F-B1-06`; `2` `MEDIUM`/`LOW` count & phrasing corrections `F-B1-07`, `F-B1-08`; `1` `MEDIUM` PR A/B coupled-test checklist `F-B1-09`).

---

## 1. Independent Verification of Group 1 (`SCOPE-1`), Group 2 (`EX-1`), and Group 3 (`B3-ADJ-v1-016`)

### 1.1 Group 1 (`SCOPE-1`): **`CONCUR_NARROW` (`MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG`)**
1. **Exhaustive 12-Board Astronomical × `J2:553–847` Audit (`68 / 68` Solo-Gate Units — Zero Leaks):**
   - Using real engine casts (`normalizedChartCastOf`) across all `12` Tử Vi branch boards (`168` `majorStar × branchId` cells), we tested every astronomically possible co-host `X` on all `68` executable non-Mệnh `SCOPE-1` units (`33` `NM-S1-A` + `35` `NM-S1-B`):
     - **`67 / 68` units:** Every astronomically reachable co-host `X` is **either** explicitly guarded by an `and(same_palace(target, [host, X]), unresolved)` arm in `unit.condition` (`35` `NM-S1-B` units → `intrinsicResult === 'UNRESOLVED'`, never `DOES_NOT_APPLY`), **or** explicitly named in a dedicated co-host sub-clause inside `host`'s own `J2:553–847` palace entry (including multi-line entries `J2:618–619`, `634–635`, `646–647`, `649–650`, `651–652`, `672–673`, `803–804`, `820–821`, compound `廉貞武曲同` at `J2:643`, `如加破軍` at `J2:665`, and elided-`同` enumerations `巨門勞心` `J2:690`, `廉貞欠力` `J2:725`, `武曲少和` `J2:588`, `天同二三人` `J2:563`, `巨門加吉星` `J2:714`).
     - **`1 / 68` unit (`P2:pha_quan:dien_trach:1`, `J2:779`):** `unit.condition` is `host_stars('dien_trach', ['pha_quan'], 'exact')`, while `J2:779` (`破軍在子午宮守祖業榮昌… 紫微同… 廉貞同…`) omits `武曲同` (`Tỵ/Hợi`, branches `6, 12`). Inspection of `unit.exclusion.$.items[0]` confirms it encodes `{"op":"branch","target":"dien_trach","branchIds":[2,3,4,5,6,8,9,10,11,12]}`. On any co-hosted chart (`Sửu/Mùi` `Tử Vi`, `Mão/Dậu` `Liêm Trinh`, or `Tỵ/Hợi` `Vũ Khúc`), `current` returns `DOES_NOT_APPLY` while `ADD (SOLO_GATE_REMOVE)` returns `EXCLUDED` (`!== 'DOES_NOT_APPLY'`, which is why `'SCOPE-1'` became decisive!), **both** of which are determinate negatives because `J2:779`'s opening is explicitly restricted to `在子午宮` (where `Phá Quân` is astronomically always solo). Thus `0 / 68` units leak an unlisted co-host!
2. **`MDC-LEVELC/2` `derived_fallback`, `Mệnh`, `servedUnder`, and Prose Checks:**
   - **`MDC-LEVELC/2` `derived_fallback`:** Verified across all `1,354` released V3 records that **`0 / 168` major-star cells** carry both an explicit record and a derived record (`39 / 39` overlap cells are supporting stars; all `8` `MDC-LEVELC-MAJOR/1` cells have `explicit = 0`). Clearing `'SCOPE-1'` on non-Mệnh major-star `DOES_NOT_APPLY` triggers **`0`** `derived_fallback` evaluations (`F-B1-08`).
   - **`Mệnh` isolation:** Hard-gating on `NON_MENH_PALACES` (`target !== 'menh'`) and `!m3.units.has(unitId)` leaves all `14` M3 `Mệnh` `SCOPE-1` units + `P3:formation:phiem_thuy_dao_hoa:1` under `MDC-D8A/1#D8A-SOLO` (`AUTHORITY_V1`) completely untouched.
   - **`conditionVi` prose audit:** `76 / 77` non-Mệnh units explicitly state solo scope (`chính tinh duy nhất` / `đứng một mình` / `độc thủ`); the 77th (`P2:pha_quan:dien_trach:1`) explicitly states *"Phá Quân ở cung Điền Trạch tại Tý hoặc Ngọ (theo cách an sao, ở hai cung này Phá Quân không đồng cung chính tinh nào khác). Khi Phá Quân ở cung khác, câu này không áp dụng."* **`0 / 77` units require prose revision.**

### 1.2 Group 2 (`EX-1`): **`TIGHTEN` (`MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL`)**
1. **Complete AST Audit of All `135` `EX-1` Units (`1` M3 Mệnh + `134` Non-Mệnh P2):**
   - Verified `P2:liem_trinh:phuc_duc:1,3,4` (`p2ExecutionPlan.js:55` `pairLevelSuccessors`) are **not** in `v3-release.v1.json`.
   - Verified all **`12` non-Mệnh `EX-1` units containing `unresolved` or non-malefic operands inside an `EX-1`-scoped `exclusion` arm** (`P2:thien_luong:tai_bach:1` `D-04` `thien_khong`, `P2:thai_duong:tai_bach:1` `loc_ton`, `P2:thien_co:quan_loc:1` & `:2` `van_khuc`, `P2:thien_phu:quan_loc:1` & `P2:tu_vi:quan_loc:1` `dia_khong/dai_hao/tieu_hao`, `P2:pha_quan:tai_bach:1` & `:2` `thien_khong`, `P2:that_sat:phuc_duc:1`, `P2:thien_co:tat_ach:1`, `P2:thai_duong:no_boc:2`): in **100%** of those subtrees, the operand is conjoined as `and(<star_present>, {"op":"unresolved", ...})`. Whenever that operand fires without a deterministic host-palace malefic sibling, `current.result === 'UNRESOLVED'` (`base.unresolved.length > 0`), **never** `'EXCLUDED'`. When a deterministic host-palace malefic sibling *also* matches (`or(MATCH, UNRESOLVED) === MATCH`), the unit is already deterministically excluded by the host-palace malefic (`base.unresolved.length === 0`, `maskedUnresolved` only).
   - Verified `P2:vu_khuc:tat_ach:1` (`and(brightness(vu_khuc, ['H']), or(4_malefics_host, and(4_malefics_opposite, unresolved)))`): returns `EXCLUDED` only when `Vũ Khúc` is `Hãm` under `MDC-P2BR/1#P2-BR` **and** one of the 4 malefics is in `Tật Ách` (host palace); opposite-palace malefic returns `UNRESOLVED` and stays held.
   - **CRITICAL DUAL-ALTERNATIVE CATCH ON `P2:cu_mon:tu_tuc:2` (`F-B1-03`, `HIGH`):** `P2:cu_mon:tu_tuc:2` has **two** `EX-1` alternatives in `data.plan`: `$.items[0]` (`PAIR_LEVEL` on `加羊陀火鈴子少 / 加空劫全無`) **and** `$.items[2]` (`ENTRY_LEVEL` on `有吉星同二人` covering `ta_phu, huu_bat, van_xuong, van_khuc, thien_khoi, thien_viet, thien_ma`). Primary §2.1 & §2.5 `S1` rightly excludes `P2:cu_mon:tu_tuc:2`, **but** did not warn that `P2:cu_mon:tu_tuc:2` *also* carries a `PAIR_LEVEL` alternative — see mandatory predicate guard in `F-B1-03` below.
   - **Co-occurring conventions (`CO-1`, `DSP-12`, `DSP-64`, `EX-2`, `R-GRADE`):** Removing `'EX-1'` only mutates the `'EX-1'` element of `conventions[]`; `149` `CO-1+EX-1`, `21` `DSP-12+EX-1`, and `35` `DSP-64+EX-1` placements retain their co-occurring convention in `conventions[]` and remain fail-closed until authorized by their own contract.
   - **`MDC-LEVELC/2` negative-control preservation:** Settled outcomes keep `result === 'EXCLUDED'` (`!== 'DOES_NOT_APPLY'`), so `v3Runtime.js:456` (`res.result === 'DOES_NOT_APPLY'`) unconditionally blocks `derived_fallback`.

### 1.3 Group 3 (`B3-ADJ-v1-016`): **`CONCUR_REJECT` (Both Sides Challenged)**
1. **Challenge 1 — Could a "Negative / Exclusion-Only" Narrow Rule Survive?**
   - **No (`0` placements):** When `condition === NO_MATCH`, both `HOST_ONLY` and `HOST_PLUS_OPPOSITE` return `DOES_NOT_APPLY`. When a listed malefic is in the host palace, `or(MATCH, opposite_unresolved)` = `MATCH` (`EXCLUDED`) under both `HOST_ONLY` and `HOST_PLUS_OPPOSITE`. `B3-ADJ-v1-016` is decisive **100% exclusively** when a listed malefic sits in `對宮` (`xung chiếu`) while absent in the host palace (`0 / 140,000` negative/exclusion placements).
2. **Challenge 2 — Could a Maximally Narrowed Non-`tu_tuc` Regime A Subset Survive?**
   - Even after excluding all `5` `tu_tuc` Regime A units (`J2:601` `次看對宮有沖刑否`), `P2:thai_duong:quan_loc:1` (whose pinned `exclusionVi` explicitly says *"bản đọc giữ trạng thái chưa hiển thị công khai khi quy ước chưa có hiệu lực"*), and `P2:thien_tuong:huynh_de:1` (intra-unit `P2-SISHA` vs `B3-ADJ-v1-016` split-brain on `見`), the remaining `59` released Regime A units *(note: early Wave 4/5 prose on several Regime A units such as `P2:thien_dong:dien_trach:1`, `P2:thai_duong:phuc_duc:1`, `P2:thien_phu:phuc_duc:1` actually described engine host-only evaluation)* **still hard-fail three non-waivable invariants:**
     1. **Public Gateway `servedUnderDecision` Lock (`v3Runtime.js:211, 327-346`):** Every decisive Regime A placement evaluates to `APPLIES_UNDER_CONVENTION`. In the live post-successor V3 release, **`58 / 65` released Regime A units have `servedUnder: null` and `7 / 65` have frozen `servedUnder` digests lacking any `B3-ADJ-v1-016` key (`F-B1-07`)**. Under `INTERPRETATION_F_PUBLIC_GATEWAY.md`, **`0 / 65` units could be served** by an `AUTHORITY_V2.scope-008.json` decision without either illegally spoofing convention-free `APPLIES` or re-authoring and re-reviewing all `59` candidates under `b3-release-policy/3`.
     2. **Direct Doctrinal Contradiction with Active `AUTHORITY_V2` Contracts:** `MDC-P2SETS/1#P2-KIAN`, `MDC-P2SETS/1#P2-SISHA` (`AUTHORITY_V2.genesis.json`), and `MDC-SUPCTX/1#SUP-ZONE` (`AUTHORITY_V2.scope-002.json`) already rule `對宮 = UNRESOLVED` for bare `加/見` across `J2:553–847`, matching `67 / 67` Regime B units in the exact same chapters.
     3. **`OD-INTERP-01/02` Polarity Integrity:** Promoting `2,983` `對宮`-malefic-clash placements to positive `APPLIES` manufactures auspicious readings under direct 180° malefic clash. **`REJECT` stands unconditionally.**

---

## 2. Numbered Adversarial Findings (`F-B1-01` .. `F-B1-09`)

### `F-B1-01` (`BLOCKING` — PR A Prerequisite) — `OWNER-DELEGATION-2026-12-29` Not Registered in `delegatedDecision.js` + `OWNER_INSTRUCTION_URL` & 2-Commit `--no-ff` Ancestry Trap
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js:31-56,118-137`
  - `backend/src/knowledge/semantics/domainContracts/authorityV2.js:89,99-103,226`
  - `backend/src/knowledge/semantics/domainContracts/authority.js:62-76`
  - `scripts/trust/authority-v2-adapter.mjs:78-90,122-149`
- **Proof:**
  1. `DELEGATION_INSTRUCTIONS` in `delegatedDecision.js:31-56` currently registers only `OWNER-DELEGATION-2026-11-09`, `2026-12-06`, `2026-12-07`, and `2026-12-27`. Referencing `OWNER-DELEGATION-2026-12-29` (`OD-DEL-CARBON-PHASE10-01`) without appending its exact verbatim entry in `DELEGATION_INSTRUCTIONS` fails every Scope-008 delegated record with `DELEGATION_NOT_REGISTERED`.
  2. `parseV2ScopeExtension` (`authorityV2.js:89,101`) requires `ownerInstruction.url` in `AUTHORITY_V2.scope-008.json` to match `/^https:\/\/github\.com\/hptbee\/b3_tuvi\/(?:(?:pull|issues)\/[1-9]\d{0,9}#issuecomment-[1-9]\d{0,19}|pull\/[1-9]\d{0,9}#pullrequestreview-[1-9]\d{0,19})$/` (bare issue/PR URLs return `null` → `V2_SCOPE_EXTENSION_INVALID`).
  3. `trustedBaseProblems` (`authority.js:69-75`) reads `contract.docPath` and `specOf(contract).path` **at `record.reviewedCommit`**, while `delegatedRecordProblems` (`delegatedDecision.js:131-135`) verifies `analyses.primary.path` and `analyses.adversarial.path` on the trusted base, and `immutableHistory` (`authority-v2-adapter.mjs:78-90`) fatally locks any `v2/*.json` file that is edited across commits (`RECORD_HISTORY_CHANGED` / `SCOPE_EXTENSION_HISTORY_CHANGED`).
- **Mandatory Constraint:**
  - In PR A, register `OWNER-DELEGATION-2026-12-29` verbatim in `delegatedDecision.js` + `docs/planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md`, post the GitHub `#issuecomment-` audit-trail relay URL first, and use the proven **2-commit `--no-ff` merge topology** (`W11-4A` `#1157` precedent):
    - **Commit 1:** `docPath` + `spec.path` for `MDC-P2-SCOPE1/1` and `MDC-P2-EX1/1`, plus both committed primary (`a08c8096374f153ff`) and adversarial (`a6facc98296324262`) markdown files under `docs/planning/adoption/records-2026-12-29/`.
    - **Commit 2:** `AUTHORITY_V2.scope-008.json` (introduced once, never edited in a Commit 3), `P2-SCOPE1.ai-delegated.v2.json` and `P2-EX1.ai-delegated.v2.json` with `"reviewedCommit": "<Commit 1 full 40-char SHA>"`, append-only `adoptionPins.v2.json`, `contracts.js`, `authorityV2.js`, `v3Inputs.js`, capability-gated runtime wiring, and tests. **Merge PR A strictly with `--no-ff` (`Create a merge commit`), NEVER squash or rebase.**

---

### `F-B1-02` (`BLOCKING` — Runtime Architecture) — Static Import Firewall in `domainContractsTrust.test.mjs` Forbids Importing `domainContractBatch.js` Outside `crossWave.js` & Locks `v3Runtime.js` Imports
- **Citations:**
  - `backend/test/domainContractsTrust.test.mjs:315,346-353,424-431,460-461`
  - `backend/src/knowledge/v3Release/v3Runtime.js:255-274,283-287`
  - `backend/src/knowledge/v3Release/v3Execution.js:230-237,682-699`
- **Proof:**
  1. `domainContractsTrust.test.mjs:460-461` enforces `files.filter(f => /domainContractBatch/.test(code(f)) && rel(f) !== BATCH) === [CROSS]` (`crossWave.js` ONLY) and pins exact `domainContracts/*` import specifiers on both `v3Runtime.js` (`lines 424-431`) and `v3Execution.js` (`lines 346-353`). Importing `domainContractBatch.js` into `v3Execution.js` (to handle `REF001`'s `P2:that_sat:thien_di:5`) or importing `contracts.js` into `v3Runtime.js` immediately fails `domainContractsTrust.test.mjs`.
  2. Furthermore, changing `v3Runtime.js:257` (`if ([...authorized.values()].some(r => r.servedUnder))`) to `if (authorized.size > 0)` triggers `V3_BOOT_ERROR:AUTHORITY_V1_UNAVAILABLE` (`readinessStatus() === 'degraded'`) in synthetic undeclared-only / Git-less runtime tests, and routing `REF001` through `domainContractChartGuards` when `calendarCertainty` is omitted breaks direct `executor(chart, PILOT_UNIT_ID)` unit tests (`CALENDAR_CERTAINTY_UNKNOWN`).
- **Mandatory Constraint:**
  - Keep `v3Runtime.js` imports and `line 257` (`some(r => r.servedUnder)`) untouched!
  - Inside `v3Execution.js` (which *already* imports `DK`, `activeDecisions`, `inspectAuthority`, `COMBINED_AUTHORITY_MODE`, `createP2Integration`, and `evaluateP2CrossWaveCells`):
    - Compute `const p2NegSettleActive = Boolean(capReport && OWNER_MODES.has(capReport.mode) && capReport.adopted === true && capReport.simulated === false && (capActive.has(DK.P2_SCOPE1_LISTED_PAIR_NEG) || capActive.has(DK.P2_EX1_ENTRY_TAIL_EXCL)));`
    - When `calendarCertainty === 'COMPUTED' && p2NegSettleActive`:
      - For `REF001_EXECUTED_SET`: evaluate through a lazily built `{ registries: [createP2Integration(ref001)], cells: ref001Cells }` via `runCrossWave(..., { calendarCertainty, capability })` (falling back to `evaluateV3Batch(ref001, prepared.handle)` whenever `!p2NegSettleActive || calendarCertainty !== 'COMPUTED'`).
      - For `PALACE_FAMILY_UNIT_SET` and non-Mệnh major P2 `families` (`TAI_BACH`, `QUAN_LOC`): pass `{ calendarCertainty, capability }` to `runCrossWave` even when `underDecision === false` (`servedUnder: null`), while **never** allowing `underDecision === false` to serve a positive `APPLIES_UNDER_CONVENTION` (`v3Runtime.js:341` already enforces `actual.result === 'APPLIES'` for `servedUnder: null`, and `domainContractBatch.js` must only apply Scope-008 clearance on `DOES_NOT_APPLY` / `EXCLUDED`).

---

### `F-B1-03` (`HIGH` — `EX-1` Correctness) — Dual-Alternative Trap on `P2:cu_mon:tu_tuc:2` (`PAIR_LEVEL` + `ENTRY_LEVEL` on the Same Unit)
- **Citations:**
  - `docs/knowledge/research/juan2-palace/tu-tuc-cm2-packet/tu-tuc-cm2-units.json` (`P2:cu_mon:tu_tuc:2`, `J2:617`)
  - `backend/src/knowledge/semantics/interpretationV3/p2ExecutionPlan.js:54-88`
  - Primary Analysis §2.1 Sub-class 3 & §2.5 `S1`
- **Proof:**
  - Executed inspection of `P2:cu_mon:tu_tuc:2`'s compiled `data.plan` proved it carries **two** `ADMISSIBLE` `EX-1` alternatives:
    1. `path: "$.items[0]"`, `alternative: "PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tails 加羊陀火鈴子少 / 加空劫全無 do not reach the 天機同 clause)"`
    2. `path: "$.items[2]"`, `alternative: "ENTRY_LEVEL (有吉星同二人 read as a limb of the whole Cự Môn entry, not of the 天機同 pair: a competing count beside 一人, never netted, UNRESOLVED instead of EXCLUDED)"`
  - When `Cự Môn + Thiên Cơ` occupy `Tử Tức` alongside a `P2-JI` benefic (`Tả Phù`, `Hữu Bật`, `Văn Xương`, `Văn Khúc`, `Thiên Khôi`, `Thiên Việt`, or `Thiên Mã`) and **0** malefics, `current.result === 'EXCLUDED'` and `conventions === ['EX-1']` solely because of `$.items[2]` (`ENTRY_LEVEL`). Any unit-level check of the form `plan.some(e => e.id === 'EX-1' && ['PAIR_LEVEL','NO_TAIL'].includes(altName(e.alternative)))` evaluates **`true`** on `P2:cu_mon:tu_tuc:2` (due to `$.items[0]`) and **illegally clears `'EX-1'` on the competing benefic child-count clause!**
- **Mandatory Constraint:**
  - The `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` runtime predicate MUST check **both** unit-level and per-check conditions on `core.alternativeChecks`:
    1. `!allEx1Checks.some(c => altName(c.alternative) === 'ENTRY_LEVEL')` (wholly excluding `ENTRY_LEVEL`-alternative competing-count units such as `P2:cu_mon:tu_tuc:2`, matching `S1` and `leftUnresolved`); AND
    2. `decisiveEx1Checks.length > 0 && decisiveEx1Checks.every(c => c.side === 'exclusion' && (altName(c.alternative) === 'PAIR_LEVEL' || altName(c.alternative) === 'NO_TAIL'))`.

---

### `F-B1-04` (`HIGH` — Runtime Predicate) — `unit.binding.school` Is `null` Across All 4 Non-Mệnh P2 Families; Must Gate via `isJ2BoundUnit(unit)` + `chartRef.schoolId`
- **Citations:**
  - `backend/src/knowledge/semantics/domainContracts/d1Brightness.js:353-376` (`isJ2BoundUnit`)
  - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:140-143,840`
  - `backend/src/engine/schoolProfile.js` (`DEFAULT_SCHOOL.id === 'vn-tam-hop-default'`)
- **Proof:**
  - Executed inspection of compiled `/3` units across `REF001` (`P2:that_sat:thien_di:5`), `TAI_BACH`, `PALACE_FAMILY`, and `QUAN_LOC` showed `unit.binding.school === null` (`schoolBindingStatus: "UNSPECIFIED_IN_PACKET"`) on **100%** of units, while `isJ2BoundUnit(unit)` returned `true` on **`136 / 136`** executable non-Mệnh `SCOPE-1` / `EX-1` units (`fail: []`). Checking `unit.binding?.school === 'toan_thu'` or `chartRef?.schoolId === 'toan_thu'` would match **`0`** units/charts!
- **Mandatory Constraint:**
  - Gate school/source eligibility for both `MDC-P2-SCOPE1/1` and `MDC-P2-EX1/1` strictly on:
    `isJ2BoundUnit(unit) && ctx.chartRef?.schoolId === DEFAULT_SCHOOL.id && MAJOR_STAR_SET.has(hostStarId) && NON_MENH_PALACE_SET.has(targetPalaceId) && !ctx.m3.units.has(unit.unitId)`.

---

### `F-B1-05` (`HIGH` — `L-10` Multi-Profile & `notComputable` Edge Cases) — `mergeProfiles` Non-Positive Convention Union & `alternativeMissing: true` Disclosure Handling
- **Citations:**
  - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:116-126,851-899`
  - `backend/src/knowledge/semantics/interpretationV3/p2ExecutionPlan.js:85-97`
  - `backend/src/knowledge/semantics/interpretationV3/applicability.js:625-626`
- **Proof:**
  1. **Multi-profile `L-10` (`MDC-D3/1#L-10`) convention union:** In `domainContractBatch.js:120`, `mergeProfiles` executes `if (cls(first) !== 'POSITIVE') return { agree: true, merged: first, byProfile };`, copying `conventions` and `alternativeChecks` from `runs[0]` (`quanshu-ming-w1-ai`) only! On an `L-10` unit where all 5 Tứ Hóa profiles return `EXCLUDED`, if Profile 0 had `conventions: ['EX-1']` while Profile 2 (`t1-tan-bien-8-23`) had `conventions: ['CO-1', 'EX-1']` (because `Hóa Kỵ` landed in an unlifted `CO-1` arm under Profile 2), clearing `'EX-1'` on `runs[0]` alone would drop `'CO-1'` and falsely mark the unit convention-free!
  2. **`uncomputableAlternatives` disclosure rows (`alternativeMissing: true`):** All `68` executable `SCOPE-1` units carry `'SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)'` in `notComputable[]`, and `P2:thien_dong:phu_the:1` carries `'EX-1 (J2:506 四殺 count gradation...)'` in `notComputable[]`. `applicability.js:626` pushes these into `base.uncomputableAlternatives` with `alternativeMissing: true` and `reasonCode: 'P2_ALTERNATIVE_NOT_COMPUTABLE'`. Refusing all `uncomputableAlternatives` without checking `u.alternativeMissing !== true` would block all `68` `SCOPE-1` units and `P2:thien_dong:phu_the:1`; ignoring `u.alternativeMissing === false` would fail open on broken/unbound recorded alternatives (`AMBIGUOUS_P2_ALTERNATIVE_BINDING` / `ALTERNATIVE_RESOURCE_LIMIT`).
- **Mandatory Constraint:**
  1. On `l10` evaluations in `p2PendingOutcome`, apply `SCOPE-1` / `EX-1` clearance **per profile run across all `uniqueRuns`** first, and set `conventions = [...new Set(settledRuns.flatMap(r => r.conventions))].sort()`, so a convention remaining in *any* Tứ Hóa profile stays in `conventions`!
  2. Fail closed if `core.uncomputableAlternatives.some(u => u.convention === cid && u.alternativeMissing !== true)`, while permitting `u.alternativeMissing === true` non-executable disclosures.
  3. Also require `core.errors.length === 0 && core.unresolved.length === 0 && meta.reasons.length === 0 && meta.flags.length === 0 && ctx.calendarCertainty === 'COMPUTED' && ctx.inventory?.complete === true`.

---

### `F-B1-06` (`HIGH` — `servedUnder` & `isConventionFreeNeg` Invariant) — Preserve `meta.decisions` Untouched on `p2PendingOutcome` & Emit Valid `domainContracts` Metadata
- **Citations:**
  - `backend/src/knowledge/v3Release/v3Runtime.js:204-212,289-295,327-346`
  - `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js:870-899,947-949`
- **Proof:**
  - `58` released `SCOPE-1` units (`44` non-Mệnh + `14` Mệnh) and `72` released `EX-1` units already carry digest-pinned `servedUnder.decisions` (`P2-BR`, `P2-SETS`, `L-10`, etc.), while `32` `SCOPE-1` (`+1` note-only `P2:that_sat:huynh_de:1`) and `62` released `EX-1` units have `servedUnder: null`.
  - If `DK.P2_SCOPE1_LISTED_PAIR_NEG` or `DK.P2_EX1_ENTRY_TAIL_EXCL` is ever added to `meta.decisions` via `finishDecisions` on a `POSITIVE` (`APPLIES_UNDER_CONVENTION`) run, `servedUnderDecision` (`v3Runtime.js:211` `sortedEqual(meta.decisions, declared.decisions)`) returns `false` and **breaks already-clean released readings into `not_evaluable`**.
  - Conversely, on `DOES_NOT_APPLY` / `EXCLUDED` of a `released.servedUnder != null` unit, `isConventionFreeNeg` (`v3Runtime.js:291-293`) checks `actual.domainContracts.authorityMode === capReport.mode && actual.domainContracts.adopted === true && actual.domainContracts.simulated === false`, and `isCleanFallbackNeg` (`line 295`) checks `!(actual.domainContracts?.flags?.length) && !(actual.domainContracts?.reasons?.length)`.
- **Mandatory Constraint:**
  - **Never** add `DK.P2_SCOPE1_LISTED_PAIR_NEG` or `DK.P2_EX1_ENTRY_TAIL_EXCL` to `P2_REACHABLE_DECISION_KEYS`, `V3_DECISION_FOR_BLOCKER`, or `meta.decisions` on `POSITIVE` (`APPLIES` / `APPLIES_UNDER_CONVENTION`) outcomes.
  - Record negative/exclusion convention clearance under `meta.details.p2ConventionSettlement = { cleared: [...], keys: [...] }` (keeping `meta.flags = []`, `meta.reasons = []`, `meta.authorityMode = ctx.mode`, `meta.adopted = true`, `meta.simulated = false`), with `0` edits to `v3-release.v1.json` or `ai-release-ledger.json`.

---

### `F-B1-07` (`LOW` — Exact Unit & `servedUnder` Counts) — Three Minor Unit/Sub-Class Count Corrections to Record Accurately in Contract Docs
- **Executed Verification Against Live `v3-release.v1.json` (`ef5ae03d`):**
  1. **`EX-1` non-Mệnh sub-classes (`134` non-Mệnh = `133` released + `1` withheld `P2:cu_mon:tu_tuc:1`):**
     - `NM-EX1-PAIR` (`PAIR_LEVEL` only): **`113` released + `1` withheld = `114` units** (`118` `PAIR_LEVEL` rows), not `114 + 1 = 115`.
     - `NM-EX1-NOTAIL` (`NO_TAIL` only): **`2` released units** (`P2:that_sat:thien_di:5`, `P2:thien_dong:phu_the:1`).
     - `NM-EX1-COMPETING-COUNT` (`PAIR_LEVEL` + `ENTRY_LEVEL`): **`1` released unit** (`P2:cu_mon:tu_tuc:2`, `1` `PAIR_LEVEL` row + `1` `ENTRY_LEVEL` row).
     - `NM-EX1-NOTEONLY` (`0` executable `EX-1` alternatives: `14` `notComputable`-only + `3` node-tag-only `P2:tham_lang:quan_loc:1`, `P2:cu_mon:quan_loc:1`, `P2:liem_trinh:tai_bach:1`): **`17` released units**, not `16`.
     - Total eligible released non-Mệnh `EX-1` units (with `P2:cu_mon:tu_tuc:2` excluded): **`115`** (`113 + 2`), not `116`.
  2. **`B3-ADJ-v1-016` post-successor `servedUnder` split (`140` released = `74` `servedUnder != null` + `66` `servedUnder: null`):**
     - Regime A (`65` released + `1` withheld): **`7`** `servedUnder != null`, **`58`** `servedUnder: null` (Primary §3.1/§3.4 cited pre-successor `26` / `39`).
     - Regime B (`67` released): **`59`** `servedUnder != null`, **`8`** `servedUnder: null` (Primary §3.1 cited `42` / `25`).
     - Regime C (`8` released): **`8`** `servedUnder != null`, **`0`** `servedUnder: null`.
  3. **`SCOPE-1` `P2:that_sat:huynh_de:1`:** Carries `SCOPE-1` only in a raw research note (`0` `SCOPE-1` entries in `conventions[]`, `alternatives[]`, `notComputable[]`, or compiled `data.plan`), so compiled `data.plan` touches **`90`** V3 units (`14` M3 Mệnh + `76` non-Mệnh = `68` executable `ADD` + `8` `notComputable`-only; `58` `servedUnder != null`, `32` `servedUnder: null`), plus `1` raw-note-only `P2:that_sat:huynh_de:1` (`servedUnder: null`) = `91`.

---

### `F-B1-08` (`LOW` — Factual Phrasing Correction) — `MDC-P2-SCOPE1/1` Triggers `0` `MDC-LEVELC/2` `derived_fallback` Placements
- **Citations:** `v3Runtime.js:76-82,453-460`; `DECISION_CONTRACT_MDC_LEVELC_2.md:27-35`; `DECISION_CONTRACT_LEVELC_MAJOR.md:10-17`; Primary Analysis §4.2
- **Proof:** Primary §4.2 wrote that `MDC-P2-SCOPE1/1` settles `19,266` `not_evaluable` placements *"to determinate `no_applicable` or `MDC-LEVELC/2` fallback where eligible"*. Executed cell audit across all `1,354` released records confirmed **`0 / 168` major-star cells** have both an explicit and a derived record (`39 / 39` overlap cells are supporting stars; all `8` `MDC-LEVELC-MAJOR/1` cells have `explicit = 0`), and paired Tết 2027 replay confirmed `derivedFallbackFires === 0`. Contract prose for `MDC-P2-SCOPE1/1` must state **`0` `derived_fallback` activations** (`not_evaluable -> no_applicable` or `released_with_undetermined_peers -> clean_released` only).

---

### `F-B1-09` (`MEDIUM` — PR A / PR B Coupled Pin & Test Checklist) — Exact Files Requiring Lockstep Updates Across PR A and PR B
- **PR A (Adoption + Inert Capability-Gated Runtime Wiring — `V3_DOMAIN_AUTHORITY_V2_BASE` & `PUBLISHED_DOMAIN_AUTHORITY_V2_BASE` UNCHANGED at `cef7ab00...`):**
  1. `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js` (append `OWNER-DELEGATION-2026-12-29` verbatim) + `docs/planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md`.
  2. `docs/planning/adoption/contracts-2026-12-29/` (new frozen `.md` contracts + `.v1.json` decision specs for `MDC-P2-SCOPE1/1` and `MDC-P2-EX1/1`) + `docs/planning/adoption/records-2026-12-29/` (paired primary & adversarial `.md` analyses) — **committed in Commit 1 of PR A**.
  3. `docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json`, `P2-SCOPE1.ai-delegated.v2.json`, `P2-EX1.ai-delegated.v2.json` (`reviewedCommit = <Commit 1 SHA>`), and append-only `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` (`31 -> 33` pins) — **committed once in Commit 2 of PR A**.
  4. `backend/src/knowledge/semantics/domainContracts/contracts.js` (`MDC-P2-SCOPE1/1`, `MDC-P2-EX1/1`, `DK.P2_SCOPE1_LISTED_PAIR_NEG`, `DK.P2_EX1_ENTRY_TAIL_EXCL`).
  5. **Both** scope-extension pin arrays in lockstep: `V2_SCOPE_EXTENSIONS` in `authorityV2.js:82` **AND** `V3_V2_SCOPE_EXTENSIONS` in `v3Inputs.js:2377`.
  6. Capability-gated runtime clearance in `domainContractBatch.js` + `v3Execution.js` (`0` drift at current base `cef7ab00` so `phase10aBaselineAndTet2027.test.mjs` stays green during PR A!).
  7. Coupled authority/extension pin tests (`#1157` precedent): `backend/test/d2d4d7AdoptionReadiness.test.mjs`, `backend/test/domainAuthorityV2.test.mjs`, `backend/test/domainAuthorityV2Records.test.mjs`, `backend/test/domainAuthorityV2ScopeExtension.test.mjs`, `backend/test/domainAuthorityV2Wiring.test.mjs`, `backend/test/ownerWave5DecisionPackage.test.mjs` (`line 322` currently asserts `AUTHORITY_V2.scope-008.json` does not exist — advance guard to `scope-009.json`!), `docs/planning/adoption/.../verify.mjs`, `scripts/planning/build-chinhtinh-coverage.mjs`, plus dedicated `scope008Batch1Scope1Ex1.test.mjs` registered in `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md`.
- **PR B (Post-Merge Base-Move Only — after PR A merges via `--no-ff` to `origin/main`):**
  1. Advance **both** `V3_DOMAIN_AUTHORITY_V2_BASE` in `backend/src/knowledge/v3Release/v3Runtime.js:73` **AND** `PUBLISHED_DOMAIN_AUTHORITY_V2_BASE` in `backend/src/knowledge/semantics/domainContracts/publishedAuthority.js:25` to PR A's 40-char `--no-ff` merge SHA on `origin/main`.
  2. Update literal base-SHA assertions (`#1158` `f85d83b2` precedent): `backend/test/domainContractsTrust.test.mjs:453`, `scripts/research/validate-cross-school-disputes.mjs:316`, `backend/test/v3DomainServed.integration.test.mjs` (`69 -> 71` V2 decisions), `backend/test/domainAuthorityV2*.test.mjs`, `backend/test/domainAuthorityHistoryRegression.test.mjs`, `backend/test/p2Batch{E,F,G,H}Served.integration.test.mjs`, `backend/test/p2Decisions2Served.integration.test.mjs`, `backend/test/p2PalaceBrightness.test.mjs`, `backend/test/v3WaveRelease.integration.test.mjs`, `backend/test/wave16CalendarAndRuntimeIntegration.test.mjs`, `backend/test/anti3TrungChau60Adversarial.test.mjs`, `backend/test/anti3Wave4BaselineAndPublicIsolation.test.mjs`, and regenerate `docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md` if checked by CI/tests. *(Note: `phase10aBaselineAndTet2027.test.mjs` verifies the frozen JSON snapshots and requires `0` mutation of frozen Phase 10A baseline artifacts.)*

---

## 3. Executed Witness Verification Matrix (Mandatory Regression Witnesses for PR A / PR B)

We executed an in-memory paired simulation of `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` + `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` (with `B3-ADJ-v1-016` kept fail-closed and `F-B1-03`..`F-B1-06` enforced) across all **`624` Tết Đinh Mùi 2027 priority birth inputs (`8,736` occupied major-star placements, `2027-01-30`..`2027-02-11` UTC+7)**:
- **Executed Tết 2027 Paired Transitions (`8,736` placements):**
  - `not_evaluable -> no_applicable`: **`1,520`** (`3,782 -> 2,262` unknowns = **`-40.19%` Tết 2027 unknown reduction** from Batch 1 alone!)
  - `released_with_undetermined_peers -> clean`: **`+76`** (`1,324 -> 1,400` clean placements; `234 -> 158` `undet_peer`)
  - `clean -> clean`: **`1,324 / 1,324` (`cleanLosses === 0`)**
  - `not_evaluable -> released_with_undetermined_peers`: **`0`** (passes `unknownsNotShiftedToUnresolvedPeers === true`)
  - `derived_fallback` firings: **`0`** (`derivedFallbackFires === 0`)

PR A / PR B tests MUST pin at least the following **8 deterministic witness checks**:
1. **`W-S1-POS-PEER` (Listed Co-Host Peer Promotion to Clean Reading — Tết 2027 Witness):**
   - Input: `2027-01-30 01:00 UTC+7, gender: 1` (`23/12 Bính Ngọ`, Giờ Sửu), selection `{ starId: 'tu_vi', palaceId: 'tai_bach' }` (`Tử Vi + Thiên Phủ` co-hosted at `Tài Bạch`).
   - Before: `availability: 'released', undetermined: true` (`P2:tu_vi:tai_bach:1` served, poisoned by undetermined solo peer `P2:tu_vi:tai_bach:2` `CONVENTION:SCOPE-1`).
   - After: `availability: 'released', undetermined: false` (`P2:tu_vi:tai_bach:1` served cleanly; `P2:tu_vi:tai_bach:2` settles convention-free `DOES_NOT_APPLY`). *(Same on `2027-01-30 00:00, gender: 1` `{ starId: 'tu_vi', palaceId: 'tat_ach' }` → `P2:tu_vi:tat_ach:2` clean, and `2027-01-30 19:00, gender: 1` `{ starId: 'thien_phu', palaceId: 'no_boc' }` → `P2:thien_phu:no_boc:2` clean.)*
2. **`W-S1-NEG-NOAPP` (Listed Co-Host Without Released Pair Peer Settles `no_applicable` — Tết 2027 Witness):**
   - Input: `2027-01-30 00:00 UTC+7, gender: 1`, selection `{ starId: 'thien_tuong', palaceId: 'huynh_de' }` (`Thiên Tướng + Liêm Trinh` at `Huynh Đệ`, `J2:564` explicitly lists `廉貞同二人`).
   - Before: `availability: 'not_evaluable'` (`P2:thien_tuong:huynh_de:1` `CONVENTION:SCOPE-1`).
   - After: `availability: 'no_applicable', undetermined: false`.
3. **`W-S1-HOLD-UNLISTED` (Unlisted Co-Host `NM-S1-B` Must Stay `not_evaluable` / `UNRESOLVED`):**
   - Witness chart where `Tử Vi + Thất Sát` co-host `Phu Thê` (`P2:tu_vi:phu_the:1`, `J2:577` omits `七殺同`) or `Tử Vi + Tham Lang` co-host `Tài Bạch` (`P2:tu_vi:tai_bach:2` on `tu_vi`, `J2:634` omits `貪狼同`): `intrinsicResult === 'UNRESOLVED'` → MUST remain `not_evaluable` (or `undetermined: true` if a peer applies), NEVER `no_applicable`.
4. **`W-S1-HOLD-MENH` (`Mệnh` `MDC-D8A/1#D8A-SOLO` Isolation):**
   - Witness chart where `Phá Quân + Tử Vi` (or `Vũ Khúc + Thiên Phủ`) co-host `Mệnh` (`P2M3:pha_quan:menh:02` / `P2M3:vu_khuc:menh:02`): MUST remain `UNRESOLVED` (`CONVENTION_OPEN:SCOPE-1`).
5. **`W-EX1-EXCL-NOAPP` (Own-Entry Adverse Tail in Host Palace Settles `EXCLUDED` / `no_applicable`, Zero `derived_fallback` — Tết 2027 Witness):**
   - Input: `2027-01-30 00:00 UTC+7, gender: 1`, selection `{ starId: 'pha_quan', palaceId: 'no_boc' }` (`Phá Quân` solo + `Kình Dương` in `Nô Bộc`, `P2:pha_quan:no_boc:1`) and `2027-01-30 07:00 UTC+7, gender: 1` `{ starId: 'that_sat', palaceId: 'tu_tuc' }` (`Thất Sát` solo + `Kình Dương` in `Tử Tức`, `P2:that_sat:tu_tuc:1`).
   - Before: `availability: 'not_evaluable'`.
   - After: `availability: 'no_applicable', undetermined: false, interpretations: []` (`derived_fallback` strictly blocked).
6. **`W-EX1-HOLD-CM2` (`P2:cu_mon:tu_tuc:2` Dual-Alternative Guard — `F-B1-03` Regression Test):**
   - Chart with `Cự Môn + Thiên Cơ` + a `P2-JI` benefic (`Tả Phù` / `Văn Xương`) at `Tử Tức` and `0` malefics: `P2:cu_mon:tu_tuc:2` evaluates `intrinsicResult === 'EXCLUDED'` with `conventions: ['EX-1']` via its `ENTRY_LEVEL` (`有吉星同二人`) alternative → MUST remain **`not_evaluable` (`conventions: ['EX-1']` NOT cleared)**.
7. **`W-EX1-HOLD-UNRES-AND-CO1` (`D-04` `Thiên Không` & Co-Occurring `CO-1` Stay Fail-Closed):**
   - (a) `P2:thien_luong:tai_bach:1` with `Thiên Không` in `Tài Bạch` and `0` of the 6 malefics → `intrinsicResult === 'UNRESOLVED'` → stays `not_evaluable`.
   - (b) `P2:tu_vi:quan_loc:1` with `Địa Không` in `Quan Lộc` (decisive `['CO-1', 'EX-1']`) → `'EX-1'` clears, `'CO-1'` remains → stays `not_evaluable` until `CO-1` is authorized.
8. **`W-ADJ016-HOLD-OPPOSITE` (`B3-ADJ-v1-016` Opposite-Palace Malefic Remains Fail-Closed Across Regime A & B):**
   - Chart where `Thiên Cơ` is solo at `Tài Bạch` (`P2:thien_co:tai_bach:1`, Regime A) or `Vũ Khúc` at `Tử Tức` (`P2:vu_khuc:tu_tuc:1`, Regime A, `J2:601`) with `Kình Dương` in `對宮` (`Phúc Đức` / `Điền Trạch`) and `0` malefics in host palace → MUST remain `not_evaluable` (`conventions: ['B3-ADJ-v1-016']`), never served as `APPLIES`.
