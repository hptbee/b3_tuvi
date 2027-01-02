# G — Batch 4: khoảng trống an Thân và Phu Thê

DRAFT, phân tích kỹ thuật (không domain/editorial approval). Accepted comparison base `ae23a3541b53ac2646747794ada20e1301861f57`; Phase12 historical runtime `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`. Không dùng Anti chưa merge, không sửa production. Matrix aggregate [G-than-phuthe-matrix.json](G-than-phuthe-matrix.json).

## B01–B04: Tách population và kiểm chứng cấu trúc thật

Đọc archive đã pin `docs/engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json`, raw SHA-256 `37a048542ca5a793616008f25288ec23e710e7f0fad50cc897e3b654f85e0ba1` và deterministicDigest `4f2908abd9d89143f1809bee7b4ba4c1556ccb657335486f7f3d67227c263f5c`. So 624 input / 338 reporting groups / 312 canonical keys, 169 nhóm mỗi giới. 96 control / 52 reporting / 48 canonical keys tách riêng; không cast control. 50k chỉ tham chiếu Batch1–3, không mở holdout.

Dùng Node22, `verifyTetArchiveAndPrepare()` trong `scripts/evaluation/phase13TetProtocol.mjs`, lọc **nữ hoặc archive host Tài Bạch**, gọi `normalizedChartCastOf({ name:'', ...row.input })` từ `backend/src/routes/contextualRoutes.js`. Actual 364/364 input cast thành công, 195 reporting groups (=169 nữ +26 nam Thân/Tài). Mỗi input kiểm host khớp archive; ghép `expectedReportingKey` trong memory, so roster chính tinh đã sort, branch và host trên bốn cung priority của cả hai thành viên nhóm; 0 mismatch. Không ghi ID, ngày/giờ sinh, chi tiết chart cá nhân; chỉ tally roster aggregate. Đây là đo hình học an sao trên accepted main, **không đo eligibility/served mới**.

### Thân host

| Host | Lịch sử group/input | Tier1 input | Tier1A input | Tier2/Tier3/Tier4 input |
|---|---:|---:|---:|---:|
| Mệnh | 78/104 | 78 | 10 | 2/24/0 |
| Phúc Đức | 52/104 | 56 | 24 | 0/48/0 |
| Quan Lộc | 52/104 | 26 | 12 | 0/78/0 |
| Thiên Di | 52/104 | 38 | 4 | 0/66/0 |
| Tài Bạch | 52/104 | 64 | **0** | 2/38/0 |
| Phu Thê | 52/104 | 36 | 16 | 4/64/0 |

Tài Bạch toàn 52 reporting groups/104 raw inputs không Tier1A ở lịch sử, nữ 26/52 input, nam 26/52. Trong đó 32 group Tier1 (13F) nhưng không Tier1A, 1 nam Tier2, 19 group Tier3 (13F). Không gọi 32 group là hổng toàn bộ luận giải; mục tiêu là explicit-major sâu hơn. Thân không là cung thứ 13; không chuyển ý từ Mệnh chỉ vì an Thân tại Tài. Các host khác chỉ có aggregate Tier1A input, không suy danh sách nhóm thiếu Tier1A. Quan Lộc và Thiên Di có deficit Tier1 cao, nhưng không mở thêm phạm vi thiếu evidence.

Geometry Tài host actual 52 nhóm gồm 6 VCD (12 input, 3 nữ); 46 nhóm có ít nhất một chính tinh. Roster đầy đủ trong JSON. Ô mới ngoài top15:
- Thiên Tướng/Tài 8 nhóm/16 input/4 nữ: 6 solo +2 Liêm/Tướng.
- Thất Sát/Tài 6/12/3: 2 solo +4 Tử Vi/Thất Sát; Tử Vi/Tài đồng đúng 4 nhóm, không cộng.
- Thiên Cơ/Tài 4/8/2 solo; Cự Môn/Tài 4/8/2 solo.
- Tử Vi/Tài 4/8/2 (đã giao với Thất Sát/Tài).
- Các ô top15 vẫn có hiện diện hình học; không lặp authoring. Không phải số nhóm đủ bài mới. Archive weak/empty inventory không có cả bốn ô TT/TS/TC/CM-Tài ở **Thân/Tài**, nên không gán nguồn blocker riêng cho 52 nhóm bằng flag thiếu. Những nhóm này hiện có evidence thiếu Tier1A lịch sử + occupancy; nguyên nhân current per-group vẫn UNKNOWN.

### Phu Thê nữ và bốn cung ưu tiên

| Cung | Lịch sử all624 Tier1 / Tier1A | Nữ group thực cast VCD / solo / pair | 8 nữ major-empty, lịch sử Tier1 |
|---|---:|---:|---:|
| Mệnh | 416/150 | 33/85/51 | 5 |
| Tài Bạch | 246/36 | 25/89/55 | 0 |
| Quan Lộc | 208/112 | 27/87/55 | 1 |
| Phu Thê | 148/88 | 28/85/56 | 0 |

