# A — Thái Dương tại Tài Bạch và Nô Bộc (nghiên cứu dự thảo)

Baseline độc lập: `ae23a3541b53ac2646747794ada20e1301861f57`. DRAFT, không duyệt, không đăng ký, không phát hành, không đổi engine. Chỉ xét chức cung, không suy Thân là cung thứ 13. Kết quả Phase 13 chưa merge không được dùng.

## Đối chiếu hiện trạng

Báo cáo Phase 13A tại `docs/engineering/release-preparation/phase13a-baseline-and-measurement/PHASE13A_BASELINE_AND_MEASUREMENT_REPORT.md` ghi 3.821 lượt not_evaluable Tài Bạch và 3.642 Nô Bộc trên 700.000 vị trí chính tinh của dev50k; Tài Bạch còn đứng đầu cụm blocker layout 4:4 (222 lượt, 57 lá số major-empty của layout). Không cộng thành người/lá số duy nhất. Không có đo marginal mới hoặc chồng lấn Tết cho hai gói này: UNKNOWN.

Đọc trực tiếp artifact accepted main, giải mã ID đơn vị và đối chiếu hồ sơ nghiên cứu. Tám đơn vị sau đều `released`, không có WITHHELD trong hai ô tại baseline; disclosure nguồn chưa đối chiếu bản khắc gốc còn nguyên. Digest đầy đủ:

| Đơn vị đã tồn tại | Nhánh ý nghĩa | contentDigest |
|---|---|---|
| P2:thai_duong:tai_bach:1 | đơn thủ, hãm, lao lực | 477bbfc60317d87a103b0f2a173ff9872f8e2241c26267c7df26c62db65094f7 |
| P2:thai_duong:tai_bach:2 | đồng Âm + Tả Hữu | 8092a931c1bcadc688bbee97ddd5ec94bf8869140122564bba2386d27ed4356b |
| P2:thai_duong:tai_bach:3 | đồng Cự Môn, tiền tài bất ổn trước sau | d9b5e1a9a21936b0308bb2832cd8d3dcc3a33bfed2bf20e93c62e2a4f120fcc2 |
| P2:thai_duong:tai_bach:4 | đơn thủ + Lộc Tồn, lao tâm và được tài | 33b40583a304cdb9f77e2d2a9c2151c84863c886714b1189be10431f44616c9d |
| P2:thai_duong:no_boc:1 | đơn thủ miếu/vượng, lợi chủ | fe603f6906a266c92fe64984fb9d1e7c2e1eea32ff59f95e68882d51beee2da8 |
| P2:thai_duong:no_boc:2 | đơn thủ hãm, oán chủ/rời bỏ | 0d4053b520efa9e019dca143cf33ebbe8dce8df91725c240c460401d1deb9190 |
| P2:thai_duong:no_boc:3 | đồng Thái Âm, nhiều người phụ tá | 9068d9e5dc3fdfb60fa980d42921444148fb624ae99e5c7fe23d9b17d133f917 |
| P2:thai_duong:no_boc:4 | đồng Cự Môn, có người nhưng dễ oán | 715e209eedfbb5725d7e9000f2a35508eaf2f19b98467866e526baf6fa585264 |

Không soạn lại tám bài chỉ để tăng số lượng. `v3-p2-batch-br1-units-r2`, `v3-p2-major-w12-taibach-quanloc`, `v3-p2-major-p9c-k2`, `v3-p2-major-p12b-j2-expansion` là hồ sơ sẵn có. Không suy trạng thái historical RESEARCH_ONLY là trạng thái release hiện hành.

## A.TB.DN-M-ONLY — NEEDS_DOMAIN_DECISION (không thêm bài không thể áp dụng)

Semantic key `thai_duong|tai_bach|solo|source:J2:637|temple_only`. Source: `ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`; `KRB35-TAI-BACH-THAI-DUONG` tại `docs/knowledge/research/knowledge-first-batch-35/knowledge-records.json`. Pinned location `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`. Exact SHA256 (LF lines joined, no trailing LF) đã kiểm tra trên cả bản family và single-star:
- dòng 637: `9c8e9124c60432fb6045dfc3cec6a6f596ecbba836297a817ba745572d1bace7`;
- 633–662 (toàn cung, có đuôi thời gian riêng): `18e05f3a45cf27553642da48035fa263e267e90d49c9a1211df734a6dc54ee13`;
- 644 (đối chiếu Âm/Tài, cùng bản truyền, KHÔNG là nhân chứng độc lập): `d1d3f300a6049d3c64b22f3359dc778e48c5d4ee40fe40338769ac944a741dc1`.

