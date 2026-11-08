// Section-scope companion notices (owner decision OD-H5-SCOPE-01, docs/planning/adoption/OD-H5-SCOPE-01.decision.md).
// T-D (Tử Tức J2:601) and P-D (Phụ Mẫu J2:818(b)/(c)): the section warning is shown, attributed, beside every reading in
// the palace. It is never dropped and never excludes the reading by itself. It is a presentation notice only: no predicate
// is changed. Its conditions stay UNRESOLVED (D-1, D-3 and bare 殺 are not adopted), so it is never a certain prediction.
// J2:604 is not ruled; units that depend on it are not covered here and stay blocked.
export const SECTION_SCOPE_DECISION='docs/planning/adoption/OD-H5-SCOPE-01.decision.md';
export const SECTION_SCOPE_NOTICES=Object.freeze({
 tu_tuc:Object.freeze({sourceLine:'J2:601',option:'T-D',text:'Lưu ý chung của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2, câu mở đầu cung Tử Tức): sách viết rằng xem con cái trước xem sao ở bản cung; nếu có thêm Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp, “sát” hoặc “kỵ” thì chủ sinh con cái có hình khắc, rồi xem cung đối diện có xung hình hay không. Ứng dụng chưa xác định được “sát” và “kỵ” trong câu này, nên điều kiện của lời cảnh báo chưa được xác định. Lời cảnh báo được nêu kèm, không loại bỏ luận giải trên, và không phải là dự đoán chắc chắn.'}),
 phu_mau:Object.freeze({sourceLine:'J2:818',option:'P-D',text:'Lưu ý chung của cung Phụ Mẫu (Tử Vi Đẩu Số Toàn Thư, quyển 2, câu mở đầu cung Phụ Mẫu): sách lấy Thái Dương làm sao chỉ cha, Thái Âm làm sao chỉ mẹ; Thái Dương ở cung hãm chủ khắc cha trước, Thái Âm ở cung hãm chủ khắc mẹ trước. Nếu cả hai sao cùng ở đất hãm thì xét giờ sinh: sinh ban ngày chủ cha còn, sinh ban đêm chủ mẹ còn; sinh ban đêm mà Thái Âm phản bối không sáng thì chủ khắc mẹ trước, sinh ban ngày mà Thái Dương phản bối tối thì chủ khắc cha trước. Ứng dụng chưa áp dụng cách xác định miếu hãm và ranh giới ngày đêm cho câu này, nên điều kiện của lời cảnh báo chưa được xác định. Lời cảnh báo được nêu kèm, không loại bỏ luận giải trên, và không phải là dự đoán chắc chắn.'})});
/** null when the public content carries its palace's required notice (or its palace has none); otherwise a problem code. */
export function sectionNoticeProblem(publicContent){
 const n=SECTION_SCOPE_NOTICES[publicContent?.palace];
 if(!n)return null;
 const shown=typeof publicContent.relationNoticeVi==='string'&&publicContent.relationNoticeVi.normalize('NFC').includes(n.text.normalize('NFC'));
 return shown?null:'SECTION_SCOPE_NOTICE_MISSING';
}
