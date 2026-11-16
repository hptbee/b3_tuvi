// Builds docs/engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json: the Vietnamese editorial draft for the new unit
// P2:cu_mon:tu_tuc:2 (research packet docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json), every source pin
// computed from the committed bytes. Drafting only (author side): no review, approval, registration or release decision is written here.
// House style of the released P2 Tử Tức units: presence tested in Tử Tức itself, the opposite-palace case withheld with its adverse
// reading named, the two tam hợp palaces disclosed as not evaluated with the adverse reading quoted, grade-keyed arms disclosed as not
// evaluated, no internal codes, no rights / review / status wording, no Han characters, no quotation of an unreleased peer clause, and
// the J2:601 (OD-H5-SCOPE-01) and J2:604 (MDC-P2SETS/1 S8; OD-REL-HD-01 binds J2-604 to it) notices verbatim from sectionScopeNotices.js.
// Each sentenceMap field cites only the sources its own sentences rest on.
//   node docs/engineering/release-preparation/tu-tuc-cm2-cohort/build-candidates.mjs --write | --check
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {SECTION_SCOPE_NOTICES,J2_604_NOTICE} from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const raw=p=>readFileSync(ROOT+p,'utf8');
const lf=p=>raw(p).replaceAll('\r\n','\n');
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
export const COHORT_ID='tu-tuc-cm2-cohort';
export const PACKET='docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json';
export const OUT=`docs/engineering/release-preparation/${COHORT_ID}/candidates.authored.json`;
export const LINES=[601,604,607,617,623,624,625,626,627,628,629,630];
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const REC='docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json';
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});

