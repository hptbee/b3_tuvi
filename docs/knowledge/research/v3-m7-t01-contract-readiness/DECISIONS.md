# Owner decisions needed for T01

These are **decision statements for the owner to choose from**. None is recorded, implied or approved by this packet. Agents must not record any of them on the owner's behalf.

- Each option is self-contained.
- Where an option is marked recommended, the recommendation is not a decision.
- Already recorded: OD-P7-T01-SCOPE-01/v1 (scope only, contract pending), and reviewer governance `NOT_APPROVED`. These are not reopened here.

## D-T01-1 Contract adoption

**What would be adopted is pinned:**
- the delta file `docs/knowledge/research/v3-m7-t01-contract-readiness/CONTRACT_READINESS.md`, LF SHA-256 `f43cc94fb1adcecf6e9e7db5daec87f701a7f61c06f47eb12df2709028a01342` (the validator re-checks this pin);
- applied to the current canonical proposal `contentDigest` `ac68227f898c03a6e73c7c36e349452959f443a326b58f5685dce7bc808c20e9`;
- with the prepared definition `contentDigest` `fb9bf287737c3600265adf992b491cf8027b5cf6d56e22a95beae25788ec0d6e` and `evidenceRevision` `d356d38604560685f50feb09dd8745b2d4eb314ad832005813aee85170a806c1`.

**Sequence.** The identity-changing tasks are E-2, E-3b, E-4b, E-5 and E-6 ([ENGINEERING_HANDOFF](ENGINEERING_HANDOFF.md)).
1. They are implemented only after this adoption.
2. Their resulting `contentDigest` and new `contractRevision` cannot be known in advance. They are recorded in a separate confirmation record, which is independently reviewed against the pinned delta.
3. Any deviation from the pinned delta needs a new adoption.

The decision-free tasks (E-1, E-3a, E-4a, E-7, E-8, E-9) may land before adoption. They change no contract semantics.

**EN:** "I adopt, for QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED / EMPHASIS_ONLY only, the canonical temporal contract `b3.temporal-canonical-proposal/1` (contentDigest ac68227f…c20e9) amended by delta `b3.m7-t01-contract-delta/1` (CONTRACT_READINESS.md, LF sha256 `f43cc94fb1adcecf6e9e7db5daec87f701a7f61c06f47eb12df2709028a01342`), together with my choices on D-T01-2 to D-T01-5. Engineering may implement the identity-changing tasks of that delta; the resulting digests require a reviewed confirmation record. This does not authorize execution beyond a private evaluator, editorial approval or publication."

**VI:** "Tôi thông qua, chỉ cho QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED / EMPHASIS_ONLY, hợp đồng thời gian chuẩn `b3.temporal-canonical-proposal/1` (contentDigest ac68227f…c20e9) được sửa đổi bởi phần bổ sung `b3.m7-t01-contract-delta/1` (CONTRACT_READINESS.md, LF sha256 `f43cc94fb1adcecf6e9e7db5daec87f701a7f61c06f47eb12df2709028a01342`), cùng các lựa chọn của tôi cho D-T01-2 đến D-T01-5. Kỹ thuật được triển khai các việc làm thay đổi định danh của phần bổ sung đó; các digest kết quả phải có biên bản xác nhận đã được xem xét. Việc này không cho phép chạy ngoài bộ đánh giá riêng tư, không phê duyệt biên tập và không cho phép phát hành."

Prerequisite: an independent contract review of this delta (domain and technical).

## D-T01-2 Attachment of the 子/癸 example

The source reads 如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇. Options A and B are two readings, and this packet does not choose between them. Both leave the general emphasis clause unrestricted, so applicability is the same under both; they differ only in the disclosed qualification. Option C changes applicability.

- **Option A:** "The 又癸生人 sentence is a separate remark about the fortune sign, which T01 does not encode; it is disclosed as an unencoded qualification." / "Câu 又癸生人 là nhận xét riêng về cát/hung, T01 không mã hoá; được công bố là điều kiện chưa mã hoá."
- **Option B:** "癸 qualifies the 子 example (for instance 癸祿在子), and 逢吉則吉逢兇則兇 closes the whole example; the general emphasis clause stays unrestricted, and the example's qualification is disclosed." / "癸 bổ nghĩa cho ví dụ cung Tý (chẳng hạn 癸祿在子), và 逢吉則吉逢兇則兇 kết cả ví dụ; câu nhấn mạnh tổng quát không bị giới hạn, và điều kiện của ví dụ được công bố."
- **Option C:** "The attachment stays UNRESOLVED as a semantic leaf; every T01 match evaluates UNRESOLVED until resolved." / "Quan hệ ngữ pháp vẫn CHƯA GIẢI QUYẾT như một lá ngữ nghĩa; mọi trường hợp khớp của T01 đều là UNRESOLVED cho đến khi được giải quyết."

