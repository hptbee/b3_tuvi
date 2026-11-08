// Builds candidates.authored.json (Vietnamese editorial drafts for the four Phụ Mẫu batch-1 pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
// Every relationNoticeVi ends with the code-owned J2:818(b)/(c) section notice (owner decision OD-H5-SCOPE-01, P-D).
//   node docs/engineering/release-preparation/phu-mau-batch1-cohort/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {SECTION_SCOPE_NOTICES} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT=fileURLToPath(new URL('./candidates.authored.json',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const UNITS='docs/knowledge/research/v3-p2-phu-mau-units/phu-mau-units.json';
export const LINES=[818,819,826,827,831,836,837,838,839,840,841,842,843,844];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract')];
const NOTICE=SECTION_SCOPE_NOTICES.phu_mau.text;
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SUB='Các câu bất lợi của các sao phụ trong cùng phần Phụ Mẫu (Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn khi gặp các sát tinh ấy; Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) đều nằm trong trường hợp này.';
const SCOPE='Lời luận nói về cha mẹ theo cách luận của sách cổ.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về cha mẹ. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phụ Mẫu.`;
const notice=t=>`${t} ${NOTICE}`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:phu_mau:1',host:'tu_vi',cohost:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Phụ Mẫu: đồng cung Thiên Tướng thì “vô hình”, tức không có hình khắc với cha mẹ.'],
  conditionVi:`Tử Vi và Thiên Tướng phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Mục Tử Vi ghi “gia Dương Đà Hỏa Linh Không Kiếp diệc khắc”; câu này được hiểu là áp dụng cho cả mục: cung Phụ Mẫu gặp ${SIX} thì cũng có hình khắc; khi đó lời luận này không áp dụng. Mục Thiên Tướng cũng ghi gặp các sao này thì “tảo hình” (sớm hình khắc). ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Tướng đồng vô hình” nói Tử Vi gặp Thiên Tướng ở cung Phụ Mẫu thì không có hình khắc với cha mẹ. Câu mở đầu “Tử Vi vô khắc” và câu “Phá Quân đồng tảo khắc” (gặp Phá Quân thì sớm khắc) là những lời luận riêng, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Thiên Tướng trong phần Phụ Mẫu luận cùng cặp sao này là “Tử Vi đồng vô hình khắc”, cùng ý; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'),
  attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:liem_trinh:phu_mau:1',host:'liem_trinh',cohost:'thien_phu',editorial:{
  paragraphs:['Toàn Thư luận Liêm Trinh ở cung Phụ Mẫu: đồng cung Thiên Phủ thì “miễn hình”, tức tránh được hình khắc với cha mẹ.'],
  conditionVi:`Liêm Trinh và Thiên Phủ phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Cuối mục Liêm Trinh, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp, phụ mẫu bất chu toàn” (cha mẹ không được trọn vẹn); mục Thiên Phủ cũng ghi gặp các sao này thì “chủ thương”: cung Phụ Mẫu gặp ${SIX} thì lời luận này không áp dụng. Ngoài ra, khi Tả Phù ở cung Phụ Mẫu, mục Tả Phù ghi “Liêm Trinh đồng tảo hình” (gặp Liêm Trinh thì sớm hình khắc) nhưng lại ghi “gia Văn Xương tương sinh vô hình”; các câu này không được cộng trừ với nhau, nên lời luận không được hiển thị. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Mục Liêm Trinh mở đầu bằng câu “Liêm Trinh nan vi phụ mẫu, tổ trùng bái” (khó hợp với cha mẹ, có thể phải bái cha mẹ khác); câu “Thiên Phủ đồng miễn hình” là ngoại lệ sách nêu cho cặp sao này. Câu mở đầu bất lợi vẫn là lời luận riêng của sao Liêm Trinh và không bị lời luận này xóa bỏ. ${NO_COND}`,
  relationNoticeVi:notice('Mục Thiên Phủ trong phần Phụ Mẫu luận “Liêm Trinh Vũ Khúc đồng, tại miếu vượng vô hình”, gắn với độ sáng của sao (chưa có bảng được chấp nhận để xác định); câu ấy được nêu riêng, không gộp với lời luận trên.'),
  attributionVi:attr('Liêm Trinh'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:phu_mau:1',host:'thien_phu',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Phụ Mẫu: đồng cung Tử Vi thì “diệc vô hình”, tức cũng không có hình khắc với cha mẹ.'],
  conditionVi:`Thiên Phủ và Tử Vi phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Dần hoặc Thân). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Phủ, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp chủ thương” (chủ tổn thương); mục Tử Vi cũng ghi gặp các sao này thì “diệc khắc”: cung Phụ Mẫu gặp ${SIX} thì lời luận này không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi đồng diệc vô hình” nói Thiên Phủ gặp Tử Vi ở cung Phụ Mẫu thì cũng không có hình khắc với cha mẹ. Câu mở đầu mục Thiên Phủ, “phụ mẫu song toàn” (cha mẹ đều còn), là lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Tử Vi trong phần Phụ Mẫu luận cùng cặp sao này là “Thiên Phủ đồng diệc vô hình”, cùng ý; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'),
  attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:phu_mau:1',host:'thien_tuong',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Phụ Mẫu: đồng cung Tử Vi thì “vô hình khắc”, tức không có hình khắc với cha mẹ.'],
  conditionVi:`Thiên Tướng và Tử Vi phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Tướng, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp tảo hình” (sớm hình khắc); mục Tử Vi cũng ghi gặp các sao này thì “diệc khắc”: cung Phụ Mẫu gặp ${SIX} thì lời luận này không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi đồng vô hình khắc” nói Thiên Tướng gặp Tử Vi ở cung Phụ Mẫu thì không có hình khắc với cha mẹ. Câu mở đầu mục Thiên Tướng, “miếu vượng vô hình”, gắn với độ sáng của sao, và câu “Liêm Trinh đồng diệc hình” (gặp Liêm Trinh thì cũng hình khắc) là những lời luận riêng, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Tử Vi trong phần Phụ Mẫu luận cùng cặp sao này là “Thiên Tướng đồng vô hình”, cùng ý; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'),
  attributionVi:attr('Thiên Tướng'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phu-mau-batch1-cohort',
  about:'Private draft editorial preparation for four READY Phụ Mẫu pair units (J2:819, 826, 827, 831) with the J2:818(b)/(c) section notice (OD-H5-SCOPE-01, P-D); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phu-mau-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phu_mau',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHU_MAU_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
