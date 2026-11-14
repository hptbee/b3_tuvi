// Builds revisions/REVISIONS-24.json: the text-only successor of the batch-H palace unit P2:thien_co:tu_tuc:7 whose digest e1a4c906… was
// REJECTED by independent AI editorial review (report under ai-reviews/, decision recorded in the AI ledger). The entry cites that
// recorded rejection. Drafting only: no review, approval or release is written here.
// A v3 text revision (applyV3Revisions) replaces only the editorial text: the definition (condition, exclusion, alternatives, lineage),
// the servedUnder declaration and the polarity are kept byte for byte. No Han characters are added to the edited text.
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-24.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath,releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=24,NAME=`REVISIONS-${N}.json`;
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/'+NAME;
// Base = the effective packet under every revision file numbered below this one, so later files never move the base.
const earlier=Object.fromEntries(Object.entries(readRevisions(V3_LIBRARY,ROOT)).filter(([k])=>revisionFileNumber(k.split('/').pop())<N));
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set, which may already hold decisions of this file's digests.
const inputs=readV3Inputs(V3_LIBRARY,ROOT,{revisions:earlier,gateRevisions:readRevisions(V3_LIBRARY,ROOT)});
if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const base=JSON.parse(inputs.packet);
const rec=id=>base.records.find(r=>r.starId===id);
const rep=(s,from,to)=>{if(s.split(from).length!==2)throw Error('PATCH_ANCHOR '+from.slice(0,60));return s.replace(from,to);};
const TT='v3u-UDI6dGhpZW5fY286dHVfdHVjOjc';
const BASE_DIGEST={[TT]:'e1a4c906c2fc4d1adef1185c53c4029c8416bee97af40bfc643fed81a02d9d2a'};
const EDITS=[
 {starId:TT,
  patch:e=>({
   // LOW: the REPORT_BOTH alternative is scoped to the five supporting stars, so it is not read as covering Kình Dương, Đà La, Hỏa Tinh
   // and Linh Tinh (already excluded by the sát-tinh tails under both readings).
   // The field is near the 4000-character limit: two sentences are compressed without changing their meaning ("sáu sao này" is
   // defined earlier in the same field), as in REVISIONS-23.
   exclusionVi:rep(rep(rep(e.exclusionVi,
    'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp chỉ ở đối cung mà không ở cung Tử Tức,',
    'Khi một trong sáu sao này chỉ ở đối cung mà không ở cung Tử Tức,'),
    'Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung Tử Tức, ứng dụng không xét đến;',
    'Sao chỉ ở hai cung tam hợp với cung Tử Tức: ứng dụng không xét đến;'),
    'Sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.',
    'Với Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Lộc Tồn, sách không nói lời luận nào chi phối khi hai mục cùng ứng; việc không đưa ra lời luận trong trường hợp này là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.'),
   // MEDIUM: the transposition reading of the impossible Thiên Lương branch limbs is labelled a project reading, its alternative segmentation
   // (branch limbs detached from the Thiên Lương clause, so they concern this very pair) is disclosed with the adverse Thân limb at source
   // strength, attributed, and the unsupported "no effect" claim is removed.
   detailVi:rep(e.detailVi,
    'Riêng vế về Thiên Lương, dòng chép đặt cặp Thiên Cơ, Thiên Lương ở cung Dần và ở cung Thân, trong khi hai sao này chỉ đồng cung ở Thìn hoặc Tuất; vì vậy vế ấy không thể ứng như được chép, và có thể là chỗ chép lẫn với vế của một cặp sao khác. Điểm nghi về văn bản này được nêu ra ở đây, không bị bỏ qua, và không làm thay đổi lời luận trên.',
    'Riêng vế về Thiên Lương, dòng chép đặt cặp Thiên Cơ, Thiên Lương ở cung Dần và ở cung Thân, trong khi hai sao này chỉ đồng cung ở Thìn hoặc Tuất; vì vậy vế ấy không thể ứng như được chép. Dự án đọc đây là chỗ chép lẫn từ vế của cặp Thiên Đồng, Thiên Lương (hai sao này đồng cung ở Dần, Thân); đó là cách đọc của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận. Theo cách đọc khác, hai vế về cung Dần và cung Thân được tách khỏi chữ Thiên Lương; khi ấy chúng nói về Thiên Cơ ở Dần, Thân, nơi Thiên Cơ luôn đồng cung Thái Âm, tức chính cặp sao này. Theo cách đọc ấy, ở Dần mục Thiên Cơ nói có hai, ba người con, cùng con số với lời luận này; ở Thân mục Thiên Cơ nói con gái nhiều, con trai ít, chỉ được một con trai, một lời luận bất lợi về đường con cái, và lời ấy sẽ ứng ở Thân, nơi lời luận này được đưa ra. Ứng dụng chưa xét cách đọc ấy, nên lời bất lợi ấy chỉ được nêu ở đây, không bị bỏ qua, và không được gộp hay cộng trừ với lời luận trên; đây là lời của sách cổ, không phải lời đoán chắc chắn về con cái thực tế.')}),
  rationale:'Recorded rejection of digest e1a4c906 (disputes_and_gaps MEDIUM; vietnamese_accuracy LOW). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the reading of the structurally impossible Thiên Lương branch limbs of the Thiên Cơ entry (Dần, Thân; Thiên Cơ and Thiên Lương share only Thìn / Tuất) as transposed from the Thiên Đồng / Thiên Lương pair is labelled an AI-proposed project reading not approved by the owner. Its alternative is disclosed neutrally: if the Dần / Thân limbs are read apart from the Thiên Lương clause they concern Thiên Cơ at Dần / Thân, always with Thái Âm, i.e. this pair; the Dần count coincides with this reading and the adverse Thân limb (more daughters, fewer sons, only one son) would apply at Thân, the only seat where this unit is served; the app does not evaluate that reading, and it is shown, not netted, not a certain prediction. The unsupported claim that the doubt does not change the reading is removed. The peer clause is paraphrased in Vietnamese, not quoted in Han. (2) LOW: the CO-1 REPORT_BOTH sentence is scoped to the five supporting stars, so it does not read as covering Kình Dương, Đà La, Hỏa Tinh and Linh Tinh; to stay within the 4000-character field limit the opposite-palace and tam hợp sentences are compressed without change of meaning, as in REVISIONS-23. The other LOW (verbatim J2:604 phrase) is not changed: quoting "tất nhiên" with "tuyệt tự" in one sentence is a release prediction finding; the source strength (tất yếu) and the "tất nhiên" / "e" contrast are kept, as in REVISIONS-23.'},
];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);if(r.contentDigest!==BASE_DIGEST[x.starId])throw Error('BASE_DIGEST_MOVED '+x.starId);
  const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat()){const f=releasePredictionFindings(t);if(f.length)throw Error('PREDICTION_FINDINGS '+k+' '+JSON.stringify(f));}
  if(/[㐀-鿿豈-﫿]/u.test(JSON.stringify(editorial))||/P2-|MDC-|KONG|CO-1|EX-1|R-GRADE|CSI-|kích hoạt/u.test(JSON.stringify(editorial)))throw Error('INTERNAL_OR_HAN_TEXT');
  if(/không làm thay đổi lời luận trên/u.test(JSON.stringify(editorial)))throw Error('REJECTED_TEXT_REMAINS '+x.starId);
  if(!/cách đọc của dự án do AI đề xuất/u.test(editorial.detailVi)||!/chỉ được một con trai/u.test(editorial.detailVi))throw Error('ALTERNATIVE_MISSING '+x.starId);
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat())if(t.length>4000)throw Error('TEXT_TOO_LONG '+x.starId+' '+k+' '+t.length);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_24_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
