// Builds candidates.authored.json (Vietnamese editorial draft for the decision-gated Tử Tức unit P2:thien_tuong:tu_tuc:1, J2:618-619) with
// every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here. The unit is
// READY_PENDING_DECISION on MDC-P2SETS/1 (P2-SHA, P2-SISHA, P2-KIAN, P2-J2-604; not active): this draft cannot be served before those
// decisions are active. relationNoticeVi ends with the code-owned J2:601 notice (OD-H5-SCOPE-01, T-D) and the J2:604 notice required by
// P2-J2-604 (H5-A modified); the J2:604 text is drafted here because no code-owned copy exists yet.
//   node docs/engineering/release-preparation/tu-tuc-d2-cohort/build-candidates.mjs --write | --check
import {toV2} from '../d2-cohort-v2.mjs';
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
const UNITS='docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json';
export const LINES=[601,604,618,619,623,624,625,626,627,628,629,630];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
 {id:'DECISION-RECORD:P2-SETS',path:'docs/planning/adoption/P2-SETS.ai-delegated.json',hashMethod:'FULL_FILE_BYTES',sha256:'9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb'}];
if(sha(raw('docs/planning/adoption/P2-SETS.ai-delegated.json'))!==sources.at(-1).sha256)throw Error('P2_SETS_RECORD_DRIFT');
const PACKET=JSON.parse(lf(UNITS));
const servedUnder=id=>({decisions:[...PACKET.units.find(u=>u.unitId===id).blockers].sort(),adoptionRecordSha256s:[sources.at(-1).sha256]});
const L601=SECTION_SCOPE_NOTICES.tu_tuc.text;
// J2:604 notice: Han quoted verbatim; the Vietnamese never pairs a certainty word with children (Rule G). '日生/夜生' is rendered
// 'sinh giờ ngày/đêm': 'ban ngày' strips to 'ban', which the regression gate reads as the reader address 'bạn'.
export const L604='Lời cổ nhân của cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2): sách viết rằng chuyên xem hình sát thủ bản cung mà không có chế hóa tương sinh thì tuyệt tự (必然絕祀); lại viết người sinh giờ ngày sợ nhất Thái Âm lâm, người sinh giờ đêm sợ nhất Thái Dương chiếu, sao ấy nếu ở cung con cái thì e rằng không có con (恐無子). Ở vế thứ nhất sách dùng chữ 必然, là mức khẳng định mạnh nhất; ở vế thứ hai sách dùng chữ 恐, là mức dè dặt; sự khác biệt ấy được giữ nguyên. Ứng dụng chưa xác định được điều kiện của câu này (“hình sát”, “chế hóa tương sinh”), nên đây là một câu của sách cổ được nêu kèm, không phải lời đoán về người xem, và không loại bỏ hay thay đổi luận giải trên.';
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tử Tức), dựa trên bản chép iztro. Cách hiểu các chữ “sát”, “kiến” và câu J2:604 theo các khuyến nghị do AI đề xuất (MDC-P2SETS/1), chưa phải quyết định của chủ dự án; nguồn chưa được xác thực và bản quyền chưa được giải quyết.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
export const CANDIDATES=[
 {unitId:'P2:thien_tuong:tu_tuc:1',host:'thien_tuong',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Tử Tức: “vô Dương Đà Hỏa Linh đồng hữu nhị tử thành khí”, tức không cùng Kình Dương, Đà La, Hỏa Tinh, Linh Tinh thì có hai con nên người.'],
  conditionVi:'Thiên Tướng ở cung Tử Tức và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi), và không có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh trong cung Tử Tức. Khi Thiên Tướng đồng cung Tử Vi hoặc Vũ Khúc, mục Thiên Tướng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thiên Tướng đồng cung Liêm Trinh, mục Thiên Tướng không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.',
  exclusionVi:`Ngay sau câu trên, sách ghi “hữu sát tiên chiêu tự tử cư trưởng, thân sinh nhất nhị tử”: có “sát” thì trước nhận con nuôi để nối dõi làm con trưởng, rồi mới sinh một hai con. Chữ “sát” ở đây được hiểu là bốn sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh trong cung Tử Tức; khi đó câu này chi phối và lời luận trên không áp dụng. Khi trong cung có Thất Sát, Địa Không, Địa Kiếp hoặc Kiếp Sát, chưa xác định được đó có phải là “sát” của câu này hay không, nên lời luận không được hiển thị (trừ khi câu cuối mục dưới đây đã chi phối). Cuối mục Thiên Tướng, sách ghi “kiến Dương Đà Hỏa Linh Không Kiếp tất khắc, nghi thiên thất sinh”: trong cung Tử Tức gặp ${SIX} thì sách nói tất có hình khắc, nên có con với vợ lẽ; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. Chữ “tất” là lời của sách cổ, không phải lời đoán chắc chắn. Khi các sao này chỉ nằm ở cung đối diện, câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không, nên các sao ấy không bị bỏ qua: lời luận không được hiển thị. Ngoài ra, khi Tả Phù hoặc Lộc Tồn ở cung Tử Tức, lời luận không được hiển thị: mục Tả Phù có câu “kiến phá sát…” mà chữ “phá sát” chưa được xác định, còn mục Lộc Tồn ghi “chủ cô” cùng “chư sát” chưa được xác định. Các câu bất lợi của Hữu Bật, Văn Xương, Văn Khúc, Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức đều nằm trong các trường hợp sát tinh nêu trên.`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:'Câu “Thiên Tướng vô Dương Đà Hỏa Linh đồng hữu nhị tử thành khí” là câu mở đầu mục Thiên Tướng trong cung Tử Tức; “thành khí” là nên người, thành đạt. Vế đi liền sau, “hữu sát tiên chiêu tự tử cư trưởng, thân sinh nhất nhị tử”, là một lời luận khác với điều kiện khác và được nêu nguyên văn ở trên, không bị lược bỏ. Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.',
  relationNoticeVi:`Lời luận này chỉ dành cho Thiên Tướng đứng một mình ở cung Tử Tức. Khi Thiên Tướng đồng cung chính tinh khác, mục Thiên Tướng có các câu riêng (với Tử Vi: “như Xương Khúc Tả Hữu hữu tam tứ nhân”; với Vũ Khúc: “hữu tam nhân”); các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này. ${L601} ${L604}`,
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Tướng trong phần cung Tử Tức.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'tu-tuc-d2-cohort',
  about:'Private draft editorial preparation for one READY_PENDING_DECISION Tử Tức unit (Thiên Tướng solo opening J2:618, end tail J2:619) with the J2:601 (OD-H5-SCOPE-01, T-D) and J2:604 (P2-J2-604) notices; decision-gated on MDC-P2SETS/1 (not active); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tu-tuc-d2-vi/1',servedUnder:servedUnder(c.unitId),editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'tu_tuc',cohostStarIds:c.cohosts,cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll(String.fromCharCode(92),'/'))!==text()){console.error('TU_TUC_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
