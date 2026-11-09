// Builds candidates.authored.json (Vietnamese editorial drafts for the the Huynh Đệ batch-2 Thất Sát unit (J2:566)) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/huynh-de-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-huynh-de-units-2/huynh-de-units-2.json';
export const LINES=[566,568,569,570,571,572,573,574];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ), dựa trên bản chép iztro.';
const SUPPORT='Văn Xương, Văn Khúc, Tả Phù hoặc Hữu Bật';
const SCOPE='Lời luận nói về anh chị em theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận của sách cổ, không phải lời đoán chắc chắn về gia đình thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
export const CANDIDATES=[
 {unitId:'P2:that_sat:huynh_de:1',host:'that_sat',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Huynh Đệ: “chủ cô khắc”, tức anh chị em cô đơn, khắc hại nhau. Sách nói thêm: chỉ khi Thất Sát ở Tý, Ngọ, Dần hoặc Thân mới có ba anh chị em, nhưng vẫn không hòa thuận, nên mỗi người ở riêng thì hơn.'],
  conditionVi:`Thất Sát ở cung Huynh Đệ, cung này ở Tý, Ngọ, Dần hoặc Thân (theo cách an sao, Thất Sát luôn là chính tinh duy nhất ở bốn cung này). Khi Thất Sát ở Huynh Đệ tại Thìn hoặc Tuất, hoặc đồng cung Liêm Trinh, Vũ Khúc hay Tử Vi, câu này của sách không nói đến, nên lời luận này không áp dụng; câu “chủ cô khắc” đứng riêng không cho biết số người ở các vị trí ấy, nên không được trình bày riêng. ${SCOPE}`,
  exclusionVi:`Cuối mục Thất Sát, sách ghi “gia Xương Khúc Tả Hữu cánh hảo”: có thêm ${SUPPORT} thì càng tốt hơn. Sách không nói tốt hơn đến mức nào, và các mục của chính những sao này trong phần Huynh Đệ có lời luận riêng về số anh chị em; vì vậy khi một trong các sao này ở cung Huynh Đệ, lời luận không được hiển thị. Khi Lộc Tồn ở cung Huynh Đệ, mục Lộc Tồn nói “tương sinh” và “kiến sát khắc hại chiêu oán” mà không xác định rõ sao nào, nên lời luận cũng không được hiển thị. Khi Kình Dương, Hỏa Tinh hoặc Linh Tinh ở cung Huynh Đệ, các mục của những sao này có lời luận bất lợi riêng (khắc hại, cô khắc, có khi không còn ai) tùy độ sáng của sao, mà độ sáng chưa có bảng được chấp nhận, nên lời luận không được hiển thị. Đà La, Địa Không và Địa Kiếp không có câu riêng trong mục Thất Sát hay mục riêng trong phần Huynh Đệ, nên sách không nêu chúng làm thay đổi lời luận này.`,
  cautionVi:CAUTION,
  detailVi:`Câu gốc “Thất Sát chủ cô khắc, tại Tý Ngọ Dần Thân cung phương hữu tam nhân, dã bất hòa nghi các nhân”: “cô khắc” là cô đơn và khắc hại; “phương” là chỉ khi; “dã bất hòa” là vẫn không hòa; “nghi các nhân” là nên mỗi người một nơi. Câu mở đầu và vế theo cung được đọc cùng nhau: vế theo cung nêu số người mà không bỏ ý khắc. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thất Sát ở cung Huynh Đệ tại Tý, Ngọ, Dần hoặc Thân. Các câu về sao khác trong cung Huynh Đệ được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thất Sát trong phần cung Huynh Đệ.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'huynh-de-batch2-cohort',
  about:'Private draft editorial preparation for one READY Huynh Đệ unit (J2:566 Thất Sát, Tý/Ngọ/Dần/Thân); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'huynh-de-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'huynh_de',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('HUYNH_DE_2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
