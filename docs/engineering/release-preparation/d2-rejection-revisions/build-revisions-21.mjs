// Builds revisions/REVISIONS-21.json: text-only successors of two batch-E r2 palace units whose same-ID SOURCE successor digests were
// REJECTED by independent AI editorial review (reports under ai-reviews/, decisions recorded in the AI ledger). Each entry cites its
// recorded rejection. Drafting only: no review, approval or release is written here.
//   P2:vu_khuc:dien_trach:3 at 594d7ccd… (dien-trach-e-r2-vk3-cohort) and P2:liem_trinh:huynh_de:3 at 64ed993e… (huynh-de-e-r2-lt3-cohort).
// A v3 text revision (applyV3Revisions) replaces only the editorial text: the definition (condition, exclusion, alternatives, lineage,
// supersedes), the servedUnder declaration and the polarity are kept byte for byte. No Han characters are added to the edited text.
// Engine fact used in (2): over every real cast of a 1960-2010 grid (every day, every even hour, both genders), Tả Phù never shares
// Huynh Đệ with Văn Xương or Văn Khúc while Liêm Trinh and Thiên Phủ hold it (5208 such charts, 440 with Tả Phù, 0 with both).
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-21.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath,releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=21,NAME=`REVISIONS-${N}.json`;
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/'+NAME;
// Base = the effective packet under every revision file numbered below this one, so later files never move the base.
const earlier=Object.fromEntries(Object.entries(readRevisions(V3_LIBRARY,ROOT)).filter(([k])=>revisionFileNumber(k.split('/').pop())<N));
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set, which already holds decisions of this file digests.
const inputs=readV3Inputs(V3_LIBRARY,ROOT,{revisions:earlier,gateRevisions:readRevisions(V3_LIBRARY,ROOT)});
if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const base=JSON.parse(inputs.packet);
const rec=id=>base.records.find(r=>r.starId===id);
const rep=(s,from,to)=>{if(!s.includes(from))throw Error('PATCH_ANCHOR_MISSING '+from.slice(0,60));return s.replace(from,to);};
const DT='v3u-UDI6dnVfa2h1YzpkaWVuX3RyYWNoOjM',HD='v3u-UDI6bGllbV90cmluaDpodXluaF9kZToz';
const BASE_DIGEST={[DT]:'594d7ccdf4f6fa4d726e9c0a7f89a3eaffad0b3a70df16d68812f48894463599',[HD]:'64ed993e5597331b23d5a6b7e9f43eebdf6215245cb0acee22ea34b0b8070167'};
const NOT_EVALUATED=s=>s.replaceAll('không được xét ở đây và không bị bỏ qua','không được xét ở đây, nhưng được nêu ra để người đọc biết');
const EDITS=[
 {starId:DT,
  patch:e=>({
   exclusionVi:rep(rep(rep(rep(e.exclusionVi,
    'Đà La: mục Đà La trong cùng phần Điền Trạch luận là rời bỏ tổ nghiệp, vất vả qua ngày; khi Đà La ở cung Điền Trạch, lời bất lợi ấy chi phối và lời luận trên không áp dụng.',
    'Đà La: mục Đà La trong cùng phần Điền Trạch luận là rời bỏ tổ nghiệp, vất vả qua ngày. Sách không nói câu của mục Đà La hay câu trên của mục Vũ Khúc chi phối. Theo quy ước của dự án, khi Đà La ở cung Điền Trạch, lời bất lợi của mục Đà La được coi là chi phối và lời luận trên không được đưa ra. Có cách hiểu khác cho rằng cả hai lời luận cùng được nêu ra, mỗi lời theo mục của nó; theo cách hiểu ấy, lời luận trên vẫn được đưa ra cùng lời bất lợi của mục Đà La, và điều này cũng áp dụng cho Kình Dương và các sao phụ nêu dưới đây.'),
    'Kình Dương: mục Kình Dương trong cùng phần có lời luận tùy độ sáng (có vế bất lợi khi ở đất hãm), mà độ sáng chưa có bảng được chấp nhận,',
    'Kình Dương: mục Kình Dương trong cùng phần có lời luận tùy độ sáng: ở đất miếu thì trước phá sau thành, ở đất hãm mà gặp Địa Không, Địa Kiếp thì rời bỏ tổ nghiệp; độ sáng chưa có bảng được chấp nhận,'),
    'nên khi chúng chỉ ở đối cung, lời luận được giữ lại chỉ để thận trọng.',
    'nên khi chúng chỉ ở đối cung, lời luận vẫn không được đưa ra, chỉ để thận trọng.'),
    'Cách đọc chữ “kiến”, cách đọc câu cuối mục và việc chỉ xét các sao ở ngay cung Điền Trạch và ở đối cung, không xét hai cung tam hợp, là quy ước',
    'Cách đọc chữ “kiến”, cách đọc câu cuối mục, việc coi lời luận của mục Đà La (và của Kình Dương, các sao phụ nêu trên) là chi phối thay vì nêu cả hai, và việc chỉ xét các sao ở ngay cung Điền Trạch và ở đối cung, không xét hai cung tam hợp, là quy ước'),
   detailVi:NOT_EVALUATED(e.detailVi),
   relationNoticeVi:NOT_EVALUATED(e.relationNoticeVi)}),
  rationale:'Recorded rejection of the source-successor digest 594d7ccd (disputes_and_gaps MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: the Đà La precedence is a project convention (CO-1 node $.items[2], PROJECT_CONVENTION) with the encoded REPORT_BOTH alternative; exclusionVi now labels it as the project convention, states that the book names no precedence, discloses the report-both reading (both readings shown, also for Kình Dương and the supporting stars of the same arm), and adds it to the closing list of AI-proposed project conventions. (2) LOW: "giữ lại chỉ để thận trọng" (opposite-palace Kình Dương / Đà La) now says the reading is still not given. (3) LOW: "không được xét ở đây và không bị bỏ qua" is reworded as "not evaluated here, but stated for the reader" in detailVi and relationNoticeVi. (4) LOW: the Kình Dương J2:784 limbs are described as written (miếu: trước phá sau thành; hãm with Không/Kiếp: rời bỏ tổ nghiệp).'},
 {starId:HD,
  patch:e=>({
   exclusionVi:rep(rep(rep(rep(rep(e.exclusionVi,
    'Theo cách hiểu tính cả đối cung, lời bất lợi “hữu khắc thả bất hòa” (có hình khắc và không hòa thuận) của câu cuối mục sẽ áp dụng. Sao chỉ ở hai cung tam hợp:',
    'Theo cách hiểu tính cả đối cung, lời bất lợi “hữu khắc thả bất hòa” (có hình khắc và không hòa thuận) của câu cuối mục sẽ áp dụng; theo cách hiểu chỉ xét các sao ở ngay cung Huynh Đệ, lời luận trên vẫn có thể được đưa ra. Sao chỉ ở hai cung tam hợp:'),
    'mục Hữu Bật trong cùng phần có câu riêng về số anh chị em khi Hữu Bật đồng cung Thiên Phủ và Văn Xương, Văn Khúc, khác với câu trên,',
    'mục Hữu Bật trong cùng phần có câu riêng về số anh chị em khi Hữu Bật đồng cung các sao được kể là Thiên Phủ, Thiên Tướng, Tử Vi, Văn Xương, Văn Khúc, khác với câu trên,'),
    'nên khi Hữu Bật ở cung Huynh Đệ, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau.',
    'nên theo quy ước của dự án, khi Hữu Bật ở cung Huynh Đệ, lời luận không được đưa ra, và các con số không được gộp hay cộng trừ với nhau; có cách hiểu khác nêu cả hai câu cùng nhau, mỗi câu theo mục của nó, và theo cách hiểu ấy lời luận trên vẫn được đưa ra cùng câu của mục Hữu Bật.'),
    'mục Tả Phù còn có một vế cho con số khác khi đồng cung một sao được chép là “Thiên Đồng” cùng Văn Xương, Văn Khúc (chữ ấy cũng có thể là chép tắt tên một sao khác), vế này không đặt ra khi Liêm Trinh và Thiên Phủ thủ cung theo cách đọc chữ là Thiên Đồng;',
    'mục Tả Phù còn có một vế cho con số khác, nhiều hơn, khi Tả Phù đồng cung một sao được chép là “Thiên Đồng” cùng Văn Xương, Văn Khúc. Ở đây chữ ấy được đọc là Thiên Đồng; đó là cách đọc của dự án, và theo cách đọc ấy vế này không đặt ra khi Liêm Trinh và Thiên Phủ thủ cung. Chữ ấy cũng có thể là chép tắt tên một sao khác: nếu đó là Thiên Phủ, thì khi Tả Phù cùng Văn Xương hoặc Văn Khúc ở cung Huynh Đệ có Liêm Trinh và Thiên Phủ, vế ấy cho con số khác với câu trên và hai câu mâu thuẫn nhau; ứng dụng không xét trường hợp ấy. Theo cách an sao của ứng dụng, Tả Phù không gặp Văn Xương hay Văn Khúc ở cung Huynh Đệ khi Liêm Trinh và Thiên Phủ thủ cung, nên trường hợp ấy không xảy ra trên lá số;'),
    'Cách đọc chữ “kiến”, cách đọc câu cuối mục và việc chỉ xét các sao ở ngay cung Huynh Đệ và ở đối cung, không xét hai cung tam hợp, là quy ước',
    'Cách đọc chữ “kiến”, cách đọc câu cuối mục, cách hiểu chữ “gia” là chỉ cần một trong bốn sao, cách đọc chữ “Thiên Đồng” trong mục Tả Phù, việc không đưa ra lời luận khi có Hữu Bật thay vì nêu cả hai câu, và việc chỉ xét các sao ở ngay cung Huynh Đệ và ở đối cung, không xét hai cung tam hợp, là quy ước'),
   detailVi:NOT_EVALUATED(rep(e.detailVi,'“gia” là có thêm, và chỉ cần một trong bốn sao Tả Phù, Hữu Bật, Văn Xương, Văn Khúc;','“gia” là có thêm; ở đây câu được hiểu là chỉ cần một trong bốn sao Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, đó là cách đọc của dự án vì sách không nói rõ;')),
   relationNoticeVi:rep(e.relationNoticeVi,'Lời luận này thuộc mục Liêm Trinh.',
    'Lời luận này thuộc mục Liêm Trinh. Sách không nói rõ khi Liêm Trinh đồng cung Thiên Phủ thì câu mở đầu của mục Liêm Trinh có còn áp dụng cùng câu riêng của cặp sao hay không; câu mở đầu ấy gắn với độ sáng nên không được xét ở đây. Câu mở đầu của mục Thiên Phủ cũng là lời luận riêng của mục ấy.')}),
  rationale:'Recorded rejection of the source-successor digest 64ed993e (disputes_and_gaps MEDIUM; LOW findings). Text only: definition, exclusion arms, alternatives, polarity and servedUnder are unchanged. (1) MEDIUM: J2:569 左輔…同天同昌曲有四五人: the Thiên Đồng reading of 天同 is now attributed as the project reading and listed among the project conventions; the text discloses that if the word abbreviates Thiên Phủ, Tả Phù with Văn Xương or Văn Khúc on a Liêm Trinh + Thiên Phủ chart would carry a conflicting count, that the app does not evaluate that case, and, verified on real engine casts (1960-2010 grid, every day, even hours, both genders: 5208 Liêm Trinh + Thiên Phủ Huynh Đệ charts, 440 with Tả Phù, none also with Văn Xương or Văn Khúc), that the case does not occur on the app\'s placement. (2) LOW: the disjunctive reading of 加左右昌曲 is attributed as a project reading. (3) LOW: the open SCOPE-1 question (whether the host opening co-applies beside the pair clause) is named in relationNoticeVi, and the co-host Thiên Phủ opening is named as its own reading. (4) LOW: the HOST_ONLY (opposite palace) and REPORT_BOTH (Hữu Bật) alternatives are disclosed with their consequence. (5) LOW: the J2:570 list is no longer narrowed. (6) "không được xét ở đây và không bị bỏ qua" reworded in detailVi.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);if(r.contentDigest!==BASE_DIGEST[x.starId])throw Error('BASE_DIGEST_MOVED '+x.starId);
  const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  for(const [k,v] of Object.entries(editorial))for(const t of [v].flat()){const f=releasePredictionFindings(t);if(f.length)throw Error('PREDICTION_FINDINGS '+k+' '+JSON.stringify(f));}
  if(/[㐀-鿿]/u.test(JSON.stringify(patch))||/P2-|MDC-|kích hoạt/u.test(JSON.stringify(editorial)))throw Error('INTERNAL_OR_HAN_TEXT');
  if(Object.values(editorial).flat().some(t=>t.length>4000))throw Error('TEXT_TOO_LONG '+x.starId);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_21_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
