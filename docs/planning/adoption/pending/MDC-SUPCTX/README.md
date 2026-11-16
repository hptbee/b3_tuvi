# MDC-SUPCTX/1: draft decision package (supporting-entry conventions)

**Status: DRAFT_PENDING_LEAD_SELECTION (revision 2).** Nothing here is adopted, pinned, registered or active. The package records no owner decision, owner approval, editorial review or authorization.

**It takes effect only after an owner merge to `main`.** That merge must bring in four things together: a final decision record, its record pin, the contract registration, and the supporting-unit scope wiring. None of these exist yet.

**Delegation.** The package relies on the general delegation `OWNER-DELEGATION-2026-11-09` for a **new decision class**:

- it would be the first adoption of SOLO-DEF;
- it would be the first contract that reaches supporting-star units.

The independent review finds this coverage `PLAUSIBLE_BY_PRECEDENT_NOT_VERIFIED`. This author does not assert that the delegation covers the decision. **The owner merge is the control.**

**Baseline and precedent.** Baseline `origin/main` `747ddbfc`. The package follows the `P2-SETS.ai-delegated` precedent:

- `docs/planning/adoption/P2-SETS.ai-delegated.json`;
- `docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json`;
- schema `b3.ai-delegated-domain-decision/1`;
- the contract `backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md`.

