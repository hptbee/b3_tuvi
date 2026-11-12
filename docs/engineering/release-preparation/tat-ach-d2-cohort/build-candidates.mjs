// Builds candidates.authored.json (Vietnamese editorial draft for the decision-gated Tật Ách Cự Môn opening J2:674, packet
// v3-p2-tat-ach-units-d2) with every source pin computed from the committed bytes. Drafting only: no review, approval or release
// decision is written here; the unit stays READY_PENDING_DECISION until MDC-D3/1#L-10 is active from the trusted base. Never a medical
// prediction. Modelled on ../tat-ach-batch1-cohort/build-candidates.mjs.
//   node docs/engineering/release-preparation/tat-ach-d2-cohort/build-candidates.mjs --write | --check
import {toV2} from '../d2-cohort-v2.mjs';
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
const UNITS='docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json';
export const LINES=[664,674,678,679,680,681,682,683,684,685];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit (READY_PENDING_DECISION, MDC-D3/1#L-10)'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
 file('DECISION-RECORD:M3-D3','docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json','AI-delegated decision record for MDC-D3/1#L-10 (inactive until merged to the trusted base)')];
export const SERVED_UNDER={decisions:['MDC-D3/1#L-10'],adoptionRecordSha256s:[sources.at(-1).sha256]};
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách), dựa trên bản chép iztro. Việc xác định sao nào mang Hóa Kỵ dựa vào bảng an Tứ Hóa theo Can năm sinh; bảng này nằm ngoài quyển 2 của sách, được lấy từ các bảng của những trường phái đã đăng ký và chỉ được dùng ở những Can mà mọi bảng đều thống nhất.';
const SCOPE='Lời luận nói về tai ách, bệnh tật theo hình ảnh truyền thống của cung Tật Ách; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const METHOD='Phần cung Tật Ách mở đầu bằng câu nêu cách xem: trước xét sao cung Mệnh (lạc hãm, gặp Dương Đà Hỏa Linh Không Kiếp, Hóa Kỵ), sau mới xét sao cung Tật Ách thiện ác, miếu vượng hay lạc hãm. Câu ấy là trình tự xem, không phải điều kiện của lời luận này; lời luận ở đây chỉ xét sao trong cung Tật Ách.';
const CAUTION='Đây là hình ảnh truyền thống của sách cổ về tai ách, bệnh tật, chỉ một khuynh hướng, không phải chẩn đoán y khoa và không dùng để đoán định sức khỏe thực tế của một người; mọi vấn đề sức khỏe cần hỏi ý kiến người có chuyên môn y tế. Câu này không xóa bỏ các lời luận khác trong lá số.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const SUP5='Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn';
export const CANDIDATES=[
 {unitId:'P2:cu_mon:tat_ach:1',host:'cu_mon',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Tật Ách: “thiếu niên nùng huyết chi ách”, tức thời niên thiếu có khuynh hướng gặp tai ách về mủ, máu (mụn nhọt, mưng mủ, chảy máu).'],
  conditionVi:`Cự Môn đứng một mình (không có chính tinh khác) ở cung Tật Ách; Cự Môn đứng một mình ở cung Tý, Ngọ, Thìn, Tuất, Tỵ hoặc Hợi. Khi Cự Môn đồng cung Thái Dương hoặc Thiên Đồng, các câu riêng của mục Cự Môn về sao đồng cung được áp dụng thay cho câu này. Khi Cự Môn đồng cung Thiên Cơ, mục Cự Môn không có câu riêng, nên việc câu mở đầu có áp dụng hay không còn chưa xác định và lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Mục Cự Môn ghi ở cuối “gia Kỵ hữu nhĩ mục chi ưu”: gặp Kỵ thì có nỗi lo về tai và mắt. Ở đây chữ Kỵ được hiểu là Hóa Kỵ của lá số gốc (theo Can năm sinh) nằm trên một sao trong cung Tật Ách; một cách đọc thiểu số hiểu chữ Kỵ là sao Đà La, và khi có Đà La lời luận cũng không được hiển thị. Lời luận này không nêu nỗi lo về tai, mắt ấy, nên khi trong cung Tật Ách có sao mang Hóa Kỵ thì lời luận không được hiển thị, chứ không hiển thị dưới dạng nhẹ hơn: câu về tai, mắt vẫn giữ nguyên giá trị. Khi Hóa Kỵ chỉ nằm ở cung đối diện thì câu “gia Kỵ” (gặp ngay trong cung) không áp dụng. Mục Cự Môn còn ghi “gia Dương Hỏa tửu miễn chi tật” (gặp Kình Dương, Hỏa Tinh thì có bệnh; hai chữ “tửu miễn” trong bản chép chưa rõ nghĩa và được giữ nguyên): lời luận ở đây không nêu mức nặng hơn ấy, nên khi có Kình Dương hoặc Hỏa Tinh thì lời luận không được hiển thị. Lời luận cũng không được hiển thị khi trong cung Tật Ách có một trong các sao ${SIX}, hoặc một trong các sao ${SUP5}: các mục sao phụ trong cùng phần Tật Ách nói thêm về những trường hợp này, nhưng các câu ấy gắn với độ sáng, với vùng tam phương hoặc với "cát tinh" chưa được xác định, và chưa được đối chiếu với lời luận này.`,
  cautionVi:CAUTION,
  detailVi:`Câu mở đầu mục Cự Môn được giữ nguyên ý, không làm nhẹ đi. Mục này còn có các câu về sao đồng cung (đồng cung Thái Dương thì có chứng đầu phong, ung nhọt; đồng cung Thiên Đồng thì phần dưới cơ thể có chứng phong); các câu ấy là những lời luận riêng, không gộp vào đây. Cách hiểu chữ Kỵ là Hóa Kỵ là một bước diễn giải được ghi rõ, không phải chữ của sách: sách chỉ ghi “Kỵ”. Bảng an Tứ Hóa không có trong quyển 2; các trường phái khác nhau ở một số Can (ví dụ Can Canh: Hóa Kỵ ở Thiên Đồng theo một số bảng, ở Thiên Tướng theo bảng khác); ở những Can ấy kết quả được để là chưa xác định và sự khác biệt giữa các trường phái được nêu rõ. Với Cự Môn đứng một mình, hai sao bị tranh chấp ở Can Canh đều là chính tinh nên không thể cùng cung, vì vậy sự khác biệt này không làm thay đổi lời luận. Chỉ xét Hóa Kỵ của lá số gốc. ${METHOD}`,
  relationNoticeVi:'Lời luận chỉ nói về Cự Môn đứng một mình ở cung Tật Ách. Các câu bất lợi của chính mục Cự Môn (nỗi lo về tai, mắt khi gặp Hóa Kỵ; bệnh khi gặp Kình Dương, Hỏa Tinh) vẫn giữ nguyên giá trị và được nêu ở phần điều kiện loại trừ; các câu về Cự Môn đồng cung Thái Dương hoặc Thiên Đồng là những lời luận riêng.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Cự Môn trong phần cung Tật Ách. Bảng an Tứ Hóa: các bảng trường phái đã đăng ký, ngoài quyển 2.',
  sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'tat-ach-d2-cohort',
  about:'Private draft editorial preparation for the decision-gated Tật Ách Cự Môn solo opening (J2:674; READY_PENDING_DECISION on MDC-D3/1#L-10); no editorial approval or release decision; never a medical prediction.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tat-ach-d2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'tat_ach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL})),servedUnder:SERVED_UNDER}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('TAT_ACH_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
