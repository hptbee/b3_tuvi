# Hướng dẫn agent — B3 Tử Vi

Đọc `AGENTS.md`, `docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md`, `docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md`, `docs/planning/CURRENT_STATUS.md`, và `docs/planning/MASTER_ROADMAP.md` trước khi sửa repo. Không thay `docs/archive/planning/AUTODEV_MASTER_PLAN.md` (lịch sử V1); `docs/planning/AUTODEV_MASTER_PLAN_V2.md` là tài liệu theo dõi V2 lịch sử. Hàng rào đóng góp: `docs/engineering/CONTRIBUTING.md`.

## Phạm vi đã loại

Không làm đăng ký, đăng nhập, hồ sơ, lịch sử lá số, dashboard ngày giờ sinh, đồng bộ cloud, hay thanh toán. Không đặt lại các việc đó dưới tên khác.

## Không làm im lặng

- Sửa công thức an sao hoặc `rulesV2.json` / logic `combinations.json`.
- Gắn `authenticated: true` khi chưa có quyết định dual-AI trên đúng đối tượng đã đọc (locator hoặc hash kiểm lại được), hoặc gắn `bibliographicStatus: primary` / `formulaCheckedAgainstSource: true` chỉ vì edition đã authenticated hay vì test PASS.
- Ghi đè hoặc xóa `backend/data/*.sqlite`.
- Merge công thức, nguồn đã nâng, migration production, hoặc AI công khai vào `main` khi chưa duyệt.
- Bật cách `disabled`. Coi test PASS là đối chiếu sách.
- Gọi prototype schema tri thức từ `initDatabase()`.

## Bốn lớp

`implementationStatus`, `formulaStatus`, `bibliographicStatus`, `interpretationStatus`. Validator: `backend/src/knowledge/provenance.js`.

## Ủy quyền đọc nguồn (Lịch sử Sprint 9 & chính sách hiện hành)

Chủ dự án không tự giám định từng đoạn sách. Trong giai đoạn Sprint 9 (lịch sử), việc đối chiếu văn bản dùng **dual-AI cross-review** (`AI_CROSS_REVIEWED` / `AI_ACCEPTED` theo policy `dual-ai-source-review-v1`, giữ `expertVerified: false`). Hiện nay, quy trình thẩm định biên tập và phát hành chính thức tuân theo `docs/tuvi/RELEASE_GOVERNANCE_V2.md` (`b3-release-policy/3`) và `docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md`. Hai model đồng ý không phải expert review, không phải chân lý khoa học, và không tự sửa `rulesV2.json`.

Nếu model không chạy được hoặc không cùng đọc được đoạn, ghi `REVIEW_NOT_EXECUTED` hoặc `SOURCE_INACCESSIBLE`. Không điền verdict giả.

## Cổng chủ dự án vẫn giữ

Đổi công thức runtime, bật cách `disabled`, đổi school profile mặc định, migration SQLite production, chính sách biên tập/nguồn/quyền, và phát hành production vẫn do chủ dự án phê duyệt theo quy trình tại `AGENTS.md` và `docs/tuvi/RELEASE_GOVERNANCE_V2.md`. Các cổng này không được bỏ chỉ vì kiểm thử phần mềm hoặc đối chiếu nguồn vượt qua.

Việc kỹ thuật đã có acceptance criteria và không nằm trong danh sách trên thì làm tiếp, không hỏi lại.
