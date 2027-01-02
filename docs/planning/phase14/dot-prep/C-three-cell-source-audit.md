# C — Thất Sát / Tử Tức, Thiên Lương / Tài Bạch, Vũ Khúc / Tật Ách

**DRAFT — không phê duyệt, không xuất bản, không cấp ID V3.** Baseline `ae23a3541b53ac2646747794ada20e1301861f57`; chỉ đối chiếu main. Các lý do dưới đây là nguyên nhân có thể kiểm tra của phạm vi bị giữ, không phải phân rã toàn bộ lượt NOT_EVALUABLE lịch sử. Không chạy lại benchmark hay mở holdout.

| Semantic key cục bộ | Lượt NOT_EVALUABLE 50k lịch sử / hạng | Thẻ hiện tại | Trạng thái |
| --- | ---: | --- | --- |
| C-TS-TT-scope | 2.868 / 5 | 3 released, 0 withheld | NEEDS_DOMAIN_DECISION |
| C-TL-TB-fall | 2.826 / 6 | 4 released, 0 withheld | NEEDS_DOMAIN_DECISION |
| C-VK-TA-gaps | 2.741 / 8 | 5 released, 0 withheld | NEEDS_SOURCE |

Cơ sở đếm: báo cáo `docs/engineering/release-preparation/phase13a-baseline-and-measurement/PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md`, §6; đối chiếu danh mục thực tế tại `backend/src/knowledge/v3Release/v3-release.v1.json`, giải mã candidateId về unitId (không đếm từ ledger nghiên cứu v15, có dòng NO_UNIT lịch sử). Đây là số vị trí sao, không phải số người hay mức tăng phát hành.

## Nguồn và ranh giới

- J2 = Tử Vi Đẩu Số Toàn Thư, bản chép điện tử iztro quyển 2, editionId `iztro-juan2-2f00e2ab0c80` trong `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json`. Tệp nguồn `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, SHA256 toàn tệp LF `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Hash dòng dưới đây = LF_SPAN_NO_TERMINAL_LF; không sao chép nguyên văn. Profile brightness contentSha256 `f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555`. SourceAuthentication và rights vẫn UNRESOLVED; không suy ra xác thực bản khắc hay quyền từ việc có file. Chỉ biên soạn diễn ý, theo OD-REL-03/04.
- J2:621 `eb81f6a4aeca698cb444f31bef01fdcdb7546e0095709a047dd8f31d3e7caefc`.
- J2:649 `5f12d80fbee3224231c01377fcd114f6eab020e6f9df28b86299e55a66ba1f8b`; J2:650 `32ab44d27e8f6d0374c656ceeb8ac9afcbdcb6febcd057f4bd0e665d3f2f9564`; J2:338 `5cc110a81f67600d6769b3a9d8b5305f2b8d9d1f4375506f048d21fe9629c162`.
- J2:668 `8c379bc78b9246d272678d735558f2636870108ff3e5a2114e7d460e1098e0b1`; J2:184–189 là sáu dòng bảng vị trí Vũ Khúc (tọa thủ tại 12 địa chi). J2:664 `68f8092ca016f30a51db79b4f1c7b2658b8aa73fcbbe8eaff4bb110d572d2b48` yêu cầu xét Mệnh và Tật Ách, không tự chuyển thành công thức tổng hợp.

## C-TS-TT-scope — không tạo lại ba ý đã có

J2:621 có ba vế: đơn thủ cô quạnh và một con theo cách nói cổ; Tử Vi đồng cung gặp thêm cát tinh thì ba con; gặp lục sát thì lời rất nặng về không con hoặc con khó dạy phá gia nghiệp. Ba ý đã tồn tại:

| Unit hiện tại | Content digest | Scope hiện hành |
| --- | --- | --- |
| P2:that_sat:tu_tuc:1 | e83bba9fd628e364bda95ee58438c0ce1094b7b7194e7600726f4a334d13fe56 | Thất Sát chính tinh duy nhất; không áp cho cặp chưa xác định |
| P2:that_sat:tu_tuc:2 | 7e9978271998a77b8ba08cfe48be139aebf3ef1ef0f0f0dea4f1ae0a891e134b | Tử Vi cùng cung Tỵ/Hợi, có cát tinh đã xác định; Lộc Tồn duy nhất còn chưa rõ |
| P2:that_sat:tu_tuc:3 | f600563711c2181cac5cd113cfb4c199674b4f2bdb058e41c725153d0c543d1f | Lục sát tại bản cung, phạm vi toàn mục theo quyết định hiện hành, ghi nhận cách đọc gắn cặp Tử Vi; đối cung hoặc peer phụ tinh chưa rõ |

