// Builds candidates.authored.json (Vietnamese editorial drafts for the three decision-gated Phúc Đức d2 units: the Thái Dương opening, the
// Thái Dương female clause and the Thiên Phủ opening) with every source pin computed from the committed bytes. Drafting only: no review,
// approval or release decision is written here. The units are READY_PENDING_DECISION (MDC-P2SETS/1, MDC-D3/1 L-10 not active); do not
// run prepare-p2-palace-cohort --write for them until the decisions are adopted and the packet is registered.
//   node docs/engineering/release-preparation/phuc-duc-d2-cohort/build-candidates.mjs --write | --check
import {toV2} from '../d2-cohort-v2.mjs';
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
const UNITS='docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json';
export const LINES=[792,793,798,806,807,808,809,811,812,813,814];
const lines=lf(J2).split('\n');
const span=n=>({id:'J2-'+n,path:J2,startLine:n,endLine:n,sha256:sha(lines[n-1]),fullFileSha256:sha(lf(J2)),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:lines[n-1],sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const file=(id,path,role)=>({id,path,sha256:sha(raw(path)),hashMethod:'FULL_FILE_BYTES',role});
const sources=[...LINES.map(span),
 file('P2-PACKET',UNITS,'frozen source unit (READY_PENDING_DECISION)'),
 file('P1-RELATIONS','docs/knowledge/research/v3-domain-rulings-p1/relations.json','runtime relations and separate cell-dispute signals'),
 file('P1-CONVENTIONS','docs/knowledge/research/v3-domain-rulings-p1/conventions.json','source convention registry'),
 file('P2-CONVENTIONS','docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json','frozen P2 alternatives'),
 file('EDITORIAL-POLICY','docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md','editorial qualifications'),
 file('P6-PRESENTATION','docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json','presentation contract'),
 // Decision records (cohort /2): MDC-D3/1 (L-10) and MDC-P2SETS/1. The recommendations (chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md) are cited in prose only.
 {id:'DECISION-RECORD:M3-D3',path:'docs/planning/adoption/M3-D3.ai-delegated.json',hashMethod:'FULL_FILE_BYTES',sha256:'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2'},
 {id:'DECISION-RECORD:P2-SETS',path:'docs/planning/adoption/P2-SETS.ai-delegated.json',hashMethod:'FULL_FILE_BYTES',sha256:'9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb'}];
for(const s of sources.slice(-2))if(sha(raw(s.path))!==s.sha256)throw Error('DECISION_RECORD_PIN:'+s.id);
const packetUnits=JSON.parse(lf(UNITS)).units;
const servedUnder=id=>{const u=packetUnits.find(x=>x.unitId===id);return {decisions:[...u.blockers].sort(),adoptionRecordSha256s:[sources.at(-2).sha256,sources.at(-1).sha256]};};
const DISCLOSURE='Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phúc Đức), dựa trên bản chép iztro.';
const SIX='Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const OPP='Khi các sao này chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị.';
const SUB='Các câu bất lợi của các sao phụ trong cùng phần Phúc Đức (Hỏa Tinh, Linh Tinh, Kình Dương, Đà La; Tả Phù, Hữu Bật, Lộc Tồn hoặc Văn Xương khi gặp các sát tinh ấy) đều nằm trong trường hợp này.';
// Disclosures the decisions require (P2-HAO: matched member + HAO-B; D3: external table, disputed stems, 陀羅 minority reading).
const HAO_NOTE='Chữ “hao” trong câu gốc được hiểu là Đại Hao hoặc Tiểu Hao (sao nào có mặt sẽ được nêu tên khi hiển thị); 破軍 (Phá Quân) không được tính là “hao”. Có một cách hiểu khác chỉ tính Đại Hao; cách hiểu đó được ghi nhận và công khai.';
const JI_NOTE='Chữ “kỵ” được hiểu là Hóa Kỵ của lá số gốc. Sao nào mang Hóa Kỵ được tính theo bảng Tứ Hóa không nằm trong quyển 2 của sách; với các can mà các trường phái không thống nhất (như Hóa Kỵ của can Canh) thì lời luận để ở trạng thái chưa xác định và nêu rõ sự khác biệt giữa các trường phái. Có một cách hiểu thiểu số coi “kỵ” là Đà La; cách hiểu đó cũng được công khai.';
const SCOPE='Lời luận nói về phúc phần và sự an vui trong đời; không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const CAUTION_GOOD='Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về đời sống thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.';
const attr=star=>`Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${star} trong phần cung Phúc Đức.`;
const TD_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp Kỵ Hao, chung thân bất mỹ chi luận”',TP_TAIL='“gia Dương Đà Hỏa Linh Không Kiếp Hao Kỵ lao khổ quá nhật”';
const EXCL=(own,tail,meaning)=>`Cuối mục ${own}, sách ghi ${tail} (${meaning}). Vì vậy khi cung Phúc Đức có ${SIX}, hoặc có Hóa Kỵ, Đại Hao hay Tiểu Hao, thì lời luận này không áp dụng; câu bất lợi ấy được giữ nguyên, không bị bỏ qua. ${HAO_NOTE} ${JI_NOTE} ${SUB} ${OPP}`;
const TD_EX=EXCL('Thái Dương',TD_TAIL,'gặp sáu sát tinh, Hóa Kỵ hay sao Hao thì trọn đời không tốt đẹp');
const TP_EX=EXCL('Thiên Phủ',TP_TAIL,'gặp sáu sát tinh, sao Hao hay Hóa Kỵ thì sống ngày tháng vất vả');
const PENDING='Lời luận này phụ thuộc vào các quyết định về cách hiểu “hao” và “kỵ” (và với câu về nữ mệnh, cách hiểu “cát tinh”) do AI đề xuất, chưa được chủ sở hữu thông qua; trước khi được thông qua, lời luận không được hiển thị.';
// DROPPED from the release cohort (integration, 2026-11-09): P2:thai_duong:phuc_duc:2 is the female 會吉星 clause. Its condition is
// and(native_sex, star_present host, or(吉星 presence)) with no host_stars exact solo gate and no co-host, so it fits neither anchor path of
// v3Inputs.derivePreparedPalaceCohort (solo: host_stars exact gate; pair: one same_palace co-host). A third anchor path would widen a
// release-safety invariant for one unit; it is not added. The draft stays here and the packet unit stays registered (READY_PENDING_DECISION).
export const DROPPED=['P2:thai_duong:phuc_duc:2'];
export const CANDIDATES=[
 {unitId:'P2:thai_duong:phuc_duc:1',host:'thai_duong',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Phúc Đức: “mang trung phát phúc”, tức trong lúc bận rộn mà được phúc.'],
  conditionVi:`Thái Dương phải là chính tinh duy nhất ở cung Phúc Đức (đứng một mình ở Tý, Thìn, Tỵ, Ngọ, Tuất hoặc Hợi). Khi Thái Dương đồng cung Thái Âm, Cự Môn hay Thiên Lương thì mục này có câu riêng cho từng cặp, và câu mở đầu không áp dụng. ${SCOPE}`,
  exclusionVi:TD_EX,cautionVi:CAUTION_GOOD,
  detailVi:`Câu mở đầu mục Thái Dương, “mang trung phát phúc”, nói người có Thái Dương ở cung Phúc Đức bận rộn mà vẫn được phúc. Câu về nữ mệnh trong cùng mục (“nữ nhân hội cát tinh…”) là một lời luận riêng và không được gộp vào đây. Câu gốc không nêu điều kiện về tuổi hay độ sáng. ${PENDING}`,
  relationNoticeVi:'Lời luận này thuộc mục Thái Dương. Các câu về từng cặp sao và câu về nữ mệnh của cùng mục được trình bày riêng, không được gộp hay cộng trừ với nhau.',
  attributionVi:attr('Thái Dương'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thai_duong:phuc_duc:2',host:'thai_duong',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thái Dương ở cung Phúc Đức: “nữ nhân hội cát tinh, chiêu hiền minh chi phu, hưởng phúc”, tức nữ mệnh gặp cát tinh thì có xu hướng gặp được người chồng hiền minh và hưởng phúc.'],
  conditionVi:`Chỉ áp dụng cho lá số nữ, khi Thái Dương ở cung Phúc Đức và trong cung có ít nhất một cát tinh: Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt hoặc Thiên Mã. Bản thân Thái Dương và Hóa Lộc, Hóa Quyền, Hóa Khoa không được tính là cát tinh ở đây. Nếu chỉ có Lộc Tồn, hoặc cát tinh chỉ nằm ở các cung tam phương tứ chính mà không ở cung Phúc Đức, thì chưa xác định được (chữ “hội” chưa được phân định phạm vi), nên lời luận không được hiển thị. Câu này đứng sau câu “Thiên Lương đồng”, nên có cách hiểu khác cho rằng nó chỉ thuộc cặp Thái Dương – Thiên Lương; cách hiểu đó được ghi nhận. ${SCOPE}`,
  exclusionVi:TD_EX,cautionVi:CAUTION_GOOD+' Lời nói về người chồng là một nhận định của sách cổ về xu hướng, không phải lời đoán về hôn nhân thực tế của người xem.',
  detailVi:`Câu này nói về nữ mệnh có Thái Dương ở cung Phúc Đức gặp cát tinh. Câu mở đầu “mang trung phát phúc” và các câu về từng cặp sao là những lời luận riêng, không được gộp vào đây. ${PENDING}`,
  relationNoticeVi:'Lời luận này thuộc mục Thái Dương, phần nói về nữ mệnh. Câu cuối mục, nói rằng gặp sát tinh, Hóa Kỵ hay sao Hao thì trọn đời không tốt đẹp, vẫn được áp dụng và không bị lược bỏ.',
  attributionVi:attr('Thái Dương'),sourceDisclosureVi:DISCLOSURE}},
 {unitId:'P2:thien_phu:phuc_duc:1',host:'thien_phu',cohosts:[],editorial:{
  paragraphs:['Toàn Thư luận Thiên Phủ ở cung Phúc Đức: “an tĩnh hưởng phúc”, tức sống yên ổn và hưởng phúc.'],
  conditionVi:`Thiên Phủ phải là chính tinh duy nhất ở cung Phúc Đức (đứng một mình ở Sửu, Mão, Tỵ, Mùi, Dậu hoặc Hợi). Khi Thiên Phủ đồng cung Tử Vi, Liêm Trinh hay Vũ Khúc thì mục này có câu riêng cho từng cặp, và câu mở đầu không áp dụng. ${SCOPE}`,
  exclusionVi:TP_EX,cautionVi:CAUTION_GOOD,
  detailVi:`Câu mở đầu mục Thiên Phủ, “an tĩnh hưởng phúc”, nói người có Thiên Phủ ở cung Phúc Đức sống yên ổn và hưởng phúc. Câu gốc không nêu điều kiện về tuổi, giới tính hay độ sáng. ${PENDING}`,
  relationNoticeVi:'Lời luận này thuộc mục Thiên Phủ. Các câu về từng cặp sao của cùng mục (như “Vũ Khúc đồng tảo niên cánh tân khổ, trung vãn an lạc hưởng phúc”) được trình bày riêng, không được gộp hay cộng trừ với nhau.',
  attributionVi:attr('Thiên Phủ'),sourceDisclosureVi:DISCLOSURE}},
];
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
const ALL=sources.map(s=>s.id);
export function build(){
 return {schema:'b3.v3-wave-editorial-candidates/2',cohortId:'phuc-duc-d2-cohort',
  about:'Private draft editorial preparation for two READY_PENDING_DECISION Phúc Đức units (J2:792, 798); P2:thai_duong:phuc_duc:2 (J2:793) is drafted but not in the release cohort (see DROPPED); no editorial approval or release decision; the decisions they wait on are not active.',
  author:{kind:'ai-agent',agent:'claude',role:'editorial-preparation',registeredEditorialReview:false},
  unitsRef:{path:UNITS,sha256:sha(lf(UNITS))},sources,
  candidates:CANDIDATES.filter(c=>!DROPPED.includes(c.unitId)).map(c=>({unitId:c.unitId,servedUnder:servedUnder(c.unitId),editorialVersion:'phuc-duc-d2-vi/1',editorial:c.editorial,scope:'STAR_PLACEMENT',
   anchors:{hostStarId:c.host,functionPalaceId:'phuc_duc',cohostStarIds:c.cohosts,cohostMode:c.cohosts.length?'ALL_OF':'NAMED_IN_CONDITION'},
   sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(c.editorial[field])),sourceIds:ALL}))}))};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(lf(OUT.slice(ROOT.length).replaceAll('\\','/'))!==text()){console.error('PHUC_DUC_D2_CANDIDATES_STALE');process.exit(1);}
 console.log('candidates.authored.json '+(mode==='--write'?'written':'verified'));
}
