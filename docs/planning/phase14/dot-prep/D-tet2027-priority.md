# D — Tết 2027: ưu tiên bao phủ theo nhóm

**DRAFT / READY_FOR_ANTI cho phân tích ưu tiên, không phải luận giải hay quyết định chuyên môn.** Baseline Git `ae23a3541b53ac2646747794ada20e1301861f57` (main đã merge); không đọc #1203 hoặc kết quả chưa merge. Lịch sử đo Phase 12 tại `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`, không phải phép đo runtime mới tại baseline Git. Không có gain phát hành, candidate mới, review chính thức hoặc holdout.

## Nguồn, integrity và kiểm chứng

| Nguồn trong main | Git blob / SHA-256 raw LF |
|---|---|
| [Báo cáo Phase 13A](../../../engineering/release-preparation/phase13a-baseline-and-measurement/PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md) | `31263ef1dd280725f17d44c6d9a6d7af7919c17a` / `e6da03eb0910d35cd6f88aed1e6a13806e9126a731f41f20a1bbee1ccc60ba60` |
| [Tết baseline JSON](../../../engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json) | `570939929c2164791ff6aa2964544195e90cfc39` / `37a048542ca5a793616008f25288ec23e710e7f0fad50cc897e3b654f85e0ba1`; deterministicDigest `4f2908abd9d89143f1809bee7b4ba4c1556ccb657335486f7f3d67227c263f5c` |
| [Protocol](../../../../scripts/evaluation/phase13TetProtocol.mjs) | SHA-256 `27876d13c26acb241df79e3b6fbb1f6afb6f102dd53e5c2f2406b4cf305c0a00` |
| [Comparator](../../../../scripts/evaluation/compareTet2027Phase13.mjs) | SHA-256 `c0638a1daf955e42528c41165b13998de1e81de38842e7749ea177448546bf85` |
| [Rank contextual](../../../../scripts/evaluation/rankTet2027HeldContextual.mjs) | SHA-256 `9111a40c4b89cc950e03f4e6e8c0ac539e0fc09ad0559b445048865090d4717c` |

Đã chạy Node 22 tại exact main: `node --test scripts/evaluation/phase13TetProtocol.test.mjs` **6/6 PASS**, 0 fail, 0 skip, 3.03s; kiểm tra archive pin, input partition thật, sửa byte bị từ chối, CLI không route holdout, Git autocrlf filter và consensus synthetic. Không phải 6 phép thử luận giải. Đọc JSON aggregate được chấp nhận và tính giao nhóm bằng read-only. Không lặp lại 720 chart cast, 50k hay mở corpus niêm phong. Comparator chỉ so receipt nonholdout thật với raw SHA/head/tree độc lập; rank contextual yêu cầu đúng 224 ledger addition WITHHELD so predecessor, do đó không chạy giả bằng draft Phase14 chưa đăng ký trên main.

## Denominator và điểm yếu

- Cửa sổ UTC+7 30/01–11/02/2027 (23 tháng Chạp đến mùng 6), 13 ngày × 24 giờ × 2 giới = 624 raw inputs / 338 reporting groups / 312 canonical keys. Reporting key giữ cờ lateTy để tách Tý sớm/muộn, không suy diễn các đại diện thành người dùng thật.
- Control riêng 29/01 và 12/02: 96 inputs / 52 reporting groups / 48 canonical keys; lịch sử 246/1.344 clean (18,3%), mean Tier1 4,917; 0 lỗi. Không cộng control vào KPI chính.
- Lịch sử ở 624 input: 8.736 vị trí chính tinh, clean 1.810 (20,72%), explicit clean 1.236 (14,15%), NOT_EVALUABLE 2.940 (33,65%), 26 empty-major, 4 empty Tier1. Ở 338 nhóm: 4.732 vị trí, 976 clean, 663 explicit, 1.580 NOT_EVALUABLE, 15 empty-major, 2 empty Tier1; 20 nhóm Tier1 ≤2. 15 nhóm empty-major không giao 20 nhóm weak trong archive; 2 Tier1-empty ⊂ weak.
- Tier1 chỉ tính explicit/formation released và không undetermined, tuyệt đối không tính derived/Level-C; Tier2 explicit có peer taint; Tier3 derived; Tier4 uncovered. 624/624 có 12 cung với bất kỳ released regime, **không có nghĩa** đã luận đủ 12 cung substantive.
- Mệnh/Tài/Quan/Phu: 0/624 hoặc 0/338 đạt cả bốn Tier1. Histogram số cung ưu tiên Tier1 trên inputs: 0→50, 1→224, 2→256, 3→94, 4→0.

