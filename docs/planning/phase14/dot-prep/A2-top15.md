# A2 — Tham Lang/Huynh Đệ và Thiên Đồng/Tài Bạch

DRAFT; baseline accepted main `ae23a3541b53ac2646747794ada20e1301861f57`. Đọc dữ liệu main, không dựa kết quả Anti, không thay code, authority, registry, release, ledger. Root đã thêm tài liệu draft riêng; kiểm tra diff với baseline không đổi backend, docs/knowledge, docs/planning/adoption.

Phase13A dev50k: 2.691 vị trí not_evaluable của Tham/Huynh (#9), 2.596 Đồng/Tài (#10), trên 700.000 vị trí, không phải số lá số duy nhất. Lane D tín hiệu lịch sử 4 nhóm yếu (3 nữ) Tham/Huynh và 3 nhóm nam major-empty Đồng/Tài; không phải mức cải thiện đã đo. Tác động, overlap, unique groups hiện UNKNOWN.

## Kiểm kê canonical artifact

8/8 RELEASED, không có WITHHELD ở hai ô tại baseline; sourceAuth unverified. Exact digest:

| Unit | Vế | contentDigest |
|---|---|---|
| P2:tham_lang:huynh_de:1 | Miếu/vượng, hai người; Q&A mâu thuẫn | 368ae4a4db805f34ed305fe1397ff8ebb46b53223a13e2cdf31c701ba6963634 |
| P2:tham_lang:huynh_de:2 | Đồng Tử Vi, ba người | aabccf95f4266d97f2b4b34da4a81424e45c7754b1c1602cc14909ae96b838fc |
| P2:tham_lang:huynh_de:3 | Đồng Liêm Trinh, bất hòa | aa44a86772c7a9306496004c492c64d4d2b7ad06352c214aa8b3296a1d4b531e |
| P2:tham_lang:huynh_de:4 | Hãm, khác bào | fa8591ffddfac89db783173590f4720c92abeecb4b7695f7019b87d81e78a0f0 |
| P2:thien_dong:tai_bach:1 | Đơn thủ, tay trắng lập nghiệp, phát muộn | 85934820077d886eeb79d56ed723df4b4a44f582e229babc070292f2090ea090 |
| P2:thien_dong:tai_bach:2 | Đồng Cự Môn, tài tiến thoái | 80a592c4f6124cc720aaff47a53aebb5a1a617dc302c4a9fc52abdf71d17a20b |
| P2:thien_dong:tai_bach:3 | Đồng Thiên Lương, tài vượng | 1336c01c9c91b144207849adfd2fcb6cf278435c22f5b3c622724126381e7f82 |
| P2:thien_dong:tai_bach:4 | Đơn thủ, lục sát, cửu lưu thành gia | dd09b552c360f324e0de6f68ad2e2b2e2ba7979955f47b33edf8ca86f741c289 |

## A2.HD.THAML.SIX — NEEDS_DOMAIN_DECISION

Semantic key `tham_lang|huynh_de|adverse_tail|J2:562|named_six_malefics|scope_open`.

Source ID `ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`, record KRB23-HUYNH-DE-THAM-LANG tại `docs/knowledge/research/knowledge-first-batch-23/knowledge-records.json`. SHA256 LF lines joined không trailing LF, kiểm tra trên cả `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` và bản foundational-single-star-packet:
- 562: `5636d2492ed647b0c0d69988094a0f1ca8280ee3cd33236a1f6923d6b312774f`;
- 553–575 toàn mục, kết thời gian riêng: `347e031b5cdac4ae4ce8d733f343eeee7fdf2a48c592ae3ba66263644d598f1d`;
- 559 Liêm/Huynh, cùng truyền bản, không phải xác nhận độc lập: `396eac041916c3d2c8c0f6098c6bd36fe700c335ec85826f6fa7df180886133a`.

J2:562 có bốn vế đã phát hành và vế cuối bất lợi về cô đơn khi gặp nhóm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp. Vế cuối hiện dùng làm loại trừ :1–4 chứ không có bài âm riêng. AST từ `v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json` :1 và `v3-p2-major-p10e-m1/units.json` :2–4: sát tại bản cung có thể loại trừ, đối cung unresolved, tam hợp không tự xét. OR để loại trừ không tự chứng minh OR kích hoạt kết quả âm. Chưa đủ chứng cứ quantifier, end-tail áp toàn mục hay vế ngay trước, scope đồng chính tinh/đối cung. Không nhập ý Vũ/Hỏa/Linh từ cung khác; J1 Q&A mâu thuẫn miếu/vượng đã được :1 nêu riêng; lạc nhàn Dần/Thìn và tranh chấp grade giữ nguyên. Thiếu nguồn hoặc quyết định thì HOLD.

**Bài dự thảo (chưa review, chưa phục vụ):**
- polarity: unfavourable.
- paragraphs: Trong mục Tham Lang ở cung Huynh Đệ của Tử Vi Đẩu Số Toàn Thư, ngoài các lời nói về số người cùng bào và sự hòa thuận, còn có vế bất lợi nói đến cảnh lẻ loi khi gặp các sát tinh được nêu đích danh. Vế này không phải lời kết rằng mọi anh chị em đều xa cách hoặc rằng gia đình nhất định chỉ có một người con. Cần đọc riêng với các nhánh nói về số anh chị em, khác bào hay bất hòa, bởi câu số lượng không tự phủ định câu bất lợi về cảnh cô đơn. Nếu chỉ có sao từ cung khác hoặc chưa xác định rõ quan hệ, không thể áp lời này cho một lá số cụ thể.
- conditionVi: Tham Lang thực sự tọa Huynh Đệ, quan hệ giữa sáu sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp và phạm vi vế cuối đã được xác định theo nguồn.
- exclusionVi: Không dùng sao khác nhóm, không tự áp đối cung/tam hợp, không dùng độ sáng hiển thị thay nguồn. Khi chưa định được cách kết hợp hoặc trường hợp đồng chính tinh thì không suy đoán.
- cautionVi: Đây là lời cổ về quan hệ gia đình, không chứng minh số người cùng cha mẹ hay cảm xúc, hành vi đời thực.
- attributionVi: Tử Vi Đẩu Số Toàn Thư, mục Tham Lang ở cung Huynh Đệ.
- sourceDisclosureVi: Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.

Witness đề xuất, không chạy chart:
1. Positive tiềm năng: Tham Lang thật tại Huynh, sáu sao theo đúng quan hệ được quyết định; nếu một sao đã đủ thì fixture chỉ một sao. Hiện unresolved.
2. Negative: Tham Lang ở cung khác, nhóm sát tại Huynh; không MATCH.
3. Near miss: sát chỉ ở đối cung/tam hợp hoặc sao ngoài danh sách; không MATCH tự động.
4. Unresolved: đồng Vũ Khúc (mục không có vế riêng) hoặc Dần/Thìn nếu quyết định mở rộng vế độ sáng, giữ chưa xác định.
Acceptance: nguồn quyết định quantifier, scope tail/cặp, relation; độc lập review và fresh editorial. Không bỏ điều kiện :1–4; không hardcode Tết/giới. Kiểm chứng real reachable sau quyết định, đo paired development, overlap.

## A2.TB.DONG.SCOPE — NEEDS_DOMAIN_DECISION (NO_CHANGE bốn vế đã có)

Semantic key `thien_dong|tai_bach|cohost_or_source_direction|J2:640,644|scope_open`.

KRB19-TB-DONG tại `docs/knowledge/research/knowledge-first-batch-19/knowledge-records.json`, source ID/edition như trên, kiểm tra hash LF hai bản J2:
- 640: `e2676e81747847f8436be4c118127a2cbeae575f937e34c1e039a2280f059a1e`;
- 633–662: `18e05f3a45cf27553642da48035fa263e267e90d49c9a1211df734a6dc54ee13`;
- 200–217 khối sao/thời gian, không nhập vào natal Tài: `1a2327d921b2a2ecf1138e23960cd0032987ed30e989e4ad95f34bc0dc0092d2`;
- 644 Thái Âm/Tài: `d1d3f300a6049d3c64b22f3359dc778e48c5d4ee40fe40338769ac944a741dc1`;
- Q&A cùng truyền bản tại `docs/knowledge/research/knowledge-first-batch-10/qa-dong-excerpt.txt` 1–5 (record không ghi edition), hash `2d169bd0599c11a6c2b4906a8ea6f99dbca061e72e02589c282c6fda543a2e8f`.

Bốn vế J2:640 đã được phát hành, không còn vế riêng chưa biên soạn. AST :4 tại `v3-p2-major-p11b-p4/units.json` đòi Đồng đơn thủ, ít nhất một trong sáu sát tại bản cung, đối cung và phụ tinh khác còn unresolved. :2, :3 cohost Cự/Lương loại trừ sát tại bản cung. Không tự mở rộng cửu lưu cho cặp chính tinh, không lấy sát luôn xấu hoặc luôn tốt, không hiện đại hóa cửu lưu thành lời khuyên nghề/đầu tư. Các peer conflict, chữ hao/kỵ, grade unresolved là blocker khả dĩ; chưa phân rã tỷ lệ 2596.

J2:644 mục Thái Âm nói cặp Âm–Đồng: `P2:thai_am:tai_bach:6` đã RELEASED, digest `6cc372591af443f83d304799c15869f6b889d10d82fa2f8b59bf230643b9da71`, locator J2:644 trong `v3-p2-major-p10e-m2/units.json`. Điều kiện là Thái Âm thực sự tại Tài đồng cung Đồng. J2:640 không có vế Âm. Sao Đồng được chọn không tự thừa hưởng bài của chủ thể Âm; sao-copy là trùng và sai scope. Cần domain quyết định chiều áp dụng vế 644 hoặc nguồn riêng nêu Đồng, cùng kiểm tra chống trùng. Có quyết định mới thì Anti xem `p2TaiBach.js`, `p2MajorCompletion.js`, `v3Execution.js` cho kênh additive non-netting; tuyệt đối không waive :1–4, giữ exact star/function palace. Chưa soạn bài mới.

Witness đề xuất:
1. Positive tham chiếu hiện có: Đồng đơn thủ + ít nhất một named-six tại Tài, đủ exclusion :4, chỉ kỳ vọng :4; fixture lịch sử `backend/test/phase11bMajorP4.test.mjs`, không chạy lại.
2. Negative: Đồng ở cung khác, không áp.
3. Near miss: Đồng đồng Cự/Lương + sát tại Tài, :4 không MATCH vì solo; :2/3 theo quy tắc loại trừ hiện hữu.
4. Unresolved: Đồng đồng Âm, không suy :1 hoặc phản chiếu :6; dữ liệu quan hệ thiếu không chuyển thành false. Giữ digest/phạm vi của Âm :6.

## Kiểm chứng và bàn giao

15/15 phép kiểm hash nguồn (7 đoạn x 2 bản + Q&A), 8/8 released digest, kiểm tra trực tiếp AST. Chưa chạy chart witnesses, không holdout/benchmark, không chứng minh source authentication; rights UNRESOLVED, không expert verified, không review chính thức. Chỉ paraphrase nguyên gốc tiếng Việt. Hai ô đã rà, một draft có căn cứ văn bản nhưng cần quyết định phạm vi, 0 READY_FOR_ANTI. Đợi độc lập review fidelity và chống trùng.
