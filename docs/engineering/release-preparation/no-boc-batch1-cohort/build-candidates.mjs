// Builds candidates.authored.json (Vietnamese editorial drafts for the four Nô Bộc batch-1 units (three pairs, one solo opening)) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/no-boc-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-no-boc-units/no-boc-units.json';
export const LINES=[713,719,723,728,729,730,731];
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
const CAUTION='Đây là lời luận cát lợi của sách cổ về người giúp việc và kẻ dưới; không phải lời bảo đảm hay lời đoán chắc chắn về những người thực tế quanh mình. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr='Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, phần Nô Bộc (Nô bộc cung)';
const TV_EX=`Mục Tử Vi ghi “gia Kình Dương Hỏa Linh Đà La khiếm lực” và “gia Không Kiếp chiêu oán đào tẩu”: trong cung Nô Bộc gặp ${SIX} thì kẻ dưới kém sức, sinh oán, bỏ đi`;
const TP_EX=`Cuối mục Thiên Phủ, sách ghi “gia Đà Dương Hỏa Linh Không Kiếp đa bội chủ, đào tẩu”: trong cung Nô Bộc gặp ${SIX} thì kẻ dưới nhiều người phản chủ, bỏ trốn`;
const TT_EX=`Cuối mục Thiên Tướng, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp khiếm lực đào tẩu”: trong cung Nô Bộc gặp ${SIX} thì kẻ dưới kém sức, bỏ trốn`;
const OFF='; khi đó lời luận này không áp dụng.';
const COHOST_TAIL='cũng có vế bất lợi với các sát tinh này; chúng đã nằm trong điều kiện loại trừ trên.';
export const CANDIDATES=[
 {unitId:'P2:tu_vi:no_boc:1',host:'tu_vi',cohost:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Nô Bộc: đồng cung Thiên Tướng thì “đắc lực”, tức người giúp việc, kẻ dưới được việc, giúp sức thực sự.'],
  conditionVi:`Tử Vi và Thiên Tướng phải cùng ở cung Nô Bộc (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`${TV_EX}${OFF} Mục Thiên Tướng, sao đồng cung, ${COHOST_TAIL} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Tướng đồng đắc lực” là một vế của mục Tử Vi trong cung Nô Bộc, nói Tử Vi gặp Thiên Tướng thì kẻ dưới đắc lực; câu không nói nhiều hay ít người. Chữ “vượng chủ” ở câu mở đầu mục Tử Vi nghĩa là làm cho chủ hưng vượng, không phải chỉ độ sáng của sao. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Tử Vi. Mục Thiên Tướng trong cung Nô Bộc cũng có câu riêng về cặp sao này (“Tử Vi đồng đa nô đa tỳ”); mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:attr+', mục Tử Vi.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:no_boc:1',host:'thien_phu',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Nô Bộc: “đắc lực, nhất hô bách nặc”, tức kẻ dưới được việc, một tiếng gọi có trăm người dạ vâng.'],
  conditionVi:`Thiên Phủ ở cung Nô Bộc và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Phủ đồng cung Tử Vi hoặc Vũ Khúc, mục Thiên Phủ có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thiên Phủ đồng cung Liêm Trinh, mục Thiên Phủ không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`${TP_EX}${OFF} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Phủ đắc lực nhất hô bách nặc” là câu mở đầu mục Thiên Phủ trong cung Nô Bộc: “đắc lực” là được việc, giúp sức; “nhất hô bách nặc” là gọi một tiếng trăm người đáp, ý nói kẻ dưới đông và nghe lời. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Phủ đứng một mình ở Nô Bộc. Khi Thiên Phủ đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr+', mục Thiên Phủ.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:no_boc:2',host:'thien_phu',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Nô Bộc: đồng cung Tử Vi thì “trợ chủ thiên gia”, tức kẻ dưới giúp đỡ người chủ và việc nhà.'],
  conditionVi:`Thiên Phủ và Tử Vi phải cùng ở cung Nô Bộc (hai sao này chỉ đồng cung ở Dần hoặc Thân). ${SCOPE}`,
  exclusionVi:`${TP_EX}${OFF} Mục Tử Vi, sao đồng cung, ${COHOST_TAIL} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi đồng trợ chủ thiên gia” là một vế của mục Thiên Phủ trong cung Nô Bộc: “trợ chủ” là giúp chủ; hai chữ “thiên gia” được giữ nguyên như bản chép và ở đây được hiểu là nhà của người chủ. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Phủ. Mục Tử Vi trong cung Nô Bộc không có câu riêng về cặp sao này; mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr+', mục Thiên Phủ.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:no_boc:1',host:'thien_tuong',cohost:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Nô Bộc: đồng cung Tử Vi thì “đa nô đa tỳ”, tức có nhiều người giúp việc, cả nam lẫn nữ.'],
  conditionVi:`Thiên Tướng và Tử Vi phải cùng ở cung Nô Bộc (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`${TT_EX}${OFF} Vế này đứng sau câu về Liêm Trinh và được hiểu là áp dụng cho cả mục. Mục Tử Vi, sao đồng cung, ${COHOST_TAIL} ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi đồng đa nô đa tỳ” là một vế của mục Thiên Tướng trong cung Nô Bộc: “nô” là đầy tớ nam, “tỳ” là đầy tớ nữ, ý nói kẻ dưới đông; câu không nói họ có đắc lực hay không. ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Tướng. Mục Tử Vi trong cung Nô Bộc cũng có câu riêng về cặp sao này (“Thiên Tướng đồng đắc lực”); mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:attr+', mục Thiên Tướng.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'no-boc-batch1-cohort',
  about:'Private draft editorial preparation for four READY Nô Bộc units (J2:713, 719, 723 pairs; J2:719 solo opening); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'no-boc-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'no_boc',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'no_boc',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('NO_BOC_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
