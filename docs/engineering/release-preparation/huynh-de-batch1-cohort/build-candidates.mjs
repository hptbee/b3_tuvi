// Builds candidates.authored.json (Vietnamese editorial drafts for the two Huynh Đệ batch-1 solo openings) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/huynh-de-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json';
export const LINES=[554,560,568,569,570,571,572];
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
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sát tinh này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SUPPORT='Ngoài ra, khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Huynh Đệ, các mục của chính những sao này trong phần Huynh Đệ có lời luận riêng về anh chị em (số người, hòa hay khắc), chưa có quy ước được chấp nhận để phân định với lời luận này, nên lời luận không được hiển thị.';
const SCOPE='Lời luận nói về anh chị em theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận của sách cổ, không phải lời đoán chắc chắn về gia đình thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Huynh Đệ.`;
const solo=(star,others)=>`Lời luận này chỉ dành cho ${star} đứng một mình ở cung Huynh Đệ. ${others} Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:huynh_de:1',host:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Huynh Đệ: “hữu ỷ kháo niên trưởng chi huynh”, tức có anh lớn tuổi để nương tựa.'],
  conditionVi:`Tử Vi ở cung Huynh Đệ và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý hoặc Ngọ). Khi Tử Vi đồng cung Thiên Phủ, Thiên Tướng hoặc Phá Quân, mục Tử Vi có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Tử Vi đồng cung Tham Lang hoặc Thất Sát, mục Tử Vi không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Tử Vi, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp khắc hại, hữu tắc khiếm hòa”: trong cung Huynh Đệ gặp ${SIX} thì anh chị em có khắc hại, nếu có thì cũng thiếu hòa thuận; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. ${OPP} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi hữu ỷ kháo niên trưởng chi huynh” là câu mở đầu mục Tử Vi trong cung Huynh Đệ: “ỷ kháo” là nương tựa, “niên trưởng chi huynh” là người anh lớn tuổi. Câu không nói số anh chị em. ${NO_COND}`,
  relationNoticeVi:solo('Tử Vi','Khi Tử Vi đồng cung chính tinh khác, mục Tử Vi có các câu riêng cho từng cặp (với Thiên Phủ, Thiên Tướng, Phá Quân).'),
  attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:huynh_de:1',host:'thien_phu',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Huynh Đệ: “hữu ngũ nhân”, tức có năm anh chị em.'],
  conditionVi:`Thiên Phủ ở cung Huynh Đệ và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Phủ đồng cung Tử Vi hoặc Liêm Trinh, mục Thiên Phủ có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thiên Phủ đồng cung Vũ Khúc, mục Thiên Phủ không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Phủ, sách ghi “kiến Dương Đà Hỏa Linh Không Kiếp chỉ nhị nhân”: trong cung Huynh Đệ gặp ${SIX} thì chỉ có hai người; khi đó lời luận bất lợi này chi phối và lời luận trên không áp dụng. ${OPP} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Phủ hữu ngũ nhân” là câu mở đầu mục Thiên Phủ trong cung Huynh Đệ và chỉ nêu con số năm người theo sách cổ; sách không nói rõ con số ấy được tính như thế nào. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Phủ','Khi Thiên Phủ đồng cung chính tinh khác, mục Thiên Phủ có các câu riêng cho từng cặp (với Tử Vi, Liêm Trinh).'),
  attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'huynh-de-batch1-cohort',
  about:'Private draft editorial preparation for two READY Huynh Đệ solo openings (J2:554, 560); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'huynh-de-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'huynh_de',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('HUYNH_DE_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
