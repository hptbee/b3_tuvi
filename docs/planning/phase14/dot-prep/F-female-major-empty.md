# F — Bảy nhóm nữ major-empty ngoài cờ top 15 (Batch 4 A01–A09)

**DRAFT / READY_FOR_ANTI cho phân tích cấu trúc, KHÔNG phải release.** Main thực tế dùng `ae23a3541b53ac2646747794ada20e1301861f57`; PR #1212 draft tham chiếu `c08a61f55a6b1a9b60d77b58730c5fd6443c8f98`. Không dùng nhánh Anti, không mở holdout. [Ma trận F](F-female-gap-matrix.json) là dữ liệu nhóm giả lập development, không chứa raw input ID, group hash, ngày/giờ sinh hoặc prose nguồn. Đọc cùng [D](D-tet2027-priority.md), [handoff Batch 1–3](HANDOFF.md).

## A01–A03. Cohort và reconciliation

Nguồn [archive Tết 13A](../../../engineering/release-preparation/phase13a-baseline-and-measurement/phase13a-tet2027-624-baseline.v1.json), raw SHA-256 `37a048542ca5a793616008f25288ec23e710e7f0fad50cc897e3b654f85e0ba1`; deterministic digest `4f2908abd9d89143f1809bee7b4ba4c1556ccb657335486f7f3d67227c263f5c`. **Đây là archive lịch sử Phase12** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e`, không phải kết quả runtime hiện tại. [Protocol](../../../../scripts/evaluation/phase13TetProtocol.mjs) khóa input manifest digest `a75be6499057e8ca27550bdda495ab0b35f12220ae0b446c10c4f7ff439ed582`.

| Population | Raw input | Reporting groups |
|---|---:|---:|
| Primary | 624 | 338 (312 canonical keys) |
| Controls riêng | 96 | 52 (48 canonical keys, không chạy lại) |
| Nữ | 312 | 169 |
| Female major-empty lịch sử | 14 | **8** |
| Female major-empty giao top15 | 2 | 1 |
| Female residual ngoài top15 | **12** | **7** |

Lời giao việc trong PR comment nhắc 9 nhóm nữ major-empty; archive đếm 8 (9 là nữ trong union flags top15 qua major-empty + weak, không phải nữ major-empty). Giữ số thực; `8 - 1 = 7`. Cờ top15 trước đây 4/15 major-empty (1F) và 15/20 weak (8F); union 19/9F/28 inputs, hai Tier1-empty nằm trong weak. Không thay denominator, không cộng chồng.

Dùng `verifyTetArchiveAndPrepare()` (raw pin, 624/338, controls 96/52; protocol 6/6 PASS của Batch1 vẫn đúng; không lặp test). Filter `emptyMajorGroups` theo `gender===-1`, loại group nếu `notEvaluableMajorCells` giao top15 (xem README). Gán F01..F07 theo thứ tự archive còn lại; map nội bộ lên `priority.expectedReportingKey`, không tiết lộ khóa thô. Với 12 inputs thuộc 7 groups, dùng `normalizedChartCastOf({name:'',...row.input})`, xác nhận `natalFactGroupKeyOf(cast)+'|lateTy:'+(hour===23?1:0)` bằng key archive, đồng nhất toàn bộ cấu trúc các members trong từng reporting group. **12/12 cast valid, 0 lệch key, 0 lệch cấu trúc cell.** Chỉ 7 groups, dù F02/F03 có cùng cấu trúc cell đang kiểm. Không gộp theo layout hay thay thế lateTy.

## A04–05. Truy vết thực tế và phân loại

Ma trận ghi 26 ô lịch sử có cờ và 30 unit IDs đã xuất hiện trong các nhóm; đối chiếu ledger/artifact hiện tại: 30/30 unit IDs đã **released**, sourceAuthentication/rights đều UNRESOLVED. Đây là tồn tại card, không suy ra served, cũng không loại trừ thiếu bài khác. Không gán nguyên nhân MISSING_INTERPRETATION chỉ từ cờ; không đổ lỗi RUNTIME_SELECTION khi chưa có trace. Tất cả sao flagged được cast đúng cung, độ sáng known; không có bằng chứng MISSING_INPUT ở tầng cấu trúc này.

| Local key | Members | Cấu trúc triage thực chạy | Historical unit | Phân loại ở tầng nghiên cứu |
|---|---:|---|---|---|
| F01 | 2 | Phủ M + Vũ Khúc V ở Ngọ; Kình tại host | Phủ/Huynh :1 | INSUFFICIENT_AUTHORITY cohost/formation + adverse host |
| F02 | 1 | Phủ M + Vũ Khúc V ở Tí; không local lục sát, Đà tam hợp, Kình đối | Phủ/Huynh :1 | INSUFFICIENT_AUTHORITY cohost/formation |
| F03 | 1 | Cùng cấu trúc flagged F02, khác reporting group | Phủ/Huynh :1 | INSUFFICIENT_AUTHORITY cohost/formation |
| F04 | 2 | Phủ B đơn thủ Mão, Tả Phụ host; đối Không và Vũ/Thất Sát | Phủ/Quan :4 | UNKNOWN exact effective cause / INSUFFICIENT_AUTHORITY: raw display B không chứng minh source-grade [M] hay phủ định [M]; runtime NOT_EVALUABLE, không gọi CORRECTLY_NOT_APPLICABLE |
| F05 | 2 | Phủ M + Vũ Khúc V ở Tí, Kiếp host | Phủ/Huynh :1 | INSUFFICIENT_AUTHORITY cohost/formation + adverse host |
| F06 | 2 | Tử Vi V + Thiên Tướng V ở Thìn, Tả Phụ host; Linh tam hợp | Tử Vi/Quan :3 | INSUFFICIENT_AUTHORITY declared unresolved peer/formation |
| F07 | 2 | Phủ Đ đơn thủ Hợi, Hỏa+Khôi host, Kình tam hợp, Đà đối | Phủ/Huynh :2 | INSUFFICIENT_AUTHORITY opposite tail/formation |

Đây là **chẩn đoán tại declared definition + actual geometry**, không phải final root-cause từng historical outcome. Những cell khác trong F01..F07 có đầy đủ branch, brightness, cohost, released digest ở ma trận; nguyên nhân historical chưa đủ evidence là UNKNOWN. Không tuyên bố sai engine chỉ vì chưa match. Đối chiếu authority và runtime trace riêng bên dưới.

### Nguồn/predicate cho ba ô ưu tiên

Các definition đọc từ exact baseline. Source text J2 derived packet raw SHA `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Quyền và xác thực nguồn chưa được nâng; dùng locator và paraphrase phạm vi, không công bố nguyên văn.

