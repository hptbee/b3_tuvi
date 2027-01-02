# C2 — ba ô tiếp theo trong top 15

**DRAFT, chưa phê duyệt/phát hành** · accepted baseline `ae23a3541b53ac2646747794ada20e1301861f57`. Các ID dưới là tham chiếu hiện có, không cấp ID thực mới. Tất cả số lượt lấy từ báo cáo Phase13A §6 của development 50k; không phải số người duy nhất. Không mở holdout.

| Key cục bộ | Ô / NOT_EVALUABLE slots | Card released / withheld hiện tại | Trạng thái |
| --- | --- | --- | --- |
| C2-TS-M-stem-seat | Thất Sát Mệnh / 2.580 | 2 / 0 | NEEDS_DOMAIN_DECISION |
| C2-TL-TT-ziwei | Tham Lang Tử Tức / 2.514 | 3 / 0 | READY_FOR_ANTI (chỉ kiểm tra phạm vi, QA/editorial trước tích hợp) |
| C2-PQ-TB-tail-scope | Phá Quân Tài Bạch / 2.483 | 7 / 0 | NEEDS_DOMAIN_DECISION |

Nguồn chung: J2 Toàn Thư bản chép iztro quyển 2, editionId `iztro-juan2-2f00e2ab0c80` (trong profile `backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json`). File `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, SHA256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Dữ liệu J2 đã đọc trên main, không reproducing nguyên văn. SourceAuthentication và rights UNRESOLVED, chỉ diễn ý; disclosure bắt buộc chưa đối chiếu bản khắc gốc.

## C2-TS-M-stem-seat: dùng lại unit nghiên cứu có sẵn, không cấp unit mới

Artifact có hai unit released:
- `M3:menh:that_sat:02` digest `9484d251342a3d5f13a2f29afe1c9adcb9fc2e0ffffb1c137c30345d46777cb7`: opening tính tình, đơn thủ Mệnh.
- `M3:menh:that_sat:19` digest `fbcde21cba9928c4701e41e85889077dc4fe5297156273c81e62b885cba8445f`: bài phú nữ mệnh, đơn thủ. Không dùng cờ nữ để chuyển sang mệnh nam.

Packet `docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json` có 27 unit, chỉ 2 trên được đăng trong artifact; 25 khác là research, không gọi là 25 withheld artifact. `docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/decision-packet.json` phần that_sat xác định :08a và :16a gần nhất chỉ vướng D-8 sentence-arm M3W2B-EX-DOMAIN, đừng nhầm D8a SCOPE-1 với D8 EX-DOMAIN. Tài liệu lịch sử trước khi :02/:19 release; hai bản này hiện released nhưng không suy ra toàn bộ 27 unit có authority. Cần kiểm tra lại binding của từng blocker ở base mới nhất. :03a chiến lược tại miếu/vượng vướng BR+scope; :03b hội Tử Vi, :04 hội phù tá chưa xử lý phạm vi/tập hợp; :05 void còn marker không xác định; :06a bối cảnh hung tinh/đất sinh, :06b Hình/Tù cần giải nghĩa; :17a hãm chưa có brightness nguồn hợp lệ (J2:350–355 không ghi hãm, không tự lấy bảng khác); :17b vô chế chưa có operand; :15 migration same-locator CSI-v1-tu_vi-menh-24 cấm tạo trùng.

### Ưu tiên prose để xem xét thêm trên đúng unit đã có

J2:349 SHA `3ca08569ca718031c697fe29628d9341bf9cd06f3986d9cf2627f8b453617195` chứa vế Mệnh tại Thìn, Canh sinh cát lợi; có vế liền kề nói điều bất lợi khi hội sát và hãm địa, không cắt bỏ. J2:357 SHA `502bd0738ce6954f6bae2cb715644fbaab06db04d0c6f3fcd1e3b24ee3e5cad8` là nam mệnh ở Dần/Thân/Tý/Ngọ, hình ảnh anh hùng, vế hội nhiều cát tinh Khoa/Lộc là câu kế tiếp khác. Tránh hứa địa vị/thu nhập thật. Không có candidate authored cho :08a/:16a trong scan targeted các file `*authored.json` dưới research và release-preparation.

- **C2-TS-M-stem-seat (binding dự kiến :08a, không phải ID mới).** `paragraphs`: Theo Toàn Thư, Thất Sát thủ Mệnh tại Thìn, người sinh năm Canh được xếp vào trường hợp cát lợi. Đây là lời đánh giá theo thế sao, địa chi của cung Mệnh và thiên can năm sinh, không phải cứ có Thất Sát là đắc cách. Cùng đoạn có lời cảnh báo nặng về tổ hợp sát tinh và thế hãm: sách tả nguy cơ thương tổn, địa vị thấp; ngay cả giàu sang cũng khó bền. Phạm vi lời cảnh báo này chưa được xác định đủ để áp vào vế Canh–Thìn. Không vì vế cát lợi mà phủ nhận lời cảnh báo. `conditionVi`: Thất Sát thủ Mệnh ở Thìn, can sinh Canh, cần quyết định D-8 về phạm vi vế luận. `exclusionVi`: các trường hợp khác can/chi không áp; tổ hợp sát hoặc hãm chưa giải quyết không được tự xếp là cát hoặc hung. `cautionVi`: Nhận định truyền thống, không đảm bảo phú quý, sức khỏe hay số phận. `attributionVi`: Toàn Thư quyển 2, mục Thất Sát, J2:349. `sourceDisclosureVi`: Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.
- :16a để lại unit có sẵn; không tạo thêm prose nếu Anti chọn dùng đúng packet. :16b hội cát/tập Khoa Lộc cần operand riêng; :16a không được nói lương bổng nếu chưa thỏa :16b.

Witness đề xuất chưa chạy: positive Thất Sát đơn thủ Thìn, Canh, không sát/peer → xem xét :08a nếu D-8 đã chấp thuận; negative cùng vị trí người sinh Giáp hoặc Canh tại Tuất → không ứng; near-miss thỏa Canh–Thìn nhưng có peer không xác định → không tự served; unresolved thiếu can sinh hoặc quy định vế EX-DOMAIN chưa được chấp thuận → giữ fail-closed. :16a nam Dần có Thất Sát vs nữ cùng bố cục và nam có Thất Sát tại Thìn; không nhập cát tinh :16b. Handoff Anti re-evaluate `backend/src/knowledge/semantics/domainContracts/m3Units.js`, authority/relations; dùng định nghĩa unit/relation kế thừa, không sửa frozen wave2; giữ :02/:19 digest. Tết historical flag 1 Tier1-empty nam, trùng flag Tham Lang Tài Bạch; không cộng, không chứng minh ứng.

## C2-TL-TT-ziwei: vế trực tiếp về Tử Vi đồng cung chưa có card

Artifact existing:
- `P2:tham_lang:tu_tuc:1` `f21b0d0d1913bbfb89d32f6372f51246d7817b24a73ce6361ae1d8f308b0c7fd`: đơn thủ miếu/vượng Tý Ngọ, early hình khắc; Dần/Thìn/Tuất có nguồn nhàn/brightness không thống nhất.
- `P2:tham_lang:tu_tuc:2` `44d1aede8b17c1864f57f68adc06b05ff0d5710e3aae56a921696303a68ad9d7`: Liêm Trinh đồng cung Tỵ Hợi, con ít; ngay sau câu có chữ khả nghi “như chiêm tinh”, có thể chép nhầm “gia cát tinh”, chưa quyết định.
- `P2:tham_lang:tu_tuc:3` `8fed5190b7ff2b100bbc7cd4a284f2c3d57c58f3ac5b63e828488ab17bfa1682`: Vũ Khúc đồng cung Sửu Mùi, ba con theo biểu tượng cổ, trước khó sau dễ.

J2:616 line SHA `144c6047050801d165aabec44e92d2823030ffe74b4fedee748da6e0f662b64f` ghi trực tiếp Tham Lang đồng cung Tử Vi thì hai người con; khác câu opening về miếu/vượng và khác câu đồng Liêm/Vũ. J2:274 SHA `50b84e67786db0519ce91567ee585ff91b3aa5380e15e4070bf257fd63b6ce23` xác định Tử Vi đồng cung Tham Lang Mão/Dậu; không gán nhãn miếu/vượng cho cặp. Trực tiếp rà artifact đối ứng Tử Vi Tử Tức chỉ có :1 cùng Phá Quân; không tái lắp bằng nghĩa từng sao. Existing unit files `docs/knowledge/research/v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json`, `docs/knowledge/research/v3-p2-major-p10e-m1/units.json`, `docs/knowledge/research/v3-p2-major-p12b-j2-expansion/units.json` có 3 ID nói trên. Không phát hiện unit riêng Tử Vi trong targeted grep các tệp P2 research unit. Không tự phân giải cụm khả nghi liền sau vế Liêm.

**DRAFT (ready for Anti review, chưa được phép tạo candidate hoặc serve)**
- `paragraphs`: Toàn Thư luận Tham Lang tại cung Tử Tức, đồng cung Tử Vi thì theo cách nói cổ là hai người con. Sách dùng con số để miêu tả đường con cái; đây là vế riêng của cặp Tham Lang–Tử Vi, không phải lời chung cho mọi vị trí Tham Lang, cũng không dự báo khả năng sinh sản thực tế.
- `conditionVi`: Tham Lang và Tử Vi cùng tọa thủ cung Tử Tức, theo bảng vị trí của chính bản quyển 2 chỉ ở Mão hoặc Dậu. Câu riêng không đặt thêm bậc sáng, năm sinh hay giới tính.
- `exclusionVi`: Tham Lang ở các cung khác, Tử Vi chỉ xung chiếu hoặc tam hợp, đồng cung với chính tinh khác: không ứng vế này. Câu riêng không ghi điều kiện loại trừ; chỉ đề xuất hàng rào dự kiến CT13/P2-SETS tham chiếu sibling; Anti phải xác nhận quyền áp dụng đúng unit mới trước khi encode. Lục sát bản cung dự kiến loại; chỉ đối cung hoặc peer phụ tinh có lời riêng vẫn chưa giải quyết; nếu chưa đủ thẩm quyền giữ UNRESOLVED, không tự suy diễn tác dụng tăng giảm.
- `relationNoticeVi`: Cùng mục có vế miếu/vượng về hai con nhưng có hình khắc sớm, vế Liêm Trinh về ít con và vế Vũ Khúc về ba con, trước khó sau dễ. Đây là các vế riêng; phạm vi áp dụng câu mở đầu lên cặp Tử Vi không được tự mở rộng. Câu chữ khả nghi sau vế Liêm Trinh chưa đủ căn cứ để áp như điều kiện cát tinh.
- `cautionVi`: Không dùng lời sách cổ để khẳng định số con, khả năng thụ thai, sinh sản hoặc phán xét trẻ em.
- `attributionVi`: Toàn Thư, bản chép điện tử iztro, quyển 2, phần cung Tử Tức, mục Tham Lang. `sourceDisclosureVi`: Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.

Witness đề xuất: positive Mão hoặc Dậu Tử Tức có Tham Lang–Tử Vi, đủ input, không sát/peer; negative Tham Lang–Liêm Trinh hoặc Vũ Khúc; near-miss Tử Vi ở đối cung, không cùng cung; unresolved cohost input thiếu hoặc có lục sát chỉ đối cung/peer phụ tinh → không serve. Lục sát tại bản cung là negative theo hàng rào dự kiến, xác nhận exact CT13/sets trước khi encode. Handoff Anti: recheck actual unit semantic key after Phase13 and exact authority reuse, editorial independent; conservative pair conditions in P2 executor only, no new framework. Tết impact UNKNOWN.

## C2-PQ-TB-tail-scope: mọi vế J2 đã có, thiếu quyết định chồng lấn

| Unit P2:pha_quan:tai_bach | Digest | Nội dung hiện có |
| --- | --- | --- |
| :1 | 0a7ec4c8ac9f516a7f94bf4e073e9cb6375d13531a656aa697a54a7b3f55e830 | đơn Tý/Ngọ nhiều tài tích trữ |
| :2 | fff63841e08c10b397b40d6cb13d31adefaf5e6bfc6b71556ea30afe2917db25 | đơn Thìn/Tuất vượng, tài thịnh |
| :3 | 4fa3589223f7515944676c6d191a73732792df2919b6079cf675382096edc6b1 | Tử Vi đồng cung, trước mất sau sinh |
| :4 | bb463fdc29fe3b174f868872188ad49ced4024b8263acd243af7b459c8cfa967 | Vũ Khúc đồng cung Tỵ/Hợi, tài luân chuyển |
| :5 | 418c53efd44c600624a6c5ca387f7e68ab672ca9195331382d2801f60fd231a9 | Liêm Trinh đồng cung, lao lực trước khó sau thuận |
| :6 | 47d05b293891fddbb3ef00e03ffb5cb2c1363a8c7de00052765355ecbbf93b2f | hãm Mão/Dậu (Liêm Trinh), phá tán; Tỵ/Thân/Hợi unresolved |
| :7 | dc80f3fa24a8d5c5967297102397b8d547d54472e325fd981fb2babb313bbed8 | đơn thủ + Địa Không/Kiếp bản cung, cực nghèo |

Nguồn trực tiếp J2:651 SHA `61f05b580093df5d0a4f6204145f67e293df58399b78f602051a4e09a2b87768`, J2:652 SHA `2de86cf0c44d7050f15df12c4d9fe69edcb7f6b33fcac9d7f4c27ca2d33543f8`. Bảng vị trí J2:369–374 có miếu Tý/Ngọ, hãm Mão/Dậu Liêm Trinh, vượng Thìn/Tuất, vượng Sửu/Mùi Tử Vi, đắc Dần/Thân, Tỵ/Hợi Vũ Khúc không ghi bậc sáng. Ba địa chi Tỵ/Thân/Hợi giữ unresolved đúng nội dung artifact :6 (nhàn/thiếu bảng), không thay bằng grade Tân Biên. Vế cuối J2:652 nói có Không Kiếp thì rất nghèo, đứng sau các vế cặp. :7 hiện chỉ đơn thủ; các cặp :3–6 loại lục sát bản cung, tạo khoảng trống hợp logic khi gặp Không hoặc Kiếp tại bản cung. Không có bài mới nếu chưa quyết định được tail phạm vi toàn mục hay chỉ cặp Liêm Trinh sát ngay trước. Không tự gỡ solo gate :7 hay giảm lời cực nghèo. Không dùng ý “sát tinh đều như nhau”: Kình Đà Hỏa Linh khác Không Kiếp; đối cung không phải bản cung. Cần quyết định đúng unit/digest và phạm vi EX-1, CO-1 (không gộp polarity). Khi nguồn hoặc scope không đủ phải giữ UNRESOLVED.

Witness đề xuất: positive đơn Phá Quân Thìn + Địa Không bản cung, không sát khác/peer → :7; negative Địa Không chỉ tam hợp → không trigger; near-miss Phá Quân–Liêm Trinh Mão + Không Kiếp bản cung: :5/:6 fail exclusion, :7 chưa đủ solo; unresolved Phá Quân–Vũ Khúc Tỵ, độ sáng không ghi và Không Kiếp bản cung → không biến thành hãm bằng grade hiển thị. Anti xác định exact P2 selector/exclusion trong `backend/src/knowledge/v3Release/v3Execution.js`, review cohost and tail scope before any change. Tết historical flag 4 weak groups (2 nữ), không đo mới.

## Kiểm chứng và giới hạn

Đã hash dòng nguồn, đọc 27 M3 research dispositions, kiểm tra tồn tại 12/12 released artifact card và exact digest, phân biệt các unit nghiên cứu chưa đăng. Các witnesses đều là đề xuất chưa chạy runtime, mức tăng clean/released = UNKNOWN cho cả 3 ô. Không mở holdout, không full suite, không tạo revision/approval.
