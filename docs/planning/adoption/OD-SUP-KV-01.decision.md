# OD-SUP-KV-01: joint classical treatment of Thiên Khôi and Thiên Việt (owner decision)

## How this decision was given and recorded

- The repository owner answered four structured questions from the campaign operator agent (Claude Code, self-reported model `claude-opus-5-5`) in a chat session on 2026-11-13.
- An AI agent (Claude Code, self-reported model `claude-opus-5-5`) wrote this record from those chat answers. The agent did not make the decision.
- There is no owner signature, no owner-authored commit and no request id. None is claimed. A merge or account name is an audit trail; it does not prove which human acted.
- The draft decided here is in `docs/engineering/supporting-campaign/WAVE2_RESEARCH_2026-11-13.md` ("Owner decision draft"). The questions put to the owner were Vietnamese renderings of its points.

## Questions and answers (verbatim)

**Point 1.**

> OD-SUP-KV-01 điểm 1 — Văn chung cho Thiên Khôi và Thiên Việt: mỗi sao có một bản ghi chung mang cùng một nội dung, tóm lời Toàn Thư nói về cặp Khôi–Việt (cả câu tốt lẫn câu xấu). Bản ghi nói rõ rằng: sách chỉ luận cả cặp; không có câu nào cho Thiên Việt nghĩa riêng; các câu nhắc riêng Thiên Khôi chỉ lặp lại ý chung. Bạn quyết thế nào?

Answer: **Thông qua (Recommended)**. The option read: "Soạn hai bản ghi chung mới (Khôi, Việt), cùng văn, công khai đó là lời luận của cặp; chỉ phát hành sau 2 reviewer độc lập và mọi cổng." The other option was "Không thông qua".

**Point 2.**

> OD-SUP-KV-01 điểm 2 — Câu theo cung (Tử Tức, Tài Bạch, Phúc Đức, Phu Thê chỉ phần 'phu thê mỹ lệ') có chủ ngữ là cặp Khôi–Việt. Trong cách an sao của B3, hai sao không bao giờ cùng cung, và sách không nói rõ cách đọc. Bạn chọn cách nào?

Answer: **(c) Không mã hóa (Recommended)**. The option read: "Sách không nói rõ, nên theo chính sách điều kiện không có nguồn là UNRESOLVED; chưa tạo đơn vị theo cung nào." The other options were "(a) Phân phối" and "(b) Tập thể".

**Point 3.**

> OD-SUP-KV-01 điểm 3 — Có thêm danh tính 'cặp Khôi–Việt' riêng vào B3 (cho các cách như Khôi Việt giáp Mệnh, tọa quý hướng quý) không? Việc này cần sửa engine và quy trình phát hành.

Answer: **Chưa, để sau (Recommended)**. The option read: "Không thêm danh tính cặp lúc này; có thể xem lại khi mở lại phần cách cục." The other option was "Có, thêm danh tính cặp".

**Points 4 and 5.**

> OD-SUP-KV-01 điểm 4 và 5. Điểm 4: với các dị bản Minh/Thanh, không mã hóa gì cho đến khi đọc được ảnh bản khắc; sau đó hiện cả hai cách đọc, không xếp trên dưới. Điểm 5: không xác thực ấn bản, không giải quyết quyền; tự quyết định này không đăng ký hay phát hành gì; lời Nghê Hải Hạ không được coi là nguồn cổ điển. Bạn quyết thế nào?

Answer: **Thông qua cả hai (Recommended)**. The option read: "Ghi nguyên văn điểm 4 và 5 như bản thảo." The other option was "Không thông qua".

## Decision as adopted

1. **Adopted.** The general records of `thien_khoi` and `thien_viet` may each carry the same text. That text reports what the 全書 says of the two stars together (魁鉞), favourable and unfavourable clauses included, and it states visibly that:
   - the source speaks of the pair;
   - no line read gives Thiên Việt a meaning of its own;
   - the lines naming Thiên Khôi without Thiên Việt repeat the joint predicates.

   The records are released only after two independent reviewers approve them and every other gate passes.
2. **Answer (c).** Palace lines whose subject is 魁鉞 (Tử Tức, Tài Bạch, Phúc Đức; Phu Thê for 夫婦美麗) are not encoded. No contextual unit is created for them. The reading stays UNRESOLVED.
3. **Not now.** No pair identity for 魁鉞 is added. It may be revisited when formations (cách cục) are reopened.
The owner's answer for points 4 and 5 was to record the draft verbatim. The draft text is:

4. **Adopted.** *Variants.* Where the Ming and Qing witnesses differ (妻妾 得妻財; 疾厄 魁鉞 / 羊鈴; 父母 魁鈴 / 魁鉞; 痼疾烟霞 / 痼疾尤多), nothing is encoded until the Ming reading is read from the page image. After that both readings are shown without precedence unless the owner decides otherwise.
5. **Adopted.** *Limits.* This does not authenticate any edition or clear rights. It registers, reviews and releases nothing. It does not make any Nghê Hải Hạ statement classical support.

## What it does not decide

- It approves no text. Each record starts WITHHELD and passes the normal release gates of `docs/tuvi/RELEASE_GOVERNANCE_V2.md`.
- It does not decide OD-SUP-DQ-01 or OD-SUP-TT-01, which remain drafts.

## Adoption pin

Not pinned. The adoption-pin procedure (`docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md`, "ownerStatement") accepts only GitHub evidence or an owner-written decision of the form `ADOPT <decisionId> at <commit>: <statements>.` supplied by the owner. No such statement exists for this decision, and none is claimed.