| Unit | Nguồn, locator digest | Định nghĩa / exact limitation |
|---|---|---|
| `P2:thien_phu:huynh_de:1` | J2:560 line SHA `2872c857201a46a7e6552ba365141167b1af3f7653650417922eabc98d4db8d5`, [huynh-de-units](../../../knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json) raw `9b3d692b0979067fafaa2046bd53601e836be9bdf664f921a5eb26ad4b381785` | Solo opening OR Vũ Khúc cohost + unresolved formation; sáu sát local adverse tail, peer branches unresolved. SCOPE-1/EX-1/B3-ADJ-v1-016/CO-1/R-GRADE/RU.UNDEFINED_SET declared, không giả định generic authority. **Thiếu source trực tiếp cho Phủ–Vũ Khúc Huynh Đệ**, không đọc opening như pair. |
| `P2:thien_phu:huynh_de:2` | J2:560 cùng pin, [P10E M2](../../../knowledge/research/v3-p2-major-p10e-m2/units.json) raw `d84f35e2809bc4396fe6f3876bdb9fd239d5a62d38ae0bc13eec308da5ab76ab` | Solo + local six-malefic branch; opposite six-malefic unresolved formation exclusion; giữ peer scope. F07 có local Hỏa, đối Đà. Cần giữ CT13, P2-KIAN/KONG/SISHA gates, không đồng nhất local/tam hợp/xung. |
| `P2:thien_phu:quan_loc:4` | J2:745 line SHA `1d2c54e92ab7dfa18cc191f41e8c33886f30598fa7dbaba97fa9df8896735965`, [P9C K1](../../../knowledge/research/v3-p2-major-p9c-k1/units.json) raw `d444a3a4a3d4a959f19cc3762cb01f30305ce2d0c0068fff41bfb3d95c1e58f1` | Exact solo and M-only; F04 raw display B cannot establish or refute source M. Host adverse/hao exclusions and unresolved opposite/peer group. Cần xác định source grade và peer/spatial authority chính xác, không mở M thành B/V. CT13/P2-BR/P2-HAO/KONG/SISHA declared. |
| `P2:tu_vi:quan_loc:3` | J2:738 line SHA `aa2a1aea9715e635a14860697fb14f68bcec1ff4db330680bce564f309a231f2`, [P8B depth](../../../knowledge/research/v3-p2-major-p8b-depth/units.json) raw `901ef0d07b4bf95ba89aa3a5c5659c9250232a75a200d6b329f3dab489be8677` | Actual pair Tử Vi–Thiên Tướng, local six-malefic exclusion, unresolved opposite and local peer formations. F06 Tả Phụ local, Linh tam hợp. CT13/P2-KONG/SISHA declared. Không net polarity hoặc biến peer arm thành positive. |

