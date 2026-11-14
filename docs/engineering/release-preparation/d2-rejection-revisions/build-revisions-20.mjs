// Builds revisions/REVISIONS-20.json: the text-only successor of P2:thien_dong:phu_the:1 at its same-ID SOURCE successor digest a30ebd31…
// (phu-the-d2-r2-cohort, V3_PALACE_SOURCE_SUCCESSORS), whose independent AI editorial review REJECTED it (report under ai-reviews/,
// decision recorded in the AI ledger). It cites that recorded rejection. Drafting only: no review, approval or release is written here.
//
// A v3 text revision (applyV3Revisions) replaces only the editorial text: the definition (condition, exclusion, lineage, supersedes) and
// the servedUnder declaration (MDC-P2SETS/1#P2-SISHA, AUTHORITY_V2 citation) are kept byte for byte, and so is the favourable polarity.
// Fixes: no internal decision code or activation/gating status in public text; no quoted or glossed peer pair clause; SCOPE-1 disclosed
// as open (the solo scope is the app's conservative convention, with the 亦 of the Cự Môn pair clause named); the LOW findings.
// No Han characters are added to the edited text.
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-20.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath,releasePredictionFindings} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=20,NAME=`REVISIONS-${N}.json`;
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/'+NAME;
// Base = the effective packet under every revision file numbered below this one, so later files never move the base.
const earlier=Object.fromEntries(Object.entries(readRevisions(V3_LIBRARY,ROOT)).filter(([k])=>revisionFileNumber(k.split('/').pop())<N));
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set, which already holds decisions of this file digests.
const inputs=readV3Inputs(V3_LIBRARY,ROOT,{revisions:earlier,gateRevisions:readRevisions(V3_LIBRARY,ROOT)});
if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const base=JSON.parse(inputs.packet);
const rec=id=>base.records.find(r=>r.starId===id);
const PT='v3u-UDI6dGhpZW5fZG9uZzpwaHVfdGhlOjE';
const BASE_DIGEST={[PT]:'a30ebd31769d32e4144344f38a747a5e68fbb467f17c30017f9c7aa3e0a05548'};
const SCOPE='Lời luận nói về đường vợ chồng, hôn nhân (cung Phu Thê); không mở rộng thành lời khẳng định cho toàn bộ lá số.';
const EDITS=[
 {starId:PT,
  patch:()=>({
   paragraphs:['Toàn Thư luận Thiên Đồng ở cung Phu Thê: “trì thú giai lão, phu nghi trưởng thê nghi thiếu”, tức lấy vợ muộn, vợ chồng sống với nhau đến già; người chồng nên lớn tuổi hơn, người vợ nên ít tuổi hơn.'],
   conditionVi:'Thiên Đồng ở cung Phu Thê và là chính tinh duy nhất trong cung. Khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương, mục Thiên Đồng có câu riêng cho từng cặp. '
    +'Sách không nói rõ khi ấy câu mở đầu này có còn áp dụng hay không. Có cách hiểu cho rằng câu riêng của cặp sao thay cho câu mở đầu; câu riêng về Cự Môn lại dùng chữ “diệc” (cũng), nên cũng có cách hiểu cho rằng câu mở đầu vẫn áp dụng cùng câu riêng. '
    +'Vì vấn đề này chưa được quyết định, ứng dụng theo quy ước thận trọng: chỉ đưa ra lời luận khi Thiên Đồng đứng một mình. '+SCOPE,
   exclusionVi:'Các sao dưới đây được xét khi chúng ở ngay cung Phu Thê, trừ khi có nói khác. '
    +'Tứ sát: ngay sau câu mở đầu, sách ghi “gia tứ sát khiếm hòa sinh ly”: gặp tứ sát thì vợ chồng thiếu hòa thuận, sinh ly (chia lìa khi còn sống). Tứ sát ở đây được hiểu là đúng bốn sao Kình Dương, Đà La, Hỏa Tinh và Linh Tinh. Khi ít nhất một trong bốn sao ấy ở cung Phu Thê, lời luận cát lợi này không áp dụng; số sao gặp phải không làm lời luận nặng hay nhẹ hơn. '
    +'Sao chỉ ở cung đối diện hoặc tam phương: khi một trong bốn sao ấy không ở cung Phu Thê mà chỉ ở cung đối diện hoặc ở hai cung tam hợp, sách không nói rõ có tính đến hay không, nên lời luận không được đưa ra và việc này được nêu rõ, không bị bỏ qua. '
    +'Địa Không, Địa Kiếp, Hóa Kỵ và các “chư sát” khác không thuộc nhóm tứ sát của câu này; Địa Không và Địa Kiếp chỉ được xét qua câu của Văn Xương và câu của Tả Phù, Hữu Bật nêu dưới đây. '
    +'Sao phụ có câu riêng chưa xác định được: khi Văn Xương, Văn Khúc hoặc Lộc Tồn ở cung Phu Thê, lời luận không được đưa ra, vì câu của sao ấy trong cùng phần Phu Thê có điều kiện chưa xác định được: Văn Xương gắn với việc sao ở hãm địa, mà độ sáng chưa có bảng được chấp nhận; Văn Khúc nhắc đến “kỵ tinh” và “tương sinh”; Lộc Tồn nhắc đến “tiệt lộ không vong” và “tương sinh”. Kình Dương, Đà La, Hỏa Tinh, Linh Tinh cũng có câu riêng gắn với miếu địa hay hãm địa. '
    +'Văn Xương gặp sát tinh: câu của Văn Xương còn có vế “gia Dương Đà Hỏa Linh Không Kiếp thâm kỵ”: Văn Xương gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì rất xấu. Khi Văn Xương cùng ít nhất một trong sáu sao ấy ở cung Phu Thê, dù Văn Xương ở độ sáng nào, lời luận không được đưa ra; mức nặng nhẹ của vế này so với vế hãm địa chưa được xác định, nên ứng dụng không kết luận thay sách. '
    +'Tả Phù, Hữu Bật: câu của Tả Phù, Hữu Bật (“giai lão”) cùng chiều với lời luận này, nhưng còn có vế khi gặp các sát tinh, kể cả Địa Không, Địa Kiếp; khi Tả Phù hoặc Hữu Bật cùng Địa Không hoặc Địa Kiếp ở cung Phu Thê, lời luận không được đưa ra.',
   detailVi:'Câu “Thiên Đồng trì thú giai lão, phu nghi trưởng thê nghi thiếu” là câu mở đầu mục Thiên Đồng trong phần Phu Thê: “trì thú” là lấy vợ muộn, “giai lão” là sống với nhau đến già. '
    +'Vế đi liền sau, “gia tứ sát khiếm hòa sinh ly”, là lời luận bất lợi của sách cổ; lời luận ấy không bị bỏ đi hay làm nhẹ, cũng không được cộng trừ với lời luận cát lợi này, và không phải lời đoán chắc chắn về chuyện chia lìa. '
    +'Mục Thiên Đồng còn có câu riêng khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương; đó là những lời luận riêng, không được gộp vào lời luận này. '
    +'Câu “thâm kỵ” của Văn Xương là lời luận bất lợi riêng của mục Văn Xương, không được gộp hay cộng trừ với lời luận này; ở đây nó chỉ là lý do lời luận này không được đưa ra khi điều kiện của câu ấy có thể xảy ra. '
    +'Cách hiểu nhóm “tứ sát” là đúng bốn sao, việc chỉ xét các sao ở ngay cung Phu Thê và việc chỉ đưa ra lời luận khi Thiên Đồng đứng một mình là quy ước của dự án do AI đề xuất, không phải lời của sách và chưa được chủ dự án chấp thuận. '
    +'Câu gốc không nêu điều kiện về giới tính, độ sáng hay Tứ Hóa.',
   relationNoticeVi:'Lời luận này chỉ được đưa ra khi Thiên Đồng đứng một mình ở Phu Thê. Đó là quy ước thận trọng của ứng dụng: việc câu mở đầu có còn áp dụng khi Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương hay không vẫn chưa được quyết định. Các câu riêng về cặp sao không được gộp hay cộng trừ với lời luận này.'}),
  rationale:'Recorded rejection of the source-successor digest a30ebd31 (disputes_and_gaps, unsupported_assertions and provenance_and_rights_constraints MEDIUM; LOW findings). Text only: definition, exclusion arms, polarity and servedUnder are unchanged. (1) MEDIUM: the internal decision code and its activation status ("P2-SISHA ... chưa được kích hoạt", "khi chưa kích hoạt, lời luận này không được hiển thị") are removed; the four-star reading of tứ sát is stated in plain Vietnamese and attributed as an AI-proposed project convention. (2) MEDIUM: the quoted and glossed peer pair clauses (Cự Môn, Thái Âm, Thiên Lương) are removed from the source explanation; only their existence as separate readings is named. (3) MEDIUM: SCOPE-1 is disclosed as open: the solo scope is the app\'s conservative convention; one reading lets the pair clause replace the opening, and the "diệc" (cũng) of the Cự Môn pair clause supports the reading that the opening still applies. (4) LOW: trì thú giai lão is rendered as juxtaposition, not if-then advice; the sinh ly gloss is no longer hedged (the certainty caveat stays in the source explanation and caution); the Không/Kiếp sentence now says they are outside tứ sát and are considered only through the Văn Xương and Tả Phù/Hữu Bật clauses; the exclusion text is split into labelled parts.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);if(r.contentDigest!==BASE_DIGEST[x.starId])throw Error('BASE_DIGEST_MOVED '+x.starId);
  const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  for(const [k,v] of Object.entries(editorial)){const f=releasePredictionFindings(v);if(f.length)throw Error('PREDICTION_FINDINGS '+k+' '+JSON.stringify(f));}
  if(/[㐀-鿿]/u.test(JSON.stringify(patch))||/P2-|MDC-|kích hoạt/u.test(JSON.stringify(editorial)))throw Error('INTERNAL_OR_HAN_TEXT');
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_20_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