No option creates a 癸-only predicate.

## D-T01-3 Operand-convention decisiveness and the year boundary

- **Option A (recommended):** "Operand conventions with a recorded alternative (natal leap-month split, 23:xx Tý rollover, Tết boundary with the solar-term Lập Xuân neighbour inside the computed window, view before birth) are tested for decisiveness. A decisive one makes a match APPLIES_UNDER_CONVENTION. Lập Xuân is recorded only as an alternative for that test, not as an admitted calculation profile." / "Các quy ước toán hạng có phương án thay thế được ghi nhận (chia tháng nhuận, chuyển ngày giờ Tý 23h, ranh giới Tết với phương án Lập Xuân theo tiết khí trong khung tính được, xem trước ngày sinh) được kiểm tra tính quyết định; nếu quyết định thì kết quả khớp là APPLIES_UNDER_CONVENTION. Lập Xuân chỉ được ghi nhận làm phương án thay thế cho phép kiểm tra này, không phải hồ sơ tính toán được chấp nhận."
- **Option B:** "Natal operand conventions (leap-month split, 23:xx Tý rollover) and view-before-birth are tested for decisiveness. Only the Tết boundary is recognised; no Lập Xuân alternative is recorded, so the year boundary is disclosed as nondecisive." / "Kiểm tra tính quyết định cho quy ước toán hạng phía lá số gốc (chia tháng nhuận, chuyển ngày giờ Tý 23h) và trường hợp xem trước ngày sinh. Chỉ công nhận ranh giới Tết; không ghi nhận phương án Lập Xuân, nên ranh giới năm được công bố là không quyết định."
- **Option C:** "No operand-convention decisiveness test; conventions are disclosed only, and a match is APPLIES." / "Không kiểm tra tính quyết định của quy ước toán hạng; quy ước chỉ được công bố, và kết quả khớp là APPLIES."

### D-T01-3b View before the birthday in the natal lunar year (S-P08)

Under TSV-20, the engine counts the whole natal lunar year (`VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR`). The packet therefore expects `APPLIES_UNDER_CONVENTION` for S-P08.

- **Option A (current expectation):** "A view earlier than the birth date inside the natal lunar year counts the whole year as a disclosed convention; a match is APPLIES_UNDER_CONVENTION." / "Ngày xem trước ngày sinh trong cùng năm âm lịch sinh được tính cả năm như một quy ước có công bố; kết quả khớp là APPLIES_UNDER_CONVENTION."
- **Option B:** "Before the birth date there is no flowing year for T01; the result is NOT_EVALUABLE." / "Trước ngày sinh chưa có lưu niên cho T01; kết quả là NOT_EVALUABLE."

## D-T01-4 Label mapping

"I adopt the typed mapping:
- source family QUANSHU_MING_QING ↔ research profile and technical sourceProfileId P7-C-TAISUI;
- domain period LUU_THAI_TUE ↔ technical periodKind luu_thai_tue;
- origin layers LUU_THAI_TUE (source) / PERIOD (preparation) / LUU_THAI_TUE_POINTER (technical).

No other alias is created."

"Tôi thông qua ánh xạ có kiểu:
- họ nguồn QUANSHU_MING_QING ↔ hồ sơ nghiên cứu và sourceProfileId kỹ thuật P7-C-TAISUI;
- kỳ LUU_THAI_TUE ↔ periodKind kỹ thuật luu_thai_tue;
- tầng gốc LUU_THAI_TUE (nguồn) / PERIOD (chuẩn bị) / LUU_THAI_TUE_POINTER (kỹ thuật).

Không tạo bí danh nào khác."

## D-T01-5 Uncertain natal dates

- **Option A (recommended, current behaviour):** "A boundary-uncertain natal date makes T01 NOT_EVALUABLE." / "Ngày sinh có ranh giới lịch không chắc chắn làm T01 NOT_EVALUABLE."
- **Option B:** "T01 may evaluate when both candidate natal readings give the same Mệnh, disclosed as a convention; this requires a separately reviewed calendar decision." / "T01 có thể đánh giá khi cả hai cách đọc ngày sinh cho cùng cung Mệnh, công bố như một quy ước; cần một quyết định lịch được xem xét riêng."

## D-T01-6 Publication (later, separate)

This is condition 5, and comes only after a governed editorial review.

"I authorize publication of the T01 reading with digest <digest> under b3-release-policy/3, for the adopted contract revision <revision>, [with / without] an exception to the P4/P5 dependency."

"Tôi cho phép phát hành luận giải T01 có digest <digest> theo b3-release-policy/3, cho bản hợp đồng đã thông qua <revision>, [có / không có] ngoại lệ đối với phụ thuộc P4/P5."

T01 never auto-publishes. This packet does not request this decision now.
