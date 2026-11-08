// Builds candidates.authored.json (Vietnamese editorial drafts for the four Thiên Di batch-2 units (solo openings of Thiên Cơ, Cự Môn, Thiên Tướng, Thiên Lương)) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/thien-di-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-thien-di-units-2/thien-di-units-2.json';
export const LINES=[689,697,698,699,702,705,706,707,708];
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
const LT='Lời luận cũng không được hiển thị khi Lộc Tồn ở cung Thiên Di: mục Lộc Tồn trong cùng phần Thiên Di ghi “hội Dương Đà Hỏa Linh Không Kiếp dữ nhân đa bất túc ý” (gặp các sát tinh thì cùng người khác nhiều điều không vừa ý), mà phạm vi của chữ “hội” (các sát tinh ở những cung tam phương tứ chính) chưa được xác định ở đây.';
const KK='Câu cuối mục này không nhắc Địa Không, Địa Kiếp, nên riêng hai sao này không loại trừ lời luận. Tuy vậy, khi cung Thiên Di có Địa Không hoặc Địa Kiếp cùng Văn Xương hoặc Hữu Bật, mục Văn Xương và mục Hữu Bật trong cùng phần ghi vế bất lợi “gia Dương Đà Hỏa Linh Không Kiếp” (ra ngoài kém yên ổn, cùng người tranh cạnh), chưa được đối chiếu với lời luận này, nên lời luận không được hiển thị.';
const OPP='Khi bốn sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const FOUR='Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPEN_SAT=`Khi cung Thiên Di có ${SIX}, lời luận không được hiển thị: trong cùng phần Thiên Di, mục Kình Dương và mục Đà La luận khác nhau theo sao ở cung miếu hay hãm (quy ước về độ sáng của sao chưa được chấp thuận), còn các mục sát tinh và phụ tinh khác có vế riêng chưa được đối chiếu với lời luận này.`;
const SCOPE='Lời luận nói về việc ra ngoài, đi xa; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const FAV_CAUTION='Đây là lời luận cát lợi của sách cổ về việc ra ngoài, đi xa; không phải lời khuyên nên hay không nên đi, cũng không phải lời bảo đảm hay lời đoán chắc chắn về các chuyến đi thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr='Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, phần Thiên Di (Thiên Di cung)';
const governs=(star,list)=>`Khi ${star} đồng cung ${list}, mục ${star} có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng.`;
const open=(star,list)=>`Khi ${star} đồng cung ${list}, mục ${star} không có câu riêng cho cặp sao ấy, chưa xác định được câu mở đầu có áp dụng hay không, nên lời luận không được hiển thị.`;
const solo=star=>`Lời luận này chỉ dành cho ${star} đứng một mình ở Thiên Di. Khi ${star} đồng cung chính tinh khác, các câu riêng của từng cặp được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.`;
export const CANDIDATES=[
 {unitId:'P2:thien_co:thien_di:1',host:'thien_co',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Thiên Di: “xuất ngoại ngộ quý, cư gia hữu thị phi”, tức ra ngoài thì gặp người quý, còn ở nhà thì có chuyện thị phi, điều tiếng.'],
  conditionVi:`Thiên Cơ ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Sửu, Tỵ, Ngọ, Mùi hoặc Hợi). ${governs('Thiên Cơ','Cự Môn, Thiên Lương hoặc Thái Âm')} ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Cơ, sách ghi “gia Dương Đà Hỏa Linh tại ngoại đa thị phi, thân bất an tĩnh”: trong cung Thiên Di gặp ${FOUR} thì ra ngoài nhiều thị phi, thân không yên; khi đó lời luận này không áp dụng. ${KK} ${LT} ${OPP}`,
  cautionVi:'Đây là lời luận của sách cổ, gồm cả mặt thuận khi ra ngoài lẫn mặt bất lợi khi ở nhà; hai vế được trình bày ngang nhau. Đây không phải lời khuyên nên hay không nên đi, cũng không phải lời đoán chắc chắn về các chuyến đi hay chuyện gia đình thực tế, và không xóa bỏ các lời luận khác trong lá số.',
  detailVi:`Câu “Thiên Cơ xuất ngoại ngộ quý, cư gia hữu thị phi” là câu mở đầu mục Thiên Cơ trong cung Thiên Di, gồm hai vế: “xuất ngoại ngộ quý” là ra ngoài gặp người quý; “cư gia hữu thị phi” là ở nhà có thị phi. Cả hai vế được giữ nguyên, không vế nào bị lược bỏ. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Cơ'),attributionVi:attr+', mục Thiên Cơ.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:thien_di:1',host:'cu_mon',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Thiên Di: “xuất ngoại lao tâm bất an, dữ nhân bất túc, đa thị phi”, tức ra ngoài thì nhọc lòng, không yên, cùng người khác có điều không vừa ý và nhiều thị phi.'],
  conditionVi:`Cự Môn ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Thìn, Tỵ, Ngọ, Tuất hoặc Hợi). ${open('Cự Môn','Thái Dương, Thiên Cơ hoặc Thiên Đồng')} ${SCOPE}`,
  exclusionVi:`Cuối mục Cự Môn, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp dũ thậm”: gặp các sát tinh này thì điều bất lợi trên càng nặng hơn. Mức nặng hơn ấy chưa được mã hóa ở đây, nên khi cung Thiên Di có ${SIX}, lời luận không được hiển thị (không thay bằng mức nhẹ hơn). Ngoài ra, trong cùng phần Thiên Di, mục Kình Dương và mục Đà La luận khác nhau theo sao ở cung miếu hay hãm (quy ước về độ sáng của sao chưa được chấp thuận). ${LT}`,
  cautionVi:'Đây là lời luận bất lợi của sách cổ về việc ra ngoài, đi xa; không phải lời khuyên nên hay không nên đi, cũng không phải lời đoán chắc chắn về các chuyến đi hay các mối quan hệ thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.',
  detailVi:`Câu “Cự Môn xuất ngoại lao tâm bất an, dữ nhân bất túc, đa thị phi” là câu mở đầu mục Cự Môn trong cung Thiên Di: “lao tâm bất an” là nhọc lòng, không yên; “dữ nhân bất túc” là cùng người khác có điều không trọn; “đa thị phi” là nhiều điều tiếng. ${NO_COND}`,
  relationNoticeVi:solo('Cự Môn'),attributionVi:attr+', mục Cự Môn.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:thien_di:1',host:'thien_tuong',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Thiên Di: “xuất ngoại quý nhân đề tê”, tức ra ngoài được quý nhân nâng đỡ, dìu dắt.'],
  conditionVi:`Thiên Tướng ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). ${governs('Thiên Tướng','Tử Vi, Vũ Khúc hoặc Liêm Trinh')} ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Tướng, sau vế “Liêm Trinh đồng”, sách ghi “gia Dương Đà Hỏa Linh chiêu thị phi, tiểu nhân bất túc”; ở đây câu này được hiểu theo nghĩa rộng, áp cho cả mục: trong cung Thiên Di gặp ${FOUR} thì lời luận này không áp dụng. ${KK} ${LT} ${OPP}`,
  cautionVi:FAV_CAUTION,
  detailVi:`Câu “Thiên Tướng xuất ngoại quý nhân đề tê” là câu mở đầu mục Thiên Tướng trong cung Thiên Di: “quý nhân” là người quý, “đề tê” là nâng đỡ, dìu dắt. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Tướng'),attributionVi:attr+', mục Thiên Tướng.',sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_luong:thien_di:1',host:'thien_luong',cohost:null,editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Thiên Di: “xuất ngoại cận quý, quý nhân thành tựu”, tức ra ngoài được gần người quý, nhờ quý nhân mà việc được thành tựu.'],
  conditionVi:`Thiên Lương ở cung Thiên Di và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Sửu, Tỵ, Ngọ, Mùi hoặc Hợi). ${governs('Thiên Lương','Thiên Đồng hoặc Thiên Cơ')} ${open('Thiên Lương','Thái Dương')} ${SCOPE}`,
  exclusionVi:`Mục Thiên Lương không có câu nào về sát tinh. ${OPEN_SAT} ${LT}`,
  cautionVi:FAV_CAUTION,
  detailVi:`Câu “Thiên Lương xuất ngoại cận quý, quý nhân thành tựu” là câu mở đầu mục Thiên Lương trong cung Thiên Di: “cận quý” là gần người quý, “quý nhân thành tựu” là được quý nhân giúp cho thành việc. ${NO_COND}`,
  relationNoticeVi:solo('Thiên Lương'),attributionVi:attr+', mục Thiên Lương.',sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'thien-di-batch2-cohort',
  about:'Private draft editorial preparation for four READY Thiên Di batch-2 units (J2:689, 697, 698, 699 solo openings); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'thien-di-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:c.cohost?{hostStarId:c.host,functionPalaceId:'thien_di',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'}:{hostStarId:c.host,functionPalaceId:'thien_di',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('THIEN_DI_2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
