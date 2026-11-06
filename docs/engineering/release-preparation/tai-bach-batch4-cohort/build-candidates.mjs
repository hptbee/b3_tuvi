// Builds candidates.authored.json (Vietnamese editorial drafts for the four Tài Bạch batch-4 Cự Môn pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch4-cohort/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT=fileURLToPath(new URL('./candidates.authored.json',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json';
export const LINES=[636,640,647,653,654,655,656];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
// CO-1 supporting-star arms (J2:653-656), stated exactly as encoded; no clause of those entries is quoted.
const SUPPORT='Lời luận cũng không được hiển thị trong các trường hợp sau, vì điều kiện của câu bất lợi trong cùng phần Tài Bạch chưa xác định được: (1) Văn Xương ở cung Tài Bạch: mục Văn Xương có câu bất lợi khi sao này ở thế hãm, mà độ sáng của sao chưa có bảng được chấp nhận để xác định Văn Xương có hãm hay không; (2) Văn Khúc ở cung Tài Bạch: câu bất lợi của mục Văn Khúc gắn với chữ “gia kỵ”; Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch: câu bất lợi của các mục này gắn với chữ “hao kỵ”; các chữ này chưa xác định được nghĩa cụ thể. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const CO_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp phá tài đa đoan”',TC_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp nhất sinh hữu thành hữu bại”',TD_TAIL='“gia tứ sát Không Kiếp hoặc cửu lưu nhân sinh tài thành gia”';
const SCOPE='Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const rel=(own,peer)=>`Lời luận này thuộc mục ${own}. Mục ${peer} trong cung Tài Bạch cũng có câu riêng về cặp sao này; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.`;
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng ${star}.`;
const MIXED_CAUTION='Đây là lời luận của sách cổ, gồm cả mặt được lẫn mặt chưa ổn định của tiền của; các vế được trình bày ngang nhau. Đây không phải lời bảo đảm hay lời đoán chắc chắn về của cải thực tế, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
export const CANDIDATES=[
 {unitId:'P2:thien_co:tai_bach:2',host:'thien_co',cohost:'cu_mon',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Tài Bạch: đồng cung Cự Môn thì “náo trung cầu thủ”, tức cầu tài, kiếm lợi giữa chốn náo nhiệt, nhiều tranh đua.'],
  conditionVi:`Thiên Cơ và Cự Môn phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Mão hoặc Dậu). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Cơ, sách ghi ${TC_TAIL}, và cuối mục Cự Môn, sao đồng cung, cũng ghi ${CO_TAIL}: trong cung Tài Bạch gặp ${SIX} thì lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ về cách thức cầu tài, không phải lời khuyên nghề nghiệp, lời bảo đảm hay lời đoán chắc chắn về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Cự Môn đồng, náo trung cầu thủ” nói Thiên Cơ gặp Cự Môn ở cung Tài Bạch thì tiền của đến từ chốn ồn ào, tranh giành; câu không nói giàu hay nghèo. ${NO_COND}`,
  relationNoticeVi:rel('Thiên Cơ','Cự Môn'),attributionVi:attr('Thiên Cơ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:tai_bach:2',host:'cu_mon',cohost:'thien_co',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Tài Bạch: đồng cung Thiên Cơ thì “tài khí sinh thân, sở tác bất nhất”, tức tiền của có sinh cho bản thân, nhưng việc làm không chuyên nhất, hay đổi thay.'],
  conditionVi:`Cự Môn và Thiên Cơ phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Mão hoặc Dậu). ${SCOPE}`,
  exclusionVi:`Cuối mục Cự Môn, sách ghi ${CO_TAIL}, và cuối mục Thiên Cơ, sao đồng cung, cũng ghi ${TC_TAIL}: trong cung Tài Bạch gặp ${SIX} thì lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:MIXED_CAUTION,
  detailVi:`Câu “Thiên Cơ đồng, tài khí sinh thân, sở tác bất nhất” gồm hai vế: “tài khí sinh thân” là tiền của sinh cho bản thân; “sở tác bất nhất” là việc làm không nhất định. ${NO_COND}`,
  relationNoticeVi:rel('Cự Môn','Thiên Cơ'),attributionVi:attr('Cự Môn'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:tai_bach:2',host:'thien_dong',cohost:'cu_mon',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Tài Bạch: đồng cung Cự Môn thì “tài khí tiến thoái”, tức tiền của lúc tiến lúc lui, không ổn định.'],
  conditionVi:`Thiên Đồng và Cự Môn phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Đồng, sách ghi ${TD_TAIL}: trường hợp gặp tứ sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) hoặc Địa Không, Địa Kiếp có lời luận riêng của sách, chưa được biên soạn ở đây; cuối mục Cự Môn, sao đồng cung, cũng ghi ${CO_TAIL}. Vì vậy khi một trong sáu sao này ở cung Tài Bạch, lời luận này không được hiển thị. ${SUPPORT}`,
  cautionVi:MIXED_CAUTION,
  detailVi:`Câu “Cự Môn đồng, tài khí tiến thoái” nói Thiên Đồng gặp Cự Môn ở cung Tài Bạch thì tài khí khi tiến khi lui. ${NO_COND}`,
  relationNoticeVi:rel('Thiên Đồng','Cự Môn'),attributionVi:attr('Thiên Đồng'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:tai_bach:3',host:'cu_mon',cohost:'thien_dong',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Tài Bạch: đồng cung Thiên Đồng thì “bạch thủ thành gia”, tức tay trắng dựng nên gia nghiệp.'],
  conditionVi:`Cự Môn và Thiên Đồng phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Cuối mục Cự Môn, sách ghi ${CO_TAIL}: trong cung Tài Bạch gặp ${SIX} thì hao tán tiền của nhiều đường; khi đó lời luận này không áp dụng. Mục Thiên Đồng, sao đồng cung, cũng có câu riêng cho trường hợp gặp các sao này. ${SUPPORT}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Đồng đồng, bạch thủ thành gia” nói Cự Môn gặp Thiên Đồng ở cung Tài Bạch thì tự tay gây dựng cơ nghiệp. Ngay sau đó sách ghi “cửu lưu nhân cát”, tức người thuộc cửu lưu thì tốt; đây là lời nói về nghề nghiệp, thân phận của người, không phải điều kiện tính được từ lá số, nên không được dùng làm điều kiện của lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Cự Môn','Thiên Đồng'),attributionVi:attr('Cự Môn'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tai-bach-batch4-cohort',
  about:'Private draft editorial preparation for four READY Tài Bạch Cự Môn pair units (J2:636, 640, 647); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-batch4-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