| File | Role | LF sha256 |
| --- | --- | --- |
| [SUPPORTING_DECISION_CONTRACT_SUPCTX.md](SUPPORTING_DECISION_CONTRACT_SUPCTX.md) | Contract (revision 2: the reviewer's exact statement texts) | see the draft record `decisionRef` and the table below |
| [supporting-context-decisions.v1.draft.json](supporting-context-decisions.v1.draft.json) | Draft decision spec `SUP-CTX-DFR/1` | `decisionRef.specSha256` |
| [SUPCTX.ai-delegated.draft.json](SUPCTX.ai-delegated.draft.json) | Draft record. It has the exact key set that `delegatedDecision.js` checks. `statementsSelected` is empty, `leadSelection` and `recordedAt` are null, and the status is not `DELEGATED_DECISION_RECORDED`, so the record fails closed | — |
| [SUPCTX.primary-analysis.md](SUPCTX.primary-analysis.md) | AI primary analysis (author), with the revision 2 response | `analyses.primary.sha256` |
| [SUPCTX.adversarial-review.md](SUPCTX.adversarial-review.md) | Independent adversarial review by `claude-fable-5-2`, rendered verbatim from the JSON | `analyses.adversarial.sha256` |
| [SUPCTX.adversarial-review.json](SUPCTX.adversarial-review.json) | The reviewer's original JSON (sha256 `3489499c368d152b26abb8adf71d947f4df9f407e8867d5984aab85e137883df`) | — |

## Still open before a final record

- **Reviewer agent id.** `SUPCTX.ai-delegated.draft.json` currently records `"agentId": "a61475364a6d9fbfc"` (valid `/^a[0-9a-f]{16}$/`, distinct from primary `"afad46502c2169af3"`), whereas `SUPCTX.adversarial-review.json` / `.md` record only `model: "claude-fable-5-2"` (`provenance: "self-reported; not verifiable from the repository"`). The coordinator must confirm/reconcile this `agentId` before recording.
- **Lead selection.** `leadSelection` (by, option, rationale) and `statementsSelected` must be filled by the lead, not by this author.
- **Final paths.** `decisionRef.spec` and `decisionRef.reviewedContract` must equal the registered contract paths. Moving the files changes nothing in their bytes, but the record must name the final paths.
- **Proposal origin.** The Fable adjudication text exists only as the quotation relayed by the coordinator (contract §3). It is unlocated.
- **Evidence on main.** Both analyses must be on the trusted base with the same bytes (`DELEGATED_EVIDENCE_NOT_ON_TRUSTED_BASE`).

## Decision Checklist (Ready for Lead / Owner Selection — NOT ADOPTED)

1. **Option A — Delegated Adoption via `AUTHORITY_V2` (`S1–S4` or `S1–S3` deferring `S4`):**
   - Lead populates `statementsSelected`, `leadSelection` (`by`, `option`, `rationale`), and `recordedAt` in the final record (`docs/planning/adoption/v2/SUPCTX.ai-delegated.v2.json`, `status: "DELEGATED_DECISION_RECORDED"`).
   - Move/register contract & spec to final paths (`contracts.js` `SUPCTX_DECISION_SPEC` + supporting reachable-key list) and update `decisionRef`.
   - Owner provides an explicit GitHub issue/PR permalink authorizing `AUTHORITY_V2.scope-002.json` for `MDC-SUPCTX/1` (and the scope-extension mechanism) and confirming `OWNER-DELEGATION-2026-11-09` covers supporting units; pin the final record in `adoptionPins.v2.json` and advance `V3_DOMAIN_AUTHORITY_V2_BASE`.
2. **Option B — Direct Owner Adoption (`b3.owner-adoption/1`):**
   - Use an owner adoption record (`SUPCTX.adoption.v2.json`) alongside the same `contracts.js` registration, `adoptionPins.v2.json` pin, and `AUTHORITY_V2.scope-002.json` extension if the owner prefers not to extend `OWNER-DELEGATION-2026-11-09`.
3. **Option C — Keep `DRAFT_PENDING_LEAD_SELECTION`:**
   - Leave this package inert; all dependent supporting contextual units remain `UNRESOLVED` (`P2_DECISION_PENDING`).

## What it would unlock (revision 2, counted from #653)

**Source.** `docs/engineering/supporting-campaign/contextual-wave-3/candidates.generated.json` on `origin/phutinh/contextual-wave-3` `f9a32aaf` (sha256 `8475d851658096c67f08a902e03ed96c090c01d99d472a2dfd9fbb31aae7e78a`). It holds 47 proposals; 39 of them carry an exclusion.

**Method.** For each proposal I collected the `unresolved` operands of `predicateProposal` and `exclusionProposal`, and the undecided VARIANT limbs. Each operand was then decided with the revision 2 texts.

**Meaning of "unlocked".** A host-match chart then evaluates determinately (APPLIES_UNDER_CONVENTION, EXCLUDED or DOES_NOT_APPLY), except in the arms each class names. It does **not** mean the unit is registered, reviewed or released.

**Verification.** The reviewer checked only the rows it names. **Coverage of the whole count is not independently verified.**

| Class | Proposals |
| --- | ---: |
| Unlocked: 加/見 tail; UNRESOLVED only if a listed tail star is solely in the opposite palace; 三方-only is disclosed | **9** |
| Unlocked with a disclosed UNRESOLVED adverse limb (有空劫, S1) | **2** |
| Chart-dependent: S3 case (iii), or a 會 tail with a member only outside the host | **7** |
| Still blocked | 20 |
| Host-only, unaffected | 4 |
| Outside scope (star essays J2:499-516, J3 verse) | 5 (1 of them host-only) |
| **Total** | **47** |

- **Exclusions:** 20 of 39 become computable. One of them is chart-dependent (會, J2:706).
- **Blocked by the 吉星 / 殺 sets alone:** 10 of the 20 still-blocked proposals. These sets stay UNRESOLVED for supporting units (E4).
- **Blocked for other reasons:**
  - 耗忌 (4);
  - verb 有 under E1 reading B (1);
  - J2:807 punctuation (1);
  - 截路空亡 (1);
  - a threshold (1);
  - 破殺 identity (1);
  - 相生 together with the 殺 set (1).
- **Changes from revision 1:**
  - J2:569 and 570 now carry a disclosure.
  - J2:625 and 807 are now blocked.
  - J2:808 follows the 見 rule.
  - Every S3 unit is now chart-dependent (case iii).
  - J2:593 at 寅 is UNRESOLVED, because 文曲 is 水.
- **S4** gives no positive result. 祿存 (土) at 寅 does not match. The proposals at J2:571, 593 and 594 all stay blocked.

| Proposal | Lines | Class | Covered by | Residual / disclosure |
| --- | --- | --- | --- | --- |
| `SUP-CTX3:loc_ton:phu_mau:J2-L840` | J2:840 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:loc_ton:phuc_duc:J2-L809` | J2:809 | UNLOCKED | S1+S2 見 | opposite-palace arm |
| `SUP-CTX3:van_xuong:thien_di:J2-L702` | J2:702 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:van_khuc:thien_di:J2-L703` | J2:703 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:ta_phu:dien_trach:J2-L782` | J2:782 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:ta_phu:thien_di:J2-L704` | J2:704 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:huu_bat:thien_di:J2-L705` | J2:705 | UNLOCKED | S1+S2 加 | opposite-palace arm |
| `SUP-CTX3:huu_bat:tu_tuc:J2-L624` | J2:624 | UNLOCKED | S1+S2 見 | opposite-palace arm; offspring count attributed |
| `SUP-CTX3:huu_bat:phuc_duc:J2-L808` | J2:808 | UNLOCKED | S1+S2 見 (見 governs 湊, E2) | opposite-palace arm |
| `SUP-CTX3:ta_phu:huynh_de:J2-L569` | J2:569 | UNLOCKED_WITH_DISCLOSURE | S1+S2 加 | limb 有空劫欠力不和 disclosed UNRESOLVED (E1) |
| `SUP-CTX3:huu_bat:huynh_de:J2-L570` | J2:570 | UNLOCKED_WITH_DISCLOSURE | S1+S2 加 | limb 有空劫欠力不和睦 disclosed UNRESOLVED (E1) |
| `SUP-CTX3:da_la:quan_loc:J2-L761` | J2:761 | CHART_DEPENDENT | S3 | case (iii) UNRESOLVED; limb 加吉星亦虛名而已 disclosed |
| `SUP-CTX3:van_xuong:tat_ach:J2-L678` | J2:678 | CHART_DEPENDENT | S3; S1+S2 加 | case (iii); S1 and S3 both decisive |
| `SUP-CTX3:ta_phu:phu_mau:J2-L838` | J2:838 | CHART_DEPENDENT | S3; S1+S2 加 | case (iii); limb 廉貞同早刑 disclosed UNRESOLVED |
| `SUP-CTX3:ta_phu:tat_ach:J2-L680` | J2:680 | CHART_DEPENDENT | S3; S1+S2 見 | case (iii) |
| `SUP-CTX3:huu_bat:tat_ach:J2-L681` | J2:681 | CHART_DEPENDENT | S3; S1+S2 見 | case (iii) |
| `SUP-CTX3:huu_bat:phu_mau:J2-L839` | J2:839 | CHART_DEPENDENT | S3; S1+S2 見 (見 governs 湊) | case (iii) |
| `SUP-CTX3:loc_ton:thien_di:J2-L706` | J2:706 | CHART_DEPENDENT | S1+S2 會 | member only outside host UNRESOLVED |
| `SUP-CTX3:van_xuong:tu_tuc:J2-L625` | J2:625 | BLOCKED | — | verb 有 (E1 reading B) |
| `SUP-CTX3:ta_phu:phuc_duc:J2-L807` | J2:807 | BLOCKED | — | 獨守 attachment open (S3) |
| `SUP-CTX3:kinh_duong:phu_mau:J2-L841` | J2:841 | BLOCKED | — | 吉星 set, threshold |
| `SUP-CTX3:kinh_duong:tat_ach:J2-L684` | J2:684 | BLOCKED | — | 吉星 set |
| `SUP-CTX3:da_la:dien_trach:J2-L785` | J2:785 | BLOCKED | — | 吉星 set |
| `SUP-CTX3:hoa_tinh:phu_mau:J2-L843` | J2:843 | BLOCKED | S3 | 吉星 set |
| `SUP-CTX3:hoa_tinh:dien_trach:J2-L786` | J2:786 | BLOCKED | S3 | 吉星 set |
| `SUP-CTX3:hoa_tinh:thien_di:J2-L709` | J2:709 | BLOCKED | S3 | 吉星 set |
| `SUP-CTX3:linh_tinh:phuc_duc:J2-L814` | J2:814 | BLOCKED | — | 吉星 set |
| `SUP-CTX3:linh_tinh:thien_di:J2-L710` | J2:710 | BLOCKED | S1+S2 加 | 吉星 set (condition) |
| `SUP-CTX3:loc_ton:quan_loc:J2-L759` | J2:759 | BLOCKED | — | 吉星 set (condition) |
| `SUP-CTX3:loc_ton:tu_tuc:J2-L627` | J2:627 | BLOCKED | — | 吉星 set |
| `SUP-CTX3:van_xuong:dien_trach:J2-L780` | J2:780 | BLOCKED | S1+S2 加 | 吉星 set (condition) |
| `SUP-CTX3:loc_ton:no_boc:J2-L731` | J2:731 | BLOCKED | S1+S2 見 | 耗忌 |
| `SUP-CTX3:loc_ton:tai_bach:J2-L656` | J2:656 | BLOCKED | — | 耗忌, tail with no verb |
| `SUP-CTX3:huu_bat:no_boc:J2-L730` | J2:730 | BLOCKED | S3; S1+S2 加 | 耗忌 |
| `SUP-CTX3:van_khuc:phu_the:J2-L593` | J2:593 | BLOCKED | S1+S2 加 | 相生 (水: UNRESOLVED at 寅 too), co-star 太陰, 吉星 set, 忌星 |
| `SUP-CTX3:loc_ton:phu_the:J2-L594` | J2:594 | BLOCKED | S4 at 寅; S1+S2 加 | 相生 off 寅, 截路空亡 |
| `SUP-CTX3:loc_ton:huynh_de:J2-L571` | J2:571 | BLOCKED | S4 at 寅 | 相生 off 寅, 殺 set |
| `SUP-CTX3:ta_phu:tu_tuc:J2-L623` | J2:623 | BLOCKED | S3; S1+S2 見 | 破殺 identity |
| `SUP-CTX3:da_la:phu_mau:J2-L842` | J2:842 | HOST_ONLY | — | — |
| `SUP-CTX3:da_la:tat_ach:J2-L683` | J2:683 | HOST_ONLY | — | — |
| `SUP-CTX3:hoa_tinh:phuc_duc:J2-L813` | J2:813 | HOST_ONLY | — | — |
| `SUP-CTX3:linh_tinh:phu_mau:J2-L844` | J2:844 | HOST_ONLY | — | — |
| `SUP-CTX3:dia_khong:menh:J2-L506` | J2:506, 509 | OUT_OF_SCOPE | — | essay lines |
| `SUP-CTX3:dia_khong:menh:J2-L507:female` | J2:507 | OUT_OF_SCOPE | — | essay line (單守) |
| `SUP-CTX3:dia_kiep:menh:J2-L499` | J2:499, 502 | OUT_OF_SCOPE | — | essay lines |
| `SUP-CTX3:dia_kiep:menh:J2-L500:female` | J2:500 | OUT_OF_SCOPE (host-only) | — | — |
| `SUP-CTX3:thien_ma:phu_the:J3-L518` | J3:518, J2:516 | OUT_OF_SCOPE | — | J3 verse, essay line |

Unlocking does not release anything. Each unit still needs four further steps:

1. registration, using the `SUPPORTING_TOAN_THU` wiring in #653 `PROPOSED_PATCHES.md`;
2. a `blockers` list that names these keys;
3. a per-tail contrary / aggravating / softening classification;
4. an AI editorial review of its own digest, and regression validation.

## Proposed shared-file patches (for the coordinator, not applied)

These apply only after a lead selection and an owner merge:

1. Move the contract and the spec to `backend/src/knowledge/semantics/domainContracts/`. Register `MDC-SUPCTX/1` in `contracts.js` with its own spec pin, the same way `P2_DECISION_SPEC` is registered (`contracts.js:96-101`).
2. Add a list of reachable keys for supporting units beside `P2_REACHABLE_DECISION_KEYS` (`contracts.js:214-222`). Limit it to the supporting source family and to J2:553-847, minus the excluded lines in contract §2.
3. Finalise the record under `docs/planning/adoption/v2/`: status, statementsSelected, leadSelection, recordedAt, the final paths and the reviewer agent id. Pin it through the AUTHORITY_V2 scope-extension route.
4. Do not edit `P2_DECISION_CONTRACT_SETS.md`, `p2-domain-decisions.v1.json`, `M3_DECISION_CONTRACT_D8.md` or `m3-domain-decisions.v1.json`. Existing records bind their bytes.
