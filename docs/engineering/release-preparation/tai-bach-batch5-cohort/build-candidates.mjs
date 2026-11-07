// Builds candidates.authored.json (Vietnamese editorial drafts for the Tài Bạch batch-5 Thiên Phủ solo opening) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch5-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units-5/tai-bach-units-5.json';
export const LINES=[643,653,654,655,656];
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
// CO-1 supporting-star arms (J2:653-656), stated exactly as encoded (the wording approved for batch 4); no clause of those entries is quoted.
const SUPPORT='Lời luận cũng không được hiển thị trong các trường hợp sau, vì điều kiện của câu bất lợi trong cùng phần Tài Bạch chưa xác định được: (1) Văn Xương ở cung Tài Bạch: mục Văn Xương có câu bất lợi khi sao này ở thế hãm, mà độ sáng của sao chưa có bảng được chấp nhận để xác định Văn Xương có hãm hay không; (2) Văn Khúc ở cung Tài Bạch: câu bất lợi của mục Văn Khúc gắn với chữ “gia kỵ”; Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch: câu bất lợi của các mục này gắn với chữ “hao kỵ”; các chữ này chưa xác định được nghĩa cụ thể. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const SCOPE='Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
export const CANDIDATES=[
 {unitId:'P2:thien_phu:tai_bach:2',host:'thien_phu',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Tài Bạch: khi Thiên Phủ đứng một mình, không có chính tinh khác cùng cung, thì “phú túc”, tức giàu có, đủ đầy.'],
  conditionVi:`Thiên Phủ ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao, điều này chỉ xảy ra ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Phủ đồng cung Tử Vi, Vũ Khúc hoặc Liêm Trinh, mục Thiên Phủ có câu riêng cho các cặp này và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Ngay sau câu mở đầu, sách ghi “kiến Dương Đà Hỏa Linh Không Kiếp hữu thành bại”: trong cung Tài Bạch gặp ${SIX} thì có thành có bại; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Phủ phú túc” là câu mở đầu mục Thiên Phủ trong cung Tài Bạch: “phú túc” là giàu có, đủ đầy. ${NO_COND} Chữ “kiến” (gặp) trong câu tiếp theo được hiểu là sát tinh nằm ngay trong cung Tài Bạch, theo quy ước của B3. Các câu sau đó trong mục nói về Thiên Phủ khi đồng cung với chính tinh khác và được luận riêng.`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Phủ đứng một mình ở Tài Bạch. Khi Thiên Phủ đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Thiên Phủ.',
  sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tai-bach-batch5-cohort',
  about:'Private draft editorial preparation for one READY Tài Bạch solo opening (J2:643 Thiên Phủ); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-batch5-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
