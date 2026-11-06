// Builds candidates.authored.json (Vietnamese editorial drafts for the three Tài Bạch batch-3 units: Phá Quân entry and its Tử Vi
// pair) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch3-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units-3/tai-bach-units-3.json';
export const LINES=[634,651,652,653,654,655,656,657,658,659,660];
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
// CO-1 supporting-star arms (J2:653-660). Each condition is stated exactly as encoded; no clause of those entries is quoted.
const SUPPORT='Lời luận cũng không được hiển thị trong các trường hợp sau, vì các mục sao phụ trong cùng phần Tài Bạch có câu bất lợi: (1) Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch cùng một trong các sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp: lời luận không áp dụng; khi không có sát tinh nào đi cùng, câu bất lợi của Văn Khúc gắn với chữ “gia kỵ”, của Tả Phù, Hữu Bật và Lộc Tồn gắn với chữ “hao kỵ”, mà các chữ này chưa xác định được nghĩa cụ thể; (2) Văn Xương, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở cung Tài Bạch: mục các sao này có câu bất lợi khi sao ở thế hãm, mà độ sáng của sao chưa có bảng được chấp nhận để xác định có hãm hay không. Khi Địa Không hoặc Địa Kiếp chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const TAIL='Cuối mục Phá Quân, sách ghi “gia Không Kiếp cực bần”: trong cung Tài Bạch gặp Địa Không hoặc Địa Kiếp thì cực nghèo';
const SCOPE='Lời luận nói về tiền của; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
export const CANDIDATES=[
 {unitId:'P2:pha_quan:tai_bach:1',host:'pha_quan',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Tài Bạch: Phá Quân ở Tý hoặc Ngọ thì “đa hữu kim ngân bảo bối súc tích”, tức có nhiều vàng bạc, của quý tích chứa.'],
  conditionVi:`Phá Quân ở cung Tài Bạch tại Tý hoặc Ngọ (theo cách an sao, ở hai cung này Phá Quân không đồng cung chính tinh nào khác). Phá Quân ở các cung khác có những câu riêng và không thuộc lời luận này. ${SCOPE}`,
  exclusionVi:`${TAIL}; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Phá Quân tại Tý Ngọ cung, đa hữu kim ngân bảo bối súc tích” là câu mở đầu mục Phá Quân trong cung Tài Bạch: “kim ngân bảo bối” là vàng bạc, của quý; “súc tích” là tích chứa. ${NO_COND} Các câu tiếp theo nói về Phá Quân ở những cung khác và khi đồng cung chính tinh khác, được luận riêng.`,
  relationNoticeVi:'Lời luận này chỉ dành cho Phá Quân ở Tý hoặc Ngọ trong cung Tài Bạch. Các câu khác của mục Phá Quân được trình bày riêng theo vị trí và sao được chọn, không gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Phá Quân.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:pha_quan:tai_bach:2',host:'pha_quan',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Tài Bạch: đồng cung Tử Vi thì “tiên khứ hậu sinh”, tức tiền của trước hao đi, về sau mới sinh ra.'],
  conditionVi:`Phá Quân và Tử Vi phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`${TAIL}; câu này ở cuối mục và được đọc là áp dụng cho cả mục, nên khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ gồm cả phần hao trước lẫn phần sinh sau; hai phần được trình bày ngang nhau. Đây không phải lời bảo đảm hay lời đoán chắc chắn về của cải hay thời điểm thực tế, và không xóa bỏ các lời luận khác trong lá số.',
  detailVi:`Câu “Tử Vi đồng, tiên khứ hậu sinh” nói Phá Quân gặp Tử Vi ở cung Tài Bạch thì “tiên khứ” (trước mất đi), “hậu sinh” (sau sinh ra). ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Phá Quân. Mục Tử Vi trong cung Tài Bạch cũng có câu riêng về cặp sao này, cùng chiều; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Phá Quân.',
  sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:tu_vi:tai_bach:3',host:'tu_vi',cohost:'pha_quan',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Tài Bạch: đồng cung Phá Quân thì “tiên nan hậu dị”, tức tiền của lúc đầu khó khăn, về sau dễ dàng.'],
  conditionVi:`Tử Vi và Phá Quân phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`${TAIL}. Câu này thuộc mục Phá Quân, là sao đồng cung, và có ý trái với vế “hậu dị”, nên khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:'Đây là lời luận của sách cổ gồm cả phần khó trước lẫn phần dễ sau; hai phần được trình bày ngang nhau. Đây không phải lời bảo đảm hay lời đoán chắc chắn về của cải hay thời điểm thực tế, và không xóa bỏ các lời luận khác trong lá số.',
  detailVi:`Câu “Phá Quân đồng, tiên nan hậu dị” nói Tử Vi gặp Phá Quân ở cung Tài Bạch thì “tiên nan” (trước khó), “hậu dị” (sau dễ). Câu “gia Dương Đà Hỏa Linh Không Kiếp bất vượng” trong mục Tử Vi đi liền sau câu mở đầu và được đọc là điều kiện của câu mở đầu ấy, không phải của câu này. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Tử Vi. Mục Phá Quân trong cung Tài Bạch cũng có câu riêng về cặp sao này, cùng chiều; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tài Bạch, dòng Tử Vi.',
  sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tai-bach-batch3-cohort',
  about:'Private draft editorial preparation for three READY Tài Bạch units of the Phá Quân entry and its Tử Vi pair (J2:651, 652, 634); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-batch3-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
