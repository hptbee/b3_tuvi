# Bàn giao Anti — bản chuẩn bị Phase 14 (DRAFT)

Baseline main `ae23a3541b53ac2646747794ada20e1301861f57`. Chỉ xem xét sau khi Anti đồng bộ latest accepted main, đối chiếu semantic key, giữ phần bổ sung không trùng. Không chấp thuận/đăng ký/merge/release từ tệp này.

| Draft key | Nguồn / tệp | Kiểm chứng / trạng thái | Khả năng áp dụng đo được | Còn thiếu / điều kiện nhận | Tiếp nhận |
|---|---|---|---|---|---|
| A.TB.DN-M-ONLY | J2:637, [A](A-thai-duong.md) | 8 released digests tổng A, source spans; NEEDS_DOMAIN_DECISION | UNKNOWN | Chính xác M-only và 10 giờ trung gian; không mở rộng quy tắc | Anti domain |
| A.NB.ADVERSE-TAIL | J2:715, [A](A-thai-duong.md) | DRAFT, NEEDS_DOMAIN_DECISION | UNKNOWN | Vế âm, phạm vi quan hệ/quantifier cần giải quyết; giữ nhánh cũ; nguồn/quyền chưa xác thực | Anti domain/editorial |
| B.TL.TB.MV-SOLO | J2:645, [B](B-coverage.md) | DUPLICATE / NEEDS_DOMAIN_DECISION | 2 Tier1-empty historical flags, 1F | Đối chiếu successor Phase13 sau merge, BR-MV-PAIR chính xác và loại trừ | Anti domain |
| B.CM.DI.INTENSIFY | J2:697, [B](B-coverage.md) | DRAFT, DUPLICATE pending reconcile | 2 major-empty / 4 weak historical flags | Cohost, group, tail scope; không cấp bản trùng | Anti domain |
| B.TL.PT.M-TIME | J2:586, [B](B-coverage.md) | DRAFT NEEDS_DOMAIN_DECISION | 1 weak male historical flag | Only-miếu, source male perspective, không suy cho nữ | Anti domain/editorial |
| C-TS-TT-scope | J2:621, [C](C-three-cell-source-audit.md) | NEEDS_DOMAIN_DECISION, 3 existing released | 2 major-empty historical flags trùng B | Exactly peer scope, no duplicate prose | Anti domain |
| C-TL-TB-fall | J2:649, [C](C-three-cell-source-audit.md) | DRAFT NEEDS_DOMAIN_DECISION | Same 2 major-empty flags; UNKNOWN gain | Hãm tại Thân và Thiên Đồng cohost, preserve positive peer separately | Anti domain/editorial |
| C-VK-TA-gaps | J2:668, [C](C-three-cell-source-audit.md) | NEEDS_SOURCE | UNKNOWN | J2 brightness no hãm seat; need source/authority for hãm + four malefics and Phủ/Phá pairs | Anti research |
| D.TET.PRIORITY | 13A archive, [D](D-tet2027-priority.md) | 338 groups join, protocol 6/6 PASS; READY_FOR_ANTI (phân tích) | 2 major-empty (1F), 7 weak (3F) lịch sử flags, không phải gain | Thử đúng rule sau khi có authority, paired comparator khi released | Anti integration |

Tài liệu nguồn không được phân phối, receipt riêng, dữ liệu cá nhân và sealed data không nằm trong gói. Không gán thẩm quyền hoặc giả định quyền đã xác minh. Các review ở đây là kiểm tra kỹ thuật/fidelity độc lập của draft; không phải QA/Editorial chính thức.

Cần ưu tiên Tết: Tham Lang/Tài Bạch (hai Tier1-empty historical flags), Cự Môn/Di + Thất Sát/Tử + Thiên Lương/Tài (cùng 2 major-empty groups, không cộng trùng), Phu Thê thiếu coverage sâu, Thân host Tài không Tier1A. Tất cả gain thật UNKNOWN.

Batch 1: independent evidence/fidelity review (A SHA e5bd210a532acd45b19b093137cfdf257c75b4a7699af0e46b8756ae1298c6e5; D a95b4fe09b0e24dc06c89f5a956ba3694b3acdfc0c7672f4b6b2603f09982a44) không có finding chặn push draft. A thực chạy 15/15 control hàm độ sáng/ngày đêm: 12 branch, giờ thiếu, 2 M-only disagreement; không phải chart witnesses. D independent join khớp toàn bộ overlap. Review không phải domain/QA/editorial.

Batch 2: B độc lập phát hiện thiếu qualifier nam lịch sử J2:586, đã sửa (SHA de25ecca1f893f5c977db1d9006b6f9054d3e279f7f0fa5b46f103278eb86546); C sửa digest :2, reviewer cuối SHA 6262b42b478841b46fc85c5bed04a61e586286b09676882808bad16270554d2f, không finding chặn draft. B/C 21/21 released digests; giữ authorial source/rights UNRESOLVED. Node22 targeted p2PalaceBrightness trước thiếu ajv; cài dependency từ cache riêng, chạy lại đúng test 14/14 PASS (2.428s), không phải test rule mới/chart witness. Không mở rộng authority.