const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const JI_VI='Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt hoặc Thiên Mã';
const ADV='lời bất lợi “tử thiểu” (ít con) hoặc “toàn vô” (không có con) của mục Cự Môn';
export const EDITORIAL={
 paragraphs:['Toàn Thư luận Cự Môn ở cung Tử Tức: đồng cung Thiên Cơ thì “nhất nhân”, tức có một con. Câu này đi liền với vế “hữu cát tinh đồng nhị nhân, gia Không Kiếp toàn vô”: có cát tinh cùng ở thì sách luận có hai con, thêm Địa Không, Địa Kiếp thì sách luận là không có con.'],
 conditionVi:'Cự Môn và Thiên Cơ phải cùng ở cung Tử Tức (hai sao này chỉ đồng cung ở Mão hoặc Dậu), và trong cung Tử Tức không có cát tinh. Ở đây cát tinh gồm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt và Thiên Mã; chính Cự Môn và Thiên Cơ không được tính là cát tinh. Lộc Tồn, và các chính tinh mà sách có lúc kể trong nhóm “chư cát tinh” như Tử Vi, Thiên Phủ, có cách hiểu cũng là cát tinh nhưng chưa được xác định; cung Tử Tức có Cự Môn, Thiên Cơ thì không thể có thêm chính tinh thứ ba, nên chỉ Lộc Tồn cần xét (xem phần loại trừ). Hóa Lộc, Hóa Quyền và Hóa Khoa có cách hiểu cũng là cát nhưng ứng dụng chưa xét đến; khi trong cung chỉ có các sao hóa này, lời luận vẫn có thể được đưa ra. Cát tinh chỉ ở cung đối diện hay ở cung khác không được tính. Lời luận nói về đường con cái theo cách luận của sách cổ; con số trong câu là cách nói truyền thống của sách.',
 exclusionVi:['Các sao dưới đây được xét khi chúng ở ngay cung Tử Tức, trừ khi có nói khác.',
  `Vế cát tinh: ngay sau câu trên, sách ghi “hữu cát tinh đồng nhị nhân”: khi Cự Môn, Thiên Cơ đồng cung mà có ${JI_VI} ở cung Tử Tức thì sách luận là có hai con; khi đó vế này chi phối và lời luận một con không áp dụng. Sách không nói rõ vế này chỉ gắn với cặp Cự Môn, Thiên Cơ đứng ngay trước hay áp dụng cho cả mục Cự Môn; ở đây vế được hiểu là gắn với cặp sao này. Theo cách hiểu kia, hai con số “một con” và “hai con” cùng đứng cạnh nhau mà không được gộp hay cộng trừ, nên lời luận cũng không được đưa ra. Tả Phù, Hữu Bật, Văn Xương và Văn Khúc còn có lời luận riêng về số con trong cùng phần Tử Tức; các con số ấy cũng không được gộp hay cộng trừ với nhau.`,
  'Lộc Tồn: khi Lộc Tồn ở cung Tử Tức mà không có cát tinh nào nêu trên, chưa xác định được Lộc Tồn có phải là cát tinh của vế trên hay không; mục Lộc Tồn trong cùng phần Tử Tức cũng có lời luận riêng về đường con, có nhắc đến “chư sát” mà không rõ là những sao nào. Vì vậy lời luận không được đưa ra.',
  `Câu cuối mục: mục Cự Môn ghi “gia Dương Đà Hỏa Linh tử thiểu” và, ở cuối mục, “gia Không Kiếp toàn vô”: trong cung Tử Tức gặp Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh thì sách luận là ít con; gặp Địa Không hoặc Địa Kiếp thì sách luận là không có con. Khi đó lời luận bất lợi ấy chi phối và lời luận một con không áp dụng. Sách không nói rõ hai câu này áp dụng cho cả mục Cự Môn hay chỉ cho vế đứng ngay trước; ở đây chúng được hiểu là áp dụng cho cả mục, kể cả câu đồng cung Thiên Cơ, còn có cách hiểu khác cho rằng chúng chỉ gắn với vế đứng ngay trước. Chữ “Không” trong “Không Kiếp” được hiểu là Địa Không; có cách hiểu khác cho đó là Tuần hoặc Triệt, cách hiểu này không được xét. Mục Thiên Cơ, sao đồng cung, cũng có vế bất lợi với cả sáu sao này; chúng đã nằm trong trường hợp trên.`,
  `Sao chỉ ở cung đối diện (đối cung): câu mở đầu cung Tử Tức dặn xem cả cung đối diện có xung hình hay không, nên khi ${SIX} chỉ ở đối cung mà không ở cung Tử Tức, các sao ấy không bị bỏ qua: lời luận không được đưa ra. Theo cách hiểu tính cả đối cung, ${ADV} sẽ áp dụng.`,
  `Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung Tử Tức, ứng dụng không xét đến; lời luận vẫn có thể được đưa ra. Theo cách hiểu tính cả tam phương tứ chính, ${ADV} sẽ áp dụng; các lời luận ấy được nêu ra ở đây, không bị bỏ qua.`,
  'Các câu riêng của Kình Dương, Đà La, Hỏa Tinh và Linh Tinh trong cùng phần Tử Tức đều nằm trong trường hợp sáu sát tinh nêu trên.',
  'Cách đọc chữ “cát tinh”, cách đọc vế cát tinh và câu cuối mục, cách đọc chữ “Không”, và việc chỉ xét các sao ở ngay cung Tử Tức và ở đối cung, không xét hai cung tam hợp, là quy ước của ứng dụng, không phải lời của sách; các cách hiểu khác đã được nêu ở trên.'].join(' '),
 cautionVi:'Đây là lời luận của sách cổ, không phải lời đoán chắc chắn về con cái hay khả năng sinh con trên thực tế. Các con số và lời “không có con” trong câu là cách nói truyền thống của sách. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
 detailVi:'Câu “Thiên Cơ đồng nhất nhân, hữu cát tinh đồng nhị nhân, gia Không Kiếp toàn vô” là một vế của mục Cự Môn trong cung Tử Tức: “đồng” là cùng ở, “nhất nhân” là một người, “nhị nhân” là hai người, “toàn vô” là không có. Câu mở đầu mục Cự Môn, “nhập miếu nhị nhập, tiên nan hậu dị”, gắn với độ sáng của sao, là lời luận riêng và không được xét ở đây, cũng không được gộp vào lời luận này. Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.',
 relationNoticeVi:`Lời luận này thuộc mục Cự Môn. Mục Thiên Cơ, sao đồng cung, có câu riêng cho cặp sao này; mỗi câu là lời luận riêng của mục ấy và không được gộp hay cộng trừ với nhau. ${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
 attributionVi:'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Cự Môn trong phần cung Tử Tức.',
 sourceDisclosureVi:'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tử Tức), dựa trên bản chép iztro.',
};
const J=(...n)=>n.map(x=>'J2-'+x);
const D='DECISION-RECORD:P2-SETS',E='EDITORIAL-POLICY',P='P2-PACKET',PR='P6-PRESENTATION';
/** Per-field citations: each field cites the lines and records its own sentences rest on. */
export const FIELD_SOURCES={
 paragraphs:[...J(617),P,E,PR],
 conditionVi:[...J(617,623),P,D,'P1-CONVENTIONS',E],
 exclusionVi:[...J(601,607,617,623,624,625,626,627,628,629,630),P,D,'P1-CONVENTIONS','P2-CONVENTIONS',E],
 cautionVi:[...J(617),E,PR],
 detailVi:[...J(617),P,E],
 relationNoticeVi:[...J(601,604,607),P,'P1-RELATIONS',D,E],
 attributionVi:[...J(617),PR],
 sourceDisclosureVi:[...J(617),PR],
};
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
export function build(){
 const packet=JSON.parse(lf(PACKET));
 const sources=[...LINES.map(span),
  file('P2-PACKET',PACKET,'frozen source unit'),
  file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
  file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
  file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
  file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
  file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
  file(D,REC,'AI_DELEGATED_DOMAIN_DECISION record (AUTHORITY_V2; pinned in adoptionPins.v2.json)')];
 const ids=new Set(sources.map(s=>s.id));
 for(const f of FIELDS)if(!FIELD_SOURCES[f].every(id=>ids.has(id)))throw Error('CM2_FIELD_SOURCE '+f);
 if(packet.units.length!==1||packet.units[0].unitId!=='P2:cu_mon:tu_tuc:2')throw Error('CM2_COHORT_IDENTITY');
 const u=packet.units[0];
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:COHORT_ID,
  about:`Private draft editorial preparation for the new Tử Tức unit P2:cu_mon:tu_tuc:2 (research packet ${PACKET}); READY_PENDING_DECISION on MDC-P2SETS/1 keys, citing the AUTHORITY_V2 P2-SETS record; no editorial approval, registration or release decision. The released P2:cu_mon:tu_tuc:1 is not edited.`,
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:PACKET,sha256:sha(lf(PACKET))},sources,
  candidates:[{unitId:u.unitId,editorialVersion:`${COHORT_ID}-vi/1`,
   servedUnder:{decisions:[...u.blockers],adoptionRecordSha256s:[sha(raw(REC))]},
   editorial:EDITORIAL,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[u.cohostStarId],cohostMode:'ALL_OF'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(EDITORIAL[field])),sourceIds:FIELD_SOURCES[field]}))}]};
}
export const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 const cur=existsSync(ROOT+OUT)?lf(OUT):null;
 if(mode==='--write'){
  const frozen=existsSync(ROOT+'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/FROZEN.sha256.json')?JSON.parse(lf('docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/FROZEN.sha256.json')).files:{};
  if(cur!==null&&cur!==text()&&Object.hasOwn(frozen,OUT)){console.error('CM2_FROZEN: refusing to rewrite the frozen cohort draft');process.exit(1);}
  writeFileSync(ROOT+OUT,text());console.log(`${OUT} written`);
 }else if(cur!==text()){console.error('CM2_CANDIDATES_STALE');process.exit(1);}else console.log(`${OUT} checked`);
}
