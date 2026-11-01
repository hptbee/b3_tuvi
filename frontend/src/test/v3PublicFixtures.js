// SYNTHETIC public DTO fixtures only. Never imported by a production module.
import {UNVERIFIED_SOURCE_NOTE as PROVENANCE_NOTE_VI} from '../tuvi/publicProvenance.js';
export const birth={day:10,month:3,year:1993,hour:12,gender:1};
export const selection={starId:'tham_lang',palaceId:'phuc_duc'};
export const item=()=>({starId:'tham_lang',palace:'phuc_duc',cohostStarIds:['liem_trinh'],polarity:'unfavourable',paragraphs:['SYN_F3_FIXTURE_ONLY: giữ nguyên nghĩa phúc mỏng.'],
 conditionVi:'SYN Tham Lang và Liêm Trinh đồng cung Phúc Đức.',exclusionVi:'SYN Câu riêng không nêu loại trừ.',cautionVi:'SYN Lời luận truyền thống có điều kiện, không phải dự đoán chắc chắn.',
 sourceExplanationVi:'SYN Giải thích nguồn và giới hạn.',relationNoticeVi:'SYN Phạm vi câu mở đầu chưa thống nhất; không chọn cách đọc.',attributionVi:'SYN Toàn Thư, mục Phúc Đức.',sourceDisclosureVi:PROVENANCE_NOTE_VI,
 applicability:'APPLIES',provenance:{sourceAuthentication:'unverified',noteVi:PROVENANCE_NOTE_VI}});
export const payload=(availability='released',items=[item()],undetermined=false)=>({schema:'b3.v3-public-interpretations/2',availability,selection:{...selection},interpretations:items,undetermined});
