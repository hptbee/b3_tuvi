// Builds candidates.authored.json (Vietnamese editorial drafts for the Quan Lộc batch-3 Tử Vi + Phá Quân pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/quan-loc-batch3-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-quan-loc-units-3/quan-loc-units.json';
export const LINES=[738,754,756,757,758,760,761,762,763];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về công danh, sự nghiệp (quan lộc); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const FOUR='Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh';
const COND='Tử Vi và Phá Quân phải cùng ở cung Quan Lộc (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). '+SCOPE;
const EXCL=(own,co)=>`Mục ${own} và mục ${co}, sao đồng cung, đều ghi “gia Dương Đà Hỏa Linh bình thường”: trong cung Quan Lộc gặp ${FOUR} thì chỉ bình thường; khi đó lời luận này không áp dụng. Lời luận cũng không áp dụng theo các câu của các sao phụ trong cùng phần Quan Lộc: Văn Khúc, Tả Phù hoặc Hữu Bật ở cung Quan Lộc cùng với Địa Không hoặc Địa Kiếp (hoặc một trong bốn sao trên) thì các mục này ghi là bình thường, tiến lui về thanh danh hoặc bị truất giáng. Lời luận không được hiển thị khi Hữu Bật ở cung Quan Lộc (câu “hãm cung thành bại hữu biếm trích” của mục này gắn với độ sáng của sao, mà độ sáng chưa có bảng được chấp nhận để xác định). Các câu bất lợi của Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong phần sao phụ đều nằm trong trường hợp loại trừ ở trên. Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.`;
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Quan Lộc.`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:quan_loc:2',host:'tu_vi',cohost:'pha_quan',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Quan Lộc: đồng cung Phá Quân thì “náo trung an thân”, tức tìm được chỗ đứng trong đường công danh giữa cảnh xáo động, bề bộn.'],
  conditionVi:COND,exclusionVi:EXCL('Tử Vi','Phá Quân'),
  cautionVi:'Đây là lời luận của sách cổ, vừa có ý thuận (có chỗ đứng) vừa có ý không yên (giữa cảnh xáo động); không phải lời bảo đảm hay lời đoán chắc chắn về nghề nghiệp, chức vị thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Phá Quân đồng náo trung an thân” trong mục Tử Vi nói Tử Vi gặp Phá Quân ở cung Quan Lộc thì giữa chốn náo động vẫn yên được thân. Câu mở đầu mục Tử Vi, “miếu vượng ngộ Tả Hữu Xương Khúc Khôi Việt, hiên thắng vị chí phong hầu bá”, gắn với độ sáng và nói về Tử Vi nói chung; câu ấy không được gộp vào lời luận này. Câu “gia Dương Đà Hỏa Linh bình thường” của mục Tử Vi và của mục Phá Quân đứng giữa mục, trước các câu về sao đồng cung; ở đây các câu ấy được đọc là điều kiện loại trừ theo quy ước của dự án. ${NO_COND}`,
  relationNoticeVi:'Mục Phá Quân trong phần Quan Lộc luận cùng cặp sao này theo cách khác: “Tử Vi đồng cung danh chấn dương”, tức danh tiếng vang xa. Hai câu thuộc hai mục khác nhau và nói khác nhau (có chỗ đứng giữa cảnh xáo động so với danh tiếng vang xa); chúng được nêu song song, không gộp hay cộng trừ với nhau.',attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:pha_quan:quan_loc:4',host:'pha_quan',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Quan Lộc: đồng cung Tử Vi thì “danh chấn dương”, tức danh tiếng trong đường công danh vang xa.'],
  conditionVi:COND,exclusionVi:EXCL('Phá Quân','Tử Vi'),
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về danh tiếng, chức vị thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Tử Vi đồng cung danh chấn dương” trong mục Phá Quân nói Phá Quân cùng cung với Tử Vi ở cung Quan Lộc thì nổi danh. Câu mở đầu mục Phá Quân, “miếu vượng võ chức hiên thắng”, gắn với độ sáng và nói về Phá Quân nói chung; câu “Vũ Khúc đồng gia Quyền Lộc” nói về cặp sao khác. Các câu ấy không được gộp vào lời luận này. Câu “gia Dương Đà Hỏa Linh bình thường” của mục Phá Quân và của mục Tử Vi đứng giữa mục, trước các câu về sao đồng cung; ở đây các câu ấy được đọc là điều kiện loại trừ theo quy ước của dự án. ${NO_COND}`,
  relationNoticeVi:'Mục Tử Vi trong phần Quan Lộc luận cùng cặp sao này theo cách khác: “Phá Quân đồng náo trung an thân”, tức tìm được chỗ đứng giữa cảnh xáo động. Hai câu thuộc hai mục khác nhau và nói khác nhau (danh tiếng vang xa so với có chỗ đứng giữa cảnh xáo động); chúng được nêu song song, không gộp hay cộng trừ với nhau.',attributionVi:attr('Phá Quân'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'quan-loc-batch3-cohort',
  about:'Private draft editorial preparation for two READY Quan Lộc Tử Vi + Phá Quân pair units (J2:738, J2:754); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'quan-loc-batch3-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'quan_loc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('QUAN_LOC_3_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
