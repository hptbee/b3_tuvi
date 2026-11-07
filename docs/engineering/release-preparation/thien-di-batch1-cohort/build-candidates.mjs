// Builds candidates.authored.json (Vietnamese editorial drafts for the four Thiên Di batch-1 units (two Tử Vi pairs, two solo openings)) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/thien-di-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-thien-di-units/thien-di-units.json';
export const LINES=[688,690,692,694,698,702,706];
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
// CO-1 supporting-star arm (J2:706), stated exactly as encoded; the opposite-only malefic case (B3-ADJ-v1-016) is disclosed with it.
const SUPPORT='Lời luận cũng không được hiển thị khi Lộc Tồn ở cung Thiên Di: mục Lộc Tồn trong cùng phần Thiên Di ghi “hội Dương Đà Hỏa Linh Không Kiếp dữ nhân đa bất túc ý” (gặp các sát tinh thì cùng người khác nhiều điều không vừa ý), mà phạm vi của chữ “hội” (các sát tinh ở những cung tam phương tứ chính) chưa được xác định ở đây. Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const TV_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp tại ngoại bất an tĩnh”';
const SCOPE='Lời luận nói về việc ra ngoài, đi xa; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const CAUTION='Đây là lời luận cát lợi của sách cổ về việc ra ngoài, đi xa; không phải lời khuyên nên hay không nên đi, cũng không phải lời bảo đảm hay lời đoán chắc chắn về các chuyến đi thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr='Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, phần Thiên Di (Thiên Di cung)';
const TV_DETAIL='Trong mục Tử Vi, câu mở đầu là “Tử Vi đồng Tả Hữu xuất ngoại quý nhân phù trì phát phúc”; câu về cặp sao ở đây được đọc như một vế riêng, song song với vế “Phá Quân đồng”, không đòi hỏi thêm Tả Phù hay Hữu Bật.';
const solo=star=>`Lời luận này chỉ dành cho ${star} đứng một mình ở Thiên Di. Khi ${star} đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:thien_di:1',host:'tu_vi',cohost:'thien_phu',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Thiên Di: đồng cung Thiên Phủ thì “xuất nhập thông đạt”, tức việc ra vào, đi lại được thông suốt, hanh thông.'],
  conditionVi:`Tử Vi và Thiên Phủ phải cùng ở cung Thiên Di (hai sao này chỉ đồng cung ở Dần hoặc Thân). ${SCOPE}`,
  exclusionVi:`Cuối mục Tử Vi, sách ghi ${TV_TAIL}: trong cung Thiên Di gặp ${SIX} thì ra ngoài không yên ổn; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Phủ đồng, xuất nhập thông đạt” nói Tử Vi gặp Thiên Phủ ở cung Thiên Di thì đường ra vào thông suốt. ${TV_DETAIL} ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Tử Vi. Mục Thiên Phủ trong cung Thiên Di cũng có câu riêng về cặp sao này (“đồng Tử Vi phát phúc”); mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:attr+', mục Tử Vi.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:tu_vi:thien_di:2',host:'tu_vi',cohost:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Thiên Di: đồng cung Thiên Tướng thì “tại ngoại phát tài”, tức ra ngoài, ở nơi xa thì làm ra tiền của.'],
  conditionVi:`Tử Vi và Thiên Tướng phải cùng ở cung Thiên Di (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Cuối mục Tử Vi, sách ghi ${TV_TAIL}: trong cung Thiên Di gặp ${SIX} thì ra ngoài không yên ổn; khi đó lời luận này không áp dụng. Mục Thiên Tướng, sao đồng cung, có câu bất lợi gắn với Kình Dương, Đà La, Hỏa Tinh, Linh Tinh (ở vế Liêm Trinh đồng); các sao này đã nằm trong điều kiện loại trừ trên. ${SUPPORT}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ về việc làm ra tiền của khi ở bên ngoài; không phải lời khuyên nên đi xa, cũng không phải lời bảo đảm hay lời đoán chắc chắn về của cải thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Tướng đồng, tại ngoại phát tài” nói Tử Vi gặp Thiên Tướng ở cung Thiên Di thì phát tài ở bên ngoài; câu không nói giàu đến mức nào. ${TV_DETAIL} ${NO_COND}`,
  relationNoticeVi:'Lời luận này thuộc mục Tử Vi. Mục Thiên Tướng trong cung Thiên Di cũng có câu riêng về cặp sao này (“Tử Vi đồng cát lợi”); mỗi câu được trình bày theo sao được chọn và không được gộp hay cộng trừ với nhau.',
  attributionVi:attr+', mục Tử Vi.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thai_duong:thien_di:1',host:'thai_duong',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Thiên Di: “nghi xuất ngoại phát phúc, bất nại tĩnh thủ”, tức nên ra ngoài thì phát phúc, và không chịu được cảnh ngồi yên một chỗ.'],
  conditionVi:`Thái Dương ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Thìn, Tỵ, Ngọ, Tuất hoặc Hợi). Khi Thái Dương đồng cung Thái Âm hoặc Cự Môn, mục Thái Dương có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Thái Dương đồng cung Thiên Lương, mục Thái Dương không có câu riêng, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị. ${SCOPE}`,
  exclusionVi:`Cuối mục Thái Dương, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp tại ngoại tâm thân bất thanh nhàn”: trong cung Thiên Di gặp ${SIX} thì ra ngoài thân tâm không được thanh nhàn; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thái Dương nghi xuất ngoại phát phúc, bất nại tĩnh thủ” là câu mở đầu mục Thái Dương trong cung Thiên Di, gồm hai vế: “nghi xuất ngoại phát phúc” là nên ra ngoài thì được phúc; “bất nại tĩnh thủ” là không chịu được việc ở yên một chỗ. ${NO_COND}`,
  relationNoticeVi:solo('Thái Dương'),attributionVi:attr+', mục Thái Dương.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_dong:thien_di:1',host:'thien_dong',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Thiên Di: “xuất ngoại ngộ quý nhân phù trì”, tức ra ngoài gặp quý nhân nâng đỡ, giúp đỡ.'],
  conditionVi:`Thiên Đồng ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Mão, Thìn, Tỵ, Dậu, Tuất hoặc Hợi). Khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Đồng, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp tại ngoại thiểu toại chí”: trong cung Thiên Di gặp ${SIX} thì ra ngoài ít được toại chí; khi đó lời luận này không áp dụng. ${SUPPORT}`,
  cautionVi:CAUTION,
  detailVi:`Câu “Thiên Đồng xuất ngoại ngộ quý nhân phù trì” là câu mở đầu mục Thiên Đồng trong cung Thiên Di: “xuất ngoại” là ra ngoài, “ngộ quý nhân” là gặp người quý, “phù trì” là nâng đỡ. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Đồng'),attributionVi:attr+', mục Thiên Đồng.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'thien-di-batch1-cohort',
  about:'Private draft editorial preparation for four READY Thiên Di units (J2:688 Tử Vi pairs, J2:690 and 692 solo openings); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'thien-di-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'thien_di',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'thien_di',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('THIEN_DI_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
