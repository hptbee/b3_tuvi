# Owner decisions needed for T01

These are **decision statements for the owner to choose from**. None is recorded, implied or approved by this packet. Agents must not record any of them on the owner's behalf.

- Each option is self-contained.
- The recommended option is marked; a recommendation is not a decision.
- Already recorded: OD-P7-T01-SCOPE-01/v1 (scope only, contract pending), and reviewer governance `NOT_APPROVED`. These are not reopened here.

## D-T01-1 Contract adoption

**EN:** "I adopt the T01 canonical temporal contract `b3.temporal-canonical-proposal/1` with delta `b3.m7-t01-contract-delta/1` (identity, operand bindings, operand conventions, status precedence including pre-applicability rejection), for QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED / EMPHASIS_ONLY only. This does not authorize execution beyond a private evaluator, editorial approval or publication."

**VI:** "Tôi thông qua hợp đồng thời gian chuẩn T01 `b3.temporal-canonical-proposal/1` cùng phần bổ sung `b3.m7-t01-contract-delta/1` (định danh, ràng buộc toán hạng, quy ước toán hạng, thứ tự trạng thái gồm cả bước từ chối trước khi xét áp dụng), chỉ cho QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE, MIXED / EMPHASIS_ONLY. Việc này không cho phép chạy ngoài bộ đánh giá riêng tư, không phê duyệt biên tập và không cho phép phát hành."

Prerequisite: an independent contract review of this delta (domain and technical).

## D-T01-2 Attachment of the 子/癸 example

The source reads 如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇.

- **Option A (recommended):** "The emphasis clause is general. 如… is a worked example. The 又癸生人 sentence concerns the fortune sign, which T01 does not encode, and is disclosed as an unencoded qualification." / "Câu nhấn mạnh mang tính tổng quát; 如… là ví dụ; câu 又癸生人 nói về cát/hung, T01 không mã hoá và phải công bố là điều kiện chưa mã hoá."
- **Option B:** "The attachment stays UNRESOLVED as a semantic leaf; every T01 match evaluates UNRESOLVED until resolved." / "Quan hệ ngữ pháp vẫn CHƯA GIẢI QUYẾT như một lá ngữ nghĩa; mọi trường hợp khớp của T01 đều là UNRESOLVED cho đến khi được giải quyết."

Neither option creates a 癸-only predicate.

## D-T01-3 Operand-convention decisiveness and the year boundary

- **Option A (recommended):** "Operand conventions with a recorded alternative (natal leap-month split, 23:xx Tý rollover, Tết boundary with the Lập Xuân neighbour inside the computed window, view before birth) are tested for decisiveness. A decisive one makes a match APPLIES_UNDER_CONVENTION. Lập Xuân is recorded only as an alternative for that test, not as an admitted calculation profile." / "Các quy ước toán hạng có phương án thay thế được ghi nhận (chia tháng nhuận, chuyển ngày giờ Tý 23h, ranh giới Tết với phương án Lập Xuân trong khung tính được, xem trước ngày sinh) được kiểm tra tính quyết định; nếu quyết định thì kết quả khớp là APPLIES_UNDER_CONVENTION. Lập Xuân chỉ được ghi nhận làm phương án thay thế cho phép kiểm tra này, không phải hồ sơ tính toán được chấp nhận."
- **Option B:** "Natal operand conventions (leap-month split, 23:xx Tý rollover) and view-before-birth are tested for decisiveness. Only the Tết boundary is recognised; no Lập Xuân alternative is recorded, so the year boundary is disclosed as nondecisive." / "Kiểm tra tính quyết định cho quy ước toán hạng phía lá số gốc (chia tháng nhuận, chuyển ngày giờ Tý 23h) và trường hợp xem trước ngày sinh. Chỉ công nhận ranh giới Tết; không ghi nhận phương án Lập Xuân, nên ranh giới năm được công bố là không quyết định."
- **Option C:** "No operand-convention decisiveness test; conventions are disclosed only, and a match is APPLIES." / "Không kiểm tra tính quyết định của quy ước toán hạng; quy ước chỉ được công bố, và kết quả khớp là APPLIES."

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
