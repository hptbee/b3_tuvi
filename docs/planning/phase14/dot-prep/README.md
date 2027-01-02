# Phase 14 — Dot research & authoring preparation (DRAFT)

Đợt chuẩn bị độc lập do Owner giao ngày 02/01/2027, không phải mở Phase 14 chính thức. Main đã merge ở lúc bắt đầu: `ae23a3541b53ac2646747794ada20e1301861f57` (tree `e9b78f818024c19b41095204e4b951a69ff7f6e1`). Branch riêng `dot/p14-knowledge-prep`; không dùng nhánh hoặc kết quả chưa merge của Anti, không tích hợp/merge PR này. Tất cả đề xuất chỉ nằm ở đây; không cấp ID thật, không đổi ledger, authority, runtime hay release.

## Triage theo bằng chứng

[Báo cáo 13A](../../../engineering/release-preparation/phase13a-baseline-and-measurement/PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md) tại main ghi baseline lịch sử Phase 12 `78bac5be`: 218.130/700.000 major placements NOT_EVALUABLE (31,16%), 1.676/50.000 inputs empty-major, 25 empty Tier1. Các vị trí not_evaluable có thể do thiếu operand, source scope, peer/brightness authority hoặc nhánh chưa có bài; không chuyển mọi UNKNOWN sang MATCH. 8 ô đầu là thứ tự ưu tiên Owner, không phải số lá số phân biệt hoặc kế hoạch cam kết tăng release.

| Ô sao–cung | 50k slots lịch sử | Lane | Nguồn/gói | Trạng thái hiện tại |
|---|---:|---|---|---|
| Thái Dương / Tài Bạch | 3821 | A | J2:637 | NEEDS_DOMAIN_DECISION |
| Thái Dương / Nô Bộc | 3642 | A | J2:715 | NEEDS_DOMAIN_DECISION |
| Cự Môn / Thiên Di | 3016 | B | J2:697 | DUPLICATE / NEEDS_DOMAIN_DECISION |
| Tham Lang / Tài Bạch | 3003 | B | J2:645 | DUPLICATE / NEEDS_DOMAIN_DECISION, ưu tiên Tết |
| Tham Lang / Phu Thê | 2788 | B | J2:586 | NEEDS_DOMAIN_DECISION |
| Thất Sát / Tử Tức | 2868 | C | J2:621 | NEEDS_DOMAIN_DECISION |
| Thiên Lương / Tài Bạch | 2826 | C | J2:649 | NEEDS_DOMAIN_DECISION |
| Vũ Khúc / Tật Ách | 2741 | C | J2:668 | NEEDS_SOURCE |
| Tết development, nữ, Thân, 4 cung | 624 + 96 controls | D | [D-tet2027-priority.md](D-tet2027-priority.md) | READY_FOR_ANTI phân tích, không release |

D kiểm tra 338 reporting groups (312 canonical keys), 169 nữ +169 nam, 15 major-empty (8 nữ), 2 Tier1-empty. Union historical flags A–C: 2 major-empty groups (1 nữ) và 7 weak groups (3 nữ; gồm cả hai Tier1-empty); không cộng trùng và không mặc định các đề xuất mới có thể match. Thân là overlay. Chỉ xác nhận gain sau paired compare trên bản đã thực sự release.

A: [A-thai-duong.md](A-thai-duong.md) — 8 released cards vẫn nguyên vẹn, M-only và giờ trung gian chưa đủ authority; vế bất lợi Nô Bộc chưa có kết quả âm độc lập nhưng scope/quantifier chưa xác định. Không nhân bản bài cũ để tăng độ phủ. Xem điều kiện và witness đề xuất trong gói.

B: [B-coverage.md](B-coverage.md) — 9 released cards, 2 conditional prose drafts (Cự Môn có nguy cơ trùng Phase13). C: [C-three-cell-source-audit.md](C-three-cell-source-audit.md) — 12 released cards, 1 conditional negative draft Thiên Lương/Tài, giữ xung đột cohost. Tổng 8 ô đã rà, 29 released cards đối chiếu, 4 bài DRAFT; 0 gói bài luận đủ điều kiện tích hợp ngay, không claim gain.

B3 native 2.9.9: worktree isolated PASS, research-only plan 5 units PLAN_OK, 3 baseline files EVIDENCE_FRESH; run riêng không đụng state Phase13. Review độc lập theo từng batch; B3 review không thay QA/editorial. Không chạy full suite, benchmark 50k, Docker, holdout, không claim runtime gain.

Chi tiết bàn giao xem [HANDOFF.md](HANDOFF.md).
