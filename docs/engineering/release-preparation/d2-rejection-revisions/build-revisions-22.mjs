// Builds revisions/REVISIONS-22.json: text-only successors of four batch-F palace units whose digests were REJECTED by independent AI
// editorial review (reports under ai-reviews/, decisions recorded in the AI ledger). Each entry cites its recorded rejection. Drafting
// only: no review, approval or release is written here.
//   P2:pha_quan:tu_tuc:1 at 94e5196d…, P2:pha_quan:tu_tuc:2 at aafde013… (tu-tuc-f-cohort);
//   P2:tham_lang:phu_the:1 at ddf77a5f…, P2:tham_lang:phu_the:2 at a30039c6… (phu-the-f-cohort).
// A v3 text revision (applyV3Revisions) replaces only the editorial text: the definition (condition, exclusion, alternatives, lineage),
// the servedUnder declaration and the polarity are kept byte for byte. No Han characters are added to the edited text.
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-22.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath,releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=22,NAME=`REVISIONS-${N}.json`;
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
const T1='v3u-UDI6cGhhX3F1YW46dHVfdHVjOjE',T2='v3u-UDI6cGhhX3F1YW46dHVfdHVjOjI',P1='v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6MQ',P2='v3u-UDI6dGhhbV9sYW5nOnBodV90aGU6Mg';
const BASE_DIGEST={[T1]:'94e5196d1a63964a36a4b71624e5c0e39f070e4e30b4fd56dc472599c07bda37',[T2]:'aafde013833828f5fc64f44220b9dfb8ea927587bafba16e259a068ceccbec60',
 [P1]:'ddf77a5fd1b303f2308c7f7387ddff416a211e72633f40c2b7285351d4475c9a',[P2]:'a30039c6f8d12edc5e73c93b27afe6273cf25491e83c80a2e8b9dea6ccec4694'};
// Shared Tử Tức pieces.
const HOA_DA='“Hỏa Đà” ở đây được đọc là Hỏa Tinh và Đà La;';
const HOA_DA_ALT='“Hỏa Đà” ở đây được đọc là Hỏa Tinh và Đà La (cách đọc của dự án; cách đọc khác coi đó là chữ chép nhầm của “Hỏa Linh”, và kết quả không đổi vì sáu sát tinh đều được xét);';
const CUONG='Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu,';
const CUONG_NEW='Câu mở đầu mục Phá Quân nói về số con khi Phá Quân nhập miếu và gọi đó là những người con cương cường (“cương cường chi tử”),';
// Phu Thê: the 加羊陀火鈴主生離 limb is not the last clause of the entry (紫微同年長方可對 follows it).
const PT_LEAD_1=['Câu cuối mục: trong mục Tham Lang, sau vế Liêm Trinh, sách ghi','Vế về sát tinh: trong mục Tham Lang, ngay sau vế Liêm Trinh và trước vế Tử Vi (vế cuối của mục), sách ghi'];
const PT_LEAD_2=['Câu cuối mục: ngay sau câu trên, sách ghi','Vế về sát tinh: ngay sau câu trên và trước vế Tử Vi (vế cuối của mục), sách ghi'];
const PT_EX1_ENTRY=['Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây câu được hiểu là áp dụng cho cả mục.',
 'Sách không nói rõ vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây vế ấy được hiểu là áp dụng cho cả mục, kể cả câu mở đầu, và đó là quy ước của dự án. Vế ấy không đứng ở cuối mục: sau nó còn vế Tử Vi, và điều này nghiêng về cách hiểu rằng vế ấy chỉ gắn với vế Liêm Trinh đứng ngay trước.'];
const PT_EX1_ADJ=['Sách không nói rõ câu cuối mục áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; vì câu ấy đứng ngay sau lời luận này, theo cả hai cách hiểu nó đều gắn với lời luận này.',
 'Sách không nói rõ vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; vế ấy không đứng ở cuối mục (sau nó còn vế Tử Vi), nhưng vì nó đứng ngay sau lời luận này, theo cả hai cách hiểu nó đều gắn với lời luận này.'];