| Chỉ số | Nữ, 169 nhóm | Nam, 169 nhóm |
|---|---:|---:|
| Major clean / 2.366 | 487 (20,58%) | 489 (20,67%) |
| NOT_EVALUABLE / 2.366 | 798 (33,73%) | 782 (33,05%) |
| Priority4 major clean / 780 | 187 (23,97%) | 174 (22,31%) |
| Priority4 NOT_EVALUABLE / 780 | 270 (34,62%) | 288 (36,92%) |
| Tier1 cung trung bình | 4,923 | 5,012 |
| Tier1A cung trung bình | 1,805 | 1,751 |
| Empty major (raw inputs) | 8 (14) | 7 (12) |
| Empty Tier1 (raw inputs) | 1 (2) | 1 (2) |
| Thân host Tier1 | 72 (42,60%) | 90 (53,25%) |

Nữ kém 10,65 điểm phần trăm về Thân host Tier1 dù priority4 major clean cao hơn nam. Đây là đặc điểm cohort, không phải quy luật sinh lý hay giới. Không tạo điều kiện giới nếu nguồn không yêu cầu.

| Cung | Tier1 /624 | Thiếu Tier1 /624 | Tier1A /624 |
|---|---:|---:|---:|
| Mệnh | 416 | 208 | 150 |
| Tài Bạch | 246 | 378 | 36 |
| Quan Lộc | 208 | 416 | 112 |
| Phu Thê | 148 | 476 | 88 |

Thân là overlay trên cung function; 298/624 có Tier1, 66/624 có Tier1A; 8 Tier2 và 318 Tier3, không Tier4. Theo cung an Thân (104 inputs mỗi host): Mệnh 78, Phúc Đức 56, Quan Lộc 26, Thiên Di 38, Tài Bạch 64, Phu Thê 36 có Tier1. Tài Bạch host **0/104 Tier1A**, cần nguồn explicit thay vì viết thêm fallback. Cung an Thân của cặp major-empty giao A–C và cặp Tier1-empty đều là Quan Lộc: gói ở Tài/Di/Tử không trực tiếp cứu host này. 15 major-empty thiếu Tier1 tại Mệnh 8 nhóm, Tài 13, Quan 11, Phu 15; cả 2 Tier1-empty thiếu cả bốn. Không có inventory palaceTiers riêng cho tất cả 20 weak groups; giao ưu tiên cụ thể ngoài empty là UNKNOWN.

## Giao tám ô A–C với inventory lịch sử

Mỗi ô có ba cột nhóm, ghi **tổng (nữ, inputs)**. Không phải runtime match, không phải nhóm được mở khóa. Các ID dưới đây chỉ tham chiếu unit đã có trong inventory, không cấp ID mới.

| Lane / ô | 50k NOT_EVALUABLE slots | Empty major /15 | Empty Tier1 /2 | Weak Tier1 ≤2 /20 | Unit lịch sử cần xem |
|---|---:|---:|---:|---:|---|
| A Thái Dương/Tài Bạch | 3.821 | 0 | 0 | 0 | UNKNOWN ngoài weak inventory |
| A Thái Dương/Nô Bộc | 3.642 | 0 | 0 | 0 | UNKNOWN ngoài weak inventory |
| B Cự Môn/Thiên Di | 3.016 | 2 (1,4) | 0 | 4 (2,4) | `P2:cu_mon:thien_di:1` |
| B Tham Lang/Tài Bạch | 3.003 | 0 | 2 (1,4) | 2 (1,4) | `P2:tham_lang:tai_bach:2`, `:4` |
| B Tham Lang/Phu Thê | 2.788 | 0 | 0 | 1 (0,2) | `P2:tham_lang:phu_the:1` |
| C Thất Sát/Tử Tức | 2.868 | 2 (1,4) | 0 | 4 (2,4) | `P2:that_sat:tu_tuc:1`, `:3` (weak: `:3`) |
| C Thiên Lương/Tài Bạch | 2.826 | 2 (1,4) | 0 | 0 | `P2:thien_luong:tai_bach:1`, `:2` |
| C Vũ Khúc/Tật Ách | 2.741 | 0 | 0 | 0 | UNKNOWN ngoài weak inventory |
| **Union, không cộng hàng** | không cộng thành số lá số | **2 (1,4)** | **2 (1,4)** | **7 (3,10)** | |

