# Báo cáo quyết định sản phẩm (tiếng Việt)

Báo cáo này viết cho kỹ sư phần mềm không chuyên Tử Vi.

**Phạm vi của các khuyến nghị.**
- Đây là khuyến nghị của nghiên cứu AI.
- Đây không phải thẩm định của chuyên gia hay người đọc có chuyên môn, và không mở cổng phát hành nào.
- Lá số hiện tại **không thay đổi**.

## 1. Ứng dụng nên dùng gì làm mặc định?

**Giữ nguyên hồ sơ tính toán `vn-tam-hop-default`.**
- Đây là quy ước Tam Hợp kiểu Việt Nam mà engine đang dùng. Không có bằng chứng buộc phải sửa.
- Các trường phái khác vẫn để ngoài, không làm mặc định: Trung Châu, Thiên Lương, Phi Tinh.
- Các khác biệt của chúng hoặc chỉ có nguồn thứ cấp, hoặc đổi vị trí sao. Đổi sang chúng sẽ phá tính nhất quán của lá số hiện có.

**Bảng Tứ Hóa: giữ bảng hiện tại.** Bảng này theo Tử Vi Đẩu Số Tân Biên (Vân Đằng Thái Thứ Lang), chứng bản tiếng Việt duy nhất trong repo có bảng Tứ Hóa. Có một ngoại lệ:
- Ô Tân – Hóa Quyền lấy Thái Dương, theo mọi chứng bản khác.
- Riêng bản PDF Tân Biên 2014 in Thiên Lương ở ô này.
- Vì vậy bảng là một **tổng hợp biên tập có ghi rõ**, không phải bản sao nguyên một sách.

**Độ sáng sao: giữ thang Miếu / Vượng / Đắc / Bình / Hãm hiện có.**
- Các khái niệm 陷 (hãm) và 閑宮 (nhàn cung) trong Tử Vi Đẩu Số Toàn Thư không trùng khít với thang này.
- Chúng được lưu riêng làm siêu dữ liệu theo nguồn, không ép vào thang Việt.

**Giờ Tý và năm sinh.**
- Năm sinh tính theo Tết (âm lịch).
- Giờ 23:00–00:59 là giờ Tý và giữ ngày dương đã nhập, đúng như engine đang làm.
- Lưu ý: đây là quy ước của engine, ghép hai chứng bản. Chưa có văn bản nào nói đúng cặp này. Các phương án khác được ghi tên để sau này có thể chọn.

## 2. Vì sao phù hợp với người dùng Việt?

- **Nhất quán với lá số người dùng đã quen.** Mọi khuyến nghị giữ nguyên kết quả hiện tại: đo được 0 thay đổi lá số và 0 thay đổi công thức.
- **Bám Tân Biên ở những chỗ Tân Biên rõ ràng.** Tân Biên là chứng bản tiếng Việt chính trong repo. Mức độ phổ biến của nó chưa được đo. Chỗ nó khác mọi chứng bản khác (như ô Tân – Hóa Quyền) thì ghi rõ là lựa chọn biên tập.
- **Thuật ngữ thống nhất.** 12 cung viết hoa đầu chữ. Thân là "Thân cư …", không phải cung thứ 13. Văn phong theo điều kiện, ví dụ "Theo [nguồn], khi … thì thường được luận là …".
- **Không phán đoán tuyệt đối.** Không dùng "chắc chắn", không đưa ra lời khuyên sức khỏe hay tài chính.

## 3. Các trường phái khác nói gì?

**Tứ Hóa.** Sách Thanh 全書 cho Nhâm – Hóa Khoa là Thiên Phủ, còn bảng Việt cho Tả Phù. Nếu đổi:
- 9,16% lá số sẽ dời một sao Hóa;
- 1,73% kết quả công thức cách cục sẽ đổi.

**Bản Minh.** Bản Minh (do AI đọc, chưa có người kiểm) khác ở 3 ô. Bản này tự mâu thuẫn ở can Canh.

**Khôi Việt can Canh.** Toàn Thư và engine cho Sửu/Mùi. Tân Biên cho Ngọ/Dần. Ở đây Tân Biên là ngoại lệ.

**Chủ Mệnh.** Toàn Thư tính theo cung Mệnh, còn engine tính theo chi năm. Cả hai thuyết đều được ghi nhận.

## 4. Điều gì đủ căn cứ, điều gì chưa chắc?

**Đủ căn cứ.** Đây là căn cứ văn bản, chưa phải thẩm định của người:
- Tứ Hóa can Canh (Thái Âm / Thiên Đồng).
- Vị trí Thiên Không giờ = vị trí Địa Không runtime.
- Khôi Việt can Canh theo Toàn Thư.
- 9 trên 12 trích dẫn đã định được dòng.

**Chưa chắc, để ngỏ:**
- 閑宮 nghĩa là gì.
- Ô Tân – Hóa Quyền.
- Quy tắc tháng nhuận đúng ngày 15.
- Cặp giờ Tý + ngày.
- 6 dị bản văn bản.
- Nguồn gốc quy tắc xếp hạng cách Thạch Trung Ẩn Ngọc (combo_15). Quy tắc này **không** chép từ câu Toàn Thư mà sản phẩm có thể đã trích.

**Cần quy trình người thật** (AI không thay được):
- quyết định của hội đồng (c7);
- ca kiểm thử do người độc lập thiết kế (c9);
- quyền sử dụng trích dẫn.

## 5. Lá số người dùng sẽ thay đổi gì?

**Không thay đổi gì trong PR này.** PR chỉ thêm:
- dữ liệu khuyến nghị nội bộ, không route nào dùng;
- test khóa hành vi hiện tại;
- một ghi chú tài liệu.

**Mức ảnh hưởng nếu sau này đổi** (mỗi thay đổi cần một PR riêng):

| Thay đổi | Ảnh hưởng |
| --- | --- |
| Bảng Tứ Hóa 全書 | 9,16% lá số |
| Bảng Tân Biên nguyên bản | 8,49% |
| Năm theo Lập Xuân thay vì Tết | 2,02% số ngày |
| Giờ 23h sang ngày hôm sau | Toàn bộ người sinh 23:00–23:59 |

## 6. Có nên giữ triển khai hiện tại?

**Có.** Giữ engine, bảng Tứ Hóa, thang độ sáng và quy ước lịch hiện tại.

Các việc sau được tách thành PR riêng, có đề xuất cụ thể trong [INTERNAL_IMPLEMENTATION_PLAN.md](INTERNAL_IMPLEMENTATION_PLAN.md):
- sửa lỗi Tuần/Triệt trong bộ điều kiện nội bộ Sprint 3B;
- làm rõ nguồn của quy tắc combo_15;
- sửa chú thích "Toàn Thư" ở bảng độ sáng;
- các phương án hồ sơ nguồn.
