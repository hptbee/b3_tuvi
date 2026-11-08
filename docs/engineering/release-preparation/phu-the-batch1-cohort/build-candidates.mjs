// Builds candidates.authored.json (Vietnamese editorial drafts for the four Phu Thê batch-1 pair units) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/phu-the-batch1-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-phu-the-units/phu-the-units.json';
export const LINES=[578,583,589,590,592,593,594,595,596,597];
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
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phu Thê), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về đường vợ chồng, hôn nhân (cung Phu Thê); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về giới tính, độ sáng hay Tứ Hóa.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const ARMS='Lời luận cũng không được hiển thị khi một trong các sao phụ sau ở cung Phu Thê, vì câu của sao ấy trong cùng phần Phu Thê có điều kiện chưa xác định được: Văn Xương (câu gắn với việc sao ở hãm địa, mà độ sáng chưa có bảng được chấp nhận để xác định), Văn Khúc (câu nhắc đến “kỵ tinh” và “tương sinh”), Lộc Tồn (câu nhắc đến “tiệt lộ không vong” và “tương sinh”), Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (các câu này gắn với việc sao ở miếu địa hay hãm địa).';
const ADV_ARM='Lời luận cũng không được hiển thị khi Tả Phù hoặc Hữu Bật ở cung Phu Thê: câu của hai sao này ghi là “giai lão” (vợ chồng sống với nhau đến già), ngược chiều với lời luận này, và B3 không tự cân nhắc hai câu với nhau.';
const OPP='Khi các sát tinh này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const TAIL_LT='mục Thiên Lương ghi “gia Dương Đà Hỏa Linh Không Kiếp đóa bất hòa thuận”: trong cung Phu Thê gặp '+SIX+' thì vợ chồng không hòa thuận';
const TAIL_TC=who=>`${who} ghi gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì “chủ sinh ly” (chia lìa khi còn sống)`;
const TA_HUU='Câu của Tả Phù, Hữu Bật (“giai lão”) cùng chiều với lời luận này nên không được dùng làm điều kiện loại trừ.';
const ADV_CAUTION='Đây là nhận định bất lợi theo truyền thống của sách cổ, không phải dự đoán chắc chắn về hôn nhân, chuyện chia lìa hay hạnh phúc của người có lá số. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phu Thê.`;
export const CANDIDATES=[
 {unitId:'P2:liem_trinh:phu_the:1',host:'liem_trinh',cohost:'that_sat',editorial:{
  paragraphs:['Toàn Thư luận Liêm Trinh ở cung Phu Thê: đồng cung Thất Sát thì “diệc hình, thả khiếm hòa”, tức theo lời sách đường vợ chồng cũng có hình khắc và lại thiếu hòa thuận. Đây là lời luận bất lợi theo truyền thống.'],
  conditionVi:`Liêm Trinh và Thất Sát phải cùng ở cung Phu Thê (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Câu riêng này không nêu điều kiện loại trừ về sát tinh. ${ARMS} ${ADV_ARM}`,
  cautionVi:ADV_CAUTION,
  detailVi:`Câu “Thất Sát đồng diệc hình, thả khiếm hòa” thuộc mục Liêm Trinh trong phần Phu Thê. Cùng mục còn ghi khi gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì “chủ sinh ly” (chia lìa khi còn sống), và mục Thất Sát ghi khi gặp ${SIX} thì “khắc tam thê” (khắc đến ba vợ). Đó là những lời luận bất lợi riêng, cùng chiều; chúng không bị bỏ đi nhưng cũng không được gộp vào lời luận này. Câu mở đầu mục Liêm Trinh, “tam độ tác tân lang” (ba lần làm chú rể), cũng là một lời luận riêng và không được dùng ở đây. ${NO_COND}`,
  relationNoticeVi:'Mục Thất Sát trong phần Phu Thê cũng nói về cặp sao này: “Liêm Trinh chủ sinh ly” (chia lìa khi còn sống). Hai câu cùng chiều bất lợi, được trình bày riêng theo từng sao, không gộp hay cộng trừ với nhau.',attributionVi:attr('Liêm Trinh'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:that_sat:phu_the:1',host:'that_sat',cohost:'liem_trinh',editorial:{
  paragraphs:['Toàn Thư luận Thất Sát ở cung Phu Thê: đồng cung Liêm Trinh thì “chủ sinh ly”, tức theo lời sách đây là dấu hiệu vợ chồng chia lìa khi còn sống. Đây là lời luận bất lợi theo truyền thống.'],
  conditionVi:`Thất Sát và Liêm Trinh phải cùng ở cung Phu Thê (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). ${SCOPE}`,
  exclusionVi:`Câu riêng này không nêu điều kiện loại trừ về sát tinh. ${ARMS} ${ADV_ARM}`,
  cautionVi:ADV_CAUTION,
  detailVi:`Câu “Liêm Trinh chủ sinh ly” thuộc mục Thất Sát trong phần Phu Thê. Cùng mục còn ghi khi gặp ${SIX} thì “khắc tam thê” (khắc đến ba vợ), và ${TAIL_TC('mục Liêm Trinh')}. Đó là những lời luận bất lợi riêng, cùng chiều; chúng không bị bỏ đi nhưng cũng không được gộp vào lời luận này. Câu mở đầu mục Thất Sát, “tảo khắc” (sớm hình khắc), cũng là một lời luận riêng và không được dùng ở đây. ${NO_COND}`,
  relationNoticeVi:'Mục Liêm Trinh trong phần Phu Thê cũng nói về cặp sao này: “Thất Sát đồng diệc hình, thả khiếm hòa” (cũng hình khắc, lại thiếu hòa thuận). Hai câu cùng chiều bất lợi, được trình bày riêng theo từng sao, không gộp hay cộng trừ với nhau.',attributionVi:attr('Thất Sát'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_co:phu_the:1',host:'thien_co',cohost:'thien_luong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Cơ ở cung Phu Thê: đồng cung Thiên Lương thì “nghi niên trưởng”, tức theo lời sách nên kết duyên với người lớn tuổi hơn.'],
  conditionVi:`Thiên Cơ và Thiên Lương phải cùng ở cung Phu Thê (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Theo ${TAIL_LT}; ${TAIL_TC('mục Thiên Cơ')}. Khi đó lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:'Đây là lời khuyên của sách cổ về tuổi tác trong hôn nhân, không phải lời đoán chắc chắn về hôn nhân của người có lá số, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Lương đồng nghi niên trưởng” thuộc mục Thiên Cơ trong phần Phu Thê; sách chỉ ghi gọn như vậy, không nói rõ “lớn tuổi” là so với ai. Câu mở đầu mục Thiên Cơ (nên lấy người ít tuổi, cứng cỏi; vợ hợp với chồng lớn tuổi) và câu “vãn thú cát” (lấy muộn thì tốt) là những lời luận riêng, không được gộp vào lời luận này. ${TA_HUU} ${NO_COND}`,
  relationNoticeVi:'Mục Thiên Lương nói về cùng cặp sao này là “Thiên Cơ chiêu mỹ thục” (lấy được người đẹp và hiền thục), một lời luận cát lợi. Hai câu khác nhau được trình bày riêng theo từng sao, không gộp hay cộng trừ với nhau.',attributionVi:attr('Thiên Cơ'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_luong:phu_the:1',host:'thien_luong',cohost:'thien_co',editorial:{
  paragraphs:['Toàn Thư luận Thiên Lương ở cung Phu Thê: đồng cung Thiên Cơ thì “chiêu mỹ thục”, tức theo lời sách lấy được người phối ngẫu đẹp và hiền thục.'],
  conditionVi:`Thiên Lương và Thiên Cơ phải cùng ở cung Phu Thê (hai sao này chỉ đồng cung ở Thìn hoặc Tuất). ${SCOPE}`,
  exclusionVi:`Theo ${TAIL_LT}; ${TAIL_TC('mục Thiên Cơ, sao đồng cung,')}. Khi đó lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về người phối ngẫu hay hạnh phúc hôn nhân, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
  detailVi:`Câu “Thiên Cơ chiêu mỹ thục” thuộc mục Thiên Lương trong phần Phu Thê. Câu mở đầu mục Thiên Lương (vợ nên lớn tuổi, dung mạo đẹp) là một lời luận riêng, không được gộp vào lời luận này. ${TA_HUU} ${NO_COND}`,
  relationNoticeVi:'Mục Thiên Cơ nói về cùng cặp sao này là “Thiên Lương đồng nghi niên trưởng” (nên kết duyên với người lớn tuổi hơn), một lời khuyên trung tính. Hai câu khác nhau được trình bày riêng theo từng sao, không gộp hay cộng trừ với nhau.',attributionVi:attr('Thiên Lương'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phu-the-batch1-cohort',
  about:'Private draft editorial preparation for four READY Phu Thê pair units (J2:578, 583, 589, 590); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phu-the-batch1-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phu_the',cohostStarIds:[c.cohost],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHU_THE_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
