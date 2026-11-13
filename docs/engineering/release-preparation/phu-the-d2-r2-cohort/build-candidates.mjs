// Builds candidates.authored.json for the same-ID source successor of P2:thien_dong:phu_the:1 (packet v3-p2-phu-the-units-d2-r2, registered
// in palace-successor-pins.v1.json). Vietnamese editorial draft only: no review, approval, decision activation or release is written here.
// The frozen phu-the-d2-cohort (base record 145e7882…, rejected) is never edited; this cohort replaces that record in place through
// v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS. Changes from the base draft:
//  - answering the recorded rejection of 145e7882: exclusionVi describes the added J2:592 limb (Văn Xương with any of the six malefics,
//    any grade, UNRESOLVED) and detailVi keeps that unfavourable Văn Xương clause separate;
//  - independently of that review: the decision record is cited on the AUTHORITY_V2 lane
//    (docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json) instead of the retired v1 file.
// Later reader-text corrections are text revisions (docs/knowledge/releases/v3-interpretation-units/revisions), never edits here.
//   node docs/engineering/release-preparation/phu-the-d2-r2-cohort/build-candidates.mjs --write | --check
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
const UNITS='docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json';
export const COHORT_ID='phu-the-d2-r2-cohort';
export const LINES=[582,592,593,594,595,596,597];
export const SOLO_IDS=['P2:thien_dong:phu_the:1'];
// AUTHORITY_V2 decision record (pinned in backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json).
const P2_RECORD='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',P2_RECORD_SHA='557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67';
if(sha(raw(P2_RECORD))!==P2_RECORD_SHA)throw Error('P2_DECISION_RECORD_PIN');
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'decision-gated same-ID source successor unit (READY_PENDING_DECISION)'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
 file('DECISION-RECORD:P2-SETS',P2_RECORD,'AI-delegated adoption record for MDC-P2SETS/1 (AUTHORITY_V2 lane; not active on the accepted base)')];
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phu Thê), dựa trên bản chép iztro.';
const SCOPE='Lời luận nói về đường vợ chồng, hôn nhân (cung Phu Thê); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const NO_COND='Câu gốc không nêu điều kiện về giới tính, độ sáng hay Tứ Hóa.';
const ARMS='Lời luận cũng không được hiển thị khi một trong các sao phụ sau ở cung Phu Thê, vì câu của sao ấy trong cùng phần Phu Thê có điều kiện chưa xác định được: Văn Xương (câu gắn với việc sao ở hãm địa, mà độ sáng chưa có bảng được chấp nhận để xác định), Văn Khúc (câu nhắc đến “kỵ tinh” và “tương sinh”), Lộc Tồn (câu nhắc đến “tiệt lộ không vong” và “tương sinh”), Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (các câu này gắn với việc sao ở miếu địa hay hãm địa).';
const VX_ARM='Câu của Văn Xương còn có vế “gia Dương Đà Hỏa Linh Không Kiếp thâm kỵ”: Văn Xương gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì rất xấu. Vì vậy khi Văn Xương cùng ít nhất một trong sáu sao ấy ở cung Phu Thê, dù Văn Xương ở độ sáng nào, lời luận cũng không được hiển thị; mức nặng nhẹ của vế này so với vế hãm địa chưa được xác định, nên ứng dụng không kết luận thay sách.';
const KK_ARM='Câu của Tả Phù, Hữu Bật (“giai lão”) cùng chiều với lời luận này; nhưng câu ấy còn có vế khi gặp các sát tinh, kể cả Địa Không, Địa Kiếp, nên khi Tả Phù hoặc Hữu Bật cùng Địa Không hoặc Địa Kiếp ở cung Phu Thê thì lời luận cũng không được hiển thị.';
const FAV_CAUTION='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về người phối ngẫu, tuổi tác hay hạnh phúc hôn nhân, và không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phu Thê.`;
const SISHA_DEF='Nhóm “tứ sát” được hiểu theo quyết định nghiệp vụ do AI đề xuất (P2-SISHA, chưa được kích hoạt) gồm đúng bốn sao Kình Dương, Đà La, Hỏa Tinh và Linh Tinh; Địa Không, Địa Kiếp, Hóa Kỵ và các “chư sát” khác không thuộc nhóm này, nên không được thêm làm điều kiện loại trừ.';
export const CANDIDATES=[
 {unitId:'P2:thien_dong:phu_the:1',host:'thien_dong',editorial:{
  paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phu Thê: “trì thú giai lão, phu nghi trưởng thê nghi thiếu”, tức theo lời sách nên lấy vợ (kết hôn) muộn thì vợ chồng sống với nhau đến già; người chồng nên lớn tuổi hơn, người vợ nên ít tuổi hơn.'],
  conditionVi:`Thiên Đồng ở cung Phu Thê và là chính tinh duy nhất trong cung. Khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp và câu riêng ấy chi phối, nên lời luận này không áp dụng. ${SCOPE}`,
  exclusionVi:`Ngay sau câu mở đầu, sách ghi “gia tứ sát khiếm hòa sinh ly”: gặp tứ sát thì vợ chồng thiếu hòa thuận, có thể chia lìa khi còn sống. ${SISHA_DEF} Khi ít nhất một trong bốn sao ấy ở cung Phu Thê thì lời luận cát lợi này không áp dụng; kết quả không ghi số sao gặp phải, và câu này không được hiểu là càng ít sao thì càng nhẹ. Khi một trong bốn sao ấy không ở cung Phu Thê mà chỉ ở cung đối diện hoặc ở tam phương (hai cung tam hợp), sách không nói rõ có tính đến hay không, nên lời luận cũng không được hiển thị và việc này được ghi rõ, không bị bỏ qua. ${ARMS} ${VX_ARM} ${KK_ARM}`,
  cautionVi:FAV_CAUTION,
  detailVi:`Câu “Thiên Đồng trì thú giai lão, phu nghi trưởng thê nghi thiếu” là câu mở đầu mục Thiên Đồng trong phần Phu Thê: “trì thú” là lấy vợ muộn, “giai lão” là sống với nhau đến già. Vế đi liền sau, “gia tứ sát khiếm hòa sinh ly”, là lời luận bất lợi của sách cổ; lời luận ấy không bị bỏ đi hay làm nhẹ, cũng không được cộng trừ với lời luận cát lợi này, và không phải lời đoán chắc chắn về chuyện chia lìa. Các câu về cặp sao trong cùng mục (Cự Môn đồng gia tứ sát diệc khắc: cùng Cự Môn mà gặp tứ sát thì cũng có hình khắc; Thái Âm đồng trợ mỹ dung; Thiên Lương đồng cực mỹ phu phụ) là những lời luận riêng, không được gộp vào lời luận này. Câu “thâm kỵ” của Văn Xương là lời luận bất lợi riêng của mục Văn Xương, không được gộp hay cộng trừ với lời luận này; ở đây nó chỉ là lý do lời luận này không được hiển thị khi điều kiện của câu ấy có thể xảy ra. Cách hiểu nhóm “tứ sát” và phạm vi cung (chỉ tính sao ở chính cung Phu Thê) dựa trên quyết định P2-SISHA do AI đề xuất, chưa được kích hoạt; khi chưa kích hoạt, lời luận này không được hiển thị. ${NO_COND}`,
  relationNoticeVi:'Lời luận này chỉ dành cho Thiên Đồng đứng một mình ở Phu Thê. Khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp; các câu ấy được trình bày riêng và không được gộp hay cộng trừ với lời luận này.',
  attributionVi:attr('Thiên Đồng'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:COHORT_ID,
  about:'Private draft editorial preparation for the same-ID source successor of one READY_PENDING_DECISION Phu Thê solo opening (J2:582 Thiên Đồng; MDC-P2SETS/1 P2-SISHA, recommended, not activated; AUTHORITY_V2 citation); no editorial approval, decision activation or release decision.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.map(c=>({unitId:c.unitId,editorialVersion:'phu-the-d2-vi/2',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phu_the',cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL})),
   servedUnder:{decisions:['MDC-P2SETS/1#P2-SISHA'],adoptionRecordSha256s:[P2_RECORD_SHA]}}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHU_THE_D2_R2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
