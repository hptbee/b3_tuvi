// Builds revisions/REVISIONS-14.json: text-only successors for four withheld units. Three cite a recorded pre-publication
// correction (V3-CORR-02/03/04; base digests with no ledger decision), one cites the recorded rejection of its base digest.
// Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/withheld-fixes/build-revisions.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../../../../backend/scripts/buildV3Release.mjs';
import {readRevisions} from '../../../../backend/scripts/buildStarRelease.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {aiReportPath} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT=ROOT+'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-14.json';
// gateRevisions (builder-only): the ledger gate evaluates the chain of the full committed revision set.
const base=JSON.parse(readV3Inputs(V3_LIBRARY,ROOT,{revisions:{},gateRevisions:readRevisions(V3_LIBRARY,ROOT)}).packet);
const rec=id=>base.records.find(r=>r.starId===id);
const corr=id=>({kind:'pre_publication_correction',correctionId:id});
const SOLO_END='Các câu ấy được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.';
const EDITS=[
 {starId:'v3u-UDI6dHVfdmk6ZGllbl90cmFjaDox',motivatedBy:corr('V3-CORR-02'),
  patch:{relationNoticeVi:`Lời luận này chỉ dành cho Tử Vi đứng một mình ở cung Điền Trạch. Khi Tử Vi đồng cung chính tinh khác, mục Tử Vi có các câu riêng cho từng cặp (với Phá Quân, với Thiên Tướng). ${SOLO_END}`},
  rationale:'V3-CORR-02: relationNoticeVi named the pair clauses by quoting them, and those clauses are not released (policy section 7). The notice now names the co-host stars only. No other field changes.'},
 {starId:'v3u-UDI6dGhpZW5fbHVvbmc6ZGllbl90cmFjaDox',motivatedBy:corr('V3-CORR-03'),
  patch:{relationNoticeVi:'Mục Thiên Cơ trong phần Điền Trạch cũng có một câu riêng cho trường hợp Thiên Cơ và Thiên Lương đồng cung. Hai câu thuộc hai mục khác nhau; chúng được trình bày riêng theo sao được chọn, không gộp hay cộng trừ với nhau.'},
  rationale:'V3-CORR-03: relationNoticeVi quoted and characterised the unreleased Thiên Cơ entry clause for the same pair (policy section 7). The notice now says only that the other entry has its own clause. No other field changes.'},
 {starId:'v3u-UDI6dHVfdmk6aHV5bmhfZGU6MQ',motivatedBy:corr('V3-CORR-04'),
  patch:e=>({cautionVi:'Đây là lời luận của sách cổ Toàn Thư, không phải cách luận duy nhất về Tử Vi ở cung Huynh Đệ, và không phải lời đoán chắc chắn về gia đình thực tế. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.'}),
  rationale:'V3-CORR-04: open dispute DSP-05 requires that this image not be presented as the only reading of the cell. cautionVi now says so without naming or characterising any unregistered source. No other field changes.'},
 {starId:'v3u-UDI6dGhpZW5fcGh1OnRhdF9hY2g6MQ',
  patch:e=>({exclusionVi:e.exclusionVi.replace('thì có bệnh phong;','thì có “phong tật”, tức chứng điên loạn, rối loạn tâm thần (chữ “phong” ở đây là phong điên, không phải bệnh phong cùi);'),
   relationNoticeVi:e.relationNoticeVi.replace('về bệnh phong khi gặp sát tinh','về “phong tật” (chứng điên loạn, rối loạn tâm thần) khi gặp sát tinh')}),
  rationale:'Recorded rejection (vietnamese_accuracy, MEDIUM): 瘋疾 was rendered as "bệnh phong", which reads as leprosy. It is now rendered as phong tật, glossed as madness or mental derangement and explicitly not leprosy; the adverse reading keeps its strength and the medical caution is unchanged. No other field changes.'}];
export function build(){
 return {schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:EDITS.map(x=>{
  const r=rec(x.starId);const before=r.editorialDefinition.editorial;const patch=typeof x.patch==='function'?x.patch(before):x.patch;
  const editorial={...structuredClone(before),...patch};
  for(const [k,v] of Object.entries(patch))if(v===before[k])throw Error('PATCH_NO_CHANGE '+x.starId+' '+k);
  const old=new Map(r.editorialDefinition.sentenceMap.map(m=>[m.field,m.sourceIds]));
  return {starId:x.starId,baseDigest:r.contentDigest,revision:1,motivatedBy:x.motivatedBy??aiReportPath(V3_LIBRARY_ID,x.starId,r.contentDigest),editorial,
   sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:old.get(field)})),rationale:x.rationale};})};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(OUT,text());else if(readFileSync(OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('WITHHELD_FIXES_REVISIONS_STALE');process.exit(1);}
 console.log('REVISIONS-14.json '+(mode==='--write'?'written':'verified'));
}
