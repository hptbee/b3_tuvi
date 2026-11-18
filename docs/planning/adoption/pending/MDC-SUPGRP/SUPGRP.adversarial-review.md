# Adversarial Source & Domain Review: Supporting Pair/Group Co-Host Attribution (`MDC-SUPGRP/1`)

- **Reviewer Role:** Independent AI Adversarial Domain Reviewer (`gemini-4-carbon-medium`)
- **Notice:** Independent adversarial technical analysis only — **not** an Owner decision, **not** a human review, **not** editorial release (`RELEASE_GOVERNANCE_V2.md`), and clears **no** source/rights gate.
- **Baseline:** `origin/main` `e7b56d3bb8078720c29eeb22b4769848d7ce2476`
- **Reviewed Package:** [SUPPORTING_DECISION_CONTRACT_SUPGRP.md](SUPPORTING_DECISION_CONTRACT_SUPGRP.md) (`1f764c7e...`) & [supporting-group-decisions.v1.draft.json](supporting-group-decisions.v1.draft.json) (`1561d92a...`) & `supGrp.js`

## 1. Adversarial Attacks & Findings

### Attack 1 — Single-Star False-Positive Leakage on `JOINT` Clauses
- **Attack:** Could an author split `左輔右弼諧老` (`J2:595`), `左輔右弼，諸宮富足` (`J2:655`), or `文昌文曲諸宮皆有三人` (`J2:568`) so that a chart holding only `Tả Phù` in Phu Thê emits the joint reading?
- **Verification (`supGrp.js:59-89`):** `evalSupGrpCohost` rejects non-2-star arrays (`INVALID_GROUP_OPERAND`), duplicate star IDs (`DUPLICATE_GROUP_STAR`), host-not-in-pair mismatches (`HOST_NOT_IN_GROUP_PAIR`), and returns `NO_MATCH` (`COHOST_PAIR_INCOMPLETE`) whenever either member is missing from `hostStars`.
- **Verdict:** **PASS.** Single-member activation is structurally impossible when `supgrp_cohost` is wired.

### Attack 2 — Co-Host Reachability vs Combinatorial Impossibility (`Cô Quả`, `Thai Phong`, `Kình Đà`, `Khôi Việt`)
- **Attack:** Wave 3/14 research flagged that `thai_phu:phong_cao` and `co_than:qua_tu` never share a palace in `518,400` casts (`tam phương` fixed offset), while `kinh_duong:da_la` (`Lộc Tồn ± 1`) and `thien_khoi:thien_viet` are permanently barred. Does listing all 10 in `allowedPairs` misrepresent them as co-hostable?
- **Verification (`supGrp.js:12-40, 80-86`):** `supGrp.js` explicitly partitions `SUPGRP_REACHABLE_COHOST_PAIRS` (`8`) vs `SUPGRP_FIXED_TRINE_ONLY_PAIRS` (`2`) vs `SUPGRP_NEVER_COHOST_PAIRS` (`2`). `BARRED_PAIR_KEYS` fails closed as `UNRESOLVED` (`BARRED_COHOST_PAIR`). For the 2 fixed-trine-only pairs, `CO_HOST_ONLY` guarantees `NO_MATCH` (`COHOST_PAIR_INCOMPLETE`) in every reachable natal chart (`0/518,400` false fires) without inventing a trine expansion rule not authorized by the contract.
- **Verdict:** **ACCEPT_WITH_DISCLOSURE.** Note explicitly in documentation that `thai_phu:phong_cao` and `co_than:qua_tu` evaluate `NO_MATCH` across 100% of natal charts under Option A (`CO_HOST_ONLY`).

### Attack 3 — `J2:568`, `J2:595`, `J2:655` Tail Interaction Risk
- **Attack:** On `J2:568` (`見羊陀火鈴... 加空劫全無`), what happens when `Xương–Khúc` co-occupy Huynh Đệ (`Sửu`/`Mùi`)? Does a unit hide the adverse tail?
- **Verification:** Wave 14 prepared units for `J2:568` pair `supgrp_cohost` with `supctx_zone_tail` (`MDC-SUPCTX/1#SUP-EX1` + `#SUP-ZONE`), ensuring `羊陀火鈴` in the host palace returns `EXCLUDED` rather than silently omitting the adverse qualifier. Unresolved sub-branches (`MITIGATION_BRANCH_OUTSIDE_SUPBR`, `貪廉同` co-star, `耗忌` compound) remain explicitly `UNRESOLVED`.
- **Verdict:** **PASS** subject to per-unit prerequisite declarations in `requiredDecisions`.

### Attack 4 — Homonym & Non-System Contamination (`DZ1485`, `GR-01..05`)
- **Attack:** Confirm zero transfer from `DZ1485` (`十八飛星` `死符=天刑`, `台輔=文昌`) and strict preservation of `OD-SUP-KV-01` Point 2.
- **Verdict:** **VERIFIED.** Both are explicitly listed in `hardExclusions` of `supporting-group-decisions.v1.draft.json` and `SUPPORTING_DECISION_CONTRACT_SUPGRP.md`.

## 2. Final Adversarial Disposition
- **Overall Verdict:** `ACCEPT_WITH_NOTES` (`S1: SUP-GRP` Option A `CO_HOST_ONLY` verified fail-closed).
- **Contract Mutation Check:** Zero edits made to hash-pinned `SUPPORTING_DECISION_CONTRACT_SUPGRP.md` or `supporting-group-decisions.v1.draft.json`. Contract remains **`INERT`** until Owner adoption.
