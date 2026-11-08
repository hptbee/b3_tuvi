// Builds candidates.authored.json (Vietnamese editorial drafts for the five Tật Ách batch-1 solo openings) with every source pin computed
// from the committed bytes. Drafting only: no review, approval or release decision is written here. Never a medical prediction.
//   node docs/engineering/release-preparation/tat-ach-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-tat-ach-units/tat-ach-units.json';
export const LINES=[664,665,671,675,676,677,678,679,680,681,682,683,684,685];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về tai ách, bệnh tật theo hình ảnh truyền thống của cung Tật Ách; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.';
const METHOD='Phần cung Tật Ách mở đầu bằng câu nêu cách xem: trước xét sao cung Mệnh (lạc hãm, gặp Dương Đà Hỏa Linh Không Kiếp, Hóa Kỵ), sau mới xét sao cung Tật Ách thiện ác, miếu vượng hay lạc hãm. Câu ấy là trình tự xem, không phải điều kiện của lời luận này; lời luận ở đây chỉ xét sao trong cung Tật Ách.';
const CAUTION='Đây là hình ảnh truyền thống của sách cổ về tai ách, bệnh tật, không phải chẩn đoán y khoa và không dùng để đoán định sức khỏe thực tế của một người; mọi vấn đề sức khỏe cần hỏi ý kiến người có chuyên môn y tế. Câu này không xóa bỏ các lời luận khác trong lá số.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const SUP5='Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn';
const OPEN_EX=`Lời luận không được hiển thị khi trong cung Tật Ách có một trong các sao ${SIX}, hoặc một trong các sao ${SUP5}. Các mục sao phụ trong cùng phần Tật Ách nói thêm về những trường hợp này (gặp sát tinh thì tai ách nhiều hơn; Văn Xương, Văn Khúc, Tả Phù, Hữu Bật thì ít tai ách hoặc gặp tai có cứu; Lộc Tồn thì lúc nhỏ nhiều tai ách, gặp cát tinh thì ít), nhưng các câu ấy gắn với độ sáng, với vùng tam phương hoặc với "cát tinh" chưa được xác định, và chưa được đối chiếu với lời luận này, nên lời luận được giữ lại chứ không hiển thị dưới dạng nhẹ hơn.`;
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Tật Ách.`;
const solo=(star,where,others,open)=>`${star} đứng một mình (không có chính tinh khác) ở cung Tật Ách; ${star} đứng một mình ở ${where}.${others?` Khi ${star} đồng cung ${others}, các câu riêng của mục ${star} về sao đồng cung được áp dụng thay cho câu này.`:''}${open?` Khi ${star} đồng cung ${open}, mục ${star} không có câu riêng, nên việc câu mở đầu có áp dụng hay không còn chưa xác định và lời luận không được hiển thị.`:''} ${SCOPE}`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:tat_ach:1',host:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Tật Ách: “tai thiểu”, tức ít tai ách, bệnh tật.'],
  conditionVi:solo('Tử Vi','cung Tý hoặc Ngọ','Thiên Phủ, Thiên Tướng hoặc Phá Quân','Tham Lang hoặc Thất Sát'),
  exclusionVi:`Mục Tử Vi ghi tiếp “đồng Dương Linh chủ hữu ám tật, gia Không Kiếp chủ sấn tật tâm khí tật”: trong cung Tật Ách gặp Kình Dương, Linh Tinh thì có bệnh kín, gặp Địa Không, Địa Kiếp thì có bệnh lâu ngày, bệnh tim và khí; khi đó lời luận này không áp dụng. Hai câu này đứng cuối mục, sau câu về Phá Quân; ở đây chúng được đọc là áp dụng cho cả mục (cách đọc rộng hơn), vì có thể chúng chỉ thuộc câu về Phá Quân. Lời luận cũng không được hiển thị khi trong cung Tật Ách có Đà La (mục Đà La ghi lúc nhỏ có tai ách), Hỏa Tinh (chỉ được nêu chung trong các câu bất lợi của sao phụ) hoặc Lộc Tồn (mục Lộc Tồn ghi lúc nhỏ nhiều tai ách): các câu ấy chưa được đối chiếu với lời luận này. Khi các sao Kình Dương, Linh Tinh, Địa Không, Địa Kiếp chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.`,
  cautionVi:CAUTION,
  detailVi:`Câu “Tử Vi tai thiểu” là câu mở đầu mục Tử Vi. Mục này còn có câu về sao đồng cung (Thiên Phủ cũng ít tai ách; Thiên Tướng thì “bì thai lao”; gặp Phá Quân thì huyết khí không hòa); các câu ấy không được gộp vào lời luận này. Mục Kình Dương và Linh Tinh của phần này lại ghi “Dương Linh chủ nhất sinh tai thiểu”, trái với câu “đồng Dương Linh chủ hữu ám tật” của mục Tử Vi; ở đây khi có Kình Dương hoặc Linh Tinh thì lời luận không áp dụng. ${METHOD} ${NO_COND}`,
  relationNoticeVi:'Lời luận chỉ nói về Tử Vi đứng một mình ở cung Tật Ách. Các câu bất lợi của chính mục Tử Vi (bệnh kín, bệnh lâu ngày, bệnh tim và khí khi gặp sát tinh) vẫn giữ nguyên giá trị và được nêu ở phần điều kiện loại trừ.',attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:tat_ach:1',host:'thien_phu',editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Tật Ách: “tai thiểu, lâm tai hữu cứu”, tức ít tai ách, bệnh tật, và khi gặp tai ách thì có cứu.'],
  conditionVi:solo('Thiên Phủ','cung Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi','Tử Vi hoặc Liêm Trinh','Vũ Khúc'),
  exclusionVi:`Mục Thiên Phủ ghi “gia Dương Đà Hỏa Linh Không Kiếp hữu phong tật”: trong cung Tật Ách gặp ${SIX} thì có bệnh phong; khi đó lời luận này không áp dụng. Câu này đứng giữa mục, trước câu về Liêm Trinh; ở đây nó được đọc là điều kiện loại trừ cho cả câu mở đầu theo quy ước của dự án. Lời luận cũng không được hiển thị khi trong cung Tật Ách có Lộc Tồn (mục Lộc Tồn ghi lúc nhỏ nhiều tai ách; câu ấy chưa được đối chiếu với lời luận này). Khi các sát tinh chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.`,
  cautionVi:CAUTION,
  detailVi:`Câu mở đầu mục Thiên Phủ được giữ nguyên cả hai vế (ít tai ách; gặp tai có cứu). Mục này còn có câu “Liêm Trinh đồng gia Kiếp Sát Không Vong, bán đồ thương tàn” (đồng cung Liêm Trinh mà gặp các sao ấy thì giữa đời bị thương tật); câu ấy chỉ nói về Thiên Phủ đồng cung Liêm Trinh, không thuộc trường hợp Thiên Phủ đứng một mình, và không được bỏ đi: nó được nêu ở đây. ${METHOD} ${NO_COND}`,
  relationNoticeVi:'Lời luận chỉ nói về Thiên Phủ đứng một mình ở cung Tật Ách. Câu bất lợi của mục Thiên Phủ về bệnh phong khi gặp sát tinh, và câu về thương tật khi đồng cung Liêm Trinh, vẫn giữ nguyên giá trị.',attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:tat_ach:1',host:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Tật Ách: “tai thiểu, diện bì hoàng thũng, huyết khí chi tật”, tức ít tai ách, nhưng có chứng da mặt vàng, phù thũng và bệnh về huyết khí.'],
  conditionVi:solo('Thiên Tướng','cung Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi','Tử Vi, Vũ Khúc hoặc Liêm Trinh',null),
  exclusionVi:`Câu mở đầu mục Thiên Tướng không có câu loại trừ riêng (các câu “Vũ Khúc đồng gia tứ sát phá tướng” và “Liêm Trinh đồng gia Không Kiếp thủ túc thương” chỉ nói về trường hợp đồng cung). ${OPEN_EX}`,
  cautionVi:CAUTION,
  detailVi:`Câu mở đầu mục Thiên Tướng có hai vế: một vế cát lợi (ít tai ách) và một vế bất lợi (da mặt vàng, phù thũng, bệnh huyết khí); cả hai vế được giữ nguyên, không vế nào bị bỏ. ${METHOD} ${NO_COND}`,
  relationNoticeVi:'Lời luận chỉ nói về Thiên Tướng đứng một mình ở cung Tật Ách. Các câu của mục Thiên Tướng về trường hợp đồng cung Tử Vi, Vũ Khúc hoặc Liêm Trinh là những lời luận riêng, không gộp vào đây.',attributionVi:attr('Thiên Tướng'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:that_sat:tat_ach:1',host:'that_sat',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Tật Ách: “ấu niên đa tai, trưởng chủ trĩ tật”, tức lúc nhỏ nhiều tai ách, lớn lên có bệnh trĩ.'],
  conditionVi:solo('Thất Sát','cung Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất','Vũ Khúc hoặc Liêm Trinh','Tử Vi'),
  exclusionVi:`Mục Thất Sát ghi thêm “gia Kình Dương tứ chi hữu thương tàn”: gặp Kình Dương thì tay chân có thương tật; lời luận ở đây không nêu mức nặng hơn ấy, nên khi có Kình Dương thì lời luận không được hiển thị (không hiển thị dưới dạng nhẹ hơn). ${OPEN_EX}`,
  cautionVi:CAUTION,
  detailVi:`Câu mở đầu mục Thất Sát được giữ nguyên cả hai vế (lúc nhỏ nhiều tai ách; lớn lên có bệnh trĩ). Câu “gia Kình Dương tứ chi hữu thương tàn” ở cuối mục đứng sau câu về Liêm Trinh; dù đọc thế nào, khi có Kình Dương lời luận này đều không được hiển thị. ${METHOD} ${NO_COND}`,
  relationNoticeVi:'Lời luận chỉ nói về Thất Sát đứng một mình ở cung Tật Ách. Các câu của mục Thất Sát về trường hợp đồng cung Vũ Khúc (gặp tứ sát thì tay chân thương tật) hoặc Liêm Trinh (bệnh mắt) là những lời luận riêng, không gộp vào đây.',attributionVi:attr('Thất Sát'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:pha_quan:tat_ach:1',host:'pha_quan',editorial:{
  paragraphs:['Toàn Thư luận Phá Quân ở cung Tật Ách: “ấu niên sang lại nùng huyết luy hoàng”, tức lúc nhỏ có mụn nhọt, ghẻ lở, mủ máu, người gầy yếu, vàng vọt.'],
  conditionVi:solo('Phá Quân','cung Tý, Dần, Thìn, Ngọ, Thân hoặc Tuất','Tử Vi, Vũ Khúc hoặc Liêm Trinh',null),
  exclusionVi:`Câu mở đầu mục Phá Quân không có câu loại trừ riêng (câu “Liêm Trinh đồng gia Dương Hỏa tứ chi hữu thương tàn” chỉ nói về trường hợp đồng cung Liêm Trinh). ${OPEN_EX}`,
  cautionVi:CAUTION,
  detailVi:`Câu mở đầu mục Phá Quân nói về tai ách lúc nhỏ; ý câu được giữ nguyên, không làm nhẹ đi. ${METHOD} ${NO_COND}`,
  relationNoticeVi:'Lời luận chỉ nói về Phá Quân đứng một mình ở cung Tật Ách. Các câu của mục Phá Quân về trường hợp đồng cung Vũ Khúc (bệnh về mắt), Tử Vi (ít tai ách) hoặc Liêm Trinh (gặp Dương Hỏa thì tay chân thương tật) là những lời luận riêng, không gộp vào đây.',attributionVi:attr('Phá Quân'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'tat-ach-batch1-cohort',
  about:'Private draft editorial preparation for five READY Tật Ách solo openings (J2:665, 671, 675, 676, 677); no editorial approval or release decision; never a medical prediction.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'tat-ach-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'tat_ach',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('TAT_ACH_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
