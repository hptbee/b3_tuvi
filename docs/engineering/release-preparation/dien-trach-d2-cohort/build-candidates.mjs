// Builds candidates.authored.json (Vietnamese editorial drafts for the Điền Trạch decision-gated batch D2: the Phá Quân opening J2:779
// and the Thiên Đồng opening J2:771) with every source pin computed from the committed bytes. Drafting only: no review, approval or
// release decision is written here. Both units are READY_PENDING_DECISION (MDC-P2SETS/1, MDC-D3/1 L-10: AI recommendations pending
// owner adoption); nothing here activates a decision.
//   node docs/engineering/release-preparation/dien-trach-d2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-dien-trach-units-d2/dien-trach-units.json';
export const SOLO_IDS=['P2:pha_quan:dien_trach:1','P2:thien_dong:dien_trach:1'];
export const LINES=[771,779,780,781,782,783,784,785,786,787];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
// Decision records (cited only by id and pin; RECOMMENDED_DECISIONS.md and the MDC-P2SETS/1 contract text are cited in prose only).
const D3=['DECISION-RECORD:M3-D3','docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json','8463dc50f55ab351e6e7b75edef3e4f4d03a25a509b2a673faaa1efd3b8a5afc'];
const P2S=['DECISION-RECORD:P2-SETS','docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json','557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67'];
const REC=[D3,P2S];
const units=JSON.parse(lf(UNITS)).units;
// servedUnder: exactly the unit's sorted pending keys; one adoption record per contract, in CONTRACTS order (MDC-D3/1, then MDC-P2SETS/1).
const servedUnder=id=>{const keys=units.find(u=>u.unitId===id).blockers;return {decisions:keys,adoptionRecordSha256s:[...(keys.some(k=>k.startsWith('MDC-D3/1#'))?[D3[2]]:[]),...(keys.some(k=>k.startsWith('MDC-P2SETS/1#'))?[P2S[2]]:[])]};};
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
 ...REC.map(([id,path,pin])=>{const f=file(id,path,'AI-delegated decision record');if(f.sha256!==pin)throw Error('DECISION_RECORD_PIN:'+id);return f;})];
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về nhà cửa, ruộng đất (điền trạch); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Điền Trạch.`;
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const KY='Chữ “kỵ” trong câu gốc được hiểu là sao Hóa Kỵ của lá số gốc (theo khuyến nghị về Tứ Hóa, chưa được chủ dự án chấp thuận); có trường phái hiểu “kỵ” là Đà La, nhưng Đà La vốn đã có trong câu này. Bảng an Tứ Hóa lấy từ ngoài quyển 2 của sách; với các can năm sinh mà các trường phái an khác nhau (như can Canh với Hóa Kỵ), kết quả chưa xác định được, các trường phái được nêu ra, và lời luận bất lợi không bị ẩn đi.';
const SUPPORT_ARM=(list)=>`Lời luận cũng không áp dụng khi Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn ở cung Điền Trạch cùng với ${list}: các mục sao phụ này trong cùng phần Điền Trạch ghi là bại tổ nghiệp, lúc tiến lúc lui hoặc ít ruộng đất.`;
const CAUTION_M='Đây là lời luận của sách cổ, có cả phần thuận lợi (giữ được tổ nghiệp, vẻ vang) lẫn phần bất lợi (lúc tiến lúc lui); không phải lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const CAUTION_F='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về tài sản, nhà đất thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const PENDING='Lời luận này còn chờ các quyết định về cách đọc chữ trong sách (do AI đề xuất, chưa được chủ dự án chấp thuận); trước khi các quyết định ấy có hiệu lực, lời luận không được hiển thị.';
export const CANDIDATES=[
 {unitId:'P2:pha_quan:dien_trach:1',host:'pha_quan',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Điền Trạch: “tại Tý Ngọ cung thủ tổ nghiệp vinh xương, đãn kiến hữu tiến thoái”, tức ở Tý hoặc Ngọ thì giữ được tổ nghiệp, vẻ vang, nhưng có lúc tiến lúc lui.'],
  conditionVi:`Phá Quân ở cung Điền Trạch tại Tý hoặc Ngọ (theo cách an sao, ở hai cung này Phá Quân không đồng cung chính tinh nào khác). Khi Phá Quân ở cung khác, câu này không áp dụng. ${SCOPE} ${PENDING}`,
  exclusionVi:`Ngay sau câu mở đầu, mục Phá Quân ghi “gia Dương Đà Hỏa Linh thoái tổ điền thiểu”: trong cung Điền Trạch gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì lìa bỏ tổ nghiệp, ít ruộng đất. Cuối mục, sách ghi “hao kỵ toàn vô”: gặp hao hoặc kỵ thì không còn gì. Chữ “hao” được hiểu là Đại Hao hoặc Tiểu Hao (theo khuyến nghị, chưa được chủ dự án chấp thuận); kết quả luôn nêu rõ sao nào khớp, và có cách hiểu khác chỉ tính Đại Hao. Phá Quân không bao giờ được tính là “hao” của chính nó. ${KY} Khi một trong các sao ấy ở cung Điền Trạch, lời luận bất lợi chi phối và lời luận trên không áp dụng. ${SUPPORT_ARM('Địa Không hoặc Địa Kiếp')} ${OPP}`,
  cautionVi:CAUTION_M,
  detailVi:'Câu “Phá Quân tại Tý Ngọ cung thủ tổ nghiệp vinh xương, đãn kiến hữu tiến thoái” là câu mở đầu mục Phá Quân trong cung Điền Trạch và có hai vế; cả hai vế được giữ nguyên. Điều kiện “Tý Ngọ” là vị trí cung, không phải độ sáng của sao. Câu gốc không nêu điều kiện về tuổi hay giới tính.',
  relationNoticeVi:'Mục Phá Quân còn có các câu riêng khi đồng cung chính tinh khác (với Tử Vi: “hữu kiến thành gia nghiệp”; với Liêm Trinh: “tiên phá hậu hữu trí”). Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr('Phá Quân'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:dien_trach:1',host:'thien_dong',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Điền Trạch: “tiên thiểu hậu đa, tự trí thậm vượng”, tức trước ít sau nhiều, tự mình tạo lập nhà cửa ruộng đất rất hưng vượng.'],
  conditionVi:`Thiên Đồng ở cung Điền Trạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Mão, Thìn, Tỵ, Dậu, Tuất hoặc Hợi). Khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE} ${PENDING}`,
  exclusionVi:`Cuối mục Thiên Đồng, sách ghi “gia Dương Đà Hỏa Linh Không Kỵ toàn vô”: trong cung Điền Trạch gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Hóa Kỵ thì không còn gì; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. Chữ “không” đứng trong danh sách Dương Đà Hỏa Linh được hiểu là Địa Không (theo khuyến nghị, chưa được chủ dự án chấp thuận); có cách hiểu khác cho là Tuần, Triệt (không vong), cách hiểu ấy chưa tính được nên không được dùng. ${KY} ${SUPPORT_ARM('Địa Kiếp')} ${OPP}`,
  cautionVi:CAUTION_F,
  detailVi:'Câu “Thiên Đồng tiên thiểu hậu đa, tự trí thậm vượng” là câu mở đầu mục Thiên Đồng trong cung Điền Trạch. Chữ “vượng” ở đây thuộc lời luận, không phải điều kiện về độ sáng của sao. Câu gốc không nêu điều kiện về tuổi hay giới tính.',
  relationNoticeVi:'Khi Thiên Đồng đồng cung chính tinh khác, mục Thiên Đồng có các câu riêng (với Cự Môn: “điền thiểu”; với Thái Âm: “nhập miếu đại phú”; với Thiên Lương: “tiên thoái hậu tiến”). Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr('Thiên Đồng'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'dien-trach-d2-cohort',
  about:'Private draft editorial preparation for two READY_PENDING_DECISION Điền Trạch units (Phá Quân J2:779, Thiên Đồng J2:771); no editorial approval, decision activation or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'dien-trach-d2-vi/1',editorial:c.editorial,servedUnder:servedUnder(c.unitId),scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'dien_trach',cohostStarIds:c.cohosts,cohostMode:c.cohosts.length?'ALL_OF':'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('DIEN_TRACH_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
