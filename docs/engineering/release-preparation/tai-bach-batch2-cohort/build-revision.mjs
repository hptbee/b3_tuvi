// Builds docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-10.json: the text-only successor of P2:tu_vi:tai_bach:2,
// motivated by the recorded rejection of its cohort digest f346e985… (finding: the Văn Xương sentence of exclusionVi stated a broader
// rule than the encoded arm). Only exclusionVi changes. Drafting only: no review or release decision is written here.
//   node docs/engineering/release-preparation/tai-bach-batch2-cohort/build-revision.mjs --write | --check
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {canonicalJson} from '../../../../backend/src/knowledge/stars/starContent.js';
import {CANDIDATES,SUPPORT_R2} from './build-candidates.mjs';
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url));
const OUT='docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-10.json';
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const STAR='v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg',BASE='f346e985b8ce847e2bb801cc8f831638637007ee6e8493f73ba441af304e0d6e';
const FIELDS=['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi'];
export function build(){
 const cohort=JSON.parse(readFileSync(ROOT+'docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json','utf8'));
 const ids=cohort.sources.map(s=>s.id),base=CANDIDATES.find(c=>c.unitId==='P2:tu_vi:tai_bach:2').editorial;
 const old=base.exclusionVi,cut=old.indexOf('Lời luận cũng không được hiển thị');if(cut<0)throw Error('REVISION_BASE_TEXT');
 const editorial={...base,exclusionVi:old.slice(0,cut)+SUPPORT_R2};
 return {schema:'b3.v3-editorial-revisions/1',libraryId:'v3-interpretation-units',policy:'b3-release-policy/3',revisions:[{
  starId:STAR,baseDigest:BASE,revision:1,motivatedBy:`docs/knowledge/releases/v3-interpretation-units/ai-reviews/${STAR}-${BASE.slice(0,12)}.json`,
  editorial,sentenceMap:FIELDS.map(field=>({field,sha256:sha(canonicalJson(editorial[field])),sourceIds:ids})),
  rationale:'Rejected (conditional_applicability, MEDIUM): exclusionVi said the reading is not shown whenever Văn Xương is in Tài Bạch, while the encoded J2:653 arm is Văn Xương at a hãm grade. The revision names the hãm condition and the missing brightness table, and keeps Văn Khúc / Tả Phù / Hữu Bật / Lộc Tồn under their open “hao” / “kỵ” readings. Only exclusionVi changes; condition, exclusion and polarity are unchanged.'}]};
}
const text=()=>JSON.stringify(build(),null,1)+'\n';
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];if(!['--write','--check'].includes(mode)){console.error('Use --write or --check');process.exit(2);}
 if(mode==='--write')writeFileSync(ROOT+OUT,text());else if(readFileSync(ROOT+OUT,'utf8').replaceAll('\r\n','\n')!==text()){console.error('REVISION_STALE');process.exit(1);}
 console.log(OUT+' '+(mode==='--write'?'written':'verified'));
}