Nguồn rule: `docs/knowledge/research/v3-p2-batch-e-units/tu-tuc-units-e.json` (1/2), `docs/knowledge/research/v3-p2-major-p10e-m1/units.json` (3). Đặc biệt :1 condition có hai nhánh cùng Vũ Khúc/Liêm Trinh với operand `formation` UNRESOLVED; convention SCOPE-1 ADD/SOLO_GATE_REMOVE là phương án, không phải quyền áp dụng chung. Tách vấn đề phạm vi opening với vế cuối EX-1 và co-serving CO-1; không lấy nghĩa riêng của Vũ Khúc/Liêm Trinh tạo bài cặp. Cần quyết định được gắn đúng unit/digest liệu opening có áp vào hai cặp không có vế riêng, nếu ám chỉ thì phạm vi sát và phụ tinh có giữ hay thay bằng trường hợp cùng chiều/đối chiều. Giữ lời nặng và giới hạn dự đoán sinh sản, không biến biểu tượng cổ thành tiên đoán số con. Không có bài mới khi chưa có phạm vi bằng chứng.

Witness đề xuất (chưa chạy): positive đơn thủ tại Dần không có sát/peer → :1; negative Thất Sát ở cung khác → không ứng; near-miss Tử Vi đồng cung có cát tinh duy nhất là Lộc Tồn → giữ chưa xác định cho :2; unresolved Thất Sát–Vũ Khúc ở Tử Tức, không sát/peer → không tự mở :1. Với :3, sát tại bản cung là trigger, sát chỉ xung chiếu không được chuyển thành trigger; điều kiện phụ tinh làm trạng thái chưa rõ phải được giữ. Anti rà `backend/src/knowledge/semantics/domainContracts/` và bộ selector `backend/src/knowledge/v3Release/v3Execution.js` theo đúng unit trước khi thay phạm vi. Không sửa code trong gói này.

## C-TL-TB-fall — vế J2:649 hãm còn thiếu

| Unit hiện tại | Content digest | Scope hiện hành |
| --- | --- | --- |
| P2:thien_luong:tai_bach:1 | aa6de8a5c35f9b902e76399bc6d6961028637c29e649d7ae4d0858cb53990dcb | đơn thủ nhập miếu, không mở rộng vượng/hãm |
| P2:thien_luong:tai_bach:2 | 3a6ddd883c8d491d85faf5942fd1d03cb428cb87c5a1b71049f6ccc76857e378 | Thiên Đồng đồng cung Dần/Thân, tự gây dựng tài |
| P2:thien_luong:tai_bach:3 | 3dc024c21c6fd1bc31ddf7254b005ae6b24c9137c5faa9eb735d9053bb2b7f92 | Thiên Cơ đồng cung Thìn/Tuất, tài khó phát, thay đổi mới thành |
| P2:thien_luong:tai_bach:4 | d9cf7f0336d19f001f28dc18e562b8524cc5700d0eda86b21656bc6555403700 | đơn thủ + lục sát tại bản cung, trước khó sau dễ, chỉ đủ sống |

Source units: `docs/knowledge/research/v3-p2-batch-g3-br-units-r2/tai-bach-units-g3r2-disputed.json`; `docs/knowledge/research/v3-p2-major-p9c-k1/units.json`; `docs/knowledge/research/v3-p2-major-p11b-p4/units.json`. J2:649 nói nhập miếu phú quý nhưng hãm cung phải khó nhọc kiếm tiền qua ngày, rồi tiếp ngay vế Thiên Đồng đồng cung tự lập tài hơn tổ nghiệp. Hãm là vế riêng còn thiếu card, không phải vế của :4 (trigger lục sát). J2:334–338 bảng vị trí ghi nhập miếu ở Tý/Ngọ, Mão (Dậu đắc, cùng Thái Dương), Thìn/Tuất (cùng Thiên Cơ), Sửu/Mùi, Dần (cùng Thiên Đồng); **Thân hãm đi cùng Thiên Đồng**. Như vậy cấm bịa Thiên Lương đơn thủ hãm. Suy ra phạm vi khả thi của vế hãm sẽ giao với chính vế favorable :2, nếu quyết định giải thích cho phép áp trên co-host. Chưa có quyền quyết định thay thế, không tự suy ra phải cộng hoặc triệt tiêu. Thiếu chính xác quyết định cho vế hãm khi cùng Thiên Đồng: pair replaces opening vs report both separately vs chưa đủ căn cứ; thêm điều kiện sát/peer hiện có. Điểm ưu tiên: dù J2:649 đủ nghĩa từng vế, lựa chọn phạm vi và nonnetting của hai vế phải do reviewer đủ quyền quyết định. Không suy diễn hãm = nhàn.