Các source-backed base limbs đã có unit, không tạo duplicate prose. Lane H nhận intermediate evidence để chỉ author delta có nguồn. Với nền dữ liệu lịch sử góc nhìn nam, không đổi sang luận nữ khi chưa rõ phạm vi; bốn predicate trên không khai báo gender, điều đó **không đủ** chứng minh source gender-neutral. Không thêm filter giới/tết.

## A06–09. Ranking và handoff

| Cell ngoài top15 | Residual female historical flags | Local keys | Giao nhóm mới nếu đi theo 3 ưu tiên |
|---|---:|---|---:|
| Thiên Phủ/Huynh Đệ | 5 | F01 F02 F03 F05 F07 | 5 |
| Thiên Phủ/Quan Lộc | 1 | F04 | 1 |
| Tử Vi/Quan Lộc | 1 | F06 | 1 |
| Thái Âm/Mệnh | 4 | F01 F02 F03 F05 | 0 |
| Thiên Đồng/Phu Thê | 4 | F01 F02 F03 F05 | 0 |
| Thất Sát/Nô Bộc | 3 | F01 F05 F07 | 0 |
| Thiên Lương/Quan Lộc | 2 | F05 F07 | 0 |

Không cộng 5+4+4+3… thành số lá số. Three-cell set-cover đúng 7/7 residual **historical flagged groups**, không phải 7 eligibility, không phải gain. Phủ/Huynh còn flags ở 3 nhóm nam major-empty, tổng 8 nhóm F+M ngoài top15 trong inventory; hai ô Quan flags nữ 1 mỗi ô và nam 0. Nguồn/predicate chưa đủ để nói actual male/female reuse; cùng fixture semantics ngoài gender phải thử sau domain acceptance. Vì 5 nhóm Phủ/Huynh đều có điều kiện chưa đủ hoặc adverse, rank theo impact không thay source readiness. Lane H nên ưu tiên Phủ/Huynh :1/:2, Phủ/Quan B, Tử Vi/Quan peer; nếu nguồn không đủ chỉ giữ NEEDS_SOURCE/NEEDS_DOMAIN_DECISION.

