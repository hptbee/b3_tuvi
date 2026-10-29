# Dị bản trường phái đang áp dụng trong engine

Engine mặc định dùng hồ sơ `vn-tam-hop-default` (`backend/src/engine/schoolProfile.js`).

`matching_ok` ở đây nghĩa là **logic khớp với quy tắc đã chọn**, không phải tiên đoán đã được khoa học kiểm chứng.

## Quy tắc đã chốt cho P0 (không còn coi là dị bản trong code)

| Hạng mục | Quy tắc mặc định | Lý do chọn | Nguồn đối chiếu |
|---|---|---|---|
| Tứ Hóa | An sau Xương, Khúc, Tả, Hữu; dò mọi danh sách sao | Bảng Tứ Hóa của chính project có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật | Kabala ch.4; `tuHoaMap.json` |
| Đường Phù | Từ Lộc Tồn kể 1, đếm nghịch đến cung 8 | Khớp bảng Giáp Mùi … Quý Tị | [Kabala – Cách lập lá số](https://hoc.kabala.vn/cach-lap-la-so-tu-vi/) |
| Văn Tinh Mậu/Kỷ | Mậu Thân, Kỷ Dậu | Ba bảng can tiếng Việt khớp nhau | Kabala; [Xemsomenh](https://xemsomenh.com/an-sao-tu-vi); Phong Thủy Thanh Hóa |
| Phá Toái | Tứ Chính → Tị; Tứ Sinh → Dậu; Tứ Mộ → Sửu | Khẩu quyết phổ biến VN | [Kabala ch.4](https://hoc.kabala.vn/chuong-4-an-sao-la-so-tu-vi-phan-2/); [Sơn Khiêm](https://tuvisonkhiem.vn/thu-vien/sao/pha-toai/) |
| Thiên Đức / Nguyệt Đức | Theo chi năm: Tí khởi Dậu / Tị, đếm thuận | Không an theo tháng | [Học viện lý số bài 12](https://hocvienlyso.org/tu-hoc-tu-vi-sao-theo-chi-nam-sinh.html) |
| Chủ Thân năm Ngọ | Linh Tinh | Ba nguồn khớp; bản cũ Hỏa Tinh là lỗi | Kabala; Học viện lý số; tracuulasotuvi |

## Dị bản còn mở — engine chọn một giá trị và ghi rõ

Không được trộn hai cột “mặc định” và “dị bản” trong cùng một lần tính.

| Khóa | Mặc định P0 | Dị bản không mặc định | Ghi chú |
|---|---|---|---|
| `chuMenhBy` | `yearChi` (chi năm sinh) | `menhChi` (chi cung Mệnh) | [Sơn Khiêm – Mệnh chủ](https://tuvisonkhiem.vn/thu-vien/thuat-ngu/menh-chu-la-gi/) ghi rõ hai thuyết. Truyền `schoolProfile.chuMenhBy = 'menhChi'` để đổi. |
| `vanTinhNham` | `dan` (Dần) | `dau` (Dậu) | Bảng Kabala ghi Dần; một số bảng web ghi Dậu. |
| `leapMonth` | `day15` | An tháng nhuận như tháng thường | P0 không đổi. |
| `tyHour` | `keepSolarDate` (23h = Tí, giữ ngày dương) | Tý sớm: 23h tính ngày hôm sau | Chưa cấu hình runtime. |
| Thiên Thương / Thiên Sứ | Cố định Nô Bộc / Tật Ách | Đổi chỗ với Âm nam Dương nữ | Học viện lý số vs Kabala. |
| Hỏa / Linh chiều đi | Theo âm dương nam nữ (`isThuan`) | Luôn đếm thuận | Hai nhánh `isDuong` trong code cũ giống nhau; chiều thực tế do `isThuan`. |
| Khôi Việt can Canh | Sửu / Mùi (bảng JSON hiện tại) | Ngọ / Dần | Chưa sửa vì chưa đủ nguồn thống nhất. |
| `luuHaTable` (Lưu Hà theo can năm sinh) | `t1-tan-bien-8-31`: Tân Biên p.16 §8.31 (Đinh Thìn, Canh Thân, Tân Mão) | `b3-legacy-initial`: bảng engine cũ (Đinh Thân, Canh Mão, Tân Thìn), không có nguồn, chỉ để tương thích | Quyết định [OD-CALC-LH-01](../planning/OD_CALC_LH_01_DECISION_RECORD.md) (issue #236). Id lạ bị từ chối, không trộn hai bảng. |

**Khóa nào thật sự đổi lá số.**
- `calculateTuVi` chỉ đọc ba khóa của `schoolProfile`: `chuMenhBy`, `vanTinhNham` và `luuHaTable`.
- Các khóa còn lại của `DEFAULT_SCHOOL` chỉ **mô tả** quy tắc đã cài cứng trong engine: `chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap`. Ví dụ: tháng nhuận nằm ở `tuviRules.mjs` (`resolveAnSaoMonth`), giờ Tý ở `hourBranch.js`. Truyền giá trị khác cho các khóa này **không** đổi lá số.
- `backend/test/vnEditorialRecommendation.test.mjs` khóa chặt điều này.
- Muốn biến một khóa thành tùy chọn thật thì cần một PR engine riêng.

Với Khôi Việt can Canh, Tân Biên (T1 §8.10) cũng khác engine. Lưu Hà theo T1 §8.31 là mặc định từ OD-CALC-LH-01.
- Khôi Việt can Canh: giá trị engine (Sửu/Mùi) trùng Toàn Thư (bản Thanh, cùng bản Minh do AI đọc). Tân Biên là ngoại lệ.
- Chủ Mệnh: Toàn Thư tính theo cung Mệnh (`menhChi`), còn engine mặc định tính theo chi năm. Cả hai thuyết đều được ghi nhận.

Chi tiết trong `docs/knowledge/research/vietnamese-editorial-adjudication-v1/escalations/`.

## Bất đồng Tứ Hóa theo can (Tứ Hóa stem disagreements)

Engine vẫn chỉ dùng một bảng: `backend/src/data/tuHoaMap.json`. Phần này không đổi lá số. Nó chỉ ghi các ô mà các bảng đã chép không khớp nhau. Nguồn là [TU_HOA_VARIANT_MATRIX.json](../knowledge/research/knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json). Sáu can còn lại khớp ở cả bốn vị trí.

| Ô | Engine (`tuHoaMap.json`) | Minh W1 (AI chép) | Thanh WS2 | Tân Biên (T1) | iztro |
|---|---|---|---|---|---|
| Canh, Khoa | Thái Âm | Thiên Đồng | Thái Âm | Thái Âm | Thái Âm |
| Canh, Kỵ | Thiên Đồng | Thiên Tướng | Thiên Đồng | Thiên Đồng | Thiên Đồng |
| Tân, Quyền | Thái Dương | Thái Dương | Thái Dương | Thiên Lương | Thái Dương |
| Nhâm, Khoa | Tả Phù | Thiên Phủ | Thiên Phủ | Tả Phù | Tả Phù |

Ghi chú:
- **Minh W1** là bản in đời Minh, chép bằng AI, chưa có người đối chiếu ảnh (HW-01). Hai ô Canh chỉ khác ở bản này.
- **Tân, Quyền:** Thiên Lương chỉ có ở lớp chữ PDF của Tân Biên. Có thể là lỗi gõ, nhưng ảnh trang chưa được kiểm (HW-09 còn chờ).
- **Nhâm, Khoa:** hai bản Toàn Thư (Minh và Thanh) cùng đọc Thiên Phủ; Tân Biên, iztro và engine đọc Tả Phù.

Leaf `tu_hoa` của contextual resolver đăng ký cả năm bảng: engine, Minh W1, Thanh WS2, Tân Biên và iztro. Ở bốn ô trên, các bảng cho kết quả khác nhau, nên leaf trả UNRESOLVED (`TU_HOA_SCHOOL_VARIANT`) và không chọn bảng nào. Lá số runtime không đổi. Xem:
- [tu-hoa-school-tables.v1.json](../../backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json);
- [L_CONTEXTUAL_RESOLVER.md](../engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md).

## Ngoài phạm vi P0

- Tứ Hóa phái / Phi Tinh / Khâm Thiên Môn: thiên bàn, địa bàn, nhân bàn, phi hóa.
- Phái Thiên Lương: an Lộc/Kình/Đà có thể khác; luận theo vòng Thái Tuế.
- Tiểu hạn, lưu niên, Tứ Hóa Đại hạn.
