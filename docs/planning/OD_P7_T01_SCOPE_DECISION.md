# Owner decision record: narrow D-7 / P7-T01 scope

**Record identity:** `OD-P7-T01-SCOPE-01/v1`. **OWNER CONFIRMATION REQUIRED.**

**Recorded by:** an AI agent from the user-provided “B3 Tử Vi — Owner Decision: Narrow D-7 T01 Authorization” brief. The two statements below are communicated owner instructions in that brief, not a verified GitHub signature or registered editorial approval. No owner name, signature or decision timestamp is asserted. This Markdown record is documentation only; it is not machine-readable authorization metadata.

| Independent decision | Recorded state | Effect of this record now |
| --- | --- | --- |
| Reviewer governance | `NOT_APPROVED` | Preserve current reviewer policy and release gates. |
| Narrow D-7 / P7-T01 scope | `OWNER_CONFIRMATION_PENDING` | Record the conditional intent; advance no implementation gate. |
| Extent of communicated D-7 intent | `PARTIALLY_SCOPED` | T01 only; D-7 is not globally resolved. Repository readiness still reports `D7_OPEN`. |

## 1. Exact communicated wording

Reviewer governance, verbatim:

> Chưa phê duyệt thay đổi reviewer; giữ chính sách hiện tại.

D-7 / P7-T01, verbatim:

> Tôi chấp thuận phạm vi D-7 chỉ cho P7-T01 theo QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED/EMPHASIS_ONLY, sau khi contract được duyệt; không mở các luật P7 khác hoặc tự phát hành.

These are independent decisions. A T01 scope confirmation cannot authorize GPT reviewers, and retaining reviewer policy cannot approve a temporal contract or publication.

## 2. Reviewer governance: `NOT_APPROVED`

