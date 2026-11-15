// Section-scope companion notices (owner decision OD-H5-SCOPE-01, docs/planning/adoption/OD-H5-SCOPE-01.decision.md).
// T-D (Tử Tức J2:601) and P-D (Phụ Mẫu J2:818(b)/(c)): the section warning is shown, attributed, beside every reading in
// the palace. It is never dropped and never excludes the reading by itself. It is a presentation notice only: no predicate
// is changed. Its conditions stay UNRESOLVED (D-1, D-3 and bare 殺 are not adopted), so it is never a certain prediction.
// J2:604 was not ruled by OD-H5-SCOPE-01. It is now ruled by MDC-P2SETS/1 S8 (see J2_604_NOTICE below); it is kept out
// of SECTION_SCOPE_NOTICES because its luminary sentence may be expanded per cell.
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
// J2:604 (Tử Tức) is ruled by MDC-P2SETS/1 S8, `P2-J2-604` (H5-A modified; AI-delegated decision
// docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json, active through AUTHORITY_V2). The attributed notice is shown on every
// Tử Tức reading. Its conditions stay UNRESOLVED, and it never excludes or drops a reading. Public text has no Han characters:
// 必然絕祀 is rendered in Vietnamese, and the strength contrast between 必然 and 恐 is kept.
// `text` is the generic form, byte-identical to the released Tử Tức texts (REVISIONS-18; batch E builder L604). A cell whose
// luminary arm applies may expand the second sentence, as P2:thien_co:tu_tuc:7 (co-host Thái Âm) does. Every Tử Tức reading
// must contain `required`, the attributed predicate-1 sentence.
export const J2_604_DECISION='MDC-P2SETS/1#P2-J2-604';
export const J2_604_NOTICE=Object.freeze({sourceLine:'J2:604',statement:'S8',
 required:'Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì sách luận là tất yếu tuyệt tự, không có con nối dõi.',
 text:'Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì sách luận là tất yếu tuyệt tự, không có con nối dõi. Sách lại viết sinh ban ngày sợ nhất Thái Âm lâm, sinh ban đêm sợ nhất Thái Dương chiếu; sao ấy nếu ở cung con cái thì sách luận là e không có con. Sách dùng chữ “tất nhiên”, tức tất yếu, cho vế thứ nhất và chữ “e” cho vế thứ hai; sự khác biệt ấy được giữ nguyên. Ứng dụng chưa xác định được điều kiện của câu này (“hình sát”, “chế hóa tương sinh”), nên đây là một câu của sách cổ được nêu kèm, không loại bỏ hay thay đổi luận giải trên, và không phải là dự đoán chắc chắn.'});
/**
 * Transitional, digest-bound exemption: the five pre-adoption Tử Tức batch-1 records released without the J2:604 notice
 * (docs/engineering/release-preparation/j2-604-tu-tuc-correction/README.md). Each entry matches ONLY that record at that exact
 * released digest, so the check applies to any other digest of the record, including its corrected successor. The entry keeps
 * the new check from turning a currently released record RECORD_MALFORMED before its governed post-release correction lands.
 * That correction is a QA finding in RECORDED_V3_QA_FINDINGS, then a revision, then a fresh review. The exemption never
 * releases anything: a listed QA finding still withholds the digest (V3_QA_FINDING_OPEN). Remove each entry in the change that
 * lands its correction. Never add an entry for a new record or a new digest.
 */
export const J2_604_PENDING_CORRECTION=Object.freeze({
 'v3u-UDI6dnVfa2h1Yzp0dV90dWM6MQ':'272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d', // P2:vu_khuc:tu_tuc:1
 'v3u-UDI6bGllbV90cmluaDp0dV90dWM6MQ':'b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c', // P2:liem_trinh:tu_tuc:1
 'v3u-UDI6dGhpZW5fcGh1OnR1X3R1Yzox':'a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a', // P2:thien_phu:tu_tuc:1
 'v3u-UDI6Y3VfbW9uOnR1X3R1Yzox':'bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289', // P2:cu_mon:tu_tuc:1
 'v3u-UDI6dGhpZW5fbHVvbmc6dHVfdHVjOjE':'1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9' // P2:thien_luong:tu_tuc:1
});
/** null when a record (starId, contentDigest, publicContent) satisfies S8 or is not a Tử Tức reading; otherwise a problem code. */
export function j2_604NoticeProblem(record){
 const c=record?.publicContent;
 if(c?.palace!=='tu_tuc')return null;
 if(typeof c.relationNoticeVi==='string'&&c.relationNoticeVi.normalize('NFC').includes(J2_604_NOTICE.required.normalize('NFC')))return null;
 const pending=Object.hasOwn(J2_604_PENDING_CORRECTION,record.starId)?J2_604_PENDING_CORRECTION[record.starId]:null;
 return pending!==null&&pending===record.contentDigest?null:'J2_604_NOTICE_MISSING';
}
