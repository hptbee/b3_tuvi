// Builds candidates.authored.json (Vietnamese editorial drafts for the four Phúc Đức batch-1 pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/phuc-duc-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-phuc-duc-units/phuc-duc-units.json';
export const LINES=[791,796,799,806,807,808,809,811,812,813,814];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phúc Đức), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
// CO-1 supporting-star arms (J2:806-814), stated exactly as encoded.
const SUB='Các câu bất lợi của các sao phụ trong cùng phần Phúc Đức (Hỏa Tinh, Linh Tinh, Kình Dương, Đà La; Tả Phù, Hữu Bật, Lộc Tồn hoặc Văn Xương khi gặp các sát tinh ấy) đều nằm trong trường hợp này.';
const ARMS_OPEN='Mục Thiên Đồng và cả phần Phúc Đức không có câu đuôi về sát tinh cho cặp sao này, nên lời luận chỉ bị loại theo các câu của các sao phụ trong cùng phần Phúc Đức: (1) Hỏa Tinh hoặc Linh Tinh ở cung Phúc Đức: hai mục này đều có lời bất lợi (vất vả, kém yên), nên lời luận không áp dụng; (2) Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Phúc Đức cùng với một trong các sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp: các mục này ghi là vất vả, lo nghĩ, không yên, nên lời luận không áp dụng; (3) Kình Dương hoặc Đà La ở cung Phúc Đức, hoặc Văn Xương ở cung Phúc Đức cùng một trong sáu sát tinh ấy: các mục này có câu bất lợi khi sao ở thế hãm, mà độ sáng của sao chưa có bảng được chấp nhận để xác định, nên lời luận không được hiển thị. Khi sát tinh chỉ nằm ở cung đối diện trong trường hợp (2), việc có tính đến hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SCOPE='Lời luận nói về phúc phần và sự an vui trong đời; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về đời sống thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phúc Đức.`;
const rel=(own,peer)=>`Lời luận này thuộc mục ${own}. Mục ${peer} trong phần Phúc Đức cũng có câu riêng về cặp sao này; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.`;
const NO_LUONG='Phần Phúc Đức không có mục riêng cho Thiên Lương, nên không có câu đối ứng từ phía Thiên Lương.';
const TC_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp bôn tẩu bất đắc ninh tĩnh”',TA_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp, hữu ưu hữu hỉ, bất đắc an tĩnh”';
export const CANDIDATES=[
 {unitId:'P2:thien_co:phuc_duc:1',host:'thien_co',cohost:'thien_luong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Phúc Đức: đồng cung Thiên Lương thì “hưởng phúc”, tức được hưởng phúc.'],
  conditionVi:`Thiên Cơ và Thiên Lương phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Cơ, sách ghi ${TC_TAIL}: trong cung Phúc Đức gặp ${SIX} thì bôn ba, không được yên ổn; khi đó lời luận này không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Lương đồng hưởng phúc” nói Thiên Cơ gặp Thiên Lương ở cung Phúc Đức thì được hưởng phúc. Câu mở đầu mục Thiên Cơ, “tiên lao hậu dật” (trước vất vả, sau nhàn nhã), là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:NO_LUONG,attributionVi:attr('Thiên Cơ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:phuc_duc:1',host:'thien_dong',cohost:'thien_luong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phúc Đức: đồng cung Thiên Lương thì “thanh nhàn khoái lạc”, tức thanh nhàn, vui vẻ.'],
  conditionVi:`Thiên Đồng và Thiên Lương phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Dần hoặc Thân). ${SCOPE}`,
  exclusionVi:ARMS_OPEN,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Lương đồng thanh nhàn khoái lạc” nói Thiên Đồng gặp Thiên Lương ở cung Phúc Đức thì được thanh nhàn, vui vẻ. Câu mở đầu mục Thiên Đồng, “khoái lạc hữu phúc hữu thọ”, là một lời luận riêng và không được gộp vào lời luận này. Địa Không hoặc Địa Kiếp đứng riêng ở cung Phúc Đức không được câu nào của phần này nêu cho cặp sao này, nên không được dùng làm điều kiện loại trừ. ${NO_COND}`,
  relationNoticeVi:NO_LUONG,attributionVi:attr('Thiên Đồng'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:phuc_duc:2',host:'thien_dong',cohost:'thai_am',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phúc Đức: đồng cung Thái Âm thì “hưởng phúc”, tức được hưởng phúc.'],
  conditionVi:`Thiên Đồng và Thái Âm phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Tý hoặc Ngọ). ${SCOPE}`,
  exclusionVi:`Mục Thiên Đồng không có câu đuôi về sát tinh, nhưng cuối mục Thái Âm, sao đồng cung, sách ghi ${TA_TAIL}: trong cung Phúc Đức gặp ${SIX} thì có lo có mừng, không được yên; khi đó lời luận này không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thái Âm đồng hưởng phúc” nói Thiên Đồng gặp Thái Âm ở cung Phúc Đức thì được hưởng phúc. Câu mở đầu mục Thiên Đồng, “khoái lạc hữu phúc hữu thọ”, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Thiên Đồng','Thái Âm'),attributionVi:attr('Thiên Đồng'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thai_am:phuc_duc:1',host:'thai_am',cohost:'thien_dong',editorial:{
  paragraphs:['Toàn Thư luận Thái Âm ở cung Phúc Đức: đồng cung Thiên Đồng thì “an tĩnh vô ưu”, tức yên ổn, không lo âu.'],
  conditionVi:`Thái Âm và Thiên Đồng phải cùng ở cung Phúc Đức (hai sao này chỉ đồng cung ở Tý hoặc Ngọ). ${SCOPE}`,
  exclusionVi:`Cuối mục Thái Âm, sách ghi ${TA_TAIL}: trong cung Phúc Đức gặp ${SIX} thì có lo có mừng, không được yên; khi đó lời luận này không áp dụng. ${SUB} ${OPP}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Đồng đồng an tĩnh vô ưu” nói Thái Âm gặp Thiên Đồng ở cung Phúc Đức thì yên ổn, không lo âu. Câu mở đầu mục Thái Âm, “nhập miếu hưởng phúc khoái lạc”, gắn với độ sáng của Thái Âm, là một lời luận riêng và không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:rel('Thái Âm','Thiên Đồng'),attributionVi:attr('Thái Âm'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phuc-duc-batch1-cohort',
  about:'Private draft editorial preparation for four READY Phúc Đức pair units (J2:791, 796, 799); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phuc-duc-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phuc_duc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHUC_DUC_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
