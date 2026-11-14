# OD-REV-FABLE52-01: Claude Fable 5.2 (thinking effort low) as the escalation reviewer (owner decision)

## How this decision was given and recorded

- The repository owner gave this instruction in a chat session with the campaign operator agent on 2026-11-14 (the session's working date; the code records it as effective from 2026-11-14T02:50:00Z, the time the operator began implementing it). The operator agent is Claude Code; its model `claude-opus-5-5` is self-reported.
- An AI agent (Claude Code, self-reported model `claude-opus-5-5`) wrote this record from that instruction. The agent did not make the decision.
- There is no owner signature, no owner-authored commit and no request id. None is claimed. A merge or account name is an audit trail; it does not prove which human acted.

## Owner instruction (verbatim excerpts)

> Nâng cấp chính sách AI editorial review để **Claude Fable 5.2 Low** trở thành escalation reviewer chính thức, thay thế Fable 5.1 cho các review mới.

> **Escalation / final technical adjudicator**
> - Model: `claude-fable-5-2`
> - Thinking effort: `low`
> - Tier: `escalation`
> - Dùng khi Opus không thể kết luận chắc chắn hoặc các reviewer có kết luận mâu thuẫn.
>
> Fable 5.2 Low là model được ưu tiên cho các escalation mới.

> 1. Giữ profile Fable 5.1 cho lịch sử đã được ghi nhận.
> 2. Thêm profile escalation mới cho Fable 5.2 theo cơ chế add-only.
> 3. Chỉ dùng Fable 5.2 cho các escalation mới sau khi registration hợp lệ.
> 4. Giữ tất cả kiểm tra `escalationReason`, provenance, digest và timestamp.
> 5. Tôn trọng quy tắc không vừa thêm reviewer profile vừa dùng profile đó để phê duyệt ngay trong cùng thay đổi nếu validator yêu cầu base-anchored registration.
> 6. Tạo PR policy và PR registration theo đúng thứ tự cần thiết.

## Decision as implemented

1. **Model policy.** `REVIEWER_MODEL_POLICY` (`backend/src/knowledge/stars/aiReleasePolicy.js`) allows `claude-fable-5-2` on tier `escalation` only. `claude-fable-5-1` stays allowed on tier `escalation`, so the recorded history of the existing profile `claude-fable-escalation` keeps verifying. No default-tier model changes. Fable on tier `default` stays refused.
2. **No retroactive widening.** Delegation OD-P2-02 keeps exactly the coverage it had on 2026-10-24 (`OD_P2_02_MODEL_POLICY`). It cannot register a Fable 5.2 profile.
3. **New delegation.** `RECORDED_DELEGATIONS['OD-REV-FABLE52-01']` covers one pairing, `claude-fable-5-2` on tier `escalation`. It is effective from 2026-11-14T02:50:00Z. The registering agent must be `claude-opus-5-5`, recorded as an AI agent (no `addedBy`).
4. **Thinking effort.** The registry schema has no field for thinking effort, and a review report cannot prove it. The effort `low` is therefore recorded here and in the escalation brief. Each escalation report states it in `provenanceEvidence` as a self-reported claim.
5. **Unchanged.** The existing profiles, their reports and approvals; `escalationReason`, provenance, digest and timestamp checks; the add-only registry rule; the rule that one change may not both add a profile and use it; `b3-release-policy/3`.

## What it does not decide

- It registers no profile by itself. The profile is added in a separate change after this policy change, as the instruction requires.
- It does not make any escalation verdict an owner decision. A Fable verdict of `SOURCE_BLOCKED` or `OWNER_DECISION_REQUIRED` is never turned into an approval. Fable cannot record source authentication or rights, create owner decisions, or bypass domain-contract adoption.
- It does not change who merges into `main`.

## Adoption pin

Not pinned. The adoption-pin procedure (`docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md`, "ownerStatement") accepts only GitHub evidence or an owner-written decision of the form `ADOPT <decisionId> at <commit>: <statements>.` supplied by the owner. No such statement exists for this decision, and none is claimed.
