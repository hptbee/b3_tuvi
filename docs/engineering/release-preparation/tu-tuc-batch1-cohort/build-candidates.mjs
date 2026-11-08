// Builds candidates.authored.json (Vietnamese editorial drafts for the five Tử Tức batch-1 pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
// Every relationNoticeVi ends with the code-owned J2:601 section notice (owner decision OD-H5-SCOPE-01, T-D).
//   node docs/engineering/release-preparation/tu-tuc-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json';
export const LINES=[601,607,609,612,613,616,617,620,621,622,623,624,625,626,627,628];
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
const NOTICE=SECTION_SCOPE_NOTICES.tu_tuc.text;
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tử Tức), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const ARMS='Ngoài ra, khi Tả Phù hoặc Lộc Tồn ở cung Tử Tức, lời luận không được hiển thị: mục Tả Phù có câu “kiến phá sát…” mà chữ “phá sát” chưa được xác định, còn mục Lộc Tồn ghi “chủ cô” (đường con hiếm, cô quạnh) cùng “chư sát” chưa được xác định, nên chưa đánh giá được. Các câu bất lợi của Hữu Bật, Văn Xương, Văn Khúc, Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức đều nằm trong trường hợp sáu sát tinh nêu trên.';
const SCOPE='Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Tử Tức.`;
const notice=t=>`${t} ${NOTICE}`;
export const CANDIDATES=[
 {unitId:'P2:vu_khuc:tu_tuc:1',host:'vu_khuc',cohost:'tham_lang',editorial:{
  paragraphs:['Toàn Thư luận Vũ Khúc ở cung Tử Tức: đồng cung Tham Lang thì “vãn chiêu nhị tử”, tức muộn mới có hai con.'],
  conditionVi:`Vũ Khúc và Tham Lang phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Trong mục Vũ Khúc, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp tuyệt tự”: cung Tử Tức gặp ${SIX} thì sách luận là tuyệt tự, không có con nối dõi; khi đó lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tham Lang vãn chiêu nhị tử” nói Vũ Khúc gặp Tham Lang ở cung Tử Tức thì muộn mới có hai con. Câu mở đầu mục Vũ Khúc, “chủ nhất tử” (chủ một con), và câu “Phá Quân đồng chủ hình” (gặp Phá Quân thì chủ hình khắc) là những lời luận riêng, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Tham Lang trong phần Tử Tức luận cùng cặp sao này là “Vũ Khúc đồng tam nhân, tiên nan hậu dị” (ba con, trước khó sau dễ), khác với câu trên; hai câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau. Mục Tham Lang cũng mở đầu bằng câu “miếu vượng nhị nhân, tảo hữu hình khắc” (sớm có hình khắc), gắn với độ sáng của sao.'),
  attributionVi:attr('Vũ Khúc'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:liem_trinh:tu_tuc:1',host:'liem_trinh',cohost:'thien_phu',editorial:{
  paragraphs:['Toàn Thư luận Liêm Trinh ở cung Tử Tức: đồng cung Thiên Phủ thì “chủ quý tử tam nhân”, tức có ba con, con hiển quý.'],
  conditionVi:`Liêm Trinh và Thiên Phủ phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Mục Liêm Trinh ghi “nhược Tham Lang Phá Quân Thất Sát đồng chủ cô, tái gia Dương Đà Hỏa Linh Không Kiếp toàn vô”; câu về sáu sát tinh ở đây được hiểu là áp dụng cho cả mục: cung Tử Tức gặp ${SIX} thì sách luận là không có con; khi đó lời luận này không áp dụng. Mục Thiên Phủ cũng ghi gặp các sao này thì “chỉ tam nhân”. ${OPP} ${ARMS}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Phủ đồng chủ quý tử tam nhân” nói Liêm Trinh gặp Thiên Phủ ở cung Tử Tức thì có ba con, con hiển quý. Câu mở đầu mục Liêm Trinh, “Liêm Trinh nhất nhân” (một con), là lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Thiên Phủ trong phần Tử Tức luận cùng cặp sao này là “Liêm Trinh đồng tam nhân”, cùng số con; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'),
  attributionVi:attr('Liêm Trinh'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:tu_tuc:1',host:'thien_phu',cohost:'vu_khuc',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Tử Tức: đồng cung Vũ Khúc thì “nhị nhân”, tức có hai con.'],
  conditionVi:`Thiên Phủ và Vũ Khúc phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Tý hoặc Ngọ). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Phủ, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp chỉ tam nhân”; mục Vũ Khúc ghi gặp các sao này thì “tuyệt tự”: cung Tử Tức gặp ${SIX} thì lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Vũ Khúc đồng nhị nhân” nói Thiên Phủ gặp Vũ Khúc ở cung Tử Tức thì có hai con. Câu mở đầu mục Thiên Phủ, “Thiên Phủ ngũ nhân” (năm con), là lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Vũ Khúc trong phần Tử Tức không có câu riêng về Thiên Phủ.'),
  attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:tu_tuc:1',host:'cu_mon',cohost:'thien_co',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Tử Tức: đồng cung Thiên Cơ thì “nhất nhân”, tức có một con.'],
  conditionVi:`Cự Môn và Thiên Cơ phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Mão hoặc Dậu). ${SCOPE}`,
  exclusionVi:`Mục Cự Môn ghi “gia Dương Đà Hỏa Linh tử thiểu” (ít con) và “gia Không Kiếp toàn vô” (không có con); mục Thiên Cơ cũng ghi “gia Dương Đà Hỏa Linh Không Kiếp toàn vô tử”: cung Tử Tức gặp ${SIX} thì lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Cơ đồng nhất nhân” nói Cự Môn gặp Thiên Cơ ở cung Tử Tức thì có một con. Câu mở đầu mục Cự Môn, “nhập miếu nhị nhập, tiên nan hậu dị”, gắn với độ sáng của sao, là lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Thiên Cơ trong phần Tử Tức luận cùng cặp sao này là “Cự Môn nhất nhân”, cùng số con; mỗi câu được nêu riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'),
  attributionVi:attr('Cự Môn'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_luong:tu_tuc:1',host:'thien_luong',cohost:'thien_co',editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Tử Tức: đồng cung Thiên Cơ thì “hữu nhị nhân”, tức có hai con.'],
  conditionVi:`Thiên Lương và Thiên Cơ phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Mục Thiên Lương ghi “gia Dương Đà Hỏa Linh Không Kiếp tảo khắc” (sớm hình khắc) và “gia Dương Đà Hỏa Linh Không Kiếp toàn vô” (không có con): cung Tử Tức gặp ${SIX} thì lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Cơ đồng hữu nhị nhân” nói Thiên Lương gặp Thiên Cơ ở cung Tử Tức thì có hai con. Câu mở đầu mục Thiên Lương, “miếu vượng nhị nhân”, gắn với độ sáng của sao, là lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:notice('Mục Thiên Cơ trong phần Tử Tức có câu “Thiên Lương đồng tại Dần cung… tại Thân cung…”, nhưng Thiên Cơ và Thiên Lương chỉ đồng cung ở Thìn hoặc Tuất, nên câu ấy không đối ứng được với cặp sao này; điểm này được nêu để minh bạch, không được hòa giải.'),
  attributionVi:attr('Thiên Lương'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tu-tuc-batch1-cohort',
  about:'Private draft editorial preparation for five READY Tử Tức pair units (J2:609, 612, 613, 617, 620) with the J2:601 section notice (OD-H5-SCOPE-01, T-D); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tu-tuc-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'tu_tuc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TU_TUC_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