- Cặp major-empty có đúng cùng ba ô Cự Môn/Di, Thất Sát/Tử, Thiên Lương/Tài; không thể quy thành sáu nhóm hoặc ba nữ. Bốn weak groups Cự Môn/Di và Thất Sát/Tử cũng là cùng bốn (2 nữ) và không giao cặp Tier1-empty Tham Lang/Tài. Tham Lang/Phu là một weak group riêng. Union của cả empty-major và weak là 9 nhóm (4 nữ, 14 inputs), trong đó Tier1-empty đã nằm trong weak. Không ô A–C nào trong các nhóm đã giao trùng cung an Thân, không được cộng host gain.
- Cột 0 chỉ nói không xuất hiện trong **inventory not_evaluableMajorCells của nhóm đó** ở baseline lịch sử; không phủ định applicability trên 624 inputs hoặc 50k. Không có vector per-slot theo từng chart trên archive này cho 338 nhóm ngoài các gap lists, nên giao A–C trên toàn cohort và controls là UNKNOWN. Không dùng aggregate count để suy ra tổ hợp riêng.
- Phương pháp tái lập: parse JSON nguồn; `Map(all338NormalizedGroupSummaries, groupKey)` dùng khóa đầy đủ giữ lateTy, verify 338 keys, bỏ hậu tố chỉ để kiểm 312 canonical keys, tổng memberCount=624. Với mỗi inventory emptyMajorGroups / emptyTier1Groups / weaklyCoveredTier1Groups, filter `g.notEvaluableMajorCells.includes(cell)`; đếm distinct full groupKey, female `gender === -1`, inputs tổng memberCount từ map. Với union dùng `.some(cell => cellSet.has(cell))` mỗi group một lần. Giao host dùng `thanCuFunctionId === palaceId` và `thanTier !== 'TIER_1_EXPLICIT_SUBSTANTIVE'`. Tuyệt đối không ghi groupKey/giờ/ngày đại diện ra draft.
- Sau tám ô, bảy ô còn lại top15: Thiên Đồng/Tài Bạch flags 3 major-empty nam; Tham Lang/Điền 2 major-empty nam; Tham Lang/Huynh 4 weak (3 nữ); Phá Quân/Tài 4 weak (2 nữ); Thất Sát/Mệnh 1 Tier1-empty nam (cũng weak, không lift bổ sung so Tham Lang/Tài); Tham Lang/Tử và Tử Vi/Huynh không flag trong ba inventory. Nổi bật 7 nữ empty-major chưa giao A–C. Các cell root-cause nữ toàn bộ 8 nhóm: Thiên Phủ/Huynh 5, Thiên Đồng/Phu 4, Thái Âm/Mệnh 4, Thất Sát/Nô 3; ngoài top15 user ưu tiên, chỉ là backlog pointer để Anti xét sau, không thêm scope.

## Handoff thứ tự và điều kiện

1. B Tham Lang/Tài: xác minh đúng :2/:4 cùng nguồn/cấu hình, điều kiện dương và âm; cả hai Tier1-empty có cờ. Nếu chỉ được phép derived, không tính Tier1.
2. C Thiên Lương/Tài + Thất Sát/Tử và B Cự Môn/Di: ba đường vào cùng cặp empty-major, ưu tiên nguồn có căn cứ chính xác, không cộng trùng. Tài là một trong bốn cung ưu tiên còn thiếu, nên hữu ích nếu được explicit.
3. B Tham Lang/Phu: ưu tiên chiều sâu Phu do deficit 476/624, có một weak historical group flag. Đừng tạo bài ghép sao không có nguồn.
4. A hai ô volume lớn nhất 50k, C Vũ Khúc/Tật giữ ưu tiên rộng; không tuyên bố lợi ích Tết chưa đo, vẫn xử lý độc lập.
5. Sau khi tích hợp, so lại semantic keys/digests với latest accepted main và baseline dev. E độc lập kiểm tra từng gói nguồn/điều kiện, phân biệt verdict nghiên cứu với QA/Editorial. Chạy cùng manifest 624 và 96, giữ vector theo sao/cung, paired member consensus, tách female/male và Thân host; kiểm chứng positive/negative/near-miss/unresolved của rule và không match ngoài cung. So trước/sau bằng comparator pinned, giảm NOT_EVALUABLE và empty distinct nhưng không đánh đổi clean/released cũ, không đổi palace. Chỉ báo KPI khi đã thực sự RELEASED/SERVED dưới quy tắc hiện hành.

**Trạng thái**: D priority aggregate đã kiểm chứng archive và protocol; gói mới chưa có runtime/receipt/review, tất cả applicability/gain/controls delta = UNKNOWN. Không mở holdout, không gán thẩm quyền, không sửa production.
