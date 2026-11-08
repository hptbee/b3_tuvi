// Builds candidates.authored.json (Vietnamese editorial draft for the Nô Bộc batch-2 unit (the Thất Sát solo opening)) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/no-boc-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-no-boc-units-2/no-boc-units-2.json';
export const LINES=[725,728,729,730,731];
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
// CO-1 supporting-star arms (J2:728-731), stated exactly as encoded; the opposite-only malefic case (B3-ADJ-v1-016) is disclosed with them.
const SUPPORT='Lời luận cũng không được hiển thị khi cung Nô Bộc có Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn. Trong cùng phần Nô Bộc, mục Văn Khúc ghi “hãm cung vô phận” (ở cung hãm thì không có phần), mà quy ước về độ sáng của sao chưa được chấp thuận; mục Tả Phù, Hữu Bật và Lộc Tồn đều có vế bất lợi khi gặp “hao kỵ”, mà sao nào ứng với chữ “hao” và chữ “kỵ” chưa được xác định ở đây. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const SCOPE='Lời luận nói về người giúp việc, kẻ dưới, người làm công; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const attr='Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, phần Nô Bộc (Nô bộc cung)';
const OFF='; khi đó lời luận này không áp dụng.';
const CAUTION='Đây là lời luận bất lợi của sách cổ về người giúp việc và kẻ dưới; không phải lời đoán chắc chắn về những người thực tế quanh mình, và không quy kết ai là người xấu. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.';
const TS_EX=`Cuối mục Thất Sát, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp toàn, nan chiêu”: trong cung Nô Bộc gặp ${SIX} thì khó có được người giúp việc. Đó là một lời luận bất lợi khác của cùng mục, không được gộp vào lời luận này`;
export const CANDIDATES=[
 {unitId:'P2:that_sat:no_boc:1',host:'that_sat',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Nô Bộc: “khi chủ, hữu cương cường chi bộc, đa đạo gia tài”, tức có kẻ dưới cứng cỏi, ngang bướng, lấn lướt người chủ, và nhiều lần lấy trộm của cải trong nhà.'],
  conditionVi:`Thất Sát ở cung Nô Bộc và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất). Khi Thất Sát đồng cung Vũ Khúc hoặc Liêm Trinh, mục Thất Sát có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thất Sát đồng cung Tử Vi, mục Thất Sát không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`${TS_EX}${OFF} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thất Sát khi chủ hữu cương cường chi bộc, đa đạo gia tài” là câu mở đầu mục Thất Sát trong cung Nô Bộc: “khi chủ” là lấn lướt, coi thường chủ; “cương cường chi bộc” là kẻ dưới cứng cỏi, ngang bướng; “đa đạo gia tài” là hay lấy trộm của cải trong nhà. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thất Sát đứng một mình ở Nô Bộc. Khi Thất Sát đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr+', mục Thất Sát.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'no-boc-batch2-cohort',
  about:'Private draft editorial preparation for one READY Nô Bộc unit (J2:725 Thất Sát solo opening); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'no-boc-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'no_boc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'no_boc',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('NO_BOC_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