Nữ Phu 169 group/312 input đã kiểm geometry (VCD 28/54 input, solo 85/152, pair 56/106). Không áp văn riêng sao vào VCD. Lịch sử toàn 624 Phu: Tier1 148, Tier1A 88, Tier2 16, Tier3 460, Tier4 0. Không có empty toàn bộ regime cả 624, nhưng derived-only không phải Tier1. Archive không có vector Tier1A/Phu riêng từng nhóm ngoài inventory; ít nhất 164/312 input nữ thiếu Tier1 và ít nhất 224/312 thiếu Tier1A (cận dưới do tổng cả giới chỉ 148/Tier1 và 88/Tier1A), không chuyển cận input thành count group. Không thể suy số nhóm nữ hiện tại thiếu combination/contextual hay nội dung quá chung từ số lượng bài. Chưa đo prose depth riêng từng nhóm.

Nhóm nữ major-empty 8: tất cả Phu Tier3. Actual Phu geometry: 4 Thiên Đồng solo (6 input, không đồng Âm/Cự/Lương), 1 Phá Quân solo, 1 Thái Dương solo, 1 Thất Sát/Vũ Khúc, 1 VCD (mỗi 2 input). Historical not_evaluable cell flags trong nhóm này: Thiên Đồng/Phu 4, Vũ Khúc/Phu 1, Phá Quân/Phu 1; không biến một star có mặt thành flag. Nhóm nữ Tier1-empty 1 (nằm trong 9 nữ weak): Tử Vi/Phu và Thiên Tướng/Phu cùng một nhóm. 9 nữ weak có geometry Phu: 2 VCD, 3 Âm/Đồng, 1 Cơ solo, 2 Phủ/Vũ, 1 Tướng/Vi. Chỉ flag Đồng, Cơ, Vi, Tướng mỗi ô một nhóm; các nhóm weak ngoài empty không có vector tier từng cung. 18/26 nhóm nữ an Thân tại Phu thiếu Tier1 (36 inputs; 16 Tier3, 2 Tier2); 8 có Tier1. Không suy tất cả 169 thiếu Tier1 hoặc nhầm 18 host thành mọi Phu.

## B05–B07: nguyên nhân có evidence và điều kiện nguồn

Đọc canonical artifact tại base theo candidateId giải mã (exact state/digest trong matrix), scan source registry KRB, kiểm 11/11 hash span nguồn từ locator (LF joined không trailing LF). Nguồn mới chưa xác thực/quyền chưa cleared; không trích bản nguồn. Direct source ≠ authority. Chỉ gói có predicate được hỗ trợ mới viết bài. Với cast VCD là thiếu chính tinh tại chính cung, không coi là matcher defect; phải dùng phạm vi formation trực tiếp riêng được duyệt, không chiếu sao thay tọa thủ.

| Cell mới | Evidence | Root-cause disposition |
|---|---|---|
| Thiên Đồng/Phu | 4 nhóm nữ empty đều solo, 4 historical not_evaluable; KRB19-PT-DONG J2:582; 5 released :1–5 | Existing interpretation; chưa suy lý do fail từng lá số. Bản :1 có điều kiện riêng, không áp recipe cohost. Historical flag NOT_EVALUABLE, precise trace UNKNOWN ở lane B. |
| Vũ Khúc/Phu | 1 historical female flag; J2:581; 5 released | Existing interp, phạm vi cặp Sát/hình khắc và ngoại lệ phải nguyên vẹn; current UNKNOWN. |
| Phá Quân/Phu | 1 historical female flag solo; J2:591; 4 released :2–5 | Existing interp; không mặc định không có bài là thiếu source. Vế nam nữ đều nêu trong sách nhưng các nhánh riêng vẫn cần đúng vai. |
| Thái Dương/Phu | 1 nữ empty có mặt, không có flag; J2:579–580; 2 released + :3 withheld | Không suy :3 có thể áp dụng; giữ held/rejected history. |
| Thất Sát/Phu | 1 geometry nữ empty pair; J2:590; 4 released | Không suy Vũ Khúc flag = Sát flag; điều kiện đồng cung và vế ngoại lệ cụ thể. |
| Tử Vi/Phu & Thiên Tướng/Phu | cùng 1 female Tier1-empty; J2:577/588; 6/5 released tương ứng | Không cộng hai ô thành hai nhóm. Reciprocal khác chiều, không tự đồng nhất. |
| Thiên Cơ/Phu | 1 female weak flag solo, J2:578, 4 released | Existing interp, quan hệ và lời lịch sử giữ nguồn; UNKNOWN current. |
| Thiên Tướng/Tài | 8 geometry, 5 released :2–6; J2:648 | NEEDS_DOMAIN_DECISION nếu vế direct còn unresolved; không khẳng định tất cả thiếu bài; xem H audit. |
| Thất Sát/Tài | 6 geometry, duy nhất :1 RELEASED derived Level-C; COVERAGE_MATRIX SOURCE_LIMITED | **MISSING_SOURCE** cho explicit-own-star. J2 Tài mục 648–652 không có entry Thất Sát; J2:639 thuộc mục Vũ Khúc, directional. Không duplicate/prose từ general basis; cần nguồn riêng có phép. |
| Thiên Cơ/Tài | 4 solo geometry, 4 released; J2:636 | Existing interp; current root cause UNKNOWN. |
| Cự Môn/Tài | 4 solo geometry, 5 released; J2:646–647 | Existing interp; current root cause UNKNOWN. |