Lời cổ có vế nhập miếu thì phong túc; vế hãm đã có :1, ba vế đồng sao đã có :2–4. Vế nhập miếu đơn thủ chưa được mã hóa vì BR1r2 ghi rõ chỉ chữ Miếu không quyết định được theo DN-AGREE/1 + COMBINED (tập ngày là miếu/vượng, không đồng thuận với M-only). Không tự mở thành miếu/vượng, không coi bảng hiển thị là thẩm quyền. `backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_BRIGHTNESS.md` S2 và `d1Brightness.js` hàm `dnAgree` giới hạn giờ Tý/Ngọ. Scope008 Batch2 chính thức DEFER 10 giờ trung gian; đề xuất CORE5 chỉ là tùy chọn owner, không hóa quyết định bằng draft này. Thiếu chứng cứ định nghĩa giờ ở J2/W1/WQC/WS3, dữ liệu đầu vào không có nơi sinh. Không có căn cứ cho tam hợp/xung chiếu để sửa vế nguồn; quyết định B3-ADJ-v1-016 đã REJECT, quan hệ ngoài cung vẫn fail-closed.

**Điểm bàn giao:** chỉ khi có nghiên cứu nguồn phân biệt M/V và một quyết định đúng phạm vi được chấp nhận thì Anti cân nhắc vế M-only; nếu chưa có giữ UNKNOWN. Không dùng một positive giả. Kỳ vọng kiểm chứng (đề xuất, chưa chạy chart): Tý/Ngọ giữ hành vi chuẩn; 10 giờ khác unresolved; giờ thiếu HOUR_UNKNOWN; Ngọ ở seat hợp ngày vẫn không thỏa M-only do DN_GRADE_DISAGREE; sai chức cung không áp dụng. Acceptance: không đổi nghĩa :1–4, không mở rộng thời gian, với witness positive phải chứng minh đúng M-only sau quyết định chứ không lấy một trường hợp [M,V]. Phạm vi/tỷ lệ có thể cải thiện: UNKNOWN.

## A.NB.ADVERSE-TAIL — NEEDS_DOMAIN_DECISION (DRAFT prose, nhánh chưa phục vụ riêng)

Semantic key `thai_duong|no_boc|adverse_tail|J2:715|named_four_malefics|scope_unresolved`. Cùng source ID/edition như trên; `KRB26-NO-BOC-THAI-DUONG` trong `docs/knowledge/research/knowledge-first-batch-26/knowledge-records.json`. Hash LF kiểm tra hai bản family/single-star:
- dòng 715: `fc3938f75f3dce64b61747c2e36b66b90001cf8627ea2aebb5d848ef402e7487`;
- 712–736 toàn mục gồm kết thời gian tách riêng: `efe76b53589501d504df967b87a6ba97cc845756e62ded80f41a10ee80993647`;
- 720 Âm/Nô, cùng nguồn (không xác minh độc lập): `551281568e7fef69677e34a4694e7883e3b3cea9dd94803d73e7e10f48694757`.

Vế bất lợi cuối câu về bốn sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và nghĩa cổ người dưới quay lưng với chủ. Vế này hiện làm điều kiện loại trừ (BR1r2 :1/:2 và K2 :3/:4), nhưng không phải là một bài kết quả âm độc lập. Không biến việc loại trừ một bài khác thành chứng minh nhánh âm. Không thêm Không/Kiếp vào vế 715 chỉ vì vế 720 hoặc điều kiện thận trọng của :3/:4 có sáu sao. J2:715 không tự định nghĩa một/trọn bộ, tam hợp hoặc đích chiếu; phạm vi đuôi câu tới solo hay cặp Cự Môn/Âm chưa có quy tắc khẳng định riêng. EX-1/SCOPE-1/CO-1 chỉ điều khiển các vế đã mã hóa, không tự tạo kết quả mới. Cần quyết định nguồn cụ thể cho quantifier, host, phạm vi đuôi; nếu nguồn không đủ giữ HOLD.

