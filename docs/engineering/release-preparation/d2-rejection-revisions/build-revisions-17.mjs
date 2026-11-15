// Builds revisions/REVISIONS-17.json: the text-only successor of P2:thien_tuong:huynh_de:1 whose REVISIONS-16 digest (r1, d7cfbc78…)
// was REJECTED by independent AI editorial review (report under ai-reviews/, decision recorded in the AI ledger). It cites that recorded
// rejection. Drafting only: no review, approval or release decision is written here.
//
// Mechanism: a v3 revision (applyV3Revisions, b3.v3-editorial-revisions/1) replaces the editorial text only. The record keeps its
// definition (conditions, exclusions, lineage) and its servedUnder declaration byte for byte. The rejection's MEDIUM finding is therefore
// fixed by DISCLOSURE (one of the two fixes the report names): Địa Không / Địa Kiếp found only in the opposite palace are not evaluated
// against the J2:564 end tail, and the public text now says so and names the adverse reading. Encoding that case as UNRESOLVED needs a
// definition change, i.e. a same-ID source successor of the frozen huynh-de d2 unit; the palace-family loader has no successor path
// (only Quan Lộc has one), so that is not attempted here.
//   node docs/engineering/release-preparation/d2-rejection-revisions/build-revisions-17.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {revisionFileNumber} from '../../../../backend/src/knowledge/stars/recordRevisions.js';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const N=17,NAME=`REVISIONS-${N}.json`;
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/'+NAME;
// Base = the effective packet under every revision file numbered below this one, so later files never move the base.
const earlier=Object.fromEntries(Object.entries(readRevisions(V3_LIBRARY,ROOT)).filter(([k])=>revisionFileNumber(k.split('/').pop())<N));
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set, which already holds decisions of this file digests.
const inputs=readV3Inputs(V3_LIBRARY,ROOT,{revisions:earlier,gateRevisions:readRevisions(V3_LIBRARY,ROOT)});
if(inputs.revisionProblem)throw Error(inputs.revisionProblem);
const base=JSON.parse(inputs.packet);
const rec=id=>base.records.find(r=>r.starId===id);
const rep=(s,from,to)=>{if(!s.includes(from))throw Error('PATCH_ANCHOR_MISSING '+from.slice(0,60));return s.replace(from,to);};
const EDITS=[
 {starId:'v3u-UDI6dGhpZW5fdHVvbmc6aHV5bmhfZGU6MQ',
  patch:e=>({
   paragraphs:[rep(e.paragraphs[0],'anh chị em hòa bình, có hai ba người.','anh chị em êm thuận, có hai ba người.')],
   exclusionVi:'Khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (tứ sát) ở ngay cung Huynh Đệ, câu “kiến sát toàn vô” (không có anh chị em nào) được áp dụng thay cho lời luận hai ba người. Khi một sao tứ sát chỉ ở cung xung chiếu (đối cung), sách không nói rõ chữ “kiến” có gồm đối cung hay không, nên lời luận không được đưa ra và sao ấy được nêu ra, không bị bỏ qua. Khi Kiếp Sát ở cung Huynh Đệ, chưa xác định được chữ “sát” có gồm sao này hay không, nên lời luận cũng không được đưa ra. Cách đọc chữ “sát” là Thất Sát không đặt ra ở đây, vì Thất Sát là chính tinh nên không thể có mặt khi Thiên Tướng đứng một mình ở cung Huynh Đệ. '
    +'Cuối mục, ngay sau vế Liêm Trinh đồng cung, sách còn ghi “kiến Dương Đà Hỏa Linh Không Kiếp cô đơn”: gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp thì đương số cô đơn, tức lẻ loi, ít hoặc không có anh chị em. Sách không nói rõ câu cuối mục này áp dụng cho cả mục Thiên Tướng hay chỉ cho vế Liêm Trinh đứng ngay trước; ở đây câu được hiểu là áp dụng cho cả mục, kể cả câu mở đầu, và có cách hiểu khác cho rằng nó chỉ gắn với vế Liêm Trinh, hoặc không tác động đến câu mở đầu. Theo cách hiểu được dùng ở đây, khi Địa Không hoặc Địa Kiếp ở cung Huynh Đệ thì lời “cô đơn” này chi phối và lời luận hai ba người không áp dụng; nếu chữ “sát” được hiểu là gồm cả Không Kiếp thì câu “kiến sát toàn vô” cũng được tính, và hai lời bất lợi ấy được nêu cùng nhau. '
    +'Khi Địa Không hoặc Địa Kiếp chỉ ở cung xung chiếu (đối cung) mà không ở cung Huynh Đệ, sách cũng không nói rõ chữ “kiến” của câu cuối mục có gồm đối cung hay không. Trường hợp này chưa được xét: ứng dụng chỉ xét Địa Không, Địa Kiếp ở ngay cung Huynh Đệ đối với câu cuối mục, nên khi chúng chỉ ở đối cung, lời luận hai ba người vẫn có thể được đưa ra. Theo cách hiểu tính cả đối cung, lời bất lợi “cô đơn” (lẻ loi, ít hoặc không có anh chị em) sẽ áp dụng thay cho lời luận ấy; lời bất lợi này được nêu ra ở đây, không bị bỏ qua. '
    +'Khi tứ sát ở cung Huynh Đệ, sách cho hai lời bất lợi khác nhau về mức độ: “toàn vô” (không có anh chị em nào) ở câu Thiên Tướng và “cô đơn” (lẻ loi, ít hoặc không có anh chị em) ở câu cuối mục. Sách không nói lời nào chi phối; ở đây cả hai lời được nêu ra, không lời nào bị bỏ qua, và lời luận hai ba người không áp dụng. Ngoài hai lời ấy, trong cùng phần Huynh Đệ các sát tinh còn có mục riêng với lời luận tùy độ sáng, chẳng hạn mục ghi “Dương Linh” (theo bản chép) nói khắc hại, vào miếu thì một người, thêm nhiều cát tinh thì có hai ba người, hãm địa thì không có ai. Đó là lời luận riêng của từng sát tinh, được trình bày riêng theo sao ấy, không gộp hay cộng trừ với lời luận này. '
    +'Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Huynh Đệ, các mục của những sao này có lời luận riêng về anh chị em (có câu tùy độ sáng, có câu nói “kiến sát” mà không rõ sao nào), nên lời luận không được đưa ra. Cách đọc chữ “sát” và chữ “kiến” ở đây là khuyến nghị do AI đề xuất, chưa được chủ dự án chấp thuận; các cách đọc khác được nêu ở phần giải thích nguồn.',
   detailVi:rep(rep(e.detailVi,'“hòa bình” ở đây được hiểu là anh chị em êm thuận, không phải mức sáng “bình” của sao; “kiến sát” là gặp sát tinh; “toàn vô” là không có ai.',
    '“hòa bình” ở đây được hiểu là anh chị em êm thuận, hòa thuận với nhau; “kiến sát” là gặp sát tinh; “toàn vô” là không có ai. Có một cách đọc khác coi chữ “bình” là mức sáng (bình hòa) của Thiên Tướng, tức câu chỉ nói về Thiên Tướng ở mức sáng ấy; cách đọc này được ghi nhận nhưng chưa được chọn, vì việc dùng độ sáng của sao làm điều kiện còn chờ một quyết định riêng.'),
    'Câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.','Theo cách đọc được dùng ở đây, câu gốc không nêu điều kiện về tuổi, giới tính, độ sáng hay Tứ Hóa.')}),
  rationale:'Recorded rejection of r1 (disputes_and_gaps MEDIUM, three LOW in disputes_and_gaps, conditional_applicability and vietnamese_accuracy). (1) MEDIUM: the J2:564 end tail 見羊陀火鈴空劫孤單 names Địa Không and Địa Kiếp, but only their presence in Huynh Đệ is encoded, so with Không/Kiếp only in the opposite palace the favourable reading could be served undisclosed. A text revision cannot change the encoded definition (applyV3Revisions keeps record.definition and servedUnder), so this is fixed by disclosure, one of the two fixes the report names and consistent with the KIAN scope "disclosed or UNRESOLVED, never dropped": exclusionVi now says that Không/Kiếp found only in the opposite palace are not evaluated against the end tail, that the favourable reading may then still be offered, and that under the reading which counts the opposite palace the adverse 孤單 reading would apply instead; the adverse reading is named at full strength. Encoding the case as UNRESOLVED needs a same-ID source successor of the frozen unit, for which the palace-family loader has no path. (2) LOW: the impossible Thất Sát case is removed from the withholding sentence (the solo gate excludes every other main star); Kiếp Sát keeps its UNRESOLVED 殺-membership sentence, and the text says why the Thất Sát reading of 殺 does not arise here. (3) LOW: paragraphs render 和平 as "êm thuận", the gloss detailVi itself uses, instead of "hòa bình". (4) LOW: detailVi no longer denies the brightness reading of 和平; it presents it as a recorded, unadopted alternative awaiting a separate brightness decision, and the "no brightness condition" sentence is scoped to the adopted reading. (5) LOW: exclusionVi notes that the malefics have their own grade-dependent entries in the same section, citing J2:572 (羊玲 克害, 入廟一人, 眾吉星加有二三人, 陷地全無), presented separately and never netted. Encoded conditions, exclusions and polarity are unchanged.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);const before=r.editorialDefinition.editorial;const patch=x.patch(before);
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(JSON.stringify(v)===JSON.stringify(before[k]))throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:(r.editorialDefinition.revision?.revision??0)+1,motivatedBy:aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('D2_REJECTION_REVISIONS_17_STALE');process.exit(1);}
 console.log(NAME+' '+(mode==='--write'?'written':'verified'));
}