B07 check gender: KRB19-PT-DONG ghi tuổi chồng/vợ theo vai lịch sử, không chuyển lời cưới muộn của nam thành dự đoán nữ, không định tuổi kết hôn. KRB27-PT-VU/SAT có vế đếm vợ hoặc nhờ vợ; giữ nghĩa nam-facing, không bắc cầu sang đếm chồng. KRB27-PT-TUONG có lời về chồng và quan hệ lịch sử; KRB3-PT-DUONG có vế nhờ vợ; KRB4-PT-CO và KRB6-PT-ZIWEI mô tả tuổi/đức tính theo vai, không chuyển thành gender-neutral hay lời khuyên. KRB27-PT-PHA có vế nam/nữ đều nêu rõ, nhưng không tự chuyển các nhánh riêng. Không thêm gender predicate nếu chưa được authority. Tất cả nguồn hiện chỉ là reproduction pin, không khẳng định số người, đạo đức, tuổi cưới hoặc định mệnh.

**Runtime giới hạn:** lane B thử defaultV3Release.warm() trong read-only shell, log `V3_BOOT_ERROR:AUTHORITY_V1_UNAVAILABLE`. Lane D/J2 độc lập xác định temp Git config bị EROFS; sau cho phép temp write đúng phạm vi, exact boot 1593 released/ready/no diagnostics. Không claim lỗi engine cố hữu, không lặp boot/tracing toàn bộ mục tiêu (resource policy). 364 cast geometry PASS, không phải runtime query. Per-group candidate evaluation, selection suppression, combination eligibility, context coverage, parent A overlap traces (nếu có) là evidence riêng, **không gán UNKNOWN thành MISSING_PREDICATE/INSUFFICIENT_AUTHORITY/RUNTIME_SELECTION/CORRECTLY_NOT_APPLICABLE khi chưa có trace**. Kết luận thiếu nguồn Thất Sát/Tài giới hạn ở explicit own-star, không nói Level-C fail.

## B08–B09: union, ưu tiên và bàn giao

Set union bằng full reportingKey trong memory; không ghi khóa. Các tập rời nhau: 52 Thân/Tài thiếu Tier1A lịch sử (104 input, 26F); 8 nữ major-empty (14 input); 9 nữ weak (12 input, chứa 1 Tier1-empty); 18 nữ Thân/Phu thiếu Tier1 (36 input). Union 87 groups/166 raw input, 61F/26M, đây **tập mục tiêu hổng lịch sử đã biết**, không phải số group mới phát hiện hoặc có thể mở khóa. Giao A: tất cả 8 female major-empty, gồm 7 residual chưa flag top15, nhưng **0** giao Thân/Tài hay nữ Thân/Phu thiếu Tier1; không cộng lại 8/7 giữa A/B. 169 nữ scope toàn bộ cast; phần không thuộc union chưa suy gap theo từng cung. Thân/Tài geometry 6 nhóm VCD không gán sao giả.

Bàn giao H theo thứ tự thực tế đã báo incremental: Thiên Đồng/Phu (4F flag solo, cùng backlog A); Thiên Tướng/Tài (8 host groups); Thất Sát/Tài (6 host groups, NEEDS_SOURCE, 4 overlap Tử Vi); Thiên Cơ/Tài và Cự Môn/Tài mỗi 4. Chọn tối đa 8 toàn campaign, source readiness ưu tiên hơn volume; không cộng geometry thành marginal gain. Positive witness đề xuất theo cấu hình trực tiếp; negative wrong function palace; near-miss chỉ xung/tam hợp hoặc đổi solo/cohost; unresolved nguồn/authority; nữ/nam phải giữ chính xác vai nguồn. Actual cast negative control là 6 VCD ở host và 28 VCD ở Phu: không tạo explicit major item chỉ từ Thân hay sao ngoài cung. Rule eligibility, actual outcome và release gain: NOT_MEASURED/UNKNOWN. Không gọi gói ready publication.

Reproduce read-only: lấy archive exact raw pin, `Map(all338NormalizedGroupSummaries, groupKey)`, dùng prepared manifest lọc `r.input.gender === -1 || byKey.get(r.expectedReportingKey).thanCuFunctionId === 'tai_bach'`. Cast, chọn bốn cung, compare sorted category chinh_tinh roster + branch/host giữa hai member, đếm unique/group input ratio. Tính union và historical flags như D, filter nữ trước; check host byFunction aggregate historical. Match source locators đọc UTF8 LF lines, hash; giải mã candidateId b64url, join exact `P2:<star>:<palace>:`. Không mở raw sealed data, không commit source text, birth, receipt. JSON parse PASS; scope chỉ hai file G, đề nghị reviewer E đối chiếu trước push.
