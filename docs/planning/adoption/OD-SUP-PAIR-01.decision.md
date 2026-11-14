# OD-SUP-PAIR-01: joint text for supporting stars that the source treats only as a pair or group (owner decision)

## How this decision was given and recorded

- The repository owner answered a structured question from the campaign operator agent in a chat session on 2026-11-14. The operator agent is Claude Code; its model `claude-opus-5-5` is self-reported.
- An AI agent (Claude Code, self-reported model `claude-opus-5-5`) wrote this record from that chat answer. The agent did not make the decision.
- There is no owner signature, no owner-authored commit and no request id. None is claimed. A merge or account name is an audit trail; it does not prove which human acted.

## Question put to the owner (verbatim)

> OD-SUP-PAIR-01: áp dụng mô hình của OD-SUP-KV-01 (cùng một văn chung cho các sao mà nguồn chỉ luận theo cặp/nhóm, nói rõ là luận chung, không mã hóa câu theo cung chức năng, dị bản chưa đối chiếu ảnh thì không trình bày) cho các cặp/nhóm khác: Tam Thai–Bát Tọa, Ân Quang–Thiên Quý, Cô Thần–Quả Tú, Thiên Khốc–Thiên Hư, Thiên La–Địa Võng, Thiên Giải–Địa Giải, Thai Phụ–Phong Cáo, Thiên Đức–Nguyệt Đức, và các sao vòng Thái Tuế/Bác Sĩ nếu nguồn luận chung. Mỗi bản ghi vẫn cần 2 reviewer độc lập + mọi cổng. Bạn quyết thế nào?

## Owner answer (verbatim option selected)

> **Thông qua (Recommended)** — Mở đường cho các bản ghi văn chung theo cặp/nhóm, chỉ khi nguồn thật sự luận chung và mỗi bản ghi qua review.

The other options offered were "Từng cặp riêng" (a separate decision for each pair, as for KV-01) and "Không thông qua" (stars treated only as a pair or group stay unregistered).

## Decision as adopted

1. Where a source treats two or more supporting stars only together (one section, one statement), each star's general record may carry the same joint text from that source. The text states visibly that the source treats them together and gives none of them a meaning of its own.
2. This applies to the pairs and groups named in the question, and to stars of the Thái Tuế and Bác Sĩ rings where the source treats them jointly. It applies only when the source really treats them jointly.
3. As in OD-SUP-KV-01:
   - lines tied to a function palace are not encoded as palace units;
   - where witnesses differ and the difference has not been checked against a page image, neither reading is presented as a reading.
4. Each record starts WITHHELD. It is released only after two independent reviewers approve it and every other gate of `docs/tuvi/RELEASE_GOVERNANCE_V2.md` passes.

## What it does not decide

- It registers, reviews and releases nothing by itself.
- It does not settle star identity. A star whose identity is disputed, such as `quan_phu_1ee7` (the Bác Sĩ ring's last member, printed "Quan Phù" in Tân Biên), stays blocked until that dispute is resolved.
- It does not authenticate any edition or clear rights; both stay `UNRESOLVED`.
- It does not decide OD-SUP-DQ-01 or OD-SUP-TT-01.

## Adoption pin

Not pinned. The adoption-pin procedure (`docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md`, "ownerStatement") accepts only GitHub evidence or an owner-written decision of the form `ADOPT <decisionId> at <commit>: <statements>.` supplied by the owner. No such statement exists for this decision, and none is claimed.
