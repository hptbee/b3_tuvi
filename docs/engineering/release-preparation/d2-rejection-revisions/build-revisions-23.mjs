// Builds revisions/REVISIONS-23.json: text-only successors of two batch-G palace units whose digests were REJECTED by independent AI
// editorial review (reports under ai-reviews/, decisions recorded in the AI ledger). Each entry cites its recorded rejection. Drafting
// only: no review, approval or release is written here.
//   P2:thien_phu:quan_loc:1 at 3cfa3ef6… (quan-loc-units-g); P2:tu_vi:tu_tuc:1 at ec395acd… (tu-tuc-units-g).
// A v3 text revision (applyV3Revisions) replaces only the editorial text: the definition (condition, exclusion, alternatives, lineage),
// the servedUnder declaration and the polarity are kept byte for byte. No Han characters are added to the edited text.
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-23.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath,releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=23,NAME=`REVISIONS-${N}.json`;
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/'+NAME;
// Base = the effective packet under every revision file numbered below this one, so later files never move the base.
const earlier=Object.fromEntries(Object.entries(readRevisions(V3_LIBRARY,ROOT)).filter(([k])=>revisionFileNumber(k.split('/').pop())<N));
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set, which already holds decisions of this file digests.
const inputs=readV3Inputs(V3_LIBRARY,ROOT,{revisions:earlier,gateRevisions:readRevisions(V3_LIBRARY,ROOT)});
if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const base=JSON.parse(inputs.packet);
const rec=id=>base.records.find(r=>r.starId===id);
const rep=(s,from,to)=>{if(s.split(from).length!==2)throw Error('PATCH_ANCHOR '+from.slice(0,60));return s.replace(from,to);};
const repAll=(s,from,to,n)=>{if(s.split(from).length!==n+1)throw Error(`PATCH_ANCHOR_COUNT ${n} `+from.slice(0,60));return s.replaceAll(from,to);};
const QL='v3u-UDI6dGhpZW5fcGh1OnF1YW5fbG9jOjE',TT='v3u-UDI6dHVfdmk6dHVfdHVjOjE';
const BASE_DIGEST={[QL]:'3cfa3ef6cba3248f0cf4d284d94ea9de2b4cbe323461cc6f344e3d83d22e8e40',[TT]:'ec395acd3661caf08639271049cfef6f0aeeb6386a79ed8925a7b6f05c4dc038'};
const EDITS=[
 {starId:QL,
  patch:e=>({
   // The field is near the 4000-character limit: two sentences are compressed without changing their meaning ("sáu sao này" is
   // defined earlier in the same field) to make room for the KONG-B disclosure.
   exclusionVi:rep(rep(rep(e.exclusionVi,
    'Ở đây “Không” được đọc là Địa Không, “Hao” là',
    'Ở đây “Không” được đọc là Địa Không (cách hiểu khác cho là Tuần, Triệt, tức không vong, chưa tính được nên không dùng), “Hao” là'),
    'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp chỉ ở đối cung mà không ở cung Quan Lộc,',
    'Khi một trong sáu sao này chỉ ở đối cung mà không ở cung Quan Lộc,'),
    'Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung Quan Lộc, ứng dụng không xét đến;',
    'Sao chỉ ở hai cung tam hợp với cung Quan Lộc: ứng dụng không xét đến;'),
   detailVi:rep(e.detailVi,
    'Câu gốc không nêu điều kiện',
    'Về chữ “Không” ở vế giữa mục Thiên Phủ (nói ở phần loại trừ): chữ ấy được đọc là Địa Không theo khuyến nghị chưa được chủ dự án chấp thuận; theo cách đọc khác là Tuần, Triệt (không vong), Địa Không không được tính ở vế ấy, còn vế “kiến Không Kiếp” vẫn tính Địa Không; cách đọc ấy ứng dụng chưa tính được nên không được dùng. Câu gốc không nêu điều kiện')}),
  rationale:'Recorded rejection of digest 3cfa3ef6 (disputes_and_gaps MEDIUM). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the reading of the bare 空 of 無羊陀火鈴空耗全美 as Địa Không (P2-KONG, KONG-A narrowed) now states the KONG-B alternative required by decision S6 neutrally: the other reading takes it as Tuần/Triệt (空亡), which is not computed and so not used; the effect (under that reading Địa Không is not counted at this mid-entry clause, while the 見空劫平常 limb still counts it) and the recommendation status are stated in detailVi. (2) Closing convention point (1) (reading of 見, 空 and 耗) is now true: the alternative of each of the three is stated above it. To stay within the 4000-character field limit, two exclusionVi sentences are compressed without change of meaning (the opposite-palace sentence refers to "sáu sao này", defined earlier; the tam hợp sentence drops a repeated subject).'},
 {starId:TT,
  patch:e=>({
   // The field is near the 4000-character limit: two sentences are compressed without changing their meaning ("sáu sao này" is
   // defined earlier in the same field); the full có chế reasoning is in detailVi.
   exclusionVi:repAll(rep(rep(rep(rep(e.exclusionVi,
    'Hỏa Tinh, Đà La thì ít con.',
    'Hỏa Tinh, Đà La thì ít con (vế này cần “không có chế”, điều kiện không được thỏa với cặp sao này, xem phần chi tiết).'),
    'ứng dụng chưa xét các điều kiện “tương sinh”, “có chế” của câu này. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi ấy chi phối',
    'ứng dụng chưa xét điều kiện “tương sinh”. Khi một trong sáu sao này ở ngay cung Tử Tức, lời bất lợi “chỉ được một đôi con” của mục Tử Vi chi phối'),
    'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp chỉ ở đối cung mà không ở cung Tử Tức,',
    'Khi một trong sáu sao này chỉ ở đối cung mà không ở cung Tử Tức,'),
    'Sao chỉ ở hai cung tam hợp: khi các sao này chỉ ở hai cung tam hợp với cung Tử Tức, ứng dụng không xét đến;',
    'Sao chỉ ở hai cung tam hợp với cung Tử Tức: ứng dụng không xét đến;'),
    '(chỉ được một đôi con; ít con)','(chỉ được một đôi con)',2),
   detailVi:rep(rep(rep(e.detailVi,
    'Câu mở đầu mục Tử Vi nói về số con khi Tử Vi miếu vượng, với con số khác câu này; theo quy ước của dự án, câu ấy không chi phối cặp sao mà mục Tử Vi có câu riêng, và vế độ sáng của nó chưa được xét, nhưng được nêu rõ ở đây. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này; Tử Vi ở Sửu, Mùi được hai trong ba bảng độ sáng mà dự án đang lưu xếp vào bậc miếu, nên con số ấy có thể được nêu cùng câu này, và các con số không được gộp hay cộng trừ với nhau. Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu và gọi đó là những người con cương cường (“cương cường chi tử”), cùng con số với câu này;',
    'Câu mở đầu mục Tử Vi trong cung Tử Tức (Tử Vi Đẩu Số Toàn Thư, quyển 2) nói về số con khi Tử Vi miếu vượng, với con số khác câu này. Theo quy ước của dự án, câu ấy không chi phối cặp sao mà mục Tử Vi có câu riêng; ứng dụng không xét câu ấy và không xét độ sáng của Tử Vi cho câu ấy, nên con số của câu ấy không được đưa ra cùng lời luận này. Theo cách hiểu khác, câu ấy cũng áp dụng cho cặp sao này khi Tử Vi miếu vượng; ứng dụng chưa xét cách hiểu ấy, nên nó chỉ được nêu ở đây, và các con số không được gộp hay cộng trừ với nhau. Câu mở đầu mục Phá Quân là một câu tùy độ sáng (khi Phá Quân nhập miếu), cùng con số với câu này;'),
    'việc dựa vào các bảng độ sáng chưa được chấp nhận ấy là quy ước của dự án.',
    'việc dựa vào các bảng độ sáng chưa được chấp nhận ấy là quy ước của dự án. Theo cách xếp độ sáng khác, nếu Phá Quân ở Sửu, Mùi được xếp vào bậc miếu, câu mở đầu ấy cũng được nêu cùng lời luận này, không gộp hay cộng trừ.'),
    'nên với cặp sao này vế “không có chế … ít con” có thể không chạm tới lời luận này; lời bất lợi ấy vẫn được nêu ở phần loại trừ, và vế của mục Tử Vi đã loại trừ cùng sáu sao.',
    'và với cặp sao này Tử Vi luôn có mặt trong cung, nên điều kiện “không có chế” không được thỏa và vế “không có chế … ít con” không áp dụng cho lời luận này; việc coi có Tử Vi là có chế là khuyến nghị chưa được chủ dự án chấp thuận. Lời bất lợi ấy vẫn được nêu ở phần loại trừ, và vế “chỉ nhất song” của mục Tử Vi đã loại trừ cùng sáu sao.'),
   // 必然絕祀 is not given verbatim in Hán-Việt: "tất nhiên" with "tuyệt tự" in one sentence is a release prediction finding
   // (CERTAIN_WITH_TOPIC); the text keeps the source strength (tất yếu) and quotes "tất nhiên" in its own sentence, unchanged.
   relationNoticeVi:rep(e.relationNoticeVi,
    'theo cách hiểu khác với quy ước của dự án, câu ấy cũng áp dụng cho cặp sao này.',
    'theo cách hiểu khác với quy ước của dự án, câu ấy cũng áp dụng cho cặp sao này; ứng dụng chưa xét cách hiểu ấy.')}),
  rationale:'Recorded rejection of digest ec395acd (conditional_applicability MEDIUM; provenance_and_rights_constraints MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the Phá Quân tail 少子 is stated as conditional on 無製; under decision S4 (P2-XIANGSHENG-ZHI) Tử Vi present counts as 有製, so the 無製 branch is not met for this pair and "ít con" no longer governs it; the governing adverse reading is attributed to the Tử Vi limb 加羊陀火鈴空劫只一雙 and "ít con" is removed from the opposite-palace and tam phương parentheticals; exclusionVi marks the limb as needing 無製, not met for this pair, and detailVi gives the reasoning and labels the 有製 reading a recommendation not adopted by the owner. To stay within the 4000-character field limit, two exclusionVi sentences are compressed without change of meaning (the opposite-palace sentence refers to "sáu sao này", defined earlier; the tam hợp sentence drops a repeated subject). (2) MEDIUM: the quote and gloss of the unreleased Phá Quân opening 破軍入廟三人，剛強之子 ("cương cường chi tử") are removed; it is only described (brightness-keyed, same count). (3) The SCOPE-1 claim is reworded to be true: the competing Tử Vi opening 紫微廟旺男三女二 is not an encoded alternative; it is attributed and disclosed as not evaluated, and the unverifiable brightness-table claim about Tử Vi is removed. (4) LOW not addressed: 必然絕祀 cannot be given verbatim in Hán-Việt because "tất nhiên" with "tuyệt tự" in one sentence is a release prediction finding (CERTAIN_WITH_TOPIC); the notice keeps the source strength (tất yếu tuyệt tự) and the quoted 必然 / 恐 contrast unchanged. The relation notice now also says the other SCOPE-1 reading of the Tử Vi opening is not evaluated. (5) LOW: the alternative of convention (6) (a grading placing Phá Quân 廟 at Sửu/Mùi shows the same-count opening alongside) is stated.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);if(r.contentDigest!==BASE_DIGEST[x.starId])throw Error('BASE_DIGEST_MOVED '+x.starId);
  const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat()){const f=releasePredictionFindings(t);if(f.length)throw Error('PREDICTION_FINDINGS '+k+' '+JSON.stringify(f));}
  if(/[㐀-鿿]/u.test(JSON.stringify(patch))||/P2-|MDC-|KONG|S4|S6|kích hoạt/u.test(JSON.stringify(editorial)))throw Error('INTERNAL_OR_HAN_TEXT');
  if(x.starId===TT&&/cương cường|ít con; |hai trong ba bảng/u.test(JSON.stringify(editorial)))throw Error('REJECTED_TEXT_REMAINS '+x.starId);
  if(x.starId===QL&&!/Tuần, Triệt/u.test(editorial.exclusionVi))throw Error('KONG_B_MISSING');
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat())if(t.length>4000)throw Error('TEXT_TOO_LONG '+x.starId+' '+k+' '+t.length);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_23_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
