// Builds candidates.authored.json (Vietnamese editorial drafts for the decision-gated Tài Bạch d2 units: the Thiên Tướng solo opening
// J2:648 天相富足 and the Thiên Tướng + Tử Vi pair 紫微同財氣橫進) with every source pin computed from the committed bytes. Drafting only:
// no review, approval, decision activation or release decision is written here. Both units are READY_PENDING_DECISION
// (MDC-D3/1#L-10, MDC-P2SETS/1#P2-HAO); the copy carries the disclosures those decisions require.
//   node docs/engineering/release-preparation/tai-bach-d2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tai-bach-units-d2/tai-bach-units-d2.json';
export const LINES=[634,648,653,654,655,656];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('DECISION-RECORD:M3-D3','docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json','decision record for MDC-D3/1 (L-10)'),
 file('DECISION-RECORD:P2-SETS','docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json','decision record for MDC-P2SETS/1 (P2-HAO)'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract')];
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tài Bạch), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về tiền của, tài lộc (tài bạch); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính hay độ sáng của sao.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp';
const TAIL=`Cuối mục Thiên Tướng, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp Hao Kỵ, thành bại vô tích tụ”: trong cung Tài Bạch gặp ${SIX}, Hao hoặc Kỵ thì có thành có bại, không tích tụ được; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng.`;
const HAO='Chữ “Hao” trong câu này được hiểu là Đại Hao hoặc Tiểu Hao (gặp một trong hai sao là đủ); khi lời luận bị loại vì Hao, kết quả nêu rõ sao nào đã gặp. Có cách hiểu khác chỉ tính Đại Hao; theo cách hiểu ấy, Tiểu Hao một mình không loại lời luận. Phá Quân không được tính là Hao.';
const KY='Chữ “Kỵ” được hiểu là Hóa Kỵ (theo năm sinh) nằm ở cung Tài Bạch. Bảng an Tứ Hóa không có trong quyển 2 của sách; chỉ dùng những trường hợp mà các bảng của các trường phái đã đăng ký đều thống nhất. Với can Canh, các trường phái an Hóa Kỵ khác nhau, nên chưa xác định được và sự khác biệt giữa các trường phái được nêu rõ; lời luận bất lợi không bị ẩn đi vì lý do ấy. Cũng có cách hiểu thiểu số cho rằng “Kỵ” ở đây chỉ Đà La; cách hiểu ấy được ghi nhận.';
const ARMS='Lời luận cũng không được hiển thị khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch: các mục của những sao này trong cùng phần Tài Bạch có câu gắn với độ sáng của sao (chưa có bảng được chấp nhận) hoặc với “Hao Kỵ”, “gia Kỵ” mà gói nghiên cứu này chưa xét lại, nên chưa xác định được.';
const OPP='Khi các sao bất lợi ấy chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị và điều này được ghi rõ.';
const PENDING='Lời luận này chỉ được hiển thị sau khi các quyết định về cách hiểu chữ “Hao” (MDC-P2SETS/1, P2-HAO) và về Tứ Hóa (MDC-D3/1, L-10) có hiệu lực; trước đó lời luận được giữ lại.';
const CAUTION='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về tiền bạc, tài sản thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr='Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Tướng trong phần cung Tài Bạch.';
export const CANDIDATES=[
 {unitId:'P2:thien_tuong:tai_bach:2',host:'thien_tuong',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Tài Bạch: “phú túc”, tức tiền của đầy đủ, sung túc.'],
  conditionVi:`Thiên Tướng ở cung Tài Bạch và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Tướng đồng cung Tử Vi, Vũ Khúc hoặc Liêm Trinh, mục Thiên Tướng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`${TAIL} ${HAO} ${KY} ${ARMS} ${OPP}`,
  cautionVi:`${CAUTION} ${PENDING}`,
  detailVi:`Câu “Thiên Tướng phú túc” là câu mở đầu mục Thiên Tướng trong cung Tài Bạch. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Tướng đứng một mình ở cung Tài Bạch. Khi Thiên Tướng đồng cung chính tinh khác, mục Thiên Tướng có các câu riêng (với Tử Vi: “tài khí hoành tiến”; với Vũ Khúc: “gia tứ sát bách công sinh tài”; với Liêm Trinh: “thương cổ sinh tài”). Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr,sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:tai_bach:3',host:'thien_tuong',cohosts:['tu_vi'],editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Tài Bạch: đồng cung Tử Vi thì “tài khí hoành tiến”, tức tiền của đến nhiều và bất ngờ.'],
  conditionVi:`Thiên Tướng và Tử Vi phải cùng ở cung Tài Bạch (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`${TAIL} Câu cuối mục này được hiểu là áp dụng cho cả câu về cặp sao; có cách hiểu khác cho rằng nó không áp dụng cho câu này, cách hiểu ấy được ghi nhận. ${HAO} ${KY} ${ARMS} ${OPP}`,
  cautionVi:`${CAUTION} ${PENDING}`,
  detailVi:`Câu “Tử Vi đồng tài khí hoành tiến” thuộc mục Thiên Tướng; “hoành tiến” là tiền của đến bất ngờ, ngoài dự tính, và được giữ nguyên nghĩa ấy. ${NO_COND}`,
  relationNoticeVi:'Mục Tử Vi trong phần Tài Bạch luận cùng cặp sao này theo cách khác: “Thiên Tướng đồng tài bạch súc tích”, tức tiền của tích tụ được. Hai câu thuộc hai mục khác nhau, cùng là lời luận cát lợi nhưng nói khác nhau; chúng được nêu song song, không gộp hay cộng trừ với nhau.',
  attributionVi:attr,sourceDisclosureVi:DISCLOSURE}},
];
// Exactly the units' sorted pending keys; one adoption record per contract, CONTRACTS order (MDC-D3/1, then MDC-P2SETS/1).
const SERVED_UNDER=['MDC-D3/1#L-10','MDC-P2SETS/1#P2-HAO'];
export const SOLO_IDS=['P2:thien_tuong:tai_bach:2'];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'tai-bach-d2-cohort',
  about:'Private draft editorial preparation for two READY_PENDING_DECISION Tài Bạch units (Thiên Tướng solo opening and Thiên Tướng + Tử Vi pair, J2:648); pending MDC-D3/1#L-10 and MDC-P2SETS/1#P2-HAO; no editorial approval, decision activation or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tai-bach-d2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   servedUnder:{decisions:SERVED_UNDER,adoptionRecordSha256s:[sources.find(x=>x.id==='DECISION-RECORD:M3-D3').sha256,sources.find(x=>x.id==='DECISION-RECORD:P2-SETS').sha256]},
   anchors:{hostStarId:c.host,functionPalaceId:'tai_bach',cohostStarIds:c.cohosts,cohostMode:c.cohosts.length?'ALL_OF':'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAI_BACH_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