No GPT reviewer registration or activation, OpenAI provider/model allowlist change, or modification of OD-P2-02 is authorized. Existing authorized Claude default/escalation profiles and requirements under [Release governance V2](../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`) remain unchanged. All four canonical V3 records remain subject to those existing reviewer requirements; this record supplies no review or release decision for them.

[PR #247](https://github.com/hptbee/b3_tuvi/pull/247) is reviewer-governance research. [PR #249](https://github.com/hptbee/b3_tuvi/pull/249) provides blocked-activation test coverage and an [engineering checklist](../engineering/quality/GPT_REVIEWER_ACTIVATION_CHECKLIST.md); neither is activation authority. `NOT_APPROVED` records the present decision, not a permanent prohibition on a future separately proposed and authorized reviewer change.

## 3. Conditional D-7 scope: P7-T01 only

| Scope component | Exact boundary |
| --- | --- |
| Candidate | `P7-T01` |
| Source family | `QUANSHU_MING_QING` |
| Research profile | `P7-C-TAISUI` |
| Calculation profile | `quanshu-ming-qing-year-branch-palace-v1` |
| Domain period | `LUU_THAI_TUE` |
| Claim | Valence `MIXED`; claim kind `EMPHASIS_ONLY` |
| Predicate | Physical natal Mệnh equals the validated viewing-year Thái Tuế pointer: ordered `same_branch(PERIOD_POINTER_BRANCH, NATAL_MENH_BRANCH)` |
| Exclusion | No source-stated exclusion; retain explicit `none_stated`, not an invented exclusion. |
| Meaning limit | Source-attributed Mệnh emphasis only; equality gives no automatic favourable/adverse year verdict, event or event timing. |

The physical natal Mệnh remains fixed. A viewing-year pointer does not rotate natal functions, and equal positions from another profile do not establish the same meaning. Source family, research profile and calculation profile have distinct roles. The proposed mapping to technical request `sourceProfileId: P7-C-TAISUI`, `periodKind: luu_thai_tue`, and private pointer origin `LUU_THAI_TUE_POINTER` still requires explicit reviewed canonical adoption; this record creates no implicit alias for frozen source-AST origin `LUU_THAI_TUE`.

The five required conditions are:

1. Independently review and adopt the canonical temporal clause, operand and status contract, including identity, counterfactual and relation semantics.
2. Verify exact source, period, chart/revision/convention and context binding, including evidence revisions and supported calendar/uncertainty guards.
3. Integrate the typed predicate with the canonical evaluator and Rule E, preserving complete condition/exclusion trees, status precedence and declared peer/overlap relations.
4. Pass independent applicability regressions, including match/nonmatch, missing or uncertain operands, stale/foreign bindings and applicable counterfactual/status cases.
5. Obtain separate governed editorial review and publication authorization before any public reading, under current digest-bound release governance and regression requirements.

Owner confirmation of this scope does not approve the contract or satisfy any of these conditions. Contract adoption does not by itself authorize execution or publication.

Outside this decision's authorization remain P7-T02, P7-T03, P7-T04 and P7-T05; all other temporal interpretations; general classical fortune readings; annual Hóa; new calculation-profile activation; synthesis verdicts or scores; and deterministic event predictions. No complete annual, Đại hạn or Tiểu hạn assessment is authorized. D-1, D-3, unrelated D-7 alternatives and other open owner decisions remain OPEN.

The canonical [D-7 options](../knowledge/research/v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md#d-7-temporal-profiles) define D7-A and D7-B. The [incremental brief](../knowledge/research/v3-p7-temporal-domain/D7_DECISION_BRIEF.md) also has unnumbered Classical-only interpretation and Parallel selectable profiles branches. This narrowly scoped communicated intent follows the refinement in [PR #245's owner brief](../knowledge/research/v3-p7-d7-annual-ma-readiness/D7_OWNER_DECISION_BRIEF.md); it does not select a global option, assign a new option identifier or rewrite frozen research.

## 4. Current baseline and isolation

Inspected repository baseline: `55333c19a687f668a2a7ec645889ab87729bbbc4`, including merged PRs [#245](https://github.com/hptbee/b3_tuvi/pull/245), [#250](https://github.com/hptbee/b3_tuvi/pull/250), [#247](https://github.com/hptbee/b3_tuvi/pull/247), [#249](https://github.com/hptbee/b3_tuvi/pull/249) and [#252](https://github.com/hptbee/b3_tuvi/pull/252). PR bodies describe their work and limits; merge status is not owner confirmation of these quotes.

The parent session's bounded read-only GitHub inspection of those five PRs returned each as MERGED with empty comment and review lists. No eligible owner confirmation was found in those inspected threads. This snapshot does not establish the absence of owner instructions elsewhere; PR authorship and merge actions do not supply the missing exact-scope confirmation.

The [T01 editorial candidate](../knowledge/research/v3-p7-t01-editorial-candidate/README.md) from #250 remains proposed, not adopted. Its [identity proposal](../knowledge/research/v3-p7-t01-editorial-candidate/TEMPORAL_IDENTITY_PROPOSAL.md) and [engineering handoff](../knowledge/research/v3-p7-t01-editorial-candidate/ENGINEERING_HANDOFF.md) are inputs to future contract review, not canonical identity registration or publication permission. Source authentication and rights remain unresolved; source fidelity does not establish predictive validity.

PR #252 already implemented an [isolated private annual Mã calculation foundation](../engineering/ANNUAL_MA_PRIVATE_FOUNDATION.md), including a blocked proposal diagnostic. Older Sprint R documentation describing that calculation as unimplemented is historical for this baseline. This decision does not authorize T05 meaning or admit a new profile, and it does not revoke, roll back or alter the existing authorized calculation-only foundations. The four admitted positional calculation pairs remain unchanged. The annual proposal's source `tan-bien-annual-ma-working-edition-v1`, calculation `P7-C-T1-ANNUAL`, and `thien_ma` / `ANNUAL` identity remain separate from the legacy preparation tuple; no automatic migration or alias is authorized here.

The [private preparation/readiness boundary](../engineering/INTERPRETATION_R_TEMPORAL_CLAUSE_PREPARATION.md) and [current readiness implementation](../../backend/src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js) remain unchanged: source readiness `PINNED`, contract readiness `PROPOSED_NOT_ADOPTED`, predicate readiness `BLOCKED`, execution readiness `DENIED`, and reasons `D7_OPEN` / `CONTRACT_NOT_ADOPTED`. Calculation readiness remains independently determined; it cannot confer meaning authority. Execution authorization stays `NONE`, `interpretation: null`, method `NONE`, publication/public release `WITHHELD`.

`PARTIALLY_SCOPED` describes only the extent of the communicated intent. While confirmation is pending, no implementation gate advances and the operative source/readiness D-7 state remains OPEN. Even after confirmed narrow scope, all other D-7 branches and unresolved gates retain their own status. No runtime evaluator, frozen research, reviewer policy/registry, editorial approval, release ledger/artifact, temporal publication identity or public content is changed by this decision-documentation PR.

## 5. Owner provenance and confirmation gate

| Evidence item | Current evidence |
| --- | --- |
| Instruction provenance | User-provided brief containing the exact two quotes in §1; not a verified signature. |
| Verified GitHub owner actor | `NOT_RECORDED`; no verified owner-origin evidence recorded here. |
| Owner-authored comment/review permalink | `NOT_RECORDED`; no confirmation evidence permalink recorded here. |
| Exact decision PR head confirmed by owner | `NOT_RECORDED`; no owner-confirmed commit recorded here. |
| Confirmed contents and full scope | `NOT_RECORDED`; the brief is not GitHub confirmation of a PR head. |
| Later conflicting owner instruction check | `NOT_RECORDED`; no completed post-confirmation conflict check recorded here. |

The actual owner must manually confirm both exact statements and the full conditional scope/limits in this PR from their GitHub account. If the owner and PR author share an account and GitHub prevents self-approval, an explicit owner-authored PR comment is acceptable evidence. An agent must not post that comment, impersonate the owner or convert an agent-created PR, review or merged commit into an owner act.

Before changing status, verify genuine owner origin and authority, the exact confirmed full PR head and contents, both independent decisions and all scope conditions/limits, the real comment/review permalink, and absence of conflicting later owner instructions. A comment affirming only a subset or an earlier head is insufficient. Record the actual evidence only after it exists; never infer a signature, decision timestamp, actor or authorization URL from repository ownership or the brief.

Only after those checks may this record's narrow T01 state become `SCOPE_APPROVED_CONTRACT_PENDING`. Reviewer governance remains `NOT_APPROVED`. That transition confirms scope only: canonical contract adoption remains pending, execution authorization remains `NONE`, interpretation remains null, method remains `NONE`, and publication remains `WITHHELD`. No such transition is made in this version.

## 6. Next engineering step

After authentic full-scope owner confirmation is verified and recorded, recommend a separate engineering PR for canonical temporal contract adoption only: typed temporal definition/instance identity, operand/context bindings, status/counterfactual semantics and Rule E relations, independently reviewed against the T01 source and controls. That PR must not activate T01, broaden reviewer eligibility or admit annual profiles. Later evaluator integration and separate registered editorial review/publication work remain governed stages; no self-publication or automatic merge is authorized by this record.

This documentation follows the separation of communicated instructions and pending owner action used in [OD_CALENDAR_V4_DECISION_RECORD](OD_CALENDAR_V4_DECISION_RECORD.md) and [OD_CHART_DECISION_RECORD](OD_CHART_DECISION_RECORD.md), while retaining explicit external-confirmation evidence requirements for this new record.
