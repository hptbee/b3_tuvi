// Builds candidates.authored.json (Vietnamese editorial drafts for the Huynh Đệ d2 Thiên Tướng unit (J2:564), decision-gated under MDC-P2SETS/1) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/huynh-de-d2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-huynh-de-units-d2/huynh-de-units-d2.json';
export const LINES=[564,568,569,570,571,572];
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
 file('DECISION-RECORD:P2-SETS','docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json','AI-delegated adoption record for MDC-P2SETS/1')];
export const DECISIONS=['MDC-P2SETS/1#P2-KIAN','MDC-P2SETS/1#P2-SHA','MDC-P2SETS/1#P2-SISHA'];
export const SOLO_IDS=['P2:thien_tuong:huynh_de:1'];
const servedUnder={decisions:DECISIONS,adoptionRecordSha256s:[sha(raw('docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'))]};
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ), dựa trên bản chép iztro.';
const SUPPORT='Văn Xương, Văn Khúc, Tả Phù hoặc Hữu Bật';
const SCOPE='Lời luận nói về anh chị em theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận của sách cổ, không phải lời đoán chắc chắn về gia đình thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const DECISION='Cách đọc chữ “sát” ở đây theo khuyến nghị quyết định MDC-P2SETS/1 (P2-SHA, P2-SISHA, P2-KIAN) do AI đề xuất, hiện chưa được kích hoạt; khi chưa kích hoạt, lời luận vẫn bị giữ lại.';
export const CANDIDATES=[
 {unitId:'P2:thien_tuong:huynh_de:1',host:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Huynh Đệ: anh chị em hòa bình, có hai ba người. Sách nói ngay sau đó: “kiến sát toàn vô”, tức gặp sát tinh thì không có anh chị em nào. Đây là lời luận bất lợi của chính câu này và được trình bày đầy đủ.'],
  conditionVi:`Thiên Tướng là chính tinh duy nhất ở cung Huynh Đệ (cung này ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Tướng đồng cung Tử Vi, Vũ Khúc hay Liêm Trinh, sách có câu riêng cho từng cặp sao ấy, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (tứ sát) ở ngay cung Huynh Đệ, câu “kiến sát toàn vô” (không có anh chị em) được áp dụng thay cho lời luận hai ba người. Khi một sao tứ sát chỉ ở cung xung chiếu (đối cung), sách không nói rõ chữ “kiến” có gồm đối cung hay không, nên lời luận không được hiển thị và sao ấy được nêu ra, không bị bỏ qua. Khi Thất Sát, Địa Không, Địa Kiếp hoặc Kiếp Sát ở cung Huynh Đệ, chưa xác định được chữ “sát” có gồm các sao này hay không, nên lời luận không được hiển thị. Cuối mục, sách còn ghi “kiến Dương Đà Hỏa Linh Không Kiếp cô đơn”: khi Địa Không hoặc Địa Kiếp ở cung Huynh Đệ, anh chị em cô đơn, và lời luận hai ba người không áp dụng. Khi ${SUPPORT} hoặc Lộc Tồn ở cung Huynh Đệ, các mục của những sao này có lời luận riêng về anh chị em (có câu tùy độ sáng, có câu nói “kiến sát” mà không rõ sao nào), nên lời luận không được hiển thị. ${DECISION}`,
  cautionVi:CAUTION,
  detailVi:`Câu gốc “Thiên Tướng hòa bình hữu nhị tam nhân, kiến sát toàn vô”: “hòa bình” ở đây được hiểu là anh chị em êm thuận, không phải mức sáng “bình” của sao; “kiến sát” là gặp sát tinh; “toàn vô” là không có ai. Theo khuyến nghị P2-SHA, chữ “sát” đứng một mình sau “kiến” là tứ sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) ở ngay cung này; câu “kiến sát toàn vô” chỉ gắn với vế Thiên Tướng, không mở rộng sang các vế Tử Vi, Vũ Khúc, Liêm Trinh đồng cung, vì ranh giới câu không chắc chắn. Có cách đọc khác cho chữ “sát” (chỉ Thất Sát, hoặc gồm cả Không Kiếp) chưa được chọn. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Tướng đứng một mình ở cung Huynh Đệ. Các câu về sao khác trong cung Huynh Đệ được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Tướng trong phần cung Huynh Đệ.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'huynh-de-d2-cohort',
  about:'Private draft editorial preparation for one READY_PENDING_DECISION Huynh Đệ unit (J2:564 Thiên Tướng, solo; blockers P2-KIAN, P2-SHA, P2-SISHA, not active); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'huynh-de-d2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',servedUnder,
   anchors:{hostStarId:c.host,functionPalaceId:'huynh_de',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('HUYNH_DE_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