**Thân + bốn cung**: 3 residual F04,F06,F07 an Thân tại Quan; F04 và F06 có cell triage tại đúng host, F07 có Thiên Cơ/Thiên Lương Quan flagged nhưng triage Phủ/Huynh không trực tiếp chữa host. F01/02/03 Thân Mệnh Tier1 lịch sử, F05 Thân Phúc Đức Tier3. Tất cả 7 Phu Thê và Tài Bạch thiếu Tier1; Mệnh 2 thiếu Tier1 (F05/F06), Quan 6 thiếu Tier1 (trừ F05). Lane G phải join bằng khóa đầy đủ trong bộ nhớ, chỉ công bố aggregate; không cộng overlap F–G.

### Witness

**Executed:** structural 12/12 cast và source locator/rule inspection, không phải semantic approval. F01/F05 là cohost+local-sát controls, F02/F03 cohost near-miss (opposite-only Kình); F04 raw-display near-miss proxy, not source-grade negative, F06 pair structural-positive + peer unresolved, F07 solo/local-adverse structural-positive + opposite unresolved. **Proposed** positive Phủ solo không lục sát/peer và exact accepted source scope; negative Phủ–Vũ cohost hoặc local adverse theo unit :1; :2 positive solo local Hỏa không opposite/peer unresolved, negative thiếu local sáu sát; :4 positive verified source M, negative verified source non-M (proposed), F04 raw B only near-miss proxy with effective evaluation unresolved; :3 positive pair no unresolved peer, negative wrong cohost/wrong palace, near-miss F06. Các case proposed cần unit authoritative execution, không tự viết outcome. Gender-specific control chỉ nếu nguồn/authority quy định, đối chiếu hợp lệ cùng cấu hình và cả hai giới.

### Runtime thực chạy tại accepted main

Chạy Node22  với temp-storage write hợp lệ (không sửa code hoặc authority); sử dụng manifest đã pinned và 12 input targets như trên. `defaultV3Release.warm()` → true, readiness ready, 1.593 released, [] diagnostics. Mỗi cast gọi `prepareCast(cast)` một lần rồi `interpretCastIdentified(cast, "COMPUTED", {starId,palaceId}, prepared)` cho đủ 14 chính tinh. Exit0, **168/168 selections COMPLETE**, 0 lệch member trace, artifact [F matrix](F-female-gap-matrix.json) giữ đầy đủ 98 distinct group-placement traces (không raw chart identifiers). Đây là runtime đã xác minh tại main, không phải chỉ log từ prior boot fail trong sandbox read-only.

| Group | NOT_EVALUABLE | NO_APPLICABLE | Released với undetermined peers | Clean |
|---|---:|---:|---:|---:|
| F01 | 6 | 8 | 0 | 0 |
| F02 | 3 | 11 | 0 | 0 |
| F03 | 3 | 11 | 0 | 0 |
| F04 | 8 | 6 | 0 | 0 |
| F05 | 9 | 5 | 0 | 0 |
| F06 | 8 | 6 | 0 | 0 |
| F07 | 5 | 8 | 1 | 0 |
| Weighted raw inputs | **78** | **88** | **2** | **0** |

Cả 7 nhóm vẫn empty **clean** major dưới tiêu chí anti-gaming. F07 có Minh Châu Xuất Hải đã served (`P3:formation:minh_chau_xuat_hai:1`) nhưng cùng selection có `M3:menh:thai_am:02` undetermined; không tính clean hoặc gain. Tất cả historical flagged cells trùng đúng current NOT_EVALUABLE set của từng group, và unit triage hiện có identity trong undetermined. F04 raw B không biến thành clean hoặc no_applicable; điều kiện [M] chỉ chứng minh giới hạn definition, chưa xác định exact effective authority/dependency khiến final result undetermined. Không gán runtime defect: selection có record, chứng cứ current traced not_evaluable/disjoint no_applicable. Các 88 no_applicable placements không được coi là gaps có thể mở khóa nếu không có predicate/source tương ứng. Exact historical root của các cell ngoài triage và exact effective decision arm vẫn UNKNOWN.

Số nhóm xác minh còn blocked eligibility: 7/7; source-ready for release 0; không đo actual lift, không có bản phát hành mới. Đây là actual baseline readiness/trace chứ không phải gain hay QA/domain/editorial approval.
