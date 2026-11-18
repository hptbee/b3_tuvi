# Adversarial Source & Domain Review: Supporting Operand Sets (`MDC-SUPSET/1`)

- **Reviewer Role:** Independent AI Adversarial Domain Reviewer (`gemini-4-carbon-medium`)
- **Notice:** Independent adversarial technical analysis only — **not** an Owner decision, **not** a human review, **not** editorial release (`RELEASE_GOVERNANCE_V2.md`), and clears **no** source/rights gate.
- **Baseline:** `origin/main` `e7b56d3bb8078720c29eeb22b4769848d7ce2476`
- **Reviewed Package:** [SUPPORTING_DECISION_CONTRACT_SUPSET.md](SUPPORTING_DECISION_CONTRACT_SUPSET.md) (`b00a1cc0...`) & [supporting-set-decisions.v1.draft.json](supporting-set-decisions.v1.draft.json) (`cb841478...`) & `supSet.js`

## 1. Adversarial Attacks & Findings

### Attack 1 — Self-Match Bypass on Host & Co-Host Supporting Stars (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_ma`, `hoa_tinh`, `linh_tinh`)
- **Attack:** In `J2:625` (`文昌三人，加吉星更多`), `J2:730` (`右弼...`), `J2:807` (`左輔加吉星...`), or `J2:593` (`文曲相生會太陰諸吉星諧老`), if `hostStarId` is a member of `JI-B'`, does `evalSupSetMatch` accidentally count the star itself (or its joint co-host `cohostStarIds`)?
- **Verification (`supSet.js:91-211`):** Both `JI-B'`, wider-arm `SUPSET_JI_WIDER_ARM_UNRESOLVED`, `SUPSET_SISHA`, and `SUPSET_SHA_WIDER_ARM_UNRESOLVED` explicitly filter out `excluded = new Set([hostStarId, ...(cohostStarIds ?? [])])` before checking `hostStars`, `oppositeStars`, and `tamPhuongStars`. Even for `loc_ton` (`SUPSET_JI_WIDER_ARM_UNRESOLVED`), `loc_ton` itself is excluded on `loc_ton` host units so `loc_ton` never triggers `JI_WIDER_ARM_UNRESOLVED` against itself!
- **Verdict:** **PASS.** Note every cohort on a member/wider-arm star should carry `selfExclusionDisclosure` for transparency.

### Attack 2 — Prerequisite Closure Verification (`SUP-ZONE` & `SUP-SISHA`)
- **Attack:** Could adopting `MDC-SUPSET/1` without `MDC-SUPCTX/1#SUP-ZONE` allow `supSet.js` to evaluate `加`/`見`/`會` tails without zone rules?
- **Verification (`contracts.js:250-254, 324-331` & `supSet.js:53-57, 68-89`):** `closeDecisions()` drops `SUP-JI` and `SUP-SISHA` unless `MDC-SUPCTX/1#SUP-ZONE` is active, and drops `SUP-SHA` unless `SUP-SISHA` is active. `checkSupSetGate()` and `evalSupSetMatch()` independently enforce the full prerequisite closure and fail closed `P2_DECISION_NOT_ACTIVE:...`.
- **Verdict:** **PASS.** Adopting `MDC-SUPSET/1` alone yields strictly `0` unlocked units.

### Attack 3 — `NO_MATCH` vs `UNRESOLVED` on Wider Arms & Opposite/三方 Zones (`#727` Regression Check)
- **Attack:** Wave 12 surfaced `SUPSET-BUG-01..05` (wider-arm pinyin mismatch `zi_wei` vs `tu_vi`, opposite/三方 `NO_MATCH` leaks, `softening` tail exclusion risk on adverse bases). Confirm the contract and `supSet.js` preserve `UNRESOLVED` for wider arms (`loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am`; `that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat`), opposite/三方 presence, and never soften-hide adverse base prose.
- **Verification:** `SUPSET.ai-delegated.draft.json` and `supSet.js:32-45` use canonical B3 IDs (`loc_ton`, `tu_vi`, `thien_phu`, `thai_duong`, `thai_am` and `that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat`). In `supportingPendingEval.js:79-107`, `softening` returns `EXCLUDED` (`SUPSET_SOFTENING_TAIL_IN_HOST`) for the unmodified base sub-variant while the softening clause remains disclosed, and `negative` without wider-arm returns `NO_MATCH`.
- **Verdict:** **PASS** (all Wave 12 `SUPSET-BUG-01..05` findings confirmed resolved in code and draft specs).

### Attack 4 — Misleading Stale Status Line in `DECISION_MEMO.md:3` (`S9-12`)
- **Finding:** `MDC-SUPSET/DECISION_MEMO.md` line 3 claimed `not registered in contracts.js` even though `contracts.js:248-254` already holds the staged `INERT` contract spec. Reconciled in Wave 15 so `DECISION_MEMO.md:3` states `staged contractSpec wired in contracts.js; INERT / not in AUTHORITY_V2.genesis.json or V2_SCOPE_EXTENSIONS`.
- **Contract Mutation Check:** Zero edits made to hash-pinned `SUPPORTING_DECISION_CONTRACT_SUPSET.md` or `supporting-set-decisions.v1.draft.json`.

## 2. Final Adversarial Disposition
- **Overall Verdict:** `ACCEPT_WITH_NOTES_INERT` (`S1–S3` verified fail-closed with mandatory host/co-host self-exclusion). Contract stays **`INERT`** pending Owner instruction + `AUTHORITY_V2` scope extension + pins.
