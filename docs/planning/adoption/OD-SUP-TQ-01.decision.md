# OD-SUP-TQ-01: separate 全書-scoped general record for Tướng Quân (owner decision)

## How this decision was given and recorded

- The repository owner answered a structured question from the campaign operator agent (Claude Code, self-reported model `claude-opus-5-5`) in a chat session on 2026-11-13.
- An AI agent (Claude Code, self-reported model `claude-opus-5-5`) wrote this record from that chat answer. The agent did not make the decision.
- There is no owner signature, no owner-authored commit and no request id. None is claimed. A merge or account name is an audit trail. It does not prove which human acted.
- The draft decided here is in `docs/engineering/supporting-campaign/WAVE1_RESEARCH_2026-11-13.md` ("Owner decision drafts", merged in #570).

## Question put to the owner (verbatim)

> OD-SUP-TQ-01 (Tướng Quân): cho phép đăng ký một bản ghi chung RIÊNG cho Tướng Quân chỉ dựa trên dòng 將軍屬木主威猛 trong Toàn Thư, song song với bản ghi Tân Biên §3.67 hiện có (vẫn giữ WITHHELD, không sửa), hiện cả hai cách đọc 欠合 (bản Thanh) và 欠和 (bản Minh) không xếp trên dưới, và không xác thực ấn bản hay giải quyết quyền sử dụng. Bạn quyết thế nào?

## Owner answer (verbatim option selected)

> **Thông qua (Recommended)** — Ghi nguyên văn bản thảo OD-SUP-TQ-01 làm quyết định của chủ sở hữu; tôi soạn bản ghi mới, cho 2 reviewer độc lập duyệt, chỉ phát hành nếu qua mọi cổng.

The other option offered was "Không thông qua" (Tướng Quân stays blocked; no second record).

## Decision text adopted (the draft, verbatim)

> **OD-SUP-TQ-01.** For `tuong_quan`, a separate general record bound solely to the 全書 element-list entry may be registered alongside the existing Tân Biên §3.67 record. The existing record is not revised, superseded or deleted and remains WITHHELD. If the 全書 record is released while the Tân Biên record is withheld, the public text states that it reports one classical entry only. No precedence between the Qing and Ming readings is adopted. This does not authenticate either edition or clear rights.

## What it does not decide

- It registers nothing and releases nothing. A new record starts WITHHELD. It is released only through the normal gates of `docs/tuvi/RELEASE_GOVERNANCE_V2.md`: AI editorial verification bound to its digest, and regression validation. The selected option also requires review by two independent reviewers ("cho 2 reviewer độc lập duyệt").
- It does not authenticate the 全書 edition or the W1 Ming print. It does not clear rights. Rights status stays `UNRESOLVED`.
- It does not choose between 欠合 (Qing) and 欠和 (Ming).
- It does not change the Tân Biên §3.67 record (`tuong_quan`, digest `b382cd7a…`), its blockers, or the contextual record `P2:tuong_quan:menh:1`.

## Adoption pin

Not pinned. The adoption-pin procedure (`docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md`, "ownerStatement") accepts only GitHub evidence or an owner-written decision of the form `ADOPT <decisionId> at <commit>: <statements>.` supplied by the owner. No such statement exists for this decision, and none is claimed.