### Bản biên soạn riêng, có điều kiện, chưa đủ quyền áp dụng

- `paragraphs`: Theo Tử Vi Đẩu Số Toàn Thư, phần luận cung Tài Bạch, vị trí hãm của Thiên Lương mang lời nhận định bất lợi về sức kiếm tiền: phải nhọc công tìm tài để chu cấp sinh hoạt qua ngày. Lời này phân biệt mức tài lực và công sức theo thế hãm với vế nói về phú quý khi nhập miếu. Trong thực tế đọc lá số theo trường phái này, trọng tâm của lời luận là sự vất vả trong việc mưu sinh, không phải một số tiền, một nghề nghiệp hay thời điểm cố định.
- `conditionVi`: Chỉ xem xét khi Thiên Lương tọa thủ cung Tài Bạch và có độ sáng hãm xác định bằng đúng bảng vị trí của bản quyển 2; trong bảng ấy vị trí Thân đi cùng Thiên Đồng. Việc áp dụng vế hãm cho trường hợp đồng cung này vẫn chờ quyết định phạm vi. Không áp cho vị trí nhàn, đắc, vượng hay độ sáng chưa biết.
- `exclusionVi`: Không chuyển lời của vế hãm sang các cung chức năng khác. Những trường hợp gặp sát tinh hoặc phụ tinh có lời riêng không được tự quy về vế hãm; việc loại trừ hay cùng nêu cần căn cứ được chấp nhận.
- `relationNoticeVi`: Cùng mục có vế thuận lợi khi Thiên Đồng đồng cung nói về tài do tự gây dựng, và vế khác khi gặp lục sát nói trước khó sau dễ, chỉ đủ chi dụng. Vế hãm và hai vế ấy có điều kiện riêng. Chưa có quyết định về phạm vi chồng lấn; chưa được nối hai lời thành kết luận chung hoặc lấy một vế làm nhẹ vế kia.
- `cautionVi`: Đây là diễn giải biểu tượng tài vận truyền thống, không phải cam kết thu nhập hay lời khuyên đầu tư.
- `attributionVi`: Tử Vi Đẩu Số Toàn Thư, bản chép điện tử iztro, quyển 2, cung Tài Bạch, mục Thiên Lương; bảng vị trí của sao Thiên Lương.
- `sourceDisclosureVi`: Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.

Witness đề xuất (chưa chạy): positive-candidate Thiên Lương–Thiên Đồng tại Thân/Tài Bạch, brightness hãm, không sát/peer → giữ :2 hiện có, với vế hãm chỉ xét sau quyết định; negative cùng cặp tại Dần nhập miếu → không ứng vế hãm; near-miss chính tinh khác trong cung có Thiên Lương nhưng độ sáng do bảng khác gán hãm → không dùng để thay J2; unresolved độ sáng thiếu hoặc xung đột profile, hoặc thêm sát tinh → không phát hành vế hãm. Anti xác minh predicate brightness + cohost + policy phạm vi tại P2 executor, kiểm tra đúng source profile, không chấp nhận client profile. Không thay :2 cũ, không có approval.

## C-VK-TA-gaps — hãm và hai cặp chưa có câu riêng

