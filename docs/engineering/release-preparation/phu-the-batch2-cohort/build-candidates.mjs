// Builds candidates.authored.json (Vietnamese editorial drafts for the three Phu Thê batch-2 solo openings) with every source pin computed from the committed bytes. Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/phu-the-batch2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-phu-the-units-2/phu-the-units-2.json';
export const LINES=[577,587,588,592,593,594,595,596,597];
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
const KK_ARM='Câu của Tả Phù, Hữu Bật (“giai lão”) cùng chiều với lời luận này; nhưng câu ấy còn có vế khi gặp các sát tinh, kể cả Địa Không, Địa Kiếp, nên khi Tả Phù hoặc Hữu Bật cùng Địa Không hoặc Địa Kiếp ở cung Phu Thê thì lời luận cũng không được hiển thị.';
const TA_HUU='Câu của Tả Phù, Hữu Bật (“giai lão”) cùng chiều với lời luận này nên không được dùng làm điều kiện loại trừ.';
const OPP='Khi các sát tinh này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const ADV_CAUTION='Đây là nhận định bất lợi theo truyền thống của sách cổ, không phải dự đoán chắc chắn về hôn nhân, chuyện hình khắc hay hạnh phúc của người có lá số. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.';
const FAV_CAUTION='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về người phối ngẫu hay hạnh phúc hôn nhân, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phu Thê.`;
const solo=(star,pairs)=>`Lời luận này chỉ dành cho ${star} đứng một mình ở Phu Thê. Khi ${star} đồng cung ${pairs}, mục ${star} có câu riêng cho từng cặp; các câu ấy được trình bày riêng và không được gộp hay cộng trừ với lời luận này.`;
export const CANDIDATES=[
 {unitId:'P2:tu_vi:phu_the:1',host:'tu_vi',editorial:{
  paragraphs:['Toàn Thư luận Tử Vi ở cung Phu Thê: “vãn sính giai lão tính cương”, tức theo lời sách nên kết hôn muộn, vợ chồng sống với nhau đến già, và người phối ngẫu có tính cứng cỏi.'],
  conditionVi:`Tử Vi ở cung Phu Thê và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý hoặc Ngọ). Khi Tử Vi đồng cung Thiên Phủ, Thiên Tướng, Phá Quân hoặc Tham Lang, mục Tử Vi có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. Khi Tử Vi đồng cung Thất Sát, mục Tử Vi không có câu riêng, nên lời luận này không được hiển thị. ${SCOPE}`,
  exclusionVi:`Trong mục Tử Vi, sau câu “Phá Quân đồng hình khắc”, sách ghi “gia Dương Đà Hỏa Linh diệc hình”: gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì cũng có hình khắc. Vì câu này có thể bao cả lời mở đầu, khi một trong bốn sao ấy ở cung Phu Thê thì lời luận này không áp dụng. Câu ấy không nhắc đến Địa Không, Địa Kiếp nên hai sao này không được thêm vào. ${OPP} ${ARMS} ${KK_ARM}`,
  cautionVi:FAV_CAUTION,
  detailVi:`Câu “Tử Vi vãn sính giai lão tính cương” là câu mở đầu mục Tử Vi trong phần Phu Thê: “vãn sính” là hỏi cưới muộn, “giai lão” là sống với nhau đến già, “tính cương” là tính cứng cỏi. Các câu về cặp sao trong cùng mục (Thiên Phủ đồng giai lão, Thiên Tướng đồng niên thiếu, Phá Quân đồng hình khắc, Tham Lang đồng hữu cát tinh miễn hình) là những lời luận riêng, không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:solo('Tử Vi','Thiên Phủ, Thiên Tướng, Phá Quân hoặc Tham Lang'),attributionVi:attr('Tử Vi'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:cu_mon:phu_the:1',host:'cu_mon',editorial:{
  paragraphs:['Toàn Thư luận Cự Môn ở cung Phu Thê: “nghi niên trưởng định khắc khiếm hòa”, tức theo lời sách nên kết duyên với người lớn tuổi hơn, và đường vợ chồng có hình khắc, thiếu hòa thuận. Đây là lời luận bất lợi theo truyền thống.'],
  conditionVi:`Cự Môn ở cung Phu Thê và là chính tinh duy nhất trong cung (theo cách an sao: ở Tý, Ngọ, Thìn, Tuất, Tỵ hoặc Hợi). Khi Cự Môn đồng cung Thái Dương, Thiên Cơ hoặc Thiên Đồng, mục Cự Môn có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Câu riêng này không nêu điều kiện loại trừ về sát tinh. ${ARMS} ${ADV_ARM}`,
  cautionVi:ADV_CAUTION,
  detailVi:`Câu “Cự Môn nghi niên trưởng định khắc khiếm hòa” là câu mở đầu mục Cự Môn trong phần Phu Thê; chữ “định” trong sách là lời của sách cổ, không phải lời đoán chắc chắn. Cuối mục còn ghi khi gặp ${SIX} thì “định khắc nhị thê hoặc chủ sinh ly” (khắc hai vợ hoặc chia lìa khi còn sống). Đó là lời luận bất lợi riêng, cùng chiều; nó không bị bỏ đi nhưng cũng không được gộp vào lời luận này. ${NO_COND}`,
  relationNoticeVi:solo('Cự Môn','Thái Dương, Thiên Cơ hoặc Thiên Đồng'),attributionVi:attr('Cự Môn'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_tuong:phu_the:1',host:'thien_tuong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Tướng ở cung Phu Thê: “mạo mỹ hiền thục, phu nghi niên trưởng, thân thượng thành thân”, tức theo lời sách người phối ngẫu dung mạo đẹp, hiền thục; người chồng nên lớn tuổi hơn; và có thể kết duyên với người trong họ hàng, thân thích.'],
  conditionVi:`Thiên Tướng ở cung Phu Thê và là chính tinh duy nhất trong cung (theo cách an sao: ở Sửu, Mùi, Mão, Dậu, Tỵ hoặc Hợi). Khi Thiên Tướng đồng cung Tử Vi, Vũ Khúc hoặc Liêm Trinh, mục Thiên Tướng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Cuối mục Thiên Tướng, sách ghi “gia Dương Đà Hỏa Linh Không Kiếp hình khắc”: trong cung Phu Thê gặp ${SIX} thì có hình khắc; khi đó lời luận này không áp dụng. ${OPP} ${ARMS}`,
  cautionVi:FAV_CAUTION,
  detailVi:`Câu “Thiên Tướng mạo mỹ hiền thục phu nghi niên trưởng, thân thượng thành thân” là câu mở đầu mục Thiên Tướng trong phần Phu Thê; “thân thượng thành thân” là thêm thân trên chỗ đã thân, thường hiểu là kết duyên trong vòng họ hàng, quen biết. Các câu về cặp sao trong cùng mục (Tử Vi đồng giai lão, Vũ Khúc thiểu hòa, Liêm Trinh đồng nhập miếu miễn hình) là những lời luận riêng, không được gộp vào lời luận này. ${TA_HUU} ${NO_COND}`,
  relationNoticeVi:solo('Thiên Tướng','Tử Vi, Vũ Khúc hoặc Liêm Trinh'),attributionVi:attr('Thiên Tướng'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/1',cohortId:'phu-the-batch2-cohort',
  about:'Private draft editorial preparation for three READY Phu Thê solo openings (J2:577, 587, 588); no editorial approval or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phu-the-batch2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phu_the',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHU_THE_2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