**Bản luận giải dự thảo (chưa được duyệt, không dùng runtime):**
- polarity: unfavourable
- paragraphs: Theo mạch luận cung Nô Bộc của sách Tử Vi Đẩu Số Toàn Thư, lời bất lợi ở cuối mục Thái Dương nhắc đến sự quay lưng của người dưới đối với người chủ khi có thêm các sao được nêu. Trong xã hội thời sách được viết, đây là cách mô tả mối quan hệ chủ và người phục dịch, trái với nhánh nói về sự giúp sức. Vì vậy vế này cần được đọc riêng với lời thuận lợi, không lấy đông người phụ tá làm bảo đảm rằng quan hệ sẽ thuận hòa. Nếu chỉ thấy một dấu hiệu ở cung khác hoặc chưa xác định được đầy đủ cấu hình, không thể áp lời bất lợi này vào một lá số.
- conditionVi: Chỉ xét Thái Dương thực sự ở Nô Bộc và quan hệ của bốn sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh khi phạm vi câu và cách kết hợp đã được xác định theo nguồn.
- exclusionVi: Không áp dụng từ sao chỉ hội chiếu hoặc từ Không, Kiếp thay thế; chưa đủ điều kiện thì không suy đoán. Không đồng nhất với các cấu hình đồng Thái Âm hoặc đồng Cự Môn đang có bài riêng khi phạm vi còn chưa rõ.
- cautionVi: Không phải dự báo chắc chắn rằng một người bạn, đồng nghiệp hoặc nhân viên thời nay sẽ phản bội; không chuyển nghĩa chủ–người phục dịch cổ thành kết luận đạo đức cá nhân.
- attributionVi: Tử Vi Đẩu Số Toàn Thư, mục sao Thái Dương ở cung Nô Bộc.
- sourceDisclosureVi: Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.

Witness proposed (chưa chạy; mục đích phân biệt scope, không xác nhận predicate):

| Case | Setup tổng hợp (chỉ fixture điều kiện, không khẳng định chart reachable) | Kỳ vọng hiện tại / sau quyết định |
|---|---|---|
| positive candidate | Thái Dương thật tại Nô Bộc, đủ nhóm bốn sao tại đúng cung, không thiếu dấu hiệu | UNRESOLVED cho đến khi có thẩm quyền phạm vi/quantifier; chỉ MATCH khi thỏa vế quyết định và witness chart reachable |
| negative | Thái Dương ở cung khác, bốn sao tại Nô Bộc | DOES_NOT_APPLY sau quyết định |
| near-miss | Thái Dương ở Nô Bộc; chỉ Không/Kiếp hoặc bốn sao chỉ từ cung xung/tam hợp | không MATCH; ngoài cung vẫn unresolved nếu quan hệ chưa rõ |
| unresolved | một/trong bốn sao, thiếu thông tin quantifier hoặc cohost; giờ sinh trung gian nếu cố dùng vế độ sáng | UNRESOLVED, không gộp vế sáng hoặc suy mọi cohost |

Không sửa `backend/src/knowledge/semantics/interpretationV3/p2Palaces.js` hoặc `p2MajorCompletion.js` trong đợt này. Anti cần đối chiếu semantic key với main mới, sau đó chỉ thêm kênh độc lập nếu quyết định nguồn có hiệu lực và chính sách non-netting giữ các bài âm/dương có căn cứ tách biệt. Kiểm tra real positive, negative, near miss, unresolved và cả không suy đối cung; tất cả status hiện tại của :1–4 phải được bảo toàn trừ thay đổi có review/cấp thẩm quyền riêng. Chưa có đo chart distinct hoặc Tết. Nguồn xác thực và quyền UNRESOLVED, expert verification không có; chỉ diễn đạt tiếng Việt nguyên gốc, không trích văn bản bản chép. Không gửi nội dung vào artifact, registry hoặc ledger.

## Verify / handoff

Kiểm tra đọc trên exact base: 8/8 card ID + digest, 12/12 phép băm đoạn (6 đoạn ở hai bản), pin nguồn trùng. Không mở holdout, không chạy corpus, không review chính thức. Hai ô hoàn tất rà soát; 1 bài dự thảo có căn cứ văn bản nhưng còn khóa domain, 1 vế không thể viết thành gói phục vụ; 0 gói READY_FOR_ANTI. Cần độc lập rà fidelity và chống trùng trước khi trao Anti.