const PT_REST=s=>{s=s.replaceAll('câu cuối mục ở trên','vế về sát tinh nói trên');return repAll(s,'câu cuối mục','vế về sát tinh nói trên',s.split('câu cuối mục').length-1);};
const EDITS=[
 {starId:T1,
  patch:e=>({
   exclusionVi:rep(repAll(e.exclusionVi,'(ít con; chỉ được một đôi; không có con)','(ít con; chỉ được một đôi)',2),HOA_DA,HOA_DA_ALT),
   detailVi:rep(rep(e.detailVi,CUONG,CUONG_NEW),'Câu gốc không nêu điều kiện','Theo khuyến nghị về chữ “có chế” ở câu cuối mục Phá Quân, có Tử Vi, Thiên Phủ hoặc Thiên Lương trong cung là có chế, nên với cặp sao này vế “không có chế … ít con” có thể không chạm tới lời luận này; lời bất lợi ấy vẫn được nêu ở phần loại trừ, và câu của mục Tử Vi đã loại trừ cùng sáu sao. Sau câu “chỉ nhất song”, mục Tử Vi còn ghi “bất nhiên thiên thất sinh giả đa, hoặc chiêu tự tử cư trưởng”, tức nếu không thì con do vợ lẽ sinh ra nhiều, hoặc nhận con nuôi làm con trưởng; sách không nói rõ vế này gắn với vế nào, nên vế này chưa được xét, nhưng được nêu rõ ở đây. Câu gốc không nêu điều kiện')}),
  rationale:'Recorded rejection of digest 94e5196d (source_fidelity / polarity_preservation MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: "không có con" is removed from both wider-zone parentheticals: the tails cited for this pair give only 少子 (J2:622) and 只一雙 (J2:605). (2) LOW: the J2:605 continuation 不然偏室生者多，或招祀子居長 is paraphrased and disclosed as not evaluated. (3) LOW: the host opening\'s 剛強之子 is named. (4) LOW: the 火陀 reading is attributed as a project reading with its alternative (火鈴). (5) LOW: under P2-XIANGSHENG-ZHI Tử Vi counts as 有製, so the 無製…少子 limb may not reach this pair; disclosed.'},
 {starId:T2,
  patch:e=>({
   exclusionVi:rep(rep(repAll(e.exclusionVi,'(ít con; chỉ được một đôi; không có con)','(ít con; không có con)',2),
    HOA_DA,HOA_DA_ALT),
    'thì chủ cô, gặp thêm','thì chủ cô (cô quạnh, hiếm con), gặp thêm'),
   detailVi:rep(rep(rep(e.detailVi,CUONG,CUONG_NEW),
    'nên vế ấy không làm lời luận này thay đổi.',
    'nên vế ấy không làm lời luận này thay đổi; việc dựa vào các bảng độ sáng chưa được chấp nhận ấy là quy ước của dự án.'),
    'Câu mở đầu mục Liêm Trinh nói chung về số con, cùng con số với câu này.',
    'Câu mở đầu mục Liêm Trinh nói chung về số con, cùng con số với câu này. Việc coi câu mở đầu của mỗi mục là lời luận riêng, không chi phối câu riêng của cặp sao, là quy ước của dự án; theo cách hiểu khác, câu mở đầu cũng áp dụng cho cặp sao này: câu mở đầu mục Liêm Trinh cho cùng con số, còn câu mở đầu mục Phá Quân gắn với việc nhập miếu như nói trên, và các con số không được gộp hay cộng trừ với nhau.'),
   relationNoticeVi:rep(e.relationNoticeVi,'Mục Liêm Trinh trong cung Tử Tức cũng có câu về cặp sao này, cùng chiều;',
    'Mục Liêm Trinh trong cung Tử Tức cũng có câu về cặp sao này theo cách đọc danh sách nói ở phần loại trừ, với lời luận bất lợi hơn (chủ cô, tức cô quạnh, hiếm con);')}),
  rationale:'Recorded rejection of digest aafde013 (source_fidelity MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: "chỉ được một đôi" (the Tử Vi tail of J2:605, which does not govern this pair) is removed from both wider-zone parentheticals; the cited tails give 少子 (J2:622) and 全無 (J2:612). (2) LOW: the alternative of convention (6) (the openings also apply to the pair) and of the 火陀 reading are now stated. (3) LOW: 剛強之子 is named. (4) LOW: "cùng chiều" replaced by the stronger adverse 主孤, glossed. (5) LOW: the brightness-table reasoning is labelled a project convention.'},
 {starId:P1,
  patch:e=>({
   exclusionVi:PT_REST(rep(rep(e.exclusionVi,...PT_LEAD_1),...PT_EX1_ENTRY))}),
  rationale:'Recorded rejection of digest ddf77a5f (source_fidelity MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the limb 加羊陀火鈴主生離 is no longer called the last sentence of the entry: it is described by its position (right after the Liêm Trinh clause, before the final Tử Vi clause 紫微同年長方可對), the entry-wide reading stays labelled as a project convention, and the reader is told that the following Tử Vi clause favours the pair-level reading. Every later "câu cuối mục" reference, including closing point (2), now names the limb.'},
 {starId:P2,
  patch:e=>({
   exclusionVi:rep(PT_REST(rep(rep(e.exclusionVi,...PT_LEAD_2),...PT_EX1_ADJ)),
    'không chi phối câu riêng của cặp sao.',
    'không chi phối câu riêng của cặp sao; (5) việc dựa vào các bảng độ sáng mà dự án đang lưu để coi vế “nhập miếu nghi trì thú” không ứng ở Tỵ, Hợi.'),
   detailVi:rep(rep(e.detailVi,
    'Câu mở đầu mục Tham Lang là lời luận riêng dành cho Tham Lang đứng một mình, và vế',
    'Theo quy ước của dự án, câu mở đầu mục Tham Lang là lời luận riêng dành cho Tham Lang đứng một mình. Theo cách hiểu khác, câu mở đầu ấy, một lời luận bất lợi về đường vợ chồng, cũng áp dụng khi Tham Lang đồng cung Liêm Trinh; khi đó lời bất lợi ấy được nêu cùng lời luận này, không gộp hay cộng trừ. Vế'),
    'nên vế ấy không làm lời luận này thay đổi.',
    'nên vế ấy không làm lời luận này thay đổi; việc dựa vào các bảng độ sáng chưa được chấp nhận ấy là quy ước của dự án.'),
   relationNoticeVi:rep(e.relationNoticeVi,'Lời luận này thuộc mục Tham Lang.',
    'Lời luận này thuộc mục Tham Lang. Sách không nói rõ câu mở đầu mục Tham Lang, một lời luận bất lợi, có còn áp dụng khi Tham Lang đồng cung Liêm Trinh hay không; theo cách hiểu khác với quy ước của dự án, câu ấy cũng áp dụng cho cặp sao này.')}),
  rationale:'Recorded rejection of digest a30039c6 (disputes_and_gaps MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the alternative of convention point (4) is now stated (under the other SCOPE-1 readings the entry\'s unfavourable opening also applies to this pair; the opening is not quoted, only its polarity named) in detailVi and relationNoticeVi, and the solo-only reading is labelled a project convention. (2) LOW: the limb 加羊陀火鈴主生離 is no longer called the last sentence of the entry. (3) LOW: the brightness-table reasoning for Tỵ/Hợi is labelled a project convention and added to the closing list.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);if(r.contentDigest!==BASE_DIGEST[x.starId])throw Error('BASE_DIGEST_MOVED '+x.starId);
  const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat()){const f=releasePredictionFindings(t);if(f.length)throw Error('PREDICTION_FINDINGS '+k+' '+JSON.stringify(f));}
  if(/[㐀-鿿]/u.test(JSON.stringify(patch))||/P2-|MDC-|kích hoạt/u.test(JSON.stringify(editorial)))throw Error('INTERNAL_OR_HAN_TEXT');
  if(/câu cuối mục/u.test(JSON.stringify(editorial))&&[P1,P2].includes(x.starId))throw Error('LAST_CLAUSE_LABEL '+x.starId);
  if(Object.values(editorial).flat().some(t=>t.length>4000))throw Error('TEXT_TOO_LONG '+x.starId);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_22_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