| Unit hiện tại | Content digest | Scope hiện hành |
| --- | --- | --- |
| P2:vu_khuc:tat_ach:1 | cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46 | đơn thủ Thìn/Tuất; tai ách và thương tích thuở nhỏ |
| P2:vu_khuc:tat_ach:2 | 6db2511e373d1fb8e0221462adceea83caba98a48c39e2e099747b655ff9313d | đồng Thiên Tướng Dần/Thân; ám tật |
| P2:vu_khuc:tat_ach:3 | 044cc81aaaa239d0f9fdfd3b2e9173fd9eba6e7a7eec591e90eefcf1cd645697 | đồng Thất Sát Mão/Dậu; huyết tật |
| P2:vu_khuc:tat_ach:4 | 2434d09098f86de859c9f1037c731b9fc44e910f7be7ae2df5156a7e095c021a | đồng Tham Lang Sửu/Mùi, miếu/vượng; vô tật |
| P2:vu_khuc:tat_ach:5 | d52a0cebbf6ab12ec41eceaa6e907f2625c38ac8c7a55731229d38cdd128975b | đơn thủ Thìn/Tuất, đồng cung Kình hoặc Đà; hay gặp tai ách |

Source units: `docs/knowledge/research/v3-p2-wave-h-br-units/tat-ach-units-whb.json` (:1) và `docs/knowledge/research/v3-p2-major-p10e-m1/units.json` (:2–5). J2:668 còn vế hãm địa thêm tứ sát, nêu tật mắt, tay chân, trĩ, phong sang. Bảng J2:184–189 đầy đủ 12 chi: Tý/Ngọ vượng cùng Thiên Phủ; Mão/Dậu lợi cùng Thất Sát; Dần/Thân đắc cùng Thiên Tướng; Tỵ/Hợi bình cùng Phá Quân; Thìn/Tuất nhập miếu đơn thủ; Sửu/Mùi nhập miếu cùng Tham Lang. Không có địa chi hãm trong chính bảng. Do đó chưa có config hợp lệ để kích hoạt vế hãm theo J2; không lấy profile khác thay và không dùng tứ sát một mình làm trigger. Vế hãm đã nêu ở exclusions của released :1/:4, không phải nội dung chưa biết. Cần bản/phiên bản được đối chiếu đủ ngữ cảnh giải được 'hãm' ở câu Tật Ách hoặc xác định khác bảng vị trí, và quyết định phạm vi toàn mục/cặp Tham Lang. Cặp Thiên Phủ, Phá Quân không có vế riêng ở J2:668; không diễn từ ý nghĩa từng sao, cần dòng trực tiếp về cặp hoặc quyết định opening dùng được trong cặp.

Witness đề xuất (chưa chạy): positive đã có Vũ Khúc đơn thủ Thìn + Kình bản cung, không peer/sát khác → :5; negative Kình chỉ tam hợp → không kích hoạt :5; near-miss Vũ Khúc–Tham Lang Sửu và tứ sát → không tự chuyển qua vế hãm, loại :4 theo điều kiện hiện hành; unresolved hãm từ profile khác / dữ liệu độ sáng thiếu → không phát hành, giữ bất định; Vũ Khúc–Phá Quân đồng cung Tỵ → không tự áp opening. Không đưa chẩn đoán bệnh thực tế hoặc tiên đoán tử vong.

## Tết và giới hạn đo

Dựa trên bảng lịch sử nhóm development do lane D phân tích từ báo cáo accepted: các flag Thất Sát Tử Tức :1/:3 và Thiên Lương Tài Bạch :1/:2 cùng chạm 2 major-empty reporting groups (1 nữ/1 nam, 4 đầu vào), cũng trùng nhóm Cự Môn Thiên Di :1; Thất Sát :3 có flag trên 4 weak groups (2 nữ/4 đầu vào). Flag blocker lịch sử không phải điều kiện match, không cộng số nhóm giữa các đề xuất. Vũ Khúc Tật Ách chưa đo riêng. Khả năng tăng clean/released cho cả ba ô = UNKNOWN; không có chart mới đã chạy hay claim release. Yêu cầu Anti khớp exact semantic key sau Phase13, loại trùng, thêm witness cả positive/negative theo profile/authority đúng, đồng thời lấy QA/editorial độc lập nếu thay thẻ. Không có kết luận nào ở đây xác thực nguồn, giải quyết quyền, hoặc cấp quyền thay đổi runtime.

## Kiểm tra đã thực hiện

Đọc metadata artifact thực tế, các unit research/source locator và các editorial condition/exclusion. Hash lại byte toàn nguồn và các dòng dùng trực tiếp bằng SHA256 ở checkout exact main; đối chiếu bảng vị trí và 12 digest thẻ đã phát hành. Không dùng historical cell-ledger để đếm hiện tại. Witness trên là đề xuất chưa thực thi; independent technical review còn chờ, không được dùng làm official QA/editorial.
